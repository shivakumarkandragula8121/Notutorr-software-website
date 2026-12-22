import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { db } from '../database/db';
import { getOptionalStudentId, requireStudentAuth } from './studentAuthRouter';
import { createRateLimiter } from '../middleware/rateLimit';
import { resolvePlanPricesInrFromDraft } from '../utils/subscriptionPricingSync';

export const paymentsRouter = Router();
const paymentActionRateLimit = createRateLimiter(30, 15 * 60 * 1000);

function resolvePlanPricesInr(plan: string): { monthly: number; annual: number } | null {
  return resolvePlanPricesInrFromDraft(db.get(), plan);
}

// GET /api/payments/config — safe public status (never exposes secret)
paymentsRouter.get('/config', (_req: Request, res: Response) => {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  const configured = Boolean(keyId && secret);
  res.json({
    success: true,
    mode: configured ? 'razorpay' : 'test',
    keyIdConfigured: configured,
  });
});

// GET /api/payments/history — authenticated student's own payment orders
paymentsRouter.get('/history', requireStudentAuth, async (req: Request, res: Response) => {
  try {
    const aspirantId = String((req as any).studentId || '');
    if (!isPostgresEnabled()) {
      const localOrders = (((db.get() as any)?.paymentOrders || []) as any[])
        .filter((o) => o.aspirant_id === aspirantId)
        .slice(0, 25);
      return res.json({ success: true, orders: localOrders });
    }
    const result = await getPool().query(
      `SELECT id, plan, amount_inr, provider, status, provider_order_id, provider_payment_id, payload, created_at, updated_at
       FROM payment_orders
       WHERE aspirant_id = $1
       ORDER BY created_at DESC
       LIMIT 25`,
      [aspirantId]
    );
    return res.json({ success: true, orders: result.rows });
  } catch (err: any) {
    console.error('GET /api/payments/history error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load payment history.' });
  }
});

