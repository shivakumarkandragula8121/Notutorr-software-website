import { Router, Request, Response } from 'express';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { requireStudentAuth } from './studentAuthRouter';

export const notebooksRouter = Router();
notebooksRouter.use(requireStudentAuth);

// GET /api/notebooks/bundle — load authenticated student's folders, pages, blocks, and study resources
notebooksRouter.get('/bundle', async (req: Request, res: Response) => {
  try {
    const userId = String((req as any).studentId || '');
    if (!isPostgresEnabled()) {
      return res.json({ success: true, source: 'local-fallback', data: null });
    }

    const p = getPool();
    const [folders, pages, blocks, resources] = await Promise.all([
      p.query('SELECT payload FROM notebook_folders WHERE user_id = $1', [userId]),
      p.query('SELECT payload FROM notebook_pages WHERE user_id = $1', [userId]),
      p.query('SELECT payload FROM notebook_blocks WHERE user_id = $1 ORDER BY position ASC', [userId]),
      p.query('SELECT payload FROM notebook_resources WHERE user_id = $1', [userId]),
    ]);

    return res.json({
      success: true,
      source: 'supabase-postgres',
      data: {
        folders: folders.rows.map((r) => r.payload),
        pages: pages.rows.map((r) => r.payload),
        blocks: blocks.rows.map((r) => r.payload),
        resources: resources.rows.map((r) => r.payload),
      },
    });
  } catch (err: any) {
    console.error('GET /api/notebooks/bundle error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load notebooks.' });
  }
});

// PUT /api/notebooks/sync — persist authenticated student's notebook state to Supabase
notebooksRouter.put('/sync', async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      return res.json({ success: true, source: 'local-fallback' });
    }
    const userId = String((req as any).studentId || '');
    const { folders, pages, blocks, resources } = req.body || {};
    const client = await getPool().connect();

    try {
      await client.query('BEGIN');

      if (Array.isArray(folders)) {
        const ids = folders.map((x: any) => x.id);
        await client.query(
          ids.length
            ? 'DELETE FROM notebook_folders WHERE user_id = $1 AND NOT (id = ANY($2::text[]))'
            : 'DELETE FROM notebook_folders WHERE user_id = $1',
          ids.length ? [userId, ids] : [userId]
        );
        for (const f of folders) {
          await client.query(
            `INSERT INTO notebook_folders (id, user_id, payload, updated_at)
             VALUES ($1,$2,$3::jsonb,NOW())
             ON CONFLICT (id) DO UPDATE SET user_id=EXCLUDED.user_id, payload=EXCLUDED.payload, updated_at=NOW()`,
            [f.id, userId, JSON.stringify(f)]
          );
        }
      }

      if (Array.isArray(pages)) {
        const ids = pages.map((x: any) => x.id);
        await client.query(
          ids.length
            ? 'DELETE FROM notebook_pages WHERE user_id = $1 AND NOT (id = ANY($2::text[]))'
            : 'DELETE FROM notebook_pages WHERE user_id = $1',
          ids.length ? [userId, ids] : [userId]
        );
        for (const pg of pages) {
          await client.query(
            `INSERT INTO notebook_pages (id, user_id, folder_id, payload, updated_at)
             VALUES ($1,$2,$3,$4::jsonb,NOW())
             ON CONFLICT (id) DO UPDATE SET user_id=EXCLUDED.user_id, folder_id=EXCLUDED.folder_id, payload=EXCLUDED.payload, updated_at=NOW()`,
            [pg.id, userId, pg.folderId || null, JSON.stringify(pg)]
          );
        }
      }

      if (Array.isArray(blocks)) {
        const ids = blocks.map((x: any) => x.id);
        await client.query(
          ids.length
            ? 'DELETE FROM notebook_blocks WHERE user_id = $1 AND NOT (id = ANY($2::text[]))'
            : 'DELETE FROM notebook_blocks WHERE user_id = $1',
          ids.length ? [userId, ids] : [userId]
        );
        for (const b of blocks) {
          await client.query(
            `INSERT INTO notebook_blocks (id, user_id, page_id, position, payload, updated_at)
             VALUES ($1,$2,$3,$4,$5::jsonb,NOW())
             ON CONFLICT (id) DO UPDATE SET user_id=EXCLUDED.user_id, page_id=EXCLUDED.page_id, position=EXCLUDED.position, payload=EXCLUDED.payload, updated_at=NOW()`,
            [b.id, userId, b.pageId || '', Number(b.position || 0), JSON.stringify(b)]
          );
        }
      }

      if (Array.isArray(resources)) {
        const ids = resources.map((x: any) => x.id);
        await client.query(
          ids.length
            ? 'DELETE FROM notebook_resources WHERE user_id = $1 AND NOT (id = ANY($2::text[]))'
            : 'DELETE FROM notebook_resources WHERE user_id = $1',
          ids.length ? [userId, ids] : [userId]
        );
        for (const r of resources) {
          await client.query(
            `INSERT INTO notebook_resources (id, user_id, payload, updated_at)
             VALUES ($1,$2,$3::jsonb,NOW())
             ON CONFLICT (id) DO UPDATE SET user_id=EXCLUDED.user_id, payload=EXCLUDED.payload, updated_at=NOW()`,
            [r.id, userId, JSON.stringify(r)]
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
    console.error('PUT /api/notebooks/sync error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to sync notebooks.' });
  }
});
