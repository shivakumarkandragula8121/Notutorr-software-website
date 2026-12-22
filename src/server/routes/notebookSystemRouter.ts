import { Router, Request, Response, NextFunction } from 'express';
import mammoth from 'mammoth';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { db } from '../database/db';
import { verifyStudentToken } from './studentAuthRouter';
import { verifyAdminToken } from '../middleware/adminAuth';
import { ensureNotebookSchema, NotebookPlanFeatureFlags } from '../services/notebookSchema';
import { notebookLocalStore } from '../services/notebookLocalFallback';
import {
  buildSignedAttachmentUrl,
  deleteNotebookPrivateFile,
  readNotebookPrivateFile,
  storeNotebookPrivateFile,
  validateNotebookFile,
  verifySignedAttachmentToken,
} from '../services/notebookStorageEngine';
import {
  getAllNotebookPlans,
  getNextUpgradeTier,
  getRequiredTierForFeature,
  getUserNotebookQuotaBundle,
  logNotebookError,
  recalculateUserNotebookUsage,
} from '../services/notebookQuotas';
import { getServerPlanDisplayName } from '../utils/entitlements';

export const notebookSystemRouter = Router();

/**
 * Resolves authenticated student userId strictly from signed student token.
 * Rejects unauthenticated callers with 401 so student notes/attachments stay strictly isolated.
 */
function requireNotebookStudent(req: Request, res: Response, next: NextFunction) {
  if (req.path.startsWith('/admin') || req.path.startsWith('/attachments/')) {
    return next();
  }
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const session = token ? verifyStudentToken(token) : null;
  if (!session?.sub) {
    return res.status(401).json({ success: false, message: 'Student authentication required to access Notebook.' });
  }
  (req as any).nbStudentId = session.sub;
  next();
}

function getStudentIdFromReq(req: Request): string {
  return String((req as any).nbStudentId || '');
}

async function isPgReady(): Promise<boolean> {
  if (!isPostgresEnabled()) return false;
  return await ensureNotebookSchema();
}

function attachSignedUrlsToDoc(doc: any, userId: string) {
  if (!doc) return doc;
  const attachmentId = doc.attachment_id || '';
  if (attachmentId) {
    return {
      ...doc,
      file_url: buildSignedAttachmentUrl(attachmentId, userId, false),
      download_url: buildSignedAttachmentUrl(attachmentId, userId, true),
    };
  }
  return {
    ...doc,
    download_url: doc.file_url || '',
  };
}

function countWords(text: string): number {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  return clean.split(/\s+/).length;
}

function parseLinkMetadata(rawUrl: string) {
  let normalized = String(rawUrl || '').trim();
  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }
  const parsed = new URL(normalized);
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only http/https URLs are allowed.');
  }

  let platform = 'web';
  let thumbnailUrl = '';
  const ytMatch = normalized.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/
  );
  if (ytMatch) {
    platform = 'youtube';
    thumbnailUrl = `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
  } else if (/vimeo\.com/i.test(parsed.hostname)) {
    platform = 'vimeo';
  }

  return {
    url: parsed.toString(),
    hostname: parsed.hostname.replace(/^www\./, ''),
    platform,
    thumbnailUrl,
  };
}

function sanitizeImportedHtml(html: string): string {
  return String(html || '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/\sstyle\s*=\s*(['"]).*?\1/gi, '')
    .trim();
}

notebookSystemRouter.use(requireNotebookStudent);

// ============================================================================
// 1. QUOTA, PLAN CAPABILITIES & WORKSPACE SUMMARY
// ============================================================================

notebookSystemRouter.get('/quota', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const bundle = await getUserNotebookQuotaBundle(userId);
    const templates = usePg
      ? (await getPool().query('SELECT * FROM notebook_official_templates WHERE is_active = TRUE ORDER BY created_at DESC')).rows
      : notebookLocalStore.read((d) => d.templates.filter((t) => t.is_active !== false));

    return res.json({
      success: true,
      data: {
        ...bundle,
        officialTemplates: templates,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load quota.' });
  }
});

notebookSystemRouter.get('/workspace', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);

    if (!usePg) {
      const bundle = await getUserNotebookQuotaBundle(userId);
      const local = notebookLocalStore.read((d) => ({
        folders: d.folders.filter((f) => f.user_id === userId && !f.is_deleted),
        documents: d.documents.filter((doc) => doc.user_id === userId && !doc.is_deleted),
        links: d.links.filter((l) => l.user_id === userId && !l.is_deleted),
        officialTemplates: d.templates.filter((t) => t.is_active !== false),
      }));
      return res.json({
        success: true,
        source: 'local-fallback',
        data: {
          quota: bundle,
          folders: local.folders,
          documents: local.documents.map((doc) => attachSignedUrlsToDoc(doc, userId)),
          links: local.links,
          officialTemplates: local.officialTemplates,
        },
      });
    }

    const p = getPool();
    await p.query(`INSERT INTO notebook_workspaces (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`, [userId]);

    const [bundle, foldersRes, docsRes, linksRes, tmplRes] = await Promise.all([
      getUserNotebookQuotaBundle(userId),
      p.query('SELECT * FROM notebook_explorer_folders WHERE user_id = $1 AND is_deleted = FALSE ORDER BY sort_order ASC, name ASC', [userId]),
      p.query('SELECT * FROM notebook_documents WHERE user_id = $1 AND is_deleted = FALSE ORDER BY updated_at DESC LIMIT 200', [userId]),
      p.query('SELECT * FROM notebook_links WHERE user_id = $1 AND is_deleted = FALSE ORDER BY updated_at DESC LIMIT 200', [userId]),
      p.query('SELECT * FROM notebook_official_templates WHERE is_active = TRUE ORDER BY created_at DESC'),
    ]);

    return res.json({
      success: true,
      source: 'supabase-postgres',
      data: {
        quota: bundle,
        folders: foldersRes.rows,
        documents: docsRes.rows.map((d) => attachSignedUrlsToDoc(d, userId)),
        links: linksRes.rows,
        officialTemplates: tmplRes.rows,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load workspace.' });
  }
});

// ============================================================================
// 2. EXPLORER TREE (FOLDERS, DOCUMENTS, LINKS, RECYCLE BIN)
// ============================================================================

notebookSystemRouter.get('/explorer/tree', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);

    if (!usePg) {
      const quota = await getUserNotebookQuotaBundle(userId);
      const local = notebookLocalStore.read((d) => ({
        folders: d.folders.filter((f) => f.user_id === userId && !f.is_deleted),
        documents: d.documents.filter((doc) => doc.user_id === userId && !doc.is_deleted),
        links: d.links.filter((l) => l.user_id === userId && !l.is_deleted),
        deletedFolders: d.folders.filter((f) => f.user_id === userId && f.is_deleted),
        deletedDocuments: d.documents.filter((doc) => doc.user_id === userId && doc.is_deleted),
        deletedLinks: d.links.filter((l) => l.user_id === userId && l.is_deleted),
        officialTemplates: d.templates.filter((t) => t.is_active !== false),
      }));
      return res.json({
        success: true,
        source: 'local-fallback',
        data: {
          folders: local.folders,
          documents: local.documents.map((doc) => attachSignedUrlsToDoc(doc, userId)),
          links: local.links,
          deletedFolders: local.deletedFolders,
          deletedDocuments: local.deletedDocuments.map((doc) => attachSignedUrlsToDoc(doc, userId)),
          deletedLinks: local.deletedLinks,
          quota,
          officialTemplates: local.officialTemplates,
        },
      });
    }

    const p = getPool();
    const [folders, docs, links, delFolders, delDocs, delLinks, quota, tmplRes] = await Promise.all([
      p.query('SELECT * FROM notebook_explorer_folders WHERE user_id = $1 AND is_deleted = FALSE ORDER BY sort_order ASC, name ASC', [userId]),
      p.query('SELECT * FROM notebook_documents WHERE user_id = $1 AND is_deleted = FALSE ORDER BY updated_at DESC LIMIT 1000', [userId]),
      p.query('SELECT * FROM notebook_links WHERE user_id = $1 AND is_deleted = FALSE ORDER BY updated_at DESC LIMIT 500', [userId]),
      p.query('SELECT * FROM notebook_explorer_folders WHERE user_id = $1 AND is_deleted = TRUE ORDER BY deleted_at DESC', [userId]),
      p.query('SELECT * FROM notebook_documents WHERE user_id = $1 AND is_deleted = TRUE ORDER BY deleted_at DESC', [userId]),
      p.query('SELECT * FROM notebook_links WHERE user_id = $1 AND is_deleted = TRUE ORDER BY deleted_at DESC', [userId]),
      getUserNotebookQuotaBundle(userId),
      p.query('SELECT * FROM notebook_official_templates WHERE is_active = TRUE ORDER BY created_at DESC'),
    ]);

    return res.json({
      success: true,
      source: 'supabase-postgres',
      data: {
        folders: folders.rows,
        documents: docs.rows.map((d) => attachSignedUrlsToDoc(d, userId)),
        links: links.rows,
        deletedFolders: delFolders.rows,
        deletedDocuments: delDocs.rows.map((d) => attachSignedUrlsToDoc(d, userId)),
        deletedLinks: delLinks.rows,
        quota,
        officialTemplates: tmplRes.rows,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load explorer tree.' });
  }
});

// ============================================================================
// 3. FOLDERS & SUBFOLDERS (WITH QUOTA & CYCLE PROTECTION)
// ============================================================================

const UPSC_EXPLORER_TEMPLATE = [
  { name: 'GS Paper 1', color: '#E11D48' },
  { name: 'GS Paper 2', color: '#258FD0' },
  { name: 'GS Paper 3', color: '#10B981' },
  { name: 'GS Paper 4', color: '#8B5CF6' },
  { name: 'Essay', color: '#F59E0B' },
  { name: 'Optional Subject', color: '#EC4899' },
  { name: 'Prelims', color: '#06B6D4' },
  { name: 'Current Affairs', color: '#3B82F6' },
  { name: 'Personal Documents', color: '#64748B' },
];

notebookSystemRouter.post('/explorer/folders', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const b = req.body || {};
    const name = String(b.name || '').trim();
    if (!name) return res.status(400).json({ success: false, message: 'Folder name is required.' });

    const isUpdate = Boolean(b.id);
    const id = String(b.id || `expf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
    const parentId: string | null = b.parentId ? String(b.parentId) : null;

    if (!isUpdate) {
      const bundle = await getUserNotebookQuotaBundle(userId);
      if (!bundle.plan.features_json?.notebookEnabled) {
        return res.status(403).json({ success: false, code: 'FEATURE_LOCKED', message: 'Notebook is currently disabled on your plan.' });
      }
      if (bundle.usage.foldersCount >= bundle.plan.max_folders) {
        await logNotebookError(userId, 'quota_blocked', name, `Folder limit (${bundle.plan.max_folders}) reached`);
        return res.status(403).json({
          success: false,
          code: 'QUOTA_EXCEEDED',
          metric: 'folders',
          current: bundle.usage.foldersCount,
          limit: bundle.plan.max_folders,
          requiredPlan: getNextUpgradeTier(bundle.tier),
          requiredPlanDisplay: getServerPlanDisplayName(getNextUpgradeTier(bundle.tier)),
          message: `You have reached your ${bundle.plan.display_name} limit of ${bundle.plan.max_folders} folders.`,
        });
      }
    }

    if (!usePg) {
      const errResp = notebookLocalStore.write((d) => {
        const userFolders = d.folders.filter((f) => f.user_id === userId);
        if (isUpdate) {
          const idx = d.folders.findIndex((f) => f.id === id && f.user_id === userId);
          if (idx === -1) return { status: 404, message: 'Folder not found.' };
          if (parentId) {
            if (parentId === id) return { status: 400, message: 'Cannot move a folder into itself.' };
            const parentMap = new Map<string, string | null>();
            for (const f of userFolders) parentMap.set(f.id, f.parent_id);
            let cur: string | null = parentId;
            const visited = new Set<string>();
            while (cur && !visited.has(cur)) {
              if (cur === id) return { status: 400, message: 'Cannot move a parent folder into its own subfolder.' };
              visited.add(cur);
              cur = parentMap.get(cur) || null;
            }
          }
          d.folders[idx] = {
            ...d.folders[idx],
            parent_id: parentId,
            name,
            icon: b.icon || d.folders[idx].icon || 'folder',
            color: b.color || d.folders[idx].color || '#258FD0',
            is_starred: b.isStarred !== undefined ? Boolean(b.isStarred) : Boolean(d.folders[idx].is_starred),
            sort_order: Number(b.sortOrder ?? d.folders[idx].sort_order ?? 0),
            updated_at: new Date().toISOString(),
          };
        } else {
          if (parentId && !userFolders.some((f) => f.id === parentId && !f.is_deleted)) {
            return { status: 400, message: 'Destination parent folder not found.' };
          }
          const now = new Date().toISOString();
          d.folders.push({
            id,
            user_id: userId,
            parent_id: parentId,
            name,
            icon: b.icon || 'folder',
            color: b.color || '#258FD0',
            is_starred: Boolean(b.isStarred),
            is_deleted: false,
            deleted_at: null,
            sort_order: Number(b.sortOrder || 0),
            created_at: now,
            updated_at: now,
          });
        }
        return null;
      });
      if (errResp) return res.status(errResp.status).json({ success: false, message: errResp.message });
      await recalculateUserNotebookUsage(userId);
      return res.json({ success: true, id });
    }

    const p = getPool();
    if (isUpdate) {
      const existing = await p.query('SELECT id FROM notebook_explorer_folders WHERE id = $1 AND user_id = $2 LIMIT 1', [id, userId]);
      if (existing.rows.length === 0) return res.status(404).json({ success: false, message: 'Folder not found.' });
      if (parentId) {
        if (parentId === id) return res.status(400).json({ success: false, message: 'Cannot move a folder into itself.' });
        const allFolders = await p.query('SELECT id, parent_id FROM notebook_explorer_folders WHERE user_id = $1', [userId]);
        const parentMap = new Map<string, string | null>();
        for (const row of allFolders.rows) parentMap.set(row.id, row.parent_id);
        let cursor: string | null = parentId;
        const visited = new Set<string>();
        while (cursor && !visited.has(cursor)) {
          if (cursor === id) return res.status(400).json({ success: false, message: 'Cannot move a parent folder into its own subfolder.' });
          visited.add(cursor);
          cursor = parentMap.get(cursor) || null;
        }
      }
    }

    if (parentId) {
      const parentCheck = await p.query(
        'SELECT id FROM notebook_explorer_folders WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE LIMIT 1',
        [parentId, userId]
      );
      if (parentCheck.rows.length === 0) return res.status(400).json({ success: false, message: 'Destination parent folder not found.' });
    }

    await p.query(
      `INSERT INTO notebook_explorer_folders (id, user_id, parent_id, name, icon, color, is_starred, sort_order, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
       ON CONFLICT (id) DO UPDATE SET
         parent_id = EXCLUDED.parent_id,
         name = EXCLUDED.name,
         icon = EXCLUDED.icon,
         color = EXCLUDED.color,
         is_starred = EXCLUDED.is_starred,
         sort_order = EXCLUDED.sort_order,
         updated_at = NOW()`,
      [id, userId, parentId, name, b.icon || 'folder', b.color || '#258FD0', Boolean(b.isStarred), Number(b.sortOrder || 0)]
    );

    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save folder.' });
  }
});

