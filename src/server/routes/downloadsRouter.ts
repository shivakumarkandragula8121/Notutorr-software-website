import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { requireAdminAuth } from '../middleware/adminAuth';
import { getOptionalStudentId } from './studentAuthRouter';
import { digitalLibraryRouter } from './digitalLibraryRouter';

export const downloadsRouter = Router();

downloadsRouter.use('/library', digitalLibraryRouter);

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds') ? path.join(os.tmpdir(), 'notutorr-data') : path.resolve(process.cwd(), 'data'));
const UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'uploads', 'downloads');
const DOWNLOADS_LOCAL_FILE = path.join(DATA_DIR, 'downloads_local.json');

interface DownloadsLocalState {
  categories: any[];
  resources: any[];
}

function readLocalDownloads(): DownloadsLocalState {
  try {
    if (fs.existsSync(DOWNLOADS_LOCAL_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DOWNLOADS_LOCAL_FILE, 'utf-8'));
      return {
        categories: Array.isArray(parsed?.categories) ? parsed.categories : [],
        resources: Array.isArray(parsed?.resources) ? parsed.resources : [],
      };
    }
  } catch {
    // ignore corrupt fallback
  }
  return { categories: [], resources: [] };
}

function writeLocalDownloads(state: DownloadsLocalState): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DOWNLOADS_LOCAL_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmp, DOWNLOADS_LOCAL_FILE);
}

function mapCategory(r: any) {
  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    description: r.description || '',
    iconName: r.icon_name || 'FileText',
    sortOrder: Number(r.sort_order || 0),
    isPublished: r.is_published !== false,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
  };
}

function mapResource(r: any) {
  return {
    id: r.id,
    categoryId: r.category_id,
    title: r.title,
    description: r.description || '',
    subject: r.subject || 'General',
    examStage: r.exam_stage || 'Both',
    paperTag: r.paper_tag || '',
    tags: Array.isArray(r.tags) ? r.tags : [],
    fileUrl: r.file_url,
    fileFormat: r.file_format || 'PDF',
    fileSize: r.file_size || '1.0 MB',
    author: r.author || '',
    edition: r.edition || '',
    recommendation: r.recommendation || '',
    isPublished: r.is_published !== false,
    isFeatured: Boolean(r.is_featured),
    publishAt: r.publish_at ? new Date(r.publish_at).toISOString() : null,
    sortOrder: Number(r.sort_order || 0),
    downloadCount: Number(r.download_count || 0),
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
    updatedAt: r.updated_at instanceof Date ? r.updated_at.toISOString() : r.updated_at,
  };
}

// GET /api/downloads — Student-facing published categories & due resources
downloadsRouter.get('/', async (_req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const local = readLocalDownloads();
      const now = Date.now();
      return res.json({
        success: true,
        categories: local.categories
          .filter((c) => c.isPublished !== false)
          .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0)),
        resources: local.resources
          .filter((r) => r.isPublished !== false && (!r.publishAt || new Date(r.publishAt).getTime() <= now))
          .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0)),
      });
    }
    const p = getPool();
    const [catsRes, resRes] = await Promise.all([
      p.query('SELECT * FROM downloads_categories WHERE is_published = TRUE ORDER BY sort_order ASC, created_at ASC'),
      p.query(
        `SELECT * FROM downloads_resources
         WHERE is_published = TRUE AND (publish_at IS NULL OR publish_at <= NOW())
         ORDER BY sort_order ASC, created_at DESC`
      ),
    ]);
    return res.json({
      success: true,
      categories: catsRes.rows.map(mapCategory),
      resources: resRes.rows.map(mapResource),
    });
  } catch (err: any) {
    console.error('GET /api/downloads error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load downloads.' });
  }
});

