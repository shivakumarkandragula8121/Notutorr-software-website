import { Router, Request, Response } from 'express';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { getOptionalStudentId } from './studentAuthRouter';

export const coursesRouter = Router();

// GET /api/courses/bundle — fetch full courses catalog + student progress from Supabase
coursesRouter.get('/bundle', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) {
      return res.json({
        success: true,
        source: 'local-fallback',
        data: null,
      });
    }

    const p = getPool();
    const [papers, subjects, topics, lessons, materials, revisionNotes, questions, progress] = await Promise.all([
      p.query('SELECT payload FROM course_papers ORDER BY sort_order ASC'),
      p.query('SELECT payload FROM course_subjects ORDER BY sort_order ASC'),
      p.query('SELECT payload FROM course_topics ORDER BY sort_order ASC'),
      p.query('SELECT payload FROM course_lessons ORDER BY sort_order ASC'),
      p.query('SELECT lesson_id, payload FROM course_study_materials'),
      p.query('SELECT lesson_id, payload FROM course_revision_notes'),
      p.query('SELECT payload FROM course_questions'),
      p.query('SELECT payload FROM student_course_progress WHERE user_id = $1 LIMIT 1', [userId]),
    ]);

    const materialsMap: Record<string, any> = {};
    for (const row of materials.rows) {
      materialsMap[row.lesson_id] = row.payload;
    }

    const revisionMap: Record<string, any> = {};
    for (const row of revisionNotes.rows) {
      revisionMap[row.lesson_id] = row.payload;
    }

    return res.json({
      success: true,
      source: 'supabase-postgres',
      data: {
        papers: papers.rows.map((r) => r.payload),
        subjects: subjects.rows.map((r) => r.payload),
        topics: topics.rows.map((r) => r.payload),
        lessons: lessons.rows.map((r) => r.payload),
        materials: materialsMap,
        revisionNotes: revisionMap,
        questions: questions.rows.map((r) => r.payload),
        progress: progress.rows[0]?.payload || null,
      },
    });
  } catch (err: any) {
    console.error('GET /api/courses/bundle error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load courses.' });
  }
});

