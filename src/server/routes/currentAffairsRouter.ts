import { Router, Request, Response } from 'express';
import { db } from '../database/db';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { AdminNewsCapsule } from '../../types/admin';
import { paginateList } from '../utils/pagination';
import { requireAdminAuth } from '../middleware/adminAuth';
import { broadcastPlatformConfigUpdate } from './authRouter';
import {
  deleteSynopsisById,
  getAdminSynopsisDashboard,
  getPublishedSynopsisForDate,
  listAllSynopses,
  removeDuplicateSynopsisTopics,
  syncEligibleArticlesIntoSynopsis,
  syncSynopsisOnArticleDelete,
  syncSynopsisOnArticleUpsert,
  updateSynopsisStatus,
  upsertAdminSynopsis,
} from '../services/caSynopsisService';

export const currentAffairsRouter = Router();

// ============================================================================
// DAILY CA SYNOPSIS — STUDENT & ADMIN ENDPOINTS (registered before /:id)
// ============================================================================

// Public/Student: published synopsis for requested IST date
currentAffairsRouter.get('/synopsis', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  try {
    const dateParam = req.query.date ? String(req.query.date) : undefined;
    const payload = await getPublishedSynopsisForDate(dateParam);
    return res.json({ success: true, data: payload });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load CA synopsis.' });
  }
});

// Admin: dashboard metrics, sections, topics, archive list & eligible articles
currentAffairsRouter.get('/synopsis/admin/dashboard', requireAdminAuth, async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  try {
    const dateParam = req.query.date ? String(req.query.date) : undefined;
    const data = await getAdminSynopsisDashboard(dateParam);
    return res.json({ success: true, data });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load synopsis admin dashboard.' });
  }
});

// Admin: archive / all synopses list
currentAffairsRouter.get('/synopsis/admin/list', requireAdminAuth, async (_req: Request, res: Response) => {
  try {
    const list = await listAllSynopses();
    return res.json({ success: true, data: list });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to list synopses.' });
  }
});

// Admin: create/update daily synopsis (common news, unified key topics, order, schedule/publish)
currentAffairsRouter.post('/synopsis/admin/save', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const body = req.body || {};
    if (!body.synopsisDate) {
      return res.status(400).json({ success: false, message: 'synopsisDate (YYYY-MM-DD) is required.' });
    }
    const saved = await upsertAdminSynopsis(body);
    broadcastPlatformConfigUpdate(new Date().toISOString(), { kind: 'sync', revision: `ca-syn-${Date.now()}` });
    return res.json({ success: true, data: saved });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save synopsis.' });
  }
});

// Admin: change publication status (draft | scheduled | published | archived)
currentAffairsRouter.post('/synopsis/admin/:id/status', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, scheduledFor } = req.body || {};
    if (!['draft', 'scheduled', 'published', 'archived'].includes(String(status))) {
      return res.status(400).json({ success: false, message: 'Invalid synopsis status.' });
    }
    const updated = await updateSynopsisStatus(id, status, scheduledFor || null);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Synopsis not found.' });
    }
    broadcastPlatformConfigUpdate(new Date().toISOString(), { kind: 'sync', revision: `ca-syn-${Date.now()}` });
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update status.' });
  }
});

// Admin: pull approved/published CA articles for a date into the synopsis review queue (as draft)
currentAffairsRouter.post('/synopsis/admin/:date/sync-eligible', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const result = await syncEligibleArticlesIntoSynopsis(req.params.date);
    broadcastPlatformConfigUpdate(new Date().toISOString(), { kind: 'sync', revision: `ca-syn-${Date.now()}` });
    return res.json({ success: true, data: result });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to sync eligible articles.' });
  }
});

// Admin: deduplicate topics by articleId / normalized title
currentAffairsRouter.post('/synopsis/admin/:id/deduplicate', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const result = await removeDuplicateSynopsisTopics(req.params.id);
    if (!result.detail) {
      return res.status(404).json({ success: false, message: 'Synopsis not found.' });
    }
    broadcastPlatformConfigUpdate(new Date().toISOString(), { kind: 'sync', revision: `ca-syn-${Date.now()}` });
    return res.json({ success: true, data: result });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to remove duplicate topics.' });
  }
});

