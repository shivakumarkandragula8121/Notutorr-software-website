import express, { Router, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { requireAdminAuth } from '../middleware/adminAuth';
import {
  canUserAccessLevel,
  ensureLibraryInitialized,
  fetchLibraryStorageBuffer,
  formatBytes,
  getLibrarySettings,
  LibraryAccessLevel,
  loadLocalLibrary,
  mapBookRow,
  mapCategoryRow,
  mapFolderRow,
  mapShelfRow,
  parseBulkPdfMetadata,
  recordLibraryAudit,
  resolveCoverLocalPath,
  resolveEffectiveAccessLevel,
  resolvePrivatePdfLocalPath,
  resolveStudentContext,
  saveLibrarySettings,
  saveLocalLibrary,
  storeLibraryBinaryFile,
  SUGGESTED_SHELVES,
  validateLibraryUpload,
} from '../services/digitalLibraryStore';

export const digitalLibraryRouter = Router();

// Helper to resolve full folder ancestor access chain & book count stats cleanly
function computeAccessForBook(
  book: any,
  shelfMap: Map<string, any>,
  categoryMap: Map<string, any>,
  folderMap: Map<string, any>,
  defaultLevel: Exclude<LibraryAccessLevel, 'inherit'>
): Exclude<LibraryAccessLevel, 'inherit'> {
  const chain: Array<string | undefined | null> = [book.accessLevel];
  let curFolderId = book.folderId;
  const visited = new Set<string>();
  while (curFolderId && !visited.has(curFolderId)) {
    visited.add(curFolderId);
    const f = folderMap.get(curFolderId);
    if (!f) break;
    chain.push(f.accessLevel);
    curFolderId = f.parentFolderId;
  }
  if (book.categoryId) {
    const cat = categoryMap.get(book.categoryId);
    if (cat) chain.push(cat.accessLevel);
  }
  const shelf = shelfMap.get(book.shelfId);
  if (shelf) chain.push(shelf.accessLevel);
  return resolveEffectiveAccessLevel(chain, defaultLevel);
}

function buildBookPublicDto(
  book: any,
  shelfMap: Map<string, any>,
  categoryMap: Map<string, any>,
  folderMap: Map<string, any>,
  defaultLevel: Exclude<LibraryAccessLevel, 'inherit'>,
  ctx: { isAdmin: boolean; isLoggedIn: boolean; currentPlan: any },
  progressMap?: Map<string, any>
) {
  const effectiveAccessLevel = computeAccessForBook(book, shelfMap, categoryMap, folderMap, defaultLevel);
  const accessCheck = canUserAccessLevel(effectiveAccessLevel, ctx);
  const shelf = shelfMap.get(book.shelfId);
  const cat = book.categoryId ? categoryMap.get(book.categoryId) : null;
  const folder = book.folderId ? folderMap.get(book.folderId) : null;
  const prog = progressMap?.get(book.id);

  return {
    ...book,
    shelfName: shelf?.name || '',
    categoryName: cat?.name || '',
    folderName: folder?.name || '',
    effectiveAccessLevel,
    hasAccess: accessCheck.allowed,
    lockReason: accessCheck.reason || null,
    lastPage: prog ? Number(prog.lastPage || prog.last_page || 1) : 1,
    totalPages: prog ? Number(prog.totalPages || prog.total_pages || 1) : 1,
    lastOpenedAt: prog ? (prog.lastOpenedAt || prog.last_opened_at || null) : null,
    streamUrl: `/api/downloads/library/books/${encodeURIComponent(book.id)}/stream`,
    downloadUrl: `/api/downloads/library/books/${encodeURIComponent(book.id)}/download`,
  };
}

async function fetchLibraryDataset(includeDeleted = false): Promise<{
  shelves: any[];
  categories: any[];
  folders: any[];
  books: any[];
  tags: any[];
  auditLogs: any[];
  progress: any[];
  analytics: any[];
}> {
  await ensureLibraryInitialized();
  if (!isPostgresEnabled()) {
    const local = loadLocalLibrary();
    return {
      shelves: (includeDeleted ? local.shelves : local.shelves.filter((s) => !s.deletedAt)).map(mapShelfRow),
      categories: (includeDeleted ? local.categories : local.categories.filter((c) => !c.deletedAt)).map(mapCategoryRow),
      folders: (includeDeleted ? local.folders : local.folders.filter((f) => !f.deletedAt)).map(mapFolderRow),
      books: (includeDeleted ? local.books : local.books.filter((b) => !b.deletedAt)).map((b) => mapBookRow(b, true)),
      tags: local.tags,
      auditLogs: local.auditLogs,
      progress: local.progress,
      analytics: local.analytics,
    };
  }
  const p = getPool();
  const delFilter = includeDeleted ? '' : 'WHERE deleted_at IS NULL';
  const [sRes, cRes, fRes, bRes, tRes, aRes, pRes, evRes] = await Promise.all([
    p.query(`SELECT * FROM library_shelves ${delFilter} ORDER BY display_order ASC, created_at ASC`),
    p.query(`SELECT * FROM library_categories ${delFilter} ORDER BY display_order ASC, created_at ASC`),
    p.query(`SELECT * FROM library_folders ${delFilter} ORDER BY display_order ASC, year DESC NULLS LAST, month ASC NULLS LAST, created_at ASC`),
    p.query(`SELECT * FROM library_books ${delFilter} ORDER BY display_order ASC, created_at DESC`),
    p.query('SELECT * FROM library_tags ORDER BY kind ASC, name ASC'),
    p.query('SELECT * FROM library_audit_logs ORDER BY created_at DESC LIMIT 120'),
    p.query('SELECT * FROM library_student_progress ORDER BY last_opened_at DESC'),
    p.query("SELECT * FROM library_analytics_events WHERE created_at >= NOW() - INTERVAL '180 days' ORDER BY created_at DESC"),
  ]);
  return {
    shelves: sRes.rows.map(mapShelfRow),
    categories: cRes.rows.map(mapCategoryRow),
    folders: fRes.rows.map(mapFolderRow),
    books: bRes.rows.map((r) => mapBookRow(r, true)),
    tags: tRes.rows,
    auditLogs: aRes.rows,
    progress: pRes.rows,
    analytics: evRes.rows,
  };
}

function getAllDescendantFolderIds(rootFolderId: string, folders: any[]): Set<string> {
  const result = new Set<string>([rootFolderId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const f of folders) {
      if (f.parentFolderId && result.has(f.parentFolderId) && !result.has(f.id)) {
        result.add(f.id);
        changed = true;
      }
    }
  }
  return result;
}

function countPublishedBooksUnderFolder(folderId: string, folders: any[], books: any[]): number {
  const treeIds = getAllDescendantFolderIds(folderId, folders);
  return books.filter((b) => b.status === 'published' && b.folderId && treeIds.has(b.folderId)).length;
}

// ============================================================================
// STUDENT-FACING DIGITAL LIBRARY ENDPOINTS
// ============================================================================

// GET /api/downloads/library/overview — Main Library landing (Shelves + Recent + Progress, never dumps all PDFs)
digitalLibraryRouter.get('/overview', async (req: Request, res: Response) => {
  try {
    const [settings, ds, ctx] = await Promise.all([
      getLibrarySettings(),
      fetchLibraryDataset(false),
      resolveStudentContext(req),
    ]);

    const publishedShelves = ds.shelves.filter((s) => s.visibility === 'published');
    const publishedShelfIds = new Set(publishedShelves.map((s) => s.id));
    const shelfMap = new Map(ds.shelves.map((s) => [s.id, s]));
    const categoryMap = new Map(ds.categories.map((c) => [c.id, c]));
    const folderMap = new Map(ds.folders.map((f) => [f.id, f]));

    const visibleCats = ds.categories.filter(
      (c) => c.visibility === 'published' && publishedShelfIds.has(c.shelfId)
    );
    const hiddenCatIds = new Set(ds.categories.filter((c) => c.visibility !== 'published').map((c) => c.id));
    const hiddenFolderIds = new Set(ds.folders.filter((f) => f.visibility !== 'published').map((f) => f.id));

    const publishedBooks = ds.books.filter(
      (b) =>
        b.status === 'published' &&
        publishedShelfIds.has(b.shelfId) &&
        (!b.categoryId || !hiddenCatIds.has(b.categoryId)) &&
        (!b.folderId || !hiddenFolderIds.has(b.folderId))
    );

    const progressMap = new Map<string, any>();
    for (const pr of ds.progress) {
      const sid = pr.studentId || pr.student_id;
      const bid = pr.bookId || pr.book_id;
      if (sid === ctx.studentId) {
        progressMap.set(bid, pr);
      }
    }

    const shelvesWithStats = publishedShelves.map((shelf) => {
      const shelfBooks = publishedBooks.filter((b) => b.shelfId === shelf.id);
      const shelfCats = visibleCats.filter((c) => c.shelfId === shelf.id);
      const shelfFolders = ds.folders.filter((f) => f.shelfId === shelf.id && f.visibility === 'published');
      const access = canUserAccessLevel(
        resolveEffectiveAccessLevel([shelf.accessLevel], settings.defaultAccessLevel),
        ctx
      );
      return {
        ...shelf,
        booksCount: shelfBooks.length,
        categoriesCount: shelfCats.length,
        foldersCount: shelfFolders.length,
        hasAccess: access.allowed,
        lockReason: access.reason || null,
        previewBookTitles: shelfBooks.slice(0, 5).map((b) => b.title),
      };
    });

    const recentlyAdded = [...publishedBooks]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8)
      .map((b) => buildBookPublicDto(b, shelfMap, categoryMap, folderMap, settings.defaultAccessLevel, ctx, progressMap));

    const bookById = new Map(publishedBooks.map((b) => [b.id, b]));
    const recentlyOpened = ds.progress
      .filter((pr) => (pr.studentId || pr.student_id) === ctx.studentId)
      .sort(
        (a, b) =>
          new Date(b.lastOpenedAt || b.last_opened_at || 0).getTime() -
          new Date(a.lastOpenedAt || a.last_opened_at || 0).getTime()
      )
      .map((pr) => bookById.get(pr.bookId || pr.book_id))
      .filter(Boolean)
      .slice(0, 8)
      .map((b) => buildBookPublicDto(b, shelfMap, categoryMap, folderMap, settings.defaultAccessLevel, ctx, progressMap));

    const yearsAvailable = Array.from(
      new Set(
        publishedBooks
          .map((b) => b.publicationYear)
          .filter((y): y is number => Boolean(y))
      )
    ).sort((a, b) => b - a);

    const languagesAvailable = Array.from(
      new Set(publishedBooks.map((b) => b.language).filter(Boolean))
    );

    const subjectsAvailable = Array.from(
      new Set([
        ...ds.tags.filter((t) => t.kind === 'subject').map((t) => t.name),
        ...publishedBooks.map((b) => b.subject).filter(Boolean),
      ])
    );

    return res.json({
      success: true,
      settings,
      shelves: shelvesWithStats,
      recentlyAdded,
      recentlyOpened,
      tags: ds.tags,
      filterMeta: {
        years: yearsAvailable,
        languages: languagesAvailable,
        subjects: subjectsAvailable,
      },
      studentPlan: ctx.currentPlan,
    });
  } catch (err: any) {
    console.error('GET /api/downloads/library/overview error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load digital library.' });
  }
});