notebookSystemRouter.post('/explorer/folders/seed-upsc', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const bundle = await getUserNotebookQuotaBundle(userId);
    const availableSlots = Math.max(0, bundle.plan.max_folders - bundle.usage.foldersCount);
    if (availableSlots === 0) {
      return res.status(403).json({
        success: false,
        code: 'QUOTA_EXCEEDED',
        metric: 'folders',
        current: bundle.usage.foldersCount,
        limit: bundle.plan.max_folders,
        requiredPlan: getNextUpgradeTier(bundle.tier),
        requiredPlanDisplay: getServerPlanDisplayName(getNextUpgradeTier(bundle.tier)),
        message: `Folder quota reached (${bundle.plan.max_folders}). Upgrade to add UPSC starter folders.`,
      });
    }

    const toCreate = UPSC_EXPLORER_TEMPLATE.slice(0, availableSlots);
    if (!usePg) {
      const now = new Date().toISOString();
      notebookLocalStore.write((d) => {
        toCreate.forEach((f, i) => {
          const fid = `expf-upsc-${userId}-${i + 1}`;
          if (!d.folders.some((ex) => ex.id === fid)) {
            d.folders.push({
              id: fid,
              user_id: userId,
              parent_id: null,
              name: f.name,
              icon: 'folder',
              color: f.color,
              is_starred: false,
              is_deleted: false,
              sort_order: i,
              created_at: now,
              updated_at: now,
            });
          }
        });
      });
      await recalculateUserNotebookUsage(userId);
      return res.json({ success: true, created: toCreate.length });
    }

    const p = getPool();
    for (let i = 0; i < toCreate.length; i++) {
      const f = toCreate[i];
      await p.query(
        `INSERT INTO notebook_explorer_folders (id, user_id, parent_id, name, color, sort_order)
         VALUES ($1,$2,NULL,$3,$4,$5) ON CONFLICT (id) DO NOTHING`,
        [`expf-upsc-${userId}-${i + 1}`, userId, f.name, f.color, i]
      );
    }
    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true, created: toCreate.length });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to seed UPSC folders.' });
  }
});

