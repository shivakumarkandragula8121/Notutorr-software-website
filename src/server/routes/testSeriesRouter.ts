import { Router, Request, Response } from 'express';
import { db } from '../database/db';
import { getPool } from '../database/pgAdapter';
import { AdminMockTest } from '../../types/admin';
import { paginateList } from '../utils/pagination';
import { verifyStudentToken } from './studentAuthRouter';

export const testSeriesRouter = Router();

let attemptsTableReady = false;
async function ensureAttemptsTable(p: NonNullable<ReturnType<typeof getPool>>) {
  if (attemptsTableReady) return;
  await p.query(`
    CREATE TABLE IF NOT EXISTS public.test_series_attempts (
      id text PRIMARY KEY,
      student_id text NOT NULL,
      test_id text NOT NULL,
      test_title text NOT NULL,
      category text NOT NULL DEFAULT 'Prelims',
      paper_category text,
      score numeric(8,2) NOT NULL DEFAULT 0,
      max_marks numeric(8,2) NOT NULL DEFAULT 200,
      correct_count integer NOT NULL DEFAULT 0,
      incorrect_count integer NOT NULL DEFAULT 0,
      unattempted_count integer NOT NULL DEFAULT 0,
      accuracy_percentage integer NOT NULL DEFAULT 0,
      time_spent_seconds integer NOT NULL DEFAULT 0,
      answers jsonb NOT NULL DEFAULT '{}'::jsonb,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS idx_test_series_attempts_student_created
      ON public.test_series_attempts (student_id, created_at DESC);
  `);
  attemptsTableReady = true;
}

function getStudentIdFromReq(req: Request): string {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const session = token ? verifyStudentToken(token) : null;
  if (session?.sub) return String(session.sub);
  const bodyOrQueryId = req.body?.studentId || req.query?.studentId;
  return bodyOrQueryId ? String(bodyOrQueryId).trim() : '';
}

// GET all mock tests (live from Supabase Postgres when configured)
testSeriesRouter.get('/', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const { category, prelimsType, year, examId, isLive } = req.query;
  let list: AdminMockTest[] = [];

  const p = getPool();
  if (p) {
    try {
      const result = await p.query('SELECT payload FROM test_series ORDER BY created_at DESC');
      list = result.rows.map((r: any) => r.payload as AdminMockTest);
    } catch (err) {
      console.error('GET /api/test-series PG fallback:', err);
      list = db.get().testSeries;
    }
  } else {
    list = db.get().testSeries;
  }

  if (examId && examId !== 'all') {
    const target = String(examId).toUpperCase();
    list = list.filter((t) => {
      const scope = String(t.examId || 'UPSC_CSE').toUpperCase();
      return scope === 'SHARED' || scope === target;
    });
  }
  if (category) {
    list = list.filter((t) => t.category === String(category));
  }
  if (prelimsType) {
    list = list.filter((t) => t.prelimsType === String(prelimsType));
  }
  if (year) {
    list = list.filter((t) => String(t.year) === String(year));
  }
  if (isLive === 'true') {
    list = list.filter((t) => t.isLive !== false);
  }

  res.json({
    success: true,
    ...paginateList(list, req.query),
  });
});

// GET student test attempts
testSeriesRouter.get('/attempts', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const studentId = getStudentIdFromReq(req);
  if (!studentId) {
    return res.json({ success: true, data: [] });
  }
  const p = getPool();
  if (!p) {
    return res.json({ success: true, data: [] });
  }
  try {
    await ensureAttemptsTable(p);
    const result = await p.query(
      `SELECT id, student_id, test_id, test_title, category, paper_category, score, max_marks,
              correct_count, incorrect_count, unattempted_count, accuracy_percentage,
              time_spent_seconds, answers, created_at
       FROM test_series_attempts
       WHERE student_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [studentId]
    );
    res.json({ success: true, data: result.rows });
  } catch (err: any) {
    console.error('GET /api/test-series/attempts error:', err);
    res.status(500).json({ success: false, message: 'Failed to load test attempts.' });
  }
});

// POST save a student test attempt
testSeriesRouter.post('/attempts', async (req: Request, res: Response) => {
  const studentId = getStudentIdFromReq(req);
  const {
    testId,
    testTitle,
    category = 'Prelims',
    paperCategory = 'general-studies',
    score = 0,
    maxMarks = 200,
    correctCount = 0,
    incorrectCount = 0,
    unattemptedCount = 0,
    accuracyPercentage = 0,
    timeSpentSeconds = 0,
    answers = {},
  } = req.body || {};

  if (!testId || !testTitle) {
    return res.status(400).json({ success: false, message: 'testId and testTitle are required.' });
  }
  if (!studentId) {
    return res.status(200).json({ success: true, persisted: false, message: 'No studentId; skipped DB save.' });
  }

  const p = getPool();
  if (!p) {
    return res.status(200).json({ success: true, persisted: false });
  }

  const id = `tsa-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  try {
    await ensureAttemptsTable(p);
    await p.query(
      `INSERT INTO test_series_attempts
        (id, student_id, test_id, test_title, category, paper_category, score, max_marks,
         correct_count, incorrect_count, unattempted_count, accuracy_percentage, time_spent_seconds, answers)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb)`,
      [
        id,
        studentId,
        String(testId),
        String(testTitle),
        String(category),
        String(paperCategory),
        Number(score),
        Number(maxMarks),
        Number(correctCount),
        Number(incorrectCount),
        Number(unattemptedCount),
        Number(accuracyPercentage),
        Number(timeSpentSeconds),
        JSON.stringify(answers || {}),
      ]
    );
    res.status(201).json({ success: true, persisted: true, id });
  } catch (err: any) {
    console.error('POST /api/test-series/attempts error:', err);
    res.status(500).json({ success: false, message: 'Failed to save test attempt.' });
  }
});

// GET test series taxonomy
testSeriesRouter.get('/taxonomy', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: db.get().testTaxonomy,
  });
});