// GET /api/downloads/library/shelf/:shelfId — Drill into Shelf -> Category -> Nested Folder hierarchy
digitalLibraryRouter.get('/shelf/:shelfId', async (req: Request, res: Response) => {
  try {
    const shelfId = String(req.params.shelfId);
    const categoryId = req.query.categoryId ? String(req.query.categoryId) : null;
    const folderId = req.query.folderId ? String(req.query.folderId) : null;

    const [settings, ds, ctx] = await Promise.all([
      getLibrarySettings(),
      fetchLibraryDataset(false),
      resolveStudentContext(req),
    ]);

    const shelf = ds.shelves.find((s) => (s.id === shelfId || s.slug === shelfId) && s.visibility === 'published');
    if (!shelf) {
      return res.status(404).json({ success: false, message: 'Bookshelf not found or unpublished.' });
    }

    const shelfMap = new Map(ds.shelves.map((s) => [s.id, s]));
    const categoryMap = new Map(ds.categories.map((c) => [c.id, c]));
    const folderMap = new Map(ds.folders.map((f) => [f.id, f]));

    const publishedCats = ds.categories.filter(
      (c) => c.shelfId === shelf.id && c.visibility === 'published'
    );
    const publishedFolders = ds.folders.filter(
      (f) => f.shelfId === shelf.id && f.visibility === 'published'
    );
    const hiddenCatIds = new Set(ds.categories.filter((c) => c.visibility !== 'published').map((c) => c.id));
    const hiddenFolderIds = new Set(ds.folders.filter((f) => f.visibility !== 'published').map((f) => f.id));

    const publishedBooks = ds.books.filter(
      (b) =>
        b.shelfId === shelf.id &&
        b.status === 'published' &&
        (!b.categoryId || !hiddenCatIds.has(b.categoryId)) &&
        (!b.folderId || !hiddenFolderIds.has(b.folderId))
    );

    const progressMap = new Map<string, any>();
    for (const pr of ds.progress) {
      if ((pr.studentId || pr.student_id) === ctx.studentId) {
        progressMap.set(pr.bookId || pr.book_id, pr);
      }
    }

    const currentCategory = categoryId ? publishedCats.find((c) => c.id === categoryId) || null : null;
    const currentFolder = folderId ? publishedFolders.find((f) => f.id === folderId) || null : null;

    // Build folder breadcrumbs from root folder to currentFolder
    const folderBreadcrumbs: any[] = [];
    let cursor = currentFolder;
    const seenIds = new Set<string>();
    while (cursor && !seenIds.has(cursor.id)) {
      seenIds.add(cursor.id);
      folderBreadcrumbs.unshift({ id: cursor.id, name: cursor.name, folderType: cursor.folderType });
      cursor = cursor.parentFolderId ? folderMap.get(cursor.parentFolderId) : null;
    }

    // Categories shown only at shelf root when not inside a specific folder/category
    const categories = !currentCategory && !currentFolder
      ? publishedCats.map((c) => {
          const catFolders = publishedFolders.filter((f) => f.categoryId === c.id && !f.parentFolderId);
          const catBooks = publishedBooks.filter((b) => b.categoryId === c.id);
          return {
            ...c,
            foldersCount: catFolders.length,
            booksCount: catBooks.length,
          };
        })
      : [];

    // Direct child folders at current level
    const rawChildFolders = publishedFolders.filter((f) => {
      if (currentFolder) {
        return f.parentFolderId === currentFolder.id;
      }
      if (currentCategory) {
        return f.categoryId === currentCategory.id && !f.parentFolderId;
      }
      return !f.parentFolderId && (!f.categoryId || publishedCats.length === 0);
    });

    const allowEmptyGlobal = Boolean(shelf.showEmptyFolders || settings.showEmptyFoldersDefault || currentFolder?.showEmpty);
    const folders = rawChildFolders
      .map((f) => {
        const directSubfolders = publishedFolders.filter((sub) => sub.parentFolderId === f.id).length;
        const totalBooksCount = countPublishedBooksUnderFolder(f.id, publishedFolders, publishedBooks);
        return {
          ...f,
          subfoldersCount: directSubfolders,
          booksCount: totalBooksCount,
        };
      })
      .filter((f) => allowEmptyGlobal || f.showEmpty || f.booksCount > 0 || f.subfoldersCount > 0);

    // Direct books at current level
    const rawCurrentBooks = publishedBooks.filter((b) => {
      if (currentFolder) return b.folderId === currentFolder.id;
      if (currentCategory) return b.categoryId === currentCategory.id && !b.folderId;
      return !b.folderId && !b.categoryId;
    });

    // If inside a category or shelf that has folders and also root-less direct books without folders, show them
    const books = rawCurrentBooks.map((b) =>
      buildBookPublicDto(b, shelfMap, categoryMap, folderMap, settings.defaultAccessLevel, ctx, progressMap)
    );

    const shelfAccess = canUserAccessLevel(
      resolveEffectiveAccessLevel([shelf.accessLevel], settings.defaultAccessLevel),
      ctx
    );

    return res.json({
      success: true,
      shelf: {
        ...shelf,
        hasAccess: shelfAccess.allowed,
        lockReason: shelfAccess.reason || null,
      },
      currentCategory,
      currentFolder,
      folderBreadcrumbs,
      categories,
      folders,
      books,
      totalShelfBooks: publishedBooks.length,
    });
  } catch (err: any) {
    console.error('GET /api/downloads/library/shelf/:shelfId error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load bookshelf.' });
  }
});

