import { Router, Request, Response } from 'express';
import { verifyStudentToken } from './studentAuthRouter';
import { createRateLimiter } from '../middleware/rateLimit';
import { countAnswerWords } from '../services/avish/mainsEvaluatorSkill';
import {
  examinerStore,
  readExaminerFile,
  saveExaminerFile,
  sha256,
} from '../services/examiner/examinerStore';
import {
  generateQuestionSpecificBlueprint,
  runMultipageOcr,
  runStructuredEvaluation,
  validateAnswerFile,
} from '../services/examiner/examinerEngine';
import { generateAnnotatedEvaluationPdf } from '../services/examiner/examinerPdfGenerator';
import {
  generateMarkSheetPdf,
  prepareMarkSheetData,
} from '../services/examiner/markSheetPdfGenerator';
import { practiceCmsStore } from '../services/practiceCmsStore';

export const examinerRouter = Router();

const examinerRateLimit = createRateLimiter(60, 15 * 60 * 1000);

function getStudentId(req: Request): string {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const session = token ? verifyStudentToken(token) : null;
  if (session?.sub) return session.sub;
  return 'aspirant-current';
}

function isEvaluationOwner(evalRec: { studentId?: string }, req: Request): boolean {
  if (!evalRec?.studentId || evalRec.studentId === 'aspirant-current') return true;
  return evalRec.studentId === getStudentId(req);
}

async function runEvaluationBackgroundJob(evaluationId: string): Promise<void> {
  const MAX_RETRIES = 2;
  let attempt = 0;

  while (attempt <= MAX_RETRIES) {
    try {
      await examinerStore.updateEvaluation(evaluationId, {
        status: 'evaluating',
        jobProgress: 60,
        errorMessage: '',
      });

      const evalRec = await examinerStore.getEvaluation(evaluationId);
      const extracted = await examinerStore.getExtractedAnswer(evaluationId);
      const { pages } = await examinerStore.getUploadsAndPages(evaluationId);
      if (!evalRec || !extracted || !extracted.extractedText.trim()) {
        throw new Error('Extracted answer text is missing.');
      }

      const question =
        evalRec.questionText.trim() ||
        extracted.detectedQuestion.trim() ||
        'Infer the UPSC Mains question from the submitted answer.';

      const bundle = await practiceCmsStore.getPublicBundle().catch(() => null);
      const structured = await runStructuredEvaluation({
        question,
        extractedText: extracted.extractedText,
        maxMarks: evalRec.maxMarks,
        wordLimit: evalRec.wordLimit,
        paperName: evalRec.paperName,
        studentId: evalRec.studentId,
        evaluationId,
        ocrConfidence: extracted.ocrConfidence,
        pages,
        cmsEvaluationConfig: bundle?.evaluationConfig,
      });
      console.log(
        `[Examiner] ✅ Evaluation completed for ${evaluationId} [${structured.auditMetadata?.engineType || 'gs'} | ${structured.auditMetadata?.directiveWord || ''} | model=${structured.auditMetadata?.modelUsed || ''} | calibrated=${structured.auditMetadata?.calibratedTotal}/${structured.maxMarks}]`
      );

      await examinerStore.updateEvaluation(evaluationId, {
        jobProgress: 85,
        questionText: evalRec.questionText || structured.questionIdentification.centralDemand || question,
        paperName:
          evalRec.paperName !== 'Auto-Detect'
            ? evalRec.paperName
            : structured.questionIdentification.paper,
      });

      const correctionsToSave = structured.redPenCorrections;
      const now = new Date().toISOString();
      const correctionRecordsForPdf = correctionsToSave.map((c, idx) => ({
        ...c,
        id: `cor-${Date.now()}-${idx}`,
        evaluationId,
        createdAt: now,
      }));

      const markSheet = prepareMarkSheetData({
        evaluation: {
          ...evalRec,
          questionText: evalRec.questionText || structured.questionIdentification.centralDemand || question,
          paperName:
            evalRec.paperName !== 'Auto-Detect'
              ? evalRec.paperName
              : structured.questionIdentification.paper,
        },
        extracted,
        report: structured,
      });

      const { pdfStoragePath } = await generateMarkSheetPdf(markSheet);

      await examinerStore.saveResults({
        evaluationId,
        totalMarks: structured.overallIndicativeMarks,
        maxMarks: structured.maxMarks,
        performanceBand: structured.performanceBand,
        criteria: structured.criteria,
        corrections: correctionsToSave,
        reportJson: structured,
        pdfStoragePath,
        rubricVersion: evalRec.rubricVersion,
      });

      await examinerStore.updateEvaluation(evaluationId, {
        status: 'completed',
        jobProgress: 100,
        completedAt: new Date().toISOString(),
      });
      return;
    } catch (err: any) {
      attempt += 1;
      await examinerStore.updateEvaluation(evaluationId, {
        retryCount: attempt,
        errorMessage: err?.message || 'Evaluation attempt failed',
      });
      if (attempt > MAX_RETRIES) {
        await examinerStore.updateEvaluation(evaluationId, {
          status: 'failed',
          jobProgress: 0,
          errorMessage: err?.message || 'Evaluation failed after retries.',
        });
        return;
      }
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
}

// 1. POST /api/examiner/evaluations — Create evaluation session (with duplicate protection)
examinerRouter.post('/evaluations', examinerRateLimit, async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { questionText = '', paperName = 'Auto-Detect', maxMarks = 15, wordLimit, submissionHash = '' } = req.body || {};

    if (submissionHash) {
      const dup = await examinerStore.findDuplicateByHash(studentId, String(submissionHash));
      if (dup) {
        return res.json({ success: true, duplicate: true, evaluation: dup });
      }
    }

    const evaluation = await examinerStore.createEvaluation({
      studentId,
      questionText: String(questionText || ''),
      paperName: String(paperName || 'Auto-Detect'),
      maxMarks: Number(maxMarks || 15),
      wordLimit: wordLimit ? Number(wordLimit) : undefined,
      submissionHash: String(submissionHash || ''),
    });

    return res.status(201).json({ success: true, evaluation });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to create evaluation.' });
  }
});