// GET /api/downloads/admin — Admin-only full catalog + analytics
downloadsRouter.get('/admin', requireAdminAuth, async (_req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const local = readLocalDownloads();
      const totalDownloads = local.resources.reduce((sum, r) => sum + Number(r.downloadCount || 0), 0);
      return res.json({
        success: true,
        categories: [...local.categories].sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0)),
        resources: [...local.resources].sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0)),
        totalDownloads,
      });
    }
    const p = getPool();
    const [catsRes, resRes, recentAnalytics] = await Promise.all([
      p.query('SELECT * FROM downloads_categories ORDER BY sort_order ASC, created_at ASC'),
      p.query('SELECT * FROM downloads_resources ORDER BY sort_order ASC, created_at DESC'),
      p.query('SELECT COUNT(*)::int AS total FROM downloads_analytics'),
    ]);
    const resources = resRes.rows.map(mapResource);
    const totalDownloads = resources.reduce((sum, r) => sum + r.downloadCount, 0);
    return res.json({
      success: true,
      categories: catsRes.rows.map(mapCategory),
      resources,
      totalDownloads,
      trackedEvents: recentAnalytics.rows[0]?.total || 0,
    });
  } catch (err: any) {
    console.error('GET /api/downloads/admin error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load admin downloads.' });
  }
});

// POST /api/downloads/upload — Admin file upload (Supabase Storage if configured, else local disk)
downloadsRouter.post('/upload', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { fileName, mimeType, base64Data } = req.body || {};
    if (!fileName || !base64Data) {
      return res.status(400).json({ success: false, message: 'fileName and base64Data are required.' });
    }
    const cleanBase64 = String(base64Data).includes(',') ? String(base64Data).split(',')[1] : String(base64Data);
    const buffer = Buffer.from(cleanBase64, 'base64');
    const safeName = `${Date.now()}-${String(fileName).replace(/[^a-zA-Z0-9._-]/g, '_')}`;

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && serviceKey) {
      const bucket = 'upsc-downloads';
      const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${safeName}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': mimeType || 'application/pdf',
          'x-upsert': 'true',
        },
        body: buffer,
      });
      if (uploadRes.ok) {
        return res.json({
          success: true,
          storage: 'supabase-storage',
          fileUrl: `${supabaseUrl}/storage/v1/object/public/${bucket}/${safeName}`,
          fileSize: `${(buffer.length / (1024 * 1024) >= 1 ? (buffer.length / (1024 * 1024)).toFixed(2) + ' MB' : Math.max(1, Math.round(buffer.length / 1024)) + ' KB')}`,
        });
      }
    }

    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(UPLOADS_DIR, safeName), buffer);
    return res.json({
      success: true,
      storage: 'local-uploads',
      fileUrl: `/uploads/downloads/${safeName}`,
      fileSize:
        buffer.length >= 1024 * 1024
          ? `${(buffer.length / (1024 * 1024)).toFixed(2)} MB`
          : `${Math.max(1, Math.round(buffer.length / 1024))} KB`,
    });
  } catch (err: any) {
    console.error('POST /api/downloads/upload error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'File upload failed.' });
  }
});

// Category CRUD (Admin)
downloadsRouter.post('/categories', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { name, description, iconName, isPublished, sortOrder } = req.body || {};
    if (!isPostgresEnabled()) {
      const local = readLocalDownloads();
      const idx = local.categories.findIndex((c) => c.id === id);
      if (idx !== -1) {
        local.categories[idx] = {
          ...local.categories[idx],
          ...(name !== undefined ? { name } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(iconName !== undefined ? { iconName } : {}),
          ...(isPublished !== undefined ? { isPublished } : {}),
          ...(sortOrder !== undefined ? { sortOrder: Number(sortOrder) } : {}),
        };
        writeLocalDownloads(local);
      }
      return res.json({ success: true, category: idx !== -1 ? local.categories[idx] : null });
    }
    if (!name) return res.status(400).json({ success: false, message: 'Category name is required.' });
    const id = `cat-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (!isPostgresEnabled()) {
      const local = readLocalDownloads();
      const cat = {
        id,
        name: name.trim(),
        slug,
        description: description || '',
        iconName: iconName || 'FolderOpen',
        sortOrder: Number(sortOrder || 10),
        isPublished: isPublished !== false,
        createdAt: new Date().toISOString(),
      };
      local.categories.push(cat);
      writeLocalDownloads(local);
      return res.status(201).json({ success: true, category: cat });
    }
    const result = await getPool().query(
      `INSERT INTO downloads_categories (id, name, slug, description, icon_name, sort_order, is_published)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [id, name.trim(), slug, description || '', iconName || 'FolderOpen', Number(sortOrder || 10), isPublished !== false]
    );
    return res.status(201).json({ success: true, category: mapCategory(result.rows[0]) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to create category.' });
  }
});