// Admin: delete synopsis
currentAffairsRouter.delete('/synopsis/admin/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const ok = await deleteSynopsisById(req.params.id);
    if (!ok) {
      return res.status(404).json({ success: false, message: 'Synopsis not found.' });
    }
    broadcastPlatformConfigUpdate(new Date().toISOString(), { kind: 'sync', revision: `ca-syn-${Date.now()}` });
    return res.json({ success: true, message: 'Synopsis deleted.' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete synopsis.' });
  }
});

// ============================================================================
// CURRENT AFFAIRS ARTICLES CRUD
// ============================================================================

// GET all current affairs (live Postgres query when enabled, with in-memory fallback)
currentAffairsRouter.get('/', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const { date, paper, subject, examScope } = req.query;

  let list: AdminNewsCapsule[] = db.get().currentAffairs;

  if (isPostgresEnabled()) {
    try {
      const conditions: string[] = [];
      const params: any[] = [];
      if (date) {
        params.push(String(date));
        conditions.push(`published_date = $${params.length}`);
      }
      if (paper && paper !== 'all') {
        params.push(String(paper));
        conditions.push(`gs_paper = $${params.length}`);
      }
      if (subject && subject !== 'all') {
        params.push(String(subject));
        conditions.push(`subject = $${params.length}`);
      }
      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const pgRes = await getPool().query(
        `SELECT payload FROM public.current_affairs ${whereClause} ORDER BY published_date DESC, serial_number ASC, created_at DESC`,
        params
      );
      list = pgRes.rows.map((r: any) => r.payload as AdminNewsCapsule).filter(Boolean);
    } catch (err) {
      console.error('[currentAffairsRouter] Postgres GET / fallback to memory:', err);
    }
  } else {
    if (date) list = list.filter((c) => c.date === String(date));
    if (paper && paper !== 'all') list = list.filter((c) => c.gsPaper === String(paper));
    if (subject && subject !== 'all') list = list.filter((c) => c.subject === String(subject));
  }

  if (examScope && examScope !== 'all') {
    const target = String(examScope).toUpperCase();
    list = list.filter((c) => {
      const s = String(c.examScope || 'SHARED').toUpperCase();
      return s === 'SHARED' || s === target;
    });
  }

  res.json({
    success: true,
    ...paginateList(list, req.query),
  });
});

// GET single current affair
currentAffairsRouter.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  if (isPostgresEnabled()) {
    try {
      const pgRes = await getPool().query(`SELECT payload FROM public.current_affairs WHERE id = $1 LIMIT 1`, [id]);
      if (pgRes.rows[0]?.payload) {
        return res.json({ success: true, data: pgRes.rows[0].payload });
      }
    } catch {
      // fallback below
    }
  }
  const item = db.get().currentAffairs.find((c) => c.id === id);
  if (!item) return res.status(404).json({ success: false, message: 'Current affair not found' });
  res.json({ success: true, data: item });
});

// POST add new current affair
currentAffairsRouter.post('/', async (req: Request, res: Response) => {
  const body = req.body as AdminNewsCapsule;
  if (!body.title) {
    return res.status(400).json({ success: false, message: 'Article title is required.' });
  }

  const newId = body.id || `ca-${Date.now()}`;
  const newItem: AdminNewsCapsule = {
    ...body,
    id: newId,
    serialNumber: body.serialNumber || db.get().currentAffairs.length + 1,
    createdAt: new Date().toISOString(),
    // HARD RULE: Default to draft unless explicitly marked published by admin
    isPublished: body.isPublished === true ? true : false,
  };

  db.update((draft) => {
    draft.currentAffairs.unshift(newItem);
  });

  if (newItem.isPublished) {
    await syncSynopsisOnArticleUpsert(newItem, true).catch(() => {});
  }
  broadcastPlatformConfigUpdate(new Date().toISOString(), { kind: 'sync', revision: `ca-${Date.now()}` });

  res.status(201).json({ success: true, data: newItem });
});

