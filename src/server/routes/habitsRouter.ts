import { Router, Request, Response } from 'express';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { getOptionalStudentId } from './studentAuthRouter';

export const habitsRouter = Router();

let schemaEnsured = false;

async function ensureHabitsSchema(): Promise<void> {
  if (schemaEnsured || !isPostgresEnabled()) return;
  const p = getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS habits (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      why_build TEXT DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Study & Learning',
      icon TEXT NOT NULL DEFAULT '🎯',
      target_type TEXT NOT NULL DEFAULT 'completion',
      target_value NUMERIC(10,2) NOT NULL DEFAULT 1,
      target_unit TEXT DEFAULT '',
      minimum_target NUMERIC(10,2),
      frequency TEXT NOT NULL DEFAULT 'daily',
      scheduled_days JSONB NOT NULL DEFAULT '[0,1,2,3,4,5,6]'::jsonb,
      preferred_time TEXT NOT NULL DEFAULT 'morning',
      scheduled_time_label TEXT DEFAULT '',
      start_date DATE NOT NULL DEFAULT CURRENT_DATE,
      end_date DATE,
      reminder_enabled BOOLEAN NOT NULL DEFAULT FALSE,
      reminder_time TEXT DEFAULT '07:00',
      reminder_frequency TEXT DEFAULT 'daily',
      status TEXT NOT NULL DEFAULT 'active',
      is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
      notes TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS habit_logs (
      id TEXT PRIMARY KEY,
      habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL,
      log_date DATE NOT NULL,
      status TEXT NOT NULL DEFAULT 'completed',
      target_value_snapshot NUMERIC(10,2) NOT NULL DEFAULT 1,
      actual_value NUMERIC(10,2) NOT NULL DEFAULT 0,
      completion_percentage INTEGER NOT NULL DEFAULT 0,
      notes TEXT DEFAULT '',
      completed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (habit_id, log_date)
    );
    CREATE TABLE IF NOT EXISTS habit_categories (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT '📌',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS habit_reminders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      reminder_time TEXT NOT NULL DEFAULT '07:00',
      reminder_days JSONB NOT NULL DEFAULT '[0,1,2,3,4,5,6]'::jsonb,
      enabled BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS habit_settings (
      user_id TEXT PRIMARY KEY,
      daily_reminders_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      week_start TEXT NOT NULL DEFAULT 'monday',
      default_view TEXT NOT NULL DEFAULT 'overview',
      show_rest_days BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  schemaEnsured = true;
}

// GET /api/habits/bootstrap
habitsRouter.get('/bootstrap', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) {
      return res.json({ success: true, source: 'local-fallback', data: null });
    }
    await ensureHabitsSchema();
    const p = getPool();

    const [habitsRes, logsRes, catsRes, settingsRes] = await Promise.all([
      p.query('SELECT * FROM habits WHERE user_id = $1 AND is_deleted = FALSE ORDER BY created_at DESC', [userId]),
      p.query('SELECT * FROM habit_logs WHERE user_id = $1 ORDER BY log_date DESC', [userId]),
      p.query('SELECT * FROM habit_categories WHERE user_id = $1 ORDER BY name ASC', [userId]),
      p.query('SELECT * FROM habit_settings WHERE user_id = $1 LIMIT 1', [userId]),
    ]);

    const habits = habitsRes.rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      name: r.name,
      description: r.description || '',
      whyBuild: r.why_build || '',
      category: r.category || 'Study & Learning',
      icon: r.icon || '🎯',
      targetType: r.target_type || 'completion',
      targetValue: Number(r.target_value || 1),
      targetUnit: r.target_unit || '',
      minimumTarget: r.minimum_target !== null ? Number(r.minimum_target) : undefined,
      frequency: r.frequency || 'daily',
      scheduledDays: Array.isArray(r.scheduled_days) ? r.scheduled_days : [0, 1, 2, 3, 4, 5, 6],
      preferredTime: r.preferred_time || 'morning',
      scheduledTimeLabel: r.scheduled_time_label || '',
      startDate: r.start_date instanceof Date ? r.start_date.toISOString().split('T')[0] : String(r.start_date).slice(0, 10),
      endDate: r.end_date ? (r.end_date instanceof Date ? r.end_date.toISOString().split('T')[0] : String(r.end_date).slice(0, 10)) : undefined,
      reminderEnabled: Boolean(r.reminder_enabled),
      reminderTime: r.reminder_time || '07:00',
      reminderFrequency: r.reminder_frequency || 'daily',
      status: r.status || 'active',
      notes: r.notes || '',
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
      updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
    }));

    const logs = logsRes.rows.map((l) => ({
      id: l.id,
      habitId: l.habit_id,
      userId: l.user_id,
      logDate: l.log_date instanceof Date ? l.log_date.toISOString().split('T')[0] : String(l.log_date).slice(0, 10),
      status: l.status || 'completed',
      targetValueSnapshot: Number(l.target_value_snapshot || 1),
      actualValue: Number(l.actual_value || 0),
      completionPercentage: Number(l.completion_percentage || 0),
      notes: l.notes || '',
      completedAt: l.completed_at ? new Date(l.completed_at).toISOString() : undefined,
      createdAt: l.created_at ? new Date(l.created_at).toISOString() : new Date().toISOString(),
      updatedAt: l.updated_at ? new Date(l.updated_at).toISOString() : new Date().toISOString(),
    }));

    const categories = catsRes.rows.map((c) => ({
      id: c.id,
      userId: c.user_id,
      name: c.name,
      icon: c.icon || '📌',
    }));

    const st = settingsRes.rows[0];
    const settings = st
      ? {
          userId: st.user_id,
          dailyRemindersEnabled: Boolean(st.daily_reminders_enabled),
          notificationsEnabled: Boolean(st.notifications_enabled),
          weekStart: st.week_start || 'monday',
          defaultView: st.default_view || 'overview',
          showRestDays: Boolean(st.show_rest_days),
        }
      : {
          userId,
          dailyRemindersEnabled: true,
          notificationsEnabled: true,
          weekStart: 'monday',
          defaultView: 'overview',
          showRestDays: true,
        };

    return res.json({
      success: true,
      source: 'supabase-postgres',
      data: { userId, habits, logs, categories, settings },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load habits' });
  }
});