notebookSystemRouter.post('/explorer/folders/:id/duplicate', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);
    const bundle = await getUserNotebookQuotaBundle(userId);
    if (bundle.usage.foldersCount >= bundle.plan.max_folders) {
      return res.status(403).json({
        success: false,
        code: 'QUOTA_EXCEEDED',
        metric: 'folders',
        current: bundle.usage.foldersCount,
        limit: bundle.plan.max_folders,
        requiredPlan: getNextUpgradeTier(bundle.tier),
        message: `Folder limit (${bundle.plan.max_folders}) reached.`,
      });
    }

    const newId = `expf-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    if (!usePg) {
      const ok = notebookLocalStore.write((d) => {
        const src = d.folders.find((f) => f.id === id && f.user_id === userId);
        if (!src) return false;
        const now = new Date().toISOString();
        d.folders.push({ ...src, id: newId, name: `${src.name} (Copy)`, created_at: now, updated_at: now });
        return true;
      });
      if (!ok) return res.status(404).json({ success: false, message: 'Folder not found.' });
      await recalculateUserNotebookUsage(userId);
      return res.json({ success: true, id: newId });
    }

    const p = getPool();
    const srcRes = await p.query('SELECT * FROM notebook_explorer_folders WHERE id = $1 AND user_id = $2 LIMIT 1', [id, userId]);
    const src = srcRes.rows[0];
    if (!src) return res.status(404).json({ success: false, message: 'Folder not found.' });

    await p.query(
      `INSERT INTO notebook_explorer_folders (id, user_id, parent_id, name, icon, color, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [newId, userId, src.parent_id, `${src.name} (Copy)`, src.icon, src.color, src.sort_order]
    );
    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true, id: newId });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to duplicate folder.' });
  }
});

notebookSystemRouter.post('/explorer/folders/:id/restore', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);
    if (!usePg) {
      notebookLocalStore.write((d) => {
        const f = d.folders.find((x) => x.id === id && x.user_id === userId);
        if (f) { f.is_deleted = false; f.deleted_at = null; f.updated_at = new Date().toISOString(); }
      });
    } else {
      await getPool().query(
        'UPDATE notebook_explorer_folders SET is_deleted = FALSE, deleted_at = NULL, updated_at = NOW() WHERE id = $1 AND user_id = $2',
        [id, userId]
      );
    }
    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to restore folder.' });
  }
});

notebookSystemRouter.delete('/explorer/folders/:id', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);
    const perm = req.query.permanent === 'true';

    if (!usePg) {
      notebookLocalStore.write((d) => {
        if (perm) {
          d.documents.forEach((doc) => { if (doc.user_id === userId && doc.folder_id === id) doc.folder_id = null; });
          d.folders = d.folders.filter((f) => !(f.user_id === userId && (f.id === id || f.parent_id === id)));
        } else {
          const f = d.folders.find((x) => x.id === id && x.user_id === userId);
          if (f) { f.is_deleted = true; f.deleted_at = new Date().toISOString(); f.updated_at = new Date().toISOString(); }
        }
      });
    } else {
      const p = getPool();
      if (perm) {
        await p.query('UPDATE notebook_documents SET folder_id = NULL WHERE folder_id = $1 AND user_id = $2', [id, userId]);
        await p.query('DELETE FROM notebook_explorer_folders WHERE id = $1 AND user_id = $2', [id, userId]);
      } else {
        await p.query(
          'UPDATE notebook_explorer_folders SET is_deleted = TRUE, deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND user_id = $2',
          [id, userId]
        );
      }
    }
    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete folder.' });
  }
});

// ============================================================================
// 4. PRIVATE ATTACHMENTS, SECURE UPLOAD & SIGNED FILE STREAMING
// ============================================================================

async function processPrivateUpload(
  userId: string,
  fileName: string,
  base64Data: string,
  mimeType: string,
  pageId: string | null = null
) {
  const usePg = await isPgReady();
  const bundle = await getUserNotebookQuotaBundle(userId);
  const rawBase64 = String(base64Data).includes(',') ? String(base64Data).split(',')[1] : String(base64Data);
  const buffer = Buffer.from(rawBase64, 'base64');

  const validated = validateNotebookFile(fileName, buffer, mimeType);
  if (!validated.ok) {
    await logNotebookError(userId, 'upload_failed', fileName, validated.message);
    return { status: 400, body: { success: false, message: validated.message } };
  }

  if (validated.kind === 'pdf' && !bundle.plan.features_json?.pdfViewer) {
    return {
      status: 403,
      body: {
        success: false,
        code: 'FEATURE_LOCKED',
        feature: 'pdfViewer',
        requiredPlan: getNextUpgradeTier(bundle.tier),
        message: 'PDF upload is not available on your current plan.',
      },
    };
  }
  if (validated.kind === 'image' && !bundle.plan.features_json?.imageInsert) {
    return {
      status: 403,
      body: {
        success: false,
        code: 'FEATURE_LOCKED',
        feature: 'imageInsert',
        requiredPlan: getNextUpgradeTier(bundle.tier),
        message: 'Image upload is not available on your current plan.',
      },
    };
  }

  if (buffer.length > bundle.plan.max_file_size_bytes) {
    const maxMb = Math.round(bundle.plan.max_file_size_bytes / (1024 * 1024));
    const msg = `File exceeds your ${bundle.plan.display_name} maximum file size of ${maxMb} MB.`;
    await logNotebookError(userId, 'upload_failed', validated.cleanName, msg);
    return {
      status: 403,
      body: {
        success: false,
        code: 'QUOTA_EXCEEDED',
        metric: 'maxFileSize',
        current: buffer.length,
        limit: bundle.plan.max_file_size_bytes,
        requiredPlan: getNextUpgradeTier(bundle.tier),
        requiredPlanDisplay: getServerPlanDisplayName(getNextUpgradeTier(bundle.tier)),
        message: msg,
      },
    };
  }

  if (bundle.usage.filesCount >= bundle.plan.max_files) {
    const msg = `You have reached your ${bundle.plan.display_name} limit of ${bundle.plan.max_files} uploaded files.`;
    await logNotebookError(userId, 'quota_blocked', validated.cleanName, msg);
    return {
      status: 403,
      body: {
        success: false,
        code: 'QUOTA_EXCEEDED',
        metric: 'files',
        current: bundle.usage.filesCount,
        limit: bundle.plan.max_files,
        requiredPlan: getNextUpgradeTier(bundle.tier),
        requiredPlanDisplay: getServerPlanDisplayName(getNextUpgradeTier(bundle.tier)),
        message: msg,
      },
    };
  }

  if (bundle.usage.storageUsedBytes + buffer.length > bundle.plan.max_storage_bytes) {
    const msg = `Not enough storage space remaining on your ${bundle.plan.display_name}.`;
    await logNotebookError(userId, 'quota_blocked', validated.cleanName, msg);
    return {
      status: 403,
      body: {
        success: false,
        code: 'QUOTA_EXCEEDED',
        metric: 'storage',
        current: bundle.usage.storageUsedBytes,
        limit: bundle.plan.max_storage_bytes,
        requiredPlan: getNextUpgradeTier(bundle.tier),
        requiredPlanDisplay: getServerPlanDisplayName(getNextUpgradeTier(bundle.tier)),
        message: msg,
      },
    };
  }

  const attachmentId = `nbatt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const stored = await storeNotebookPrivateFile(
    userId,
    attachmentId,
    validated.cleanName,
    buffer,
    validated.mimeType
  );

  if (!usePg) {
    notebookLocalStore.write((d) => {
      d.attachments.push({
        id: attachmentId,
        user_id: userId,
        page_id: pageId,
        file_name: validated.cleanName,
        mime_type: validated.mimeType,
        file_size_bytes: buffer.length,
        storage_provider: stored.storageProvider,
        storage_key: stored.storageKey,
        is_deleted: false,
        created_at: new Date().toISOString(),
      });
    });
  } else {
    await getPool().query(
      `INSERT INTO notebook_attachments (
         id, user_id, page_id, file_name, mime_type, file_size_bytes, storage_provider, storage_key
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        attachmentId,
        userId,
        pageId,
        validated.cleanName,
        validated.mimeType,
        buffer.length,
        stored.storageProvider,
        stored.storageKey,
      ]
    );
  }

  await recalculateUserNotebookUsage(userId);

  return {
    status: 200,
    body: {
      success: true,
      attachmentId,
      fileUrl: buildSignedAttachmentUrl(attachmentId, userId, false),
      downloadUrl: buildSignedAttachmentUrl(attachmentId, userId, true),
      fileName: validated.cleanName,
      fileMime: validated.mimeType,
      fileSizeBytes: buffer.length,
      kind: validated.kind,
    },
    buffer,
    validated,
  };
}

notebookSystemRouter.post('/upload', async (req: Request, res: Response) => {
  try {
    const userId = getStudentIdFromReq(req);
    const { fileName, base64Data, mimeType, pageId } = req.body || {};
    if (!fileName || !base64Data) {
      return res.status(400).json({ success: false, message: 'fileName and base64Data are required.' });
    }
    const result = await processPrivateUpload(userId, String(fileName), String(base64Data), String(mimeType || ''), pageId || null);
    return res.status(result.status).json(result.body);
  } catch (err: any) {
    const userId = getStudentIdFromReq(req);
    await logNotebookError(userId, 'upload_failed', String(req.body?.fileName || 'unknown'), err?.message || 'Upload error');
    return res.status(500).json({ success: false, message: err?.message || 'Upload failed.' });
  }
});

