import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { getOptionalStudentId } from './studentAuthRouter';

export const skillsRouter = Router();

let schemaEnsured = false;

async function ensureSkillsSchema(): Promise<void> {
  if (schemaEnsured || !isPostgresEnabled()) return;
  const p = getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS skills (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Other',
      icon TEXT NOT NULL DEFAULT '🎯',
      why_learn TEXT DEFAULT '',
      current_level TEXT NOT NULL DEFAULT 'Beginner',
      target_level TEXT NOT NULL DEFAULT 'Advanced',
      target_date DATE,
      weekly_hours NUMERIC(5,2) NOT NULL DEFAULT 3,
      daily_minutes INTEGER NOT NULL DEFAULT 30,
      learning_objective TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'not_started',
      progress_percent INTEGER NOT NULL DEFAULT 0,
      total_practice_minutes INTEGER NOT NULL DEFAULT 0,
      last_practiced_at TIMESTAMPTZ,
      is_archived BOOLEAN NOT NULL DEFAULT FALSE,
      is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
      is_draft BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS skill_milestones (
      id TEXT PRIMARY KEY,
      skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL,
      stage_title TEXT NOT NULL,
      description TEXT DEFAULT '',
      target_date DATE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_completed BOOLEAN NOT NULL DEFAULT FALSE,
      completed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS skill_tasks (
      id TEXT PRIMARY KEY,
      milestone_id TEXT NOT NULL REFERENCES skill_milestones(id) ON DELETE CASCADE,
      skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      is_completed BOOLEAN NOT NULL DEFAULT FALSE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS practice_sessions (
      id TEXT PRIMARY KEY,
      skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL,
      practice_date DATE NOT NULL DEFAULT CURRENT_DATE,
      duration_minutes INTEGER NOT NULL DEFAULT 0,
      activity TEXT NOT NULL DEFAULT '',
      learned TEXT DEFAULT '',
      difficulties TEXT DEFAULT '',
      self_rating INTEGER NOT NULL DEFAULT 4,
      notes TEXT DEFAULT '',
      evidence_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS skill_resources (
      id TEXT PRIMARY KEY,
      skill_id TEXT REFERENCES skills(id) ON DELETE SET NULL,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      resource_type TEXT NOT NULL DEFAULT 'link',
      url TEXT DEFAULT '',
      folder_name TEXT DEFAULT 'General',
      tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      notes TEXT DEFAULT '',
      file_size BIGINT NOT NULL DEFAULT 0,
      mime_type TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS learning_paths (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS learning_path_skills (
      id TEXT PRIMARY KEY,
      path_id TEXT NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
      skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL,
      phase_label TEXT NOT NULL DEFAULT 'Month 1',
      sort_order INTEGER NOT NULL DEFAULT 0,
      milestone_note TEXT DEFAULT '',
      is_completed BOOLEAN NOT NULL DEFAULT FALSE
    );
    CREATE TABLE IF NOT EXISTS skill_reminders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      skill_id TEXT REFERENCES skills(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      reminder_type TEXT NOT NULL DEFAULT 'practice',
      due_date DATE,
      is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      is_dismissed BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  schemaEnsured = true;
}

const ALLOWED_EVIDENCE_EXT = new Set([
  'png', 'jpg', 'jpeg', 'webp', 'gif', 'pdf', 'doc', 'docx', 'txt', 'mp3', 'wav', 'mp4', 'webm',
]);

// GET /api/skills/bootstrap
skillsRouter.get('/bootstrap', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) {
      return res.json({ success: true, source: 'local-fallback', data: null });
    }
    await ensureSkillsSchema();
    const p = getPool();

    const [
      skillsRes,
      milestonesRes,
      tasksRes,
      sessionsRes,
      resourcesRes,
      pathsRes,
      pathSkillsRes,
      remindersRes,
    ] = await Promise.all([
      p.query('SELECT * FROM skills WHERE user_id = $1 AND is_deleted = FALSE ORDER BY updated_at DESC', [userId]),
      p.query('SELECT * FROM skill_milestones WHERE user_id = $1 ORDER BY sort_order ASC, created_at ASC', [userId]),
      p.query('SELECT * FROM skill_tasks WHERE user_id = $1 ORDER BY sort_order ASC, created_at ASC', [userId]),
      p.query('SELECT * FROM practice_sessions WHERE user_id = $1 ORDER BY practice_date DESC, created_at DESC', [userId]),
      p.query('SELECT * FROM skill_resources WHERE user_id = $1 ORDER BY created_at DESC', [userId]),
      p.query('SELECT * FROM learning_paths WHERE user_id = $1 ORDER BY updated_at DESC', [userId]),
      p.query('SELECT * FROM learning_path_skills WHERE user_id = $1 ORDER BY sort_order ASC', [userId]),
      p.query('SELECT * FROM skill_reminders WHERE user_id = $1 ORDER BY created_at DESC', [userId]),
    ]);

    const tasksByMilestone: Record<string, any[]> = {};
    for (const t of tasksRes.rows) {
      if (!tasksByMilestone[t.milestone_id]) tasksByMilestone[t.milestone_id] = [];
      tasksByMilestone[t.milestone_id].push({
        id: t.id,
        milestoneId: t.milestone_id,
        skillId: t.skill_id,
        title: t.title,
        isCompleted: Boolean(t.is_completed),
        sortOrder: Number(t.sort_order || 0),
      });
    }

    const milestonesBySkill: Record<string, any[]> = {};
    for (const m of milestonesRes.rows) {
      if (!milestonesBySkill[m.skill_id]) milestonesBySkill[m.skill_id] = [];
      milestonesBySkill[m.skill_id].push({
        id: m.id,
        skillId: m.skill_id,
        stageTitle: m.stage_title,
        description: m.description || '',
        targetDate: m.target_date ? new Date(m.target_date).toISOString().split('T')[0] : undefined,
        sortOrder: Number(m.sort_order || 0),
        isCompleted: Boolean(m.is_completed),
        completedAt: m.completed_at ? new Date(m.completed_at).toISOString() : undefined,
        tasks: tasksByMilestone[m.id] || [],
      });
    }

    const skills = skillsRes.rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      name: r.name,
      description: r.description || '',
      category: r.category || 'Other',
      icon: r.icon || '🎯',
      whyLearn: r.why_learn || '',
      currentLevel: r.current_level || 'Beginner',
      targetLevel: r.target_level || 'Advanced',
      targetDate: r.target_date ? new Date(r.target_date).toISOString().split('T')[0] : undefined,
      weeklyHours: Number(r.weekly_hours || 3),
      dailyMinutes: Number(r.daily_minutes || 30),
      learningObjective: r.learning_objective || '',
      status: r.status || 'not_started',
      progressPercent: Number(r.progress_percent || 0),
      totalPracticeMinutes: Number(r.total_practice_minutes || 0),
      lastPracticedAt: r.last_practiced_at ? new Date(r.last_practiced_at).toISOString() : undefined,
      isArchived: Boolean(r.is_archived),
      isDraft: Boolean(r.is_draft),
      milestones: milestonesBySkill[r.id] || [],
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
      updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
    }));

    const practiceSessions = sessionsRes.rows.map((s) => ({
      id: s.id,
      skillId: s.skill_id,
      userId: s.user_id,
      practiceDate: s.practice_date instanceof Date ? s.practice_date.toISOString().split('T')[0] : String(s.practice_date).slice(0, 10),
      durationMinutes: Number(s.duration_minutes || 0),
      activity: s.activity || '',
      learned: s.learned || '',
      difficulties: s.difficulties || '',
      selfRating: Number(s.self_rating || 4),
      notes: s.notes || '',
      evidence: Array.isArray(s.evidence_json) ? s.evidence_json : [],
      createdAt: s.created_at ? new Date(s.created_at).toISOString() : new Date().toISOString(),
    }));

    const resources = resourcesRes.rows.map((r) => ({
      id: r.id,
      skillId: r.skill_id || null,
      userId: r.user_id,
      title: r.title,
      resourceType: r.resource_type || 'link',
      url: r.url || '',
      folderName: r.folder_name || 'General',
      tags: Array.isArray(r.tags_json) ? r.tags_json : [],
      notes: r.notes || '',
      fileSize: Number(r.file_size || 0),
      mimeType: r.mime_type || '',
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    }));

    const pathItemsByPath: Record<string, any[]> = {};
    for (const ps of pathSkillsRes.rows) {
      if (!pathItemsByPath[ps.path_id]) pathItemsByPath[ps.path_id] = [];
      pathItemsByPath[ps.path_id].push({
        id: ps.id,
        pathId: ps.path_id,
        skillId: ps.skill_id,
        phaseLabel: ps.phase_label || 'Month 1',
        sortOrder: Number(ps.sort_order || 0),
        milestoneNote: ps.milestone_note || '',
        isCompleted: Boolean(ps.is_completed),
      });
    }

    const learningPaths = pathsRes.rows.map((lp) => ({
      id: lp.id,
      userId: lp.user_id,
      title: lp.title,
      description: lp.description || '',
      items: pathItemsByPath[lp.id] || [],
      createdAt: lp.created_at ? new Date(lp.created_at).toISOString() : new Date().toISOString(),
      updatedAt: lp.updated_at ? new Date(lp.updated_at).toISOString() : new Date().toISOString(),
    }));

    const reminders = remindersRes.rows.map((rm) => ({
      id: rm.id,
      userId: rm.user_id,
      skillId: rm.skill_id || null,
      title: rm.title,
      reminderType: rm.reminder_type || 'practice',
      dueDate: rm.due_date ? new Date(rm.due_date).toISOString().split('T')[0] : undefined,
      isEnabled: Boolean(rm.is_enabled),
      isDismissed: Boolean(rm.is_dismissed),
      createdAt: rm.created_at ? new Date(rm.created_at).toISOString() : new Date().toISOString(),
    }));

    return res.json({
      success: true,
      source: 'supabase-postgres',
      data: {
        userId,
        skills,
        practiceSessions,
        resources,
        learningPaths,
        reminders,
      },
    });
  } catch (err: any) {
    console.error('Skills bootstrap error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load skills' });
  }
});