// GET /api/downloads/library/search — Global paginated search & filter
digitalLibraryRouter.get('/search', async (req: Request, res: Response) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    const shelfId = req.query.shelfId ? String(req.query.shelfId) : '';
    const subject = req.query.subject ? String(req.query.subject) : '';
    const year = req.query.year ? Number(req.query.year) : null;
    const month = req.query.month ? Number(req.query.month) : null;
    const language = req.query.language ? String(req.query.language) : '';
    const accessFilter = req.query.access ? String(req.query.access) : '';
    const fileType = req.query.fileType ? String(req.query.fileType) : '';
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.max(1, Math.min(48, Number(req.query.limit || 18)));

    const [settings, ds, ctx] = await Promise.all([
      getLibrarySettings(),
      fetchLibraryDataset(false),
      resolveStudentContext(req),
    ]);

    const publishedShelfIds = new Set(ds.shelves.filter((s) => s.visibility === 'published').map((s) => s.id));
    const shelfMap = new Map(ds.shelves.map((s) => [s.id, s]));
    const categoryMap = new Map(ds.categories.map((c) => [c.id, c]));
    const folderMap = new Map(ds.folders.map((f) => [f.id, f]));
    const progressMap = new Map<string, any>();
    for (const pr of ds.progress) {
      if ((pr.studentId || pr.student_id) === ctx.studentId) {
        progressMap.set(pr.bookId || pr.book_id, pr);
      }
    }

    const matches = ds.books
      .filter((b) => b.status === 'published' && publishedShelfIds.has(b.shelfId))
      .map((b) => buildBookPublicDto(b, shelfMap, categoryMap, folderMap, settings.defaultAccessLevel, ctx, progressMap))
      .filter((b) => {
        if (shelfId && b.shelfId !== shelfId) return false;
        if (subject && b.subject.toLowerCase() !== subject.toLowerCase()) return false;
        if (year && Number(b.publicationYear) !== year) return false;
        if (month && Number(b.publicationMonth) !== month) return false;
        if (language && b.language.toLowerCase() !== language.toLowerCase()) return false;
        if (fileType && b.fileType.toLowerCase() !== fileType.toLowerCase()) return false;
        if (accessFilter === 'free' && !['public', 'free'].includes(b.effectiveAccessLevel)) return false;
        if (accessFilter === 'subscription' && ['public', 'free'].includes(b.effectiveAccessLevel)) return false;
        if (!q) return true;
        const hay = `${b.title} ${b.description} ${b.subject} ${b.shelfName} ${b.categoryName} ${b.folderName} ${b.language} ${b.publicationYear || ''} ${(b.tags || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      });

    const total = matches.length;
    const start = (page - 1) * limit;
    const paged = matches.slice(start, start + limit);

    return res.json({
      success: true,
      books: paged,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Search failed.' });
  }
});

// GET /api/downloads/library/covers/:fileName — Serve non-sensitive shelf/book cover artwork
digitalLibraryRouter.get('/covers/:fileName', async (req: Request, res: Response) => {
  try {
    const fileName = String(req.params.fileName || '');
    const provider = String(req.query.provider || 'local');
    if (provider === 'supabase') {
      const buf = await fetchLibraryStorageBuffer('supabase', `covers/${fileName}`);
      if (!buf) return res.status(404).end();
      const ext = fileName.split('.').pop()?.toLowerCase() || 'png';
      res.setHeader('Content-Type', ext === 'webp' ? 'image/webp' : ext === 'png' ? 'image/png' : 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(buf);
    }
    const coverPath = resolveCoverLocalPath(fileName);
    if (!coverPath) return res.status(404).end();
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.sendFile(coverPath);
  } catch {
    return res.status(404).end();
  }
});

// Shared access-controlled PDF streaming & download handler
async function handleBookBinaryResponse(req: Request, res: Response, isDownload: boolean) {
  try {
    const bookId = String(req.params.bookId || '');
    const [settings, ds, ctx] = await Promise.all([
      getLibrarySettings(),
      fetchLibraryDataset(false),
      resolveStudentContext(req),
    ]);

    const book = ds.books.find((b) => b.id === bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book or PDF not found.' });
    }

    const shelfMap = new Map(ds.shelves.map((s) => [s.id, s]));
    const categoryMap = new Map(ds.categories.map((c) => [c.id, c]));
    const folderMap = new Map(ds.folders.map((f) => [f.id, f]));
    const shelf = shelfMap.get(book.shelfId);
    const category = book.categoryId ? categoryMap.get(book.categoryId) : null;
    const folder = book.folderId ? folderMap.get(book.folderId) : null;

    if (!ctx.isAdmin) {
      if (
        book.status !== 'published' ||
        shelf?.visibility !== 'published' ||
        (category && category.visibility !== 'published') ||
        (folder && folder.visibility !== 'published')
      ) {
        return res.status(403).json({ success: false, locked: true, message: 'This resource is not currently published.' });
      }
    }

    const effectiveLevel = computeAccessForBook(book, shelfMap, categoryMap, folderMap, settings.defaultAccessLevel);
    const access = canUserAccessLevel(effectiveLevel, ctx);
    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        locked: true,
        requiredAccess: effectiveLevel,
        message: access.reason || 'Access denied.',
      });
    }

    if (isDownload && !ctx.isAdmin && !settings.allowDownloadsByDefault) {
      return res.status(403).json({
        success: false,
        locked: true,
        message: 'Downloads are currently disabled by the administrator. Please use Read Online.',
      });
    }

    // Track view/download analytics safely
    const shouldTrackView = !isDownload && req.query.trackView === '1';
    if (isDownload || shouldTrackView) {
      const eventType = isDownload ? 'download' : 'view';
      const evId = `lib-ev-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
      if (isPostgresEnabled()) {
        const p = getPool();
        const col = isDownload ? 'download_count' : 'view_count';
        await p.query(`UPDATE library_books SET ${col} = ${col} + 1 WHERE id = $1`, [book.id]).catch(() => {});
        await p.query(
          'INSERT INTO library_analytics_events (id, book_id, student_id, event_type) VALUES ($1,$2,$3,$4)',
          [evId, book.id, ctx.studentId, eventType]
        ).catch(() => {});
      } else {
        const local = loadLocalLibrary();
        const found = local.books.find((b) => b.id === book.id);
        if (found) {
          if (isDownload) found.downloadCount = Number(found.downloadCount || 0) + 1;
          else found.viewCount = Number(found.viewCount || 0) + 1;
          local.analytics.unshift({
            id: evId,
            bookId: book.id,
            studentId: ctx.studentId,
            eventType,
            createdAt: new Date().toISOString(),
          });
          local.analytics = local.analytics.slice(0, 2000);
          saveLocalLibrary(local);
        }
      }
    }

    // Stream file securely
    const safeFilename = (book.originalFilename || `${book.title.replace(/[^a-zA-Z0-9._-]/g, '_')}.pdf`).replace(/"/g, '');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${isDownload ? 'attachment' : 'inline'}; filename="${safeFilename}"`);
    res.setHeader('Cache-Control', 'private, max-age=300');

    // External URL fallback if admin linked external PDF directly
    if (book.storageProvider === 'external' || /^https?:\/\//i.test(book.filePath)) {
      const extRes = await fetch(book.filePath);
      if (!extRes.ok) {
        return res.status(502).json({ success: false, message: 'Unable to fetch remote PDF resource.' });
      }
      const buf = Buffer.from(await extRes.arrayBuffer());
      res.setHeader('Content-Length', String(buf.length));
      return res.send(buf);
    }

    if (book.storageProvider === 'supabase') {
      const buf = await fetchLibraryStorageBuffer('supabase', book.filePath);
      if (!buf) {
        return res.status(404).json({ success: false, message: 'PDF object not found in storage.' });
      }
      res.setHeader('Content-Length', String(buf.length));
      return res.send(buf);
    }

    const localPath = resolvePrivatePdfLocalPath(book.filePath);
    if (!localPath) {
      return res.status(404).json({ success: false, message: 'PDF file missing on server storage.' });
    }

    const stat = fs.statSync(localPath);
    const total = stat.size;
    const range = req.headers.range;
    res.setHeader('Accept-Ranges', 'bytes');

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : total - 1;
      if (Number.isNaN(start) || start >= total || end >= total || start > end) {
        res.status(416).setHeader('Content-Range', `bytes */${total}`);
        return res.end();
      }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
      res.setHeader('Content-Length', String(end - start + 1));
      return fs.createReadStream(localPath, { start, end }).pipe(res);
    }

    res.setHeader('Content-Length', String(total));
    return fs.createReadStream(localPath).pipe(res);
  } catch (err: any) {
    console.error('DigitalLibrary stream error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to stream PDF.' });
  }
}

