import { Router, Request, Response } from 'express';
import { practiceCmsStore } from '../services/practiceCmsStore';
import { CmsPublishStatus } from '../../types/practiceCms';

export const practiceCmsRouter = Router();

function getAdminActor(req: Request): string {
  return String((req as any).adminUser || 'admin');
}

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const normalized = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (inQuotes) {
      if (ch === '"' && normalized[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

// ============================================================================
// ADMIN ENDPOINTS (/api/practice-cms/admin/* -> protected by requireAdminAuth)
// ============================================================================

practiceCmsRouter.get('/admin/overview', async (_req: Request, res: Response) => {
  try {
    const data = await practiceCmsStore.getOverview();
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load Practice CMS overview.' });
  }
});

practiceCmsRouter.get('/admin/papers', async (_req: Request, res: Response) => {
  try {
    const papers = await practiceCmsStore.listPapers();
    res.json({ success: true, data: papers });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to list papers.' });
  }
});

practiceCmsRouter.put('/admin/papers/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { publishNow = false, ...patch } = req.body || {};
    if (patch.durationMinutes !== undefined && Number(patch.durationMinutes) < 5) {
      return res.status(400).json({ success: false, message: 'Examination duration must be at least 5 minutes.' });
    }
    if (patch.maxMarks !== undefined && Number(patch.maxMarks) <= 0) {
      return res.status(400).json({ success: false, message: 'Maximum marks must be greater than zero.' });
    }
    if (patch.totalQuestions !== undefined && Number(patch.totalQuestions) < 1) {
      return res.status(400).json({ success: false, message: 'Total questions must be at least 1.' });
    }
    const updated = await practiceCmsStore.updatePaper(id, patch, Boolean(publishNow), getAdminActor(req));
    if (!updated) return res.status(404).json({ success: false, message: 'Paper not found.' });
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to update paper.' });
  }
});

// PRELIMS QUESTIONS
practiceCmsRouter.get('/admin/prelims-questions', async (req: Request, res: Response) => {
  try {
    const paperId = typeof req.query.paperId === 'string' ? req.query.paperId : undefined;
    const data = await practiceCmsStore.listPrelimsQuestions(paperId);
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to fetch Prelims questions.' });
  }
});

practiceCmsRouter.post('/admin/prelims-questions', async (req: Request, res: Response) => {
  try {
    if (!req.body?.questionText?.trim()) {
      return res.status(400).json({ success: false, message: 'Question text is required.' });
    }
    const saved = await practiceCmsStore.upsertPrelimsQuestion(req.body, getAdminActor(req));
    res.json({ success: true, data: saved });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to create Prelims question.' });
  }
});

practiceCmsRouter.put('/admin/prelims-questions/:id', async (req: Request, res: Response) => {
  try {
    const saved = await practiceCmsStore.upsertPrelimsQuestion(
      { ...req.body, id: req.params.id },
      getAdminActor(req)
    );
    res.json({ success: true, data: saved });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to update Prelims question.' });
  }
});

practiceCmsRouter.post('/admin/prelims-questions/:id/duplicate', async (req: Request, res: Response) => {
  try {
    const list = await practiceCmsStore.listPrelimsQuestions();
    const src = list.find((q) => q.id === req.params.id);
    if (!src) return res.status(404).json({ success: false, message: 'Question not found.' });
    const clone = await practiceCmsStore.upsertPrelimsQuestion(
      {
        ...src,
        id: undefined,
        questionNumber: list.filter((q) => q.paperId === src.paperId).length + 1,
        questionText: `[Copy] ${src.questionText}`,
        status: 'draft',
      },
      getAdminActor(req)
    );
    res.json({ success: true, data: clone });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to duplicate question.' });
  }
});

practiceCmsRouter.patch('/admin/prelims-questions/:id/status', async (req: Request, res: Response) => {
  try {
    const status = req.body?.status as CmsPublishStatus;
    if (!['draft', 'published', 'unpublished', 'archived'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }
    const updated = await practiceCmsStore.setPrelimsStatus(req.params.id, status, getAdminActor(req));
    if (!updated) return res.status(404).json({ success: false, message: 'Question not found.' });
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to change status.' });
  }
});

practiceCmsRouter.delete('/admin/prelims-questions/:id', async (req: Request, res: Response) => {
  try {
    await practiceCmsStore.deletePrelimsQuestion(req.params.id, getAdminActor(req));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to delete question.' });
  }
});

practiceCmsRouter.post('/admin/prelims-questions/bulk-import', async (req: Request, res: Response) => {
  try {
    const { paperId = 'prelims-gs', csvContent = '', autoPublish = false } = req.body || {};
    if (!String(csvContent).trim()) {
      return res.status(400).json({ success: false, message: 'CSV content is empty.' });
    }
    const rows = parseCsvRows(String(csvContent));
    if (rows.length < 2) {
      return res.status(400).json({ success: false, message: 'CSV must include header row plus at least 1 question row.' });
    }

    const header = rows[0].map((h) => h.toLowerCase().replace(/\s+/g, '_'));
    const idx = (name: string) => header.indexOf(name);
    const errors: Array<{ rowNumber: number; message: string }> = [];
    let importedCount = 0;

    for (let r = 1; r < rows.length; r++) {
      const cols = rows[r];
      const getVal = (k: string) => {
        const i = idx(k);
        return i >= 0 ? cols[i] || '' : '';
      };

      const qText = getVal('question_text');
      const optA = getVal('option_a');
      const optB = getVal('option_b');
      const optC = getVal('option_c');
      const optD = getVal('option_d');
      const correct = getVal('correct_option').toUpperCase();

      if (!qText) {
        errors.push({ rowNumber: r + 1, message: 'Missing question_text' });
        continue;
      }
      if (!optA || !optB) {
        errors.push({ rowNumber: r + 1, message: 'At least option_a and option_b are required' });
        continue;
      }
      if (!['A', 'B', 'C', 'D'].includes(correct)) {
        errors.push({ rowNumber: r + 1, message: `Invalid correct_option "${correct}" (expected A, B, C, or D)` });
        continue;
      }

      const options = [
        { key: 'A', text: optA },
        { key: 'B', text: optB },
        ...(optC ? [{ key: 'C', text: optC }] : []),
        ...(optD ? [{ key: 'D', text: optD }] : []),
      ];

      await practiceCmsStore.upsertPrelimsQuestion(
        {
          paperId,
          questionNumber: Number(getVal('question_number')) || undefined,
          sectionNumber: Number(getVal('section_number')) || 1,
          questionText: qText,
          options,
          correctOption: correct,
          explanationHtml: getVal('explanation') || '',
          subject: getVal('subject') || 'General Studies',
          topic: getVal('topic') || 'General',
          subtopic: getVal('subtopic') || '',
          difficulty: (['Easy', 'Medium', 'Hard'].includes(getVal('difficulty')) ? getVal('difficulty') : 'Medium') as any,
          marks: Number(getVal('marks')) || (paperId === 'prelims-csat' ? 2.5 : 2),
          negativeMarks: Number(getVal('negative_marks')) || (paperId === 'prelims-csat' ? 0.8333 : 0.6667),
          status: autoPublish ? 'published' : 'draft',
        },
        getAdminActor(req)
      );
      importedCount++;
    }

    res.json({
      success: true,
      data: {
        totalRows: rows.length - 1,
        importedCount,
        failedCount: errors.length,
        errors,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Bulk CSV import failed.' });
  }
});

// MAINS QUESTIONS
practiceCmsRouter.get('/admin/mains-questions', async (req: Request, res: Response) => {
  try {
    const paperId = typeof req.query.paperId === 'string' ? req.query.paperId : undefined;
    const data = await practiceCmsStore.listMainsQuestions(paperId);
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to fetch Mains questions.' });
  }
});

practiceCmsRouter.post('/admin/mains-questions', async (req: Request, res: Response) => {
  try {
    if (!req.body?.questionText?.trim()) {
      return res.status(400).json({ success: false, message: 'Mains question text is required.' });
    }
    const saved = await practiceCmsStore.upsertMainsQuestion(req.body, getAdminActor(req));
    res.json({ success: true, data: saved });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to save Mains question.' });
  }
});

practiceCmsRouter.put('/admin/mains-questions/:id', async (req: Request, res: Response) => {
  try {
    const saved = await practiceCmsStore.upsertMainsQuestion(
      { ...req.body, id: req.params.id },
      getAdminActor(req)
    );
    res.json({ success: true, data: saved });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to update Mains question.' });
  }
});

practiceCmsRouter.patch('/admin/mains-questions/:id/status', async (req: Request, res: Response) => {
  try {
    const status = req.body?.status as CmsPublishStatus;
    const updated = await practiceCmsStore.setMainsStatus(req.params.id, status, getAdminActor(req));
    if (!updated) return res.status(404).json({ success: false, message: 'Question not found.' });
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to update Mains question status.' });
  }
});

practiceCmsRouter.delete('/admin/mains-questions/:id', async (req: Request, res: Response) => {
  try {
    await practiceCmsStore.deleteMainsQuestion(req.params.id, getAdminActor(req));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to delete Mains question.' });
  }
});

// DAILY AWP QUESTIONS
practiceCmsRouter.get('/admin/awp-questions', async (req: Request, res: Response) => {
  try {
    const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId : undefined;
    const data = await practiceCmsStore.listAwpQuestions(categoryId);
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to fetch AWP questions.' });
  }
});

practiceCmsRouter.post('/admin/awp-questions', async (req: Request, res: Response) => {
  try {
    if (!req.body?.questionText?.trim()) {
      return res.status(400).json({ success: false, message: 'Daily AWP question text is required.' });
    }
    const saved = await practiceCmsStore.upsertAwpQuestion(req.body, getAdminActor(req));
    res.json({ success: true, data: saved });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to create AWP question.' });
  }
});

practiceCmsRouter.put('/admin/awp-questions/:id', async (req: Request, res: Response) => {
  try {
    const saved = await practiceCmsStore.upsertAwpQuestion(
      { ...req.body, id: req.params.id },
      getAdminActor(req)
    );
    res.json({ success: true, data: saved });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to update AWP question.' });
  }
});

practiceCmsRouter.patch('/admin/awp-questions/:id/status', async (req: Request, res: Response) => {
  try {
    const status = req.body?.status as CmsPublishStatus;
    const updated = await practiceCmsStore.setAwpStatus(req.params.id, status, getAdminActor(req));
    if (!updated) return res.status(404).json({ success: false, message: 'AWP question not found.' });
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to update AWP question status.' });
  }
});

practiceCmsRouter.delete('/admin/awp-questions/:id', async (req: Request, res: Response) => {
  try {
    await practiceCmsStore.deleteAwpQuestion(req.params.id, getAdminActor(req));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to delete AWP question.' });
  }
});

// INSTRUCTIONS & GUIDELINES
practiceCmsRouter.get('/admin/instructions', async (_req: Request, res: Response) => {
  try {
    const docs = await practiceCmsStore.listInstructions();
    res.json({ success: true, data: docs });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to list instructions.' });
  }
});

practiceCmsRouter.put('/admin/instructions/:slug', async (req: Request, res: Response) => {
  try {
    const { draftHtml = '', publishNow = false } = req.body || {};
    const saved = await practiceCmsStore.saveInstruction(
      req.params.slug,
      String(draftHtml),
      Boolean(publishNow),
      getAdminActor(req)
    );
    if (!saved) return res.status(404).json({ success: false, message: 'Instruction document not found.' });
    res.json({ success: true, data: saved });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to save instruction.' });
  }
});

// CENTRAL SETTINGS & EVALUATION SETTINGS
practiceCmsRouter.get('/admin/settings', async (_req: Request, res: Response) => {
  try {
    const settings = await practiceCmsStore.getSettings();
    res.json({ success: true, data: settings });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load settings.' });
  }
});

practiceCmsRouter.put('/admin/settings/:key', async (req: Request, res: Response) => {
  try {
    const key = req.params.key as 'awp_config' | 'system_rules' | 'evaluation_config';
    if (!['awp_config', 'system_rules', 'evaluation_config'].includes(key)) {
      return res.status(400).json({ success: false, message: 'Invalid settings key.' });
    }
    const { value, publishNow = false } = req.body || {};
    if (!value || typeof value !== 'object') {
      return res.status(400).json({ success: false, message: 'Settings payload object is required.' });
    }
    if (key === 'evaluation_config' && Array.isArray(value.criteria)) {
      const totalW = value.criteria.reduce((acc: number, c: any) => acc + Number(c.weightPercent || 0), 0);
      if (Math.abs(totalW - 100) > 0.5) {
        return res.status(400).json({ success: false, message: `Criteria weights must sum to 100% (currently ${totalW}%).` });
      }
    }
    if (key === 'awp_config' && Number(value.uploadWindowMinutes || 0) < 1) {
      return res.status(400).json({ success: false, message: 'Upload window must be at least 1 minute.' });
    }

    const result = await practiceCmsStore.saveSettings(key, value, Boolean(publishNow), getAdminActor(req));
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to save settings.' });
  }
});

// VERSIONS & GLOBAL PUBLISH WORKFLOW
practiceCmsRouter.get('/admin/versions', async (_req: Request, res: Response) => {
  try {
    const versions = await practiceCmsStore.listVersions();
    res.json({ success: true, data: versions });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load versions.' });
  }
});

practiceCmsRouter.post('/admin/publish-all', async (req: Request, res: Response) => {
  try {
    const summary = String(req.body?.changeSummary || 'Published updated Practice & Assessment configuration');
    const out = await practiceCmsStore.publishAllChanges(summary, getAdminActor(req));
    res.json({ success: true, data: out });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to publish bundle.' });
  }
});

// ============================================================================
// STUDENT-FACING PUBLIC DELIVERY ENDPOINTS (/api/practice-cms/public/*)
// Never expose unpublished items, draft instructions, answer keys, or admin settings
// ============================================================================

practiceCmsRouter.get('/public/bundle', async (_req: Request, res: Response) => {
  try {
    const bundle = await practiceCmsStore.getPublicBundle();
    res.json({ success: true, data: bundle });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load published Practice bundle.' });
  }
});

practiceCmsRouter.post('/public/score-prelims', async (req: Request, res: Response) => {
  try {
    const { paperId = 'prelims-gs', answers = {}, attemptSnapshot } = req.body || {};
    const scored = await practiceCmsStore.scorePrelimsQuestions(String(paperId), answers || {});
    if (attemptSnapshot?.id) {
      await practiceCmsStore.saveStudentAttemptSnapshot(attemptSnapshot);
    }
    res.json({ success: true, data: scored });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to score Prelims submission.' });
  }
});

practiceCmsRouter.post('/public/attempts', async (req: Request, res: Response) => {
  try {
    const payload = req.body || {};
    if (!payload.id || !payload.attemptKind) {
      return res.status(400).json({ success: false, message: 'id and attemptKind are required.' });
    }
    await practiceCmsStore.saveStudentAttemptSnapshot({
      id: String(payload.id),
      studentId: String(payload.studentId || 'aspirant-current'),
      attemptKind: payload.attemptKind,
      paperId: String(payload.paperId || 'gs-1'),
      configVersion: Number(payload.configVersion || 1),
      questionSnapshotJson: payload.questionSnapshotJson || {},
      submissionJson: payload.submissionJson || {},
      scoreObtained: payload.scoreObtained !== undefined ? Number(payload.scoreObtained) : null,
      maxMarks: Number(payload.maxMarks || 250),
      status: String(payload.status || 'completed'),
    });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to record immutable attempt.' });
  }
});