// 2. POST /api/examiner/evaluations/:id/upload — Secure multi-file upload (JPG/JPEG/PNG/PDF)
examinerRouter.post('/evaluations/:id/upload', examinerRateLimit, async (req: Request, res: Response) => {
  try {
    const evaluationId = String(req.params.id || '').trim();
    const evalRec = await examinerStore.getEvaluation(evaluationId);
    if (!evalRec) {
      return res.status(404).json({ success: false, message: 'Evaluation session not found.' });
    }
    if (!isEvaluationOwner(evalRec, req)) {
      return res.status(403).json({ success: false, message: 'Access denied for this evaluation session.' });
    }

    const files = Array.isArray(req.body?.files) ? req.body.files : [];
    const textAnswer = String(req.body?.textAnswer || '').trim();

    if (files.length === 0 && !textAnswer) {
      return res.status(400).json({ success: false, message: 'Please upload at least one JPG/PNG/PDF file or enter text.' });
    }

    const existing = await examinerStore.getUploadsAndPages(evaluationId);
    let nextPageNum = existing.pages.length;
    const savedUploads: any[] = [];
    const savedPages: any[] = [];

    for (const f of files) {
      const validated = await validateAnswerFile(
        String(f.fileName || 'answer_sheet'),
        String(f.mimeType || ''),
        String(f.base64Data || '')
      );
      const hash = sha256(validated.buffer);
      const uploadRelPath = `uploads/${evaluationId}/${Date.now()}_${validated.fileName}`;
      saveExaminerFile(uploadRelPath, validated.buffer);

      nextPageNum += 1;
      const pageEntry = {
        evaluationId,
        pageNumber: nextPageNum,
        mimeType: validated.mimeType,
        storagePath: uploadRelPath,
        orientationDegrees: 0,
        widthPx: 0,
        heightPx: 0,
        ocrConfidence: 0,
      };

      const { upload, pages } = await examinerStore.addUploadAndPages(
        {
          evaluationId,
          fileName: validated.fileName,
          mimeType: validated.mimeType,
          fileSizeBytes: validated.buffer.length,
          storagePath: uploadRelPath,
          sha256Hash: hash,
          pageCount: validated.pageCount,
        },
        [pageEntry]
      );
      savedUploads.push(upload);
      savedPages.push(...pages);
    }

    if (textAnswer && files.length === 0) {
      await examinerStore.saveExtractedAnswer({
        evaluationId,
        detectedQuestion: evalRec.questionText || '',
        extractedText: textAnswer,
        wordCount: countAnswerWords(textAnswer),
        ocrConfidence: 100,
        needsConfirmation: false,
        confirmedByStudent: true,
        confirmedAt: new Date().toISOString(),
      });
    }

    const updated = await examinerStore.updateEvaluation(evaluationId, {
      status: 'uploaded',
      jobProgress: 20,
    });

    return res.json({
      success: true,
      evaluation: updated,
      uploads: savedUploads,
      pages: savedPages,
    });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'File upload failed.' });
  }
});