notebookSystemRouter.post('/docx-import/preview', async (req: Request, res: Response) => {
  try {
    const userId = getStudentIdFromReq(req);
    const { fileName, base64Data, keepOriginal = true } = req.body || {};
    if (!fileName || !base64Data) {
      return res.status(400).json({ success: false, message: 'DOCX fileName and base64Data are required.' });
    }

    const bundle = await getUserNotebookQuotaBundle(userId);
    if (!bundle.plan.features_json?.docxImport) {
      const reqTier = getRequiredTierForFeature('docxImport');
      return res.status(403).json({
        success: false,
        code: 'FEATURE_LOCKED',
        feature: 'docxImport',
        requiredPlan: reqTier,
        requiredPlanDisplay: getServerPlanDisplayName(reqTier),
        message: 'Word (.docx) document import is unlocked on Essential Plan and above.',
      });
    }

    const rawBase64 = String(base64Data).includes(',') ? String(base64Data).split(',')[1] : String(base64Data);
    const buffer = Buffer.from(rawBase64, 'base64');
    const validated = validateNotebookFile(String(fileName), buffer);
    if (!validated.ok || validated.kind !== 'docx') {
      const msg = validated.ok ? 'Only Word (.docx) files are supported here.' : validated.message;
      await logNotebookError(userId, 'upload_failed', String(fileName), msg);
      return res.status(400).json({ success: false, message: msg });
    }

    if (buffer.length > bundle.plan.max_file_size_bytes) {
      const msg = `DOCX file exceeds max size (${Math.round(bundle.plan.max_file_size_bytes / (1024 * 1024))} MB).`;
      await logNotebookError(userId, 'upload_failed', validated.cleanName, msg);
      return res.status(403).json({
        success: false,
        code: 'QUOTA_EXCEEDED',
        metric: 'maxFileSize',
        requiredPlan: getNextUpgradeTier(bundle.tier),
        message: msg,
      });
    }

    let originalAttachment: any = null;
    if (keepOriginal) {
      const up = await processPrivateUpload(userId, validated.cleanName, rawBase64, validated.mimeType, null);
      if (up.status !== 200) return res.status(up.status).json(up.body);
      originalAttachment = up.body;
    }

    let imgIdx = 0;
    const mammothResult = await mammoth.convertToHtml(
      { buffer },
      {
        convertImage: mammoth.images.imgElement(async (image) => {
          imgIdx += 1;
          const b64 = await image.read('base64');
          const ext = (image.contentType || 'image/png').split('/')[1]?.replace('jpeg', 'jpg') || 'png';
          const upImg = await processPrivateUpload(userId, `docx-img-${imgIdx}.${ext}`, b64, image.contentType || 'image/png', null);
          if (upImg.status === 200 && (upImg.body as any).fileUrl) {
            return { src: (upImg.body as any).fileUrl };
          }
          return { src: '' };
        }),
      }
    );

    const cleanHtml = sanitizeImportedHtml(mammothResult.value || '<p></p>');
    const plainText = cleanHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    return res.json({
      success: true,
      data: {
        title: validated.cleanName.replace(/\.(docx|doc)$/i, '').replace(/[_-]+/g, ' '),
        htmlContent: cleanHtml,
        plainText,
        wordCount: countWords(plainText),
        warnings: (mammothResult.messages || []).map((m) => m.message),
        originalAttachment,
      },
    });
  } catch (err: any) {
    const userId = getStudentIdFromReq(req);
    await logNotebookError(userId, 'upload_failed', String(req.body?.fileName || 'docx'), err?.message || 'DOCX parse error');
    return res.status(500).json({ success: false, message: err?.message || 'Failed to parse Word document.' });
  }
});

notebookSystemRouter.get('/attachments/:id/file', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const attachmentId = String(req.params.id);
    const tokenParam = typeof req.query.token === 'string' ? req.query.token : '';
    const authHeader = req.headers.authorization || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    let authorizedUserId: string | null = null;
    if (tokenParam) {
      const verified = verifySignedAttachmentToken(tokenParam, attachmentId);
      if (verified?.uid) authorizedUserId = verified.uid;
    }
    if (!authorizedUserId && bearer) {
      const session = verifyStudentToken(bearer);
      if (session?.sub) authorizedUserId = session.sub;
    }
    if (!authorizedUserId) {
      return res.status(401).json({ success: false, message: 'Unauthorized attachment access.' });
    }

    const att = usePg
      ? (await getPool().query('SELECT * FROM notebook_attachments WHERE id = $1 LIMIT 1', [attachmentId])).rows[0]
      : notebookLocalStore.read((d) => d.attachments.find((a) => a.id === attachmentId));

    if (!att) return res.status(404).json({ success: false, message: 'Attachment not found.' });
    if (att.user_id !== authorizedUserId) {
      return res.status(403).json({ success: false, message: 'Forbidden: attachment belongs to another account.' });
    }

    const bytes = await readNotebookPrivateFile(att.storage_provider, att.storage_key);
    if (!bytes) return res.status(404).json({ success: false, message: 'Stored file missing on server.' });

    const forceDownload = req.query.download === '1' || req.query.download === 'true';
    res.setHeader('Content-Type', att.mime_type || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader(
      'Content-Disposition',
      `${forceDownload ? 'attachment' : 'inline'}; filename="${encodeURIComponent(att.file_name)}"`
    );
    return res.send(bytes);
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to read attachment.' });
  }
});

// ============================================================================
// 5. DOCUMENTS (NOTES, PDFs, CONFLICT DETECTION, REVISIONS, RECOVERY)
// ============================================================================

notebookSystemRouter.get('/documents', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const { docType, folderId, starred, deleted, search } = req.query;

    if (!usePg) {
      const rows = notebookLocalStore.read((d) =>
        d.documents
          .filter((doc) => doc.user_id === userId)
          .filter((doc) => (deleted === 'true' ? Boolean(doc.is_deleted) : !doc.is_deleted))
          .filter((doc) => (starred === 'true' ? Boolean(doc.is_starred) : true))
          .filter((doc) => (docType ? doc.doc_type === docType : true))
          .filter((doc) => (folderId ? doc.folder_id === folderId : true))
          .filter((doc) =>
            search
              ? doc.title.toLowerCase().includes(String(search).toLowerCase()) ||
                String(doc.plain_text || '').toLowerCase().includes(String(search).toLowerCase())
              : true
          )
          .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      );
      return res.json({ success: true, data: rows.map((d) => attachSignedUrlsToDoc(d, userId)) });
    }

    const clauses: string[] = ['user_id = $1'];
    const params: any[] = [userId];
    clauses.push(deleted === 'true' ? 'is_deleted = TRUE' : 'is_deleted = FALSE');
    if (starred === 'true') clauses.push('is_starred = TRUE');
    if (docType) { params.push(docType); clauses.push(`doc_type = $${params.length}`); }
    if (folderId) { params.push(folderId); clauses.push(`folder_id = $${params.length}`); }
    if (search) {
      params.push(`%${String(search).trim()}%`);
      clauses.push(`(title ILIKE $${params.length} OR plain_text ILIKE $${params.length})`);
    }

    const rows = await getPool().query(
      `SELECT * FROM notebook_documents WHERE ${clauses.join(' AND ')} ORDER BY updated_at DESC LIMIT 300`,
      params
    );
    return res.json({ success: true, data: rows.rows.map((d) => attachSignedUrlsToDoc(d, userId)) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load documents.' });
  }
});