digitalLibraryRouter.get('/books/:bookId/stream', (req, res) => handleBookBinaryResponse(req, res, false));
digitalLibraryRouter.get('/books/:bookId/download', (req, res) => handleBookBinaryResponse(req, res, true));

// POST /api/downloads/library/books/:bookId/progress — Save student reading progress (last opened + resume page)
digitalLibraryRouter.post('/books/:bookId/progress', async (req: Request, res: Response) => {
  try {
    const bookId = String(req.params.bookId || '');
    const ctx = await resolveStudentContext(req);
    const lastPage = Math.max(1, Number(req.body?.lastPage || 1));
    const totalPages = Math.max(1, Number(req.body?.totalPages || 1));

    if (!isPostgresEnabled()) {
      const local = loadLocalLibrary();
      const idx = local.progress.findIndex(
        (pr) => (pr.studentId || pr.student_id) === ctx.studentId && (pr.bookId || pr.book_id) === bookId
      );
      const rec = {
        id: idx !== -1 ? local.progress[idx].id : `lp-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        studentId: ctx.studentId,
        bookId,
        lastPage,
        totalPages,
        lastOpenedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      if (idx !== -1) local.progress[idx] = rec;
      else local.progress.unshift(rec);
      saveLocalLibrary(local);
      return res.json({ success: true, progress: rec });
    }

    const id = `lp-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const r = await getPool().query(
      `INSERT INTO library_student_progress (id, student_id, book_id, last_page, total_pages, last_opened_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,NOW(),NOW())
       ON CONFLICT (student_id, book_id) DO UPDATE SET
         last_page = EXCLUDED.last_page,
         total_pages = EXCLUDED.total_pages,
         last_opened_at = NOW(),
         updated_at = NOW()
       RETURNING *`,
      [id, ctx.studentId, bookId, lastPage, totalPages]
    );
    return res.json({ success: true, progress: r.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update progress.' });
  }
});

// ============================================================================
// ADMIN PANEL — DIGITAL LIBRARY MANAGEMENT (Protected by requireAdminAuth)
// ============================================================================

digitalLibraryRouter.get('/admin/dashboard', requireAdminAuth, async (_req: Request, res: Response) => {
  try {
    const [settings, ds, deletedDs] = await Promise.all([
      getLibrarySettings(),
      fetchLibraryDataset(false),
      fetchLibraryDataset(true),
    ]);

    const shelfMap = new Map(ds.shelves.map((s) => [s.id, s]));
    const totalStorageBytes = ds.books.reduce((acc, b) => acc + Number(b.fileSizeBytes || 0), 0);
    const totalViews = ds.books.reduce((acc, b) => acc + Number(b.viewCount || 0), 0);
    const totalDownloads = ds.books.reduce((acc, b) => acc + Number(b.downloadCount || 0), 0);

    const recentlyUploaded = [...ds.books]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8)
      .map((b) => ({ ...b, shelfName: shelfMap.get(b.shelfId)?.name || '' }));

    const mostViewed = [...ds.books]
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, 8)
      .map((b) => ({ ...b, shelfName: shelfMap.get(b.shelfId)?.name || '' }));

    const mostDownloaded = [...ds.books]
      .sort((a, b) => b.downloadCount - a.downloadCount)
      .slice(0, 8)
      .map((b) => ({ ...b, shelfName: shelfMap.get(b.shelfId)?.name || '' }));

    const popularShelves = ds.shelves
      .map((s) => {
        const sBooks = ds.books.filter((b) => b.shelfId === s.id);
        return {
          id: s.id,
          name: s.name,
          booksCount: sBooks.length,
          views: sBooks.reduce((acc, b) => acc + b.viewCount, 0),
          downloads: sBooks.reduce((acc, b) => acc + b.downloadCount, 0),
        };
      })
      .sort((a, b) => b.views + b.downloads - (a.views + a.downloads));

    // Real monthly reading & download activity from analytics_events (last 6 months)
    const monthlyMap = new Map<string, { month: string; views: number; downloads: number }>();
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      monthlyMap.set(key, { month: label, views: 0, downloads: 0 });
    }
    for (const ev of ds.analytics) {
      const dt = new Date(ev.createdAt || ev.created_at);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const bucket = monthlyMap.get(key);
      if (bucket) {
        if ((ev.eventType || ev.event_type) === 'download') bucket.downloads += 1;
        else bucket.views += 1;
      }
    }

    const recycleCount =
      deletedDs.shelves.filter((s) => s.deletedAt).length +
      deletedDs.categories.filter((c) => c.deletedAt).length +
      deletedDs.folders.filter((f) => f.deletedAt).length +
      deletedDs.books.filter((b) => b.deletedAt).length;

    return res.json({
      success: true,
      stats: {
        totalShelves: ds.shelves.length,
        publishedShelves: ds.shelves.filter((s) => s.visibility === 'published').length,
        totalCategories: ds.categories.length,
        totalFolders: ds.folders.length,
        totalBooks: ds.books.length,
        publishedBooks: ds.books.filter((b) => b.status === 'published').length,
        draftBooks: ds.books.filter((b) => b.status === 'draft').length,
        totalStorageBytes,
        totalStorageFormatted: formatBytes(totalStorageBytes),
        totalViews,
        totalDownloads,
        recycleBinCount: recycleCount,
      },
      recentlyUploaded,
      mostViewed,
      mostDownloaded,
      popularShelves,
      monthlyActivity: Array.from(monthlyMap.values()),
      auditLogs: ds.auditLogs.slice(0, 40),
      settings,
      tags: ds.tags,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load library dashboard.' });
  }
});

digitalLibraryRouter.get('/admin/tree', requireAdminAuth, async (_req: Request, res: Response) => {
  try {
    const [settings, ds] = await Promise.all([getLibrarySettings(), fetchLibraryDataset(false)]);
    return res.json({
      success: true,
      shelves: ds.shelves,
      categories: ds.categories,
      folders: ds.folders,
      books: ds.books.map((b) => ({ ...b, filePath: undefined })),
      tags: ds.tags,
      settings,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load library tree.' });
  }
});

// SHELVES CRUD & REORDER
digitalLibraryRouter.post('/admin/shelves', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    await ensureLibraryInitialized();
    const b = req.body || {};
    if (!b.name?.trim()) return res.status(400).json({ success: false, message: 'Shelf name is required.' });
    const id = String(b.id || `shelf-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`);
    const slug = String(b.slug || b.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || id;
    const actor = (req as any).adminUser || 'admin';

    if (!isPostgresEnabled()) {
      const local = loadLocalLibrary();
      const idx = local.shelves.findIndex((s) => s.id === id);
      const rec = {
        id,
        name: b.name.trim(),
        slug,
        description: String(b.description || ''),
        coverImage: String(b.coverImage || ''),
        icon: String(b.icon || 'BookOpen'),
        accentColor: String(b.accentColor || '#D4A853'),
        structureHint: String(b.structureHint || 'year_month'),
        showEmptyFolders: Boolean(b.showEmptyFolders),
        displayOrder: Number(b.displayOrder ?? (idx !== -1 ? local.shelves[idx].displayOrder : local.shelves.length)),
        visibility: b.visibility || 'published',
        accessLevel: b.accessLevel || 'free',
        originalLocation: 'UPSC Resource Library',
        createdBy: actor,
        createdAt: idx !== -1 ? local.shelves[idx].createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
      };
      if (idx !== -1) local.shelves[idx] = rec;
      else local.shelves.push(rec);
      saveLocalLibrary(local);
      await recordLibraryAudit(actor, idx !== -1 ? 'update_shelf' : 'create_shelf', 'shelf', id, rec.name);
      return res.json({ success: true, shelf: mapShelfRow(rec) });
    }

    const r = await getPool().query(
      `INSERT INTO library_shelves (
         id, name, slug, description, cover_image, icon, accent_color, structure_hint,
         show_empty_folders, display_order, visibility, access_level, created_by, deleted_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NULL,NOW())
       ON CONFLICT (id) DO UPDATE SET
         name=EXCLUDED.name, slug=EXCLUDED.slug, description=EXCLUDED.description,
         cover_image=EXCLUDED.cover_image, icon=EXCLUDED.icon, accent_color=EXCLUDED.accent_color,
         structure_hint=EXCLUDED.structure_hint, show_empty_folders=EXCLUDED.show_empty_folders,
         display_order=EXCLUDED.display_order, visibility=EXCLUDED.visibility, access_level=EXCLUDED.access_level,
         deleted_at=NULL, updated_at=NOW()
       RETURNING *`,
      [
        id,
        b.name.trim(),
        slug,
        String(b.description || ''),
        String(b.coverImage || ''),
        String(b.icon || 'BookOpen'),
        String(b.accentColor || '#D4A853'),
        String(b.structureHint || 'year_month'),
        Boolean(b.showEmptyFolders),
        Number(b.displayOrder ?? 0),
        b.visibility || 'published',
        b.accessLevel || 'free',
        actor,
      ]
    );
    await recordLibraryAudit(actor, b.id ? 'update_shelf' : 'create_shelf', 'shelf', id, b.name.trim());
    return res.json({ success: true, shelf: mapShelfRow(r.rows[0]) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save shelf.' });
  }
});

digitalLibraryRouter.put('/admin/shelves/reorder', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds.map(String) : [];
    if (!isPostgresEnabled()) {
      const local = loadLocalLibrary();
      for (const s of local.shelves) {
        const pos = orderedIds.indexOf(s.id);
        if (pos !== -1) s.displayOrder = pos;
      }
      saveLocalLibrary(local);
      return res.json({ success: true });
    }
    const p = getPool();
    for (let i = 0; i < orderedIds.length; i++) {
      await p.query('UPDATE library_shelves SET display_order = $1, updated_at = NOW() WHERE id = $2', [i, orderedIds[i]]);
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to reorder shelves.' });
  }
});

digitalLibraryRouter.put('/admin/shelves/:id', requireAdminAuth, async (req: Request, res: Response) => {
  req.body = { ...(req.body || {}), id: req.params.id };
  const routeLayer = (digitalLibraryRouter.stack || []).find((l: any) => l.route?.path === '/admin/shelves' && l.route?.methods?.post);
  if (routeLayer?.route?.stack?.[1]?.handle) {
    return routeLayer.route.stack[1].handle(req, res, () => {});
  }
  return res.status(404).end();
});

// Soft delete helpers
async function softDeleteEntity(entityType: 'shelf' | 'category' | 'folder' | 'book', id: string, actor: string) {
  const nowIso = new Date().toISOString();
  if (!isPostgresEnabled()) {
    const local = loadLocalLibrary();
    const list =
      entityType === 'shelf'
        ? local.shelves
        : entityType === 'category'
        ? local.categories
        : entityType === 'folder'
        ? local.folders
        : local.books;
    const item = list.find((x) => x.id === id);
    if (!item) return null;
    item.deletedAt = nowIso;
    saveLocalLibrary(local);
    await recordLibraryAudit(actor, `delete_${entityType}`, entityType, id, item.name || item.title || id);
    return item;
  }

  const table =
    entityType === 'shelf'
      ? 'library_shelves'
      : entityType === 'category'
      ? 'library_categories'
      : entityType === 'folder'
      ? 'library_folders'
      : 'library_books';
  const r = await getPool().query(
    `UPDATE ${table} SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 RETURNING *`,
    [id]
  );
  const row = r.rows[0];
  if (row) {
    await recordLibraryAudit(actor, `delete_${entityType}`, entityType, id, row.name || row.title || id);
  }
  return row;
}

digitalLibraryRouter.delete('/admin/shelves/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    await softDeleteEntity('shelf', String(req.params.id), actor);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to move shelf to recycle bin.' });
  }
});

// CATEGORIES CRUD
digitalLibraryRouter.post('/admin/categories', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.shelfId || !b.name?.trim()) {
      return res.status(400).json({ success: false, message: 'shelfId and category name are required.' });
    }
    const id = String(b.id || `lcat-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`);
    const actor = (req as any).adminUser || 'admin';

    if (!isPostgresEnabled()) {
      const local = loadLocalLibrary();
      const idx = local.categories.findIndex((c) => c.id === id);
      const shelf = local.shelves.find((s) => s.id === b.shelfId);
      const rec = {
        id,
        shelfId: String(b.shelfId),
        parentCategoryId: b.parentCategoryId || null,
        name: b.name.trim(),
        description: String(b.description || ''),
        coverImage: String(b.coverImage || ''),
        icon: String(b.icon || 'FolderOpen'),
        displayOrder: Number(b.displayOrder ?? (idx !== -1 ? local.categories[idx].displayOrder : local.categories.length)),
        visibility: b.visibility || 'published',
        accessLevel: b.accessLevel || 'inherit',
        originalLocation: shelf?.name || String(b.shelfId),
        createdAt: idx !== -1 ? local.categories[idx].createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
      };
      if (idx !== -1) local.categories[idx] = rec;
      else local.categories.push(rec);
      saveLocalLibrary(local);
      await recordLibraryAudit(actor, idx !== -1 ? 'update_category' : 'create_category', 'category', id, rec.name);
      return res.json({ success: true, category: mapCategoryRow(rec) });
    }

    const r = await getPool().query(
      `INSERT INTO library_categories (
         id, shelf_id, parent_category_id, name, description, cover_image, icon,
         display_order, visibility, access_level, original_location, deleted_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NULL,NOW())
       ON CONFLICT (id) DO UPDATE SET
         shelf_id=EXCLUDED.shelf_id, parent_category_id=EXCLUDED.parent_category_id,
         name=EXCLUDED.name, description=EXCLUDED.description, cover_image=EXCLUDED.cover_image,
         icon=EXCLUDED.icon, display_order=EXCLUDED.display_order, visibility=EXCLUDED.visibility,
         access_level=EXCLUDED.access_level, deleted_at=NULL, updated_at=NOW()
       RETURNING *`,
      [
        id,
        String(b.shelfId),
        b.parentCategoryId || null,
        b.name.trim(),
        String(b.description || ''),
        String(b.coverImage || ''),
        String(b.icon || 'FolderOpen'),
        Number(b.displayOrder ?? 0),
        b.visibility || 'published',
        b.accessLevel || 'inherit',
        String(b.originalLocation || ''),
      ]
    );
    await recordLibraryAudit(actor, b.id ? 'update_category' : 'create_category', 'category', id, b.name.trim());
    return res.json({ success: true, category: mapCategoryRow(r.rows[0]) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save category.' });
  }
});