async function runOcrBackgroundJob(evaluationId: string): Promise<void> {
  try {
    await examinerStore.updateEvaluation(evaluationId, {
      status: 'processing_ocr',
      jobProgress: 35,
      errorMessage: '',
    });

    const evalRec = await examinerStore.getEvaluation(evaluationId);
    if (!evalRec) return;

    const { pages } = await examinerStore.getUploadsAndPages(evaluationId);
    if (pages.length === 0) {
      await examinerStore.updateEvaluation(evaluationId, {
        status: 'awaiting_confirmation',
        jobProgress: 50,
      });
      return;
    }

    const ocr = await runMultipageOcr(pages);
    await examinerStore.saveExtractedAnswer({
      evaluationId,
      detectedQuestion: ocr.detectedQuestion || evalRec.questionText || '',
      extractedText: ocr.extractedText,
      wordCount: ocr.wordCount,
      ocrConfidence: ocr.ocrConfidence,
      needsConfirmation: ocr.needsConfirmation,
      confirmedByStudent: false,
    });

    await examinerStore.updateEvaluation(evaluationId, {
      status: 'awaiting_confirmation',
      jobProgress: 50,
      questionText: evalRec.questionText || ocr.detectedQuestion || '',
    });
    console.log(`[Examiner] ✅ OCR completed for ${evaluationId} (${ocr.wordCount} words, ${ocr.ocrConfidence}% conf)`);
  } catch (err: any) {
    console.error(`[Examiner] OCR failed for ${evaluationId}:`, err?.message || err);
    await examinerStore
      .updateEvaluation(evaluationId, {
        status: 'failed',
        jobProgress: 0,
        errorMessage: err?.message || 'OCR processing failed.',
      })
      .catch(() => {});
  }
}