notebookSystemRouter.post('/documents', async (req: Request, res: Response) => {
  const userId = getStudentIdFromReq(req);
  try {
    const usePg = await isPgReady();
    const b = req.body || {};
    const title = String(b.title || '').trim();
    if (!title) return res.status(400).json({ success: false, message: 'Title is required.' });

    const docType = String(b.docType || 'note');
    const isExisting = Boolean(b.id);
    const id = String(b.id || `nb-doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);

    let existingRow: any = null;
    if (isExisting) {
      existingRow = usePg
        ? (await getPool().query('SELECT * FROM notebook_documents WHERE id = $1 LIMIT 1', [id])).rows[0] || null
        : notebookLocalStore.read((d) => d.documents.find((x) => x.id === id) || null);

      if (existingRow && existingRow.user_id !== userId) {
        return res.status(403).json({ success: false, message: 'Forbidden: document owned by another user.' });
      }
      if (
        existingRow &&
        !b.forceOverwrite &&
        b.expectedVersion !== undefined &&
        b.expectedVersion !== null &&
        Number(existingRow.version) > Number(b.expectedVersion)
      ) {
        return res.status(409).json({
          success: false,
          code: 'VERSION_CONFLICT',
          message: 'This document was modified from another device or tab.',
          serverVersion: Number(existingRow.version),
          serverUpdatedAt: existingRow.updated_at,
          serverTitle: existingRow.title,
          serverHtmlContent: existingRow.html_content,
          serverContentJson: existingRow.content_json,
        });
      }
    }

    if (!existingRow && ['note', 'document', 'revision', 'docx'].includes(docType)) {
      const bundle = await getUserNotebookQuotaBundle(userId);
      if (bundle.usage.pagesCount >= bundle.plan.max_pages) {
        const msg = `You have reached your ${bundle.plan.display_name} limit of ${bundle.plan.max_pages} notes/pages.`;
        await logNotebookError(userId, 'quota_blocked', title, msg);
        return res.status(403).json({
          success: false,
          code: 'QUOTA_EXCEEDED',
          metric: 'pages',
          current: bundle.usage.pagesCount,
          limit: bundle.plan.max_pages,
          requiredPlan: getNextUpgradeTier(bundle.tier),
          requiredPlanDisplay: getServerPlanDisplayName(getNextUpgradeTier(bundle.tier)),
          message: msg,
        });
      }
    }

    const htmlContent = String(b.htmlContent ?? existingRow?.html_content ?? '');
    const plainText = String(
      b.plainText ?? htmlContent.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    );
    const wordCount = b.wordCount !== undefined ? Number(b.wordCount) : countWords(plainText);
    const nextFolderId = b.folderId !== undefined ? (b.folderId || null) : (existingRow?.folder_id ?? null);
    const nextAttachmentId = String(b.attachmentId || existingRow?.attachment_id || '');
    const nextFileUrl = b.fileUrl !== undefined ? String(b.fileUrl || '') : String(existingRow?.file_url || '');
    const nextFileName = b.fileName !== undefined ? String(b.fileName || '') : String(existingRow?.file_name || '');
    const nextFileMime = b.fileMime !== undefined ? String(b.fileMime || '') : String(existingRow?.file_mime || '');
    const nextFileSize = b.fileSizeBytes !== undefined ? Number(b.fileSizeBytes || 0) : Number(existingRow?.file_size_bytes || 0);
    const nextStarred = b.isStarred !== undefined ? Boolean(b.isStarred) : Boolean(existingRow?.is_starred);
    const nextDeleted = b.isDeleted !== undefined ? Boolean(b.isDeleted) : Boolean(existingRow?.is_deleted);

    if (!usePg) {
      const now = new Date().toISOString();
      const savedDoc = notebookLocalStore.write((d) => {
        const nextVer = existingRow ? Number(existingRow.version || 1) + 1 : 1;
        const record = {
          id,
          user_id: userId,
          doc_type: docType,
          subject_id: b.subjectId || existingRow?.subject_id || null,
          topic_id: b.topicId || existingRow?.topic_id || null,
          folder_id: nextFolderId,
          title,
          content_json: b.contentJson ?? existingRow?.content_json ?? {},
          html_content: htmlContent,
          plain_text: plainText,
          word_count: wordCount,
          last_edited_device: String(b.deviceLabel || req.headers['user-agent'] || '').slice(0, 140),
          attachment_id: nextAttachmentId,
          file_url: nextFileUrl,
          file_name: nextFileName,
          file_mime: nextFileMime,
          file_size_bytes: nextFileSize,
          metadata: b.metadata ?? existingRow?.metadata ?? {},
          is_starred: nextStarred,
          is_archived: Boolean(b.isArchived ?? existingRow?.is_archived),
          is_deleted: nextDeleted,
          deleted_at: existingRow?.deleted_at || null,
          version: nextVer,
          last_opened_at: now,
          created_at: existingRow?.created_at || now,
          updated_at: now,
        };
        const idx = d.documents.findIndex((x) => x.id === id);
        if (idx >= 0) d.documents[idx] = record;
        else d.documents.unshift(record);

        const shouldSnapshot = b.saveVersion === true || nextVer === 1 || (b.saveVersion !== false && nextVer % 5 === 0);
        if (shouldSnapshot && ['note', 'document', 'revision', 'docx'].includes(docType)) {
          d.versions.unshift({
            id: `nbv-${id}-v${nextVer}-${Date.now()}`,
            user_id: userId,
            document_id: id,
            version_number: nextVer,
            title,
            content_json: record.content_json,
            html_content: record.html_content,
            word_count: wordCount,
            created_at: now,
          });
        }
        return record;
      });
      await recalculateUserNotebookUsage(userId);
      return res.json({ success: true, id, version: savedDoc.version, document: attachSignedUrlsToDoc(savedDoc, userId) });
    }

    const p = getPool();
    const up = await p.query(
      `INSERT INTO notebook_documents (
         id, user_id, doc_type, subject_id, topic_id, folder_id, title,
         content_json, html_content, plain_text, word_count, last_edited_device,
         attachment_id, file_url, file_name, file_mime, file_size_bytes,
         metadata, is_starred, is_archived, is_deleted, last_opened_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18::jsonb,$19,$20,$21,NOW(),NOW())
       ON CONFLICT (id) DO UPDATE SET
         subject_id = COALESCE(EXCLUDED.subject_id, notebook_documents.subject_id),
         topic_id = COALESCE(EXCLUDED.topic_id, notebook_documents.topic_id),
         folder_id = EXCLUDED.folder_id,
         title = EXCLUDED.title,
         content_json = EXCLUDED.content_json,
         html_content = EXCLUDED.html_content,
         plain_text = EXCLUDED.plain_text,
         word_count = EXCLUDED.word_count,
         last_edited_device = EXCLUDED.last_edited_device,
         attachment_id = CASE WHEN EXCLUDED.attachment_id <> '' THEN EXCLUDED.attachment_id ELSE notebook_documents.attachment_id END,
         file_url = CASE WHEN EXCLUDED.file_url <> '' THEN EXCLUDED.file_url ELSE notebook_documents.file_url END,
         file_name = CASE WHEN EXCLUDED.file_name <> '' THEN EXCLUDED.file_name ELSE notebook_documents.file_name END,
         file_mime = CASE WHEN EXCLUDED.file_mime <> '' THEN EXCLUDED.file_mime ELSE notebook_documents.file_mime END,
         file_size_bytes = CASE WHEN EXCLUDED.file_size_bytes > 0 THEN EXCLUDED.file_size_bytes ELSE notebook_documents.file_size_bytes END,
         metadata = EXCLUDED.metadata,
         is_starred = EXCLUDED.is_starred,
         is_archived = EXCLUDED.is_archived,
         is_deleted = EXCLUDED.is_deleted,
         version = notebook_documents.version + 1,
         updated_at = NOW()
       RETURNING *`,
      [
        id,
        userId,
        docType,
        b.subjectId || existingRow?.subject_id || null,
        b.topicId || existingRow?.topic_id || null,
        nextFolderId,
        title,
        JSON.stringify(b.contentJson ?? existingRow?.content_json ?? {}),
        htmlContent,
        plainText,
        wordCount,
        String(b.deviceLabel || req.headers['user-agent'] || '').slice(0, 140),
        nextAttachmentId,
        nextFileUrl,
        nextFileName,
        nextFileMime,
        nextFileSize,
        JSON.stringify(b.metadata ?? existingRow?.metadata ?? {}),
        nextStarred,
        Boolean(b.isArchived ?? existingRow?.is_archived),
        nextDeleted,
      ]
    );

    const savedDoc = up.rows[0];
    const ver = Number(savedDoc?.version || 1);
    const shouldSnapshot = b.saveVersion === true || ver === 1 || (b.saveVersion !== false && ver % 5 === 0);

    if (shouldSnapshot && ['note', 'document', 'revision', 'docx'].includes(docType)) {
      await p.query(
        `INSERT INTO notebook_document_versions (id, user_id, document_id, version_number, title, content_json, html_content, word_count)
         VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8)`,
        [
          `nbv-${id}-v${ver}-${Date.now()}`,
          userId,
          id,
          ver,
          title,
          JSON.stringify(savedDoc.content_json || {}),
          savedDoc.html_content || '',
          wordCount,
        ]
      );
    }

    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true, id, version: ver, document: attachSignedUrlsToDoc(savedDoc, userId) });
  } catch (err: any) {
    await logNotebookError(userId, 'save_failed', String(req.body?.title || req.body?.id || 'document'), err?.message || 'Save failed');
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save document.' });
  }
});

notebookSystemRouter.post('/documents/:id/open', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);

    if (!usePg) {
      const updated = notebookLocalStore.write((d) => {
        const doc = d.documents.find((x) => x.id === id && x.user_id === userId);
        if (!doc) return null;
        doc.last_opened_at = new Date().toISOString();
        return doc;
      });
      if (!updated) return res.status(404).json({ success: false, message: 'Document not found.' });
      return res.json({ success: true, data: attachSignedUrlsToDoc(updated, userId) });
    }

    const up = await getPool().query(
      'UPDATE notebook_documents SET last_opened_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );
    if (!up.rows[0]) return res.status(404).json({ success: false, message: 'Document not found.' });
    return res.json({ success: true, data: attachSignedUrlsToDoc(up.rows[0], userId) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to open document.' });
  }
});

notebookSystemRouter.post('/documents/:id/duplicate', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);
    const bundle = await getUserNotebookQuotaBundle(userId);
    if (bundle.usage.pagesCount >= bundle.plan.max_pages) {
      return res.status(403).json({
        success: false,
        code: 'QUOTA_EXCEEDED',
        metric: 'pages',
        current: bundle.usage.pagesCount,
        limit: bundle.plan.max_pages,
        requiredPlan: getNextUpgradeTier(bundle.tier),
        message: `Page limit (${bundle.plan.max_pages}) reached.`,
      });
    }

    const newId = `nb-doc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    if (!usePg) {
      const ok = notebookLocalStore.write((d) => {
        const src = d.documents.find((x) => x.id === id && x.user_id === userId);
        if (!src) return false;
        const now = new Date().toISOString();
        d.documents.unshift({ ...src, id: newId, title: `${src.title} (Copy)`, version: 1, created_at: now, updated_at: now, last_opened_at: now });
        return true;
      });
      if (!ok) return res.status(404).json({ success: false, message: 'Document not found.' });
      await recalculateUserNotebookUsage(userId);
      return res.json({ success: true, id: newId });
    }

    const p = getPool();
    const srcRes = await p.query('SELECT * FROM notebook_documents WHERE id = $1 AND user_id = $2 LIMIT 1', [id, userId]);
    const src = srcRes.rows[0];
    if (!src) return res.status(404).json({ success: false, message: 'Document not found.' });

    await p.query(
      `INSERT INTO notebook_documents (
         id, user_id, doc_type, subject_id, topic_id, folder_id, title,
         content_json, html_content, plain_text, word_count, attachment_id, file_url, file_name, file_mime, metadata
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13,$14,$15,$16::jsonb)`,
      [
        newId, userId, src.doc_type, src.subject_id, src.topic_id, src.folder_id, `${src.title} (Copy)`,
        JSON.stringify(src.content_json || {}), src.html_content, src.plain_text, src.word_count || 0,
        src.attachment_id || '', src.file_url, src.file_name, src.file_mime, JSON.stringify(src.metadata || {}),
      ]
    );
    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true, id: newId });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to duplicate.' });
  }
});