digitalLibraryRouter.delete('/admin/categories/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    await softDeleteEntity('category', String(req.params.id), actor);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete category.' });
  }
});

// NESTED FOLDERS CRUD
digitalLibraryRouter.post('/admin/folders', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.shelfId || !b.name?.trim()) {
      return res.status(400).json({ success: false, message: 'shelfId and folder name are required.' });
    }
    const id = String(b.id || `lfld-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`);
    const actor = (req as any).adminUser || 'admin';
    const yearVal = b.year !== undefined && b.year !== null && b.year !== '' ? Number(b.year) : null;
    const monthVal = b.month !== undefined && b.month !== null && b.month !== '' ? Number(b.month) : null;

    if (!isPostgresEnabled()) {
      const local = loadLocalLibrary();
      const idx = local.folders.findIndex((f) => f.id === id);
      const shelf = local.shelves.find((s) => s.id === b.shelfId);
      const rec = {
        id,
        shelfId: String(b.shelfId),
        categoryId: b.categoryId || null,
        parentFolderId: b.parentFolderId || null,
        name: b.name.trim(),
        folderType: String(b.folderType || 'folder'),
        year: yearVal,
        month: monthVal,
        description: String(b.description || ''),
        coverImage: String(b.coverImage || ''),
        displayOrder: Number(b.displayOrder ?? (idx !== -1 ? local.folders[idx].displayOrder : local.folders.length)),
        visibility: b.visibility || 'published',
        accessLevel: b.accessLevel || 'inherit',
        showEmpty: Boolean(b.showEmpty),
        originalLocation: shelf?.name || String(b.shelfId),
        createdAt: idx !== -1 ? local.folders[idx].createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
      };
      if (idx !== -1) local.folders[idx] = rec;
      else local.folders.push(rec);
      saveLocalLibrary(local);
      await recordLibraryAudit(actor, idx !== -1 ? 'update_folder' : 'create_folder', 'folder', id, rec.name);
      return res.json({ success: true, folder: mapFolderRow(rec) });
    }

    const r = await getPool().query(
      `INSERT INTO library_folders (
         id, shelf_id, category_id, parent_folder_id, name, folder_type, year, month,
         description, cover_image, display_order, visibility, access_level, show_empty,
         original_location, deleted_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,NULL,NOW())
       ON CONFLICT (id) DO UPDATE SET
         shelf_id=EXCLUDED.shelf_id, category_id=EXCLUDED.category_id, parent_folder_id=EXCLUDED.parent_folder_id,
         name=EXCLUDED.name, folder_type=EXCLUDED.folder_type, year=EXCLUDED.year, month=EXCLUDED.month,
         description=EXCLUDED.description, cover_image=EXCLUDED.cover_image, display_order=EXCLUDED.display_order,
         visibility=EXCLUDED.visibility, access_level=EXCLUDED.access_level, show_empty=EXCLUDED.show_empty,
         deleted_at=NULL, updated_at=NOW()
       RETURNING *`,
      [
        id,
        String(b.shelfId),
        b.categoryId || null,
        b.parentFolderId || null,
        b.name.trim(),
        String(b.folderType || 'folder'),
        yearVal,
        monthVal,
        String(b.description || ''),
        String(b.coverImage || ''),
        Number(b.displayOrder ?? 0),
        b.visibility || 'published',
        b.accessLevel || 'inherit',
        Boolean(b.showEmpty),
        String(b.originalLocation || ''),
      ]
    );
    await recordLibraryAudit(actor, b.id ? 'update_folder' : 'create_folder', 'folder', id, b.name.trim());
    return res.json({ success: true, folder: mapFolderRow(r.rows[0]) });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save folder.' });
  }
});

