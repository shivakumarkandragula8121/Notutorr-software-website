import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { examManagementStore } from '../services/examManagementStore';
import { db } from '../database/db';
import { getOptionalStudentId } from './studentAuthRouter';

export const studyPlansRouter = Router();

let studyPlanColEnsured = false;
async function ensureStudyPlanExamColumn() {
  if (studyPlanColEnsured || !isPostgresEnabled()) return;
  try {
    await getPool().query(
      `ALTER TABLE student_study_plans ADD COLUMN IF NOT EXISTS exam_id TEXT NOT NULL DEFAULT 'UPSC_CSE'`
    );
    studyPlanColEnsured = true;
  } catch {
    // non-fatal fallback if column check fails
  }
}

function normalizeExamId(raw?: string): string {
  const v = String(raw || '').trim().toUpperCase();
  if (!v) return 'UPSC_CSE';
  const known = examManagementStore.resolveKnownExamSync(v);
  if (known) return known.id;
  if (v === 'APPSC' || v === 'APPSC_GROUP_1') return 'APPSC_GROUP_1';
  if (v === 'TGPSC' || v === 'TSPSC' || v === 'TGPSC_GROUP_1') return 'TGPSC_GROUP_1';
  if (v === 'UPSC' || v === 'UPSC_CSE') return 'UPSC_CSE';
  return v.replace(/[^A-Z0-9_-]/g, '_');
}

function rowToPlan(row: any) {
  return {
    id: row.id,
    examId: normalizeExamId(row.exam_id || row.reminders_json?.examId),
    type: row.type,
    name: row.name,
    status: row.status,
    totalDays: Number(row.total_days),
    totalWeeks: Number(row.total_weeks),
    startDate:
      row.start_date instanceof Date
        ? row.start_date.toISOString().split('T')[0]
        : String(row.start_date).slice(0, 10),
    endDate:
      row.end_date instanceof Date
        ? row.end_date.toISOString().split('T')[0]
        : String(row.end_date).slice(0, 10),
    subjects: row.subjects_json || [],
    examComponents: row.exam_components_json || [],
    schedule: row.schedule_json || [],
    reminders: row.reminders_json || {},
    personalNotes: row.personal_notes_json || {},
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

// GET /api/study-plans — fetch all plans & activation history for the signed-in user
studyPlansRouter.get('/', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const filterExam = req.query.examId ? normalizeExamId(String(req.query.examId)) : null;

    if (!isPostgresEnabled()) {
      const store = (db.get() as any).studentStudyPlans || {};
      const userPlans: any[] = Array.isArray(store[userId]) ? store[userId] : [];
      const filtered = filterExam
        ? userPlans.filter((p) => normalizeExamId(p.examId) === filterExam)
        : userPlans;
      return res.json({ success: true, source: 'local-json', plans: filtered, history: [] });
    }

    await ensureStudyPlanExamColumn();
    const p = getPool();
    const [plansRes, histRes] = await Promise.all([
      filterExam
        ? p.query(
            `SELECT * FROM student_study_plans WHERE user_id = $1 AND COALESCE(exam_id, 'UPSC_CSE') = $2 ORDER BY updated_at DESC`,
            [userId, filterExam]
          )
        : p.query(
            'SELECT * FROM student_study_plans WHERE user_id = $1 ORDER BY updated_at DESC',
            [userId]
          ),
      p.query(
        'SELECT * FROM plan_activation_history WHERE user_id = $1 ORDER BY activated_at DESC LIMIT 30',
        [userId]
      ),
    ]);

    return res.json({
      success: true,
      source: 'supabase-postgres',
      plans: plansRes.rows.map(rowToPlan),
      history: histRes.rows,
    });
  } catch (err: any) {
    console.error('GET /api/study-plans error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load study plans.' });
  }
});