notebookSystemRouter.put('/explorer/documents/:id/move', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);
    const { folderId } = req.body || {};

    if (!usePg) {
      const ok = notebookLocalStore.write((d) => {
        if (folderId && !d.folders.some((f) => f.id === folderId && f.user_id === userId)) return false;
        const doc = d.documents.find((x) => x.id === id && x.user_id === userId);
        if (!doc) return true;
        doc.folder_id = folderId || null;
        doc.updated_at = new Date().toISOString();
        return true;
      });
      if (!ok) return res.status(404).json({ success: false, message: 'Destination folder not found.' });
      return res.json({ success: true });
    }

    if (folderId) {
      const f = await getPool().query('SELECT id FROM notebook_explorer_folders WHERE id = $1 AND user_id = $2 LIMIT 1', [folderId, userId]);
      if (f.rows.length === 0) return res.status(404).json({ success: false, message: 'Destination folder not found.' });
    }
    await getPool().query(
      'UPDATE notebook_documents SET folder_id = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3',
      [folderId || null, id, userId]
    );
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to move document.' });
  }
});

notebookSystemRouter.post('/explorer/documents/:id/restore', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);

    if (!usePg) {
      notebookLocalStore.write((d) => {
        const doc = d.documents.find((x) => x.id === id && x.user_id === userId);
        if (doc) { doc.is_deleted = false; doc.deleted_at = null; doc.updated_at = new Date().toISOString(); }
      });
    } else {
      await getPool().query(
        'UPDATE notebook_documents SET is_deleted = FALSE, deleted_at = NULL, updated_at = NOW() WHERE id = $1 AND user_id = $2',
        [id, userId]
      );
    }
    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to restore document.' });
  }
});

notebookSystemRouter.delete('/documents/:id', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);
    const perm = req.query.permanent === 'true';

    if (!usePg) {
      let attToDelete: any = null;
      notebookLocalStore.write((d) => {
        if (perm) {
          const doc = d.documents.find((x) => x.id === id && x.user_id === userId);
          if (doc?.attachment_id) {
            attToDelete = d.attachments.find((a) => a.id === doc.attachment_id && a.user_id === userId);
            d.attachments = d.attachments.filter((a) => a.id !== doc.attachment_id);
          }
          d.documents = d.documents.filter((x) => !(x.id === id && x.user_id === userId));
          d.versions = d.versions.filter((v) => v.document_id !== id);
        } else {
          const doc = d.documents.find((x) => x.id === id && x.user_id === userId);
          if (doc) { doc.is_deleted = true; doc.deleted_at = new Date().toISOString(); doc.updated_at = new Date().toISOString(); }
        }
      });
      if (attToDelete) {
        await deleteNotebookPrivateFile(attToDelete.storage_provider, attToDelete.storage_key);
      }
      await recalculateUserNotebookUsage(userId);
      return res.json({ success: true });
    }

    const p = getPool();
    if (perm) {
      const docRes = await p.query('SELECT attachment_id FROM notebook_documents WHERE id = $1 AND user_id = $2 LIMIT 1', [id, userId]);
      const attachmentId = docRes.rows[0]?.attachment_id;
      if (attachmentId) {
        const attRes = await p.query('SELECT * FROM notebook_attachments WHERE id = $1 AND user_id = $2 LIMIT 1', [attachmentId, userId]);
        if (attRes.rows[0]) {
          await deleteNotebookPrivateFile(attRes.rows[0].storage_provider, attRes.rows[0].storage_key);
          await p.query('DELETE FROM notebook_attachments WHERE id = $1 AND user_id = $2', [attachmentId, userId]);
        }
      }
      await p.query('DELETE FROM notebook_documents WHERE id = $1 AND user_id = $2', [id, userId]);
    } else {
      await p.query(
        'UPDATE notebook_documents SET is_deleted = TRUE, deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND user_id = $2',
        [id, userId]
      );
    }

    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete document.' });
  }
});

notebookSystemRouter.get('/documents/:id/versions', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);

    if (!usePg) {
      const rows = notebookLocalStore.read((d) =>
        d.versions
          .filter((v) => v.document_id === id && v.user_id === userId)
          .sort((a, b) => Number(b.version_number) - Number(a.version_number))
          .slice(0, 30)
      );
      return res.json({ success: true, data: rows });
    }

    const rows = await getPool().query(
      'SELECT * FROM notebook_document_versions WHERE document_id = $1 AND user_id = $2 ORDER BY version_number DESC LIMIT 30',
      [id, userId]
    );
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load versions.' });
  }
});

notebookSystemRouter.post('/documents/:id/restore-version/:versionId', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const docId = String(req.params.id);
    const versionId = String(req.params.versionId);

    if (!usePg) {
      const restored = notebookLocalStore.write((d) => {
        const v = d.versions.find((x) => x.id === versionId && x.document_id === docId && x.user_id === userId);
        const doc = d.documents.find((x) => x.id === docId && x.user_id === userId);
        if (!v || !doc) return null;
        const plain = String(v.html_content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        doc.title = v.title;
        doc.content_json = v.content_json || {};
        doc.html_content = v.html_content || '';
        doc.plain_text = plain;
        doc.word_count = countWords(plain);
        doc.version = Number(doc.version || 1) + 1;
        doc.updated_at = new Date().toISOString();
        d.versions.unshift({
          id: `nbv-${docId}-v${doc.version}-${Date.now()}`,
          user_id: userId,
          document_id: docId,
          version_number: doc.version,
          title: doc.title,
          content_json: doc.content_json,
          html_content: doc.html_content,
          word_count: doc.word_count,
          created_at: doc.updated_at,
        });
        return doc;
      });
      if (!restored) return res.status(404).json({ success: false, message: 'Version snapshot or document not found.' });
      return res.json({ success: true, document: attachSignedUrlsToDoc(restored, userId) });
    }

    const p = getPool();
    const verRes = await p.query(
      'SELECT * FROM notebook_document_versions WHERE id = $1 AND document_id = $2 AND user_id = $3 LIMIT 1',
      [versionId, docId, userId]
    );
    const v = verRes.rows[0];
    if (!v) return res.status(404).json({ success: false, message: 'Version snapshot not found.' });

    const plainText = String(v.html_content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const wordCount = countWords(plainText);
    const up = await p.query(
      `UPDATE notebook_documents
       SET title = $1, content_json = $2::jsonb, html_content = $3, plain_text = $4, word_count = $5,
           version = version + 1, updated_at = NOW()
       WHERE id = $6 AND user_id = $7 RETURNING *`,
      [v.title, JSON.stringify(v.content_json || {}), v.html_content || '', plainText, wordCount, docId, userId]
    );
    const restored = up.rows[0];
    if (!restored) return res.status(404).json({ success: false, message: 'Document not found.' });

    await p.query(
      `INSERT INTO notebook_document_versions (id, user_id, document_id, version_number, title, content_json, html_content, word_count)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8)`,
      [`nbv-${docId}-v${restored.version}-${Date.now()}`, userId, docId, restored.version, restored.title, JSON.stringify(restored.content_json || {}), restored.html_content || '', wordCount]
    );

    return res.json({ success: true, document: attachSignedUrlsToDoc(restored, userId) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to restore version.' });
  }
});

// ============================================================================
// 6. SAVED VIDEO & EDUCATIONAL RESOURCE LINKS
// ============================================================================

notebookSystemRouter.get('/links', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    if (!usePg) {
      const rows = notebookLocalStore.read((d) =>
        d.links
          .filter((l) => l.user_id === userId && !l.is_deleted)
          .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      );
      return res.json({ success: true, data: rows });
    }
    const rows = await getPool().query(
      'SELECT * FROM notebook_links WHERE user_id = $1 AND is_deleted = FALSE ORDER BY updated_at DESC',
      [userId]
    );
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load links.' });
  }
});