// PUT update test series taxonomy
testSeriesRouter.put('/taxonomy', (req: Request, res: Response) => {
  const nextTaxonomy = req.body;
  if (!nextTaxonomy || !Array.isArray(nextTaxonomy.years)) {
    return res.status(400).json({ success: false, message: 'Invalid test taxonomy payload' });
  }

  db.update((draft) => {
    draft.testTaxonomy = nextTaxonomy;
  });

  res.json({
    success: true,
    message: 'Test series taxonomy saved successfully',
    data: db.get().testTaxonomy,
  });
});

// POST add new mock test
testSeriesRouter.post('/', async (req: Request, res: Response) => {
  const body = req.body as AdminMockTest;
  if (!body.title) {
    return res.status(400).json({ success: false, message: 'Test title is required.' });
  }

  const newId = body.id || `mock-${Date.now()}`;
  const newTest: AdminMockTest = {
    ...body,
    id: newId,
    createdAt: body.createdAt || new Date().toISOString(),
  };

  db.update((draft) => {
    const idx = draft.testSeries.findIndex((t) => t.id === newId);
    if (idx !== -1) draft.testSeries[idx] = newTest;
    else draft.testSeries.unshift(newTest);
  });

  const p = getPool();
  if (p) {
    try {
      await p.query(
        `INSERT INTO test_series (id, exam_id, category, prelims_type, year, title, is_live, payload)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           exam_id=EXCLUDED.exam_id, category=EXCLUDED.category, prelims_type=EXCLUDED.prelims_type,
           year=EXCLUDED.year, title=EXCLUDED.title, is_live=EXCLUDED.is_live, payload=EXCLUDED.payload`,
        [
          newTest.id,
          newTest.examId || 'UPSC_CSE',
          newTest.category || 'Prelims',
          newTest.prelimsType || null,
          newTest.year || 2027,
          newTest.title,
          newTest.isLive !== false,
          JSON.stringify(newTest),
        ]
      );
    } catch (err) {
      console.error('POST /api/test-series PG write error:', err);
    }
  }

  res.status(201).json({ success: true, data: newTest });
});

// PUT update mock test
testSeriesRouter.put('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;

  let updated: AdminMockTest | null = null;
  db.update((draft) => {
    const idx = draft.testSeries.findIndex((t) => t.id === id);
    if (idx !== -1) {
      draft.testSeries[idx] = { ...draft.testSeries[idx], ...updates };
      updated = draft.testSeries[idx];
    }
  });

  const p = getPool();
  if (p) {
    try {
      if (!updated) {
        const existing = await p.query('SELECT payload FROM test_series WHERE id = $1', [id]);
        if (existing.rows.length > 0) {
          updated = { ...(existing.rows[0].payload as AdminMockTest), ...updates };
        }
      }
      if (updated) {
        await p.query(
          `UPDATE test_series SET
             exam_id=$2, category=$3, prelims_type=$4, year=$5, title=$6, is_live=$7, payload=$8::jsonb
           WHERE id=$1`,
          [
            id,
            updated.examId || 'UPSC_CSE',
            updated.category || 'Prelims',
            updated.prelimsType || null,
            updated.year || 2027,
            updated.title,
            updated.isLive !== false,
            JSON.stringify(updated),
          ]
        );
      }
    } catch (err) {
      console.error('PUT /api/test-series/:id PG write error:', err);
    }
  }

  if (!updated) return res.status(404).json({ success: false, message: 'Mock test not found' });
  res.json({ success: true, data: updated });
});

// DELETE mock test
testSeriesRouter.delete('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  let deleted = false;
  db.update((draft) => {
    const initialLen = draft.testSeries.length;
    draft.testSeries = draft.testSeries.filter((t) => t.id !== id);
    if (draft.testSeries.length !== initialLen) deleted = true;
  });

  const p = getPool();
  if (p) {
    try {
      const result = await p.query('DELETE FROM test_series WHERE id = $1', [id]);
      if ((result.rowCount || 0) > 0) deleted = true;
    } catch (err) {
      console.error('DELETE /api/test-series/:id PG error:', err);
    }
  }

  if (!deleted) return res.status(404).json({ success: false, message: 'Mock test not found' });
  res.json({ success: true, message: `Mock test ${id} deleted successfully` });
});