// 3. POST /api/examiner/evaluations/:id/process — Start background Multi-page OCR job (prevents 504 timeouts)
examinerRouter.post('/evaluations/:id/process', examinerRateLimit, async (req: Request, res: Response) => {
  try {
    const evaluationId = String(req.params.id || '').trim();
    const evalRec = await examinerStore.getEvaluation(evaluationId);
    if (!evalRec) {
      return res.status(404).json({ success: false, message: 'Evaluation not found.' });
    }
    if (!isEvaluationOwner(evalRec, req)) {
      return res.status(403).json({ success: false, message: 'Access denied for this evaluation session.' });
    }

    await examinerStore.updateEvaluation(evaluationId, {
      status: 'processing_ocr',
      jobProgress: 30,
      errorMessage: '',
    });

    void runOcrBackgroundJob(evaluationId);

    return res.status(202).json({
      success: true,
      evaluationId,
      status: 'processing_ocr',
      message: 'OCR processing started in background.',
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Document processing failed.' });
  }
});

// 4. POST /api/examiner/evaluations/:id/start — Confirm extraction & start background evaluation job
examinerRouter.post('/evaluations/:id/start', examinerRateLimit, async (req: Request, res: Response) => {
  try {
    const evaluationId = String(req.params.id || '').trim();
    const { extractedText, questionText, paperName, maxMarks } = req.body || {};
    let evalRec = await examinerStore.getEvaluation(evaluationId);
    if (!evalRec) {
      if (extractedText && String(extractedText).trim()) {
        evalRec = await examinerStore.createEvaluation({
          id: evaluationId,
          studentId: getStudentId(req),
          questionText: String(questionText || '').trim(),
          paperName: String(paperName || 'Auto-Detect').trim(),
          maxMarks: Number(maxMarks || 15),
        });
      } else {
        return res.status(404).json({ success: false, message: 'Evaluation not found. Please re-upload your answer.' });
      }
    } else if (!isEvaluationOwner(evalRec, req)) {
      return res.status(403).json({ success: false, message: 'Access denied for this evaluation session.' });
    }
    if (extractedText !== undefined) {
      const cleanText = String(extractedText).trim();
      await examinerStore.saveExtractedAnswer({
        evaluationId,
        detectedQuestion: String(questionText || evalRec.questionText || '').trim(),
        extractedText: cleanText,
        wordCount: countAnswerWords(cleanText),
        ocrConfidence: 100,
        needsConfirmation: false,
        confirmedByStudent: true,
        confirmedAt: new Date().toISOString(),
      });
    }

    const patch: any = { status: 'evaluating', jobProgress: 55, errorMessage: '' };
    if (questionText !== undefined && String(questionText).trim()) patch.questionText = String(questionText).trim();
    if (paperName !== undefined && String(paperName).trim()) patch.paperName = String(paperName).trim();
    if (maxMarks !== undefined && Number(maxMarks) > 0) patch.maxMarks = Number(maxMarks);
    await examinerStore.updateEvaluation(evaluationId, patch);

    // Run background job without blocking the HTTP response
    void runEvaluationBackgroundJob(evaluationId);

    return res.status(202).json({
      success: true,
      evaluationId,
      status: 'evaluating',
      message: 'Evaluation job started in background.',
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to start evaluation.' });
  }
});

// 5. GET /api/examiner/evaluations/:id/status — Poll job progress
examinerRouter.get('/evaluations/:id/status', async (req: Request, res: Response) => {
  try {
    const evalRec = await examinerStore.getEvaluation(String(req.params.id || '').trim());
    if (!evalRec) {
      return res.status(404).json({ success: false, message: 'Evaluation not found.' });
    }
    if (!isEvaluationOwner(evalRec, req)) {
      return res.status(403).json({ success: false, message: 'Access denied for this evaluation session.' });
    }
    return res.json({
      success: true,
      id: evalRec.id,
      status: evalRec.status,
      jobProgress: evalRec.jobProgress,
      errorMessage: evalRec.errorMessage,
      retryCount: evalRec.retryCount,
      updatedAt: evalRec.updatedAt,
      completedAt: evalRec.completedAt,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Status lookup failed.' });
  }
});

// 6. GET /api/examiner/evaluations/:id/result — Full structured result
examinerRouter.get('/evaluations/:id/result', async (req: Request, res: Response) => {
  try {
    const full = await examinerStore.getFullResult(String(req.params.id || '').trim());
    if (!full) {
      return res.status(404).json({ success: false, message: 'Evaluation not found.' });
    }
    if (!isEvaluationOwner(full.evaluation, req)) {
      return res.status(403).json({ success: false, message: 'Access denied for this evaluation session.' });
    }
    return res.json({ success: true, ...full });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load result.' });
  }
});

// 6B. GET /api/examiner/evaluations/:id/mark-sheet — Structured two-page Mark Sheet payload & alignment validation
examinerRouter.get('/evaluations/:id/mark-sheet', async (req: Request, res: Response) => {
  try {
    const evaluationId = String(req.params.id || '').trim();
    const full = await examinerStore.getFullResult(evaluationId);
    if (!full || !full.report) {
      return res.status(404).json({ success: false, message: 'Completed evaluation report not found.' });
    }
    if (!isEvaluationOwner(full.evaluation, req)) {
      return res.status(403).json({ success: false, message: 'Access denied for this evaluation report.' });
    }
    const rpt: any = { ...(full.report.reportJson || {}) };
    if (!rpt.improvementBlueprint) {
      const pre = prepareMarkSheetData({
        evaluation: full.evaluation,
        extracted: full.extracted,
        score: full.score,
        report: rpt,
      });
      const bp = await generateQuestionSpecificBlueprint({
        questionText: pre.questionText,
        paper: pre.paper,
        subject: pre.subject,
        topic: pre.topic,
        directiveWord: pre.directiveWord,
        maxMarks: pre.maxMarks,
        wordLimit: pre.wordLimit,
        extractedText: full.extracted?.extractedText || '',
        verdict: pre.verdict,
        positives: pre.positives,
        negatives: pre.negatives,
        criteriaSummary: pre.criteria.map((c) => `${c.criterion}: ${c.marksObtained}/${c.maxMarks}`).join('; '),
      });
      if (bp) {
        rpt.improvementBlueprint = bp;
        await examinerStore.updateReportBlueprint(evaluationId, bp).catch(() => {});
      }
    }
    const markSheet = prepareMarkSheetData({
      evaluation: full.evaluation,
      extracted: full.extracted,
      score: full.score,
      report: rpt,
    });
    return res.json({ success: true, markSheet });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to prepare mark sheet.' });
  }
});

// 7. GET /api/examiner/evaluations/:id/pdf — Download two-page A4 Mark Sheet PDF (or ?mode=redpen for annotated pages)
examinerRouter.get('/evaluations/:id/pdf', async (req: Request, res: Response) => {
  try {
    const evaluationId = String(req.params.id || '').trim();
    const regenerate = req.query.regenerate === 'true';
    const mode = String(req.query.mode || 'marksheet').toLowerCase();
    const full = await examinerStore.getFullResult(evaluationId);
    if (!full || !full.report) {
      return res.status(404).json({ success: false, message: 'Completed evaluation report not found.' });
    }
    if (!isEvaluationOwner(full.evaluation, req)) {
      return res.status(403).json({ success: false, message: 'Access denied for this evaluation report.' });
    }

    if (mode === 'redpen') {
      const redPen = await generateAnnotatedEvaluationPdf({
        evaluation: full.evaluation,
        pages: full.pages,
        corrections: full.corrections,
        report: full.report.reportJson as any,
      });
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="Notutorr_RedPen_Answer_${evaluationId}.pdf"`);
      return res.send(redPen.pdfBuffer);
    }

    const storedPath = full.report.pdfStoragePath || '';
    const isMarkSheetV2File = storedPath.startsWith('marksheet-v2-');
    let pdfBuf = !regenerate && isMarkSheetV2File ? readExaminerFile(storedPath) : null;

    // Generate or upgrade previously saved evaluations to the two-page A4 Mark Sheet PDF
    if (!pdfBuf) {
      const rpt: any = { ...(full.report.reportJson || {}) };
      if (!rpt.improvementBlueprint) {
        const pre = prepareMarkSheetData({
          evaluation: full.evaluation,
          extracted: full.extracted,
          score: full.score,
          report: rpt,
        });
        const bp = await generateQuestionSpecificBlueprint({
          questionText: pre.questionText,
          paper: pre.paper,
          subject: pre.subject,
          topic: pre.topic,
          directiveWord: pre.directiveWord,
          maxMarks: pre.maxMarks,
          wordLimit: pre.wordLimit,
          extractedText: full.extracted?.extractedText || '',
          verdict: pre.verdict,
          positives: pre.positives,
          negatives: pre.negatives,
          criteriaSummary: pre.criteria.map((c) => `${c.criterion}: ${c.marksObtained}/${c.maxMarks}`).join('; '),
        });
        if (bp) {
          rpt.improvementBlueprint = bp;
          await examinerStore.updateReportBlueprint(evaluationId, bp).catch(() => {});
        }
      }
      const markSheet = prepareMarkSheetData({
        evaluation: full.evaluation,
        extracted: full.extracted,
        score: full.score,
        report: rpt,
      });
      const generated = await generateMarkSheetPdf(markSheet);
      pdfBuf = generated.pdfBuffer;
      await examinerStore.updateReportPdfPath(evaluationId, generated.pdfStoragePath);
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Notutorr_Mains_Mark_Sheet.pdf"');
    return res.send(pdfBuf);
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Mark Sheet PDF generation failed.' });
  }
});

// 8. POST /api/examiner/evaluations/:id/feedback — Submit aspirant feedback
examinerRouter.post('/evaluations/:id/feedback', async (req: Request, res: Response) => {
  try {
    const evaluationId = String(req.params.id || '').trim();
    if (!evaluationId) {
      return res.status(400).json({ success: false, message: 'Missing evaluation ID.' });
    }
    const studentId = getStudentId(req);
    const rawRating = Number(req.body?.rating ?? 5);
    const rating = Number.isFinite(rawRating) ? Math.max(1, Math.min(5, Math.round(rawRating))) : 5;
    const remarks = String(req.body?.remarks || '').trim();
    const fb = await examinerStore.addFeedback({ evaluationId, studentId, rating, remarks });
    return res.status(201).json({ success: true, feedback: fb });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save feedback.' });
  }
});

// 9. GET /api/examiner/history — Evaluation history for student
examinerRouter.get('/history', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    if (!studentId || studentId === 'aspirant-current') {
      return res.json({ success: true, items: [] });
    }
    const items = await examinerStore.listHistory(studentId, 25);
    return res.json({ success: true, items });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load history.' });
  }
});

// 10. GET /api/examiner/evaluations/:id/pages/:pageNumber — Secure page preview
examinerRouter.get('/evaluations/:id/pages/:pageNumber', async (req: Request, res: Response) => {
  try {
    const evaluationId = String(req.params.id || '').trim();
    const pageNum = Number(req.params.pageNumber || 1);
    const { pages } = await examinerStore.getUploadsAndPages(evaluationId);
    const page = pages.find((p) => p.pageNumber === pageNum);
    if (!page) {
      return res.status(404).json({ success: false, message: 'Page not found.' });
    }
    const buf = readExaminerFile(page.storagePath);
    if (!buf) {
      return res.status(404).json({ success: false, message: 'Page file missing.' });
    }
    res.setHeader('Content-Type', page.mimeType);
    return res.send(buf);
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load page.' });
  }
});