// POST batch ingest from Notutorr CA Agent — HARD-LOCKED to isPublished: false (NEVER auto-publishes)
currentAffairsRouter.post('/ingest-batch', requireAdminAuth, async (req: Request, res: Response) => {
  const { articles } = req.body as { articles?: AdminNewsCapsule[] };
  if (!Array.isArray(articles) || articles.length === 0) {
    return res.status(400).json({ success: false, message: 'articles array is required.' });
  }

  const nowIso = new Date().toISOString();
  const created: AdminNewsCapsule[] = [];

  db.update((draft) => {
    let nextSerial = draft.currentAffairs.length + 1;
    for (const body of articles) {
      if (!body?.title) continue;
      const newId = body.id || `ca-agent-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item: AdminNewsCapsule = {
        ...body,
        id: newId,
        serialNumber: body.serialNumber || nextSerial++,
        createdAt: nowIso,
        // NON-NEGOTIABLE: Override any caller flag; always land as pending draft
        isPublished: false,
      };
      draft.currentAffairs.unshift(item);
      created.push(item);
    }
  });

  broadcastPlatformConfigUpdate(new Date().toISOString(), { kind: 'sync', revision: `ca-drafts-${Date.now()}` });
  res.status(201).json({
    success: true,
    count: created.length,
    draftsOnly: true,
    data: created,
    message: `${created.length} article(s) saved as Drafts awaiting explicit admin approval.`,
  });
});

// POST explicit one-click publish for approved pending drafts (by date or selected IDs)
currentAffairsRouter.post('/publish-by-date', requireAdminAuth, async (req: Request, res: Response) => {
  const { date, ids } = req.body as { date?: string; ids?: string[] };
  if (!date && (!Array.isArray(ids) || ids.length === 0)) {
    return res.status(400).json({ success: false, message: 'Provide date (YYYY-MM-DD) or ids[].' });
  }

  const idSet = Array.isArray(ids) && ids.length > 0 ? new Set(ids) : null;
  const publishedItems: AdminNewsCapsule[] = [];

  db.update((draft) => {
    for (const item of draft.currentAffairs) {
      if (item.isPublished === true) continue;
      const matchDate = date ? item.date === date : true;
      const matchId = idSet ? idSet.has(item.id) : true;
      if (matchDate && matchId) {
        item.isPublished = true;
        publishedItems.push(item);
      }
    }
  });

  for (const item of publishedItems) {
    await syncSynopsisOnArticleUpsert(item, true).catch(() => {});
  }
  if (publishedItems.length > 0) {
    broadcastPlatformConfigUpdate(new Date().toISOString(), { kind: 'sync', revision: `ca-pub-${Date.now()}` });
  }

  res.json({
    success: true,
    publishedCount: publishedItems.length,
    date: date || null,
    message: `Published ${publishedItems.length} approved article(s).`,
  });
});

// PUT update current affair
currentAffairsRouter.put('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;

  let updated: AdminNewsCapsule | null = null;
  db.update((draft) => {
    const idx = draft.currentAffairs.findIndex((c) => c.id === id);
    if (idx !== -1) {
      draft.currentAffairs[idx] = { ...draft.currentAffairs[idx], ...updates };
      updated = draft.currentAffairs[idx];
    }
  });

  if (!updated) return res.status(404).json({ success: false, message: 'Not found' });

  await syncSynopsisOnArticleUpsert(updated, false).catch(() => {});
  broadcastPlatformConfigUpdate(new Date().toISOString(), { kind: 'sync', revision: `ca-${Date.now()}` });
  res.json({ success: true, data: updated });
});

// DELETE current affair
currentAffairsRouter.delete('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  let deleted = false;
  db.update((draft) => {
    const initialLen = draft.currentAffairs.length;
    draft.currentAffairs = draft.currentAffairs.filter((c) => c.id !== id);
    if (draft.currentAffairs.length !== initialLen) deleted = true;
  });

  if (!deleted) return res.status(404).json({ success: false, message: 'Not found' });

  await syncSynopsisOnArticleDelete(id).catch(() => {});
  broadcastPlatformConfigUpdate(new Date().toISOString(), { kind: 'sync', revision: `ca-${Date.now()}` });
  res.json({ success: true, message: `Current affair ${id} deleted successfully` });
});