digitalLibraryRouter.delete('/admin/folders/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    await softDeleteEntity('folder', String(req.params.id), actor);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete folder.' });
  }
});

// PRIVATE BINARY & BASE64 UPLOAD (PDFs up to configured limit + cover images)
digitalLibraryRouter.post(
  '/admin/upload-binary',
  requireAdminAuth,
  express.raw({ type: '*/*', limit: '150mb' }),
  async (req: Request, res: Response) => {
    try {
      const settings = await getLibrarySettings();
      const maxBytes = (settings.maxUploadSizeMb || 100) * 1024 * 1024;
      const buffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      if (buffer.length > maxBytes) {
        return res.status(413).json({
          success: false,
          message: `File exceeds configured library upload limit of ${settings.maxUploadSizeMb} MB.`,
        });
      }

      const rawName = decodeURIComponent(String(req.headers['x-file-name'] || 'document.pdf'));
      const kind: 'pdf' | 'cover' = req.headers['x-upload-kind'] === 'cover' ? 'cover' : 'pdf';
      const shelfSlug = String(req.headers['x-shelf-slug'] || 'general');

      const validated = validateLibraryUpload(rawName, buffer, kind);
      if (!validated.ok) {
        return res.status(400).json({ success: false, message: validated.message });
      }

      const stored = await storeLibraryBinaryFile({
        kind,
        shelfSlug,
        cleanName: validated.cleanName,
        buffer,
        mimeType: validated.mimeType,
      });

      const parsedMeta = kind === 'pdf' ? parseBulkPdfMetadata(validated.cleanName) : null;

      return res.json({
        success: true,
        storageProvider: stored.storageProvider,
        filePath: stored.filePath,
        coverUrl: stored.coverUrl || '',
        originalFilename: validated.cleanName,
        fileSizeBytes: buffer.length,
        fileSize: formatBytes(buffer.length),
        fileType: validated.ext.toUpperCase(),
        extractedMeta: parsedMeta,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err?.message || 'Binary upload failed.' });
    }
  }
);

digitalLibraryRouter.post('/admin/upload', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { fileName, base64Data, kind = 'pdf', shelfSlug = 'general' } = req.body || {};
    if (!fileName || !base64Data) {
      return res.status(400).json({ success: false, message: 'fileName and base64Data are required.' });
    }
    const cleanB64 = String(base64Data).includes(',') ? String(base64Data).split(',')[1] : String(base64Data);
    const buffer = Buffer.from(cleanB64, 'base64');
    const settings = await getLibrarySettings();
    if (buffer.length > (settings.maxUploadSizeMb || 100) * 1024 * 1024) {
      return res.status(413).json({
        success: false,
        message: `File exceeds configured upload limit of ${settings.maxUploadSizeMb} MB.`,
      });
    }
    const uploadKind: 'pdf' | 'cover' = kind === 'cover' ? 'cover' : 'pdf';
    const validated = validateLibraryUpload(String(fileName), buffer, uploadKind);
    if (!validated.ok) {
      return res.status(400).json({ success: false, message: validated.message });
    }
    const stored = await storeLibraryBinaryFile({
      kind: uploadKind,
      shelfSlug: String(shelfSlug),
      cleanName: validated.cleanName,
      buffer,
      mimeType: validated.mimeType,
    });
    return res.json({
      success: true,
      storageProvider: stored.storageProvider,
      filePath: stored.filePath,
      coverUrl: stored.coverUrl || '',
      originalFilename: validated.cleanName,
      fileSizeBytes: buffer.length,
      fileSize: formatBytes(buffer.length),
      fileType: validated.ext.toUpperCase(),
      extractedMeta: uploadKind === 'pdf' ? parseBulkPdfMetadata(validated.cleanName) : null,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Upload failed.' });
  }
});