// POST /api/study-plans/activate — save & activate a plan for the user (archiving previous active plan)
studyPlansRouter.post('/activate', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const plan = req.body?.plan;
    if (!plan || !plan.id || !plan.name) {
      return res.status(400).json({ success: false, message: 'Valid plan payload is required.' });
    }
    const targetExam = normalizeExamId(plan.examId);
    const scopedPlan = { ...plan, examId: targetExam, status: 'active' };

    db.update((draft: any) => {
      if (!draft.studentStudyPlans) draft.studentStudyPlans = {};
      const list: any[] = Array.isArray(draft.studentStudyPlans[userId]) ? draft.studentStudyPlans[userId] : [];
      const updated = list.map((p) =>
        normalizeExamId(p.examId) === targetExam && (p.status === 'active' || p.status === 'paused') && p.id !== scopedPlan.id
          ? { ...p, status: 'archived', updatedAt: new Date().toISOString() }
          : p
      );
      const existingIdx = updated.findIndex((p) => p.id === scopedPlan.id);
      if (existingIdx !== -1) updated[existingIdx] = scopedPlan;
      else updated.unshift(scopedPlan);
      draft.studentStudyPlans[userId] = updated;
    });

    if (!isPostgresEnabled()) {
      return res.json({ success: true, source: 'local-json', plan: scopedPlan });
    }

    await ensureStudyPlanExamColumn();
    const client = await getPool().connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `UPDATE student_study_plans SET status = 'archived', updated_at = NOW()
         WHERE user_id = $1 AND COALESCE(exam_id, 'UPSC_CSE') = $2 AND status IN ('active', 'paused') AND id <> $3`,
        [userId, targetExam, plan.id]
      );

      await client.query(
        `INSERT INTO student_study_plans (
           id, user_id, exam_id, type, name, status, total_days, total_weeks, start_date, end_date,
           subjects_json, exam_components_json, schedule_json, reminders_json, personal_notes_json,
           created_at, updated_at
         ) VALUES ($1,$2,$3,$4,$5,'active',$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12::jsonb,$13::jsonb,$14::jsonb,NOW(),NOW())
         ON CONFLICT (id) DO UPDATE SET
           exam_id=EXCLUDED.exam_id, type=EXCLUDED.type, name=EXCLUDED.name, status='active', total_days=EXCLUDED.total_days,
           total_weeks=EXCLUDED.total_weeks, start_date=EXCLUDED.start_date, end_date=EXCLUDED.end_date,
           subjects_json=EXCLUDED.subjects_json, exam_components_json=EXCLUDED.exam_components_json,
           schedule_json=EXCLUDED.schedule_json, reminders_json=EXCLUDED.reminders_json,
           personal_notes_json=EXCLUDED.personal_notes_json, updated_at=NOW()`,
        [
          plan.id,
          userId,
          targetExam,
          plan.type || 'custom',
          plan.name,
          Number(plan.totalDays || 1),
          Number(plan.totalWeeks || 1),
          plan.startDate,
          plan.endDate,
          JSON.stringify(plan.subjects || []),
          JSON.stringify(plan.examComponents || []),
          JSON.stringify(plan.schedule || []),
          JSON.stringify(plan.reminders || {}),
          JSON.stringify(plan.personalNotes || {}),
        ]
      );

      const histId = `hist-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      await client.query(
        `INSERT INTO plan_activation_history (id, user_id, plan_id, plan_name, action, activated_at)
         VALUES ($1,$2,$3,$4,'activated',NOW())`,
        [histId, userId, plan.id, plan.name]
      );

      await client.query('COMMIT');
      return res.json({ success: true, source: 'supabase-postgres', plan: { ...plan, status: 'active' } });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err: any) {
    console.error('POST /api/study-plans/activate error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to activate plan.' });
  }
});

// PUT /api/study-plans/:planId — update status, schedule completions, reminders, or personal notes
studyPlansRouter.put('/:planId', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const { planId } = req.params;
    const plan = req.body?.plan;
    if (!plan) {
      return res.status(400).json({ success: false, message: 'plan payload is required.' });
    }

    const targetExam = normalizeExamId(plan.examId);
    db.update((draft: any) => {
      if (!draft.studentStudyPlans) draft.studentStudyPlans = {};
      const list: any[] = Array.isArray(draft.studentStudyPlans[userId]) ? draft.studentStudyPlans[userId] : [];
      draft.studentStudyPlans[userId] = list.map((p) => {
        if (p.id === planId) return { ...p, ...plan, examId: targetExam };
        if (plan.status === 'active' && normalizeExamId(p.examId) === targetExam && p.status === 'active') {
          return { ...p, status: 'archived', updatedAt: new Date().toISOString() };
        }
        return p;
      });
    });

    if (!isPostgresEnabled()) {
      return res.json({ success: true, source: 'local-json' });
    }

    await ensureStudyPlanExamColumn();
    const p = getPool();
    if (plan.status === 'active') {
      await p.query(
        `UPDATE student_study_plans SET status = 'archived', updated_at = NOW()
         WHERE user_id = $1 AND COALESCE(exam_id, 'UPSC_CSE') = $2 AND status = 'active' AND id <> $3`,
        [userId, targetExam, planId]
      );
    }

    await p.query(
      `UPDATE student_study_plans
       SET name = $1, status = $2, schedule_json = $3::jsonb, reminders_json = $4::jsonb,
           personal_notes_json = $5::jsonb, updated_at = NOW()
       WHERE id = $6 AND user_id = $7`,
      [
        plan.name,
        plan.status || 'active',
        JSON.stringify(plan.schedule || []),
        JSON.stringify(plan.reminders || {}),
        JSON.stringify(plan.personalNotes || {}),
        planId,
        userId,
      ]
    );

    return res.json({ success: true, source: 'supabase-postgres' });
  } catch (err: any) {
    console.error('PUT /api/study-plans/:planId error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update study plan.' });
  }
});

// DELETE /api/study-plans/:planId — delete a user's own study plan
studyPlansRouter.delete('/:planId', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const { planId } = req.params;
    db.update((draft: any) => {
      if (!draft.studentStudyPlans?.[userId]) return;
      draft.studentStudyPlans[userId] = draft.studentStudyPlans[userId].filter((p: any) => p.id !== planId);
    });
    if (isPostgresEnabled()) {
      await getPool().query('DELETE FROM student_study_plans WHERE id = $1 AND user_id = $2', [
        planId,
        userId,
      ]);
    }
    return res.json({ success: true });
  } catch (err: any) {
    console.error('DELETE /api/study-plans/:planId error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete study plan.' });
  }
});