// PUT /api/skills/skills/:id (upsert skill + milestones + tasks safely in a transaction)
skillsRouter.put('/skills/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureSkillsSchema();
    const p = getPool();
    const skillId = req.params.id;
    const s = req.body || {};

    const client = await p.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO skills (
          id, user_id, name, description, category, icon, why_learn, current_level, target_level,
          target_date, weekly_hours, daily_minutes, learning_objective, status, progress_percent,
          total_practice_minutes, last_practiced_at, is_archived, is_draft, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,NOW())
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          description = EXCLUDED.description,
          category = EXCLUDED.category,
          icon = EXCLUDED.icon,
          why_learn = EXCLUDED.why_learn,
          current_level = EXCLUDED.current_level,
          target_level = EXCLUDED.target_level,
          target_date = EXCLUDED.target_date,
          weekly_hours = EXCLUDED.weekly_hours,
          daily_minutes = EXCLUDED.daily_minutes,
          learning_objective = EXCLUDED.learning_objective,
          status = EXCLUDED.status,
          progress_percent = EXCLUDED.progress_percent,
          total_practice_minutes = EXCLUDED.total_practice_minutes,
          last_practiced_at = EXCLUDED.last_practiced_at,
          is_archived = EXCLUDED.is_archived,
          is_draft = EXCLUDED.is_draft,
          updated_at = NOW()
        WHERE skills.user_id = $2`,
        [
          skillId,
          userId,
          String(s.name || 'Untitled Skill'),
          String(s.description || ''),
          String(s.category || 'Other'),
          String(s.icon || '🎯'),
          String(s.whyLearn || ''),
          String(s.currentLevel || 'Beginner'),
          String(s.targetLevel || 'Advanced'),
          s.targetDate || null,
          Number(s.weeklyHours ?? 3),
          Number(s.dailyMinutes ?? 30),
          String(s.learningObjective || ''),
          String(s.status || 'not_started'),
          Number(s.progressPercent || 0),
          Number(s.totalPracticeMinutes || 0),
          s.lastPracticedAt || null,
          Boolean(s.isArchived),
          Boolean(s.isDraft),
        ]
      );

      if (Array.isArray(s.milestones)) {
        await client.query('DELETE FROM skill_milestones WHERE skill_id = $1 AND user_id = $2', [skillId, userId]);
        for (let i = 0; i < s.milestones.length; i++) {
          const m = s.milestones[i];
          const mId = m.id || `sm-${Date.now()}-${i}`;
          await client.query(
            `INSERT INTO skill_milestones (id, skill_id, user_id, stage_title, description, target_date, sort_order, is_completed, completed_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
            [
              mId,
              skillId,
              userId,
              String(m.stageTitle || `Stage ${i + 1}`),
              String(m.description || ''),
              m.targetDate || null,
              i,
              Boolean(m.isCompleted),
              m.completedAt || null,
            ]
          );
          if (Array.isArray(m.tasks)) {
            for (let j = 0; j < m.tasks.length; j++) {
              const t = m.tasks[j];
              await client.query(
                `INSERT INTO skill_tasks (id, milestone_id, skill_id, user_id, title, is_completed, sort_order)
                 VALUES ($1,$2,$3,$4,$5,$6,$7)`,
                [
                  t.id || `st-${Date.now()}-${i}-${j}`,
                  mId,
                  skillId,
                  userId,
                  String(t.title || ''),
                  Boolean(t.isCompleted),
                  j,
                ]
              );
            }
          }
        }
      }

      await client.query('COMMIT');
      return res.json({ success: true });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save skill' });
  }
});

