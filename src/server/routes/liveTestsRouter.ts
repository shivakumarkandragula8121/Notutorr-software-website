import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { requireStudentAuth, verifyStudentToken } from './studentAuthRouter';
import { liveTestsStore } from '../services/liveTestsStore';

export const liveTestsRouter = Router();

function getVerifiedStudentIdOrEmpty(req: Request): string {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const session = token ? verifyStudentToken(token) : null;
  return session?.sub || '';
}

// ============================================================================
// STUDENT-FACING ALL INDIA LIVE TEST ROUTES (/api/live-tests/*)
// ============================================================================

liveTestsRouter.get('/dashboard', async (req: Request, res: Response) => {
  try {
    const aspirantId = getVerifiedStudentIdOrEmpty(req);
    const examId = req.query.examId ? String(req.query.examId) : undefined;
    const data = await liveTestsStore.getStudentDashboard(aspirantId || '__anonymous__', examId);
    res.json({ success: true, data });
  } catch (err: any) {
    console.error('GET /api/live-tests/dashboard error:', err);
    res.status(500).json({ success: false, message: err?.message || 'Failed to load Live Test Series dashboard.' });
  }
});

liveTestsRouter.get('/tests/:id', async (req: Request, res: Response) => {
  try {
    const test = await liveTestsStore.getTestById(req.params.id);
    if (!test || !test.isPublished) {
      return res.status(404).json({ success: false, message: 'Scheduled live test not found.' });
    }
    const aspirantId = getVerifiedStudentIdOrEmpty(req);
    const registration = aspirantId
      ? await liveTestsStore.findRegistration(test.id, aspirantId)
      : null;
    res.json({ success: true, test, registration });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load live test details.' });
  }
});