// BOOKS & PDFS CRUD + BULK SAVE
async function upsertLibraryBookRecord(b: any, actor: string) {
  const id = String(b.id || `lbook-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`);
  const pubYear = b.publicationYear !== undefined && b.publicationYear !== null && b.publicationYear !== ''
    ? Number(b.publicationYear)
    : null;
  const pubMonth = b.publicationMonth !== undefined && b.publicationMonth !== null && b.publicationMonth !== ''
    ? Number(b.publicationMonth)
    : null;
  const tagsArr = Array.isArray(b.tags)
    ? b.tags.map((t: any) => String(t).trim()).filter(Boolean)
    : typeof b.tags === 'string'
    ? b.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
    : [];

  if (!isPostgresEnabled()) {
    const local = loadLocalLibrary();
    const idx = local.books.findIndex((x) => x.id === id);
    const prev = idx !== -1 ? local.books[idx] : null;
    const shelfName = local.shelves.find((s) => s.id === b.shelfId)?.name || '';
    const folderName = b.folderId ? local.folders.find((f) => f.id === b.folderId)?.name || '' : '';
    const origLoc = [shelfName, folderName].filter(Boolean).join(' → ');

    const rec = {
      id,
      shelfId: String(b.shelfId || prev?.shelfId || ''),
      categoryId: b.categoryId !== undefined ? (b.categoryId || null) : (prev?.categoryId || null),
      folderId: b.folderId !== undefined ? (b.folderId || null) : (prev?.folderId || null),
      title: String(b.title || prev?.title || 'Untitled PDF').trim(),
      description: b.description !== undefined ? String(b.description) : (prev?.description || ''),
      filePath: b.filePath || prev?.filePath || '',
      storageProvider: b.storageProvider || prev?.storageProvider || 'local',
      originalFilename: b.originalFilename || prev?.originalFilename || '',
      coverImage: b.coverImage !== undefined ? String(b.coverImage) : (prev?.coverImage || ''),
      fileSizeBytes: Number(b.fileSizeBytes ?? prev?.fileSizeBytes ?? 0),
      fileSize: b.fileSize || prev?.fileSize || '0 KB',
      fileType: b.fileType || prev?.fileType || 'PDF',
      language: b.language || prev?.language || 'English',
      publicationYear: pubYear !== null ? pubYear : (prev?.publicationYear ?? null),
      publicationMonth: pubMonth !== null ? pubMonth : (prev?.publicationMonth ?? null),
      subject: b.subject || prev?.subject || 'General Studies',
      examStage: b.examStage || prev?.examStage || 'Both',
      author: b.author !== undefined ? String(b.author) : (prev?.author || ''),
      accessLevel: b.accessLevel || prev?.accessLevel || 'inherit',
      tags: tagsArr.length > 0 || b.tags !== undefined ? tagsArr : (prev?.tags || []),
      displayOrder: Number(b.displayOrder ?? prev?.displayOrder ?? local.books.length),
      status: b.status === 'draft' ? 'draft' : 'published',
      isFeatured: b.isFeatured !== undefined ? Boolean(b.isFeatured) : Boolean(prev?.isFeatured),
      viewCount: Number(prev?.viewCount || 0),
      downloadCount: Number(prev?.downloadCount || 0),
      originalLocation: origLoc || prev?.originalLocation || '',
      uploadedBy: prev?.uploadedBy || actor,
      createdAt: prev?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deletedAt: null,
    };
    if (idx !== -1) local.books[idx] = rec;
    else local.books.unshift(rec);
    saveLocalLibrary(local);
    await recordLibraryAudit(actor, idx !== -1 ? 'update_book' : 'upload_book', 'book', id, rec.title);
    return mapBookRow(rec, false);
  }

  const p = getPool();
  const existing = await p.query('SELECT * FROM library_books WHERE id = $1 LIMIT 1', [id]);
  const prev = existing.rows[0];
  const r = await p.query(
    `INSERT INTO library_books (
       id, shelf_id, category_id, folder_id, title, description, file_path, storage_provider,
       original_filename, cover_image, file_size_bytes, file_size, file_type, language,
       publication_year, publication_month, subject, exam_stage, author, access_level,
       tags, display_order, status, is_featured, original_location, uploaded_by, deleted_at, updated_at
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21::jsonb,$22,$23,$24,$25,$26,NULL,NOW())
     ON CONFLICT (id) DO UPDATE SET
       shelf_id=EXCLUDED.shelf_id, category_id=EXCLUDED.category_id, folder_id=EXCLUDED.folder_id,
       title=EXCLUDED.title, description=EXCLUDED.description,
       file_path=CASE WHEN EXCLUDED.file_path <> '' THEN EXCLUDED.file_path ELSE library_books.file_path END,
       storage_provider=CASE WHEN EXCLUDED.file_path <> '' THEN EXCLUDED.storage_provider ELSE library_books.storage_provider END,
       original_filename=CASE WHEN EXCLUDED.original_filename <> '' THEN EXCLUDED.original_filename ELSE library_books.original_filename END,
       cover_image=EXCLUDED.cover_image,
       file_size_bytes=CASE WHEN EXCLUDED.file_size_bytes > 0 THEN EXCLUDED.file_size_bytes ELSE library_books.file_size_bytes END,
       file_size=CASE WHEN EXCLUDED.file_size <> '0 KB' THEN EXCLUDED.file_size ELSE library_books.file_size END,
       file_type=EXCLUDED.file_type, language=EXCLUDED.language,
       publication_year=EXCLUDED.publication_year, publication_month=EXCLUDED.publication_month,
       subject=EXCLUDED.subject, exam_stage=EXCLUDED.exam_stage, author=EXCLUDED.author,
       access_level=EXCLUDED.access_level, tags=EXCLUDED.tags, display_order=EXCLUDED.display_order,
       status=EXCLUDED.status, is_featured=EXCLUDED.is_featured, deleted_at=NULL, updated_at=NOW()
     RETURNING *`,
    [
      id,
      String(b.shelfId || prev?.shelf_id || ''),
      b.categoryId !== undefined ? (b.categoryId || null) : (prev?.category_id || null),
      b.folderId !== undefined ? (b.folderId || null) : (prev?.folder_id || null),
      String(b.title || prev?.title || 'Untitled PDF').trim(),
      b.description !== undefined ? String(b.description) : (prev?.description || ''),
      String(b.filePath || prev?.file_path || ''),
      String(b.storageProvider || prev?.storage_provider || 'local'),
      String(b.originalFilename || prev?.original_filename || ''),
      b.coverImage !== undefined ? String(b.coverImage) : (prev?.cover_image || ''),
      Number(b.fileSizeBytes ?? prev?.file_size_bytes ?? 0),
      String(b.fileSize || prev?.file_size || '0 KB'),
      String(b.fileType || prev?.file_type || 'PDF'),
      String(b.language || prev?.language || 'English'),
      pubYear !== null ? pubYear : (prev?.publication_year ?? null),
      pubMonth !== null ? pubMonth : (prev?.publication_month ?? null),
      String(b.subject || prev?.subject || 'General Studies'),
      String(b.examStage || prev?.exam_stage || 'Both'),
      b.author !== undefined ? String(b.author) : (prev?.author || ''),
      String(b.accessLevel || prev?.access_level || 'inherit'),
      JSON.stringify(tagsArr.length > 0 || b.tags !== undefined ? tagsArr : (prev?.tags || [])),
      Number(b.displayOrder ?? prev?.display_order ?? 0),
      b.status === 'draft' ? 'draft' : 'published',
      b.isFeatured !== undefined ? Boolean(b.isFeatured) : Boolean(prev?.is_featured),
      String(b.originalLocation || prev?.original_location || ''),
      prev?.uploaded_by || actor,
    ]
  );
  await recordLibraryAudit(actor, prev ? 'update_book' : 'upload_book', 'book', id, r.rows[0].title);
  return mapBookRow(r.rows[0], false);
}

digitalLibraryRouter.post('/admin/books', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.shelfId || !b.title?.trim() || (!b.id && !b.filePath)) {
      return res.status(400).json({ success: false, message: 'shelfId, title, and uploaded PDF filePath are required.' });
    }
    const actor = (req as any).adminUser || 'admin';
    const book = await upsertLibraryBookRecord(b, actor);
    return res.json({ success: true, book });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save book.' });
  }
});

digitalLibraryRouter.post('/admin/books/bulk', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (items.length === 0) {
      return res.status(400).json({ success: false, message: 'No bulk items supplied.' });
    }
    const actor = (req as any).adminUser || 'admin';
    const saved: any[] = [];
    for (const item of items) {
      if (!item.shelfId || !item.title || !item.filePath) continue;
      saved.push(await upsertLibraryBookRecord(item, actor));
    }
    await recordLibraryAudit(actor, 'bulk_upload', 'book', `bulk-${saved.length}`, `${saved.length} PDFs uploaded`);
    return res.json({ success: true, count: saved.length, books: saved });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Bulk upload save failed.' });
  }
});

digitalLibraryRouter.put('/admin/books/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    const book = await upsertLibraryBookRecord({ ...(req.body || {}), id: req.params.id }, actor);
    return res.json({ success: true, book });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update book.' });
  }
});

digitalLibraryRouter.delete('/admin/books/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    await softDeleteEntity('book', String(req.params.id), actor);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to move book to recycle bin.' });
  }
});

// TAGS & SUBJECTS CRUD
digitalLibraryRouter.post('/admin/tags', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.name?.trim()) return res.status(400).json({ success: false, message: 'Name is required.' });
    const id = String(b.id || `ltag-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`);
    const kind = b.kind === 'tag' ? 'tag' : 'subject';
    const color = String(b.color || '#3294FF');
    if (!isPostgresEnabled()) {
      const local = loadLocalLibrary();
      const idx = local.tags.findIndex((t) => t.id === id);
      const rec = { id, name: b.name.trim(), kind, color, createdAt: new Date().toISOString() };
      if (idx !== -1) local.tags[idx] = rec;
      else local.tags.push(rec);
      saveLocalLibrary(local);
      return res.json({ success: true, tag: rec });
    }
    const r = await getPool().query(
      `INSERT INTO library_tags (id, name, kind, color) VALUES ($1,$2,$3,$4)
       ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, kind=EXCLUDED.kind, color=EXCLUDED.color
       RETURNING *`,
      [id, b.name.trim(), kind, color]
    );
    return res.json({ success: true, tag: r.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save tag.' });
  }
});