// DELETE /api/skills/skills/:id
skillsRouter.delete('/skills/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureSkillsSchema();
    const p = getPool();
    await p.query('DELETE FROM skills WHERE id = $1 AND user_id = $2', [req.params.id, userId]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete skill' });
  }
});

// POST /api/skills/practice
skillsRouter.post('/practice', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureSkillsSchema();
    const p = getPool();
    const s = req.body || {};
    const id = s.id || `ps-${Date.now()}`;
    await p.query(
      `INSERT INTO practice_sessions (id, skill_id, user_id, practice_date, duration_minutes, activity, learned, difficulties, self_rating, notes, evidence_json)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb)`,
      [
        id,
        s.skillId,
        userId,
        s.practiceDate || new Date().toISOString().split('T')[0],
        Number(s.durationMinutes || 0),
        String(s.activity || ''),
        String(s.learned || ''),
        String(s.difficulties || ''),
        Number(s.selfRating || 4),
        String(s.notes || ''),
        JSON.stringify(Array.isArray(s.evidence) ? s.evidence : []),
      ]
    );
    await p.query(
      `UPDATE skills SET
        total_practice_minutes = total_practice_minutes + $3,
        last_practiced_at = NOW(),
        status = CASE WHEN status = 'not_started' THEN 'in_progress' ELSE status END,
        updated_at = NOW()
       WHERE id = $1 AND user_id = $2`,
      [s.skillId, userId, Number(s.durationMinutes || 0)]
    );
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to log practice' });
  }
});