// POST /api/payments/create-order
paymentsRouter.post('/create-order', paymentActionRateLimit, async (req: Request, res: Response) => {
  try {
    const aspirantId = getOptionalStudentId(req);
    const { plan, billingCycle = 'annual', customer = {} } = req.body || {};
    const tierPrices = resolvePlanPricesInr(String(plan));
    if (!tierPrices) {
      return res.status(400).json({ success: false, message: 'Invalid plan selected.' });
    }

    const cycle: 'monthly' | 'annual' = billingCycle === 'monthly' ? 'monthly' : 'annual';
    const amountInr = tierPrices[cycle];
    const safeCustomer = {
      name: String(customer?.name || '').trim().slice(0, 120),
      email: String(customer?.email || '').trim().toLowerCase().slice(0, 160),
      phone: String(customer?.phone || '').trim().slice(0, 30),
    };

    const orderId = `ord-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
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
          amount: amountInr * 100,
          currency: 'INR',
          receipt: orderId,
          notes: {
            aspirantId,
            plan,
            billingCycle: cycle,
            customerEmail: safeCustomer.email,
            customerPhone: safeCustomer.phone,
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

    const orderPayload = { mode, billingCycle: cycle, customer: safeCustomer };
    if (isPostgresEnabled()) {
      await getPool().query(
        `INSERT INTO payment_orders (id, aspirant_id, plan, amount_inr, provider, status, provider_order_id, payload, created_at, updated_at)
         VALUES ($1,$2,$3,$4,'razorpay','created',$5,$6::jsonb,NOW(),NOW())`,
        [orderId, aspirantId, plan, amountInr, providerOrderId, JSON.stringify(orderPayload)]
      );
    } else {
      const nowIso = new Date().toISOString();
      db.update((draft: any) => {
        if (!Array.isArray(draft.paymentOrders)) draft.paymentOrders = [];
        draft.paymentOrders.unshift({
          id: orderId,
          aspirant_id: aspirantId,
          plan,
          amount_inr: amountInr,
          provider: 'razorpay',
          status: 'created',
          provider_order_id: providerOrderId,
          provider_payment_id: null,
          payload: orderPayload,
          created_at: nowIso,
          updated_at: nowIso,
        });
        draft.paymentOrders = draft.paymentOrders.slice(0, 200);
      });
    }

    return res.json({
      success: true,
      mode,
      orderId,
      providerOrderId,
      razorpayKeyId: razorpayKeyId || null,
      amountInr,
      amountPaise: amountInr * 100,
      currency: 'INR',
      plan,
      billingCycle: cycle,
    });
  } catch (err: any) {
    console.error('POST /api/payments/create-order error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to create order.' });
  }
});

// Helper to activate a student's plan in PostgreSQL & local db store
async function activateStudentSubscription(
  aspirantId: string,
  plan: string,
  billingCycle: 'monthly' | 'annual',
  amountInr: number,
  customerEmail?: string
) {
  const cycleLabel = billingCycle === 'annual' ? 'Annual' : 'Monthly';
  let resolvedId = aspirantId;

  if ((!resolvedId || resolvedId === 'aspirant-current' || resolvedId === 'ASP-2027-001' || resolvedId === '__anonymous__') && customerEmail) {
    const cleanEmail = customerEmail.trim().toLowerCase();
    const matchedLocal = (db.get().aspirants || []).find(
      (a: any) => String(a?.email || '').trim().toLowerCase() === cleanEmail,
    );
    if (matchedLocal?.id) resolvedId = matchedLocal.id;
    else if (isPostgresEnabled()) {
      const pgMatch = await getPool()
        .query(`SELECT id FROM aspirants WHERE LOWER(email) = LOWER($1) LIMIT 1`, [cleanEmail])
        .catch(() => null);
      if (pgMatch?.rows?.[0]?.id) resolvedId = pgMatch.rows[0].id;
    }
  }

  if (isPostgresEnabled() && resolvedId && resolvedId !== '__anonymous__') {
    const p = getPool();
    await p.query(
      `UPDATE aspirants
       SET plan = $1,
           membership_status = 'Active',
           billing_cycle = $2,
           profile_json = jsonb_set(
             jsonb_set(
               jsonb_set(profile_json, '{membership,plan}', to_jsonb($1::text), true),
               '{membership,status}', '"Active"'::jsonb, true
             ),
             '{membership,billingCycle}', to_jsonb($2::text), true
           ),
           updated_at = NOW()
       WHERE id = $3`,
      [plan, cycleLabel, resolvedId]
    );

    // Also sync user_profiles subscription record if present
    await p.query(
      `UPDATE user_profiles
       SET current_plan = $1,
           subscription_status = 'Active',
           billing_cycle = $2,
           payment_amount = $3,
           last_payment_date = NOW(),
           updated_at = NOW()
       WHERE id = $4`,
      [plan, cycleLabel, amountInr, resolvedId]
    ).catch(() => {});
  }

  db.update((draft) => {
    const idx = draft.aspirants.findIndex((a: any) => a.id === resolvedId);
    if (idx !== -1) {
      const target = draft.aspirants[idx] as any;
      target.membership = {
        ...(target.membership || {}),
        plan,
        status: 'Active',
        billingCycle: cycleLabel,
      };
    }
  });
}

// POST /api/payments/verify
paymentsRouter.post('/verify', paymentActionRateLimit, async (req: Request, res: Response) => {
  try {
    const aspirantId = getOptionalStudentId(req);
    const {
      orderId,
      providerOrderId,
      providerPaymentId,
      providerSignature,
      plan,
      billingCycle = 'annual',
      customer = {},
    } = req.body || {};

    const tierPrices = resolvePlanPricesInr(String(plan));
    if (!orderId || !plan || !tierPrices) {
      return res.status(400).json({ success: false, message: 'Valid orderId and plan are required.' });
    }

    // Look up original created order to prevent plan-swap, order-swap, and replay attacks
    let orderRec: any = null;
    if (isPostgresEnabled()) {
      const ordRes = await getPool().query(
        `SELECT id, aspirant_id, plan, amount_inr, status, provider_order_id, provider_payment_id, payload
         FROM payment_orders WHERE id = $1 LIMIT 1`,
        [orderId]
      );
      orderRec = ordRes.rows[0] || null;
    } else {
      orderRec = (((db.get() as any)?.paymentOrders || []) as any[]).find((o) => o.id === orderId) || null;
    }

    if (!orderRec) {
      return res.status(404).json({ success: false, message: 'Payment order not found. Please start checkout again.' });
    }

    if (
      orderRec.aspirant_id &&
      !['aspirant-current', '__anonymous__', 'ASP-2027-001'].includes(String(orderRec.aspirant_id)) &&
      aspirantId !== String(orderRec.aspirant_id)
    ) {
      return res.status(403).json({ success: false, message: 'Order ownership mismatch. Please sign in with the purchasing account.' });
    }

    if (String(orderRec.plan) !== String(plan)) {
      return res.status(400).json({ success: false, message: 'Plan mismatch for payment order.' });
    }

    if (providerOrderId && String(orderRec.provider_order_id) !== String(providerOrderId)) {
      return res.status(400).json({ success: false, message: 'Gateway order ID mismatch.' });
    }

    const cycle: 'monthly' | 'annual' =
      (orderRec.payload?.billingCycle || billingCycle) === 'monthly' ? 'monthly' : 'annual';
    const amountInr = Number(orderRec.amount_inr || tierPrices[cycle]);

    if (orderRec.status === 'paid') {
      return res.json({
        success: true,
        orderId,
        paymentId: orderRec.provider_payment_id,
        plan: orderRec.plan,
        billingCycle: cycle,
        status: 'paid',
        message: `Order already verified for ${orderRec.plan} plan.`,
      });
    }

    const razorpaySecret = process.env.RAZORPAY_KEY_SECRET || '';
    if (razorpaySecret) {
      if (
        !providerOrderId ||
        String(providerOrderId).startsWith('test_') ||
        !providerPaymentId ||
        !providerSignature
      ) {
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
        return res.status(400).json({ success: false, message: 'Invalid payment signature.' });
      }
    }

    const finalPaymentId = providerPaymentId || `test_pay_${Date.now()}`;

    if (isPostgresEnabled()) {
      await getPool().query(
        `UPDATE payment_orders
         SET status = 'paid', provider_payment_id = $1, updated_at = NOW()
         WHERE id = $2`,
        [finalPaymentId, orderId]
      );
    } else {
      db.update((draft: any) => {
        const list = (draft.paymentOrders || []) as any[];
        const idx = list.findIndex((o) => o.id === orderId);
        if (idx !== -1) {
          list[idx].status = 'paid';
          list[idx].provider_payment_id = finalPaymentId;
          list[idx].updated_at = new Date().toISOString();
        }
      });
    }

    const effectiveCustomerEmail = customer?.email || orderRec.payload?.customer?.email;
    await activateStudentSubscription(aspirantId, String(plan), cycle, amountInr, effectiveCustomerEmail);

    return res.json({
      success: true,
      orderId,
      paymentId: finalPaymentId,
      plan,
      billingCycle: cycle,
      status: 'paid',
      message: `Upgraded to ${plan} plan successfully.`,
    });
  } catch (err: any) {
    console.error('POST /api/payments/verify error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Payment verification failed.' });
  }
});

// POST /api/payments/webhook — Razorpay server-to-server webhook
paymentsRouter.post('/webhook', async (req: Request, res: Response) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
    const razorpayLive = Boolean(process.env.RAZORPAY_KEY_SECRET);
    const signature = String(req.headers['x-razorpay-signature'] || '');
    if (webhookSecret || razorpayLive) {
      if (!webhookSecret || !signature) {
        return res.status(400).json({ success: false, message: 'Missing Razorpay webhook signature or secret.' });
      }
      const rawPayload: Buffer | string = (req as any).rawBody || JSON.stringify(req.body || {});
      const expected = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawPayload)
        .digest('hex');
      const sigBuf = Buffer.from(signature);
      const expBuf = Buffer.from(expected);
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
      }
    }

    const event = req.body?.event;
    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = req.body?.payload?.payment?.entity;
      const orderEntity = req.body?.payload?.order?.entity;
      const providerOrderId = paymentEntity?.order_id || orderEntity?.id;
      const providerPaymentId = paymentEntity?.id;
      const notes = paymentEntity?.notes || orderEntity?.notes || {};

      if (isPostgresEnabled() && providerOrderId) {
        await getPool().query(
          `UPDATE payment_orders
           SET status = 'paid', provider_payment_id = COALESCE($1, provider_payment_id), updated_at = NOW()
           WHERE provider_order_id = $2`,
          [providerPaymentId || null, providerOrderId]
        );
      }

      const whPrices = notes?.plan ? resolvePlanPricesInr(String(notes.plan)) : null;
      if (notes?.aspirantId && notes?.plan && whPrices) {
        const cycle: 'monthly' | 'annual' = notes.billingCycle === 'monthly' ? 'monthly' : 'annual';
        const expectedPaise = whPrices[cycle] * 100;
        const paidPaise = Number(paymentEntity?.amount ?? expectedPaise);
        const currencyOk = !paymentEntity?.currency || String(paymentEntity.currency).toUpperCase() === 'INR';
        if (currencyOk && paidPaise >= expectedPaise) {
          await activateStudentSubscription(
            notes.aspirantId,
            notes.plan,
            cycle,
            whPrices[cycle],
            notes.customerEmail
          );
        }
      }
    }

    return res.json({ status: 'ok' });
  } catch (err: any) {
    console.error('POST /api/payments/webhook error:', err);
    return res.status(500).json({ success: false });
  }
});