digitalLibraryRouter.delete('/admin/tags/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    if (!isPostgresEnabled()) {
      const local = loadLocalLibrary();
      local.tags = local.tags.filter((t) => t.id !== id);
      saveLocalLibrary(local);
      return res.json({ success: true });
    }
    await getPool().query('DELETE FROM library_tags WHERE id = $1', [id]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete tag.' });
  }
});

// RECYCLE BIN: LIST, RESTORE & PERMANENT DELETE (with child protection)
digitalLibraryRouter.get('/admin/recycle-bin', requireAdminAuth, async (_req: Request, res: Response) => {
  try {
    const ds = await fetchLibraryDataset(true);
    const deletedShelves = ds.shelves.filter((s) => s.deletedAt).map((s) => ({ ...s, entityType: 'shelf', title: s.name }));
    const deletedCats = ds.categories.filter((c) => c.deletedAt).map((c) => ({ ...c, entityType: 'category', title: c.name }));
    const deletedFolders = ds.folders.filter((f) => f.deletedAt).map((f) => ({ ...f, entityType: 'folder', title: f.name }));
    const deletedBooks = ds.books.filter((b) => b.deletedAt).map((b) => ({ ...b, filePath: undefined, entityType: 'book' }));
    return res.json({
      success: true,
      items: [...deletedBooks, ...deletedFolders, ...deletedCats, ...deletedShelves].sort(
        (a, b) => new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime()
      ),
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load recycle bin.' });
  }
});

digitalLibraryRouter.post('/admin/recycle-bin/restore', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { entityType, id } = req.body || {};
    if (!entityType || !id) return res.status(400).json({ success: false, message: 'entityType and id required.' });
    const actor = (req as any).adminUser || 'admin';

    if (!isPostgresEnabled()) {
      const local = loadLocalLibrary();
      const mapList: Record<string, any[]> = {
        shelf: local.shelves,
        category: local.categories,
        folder: local.folders,
        book: local.books,
      };
      const target = mapList[entityType]?.find((x) => x.id === id);
      if (target) {
        target.deletedAt = null;
        if (entityType === 'book' || entityType === 'folder' || entityType === 'category') {
          const parentShelf = local.shelves.find((s) => s.id === target.shelfId);
          if (parentShelf?.deletedAt) parentShelf.deletedAt = null;
        }
        saveLocalLibrary(local);
        await recordLibraryAudit(actor, `restore_${entityType}`, entityType, id, target.name || target.title || id);
      }
      return res.json({ success: true });
    }

    const p = getPool();
    const table =
      entityType === 'shelf'
        ? 'library_shelves'
        : entityType === 'category'
        ? 'library_categories'
        : entityType === 'folder'
        ? 'library_folders'
        : 'library_books';
    const r = await p.query(`UPDATE ${table} SET deleted_at = NULL, updated_at = NOW() WHERE id = $1 RETURNING *`, [id]);
    const row = r.rows[0];
    if (row?.shelf_id) {
      await p.query('UPDATE library_shelves SET deleted_at = NULL WHERE id = $1', [row.shelf_id]);
    }
    if (row) {
      await recordLibraryAudit(actor, `restore_${entityType}`, entityType, id, row.name || row.title || id);
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Restore failed.' });
  }
});

digitalLibraryRouter.delete('/admin/recycle-bin/permanent', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const entityType = String(req.body?.entityType || req.query.entityType || '');
    const id = String(req.body?.id || req.query.id || '');
    const confirm = req.body?.confirm === true || req.query.confirm === 'true';
    const forceDeleteChildren = req.body?.forceDeleteChildren === true || req.query.forceDeleteChildren === 'true';
    if (!confirm || !entityType || !id) {
      return res.status(400).json({ success: false, message: 'Explicit confirmation, entityType, and id required.' });
    }

    const ds = await fetchLibraryDataset(true);
    if (entityType === 'shelf' || entityType === 'category' || entityType === 'folder') {
      const childBooks = ds.books.filter((b) =>
        entityType === 'shelf'
          ? b.shelfId === id
          : entityType === 'category'
          ? b.categoryId === id
          : b.folderId === id
      );
      if (childBooks.length > 0 && !forceDeleteChildren) {
        return res.status(409).json({
          success: false,
          hasChildResources: true,
          childBooksCount: childBooks.length,
          message: `This ${entityType} contains ${childBooks.length} PDF(s). Move them first or confirm forced deletion.`,
        });
      }
    }

    const actor = (req as any).adminUser || 'admin';
    if (!isPostgresEnabled()) {
      const local = loadLocalLibrary();
      if (entityType === 'shelf') {
        local.shelves = local.shelves.filter((s) => s.id !== id);
        local.categories = local.categories.filter((c) => c.shelfId !== id);
        local.folders = local.folders.filter((f) => f.shelfId !== id);
        local.books = local.books.filter((b) => b.shelfId !== id);
      } else if (entityType === 'category') {
        local.categories = local.categories.filter((c) => c.id !== id);
        local.folders = local.folders.filter((f) => f.categoryId !== id);
        local.books = local.books.filter((b) => b.categoryId !== id);
      } else if (entityType === 'folder') {
        const treeIds = getAllDescendantFolderIds(id, local.folders);
        local.folders = local.folders.filter((f) => !treeIds.has(f.id));
        local.books = local.books.filter((b) => !b.folderId || !treeIds.has(b.folderId));
      } else {
        local.books = local.books.filter((b) => b.id !== id);
      }
      saveLocalLibrary(local);
      await recordLibraryAudit(actor, `permanent_delete_${entityType}`, entityType, id, id);
      return res.json({ success: true });
    }

    const table =
      entityType === 'shelf'
        ? 'library_shelves'
        : entityType === 'category'
        ? 'library_categories'
        : entityType === 'folder'
        ? 'library_folders'
        : 'library_books';
    await getPool().query(`DELETE FROM ${table} WHERE id = $1`, [id]);
    await recordLibraryAudit(actor, `permanent_delete_${entityType}`, entityType, id, id);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Permanent deletion failed.' });
  }
});

// SETTINGS & TEMPLATE RESTORE
digitalLibraryRouter.put('/admin/settings', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    const settings = await saveLibrarySettings(req.body || {}, actor);
    return res.json({ success: true, settings });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update settings.' });
  }
});

digitalLibraryRouter.post('/admin/seed-suggested-shelves', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    if (!isPostgresEnabled()) {
      const local = loadLocalLibrary();
      let added = 0;
      for (let i = 0; i < SUGGESTED_SHELVES.length; i++) {
        const s = SUGGESTED_SHELVES[i];
        if (!local.shelves.some((ex) => ex.id === s.id)) {
          local.shelves.push({
            id: s.id,
            name: s.name,
            slug: s.slug,
            description: s.description,
            coverImage: '',
            icon: s.icon,
            accentColor: s.accentColor,
            structureHint: s.structureHint,
            showEmptyFolders: false,
            displayOrder: i,
            visibility: 'published',
            accessLevel: 'free',
            originalLocation: 'UPSC Resource Library',
            createdBy: actor,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            deletedAt: null,
          });
          added++;
        }
      }
      saveLocalLibrary(local);
      return res.json({ success: true, added });
    }
    const p = getPool();
    let added = 0;
    for (let i = 0; i < SUGGESTED_SHELVES.length; i++) {
      const s = SUGGESTED_SHELVES[i];
      const r = await p.query(
        `INSERT INTO library_shelves (
           id, name, slug, description, icon, accent_color, structure_hint,
           show_empty_folders, display_order, visibility, access_level, original_location, created_by
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,FALSE,$8,'published','free','UPSC Resource Library',$9)
         ON CONFLICT (id) DO NOTHING`,
        [s.id, s.name, s.slug, s.description, s.icon, s.accentColor, s.structureHint, i, actor]
      );
      if ((r.rowCount || 0) > 0) added++;
    }
    return res.json({ success: true, added });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to restore suggested shelves.' });
  }
});