// PUT /api/skills/resources/:id
skillsRouter.put('/resources/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureSkillsSchema();
    const p = getPool();
    const r = req.body || {};
    await p.query(
      `INSERT INTO skill_resources (id, skill_id, user_id, title, resource_type, url, folder_name, tags_json, notes, file_size, mime_type)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11)
       ON CONFLICT (id) DO UPDATE SET
         skill_id = EXCLUDED.skill_id,
         title = EXCLUDED.title,
         resource_type = EXCLUDED.resource_type,
         url = EXCLUDED.url,
         folder_name = EXCLUDED.folder_name,
         tags_json = EXCLUDED.tags_json,
         notes = EXCLUDED.notes
       WHERE skill_resources.user_id = $3`,
      [
        req.params.id,
        r.skillId || null,
        userId,
        String(r.title || 'Untitled Resource'),
        String(r.resourceType || 'link'),
        String(r.url || ''),
        String(r.folderName || 'General'),
        JSON.stringify(Array.isArray(r.tags) ? r.tags : []),
        String(r.notes || ''),
        Number(r.fileSize || 0),
        String(r.mimeType || ''),
      ]
    );
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save resource' });
  }
});

// DELETE /api/skills/resources/:id
skillsRouter.delete('/resources/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureSkillsSchema();
    const p = getPool();
    await p.query('DELETE FROM skill_resources WHERE id = $1 AND user_id = $2', [req.params.id, userId]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete resource' });
  }
});