// PUT /api/habits/habits/:id
habitsRouter.put('/habits/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureHabitsSchema();
    const p = getPool();
    const h = req.body || {};
    if (!h.name || !String(h.name).trim()) {
      return res.status(400).json({ success: false, message: 'Habit name is required.' });
    }
    await p.query(
      `INSERT INTO habits (
        id, user_id, name, description, why_build, category, icon, target_type, target_value,
        target_unit, minimum_target, frequency, scheduled_days, preferred_time, scheduled_time_label,
        start_date, end_date, reminder_enabled, reminder_time, reminder_frequency, status, notes, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15,$16,$17,$18,$19,$20,$21,$22,NOW())
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        why_build = EXCLUDED.why_build,
        category = EXCLUDED.category,
        icon = EXCLUDED.icon,
        target_type = EXCLUDED.target_type,
        target_value = EXCLUDED.target_value,
        target_unit = EXCLUDED.target_unit,
        minimum_target = EXCLUDED.minimum_target,
        frequency = EXCLUDED.frequency,
        scheduled_days = EXCLUDED.scheduled_days,
        preferred_time = EXCLUDED.preferred_time,
        scheduled_time_label = EXCLUDED.scheduled_time_label,
        start_date = EXCLUDED.start_date,
        end_date = EXCLUDED.end_date,
        reminder_enabled = EXCLUDED.reminder_enabled,
        reminder_time = EXCLUDED.reminder_time,
        reminder_frequency = EXCLUDED.reminder_frequency,
        status = EXCLUDED.status,
        notes = EXCLUDED.notes,
        updated_at = NOW()
      WHERE habits.user_id = $2`,
      [
        req.params.id,
        userId,
        String(h.name).trim(),
        String(h.description || ''),
        String(h.whyBuild || ''),
        String(h.category || 'Study & Learning'),
        String(h.icon || '🎯'),
        String(h.targetType || 'completion'),
        Number(h.targetValue || 1),
        String(h.targetUnit || ''),
        h.minimumTarget !== undefined && h.minimumTarget !== null ? Number(h.minimumTarget) : null,
        String(h.frequency || 'daily'),
        JSON.stringify(Array.isArray(h.scheduledDays) ? h.scheduledDays : [0, 1, 2, 3, 4, 5, 6]),
        String(h.preferredTime || 'morning'),
        String(h.scheduledTimeLabel || ''),
        h.startDate || new Date().toISOString().split('T')[0],
        h.endDate || null,
        Boolean(h.reminderEnabled),
        String(h.reminderTime || '07:00'),
        String(h.reminderFrequency || 'daily'),
        String(h.status || 'active'),
        String(h.notes || ''),
      ]
    );
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save habit' });
  }
});