notebookSystemRouter.post('/links', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const b = req.body || {};
    if (!b.url) return res.status(400).json({ success: false, message: 'Resource URL is required.' });

    const meta = parseLinkMetadata(String(b.url));
    const isUpdate = Boolean(b.id);
    const id = String(b.id || `nblnk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);

    if (!isUpdate) {
      const bundle = await getUserNotebookQuotaBundle(userId);
      if (bundle.usage.linksCount >= bundle.plan.max_video_links) {
        const msg = `You have reached your ${bundle.plan.display_name} limit of ${bundle.plan.max_video_links} saved links.`;
        await logNotebookError(userId, 'quota_blocked', b.title || meta.url, msg);
        return res.status(403).json({
          success: false,
          code: 'QUOTA_EXCEEDED',
          metric: 'videoLinks',
          current: bundle.usage.linksCount,
          limit: bundle.plan.max_video_links,
          requiredPlan: getNextUpgradeTier(bundle.tier),
          requiredPlanDisplay: getServerPlanDisplayName(getNextUpgradeTier(bundle.tier)),
          message: msg,
        });
      }
    }

    const title = String(b.title || '').trim() || (meta.platform === 'youtube' ? 'YouTube Lecture Resource' : meta.hostname);
    if (!usePg) {
      const now = new Date().toISOString();
      const saved = notebookLocalStore.write((d) => {
        const idx = d.links.findIndex((l) => l.id === id && l.user_id === userId);
        const rec = {
          id,
          user_id: userId,
          folder_id: b.folderId || null,
          page_id: b.pageId || null,
          url: meta.url,
          title,
          description: String(b.description || '').trim(),
          platform: meta.platform,
          thumbnail_url: meta.thumbnailUrl,
          is_starred: Boolean(b.isStarred),
          is_deleted: false,
          deleted_at: null,
          last_opened_at: now,
          created_at: idx >= 0 ? d.links[idx].created_at : now,
          updated_at: now,
        };
        if (idx >= 0) d.links[idx] = rec;
        else d.links.unshift(rec);
        return rec;
      });
      await recalculateUserNotebookUsage(userId);
      return res.json({ success: true, id, data: saved });
    }

    const up = await getPool().query(
      `INSERT INTO notebook_links (
         id, user_id, folder_id, page_id, url, title, description, platform, thumbnail_url, is_starred, last_opened_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW(),NOW())
       ON CONFLICT (id) DO UPDATE SET
         folder_id = EXCLUDED.folder_id,
         title = EXCLUDED.title,
         description = EXCLUDED.description,
         url = EXCLUDED.url,
         platform = EXCLUDED.platform,
         thumbnail_url = EXCLUDED.thumbnail_url,
         is_starred = EXCLUDED.is_starred,
         updated_at = NOW()
       RETURNING *`,
      [
        id, userId, b.folderId || null, b.pageId || null, meta.url, title,
        String(b.description || '').trim(), meta.platform, meta.thumbnailUrl, Boolean(b.isStarred),
      ]
    );

    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true, id, data: up.rows[0] });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to save video/resource link.' });
  }
});

notebookSystemRouter.post('/links/:id/open', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);
    if (!usePg) {
      const updated = notebookLocalStore.write((d) => {
        const l = d.links.find((x) => x.id === id && x.user_id === userId);
        if (l) l.last_opened_at = new Date().toISOString();
        return l || null;
      });
      return res.json({ success: true, data: updated });
    }
    const up = await getPool().query(
      'UPDATE notebook_links SET last_opened_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );
    return res.json({ success: true, data: up.rows[0] || null });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update link.' });
  }
});

notebookSystemRouter.post('/links/:id/restore', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);
    if (!usePg) {
      notebookLocalStore.write((d) => {
        const l = d.links.find((x) => x.id === id && x.user_id === userId);
        if (l) { l.is_deleted = false; l.deleted_at = null; l.updated_at = new Date().toISOString(); }
      });
    } else {
      await getPool().query(
        'UPDATE notebook_links SET is_deleted = FALSE, deleted_at = NULL, updated_at = NOW() WHERE id = $1 AND user_id = $2',
        [id, userId]
      );
    }
    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to restore link.' });
  }
});

notebookSystemRouter.delete('/links/:id', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);
    const perm = req.query.permanent === 'true';
    if (!usePg) {
      notebookLocalStore.write((d) => {
        if (perm) d.links = d.links.filter((l) => !(l.id === id && l.user_id === userId));
        else {
          const l = d.links.find((x) => x.id === id && x.user_id === userId);
          if (l) { l.is_deleted = true; l.deleted_at = new Date().toISOString(); l.updated_at = new Date().toISOString(); }
        }
      });
    } else {
      if (perm) await getPool().query('DELETE FROM notebook_links WHERE id = $1 AND user_id = $2', [id, userId]);
      else await getPool().query('UPDATE notebook_links SET is_deleted = TRUE, deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND user_id = $2', [id, userId]);
    }
    await recalculateUserNotebookUsage(userId);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete link.' });
  }
});

// ============================================================================
// 7. SEARCH & PDF ANNOTATIONS (SCOPED TO AUTHENTICATED STUDENT)
// ============================================================================

notebookSystemRouter.get('/search', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const q = String(req.query.q || '').trim();
    if (!q) return res.json({ success: true, data: { folders: [], documents: [], links: [] } });

    if (!usePg) {
      const ql = q.toLowerCase();
      const found = notebookLocalStore.read((d) => ({
        folders: d.folders.filter((f) => f.user_id === userId && !f.is_deleted && f.name.toLowerCase().includes(ql)).slice(0, 20),
        documents: d.documents.filter((doc) => doc.user_id === userId && !doc.is_deleted && (doc.title.toLowerCase().includes(ql) || String(doc.plain_text || '').toLowerCase().includes(ql))).slice(0, 40),
        links: d.links.filter((l) => l.user_id === userId && !l.is_deleted && (l.title.toLowerCase().includes(ql) || l.description.toLowerCase().includes(ql) || l.url.toLowerCase().includes(ql))).slice(0, 20),
      }));
      return res.json({
        success: true,
        data: {
          folders: found.folders,
          documents: found.documents.map((d) => attachSignedUrlsToDoc(d, userId)),
          links: found.links,
        },
      });
    }

    const like = `%${q}%`;
    const p = getPool();
    const [folders, docs, links] = await Promise.all([
      p.query('SELECT * FROM notebook_explorer_folders WHERE user_id = $1 AND is_deleted = FALSE AND name ILIKE $2 LIMIT 20', [userId, like]),
      p.query('SELECT * FROM notebook_documents WHERE user_id = $1 AND is_deleted = FALSE AND (title ILIKE $2 OR plain_text ILIKE $2) ORDER BY updated_at DESC LIMIT 40', [userId, like]),
      p.query('SELECT * FROM notebook_links WHERE user_id = $1 AND is_deleted = FALSE AND (title ILIKE $2 OR description ILIKE $2 OR url ILIKE $2) ORDER BY updated_at DESC LIMIT 20', [userId, like]),
    ]);
    return res.json({
      success: true,
      data: {
        folders: folders.rows,
        documents: docs.rows.map((d) => attachSignedUrlsToDoc(d, userId)),
        links: links.rows,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Search failed.' });
  }
});

notebookSystemRouter.get('/annotations/:documentId', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const documentId = String(req.params.documentId);
    if (!usePg) {
      const rows = notebookLocalStore.read((d) => d.annotations.filter((a) => a.document_id === documentId && a.user_id === userId));
      return res.json({ success: true, data: rows });
    }
    const rows = await getPool().query(
      'SELECT * FROM notebook_annotations WHERE document_id = $1 AND user_id = $2 ORDER BY page_number ASC, created_at ASC',
      [documentId, userId]
    );
    return res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load annotations.' });
  }
});

notebookSystemRouter.post('/annotations', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const b = req.body || {};
    if (!b.documentId) return res.status(400).json({ success: false, message: 'documentId required.' });
    const id = String(b.id || `nbann-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
    if (!usePg) {
      notebookLocalStore.write((d) => {
        const idx = d.annotations.findIndex((a) => a.id === id);
        const rec = { id, user_id: userId, document_id: b.documentId, page_number: Number(b.pageNumber || 1), annotation_type: b.annotationType || 'highlight', color: b.color || '#FACC15', payload: b.payload || {}, updated_at: new Date().toISOString() };
        if (idx >= 0) d.annotations[idx] = rec;
        else d.annotations.push(rec);
      });
      return res.json({ success: true, id });
    }
    await getPool().query(
      `INSERT INTO notebook_annotations (id, user_id, document_id, page_number, annotation_type, color, payload, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,NOW())
       ON CONFLICT (id) DO UPDATE SET color=EXCLUDED.color, payload=EXCLUDED.payload, updated_at=NOW()`,
      [id, userId, b.documentId, Number(b.pageNumber || 1), b.annotationType || 'highlight', b.color || '#FACC15', JSON.stringify(b.payload || {})]
    );
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save annotation.' });
  }
});

notebookSystemRouter.delete('/annotations/:id', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const userId = getStudentIdFromReq(req);
    const id = String(req.params.id);
    if (!usePg) {
      notebookLocalStore.write((d) => {
        d.annotations = d.annotations.filter((a) => !(a.id === id && a.user_id === userId));
      });
      return res.json({ success: true });
    }
    await getPool().query('DELETE FROM notebook_annotations WHERE id = $1 AND user_id = $2', [id, userId]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete annotation.' });
  }
});