// PUT /api/skills/paths/:id
skillsRouter.put('/paths/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureSkillsSchema();
    const p = getPool();
    const pathId = req.params.id;
    const lp = req.body || {};

    const client = await p.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO learning_paths (id, user_id, title, description, updated_at)
         VALUES ($1,$2,$3,$4,NOW())
         ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, updated_at = NOW()
         WHERE learning_paths.user_id = $2`,
        [pathId, userId, String(lp.title || 'Learning Path'), String(lp.description || '')]
      );
      if (Array.isArray(lp.items)) {
        await client.query('DELETE FROM learning_path_skills WHERE path_id = $1 AND user_id = $2', [pathId, userId]);
        for (let i = 0; i < lp.items.length; i++) {
          const item = lp.items[i];
          await client.query(
            `INSERT INTO learning_path_skills (id, path_id, skill_id, user_id, phase_label, sort_order, milestone_note, is_completed)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
            [
              item.id || `lps-${Date.now()}-${i}`,
              pathId,
              item.skillId,
              userId,
              String(item.phaseLabel || 'Month 1'),
              i,
              String(item.milestoneNote || ''),
              Boolean(item.isCompleted),
            ]
          );
        }
      }
      await client.query('COMMIT');
      return res.json({ success: true });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save learning path' });
  }
});

// DELETE /api/skills/paths/:id
skillsRouter.delete('/paths/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureSkillsSchema();
    const p = getPool();
    await p.query('DELETE FROM learning_paths WHERE id = $1 AND user_id = $2', [req.params.id, userId]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete learning path' });
  }
});

// PUT /api/skills/reminders/:id
skillsRouter.put('/reminders/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureSkillsSchema();
    const p = getPool();
    const rm = req.body || {};
    await p.query(
      `INSERT INTO skill_reminders (id, user_id, skill_id, title, reminder_type, due_date, is_enabled, is_dismissed)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         reminder_type = EXCLUDED.reminder_type,
         due_date = EXCLUDED.due_date,
         is_enabled = EXCLUDED.is_enabled,
         is_dismissed = EXCLUDED.is_dismissed
       WHERE skill_reminders.user_id = $2`,
      [
        req.params.id,
        userId,
        rm.skillId || null,
        String(rm.title || 'Practice Reminder'),
        String(rm.reminderType || 'practice'),
        rm.dueDate || null,
        rm.isEnabled !== undefined ? Boolean(rm.isEnabled) : true,
        Boolean(rm.isDismissed),
      ]
    );
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save reminder' });
  }
});

// DELETE /api/skills/reminders/:id
skillsRouter.delete('/reminders/:id', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureSkillsSchema();
    const p = getPool();
    await p.query('DELETE FROM skill_reminders WHERE id = $1 AND user_id = $2', [req.params.id, userId]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete reminder' });
  }
});

// POST /api/skills/upload (validated evidence/resource file upload)
skillsRouter.post('/upload', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const { fileName, dataUrl, mimeType } = req.body || {};
    if (!fileName || !dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ success: false, message: 'fileName and dataUrl are required.' });
    }
    const ext = path.extname(String(fileName)).replace('.', '').toLowerCase();
    if (!ALLOWED_EVIDENCE_EXT.has(ext)) {
      return res.status(400).json({ success: false, message: `Unsupported file type: .${ext}` });
    }
    const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeName = `${Date.now()}-${path.basename(String(fileName)).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const uploadDir = path.resolve(process.cwd(), 'data', 'uploads', 'skills', safeUser);
    fs.mkdirSync(uploadDir, { recursive: true });

    const base64Part = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
    const buffer = Buffer.from(base64Part, 'base64');
    if (buffer.length > 20 * 1024 * 1024) {
      return res.status(413).json({ success: false, message: 'File exceeds 20MB limit.' });
    }
    fs.writeFileSync(path.join(uploadDir, safeName), buffer);
    return res.json({
      success: true,
      data: {
        fileName: String(fileName),
        fileUrl: `/uploads/skills/${safeUser}/${safeName}`,
        mimeType: String(mimeType || 'application/octet-stream'),
        fileSize: buffer.length,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Upload failed' });
  }
});