// Create payment order (or direct confirm if fee === 0) — strictly requires verified student JWT
liveTestsRouter.post('/tests/:id/register-order', requireStudentAuth, async (req: Request, res: Response) => {
  try {
    const aspirantId = String((req as any).studentId || '');
    if (!aspirantId) {
      return res.status(401).json({ success: false, message: 'Please sign in to register for All India Live Tests.' });
    }

    const test = await liveTestsStore.getTestById(req.params.id);
    if (!test || !test.isPublished) {
      return res.status(404).json({ success: false, message: 'Live test is not available.' });
    }

    const existingReg = await liveTestsStore.findRegistration(test.id, aspirantId);
    if (existingReg && existingReg.status === 'paid') {
      return res.status(409).json({
        success: false,
        alreadyRegistered: true,
        registration: existingReg,
        message: 'You are already registered for this examination.',
      });
    }

    if (Date.now() > new Date(test.registrationDeadlineIso).getTime()) {
      return res.status(400).json({
        success: false,
        message: 'Registration deadline for this examination has closed.',
      });
    }

    const { candidateName = 'Aspirant', candidateEmail = '', state = '', district = '', pinCode = '' } = req.body || {};
    const feeInr = Number(test.feeInr || 0);
    const orderId = `ailt-ord-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

    if (feeInr <= 0) {
      const reg = await liveTestsStore.confirmPaidRegistration({
        testId: test.id,
        aspirantId,
        candidateName: String(candidateName).trim() || 'Aspirant',
        candidateEmail: String(candidateEmail).trim(),
        state: String(state).trim(),
        district: String(district).trim(),
        pinCode: String(pinCode).trim(),
        orderId,
        providerPaymentId: `free_${orderId}`,
        amountPaidInr: 0,
      });
      return res.json({
        success: true,
        mode: 'free',
        orderId,
        amountInr: 0,
        registration: reg,
      });
    }

    const razorpayKeyId = process.env.RAZORPAY_KEY_ID || '';
    const razorpaySecret = process.env.RAZORPAY_KEY_SECRET || '';
    let providerOrderId = `test_${orderId}`;
    let mode: 'razorpay' | 'test' = 'test';

    if (razorpayKeyId && razorpaySecret) {
      const auth = Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(feeInr * 100),
          currency: 'INR',
          receipt: orderId,
          notes: {
            type: 'all_india_live_test',
            testId: test.id,
            aspirantId,
          },
        }),
      });
      if (!rzpRes.ok) {
        const errText = await rzpRes.text();
        throw new Error(`Razorpay order creation failed: ${errText}`);
      }
      const rzpData: any = await rzpRes.json();
      providerOrderId = rzpData.id;
      mode = 'razorpay';
    }

    await liveTestsStore.recordPaymentOrder({
      id: orderId,
      testId: test.id,
      aspirantId,
      amountInr: feeInr,
      providerOrderId,
      payload: {
        mode,
        candidateName,
        candidateEmail,
        state,
        district,
        pinCode,
      },
    });

    return res.json({
      success: true,
      mode,
      orderId,
      providerOrderId,
      razorpayKeyId: razorpayKeyId || null,
      amountInr: feeInr,
      amountPaise: Math.round(feeInr * 100),
      currency: 'INR',
      testTitle: test.title,
    });
  } catch (err: any) {
    console.error('POST /api/live-tests/tests/:id/register-order error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Unable to initiate test registration payment.' });
  }
});

// Server-side cryptographic payment verification before registration unlock
liveTestsRouter.post('/tests/:id/verify-payment', requireStudentAuth, async (req: Request, res: Response) => {
  try {
    const aspirantId = String((req as any).studentId || '');
    const testId = req.params.id;
    const {
      orderId,
      providerOrderId,
      providerPaymentId,
      providerSignature,
      candidateName = 'Aspirant',
      candidateEmail = '',
      state = '',
      district = '',
      pinCode = '',
    } = req.body || {};

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Valid orderId is required.' });
    }

    const order = await liveTestsStore.getPaymentOrder(String(orderId));
    if (!order || (order.test_id || order.testId) !== testId || (order.aspirant_id || order.aspirantId) !== aspirantId) {
      return res.status(404).json({ success: false, message: 'Matching registration payment order not found.' });
    }

    if (order.status === 'paid') {
      const existing = await liveTestsStore.findRegistration(testId, aspirantId);
      if (existing) {
        return res.json({ success: true, registration: existing, message: 'Registration already confirmed.' });
      }
    }

    const test = await liveTestsStore.getTestById(testId);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Live test not found.' });
    }

    const razorpaySecret = process.env.RAZORPAY_KEY_SECRET || '';
    if (razorpaySecret) {
      if (
        !providerOrderId ||
        String(providerOrderId).startsWith('test_') ||
        !providerPaymentId ||
        !providerSignature
      ) {
        await liveTestsStore.markPaymentFailed(String(orderId), 'Missing Razorpay signature/payment ID');
        return res.status(400).json({
          success: false,
          message: 'Valid Razorpay order, payment ID, and cryptographic signature are required.',
        });
      }

      const expected = crypto
        .createHmac('sha256', razorpaySecret)
        .update(`${providerOrderId}|${providerPaymentId}`)
        .digest('hex');
      const sigBuf = Buffer.from(String(providerSignature));
      const expBuf = Buffer.from(expected);
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        await liveTestsStore.markPaymentFailed(String(orderId), 'Invalid HMAC signature');
        return res.status(400).json({ success: false, message: 'Invalid payment signature. Verification failed.' });
      }
    }

    const finalPaymentId = String(providerPaymentId || `test_pay_${Date.now()}`);
    const registration = await liveTestsStore.confirmPaidRegistration({
      testId,
      aspirantId,
      candidateName: String(candidateName).trim() || 'Aspirant',
      candidateEmail: String(candidateEmail).trim(),
      state: String(state).trim(),
      district: String(district).trim(),
      pinCode: String(pinCode).trim(),
      orderId: String(orderId),
      providerPaymentId: finalPaymentId,
      amountPaidInr: Number(order.amount_inr ?? order.amountInr ?? test.feeInr),
    });

    return res.json({
      success: true,
      registration,
      message: 'Payment verified and registration confirmed.',
    });
  } catch (err: any) {
    console.error('POST /api/live-tests/tests/:id/verify-payment error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Payment verification failed.' });
  }
});

liveTestsRouter.post('/tests/:id/payment-failed', requireStudentAuth, async (req: Request, res: Response) => {
  try {
    const { orderId, reason = 'Cancelled or failed at gateway' } = req.body || {};
    if (orderId) {
      await liveTestsStore.markPaymentFailed(String(orderId), String(reason));
    }
    res.json({ success: true });
  } catch {
    res.json({ success: true });
  }
});

// Start scheduled examination cleanly (strictly gated by paid registration + time window)
liveTestsRouter.post('/tests/:id/start', requireStudentAuth, async (req: Request, res: Response) => {
  try {
    const aspirantId = String((req as any).studentId || '');
    const test = await liveTestsStore.getTestById(req.params.id);
    if (!test || !test.isPublished) {
      return res.status(404).json({ success: false, message: 'Scheduled test not found.' });
    }

    const reg = await liveTestsStore.findRegistration(test.id, aspirantId);
    if (!reg || reg.status !== 'paid') {
      return res.status(403).json({
        success: false,
        message: 'Paid registration is required before starting this All India Live Examination.',
      });
    }

    const now = Date.now();
    const startMs = new Date(test.windowStartIso).getTime();
    const endMs = new Date(test.windowEndIso).getTime();
    if (now < startMs) {
      return res.status(403).json({
        success: false,
        message: `This examination opens on ${test.examDate} at ${test.startTime} IST.`,
      });
    }
    if (now > endMs) {
      return res.status(403).json({
        success: false,
        message: 'The active examination window has ended.',
      });
    }

    const started = await liveTestsStore.startAttempt(test, reg);
    if (started.attempt.status !== 'in_progress') {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted this scheduled examination.',
      });
    }

    res.json({
      success: true,
      test,
      attempt: started.attempt,
      questions: started.questions,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Unable to start examination.' });
  }
});

// Submit active attempt & grade strictly server-side
liveTestsRouter.post('/attempts/:attemptId/submit', requireStudentAuth, async (req: Request, res: Response) => {
  try {
    const aspirantId = String((req as any).studentId || '');
    const { prelimsResponses, mainsAnswers, timeTakenSeconds, autoSubmitted } = req.body || {};
    const outcome = await liveTestsStore.submitAttempt({
      attemptId: req.params.attemptId,
      aspirantId,
      autoSubmitted: Boolean(autoSubmitted),
      timeTakenSeconds: Number(timeTakenSeconds || 0),
      prelimsResponses,
      mainsAnswers,
    });

    const leaderboard = outcome.test.resultsPublished
      ? await liveTestsStore.getLeaderboard(outcome.test.id, aspirantId, true)
      : [];
    const rankRow = leaderboard.find((x) => x.aspirantId === aspirantId);

    res.json({
      success: true,
      attempt: outcome.attempt,
      result: {
        ...outcome.result,
        nationalRank: rankRow?.rank,
        totalParticipants: leaderboard.length,
        percentile:
          leaderboard.length > 0 && rankRow
            ? Math.round(((leaderboard.length - rankRow.rank) / Math.max(1, leaderboard.length)) * 100)
            : undefined,
      },
      resultsPublished: outcome.test.resultsPublished,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to submit examination.' });
  }
});

// Published national leaderboard (never exposes unpublished results)
liveTestsRouter.get('/tests/:id/leaderboard', async (req: Request, res: Response) => {
  try {
    const aspirantId = getVerifiedStudentIdOrEmpty(req);
    const test = await liveTestsStore.getTestById(req.params.id);
    if (!test || !test.isPublished) {
      return res.status(404).json({ success: false, message: 'Live test not found.' });
    }
    if (!test.resultsPublished) {
      return res.json({
        success: true,
        published: false,
        entries: [],
        message: 'Results and National Rankings will be visible once published by the Administrator.',
      });
    }
    const entries = await liveTestsStore.getLeaderboard(test.id, aspirantId, false);
    res.json({ success: true, published: true, entries });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load national leaderboard.' });
  }
});

// ============================================================================
// ADMIN LIVE TEST MANAGEMENT (/api/live-tests/admin/* — Protected in server.ts)
// ============================================================================

liveTestsRouter.get('/admin/overview', async (_req: Request, res: Response) => {
  try {
    const [tests, programConfig, regPay] = await Promise.all([
      liveTestsStore.listTests(true),
      liveTestsStore.getProgramConfig(),
      liveTestsStore.adminListRegistrationsAndPayments(),
    ]);
    res.json({
      success: true,
      data: {
        tests,
        programConfig,
        registrations: regPay.registrations,
        payments: regPay.payments,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load Admin Live Tests overview.' });
  }
});

liveTestsRouter.post('/admin/tests', async (req: Request, res: Response) => {
  try {
    const created = await liveTestsStore.adminUpsertTest(req.body || {});
    res.json({ success: true, test: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to create live test.' });
  }
});

liveTestsRouter.put('/admin/tests/:id', async (req: Request, res: Response) => {
  try {
    const updated = await liveTestsStore.adminUpsertTest({ ...(req.body || {}), id: req.params.id });
    res.json({ success: true, test: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to update live test.' });
  }
});

liveTestsRouter.delete('/admin/tests/:id', async (req: Request, res: Response) => {
  try {
    await liveTestsStore.adminDeleteTest(req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to delete live test.' });
  }
});

liveTestsRouter.get('/admin/tests/:id/questions', async (req: Request, res: Response) => {
  try {
    const questions = await liveTestsStore.getTestQuestions(req.params.id, false);
    res.json({ success: true, questions });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load live test questions.' });
  }
});

liveTestsRouter.put('/admin/tests/:id/questions', async (req: Request, res: Response) => {
  try {
    const { questions = [] } = req.body || {};
    const saved = await liveTestsStore.adminReplaceQuestions(req.params.id, Array.isArray(questions) ? questions : []);
    res.json({ success: true, questions: saved });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to save questions.' });
  }
});

liveTestsRouter.put('/admin/program-config', async (req: Request, res: Response) => {
  try {
    const saved = await liveTestsStore.saveProgramConfig(req.body || {});
    res.json({ success: true, programConfig: saved });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to update program configuration.' });
  }
});

liveTestsRouter.post('/admin/tests/:id/publish-results', async (req: Request, res: Response) => {
  try {
    const { resultsPublished = true } = req.body || {};
    const updated = await liveTestsStore.adminUpsertTest({
      id: req.params.id,
      resultsPublished: Boolean(resultsPublished),
    });
    res.json({ success: true, test: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to update result publication status.' });
  }
});

liveTestsRouter.get('/admin/tests/:id/leaderboard', async (req: Request, res: Response) => {
  try {
    const entries = await liveTestsStore.getLeaderboard(req.params.id, undefined, true);
    res.json({ success: true, entries });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load leaderboard.' });
  }
});

liveTestsRouter.get('/admin/tests/:id/export', async (req: Request, res: Response) => {
  try {
    const [test, regPay, board] = await Promise.all([
      liveTestsStore.getTestById(req.params.id),
      liveTestsStore.adminListRegistrationsAndPayments(req.params.id),
      liveTestsStore.getLeaderboard(req.params.id, undefined, true),
    ]);
    const rankByAspirant = new Map(board.map((b) => [b.aspirantId, b]));
    const headers = ['ReceiptNumber', 'CandidateName', 'State', 'District', 'AmountINR', 'PaymentStatus', 'NationalRank', 'Score', 'AccuracyPercent', 'RegisteredAt'];
    const lines = [headers.join(',')];
    for (const r of regPay.registrations) {
      const rank = rankByAspirant.get(r.aspirantId);
      const row = [
        r.receiptNumber,
        `"${String(r.candidateName || '').replace(/"/g, '""')}"`,
        `"${String(r.state || '').replace(/"/g, '""')}"`,
        `"${String(r.district || '').replace(/"/g, '""')}"`,
        r.amountPaidInr,
        r.status,
        rank?.rank ?? '',
        rank?.score ?? '',
        rank?.accuracyPercent ?? '',
        r.registeredAt,
      ];
      lines.push(row.join(','));
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="live-test-${test?.id || req.params.id}.csv"`);
    res.send(lines.join('\n'));
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Export failed.' });
  }
});