downloadsRouter.put('/categories/reorder', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { orderedIds } = req.body || {};
    if (!Array.isArray(orderedIds)) return res.status(400).json({ success: false, message: 'orderedIds array required.' });
    if (!isPostgresEnabled()) {
      const local = readLocalDownloads();
      orderedIds.forEach((cid: string, idx: number) => {
        const found = local.categories.find((c) => c.id === cid);
        if (found) found.sortOrder = idx + 1;
      });
      writeLocalDownloads(local);
      return res.json({ success: true });
    }
    const p = getPool();
    for (let i = 0; i < orderedIds.length; i++) {
      await p.query('UPDATE downloads_categories SET sort_order = $1, updated_at = NOW() WHERE id = $2', [i + 1, orderedIds[i]]);
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to reorder categories.' });
  }
});

downloadsRouter.put('/categories/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, iconName, isPublished, sortOrder } = req.body || {};
    if (!isPostgresEnabled()) {
      const local = readLocalDownloads();
      const idx = local.categories.findIndex((c) => c.id === id);
      if (idx !== -1) {
        local.categories[idx] = {
          ...local.categories[idx],
          ...(name !== undefined ? { name } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(iconName !== undefined ? { iconName } : {}),
          ...(isPublished !== undefined ? { isPublished } : {}),
          ...(sortOrder !== undefined ? { sortOrder: Number(sortOrder) } : {}),
        };
        writeLocalDownloads(local);
      }
      return res.json({ success: true, category: idx !== -1 ? local.categories[idx] : null });
    }
    const result = await getPool().query(
      `UPDATE downloads_categories
       SET name = COALESCE($1, name), description = COALESCE($2, description),
           icon_name = COALESCE($3, icon_name), is_published = COALESCE($4, is_published),
           sort_order = COALESCE($5, sort_order), updated_at = NOW()
       WHERE id = $6 RETURNING *`,
      [name, description, iconName, isPublished, sortOrder, id]
    );
    return res.json({ success: true, category: result.rows[0] ? mapCategory(result.rows[0]) : null });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update category.' });
  }
});

downloadsRouter.delete('/categories/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const local = readLocalDownloads();
      local.categories = local.categories.filter((c) => c.id !== req.params.id);
      local.resources = local.resources.filter((r) => r.categoryId !== req.params.id);
      writeLocalDownloads(local);
      return res.json({ success: true });
    }
    await getPool().query('DELETE FROM downloads_categories WHERE id = $1', [req.params.id]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete category.' });
  }
});

