import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { getOptionalStudentId, requireStudentAuth } from './studentAuthRouter';

export const journalRouter = Router();
journalRouter.use(requireStudentAuth);

let schemaEnsured = false;

async function ensureJournalSchema(): Promise<void> {
  if (schemaEnsured || !isPostgresEnabled()) return;
  const p = getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS journals (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      icon TEXT NOT NULL DEFAULT '📔',
      cover_image TEXT DEFAULT '',
      theme TEXT NOT NULL DEFAULT 'warm-ivory',
      privacy TEXT NOT NULL DEFAULT 'private',
      is_favourite BOOLEAN NOT NULL DEFAULT FALSE,
      is_archived BOOLEAN NOT NULL DEFAULT FALSE,
      is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
      deleted_at TIMESTAMPTZ,
      last_opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS journal_folders (
      id TEXT PRIMARY KEY,
      journal_id TEXT NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
      owner_id TEXT NOT NULL,
      parent_id TEXT REFERENCES journal_folders(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS journal_entries (
      id TEXT PRIMARY KEY,
      journal_id TEXT NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
      folder_id TEXT REFERENCES journal_folders(id) ON DELETE SET NULL,
      owner_id TEXT NOT NULL,
      title TEXT NOT NULL DEFAULT 'Untitled Entry',
      entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
      content_html TEXT NOT NULL DEFAULT '',
      content_text TEXT NOT NULL DEFAULT '',
      mood TEXT DEFAULT '',
      reflection_sections JSONB NOT NULL DEFAULT '{}'::jsonb,
      is_favourite BOOLEAN NOT NULL DEFAULT FALSE,
      is_archived BOOLEAN NOT NULL DEFAULT FALSE,
      is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
      deleted_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS journal_entry_tags (
      id TEXT PRIMARY KEY,
      entry_id TEXT NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
      owner_id TEXT NOT NULL,
      tag TEXT NOT NULL,
      UNIQUE (entry_id, tag)
    );
    CREATE TABLE IF NOT EXISTS journal_entry_attachments (
      id TEXT PRIMARY KEY,
      entry_id TEXT NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
      owner_id TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_url TEXT NOT NULL,
      mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
      file_size BIGINT NOT NULL DEFAULT 0,
      attachment_type TEXT NOT NULL DEFAULT 'file',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS journal_settings (
      owner_id TEXT PRIMARY KEY,
      is_pin_locked BOOLEAN NOT NULL DEFAULT FALSE,
      pin_hash TEXT DEFAULT '',
      default_theme TEXT NOT NULL DEFAULT 'warm-ivory',
      show_reflection_sections BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  schemaEnsured = true;
}

function hashPin(pin: string): string {
  return crypto.createHash('sha256').update(`notutorr-journal:${pin}`).digest('hex');
}

function mapJournalRow(r: any) {
  return {
    id: r.id,
    ownerId: r.owner_id,
    name: r.name,
    description: r.description || '',
    icon: r.icon || '📔',
    coverImage: r.cover_image || '',
    theme: r.theme || 'warm-ivory',
    privacy: r.privacy || 'private',
    isFavourite: Boolean(r.is_favourite),
    isArchived: Boolean(r.is_archived),
    isDeleted: Boolean(r.is_deleted),
    deletedAt: r.deleted_at ? new Date(r.deleted_at).toISOString() : undefined,
    lastOpenedAt: r.last_opened_at ? new Date(r.last_opened_at).toISOString() : new Date().toISOString(),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

function mapFolderRow(r: any) {
  return {
    id: r.id,
    journalId: r.journal_id,
    ownerId: r.owner_id,
    parentId: r.parent_id || null,
    name: r.name,
    sortOrder: Number(r.sort_order || 0),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

// GET /api/journal/bootstrap
journalRouter.get('/bootstrap', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) {
      return res.json({ success: true, source: 'local-fallback', data: null });
    }
    await ensureJournalSchema();
    const p = getPool();

    const [journalsRes, foldersRes, entriesRes, tagsRes, attachRes, settingsRes] = await Promise.all([
      p.query('SELECT * FROM journals WHERE owner_id = $1 ORDER BY last_opened_at DESC, updated_at DESC', [ownerId]),
      p.query('SELECT * FROM journal_folders WHERE owner_id = $1 ORDER BY sort_order ASC, name ASC', [ownerId]),
      p.query('SELECT * FROM journal_entries WHERE owner_id = $1 ORDER BY entry_date DESC, updated_at DESC', [ownerId]),
      p.query('SELECT * FROM journal_entry_tags WHERE owner_id = $1', [ownerId]),
      p.query('SELECT * FROM journal_entry_attachments WHERE owner_id = $1 ORDER BY created_at ASC', [ownerId]),
      p.query('SELECT * FROM journal_settings WHERE owner_id = $1 LIMIT 1', [ownerId]),
    ]);

    const tagsByEntry: Record<string, string[]> = {};
    for (const t of tagsRes.rows) {
      if (!tagsByEntry[t.entry_id]) tagsByEntry[t.entry_id] = [];
      tagsByEntry[t.entry_id].push(t.tag);
    }

    const attachByEntry: Record<string, any[]> = {};
    for (const a of attachRes.rows) {
      if (!attachByEntry[a.entry_id]) attachByEntry[a.entry_id] = [];
      attachByEntry[a.entry_id].push({
        id: a.id,
        entryId: a.entry_id,
        fileName: a.file_name,
        fileUrl: a.file_url,
        mimeType: a.mime_type,
        fileSize: Number(a.file_size || 0),
        attachmentType: a.attachment_type || 'file',
        createdAt: a.created_at ? new Date(a.created_at).toISOString() : new Date().toISOString(),
      });
    }

    const entries = entriesRes.rows.map((r) => ({
      id: r.id,
      journalId: r.journal_id,
      folderId: r.folder_id || null,
      ownerId: r.owner_id,
      title: r.title || 'Untitled Entry',
      entryDate: r.entry_date instanceof Date ? r.entry_date.toISOString().split('T')[0] : String(r.entry_date).slice(0, 10),
      contentHtml: r.content_html || '',
      contentText: r.content_text || '',
      mood: r.mood || '',
      reflectionSections: r.reflection_sections || {},
      tags: tagsByEntry[r.id] || [],
      attachments: attachByEntry[r.id] || [],
      isFavourite: Boolean(r.is_favourite),
      isArchived: Boolean(r.is_archived),
      isDeleted: Boolean(r.is_deleted),
      deletedAt: r.deleted_at ? new Date(r.deleted_at).toISOString() : undefined,
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
      updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
    }));

    const s = settingsRes.rows[0];
    return res.json({
      success: true,
      source: 'supabase-postgres',
      data: {
        journals: journalsRes.rows.map(mapJournalRow),
        folders: foldersRes.rows.map(mapFolderRow),
        entries,
        settings: s
          ? {
              ownerId: s.owner_id,
              isPinLocked: Boolean(s.is_pin_locked),
              hasPin: Boolean(s.pin_hash),
              defaultTheme: s.default_theme || 'warm-ivory',
              showReflectionSections: Boolean(s.show_reflection_sections),
            }
          : {
              ownerId,
              isPinLocked: false,
              hasPin: false,
              defaultTheme: 'warm-ivory',
              showReflectionSections: true,
            },
      },
    });
  } catch (err: any) {
    console.error('Journal bootstrap error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load journal data' });
  }
});

// POST /api/journal/journals
journalRouter.post('/journals', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureJournalSchema();
    const p = getPool();
    const { id, name, description, icon, coverImage, theme, privacy, isFavourite } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Journal name is required.' });
    }
    const journalId = id || `j-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const result = await p.query(
      `INSERT INTO journals (id, owner_id, name, description, icon, cover_image, theme, privacy, is_favourite)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [
        journalId,
        ownerId,
        String(name).trim(),
        String(description || ''),
        String(icon || '📔'),
        String(coverImage || ''),
        String(theme || 'warm-ivory'),
        String(privacy || 'private'),
        Boolean(isFavourite),
      ]
    );
    return res.json({ success: true, data: mapJournalRow(result.rows[0]) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to create journal' });
  }
});

// PATCH /api/journal/journals/:id
journalRouter.patch('/journals/:id', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureJournalSchema();
    const p = getPool();
    const { id } = req.params;
    const { name, description, icon, coverImage, theme, privacy, isFavourite, isArchived, isDeleted, touchOpened } = req.body || {};

    const existing = await p.query('SELECT * FROM journals WHERE id = $1 AND owner_id = $2', [id, ownerId]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Journal not found.' });
    }
    const cur = existing.rows[0];
    const nextDeleted = isDeleted !== undefined ? Boolean(isDeleted) : cur.is_deleted;
    const deletedAt = nextDeleted ? (cur.deleted_at || new Date()) : null;

    const result = await p.query(
      `UPDATE journals SET
        name = $3,
        description = $4,
        icon = $5,
        cover_image = $6,
        theme = $7,
        privacy = $8,
        is_favourite = $9,
        is_archived = $10,
        is_deleted = $11,
        deleted_at = $12,
        last_opened_at = CASE WHEN $13::boolean THEN NOW() ELSE last_opened_at END,
        updated_at = NOW()
      WHERE id = $1 AND owner_id = $2
      RETURNING *`,
      [
        id,
        ownerId,
        name !== undefined ? String(name).trim() : cur.name,
        description !== undefined ? String(description) : cur.description,
        icon !== undefined ? String(icon) : cur.icon,
        coverImage !== undefined ? String(coverImage) : cur.cover_image,
        theme !== undefined ? String(theme) : cur.theme,
        privacy !== undefined ? String(privacy) : cur.privacy,
        isFavourite !== undefined ? Boolean(isFavourite) : cur.is_favourite,
        isArchived !== undefined ? Boolean(isArchived) : cur.is_archived,
        nextDeleted,
        deletedAt,
        Boolean(touchOpened),
      ]
    );
    return res.json({ success: true, data: mapJournalRow(result.rows[0]) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update journal' });
  }
});

// DELETE /api/journal/journals/:id (permanent delete)
journalRouter.delete('/journals/:id', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureJournalSchema();
    const p = getPool();
    await p.query('DELETE FROM journals WHERE id = $1 AND owner_id = $2', [req.params.id, ownerId]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete journal' });
  }
});

// POST /api/journal/folders
journalRouter.post('/folders', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureJournalSchema();
    const p = getPool();
    const { id, journalId, parentId, name, sortOrder } = req.body || {};
    if (!journalId || !name) {
      return res.status(400).json({ success: false, message: 'journalId and name are required.' });
    }
    const jCheck = await p.query('SELECT id FROM journals WHERE id = $1 AND owner_id = $2', [journalId, ownerId]);
    if (jCheck.rows.length === 0) {
      return res.status(403).json({ success: false, message: 'Unauthorized journal access.' });
    }
    const folderId = id || `jf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const result = await p.query(
      `INSERT INTO journal_folders (id, journal_id, owner_id, parent_id, name, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [folderId, journalId, ownerId, parentId || null, String(name).trim(), Number(sortOrder || 0)]
    );
    return res.json({ success: true, data: mapFolderRow(result.rows[0]) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to create folder' });
  }
});

// PATCH /api/journal/folders/:id
journalRouter.patch('/folders/:id', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureJournalSchema();
    const p = getPool();
    const { name, parentId } = req.body || {};
    const result = await p.query(
      `UPDATE journal_folders SET
        name = COALESCE($3, name),
        parent_id = COALESCE($4, parent_id),
        updated_at = NOW()
      WHERE id = $1 AND owner_id = $2
      RETURNING *`,
      [req.params.id, ownerId, name !== undefined ? String(name).trim() : null, parentId !== undefined ? parentId : null]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Folder not found.' });
    return res.json({ success: true, data: mapFolderRow(result.rows[0]) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update folder' });
  }
});

// DELETE /api/journal/folders/:id
journalRouter.delete('/folders/:id', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureJournalSchema();
    const p = getPool();
    await p.query('DELETE FROM journal_folders WHERE id = $1 AND owner_id = $2', [req.params.id, ownerId]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete folder' });
  }
});

// PUT /api/journal/entries/:id (upsert entry + tags + attachments)
journalRouter.put('/entries/:id', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureJournalSchema();
    const p = getPool();
    const entryId = req.params.id;
    const {
      journalId,
      folderId,
      title,
      entryDate,
      contentHtml,
      contentText,
      mood,
      reflectionSections,
      tags,
      attachments,
      isFavourite,
      isArchived,
      isDeleted,
    } = req.body || {};

    if (!journalId) {
      return res.status(400).json({ success: false, message: 'journalId is required.' });
    }

    const jCheck = await p.query('SELECT id FROM journals WHERE id = $1 AND owner_id = $2', [journalId, ownerId]);
    if (jCheck.rows.length === 0) {
      return res.status(403).json({ success: false, message: 'Unauthorized journal access.' });
    }

    const client = await p.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO journal_entries (
          id, journal_id, folder_id, owner_id, title, entry_date, content_html, content_text,
          mood, reflection_sections, is_favourite, is_archived, is_deleted, deleted_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,$13,$14,NOW())
        ON CONFLICT (id) DO UPDATE SET
          journal_id = EXCLUDED.journal_id,
          folder_id = EXCLUDED.folder_id,
          title = EXCLUDED.title,
          entry_date = EXCLUDED.entry_date,
          content_html = EXCLUDED.content_html,
          content_text = EXCLUDED.content_text,
          mood = EXCLUDED.mood,
          reflection_sections = EXCLUDED.reflection_sections,
          is_favourite = EXCLUDED.is_favourite,
          is_archived = EXCLUDED.is_archived,
          is_deleted = EXCLUDED.is_deleted,
          deleted_at = EXCLUDED.deleted_at,
          updated_at = NOW()
        WHERE journal_entries.owner_id = $4`,
        [
          entryId,
          journalId,
          folderId || null,
          ownerId,
          String(title || 'Untitled Entry'),
          entryDate || new Date().toISOString().split('T')[0],
          String(contentHtml || ''),
          String(contentText || ''),
          String(mood || ''),
          JSON.stringify(reflectionSections || {}),
          Boolean(isFavourite),
          Boolean(isArchived),
          Boolean(isDeleted),
          isDeleted ? new Date() : null,
        ]
      );

      if (Array.isArray(tags)) {
        await client.query('DELETE FROM journal_entry_tags WHERE entry_id = $1 AND owner_id = $2', [entryId, ownerId]);
        for (const rawTag of tags) {
          const cleanTag = String(rawTag || '').trim().replace(/^#/, '');
          if (!cleanTag) continue;
          await client.query(
            `INSERT INTO journal_entry_tags (id, entry_id, owner_id, tag)
             VALUES ($1,$2,$3,$4) ON CONFLICT (entry_id, tag) DO NOTHING`,
            [`jet-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, entryId, ownerId, cleanTag]
          );
        }
      }

      if (Array.isArray(attachments)) {
        await client.query('DELETE FROM journal_entry_attachments WHERE entry_id = $1 AND owner_id = $2', [entryId, ownerId]);
        for (const att of attachments) {
          if (!att?.fileName || !att?.fileUrl) continue;
          await client.query(
            `INSERT INTO journal_entry_attachments (id, entry_id, owner_id, file_name, file_url, mime_type, file_size, attachment_type)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
            [
              att.id || `ja-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              entryId,
              ownerId,
              String(att.fileName),
              String(att.fileUrl),
              String(att.mimeType || 'application/octet-stream'),
              Number(att.fileSize || 0),
              String(att.attachmentType || 'file'),
            ]
          );
        }
      }

      await client.query('UPDATE journals SET updated_at = NOW() WHERE id = $1 AND owner_id = $2', [journalId, ownerId]);
      await client.query('COMMIT');
      return res.json({ success: true });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save entry' });
  }
});