// ============================================================================
// 8. ADMIN PANEL: PLAN QUOTAS, FEATURE TOGGLES, STUDENT USAGE & ERROR LOGS
// ============================================================================

notebookSystemRouter.use('/admin', (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (token && verifyAdminToken(token)) return next();
  return res.status(401).json({ success: false, message: 'Admin authentication required.' });
});

notebookSystemRouter.get('/admin/overview', async (_req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const plans = await getAllNotebookPlans();

    if (!usePg) {
      const localAspirants = db.get().aspirants || [];
      const data = notebookLocalStore.read((d) => {
        const usageList = Object.values(d.usageByUser).map((u) => {
          const asp = localAspirants.find((a: any) => a.id === u.user_id);
          return {
            ...u,
            student_name: asp?.name || u.user_id,
            student_email: asp?.email || '',
            plan_tier: asp?.membership?.plan || 'Free',
          };
        });
        const summary = usageList.reduce(
          (acc, u) => ({
            total_students: acc.total_students + 1,
            total_folders: acc.total_folders + u.folders_count,
            total_pages: acc.total_pages + u.pages_count,
            total_files: acc.total_files + u.files_count,
            total_links: acc.total_links + u.links_count,
            total_storage_bytes: acc.total_storage_bytes + u.storage_used_bytes,
            total_failed_uploads: acc.total_failed_uploads + u.failed_uploads_count,
            total_save_errors: acc.total_save_errors + u.save_errors_count,
          }),
          {
            total_students: 0, total_folders: 0, total_pages: 0, total_files: 0,
            total_links: 0, total_storage_bytes: 0, total_failed_uploads: 0, total_save_errors: 0,
          }
        );
        return {
          plans,
          templates: d.templates,
          storageSummary: summary,
          studentUsage: usageList,
          recentErrors: d.errorLogs.slice(0, 50),
        };
      });
      return res.json({ success: true, data });
    }

    const p = getPool();
    const [templates, usageSummary, studentUsage, recentErrors] = await Promise.all([
      p.query('SELECT * FROM notebook_official_templates ORDER BY created_at DESC'),
      p.query(`
        SELECT
          COUNT(*)::int AS total_students,
          COALESCE(SUM(folders_count),0)::int AS total_folders,
          COALESCE(SUM(pages_count),0)::int AS total_pages,
          COALESCE(SUM(files_count),0)::int AS total_files,
          COALESCE(SUM(links_count),0)::int AS total_links,
          COALESCE(SUM(storage_used_bytes),0)::bigint AS total_storage_bytes,
          COALESCE(SUM(failed_uploads_count),0)::int AS total_failed_uploads,
          COALESCE(SUM(save_errors_count),0)::int AS total_save_errors
        FROM notebook_usage
      `),
      p.query(`
        SELECT
          u.*,
          COALESCE(a.name, pr.full_name, u.user_id) AS student_name,
          COALESCE(a.email, pr.email, '') AS student_email,
          COALESCE(s.plan_tier, a.plan, 'Free') AS plan_tier
        FROM notebook_usage u
        LEFT JOIN aspirants a ON a.id = u.user_id
        LEFT JOIN profiles pr ON pr.user_id = u.user_id
        LEFT JOIN subscriptions s ON s.user_id = u.user_id
        ORDER BY u.storage_used_bytes DESC, u.updated_at DESC
        LIMIT 100
      `),
      p.query(`
        SELECT
          e.*,
          COALESCE(a.name, pr.full_name, e.user_id) AS student_name
        FROM notebook_error_logs e
        LEFT JOIN aspirants a ON a.id = e.user_id
        LEFT JOIN profiles pr ON pr.user_id = e.user_id
        ORDER BY e.created_at DESC
        LIMIT 50
      `),
    ]);

    return res.json({
      success: true,
      data: {
        plans,
        templates: templates.rows,
        storageSummary: usageSummary.rows[0] || {},
        studentUsage: studentUsage.rows,
        recentErrors: recentErrors.rows,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load Notebook admin overview.' });
  }
});

notebookSystemRouter.put('/admin/plans/:tier', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const tier = String(req.params.tier);
    if (!['Free', 'Basic', 'Pro', 'Premium'].includes(tier)) {
      return res.status(400).json({ success: false, message: 'Invalid plan tier.' });
    }
    const b = req.body || {};
    const existing = await getAllNotebookPlans();
    const cur = existing.find((p) => p.tier === tier)!;

    const maxFolders = Math.max(0, Number(b.maxFolders ?? cur.max_folders));
    const maxPages = Math.max(0, Number(b.maxPages ?? cur.max_pages));
    const maxStorageBytes = Math.max(0, Number(b.maxStorageBytes ?? cur.max_storage_bytes));
    const maxFiles = Math.max(0, Number(b.maxFiles ?? cur.max_files));
    const maxFileSizeBytes = Math.max(1024 * 1024, Number(b.maxFileSizeBytes ?? cur.max_file_size_bytes));
    const maxVideoLinks = Math.max(0, Number(b.maxVideoLinks ?? cur.max_video_links));
    const mergedFeatures: NotebookPlanFeatureFlags = {
      ...cur.features_json,
      ...(b.features || {}),
    };

    if (!usePg) {
      const updated = notebookLocalStore.write((d) => {
        const idx = d.plans.findIndex((p) => p.tier === tier);
        if (idx >= 0) {
          d.plans[idx] = {
            ...d.plans[idx],
            max_folders: maxFolders,
            max_pages: maxPages,
            max_storage_bytes: maxStorageBytes,
            max_files: maxFiles,
            max_file_size_bytes: maxFileSizeBytes,
            max_video_links: maxVideoLinks,
            features_json: mergedFeatures,
            updated_at: new Date().toISOString(),
          };
        }
        return d.plans;
      });
      return res.json({ success: true, data: updated });
    }

    await getPool().query(
      `UPDATE notebook_plans SET
         max_folders = $1,
         max_pages = $2,
         max_storage_bytes = $3,
         max_files = $4,
         max_file_size_bytes = $5,
         max_video_links = $6,
         features_json = $7::jsonb,
         updated_at = NOW()
       WHERE tier = $8`,
      [
        maxFolders, maxPages, maxStorageBytes, maxFiles, maxFileSizeBytes,
        maxVideoLinks, JSON.stringify(mergedFeatures), tier,
      ]
    );

    const updated = await getAllNotebookPlans();
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update Notebook plan.' });
  }
});

notebookSystemRouter.get('/admin/templates', async (_req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    if (!usePg) {
      const d = notebookLocalStore.read((s) => s);
      const totalBytes = Object.values(d.usageByUser).reduce((sum, u) => sum + u.storage_used_bytes, 0);
      return res.json({
        success: true,
        data: { templates: d.templates, storageSummary: { workspaces: Object.keys(d.usageByUser).length, total_bytes: totalBytes } },
      });
    }
    const rows = await getPool().query('SELECT * FROM notebook_official_templates ORDER BY created_at DESC');
    const usage = await getPool().query('SELECT COUNT(*)::int AS workspaces, COALESCE(SUM(storage_used_bytes),0)::bigint AS total_bytes FROM notebook_usage');
    return res.json({
      success: true,
      data: {
        templates: rows.rows,
        storageSummary: usage.rows[0] || { workspaces: 0, total_bytes: 0 },
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load templates.' });
  }
});

notebookSystemRouter.post('/admin/templates', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const b = req.body || {};
    const id = String(b.id || `nbtmpl-${Date.now()}`);
    if (!usePg) {
      notebookLocalStore.write((d) => {
        const idx = d.templates.findIndex((t) => t.id === id);
        const rec = {
          id,
          title: b.title || 'Untitled Template',
          category: b.category || 'Mains Answer Writing',
          description: b.description || '',
          html_content: b.htmlContent || '',
          is_active: b.isActive !== false,
          created_at: idx >= 0 ? d.templates[idx].created_at : new Date().toISOString(),
        };
        if (idx >= 0) d.templates[idx] = rec;
        else d.templates.unshift(rec);
      });
      return res.json({ success: true, id });
    }
    await getPool().query(
      `INSERT INTO notebook_official_templates (id, title, category, description, html_content, is_active, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,NOW())
       ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, category=EXCLUDED.category, description=EXCLUDED.description, html_content=EXCLUDED.html_content, is_active=EXCLUDED.is_active, updated_at=NOW()`,
      [id, b.title || 'Untitled Template', b.category || 'Mains Answer Writing', b.description || '', b.htmlContent || '', b.isActive !== false]
    );
    return res.json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save template.' });
  }
});

notebookSystemRouter.delete('/admin/templates/:id', async (req: Request, res: Response) => {
  try {
    const usePg = await isPgReady();
    const id = String(req.params.id);
    if (!usePg) {
      notebookLocalStore.write((d) => {
        d.templates = d.templates.filter((t) => t.id !== id);
      });
      return res.json({ success: true });
    }
    await getPool().query('DELETE FROM notebook_official_templates WHERE id = $1', [id]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete template.' });
  }
});