// Resource CRUD (Admin)
downloadsRouter.post('/resources', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.categoryId || !b.title || !b.fileUrl) {
      return res.status(400).json({ success: false, message: 'categoryId, title, and fileUrl are required.' });
    }
    const id = `res-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    if (!isPostgresEnabled()) {
      const local = readLocalDownloads();
      const nowIso = new Date().toISOString();
      const resource = {
        id,
        categoryId: b.categoryId,
        title: b.title.trim(),
        description: b.description || '',
        subject: b.subject || 'General',
        examStage: b.examStage || 'Both',
        paperTag: b.paperTag || '',
        tags: Array.isArray(b.tags) ? b.tags : [],
        fileUrl: b.fileUrl,
        fileFormat: b.fileFormat || 'PDF',
        fileSize: b.fileSize || '1.0 MB',
        author: b.author || '',
        edition: b.edition || '',
        recommendation: b.recommendation || '',
        isPublished: b.isPublished !== false,
        isFeatured: Boolean(b.isFeatured),
        publishAt: b.publishAt || null,
        sortOrder: Number(b.sortOrder || 10),
        downloadCount: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      local.resources.unshift(resource);
      writeLocalDownloads(local);
      return res.status(201).json({ success: true, resource });
    }
    const result = await getPool().query(
      `INSERT INTO downloads_resources (
         id, category_id, title, description, subject, exam_stage, paper_tag, tags,
         file_url, file_format, file_size, author, edition, recommendation,
         is_published, is_featured, publish_at, sort_order
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
       RETURNING *`,
      [
        id,
        b.categoryId,
        b.title.trim(),
        b.description || '',
        b.subject || 'General',
        b.examStage || 'Both',
        b.paperTag || '',
        JSON.stringify(Array.isArray(b.tags) ? b.tags : []),
        b.fileUrl,
        b.fileFormat || 'PDF',
        b.fileSize || '1.0 MB',
        b.author || '',
        b.edition || '',
        b.recommendation || '',
        b.isPublished !== false,
        Boolean(b.isFeatured),
        b.publishAt || null,
        Number(b.sortOrder || 10),
      ]
    );
    return res.status(201).json({ success: true, resource: mapResource(result.rows[0]) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to create resource.' });
  }
});

downloadsRouter.put('/resources/reorder', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { orderedIds } = req.body || {};
    if (!Array.isArray(orderedIds)) return res.status(400).json({ success: false, message: 'orderedIds array required.' });
    if (!isPostgresEnabled()) {
      const local = readLocalDownloads();
      orderedIds.forEach((rid: string, idx: number) => {
        const found = local.resources.find((r) => r.id === rid);
        if (found) found.sortOrder = idx + 1;
      });
      writeLocalDownloads(local);
      return res.json({ success: true });
    }
    const p = getPool();
    for (let i = 0; i < orderedIds.length; i++) {
      await p.query('UPDATE downloads_resources SET sort_order = $1, updated_at = NOW() WHERE id = $2', [i + 1, orderedIds[i]]);
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to reorder resources.' });
  }
});

downloadsRouter.put('/resources/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    if (!isPostgresEnabled()) {
      const local = readLocalDownloads();
      const idx = local.resources.findIndex((r) => r.id === req.params.id);
      if (idx !== -1) {
        local.resources[idx] = {
          ...local.resources[idx],
          ...b,
          updatedAt: new Date().toISOString(),
        };
        writeLocalDownloads(local);
      }
      return res.json({ success: true, resource: idx !== -1 ? local.resources[idx] : null });
    }
    const result = await getPool().query(
      `UPDATE downloads_resources
       SET category_id = COALESCE($1, category_id),
           title = COALESCE($2, title),
           description = COALESCE($3, description),
           subject = COALESCE($4, subject),
           exam_stage = COALESCE($5, exam_stage),
           paper_tag = COALESCE($6, paper_tag),
           tags = COALESCE($7::jsonb, tags),
           file_url = COALESCE($8, file_url),
           file_format = COALESCE($9, file_format),
           file_size = COALESCE($10, file_size),
           author = COALESCE($11, author),
           edition = COALESCE($12, edition),
           recommendation = COALESCE($13, recommendation),
           is_published = COALESCE($14, is_published),
           is_featured = COALESCE($15, is_featured),
           publish_at = $16,
           sort_order = COALESCE($17, sort_order),
           updated_at = NOW()
       WHERE id = $18 RETURNING *`,
      [
        b.categoryId,
        b.title,
        b.description,
        b.subject,
        b.examStage,
        b.paperTag,
        b.tags ? JSON.stringify(b.tags) : null,
        b.fileUrl,
        b.fileFormat,
        b.fileSize,
        b.author,
        b.edition,
        b.recommendation,
        b.isPublished,
        b.isFeatured,
        b.publishAt !== undefined ? b.publishAt || null : null,
        b.sortOrder,
        req.params.id,
      ]
    );
    return res.json({ success: true, resource: result.rows[0] ? mapResource(result.rows[0]) : null });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update resource.' });
  }
});

downloadsRouter.delete('/resources/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    if (!isPostgresEnabled()) {
      const local = readLocalDownloads();
      local.resources = local.resources.filter((r) => r.id !== req.params.id);
      writeLocalDownloads(local);
      return res.json({ success: true });
    }
    await getPool().query('DELETE FROM downloads_resources WHERE id = $1', [req.params.id]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete resource.' });
  }
});

// POST /api/downloads/resources/:id/track — Track student download
downloadsRouter.post('/resources/:id/track', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const { id } = req.params;
    if (isPostgresEnabled()) {
      const p = getPool();
      await p.query('UPDATE downloads_resources SET download_count = download_count + 1 WHERE id = $1', [id]);
      await p.query(
        'INSERT INTO downloads_analytics (id, resource_id, user_id) VALUES ($1,$2,$3)',
        [`dl-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`, id, userId]
      );
    } else {
      const local = readLocalDownloads();
      const found = local.resources.find((r) => r.id === id);
      if (found) {
        found.downloadCount = Number(found.downloadCount || 0) + 1;
        writeLocalDownloads(local);
      }
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to track download.' });
  }
});