// DELETE /api/journal/entries/:id (permanent delete)
journalRouter.delete('/entries/:id', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureJournalSchema();
    const p = getPool();
    await p.query('DELETE FROM journal_entries WHERE id = $1 AND owner_id = $2', [req.params.id, ownerId]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete entry' });
  }
});

// POST /api/journal/upload (securely store image or attachment under data/uploads/journal/<ownerId>/)
journalRouter.post('/upload', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    const { fileName, dataUrl, mimeType } = req.body || {};
    if (!fileName || !dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ success: false, message: 'fileName and dataUrl are required.' });
    }
    const safeOwner = ownerId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeName = `${Date.now()}-${path.basename(String(fileName)).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const uploadDir = path.resolve(process.cwd(), 'data', 'uploads', 'journal', safeOwner);
    fs.mkdirSync(uploadDir, { recursive: true });

    const base64Part = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
    const buffer = Buffer.from(base64Part, 'base64');
    if (buffer.length > 15 * 1024 * 1024) {
      return res.status(413).json({ success: false, message: 'File exceeds 15MB limit.' });
    }
    fs.writeFileSync(path.join(uploadDir, safeName), buffer);
    return res.json({
      success: true,
      data: {
        fileName: String(fileName),
        fileUrl: `/uploads/journal/${safeOwner}/${safeName}`,
        mimeType: String(mimeType || 'application/octet-stream'),
        fileSize: buffer.length,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Upload failed' });
  }
});

// PATCH /api/journal/settings
journalRouter.patch('/settings', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureJournalSchema();
    const p = getPool();
    const { isPinLocked, pin, defaultTheme, showReflectionSections } = req.body || {};
    const pinHash = pin ? hashPin(String(pin)) : undefined;

    await p.query(
      `INSERT INTO journal_settings (owner_id, is_pin_locked, pin_hash, default_theme, show_reflection_sections, updated_at)
       VALUES ($1, $2, COALESCE($3, ''), COALESCE($4, 'warm-ivory'), COALESCE($5, TRUE), NOW())
       ON CONFLICT (owner_id) DO UPDATE SET
         is_pin_locked = COALESCE($2, journal_settings.is_pin_locked),
         pin_hash = CASE WHEN $3 IS NOT NULL THEN $3 WHEN $2 = FALSE THEN '' ELSE journal_settings.pin_hash END,
         default_theme = COALESCE($4, journal_settings.default_theme),
         show_reflection_sections = COALESCE($5, journal_settings.show_reflection_sections),
         updated_at = NOW()`,
      [
        ownerId,
        isPinLocked !== undefined ? Boolean(isPinLocked) : null,
        pinHash !== undefined ? pinHash : null,
        defaultTheme || null,
        showReflectionSections !== undefined ? Boolean(showReflectionSections) : null,
      ]
    );
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update settings' });
  }
});

// POST /api/journal/verify-pin
journalRouter.post('/verify-pin', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, valid: true });
    await ensureJournalSchema();
    const p = getPool();
    const { pin } = req.body || {};
    const r = await p.query('SELECT pin_hash FROM journal_settings WHERE owner_id = $1', [ownerId]);
    const stored = r.rows[0]?.pin_hash || '';
    const valid = !stored || stored === hashPin(String(pin || ''));
    return res.json({ success: true, valid });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'PIN verification failed' });
  }
});

// GET /api/journal/export
journalRouter.get('/export', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback', data: null });
    await ensureJournalSchema();
    const p = getPool();
    const [journalsRes, foldersRes, entriesRes, tagsRes, attachRes] = await Promise.all([
      p.query('SELECT * FROM journals WHERE owner_id = $1', [ownerId]),
      p.query('SELECT * FROM journal_folders WHERE owner_id = $1', [ownerId]),
      p.query('SELECT * FROM journal_entries WHERE owner_id = $1', [ownerId]),
      p.query('SELECT * FROM journal_entry_tags WHERE owner_id = $1', [ownerId]),
      p.query('SELECT * FROM journal_entry_attachments WHERE owner_id = $1', [ownerId]),
    ]);
    return res.json({
      success: true,
      exportedAt: new Date().toISOString(),
      ownerId,
      data: {
        journals: journalsRes.rows,
        folders: foldersRes.rows,
        entries: entriesRes.rows,
        tags: tagsRes.rows,
        attachments: attachRes.rows,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Export failed' });
  }
});

// DELETE /api/journal/account-data
journalRouter.delete('/account-data', async (req: Request, res: Response) => {
  try {
    const ownerId = getOptionalStudentId(req);
    if (!isPostgresEnabled()) return res.json({ success: true, source: 'local-fallback' });
    await ensureJournalSchema();
    const p = getPool();
    await p.query('DELETE FROM journals WHERE owner_id = $1', [ownerId]);
    await p.query('DELETE FROM journal_settings WHERE owner_id = $1', [ownerId]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete journal data' });
  }
});