// DELETE /api/habits/habits/:id
habitsRouter.delete('/habits/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureHabitsSchema();
    const p = getPool();
    await p.query('DELETE FROM habits WHERE id = $1 AND user_id = $2', [req.params.id, userId]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete habit' });
  }
});

// PUT /api/habits/logs (upsert by habit_id + log_date to prevent duplicates)
habitsRouter.put('/logs', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureHabitsSchema();
    const p = getPool();
    const l = req.body || {};
    if (!l.habitId || !l.logDate) {
      return res.status(400).json({ success: false, message: 'habitId and logDate are required.' });
    }
    const hCheck = await p.query('SELECT id FROM habits WHERE id = $1 AND user_id = $2', [l.habitId, userId]);
    if (hCheck.rows.length === 0) {
      return res.status(403).json({ success: false, message: 'Unauthorized habit access.' });
    }

    await p.query(
      `INSERT INTO habit_logs (
        id, habit_id, user_id, log_date, status, target_value_snapshot,
        actual_value, completion_percentage, notes, completed_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW())
      ON CONFLICT (habit_id, log_date) DO UPDATE SET
        status = EXCLUDED.status,
        target_value_snapshot = EXCLUDED.target_value_snapshot,
        actual_value = EXCLUDED.actual_value,
        completion_percentage = EXCLUDED.completion_percentage,
        notes = EXCLUDED.notes,
        completed_at = EXCLUDED.completed_at,
        updated_at = NOW()
      WHERE habit_logs.user_id = $3`,
      [
        l.id || `hl-${Date.now()}`,
        l.habitId,
        userId,
        l.logDate,
        String(l.status || 'completed'),
        Number(l.targetValueSnapshot || 1),
        Number(l.actualValue || 0),
        Number(l.completionPercentage || 0),
        String(l.notes || ''),
        l.status === 'completed' ? (l.completedAt || new Date().toISOString()) : null,
      ]
    );
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save habit log' });
  }
});

// DELETE /api/habits/logs/:habitId/:logDate
habitsRouter.delete('/logs/:habitId/:logDate', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureHabitsSchema();
    const p = getPool();
    await p.query('DELETE FROM habit_logs WHERE habit_id = $1 AND log_date = $2 AND user_id = $3', [
      req.params.habitId,
      req.params.logDate,
      userId,
    ]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to remove habit log' });
  }
});

// POST /api/habits/categories
habitsRouter.post('/categories', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureHabitsSchema();
    const p = getPool();
    const { id, name, icon } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }
    await p.query(
      `INSERT INTO habit_categories (id, user_id, name, icon) VALUES ($1,$2,$3,$4)`,
      [id || `hc-${Date.now()}`, userId, String(name).trim(), String(icon || '📌')]
    );
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to create category' });
  }
});

// PUT /api/habits/settings
habitsRouter.put('/settings', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureHabitsSchema();
    const p = getPool();
    const s = req.body || {};
    await p.query(
      `INSERT INTO habit_settings (user_id, daily_reminders_enabled, notifications_enabled, week_start, default_view, show_rest_days, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         daily_reminders_enabled = EXCLUDED.daily_reminders_enabled,
         notifications_enabled = EXCLUDED.notifications_enabled,
         week_start = EXCLUDED.week_start,
         default_view = EXCLUDED.default_view,
         show_rest_days = EXCLUDED.show_rest_days,
         updated_at = NOW()`,
      [
        userId,
        s.dailyRemindersEnabled !== undefined ? Boolean(s.dailyRemindersEnabled) : true,
        s.notificationsEnabled !== undefined ? Boolean(s.notificationsEnabled) : true,
        String(s.weekStart || 'monday'),
        String(s.defaultView || 'overview'),
        s.showRestDays !== undefined ? Boolean(s.showRestDays) : true,
      ]
    );
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save settings' });
  }
});