// PUT /api/courses/sync — Admin saves courses catalog to Supabase
coursesRouter.put('/sync', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      return res.json({ success: true, source: 'local-fallback' });
    }
    const { papers, subjects, topics, lessons, materials, revisionNotes, questions } = req.body || {};
    const client = await getPool().connect();

    try {
      await client.query('BEGIN');

      if (Array.isArray(papers)) {
        const ids = papers.map((x: any) => x.id);
        await client.query(ids.length ? 'DELETE FROM course_papers WHERE NOT (id = ANY($1::text[]))' : 'DELETE FROM course_papers', ids.length ? [ids] : []);
        for (const item of papers) {
          await client.query(
            `INSERT INTO course_papers (id, sort_order, status, payload, updated_at)
             VALUES ($1,$2,$3,$4::jsonb,NOW())
             ON CONFLICT (id) DO UPDATE SET sort_order=EXCLUDED.sort_order, status=EXCLUDED.status, payload=EXCLUDED.payload, updated_at=NOW()`,
            [item.id, Number(item.order || 0), item.status || 'published', JSON.stringify(item)]
          );
        }
      }

      if (Array.isArray(subjects)) {
        const ids = subjects.map((x: any) => x.id);
        await client.query(ids.length ? 'DELETE FROM course_subjects WHERE NOT (id = ANY($1::text[]))' : 'DELETE FROM course_subjects', ids.length ? [ids] : []);
        for (const item of subjects) {
          await client.query(
            `INSERT INTO course_subjects (id, paper_id, sort_order, status, payload, updated_at)
             VALUES ($1,$2,$3,$4,$5::jsonb,NOW())
             ON CONFLICT (id) DO UPDATE SET paper_id=EXCLUDED.paper_id, sort_order=EXCLUDED.sort_order, status=EXCLUDED.status, payload=EXCLUDED.payload, updated_at=NOW()`,
            [item.id, item.paperId || '', Number(item.order || 0), item.status || 'published', JSON.stringify(item)]
          );
        }
      }

      if (Array.isArray(topics)) {
        const ids = topics.map((x: any) => x.id);
        await client.query(ids.length ? 'DELETE FROM course_topics WHERE NOT (id = ANY($1::text[]))' : 'DELETE FROM course_topics', ids.length ? [ids] : []);
        for (const item of topics) {
          await client.query(
            `INSERT INTO course_topics (id, subject_id, paper_id, sort_order, payload, updated_at)
             VALUES ($1,$2,$3,$4,$5::jsonb,NOW())
             ON CONFLICT (id) DO UPDATE SET subject_id=EXCLUDED.subject_id, paper_id=EXCLUDED.paper_id, sort_order=EXCLUDED.sort_order, payload=EXCLUDED.payload, updated_at=NOW()`,
            [item.id, item.subjectId || '', item.paperId || '', Number(item.order || 0), JSON.stringify(item)]
          );
        }
      }

      if (Array.isArray(lessons)) {
        const ids = lessons.map((x: any) => x.id);
        await client.query(ids.length ? 'DELETE FROM course_lessons WHERE NOT (id = ANY($1::text[]))' : 'DELETE FROM course_lessons', ids.length ? [ids] : []);
        for (const item of lessons) {
          await client.query(
            `INSERT INTO course_lessons (id, topic_id, subject_id, paper_id, sort_order, payload, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6::jsonb,NOW())
             ON CONFLICT (id) DO UPDATE SET topic_id=EXCLUDED.topic_id, subject_id=EXCLUDED.subject_id, paper_id=EXCLUDED.paper_id, sort_order=EXCLUDED.sort_order, payload=EXCLUDED.payload, updated_at=NOW()`,
            [item.id, item.topicId || '', item.subjectId || '', item.paperId || '', Number(item.order || 0), JSON.stringify(item)]
          );
        }
      }

      if (materials && typeof materials === 'object') {
        const entries = Object.entries(materials);
        const ids = entries.map(([k]) => k);
        await client.query(ids.length ? 'DELETE FROM course_study_materials WHERE NOT (lesson_id = ANY($1::text[]))' : 'DELETE FROM course_study_materials', ids.length ? [ids] : []);
        for (const [lessonId, payload] of entries) {
          await client.query(
            `INSERT INTO course_study_materials (lesson_id, payload, updated_at)
             VALUES ($1,$2::jsonb,NOW())
             ON CONFLICT (lesson_id) DO UPDATE SET payload=EXCLUDED.payload, updated_at=NOW()`,
            [lessonId, JSON.stringify(payload)]
          );
        }
      }

      if (revisionNotes && typeof revisionNotes === 'object') {
        const entries = Object.entries(revisionNotes);
        const ids = entries.map(([k]) => k);
        await client.query(ids.length ? 'DELETE FROM course_revision_notes WHERE NOT (lesson_id = ANY($1::text[]))' : 'DELETE FROM course_revision_notes', ids.length ? [ids] : []);
        for (const [lessonId, payload] of entries) {
          await client.query(
            `INSERT INTO course_revision_notes (lesson_id, payload, updated_at)
             VALUES ($1,$2::jsonb,NOW())
             ON CONFLICT (lesson_id) DO UPDATE SET payload=EXCLUDED.payload, updated_at=NOW()`,
            [lessonId, JSON.stringify(payload)]
          );
        }
      }

      if (Array.isArray(questions)) {
        const ids = questions.map((x: any) => x.id);
        await client.query(ids.length ? 'DELETE FROM course_questions WHERE NOT (id = ANY($1::text[]))' : 'DELETE FROM course_questions', ids.length ? [ids] : []);
        for (const item of questions) {
          await client.query(
            `INSERT INTO course_questions (id, lesson_id, payload, updated_at)
             VALUES ($1,$2,$3::jsonb,NOW())
             ON CONFLICT (id) DO UPDATE SET lesson_id=EXCLUDED.lesson_id, payload=EXCLUDED.payload, updated_at=NOW()`,
            [item.id, item.lessonId || '', JSON.stringify(item)]
          );
        }
      }

      await client.query('COMMIT');
      return res.json({ success: true, source: 'supabase-postgres' });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err: any) {
    console.error('PUT /api/courses/sync error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to sync courses.' });
  }
});

// PUT /api/courses/progress — Student saves lesson/material completion progress
coursesRouter.put('/progress', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const { progress } = req.body || {};
    if (!progress) {
      return res.status(400).json({ success: false, message: 'progress payload is required.' });
    }

    if (isPostgresEnabled()) {
      await getPool().query(
        `INSERT INTO student_course_progress (user_id, payload, updated_at)
         VALUES ($1,$2::jsonb,NOW())
         ON CONFLICT (user_id) DO UPDATE SET payload=EXCLUDED.payload, updated_at=NOW()`,
        [userId, JSON.stringify(progress)]
      );
    }

    return res.json({ success: true });
  } catch (err: any) {
    console.error('PUT /api/courses/progress error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save progress.' });
  }
});
