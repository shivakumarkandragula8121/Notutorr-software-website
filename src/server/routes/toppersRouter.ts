import express, { Router, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import {
  ADMIN_SESSION_COOKIE,
  parseAdminCookies,
  requireAdminAuth,
  verifyAdminToken,
} from '../middleware/adminAuth';

export const toppersRouter = Router();

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds') ? path.join(os.tmpdir(), 'notutorr-data') : path.resolve(process.cwd(), 'data'));

const TOPPERS_LOCAL_FILE = path.join(DATA_DIR, 'toppers_local.json');
const PHOTOS_DIR = path.join(DATA_DIR, 'upsc-toppers-photos');
const PDFS_DIR = path.join(DATA_DIR, 'upsc-result-pdfs');
const LEGACY_UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'uploads', 'toppers');

const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB

const VALID_RESULT_STATUSES = [
  'Prelims Result Declared',
  'Mains Result Declared',
  'Final Result Declared',
  'Awaiting Results',
] as const;

const VALID_DOC_TYPES = ['prelims_result', 'mains_result', 'selected_candidates'] as const;
type DocumentType = (typeof VALID_DOC_TYPES)[number];

const DEFAULT_DOC_TITLES: Record<DocumentType, (year: number | string) => string> = {
  prelims_result: (y) => `Prelims Result ${y}`,
  mains_result: (y) => `Mains Result ${y}`,
  selected_candidates: (y) => `Selected Candidates List ${y}`,
};

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(PHOTOS_DIR)) fs.mkdirSync(PHOTOS_DIR, { recursive: true });
  if (!fs.existsSync(PDFS_DIR)) fs.mkdirSync(PDFS_DIR, { recursive: true });
}

function round2(n: any): number {
  const v = Number(n);
  return Number.isFinite(v) ? Math.round(v * 100) / 100 : 0;
}

function sanitizeFileName(raw: string, fallbackExt: string): string {
  const base = path.basename(String(raw || `file${fallbackExt}`)).replace(/[^a-zA-Z0-9._-]/g, '-');
  return base.replace(/^-+/, '') || `file${fallbackExt}`;
}

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function isPdfBuffer(buf: Buffer): boolean {
  if (!buf || buf.length < 5) return false;
  const head = buf.subarray(0, Math.min(buf.length, 1024)).toString('ascii');
  return head.includes('%PDF-');
}

function detectImageMime(buf: Buffer): string | null {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  if (buf.subarray(0, 4).toString('ascii') === 'GIF8') return 'image/gif';
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

function isAdminSession(req: Request): boolean {
  const authHeader = req.headers.authorization;
  const headerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const queryToken = typeof req.query.adminToken === 'string' ? req.query.adminToken.trim() : '';
  const cookies = parseAdminCookies(req.headers.cookie);
  const token = headerToken || queryToken || cookies[ADMIN_SESSION_COOKIE] || '';
  return Boolean(token && verifyAdminToken(token));
}

function parseBase64Payload(raw: string): Buffer {
  const clean = String(raw || '').replace(/^data:[^;]+;base64,/, '');
  return Buffer.from(clean, 'base64');
}

function extractPhotoKeyFromUrl(url: string): { provider: 'supabase' | 'local'; key: string } | null {
  if (!url) return null;
  const supaMatch = url.match(/\/storage\/v1\/object\/(?:public|authenticated)\/upsc-toppers\/(.+?)(?:\?|$)/);
  if (supaMatch?.[1]) {
    return { provider: 'supabase', key: decodeURIComponent(supaMatch[1]) };
  }
  const apiMatch = url.match(/\/api\/toppers\/photos\/([^?]+)/);
  if (apiMatch?.[1]) {
    return { provider: 'local', key: decodeURIComponent(apiMatch[1]) };
  }
  const legacyMatch = url.match(/\/uploads\/toppers\/([^?]+)/);
  if (legacyMatch?.[1]) {
    return { provider: 'local', key: decodeURIComponent(legacyMatch[1]) };
  }
  return null;
}

async function storeToppersAsset(options: {
  kind: 'photo' | 'pdf';
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  subFolder?: string;
  docIdForUrl?: string;
}): Promise<{
  storageProvider: 'supabase' | 'local';
  storageKey: string;
  url: string;
  fileSizeBytes: number;
  fileSize: string;
}> {
  ensureDirs();
  const ext = options.kind === 'pdf' ? '.pdf' : path.extname(options.originalName || '') || '.jpg';
  const cleanName = sanitizeFileName(options.originalName, ext);
  const uniquePrefix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const safeSub = options.subFolder
    ? options.subFolder.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24)
    : '';
  const storageKey = safeSub ? `${safeSub}/${uniquePrefix}-${cleanName}` : `${uniquePrefix}-${cleanName}`;

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = options.kind === 'photo' ? 'upsc-toppers' : 'upsc-result-pdfs';

  if (supabaseUrl && serviceKey) {
    try {
      const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${storageKey}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': options.mimeType,
          'x-upsert': 'true',
        },
        body: new Uint8Array(options.buffer),
      });
      if (uploadRes.ok) {
        const publicOrStreamUrl =
          options.kind === 'photo'
            ? `${supabaseUrl}/storage/v1/object/public/${bucket}/${storageKey}`
            : `/api/toppers/documents/${encodeURIComponent(options.docIdForUrl || '')}/stream`;
        return {
          storageProvider: 'supabase',
          storageKey,
          url: publicOrStreamUrl,
          fileSizeBytes: options.buffer.length,
          fileSize: formatFileSize(options.buffer.length),
        };
      }
      const errText = await uploadRes.text();
      console.warn(`[Toppers] Supabase Storage upload warning (${bucket}):`, uploadRes.status, errText);
    } catch (err) {
      console.warn('[Toppers] Supabase Storage unreachable, falling back to disk:', err);
    }
  }

  // Local persistent disk fallback
  const rootDir = options.kind === 'photo' ? PHOTOS_DIR : PDFS_DIR;
  const targetDir = safeSub ? path.join(rootDir, safeSub) : rootDir;
  if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
  const localPath = path.join(targetDir, `${uniquePrefix}-${cleanName}`);
  fs.writeFileSync(localPath, options.buffer);

  return {
    storageProvider: 'local',
    storageKey,
    url:
      options.kind === 'photo'
        ? `/api/toppers/photos/${encodeURIComponent(storageKey)}`
        : `/api/toppers/documents/${encodeURIComponent(options.docIdForUrl || '')}/stream`,
    fileSizeBytes: options.buffer.length,
    fileSize: formatFileSize(options.buffer.length),
  };
}

async function fetchStoredAssetBuffer(
  kind: 'photo' | 'pdf',
  storageProvider: string,
  storageKey: string,
): Promise<Buffer | null> {
  if (!storageKey) return null;
  if (storageProvider === 'supabase') {
    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const bucket = kind === 'photo' ? 'upsc-toppers' : 'upsc-result-pdfs';
    if (supabaseUrl && serviceKey) {
      try {
        const resp = await fetch(`${supabaseUrl}/storage/v1/object/authenticated/${bucket}/${storageKey}`, {
          headers: { Authorization: `Bearer ${serviceKey}` },
        });
        if (resp.ok) {
          return Buffer.from(await resp.arrayBuffer());
        }
      } catch (err) {
        console.warn('[Toppers] Supabase Storage fetch failed:', err);
      }
    }
    return null;
  }

  ensureDirs();
  const rootDir = kind === 'photo' ? PHOTOS_DIR : PDFS_DIR;
  const normalized = path.normalize(storageKey).replace(/^(\.\.[/\\])+/, '');
  const candidate = path.resolve(rootDir, normalized);
  if (candidate.startsWith(path.resolve(rootDir)) && fs.existsSync(candidate)) {
    return fs.readFileSync(candidate);
  }
  if (kind === 'photo') {
    const legacy = path.resolve(LEGACY_UPLOADS_DIR, path.basename(normalized));
    if (legacy.startsWith(path.resolve(LEGACY_UPLOADS_DIR)) && fs.existsSync(legacy)) {
      return fs.readFileSync(legacy);
    }
  }
  return null;
}

async function deleteStoredAsset(
  kind: 'photo' | 'pdf',
  storageProvider: string,
  storageKey: string,
): Promise<void> {
  if (!storageKey) return;
  if (storageProvider === 'supabase') {
    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const bucket = kind === 'photo' ? 'upsc-toppers' : 'upsc-result-pdfs';
    if (supabaseUrl && serviceKey) {
      try {
        await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${storageKey}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${serviceKey}` },
        });
      } catch (err) {
        console.warn('[Toppers] Supabase Storage delete failed:', err);
      }
    }
    return;
  }

  const rootDir = kind === 'photo' ? PHOTOS_DIR : PDFS_DIR;
  const normalized = path.normalize(storageKey).replace(/^(\.\.[/\\])+/, '');
  const candidate = path.resolve(rootDir, normalized);
  if (candidate.startsWith(path.resolve(rootDir)) && fs.existsSync(candidate)) {
    try {
      fs.unlinkSync(candidate);
    } catch {
      // ignore
    }
  }
  if (kind === 'photo') {
    const legacy = path.resolve(LEGACY_UPLOADS_DIR, path.basename(normalized));
    if (legacy.startsWith(path.resolve(LEGACY_UPLOADS_DIR)) && fs.existsSync(legacy)) {
      try {
        fs.unlinkSync(legacy);
      } catch {
        // ignore
      }
    }
  }
}

interface ToppersLocalState {
  years: any[];
  candidates: any[];
  documents: any[];
}

function readLocalToppers(): ToppersLocalState {
  try {
    if (fs.existsSync(TOPPERS_LOCAL_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(TOPPERS_LOCAL_FILE, 'utf-8'));
      return {
        years: Array.isArray(parsed?.years) ? parsed.years : [],
        candidates: Array.isArray(parsed?.candidates) ? parsed.candidates : [],
        documents: Array.isArray(parsed?.documents) ? parsed.documents : [],
      };
    }
  } catch {
    // ignore corrupt fallback
  }
  return { years: [], candidates: [], documents: [] };
}

function writeLocalToppers(state: ToppersLocalState): void {
  ensureDirs();
  const tmp = `${TOPPERS_LOCAL_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmp, TOPPERS_LOCAL_FILE);
}

function normalizeYear(y: any) {
  const yearNum = Number(y.year);
  return {
    id: y.id,
    year: yearNum,
    title: y.title || `UPSC CSE ${yearNum} Toppers & Final Merit Archive`,
    resultStatus: VALID_RESULT_STATUSES.includes(y.result_status ?? y.resultStatus)
      ? y.result_status ?? y.resultStatus
      : 'Final Result Declared',
    isDefault: Boolean(y.is_default ?? y.isDefault ?? false),
    isPublished: (y.is_published ?? y.isPublished) !== false,
    rankersPdfUrl: y.rankers_pdf_url ?? y.rankersPdfUrl ?? '',
    rankersPdfTitle: y.rankers_pdf_title ?? y.rankersPdfTitle ?? '',
    createdAt: y.created_at ?? y.createdAt ?? new Date().toISOString(),
    updatedAt: y.updated_at ?? y.updatedAt ?? new Date().toISOString(),
  };
}

function normalizeCandidate(row: any) {
  const m = row.marks || row;
  const writtenFromMarks = round2(m.mains_written_total ?? m.mainsWrittenTotal ?? 0);
  const interviewFromMarks = round2(m.interview_marks ?? m.interviewMarks ?? 0);
  const finalFromMarks = round2(m.final_total ?? m.finalTotal ?? 0);

  const writtenMarks = round2(row.written_marks ?? row.writtenMarks ?? writtenFromMarks);
  const interviewMarks = round2(row.interview_marks ?? row.interviewMarks ?? interviewFromMarks);
  const computedTotal = round2(writtenMarks + interviewMarks);
  const rawTotal = round2(row.total_marks ?? row.totalMarks ?? finalFromMarks);
  const totalMarks = rawTotal > 0 ? rawTotal : computedTotal;
  const maximumMarks = round2(row.maximum_marks ?? row.maximumMarks ?? 2025) || 2025;
  const isPublished =
    typeof (row.is_published ?? row.isPublished) === 'boolean'
      ? Boolean(row.is_published ?? row.isPublished)
      : (row.status || 'published') === 'published';

  return {
    id: row.id,
    yearId: row.year_id ?? row.yearId,
    airRank: Number(row.air_rank ?? row.airRank ?? 1),
    name: String(row.name || '').trim(),
    photoUrl: row.photo_url ?? row.photoUrl ?? '',
    photoStorageKey: row.photo_storage_key ?? row.photoStorageKey ?? '',
    photoStorageProvider: row.photo_storage_provider ?? row.photoStorageProvider ?? 'local',
    optionalSubject: row.optional_subject ?? row.optionalSubject ?? 'PSIR',
    category: row.category ?? 'General',
    serviceAllotted: row.service_allotted ?? row.serviceAllotted ?? 'IAS',
    attemptNumber: Number(row.attempt_number ?? row.attemptNumber ?? 1),
    homeState: row.home_state ?? row.homeState ?? '',
    writtenMarks,
    interviewMarks,
    totalMarks,
    maximumMarks,
    additionalInformation: row.additional_information ?? row.additionalInformation ?? '',
    isPublished,
    status: isPublished ? 'published' : 'draft',
    verificationSource:
      row.verification_source ?? row.verificationSource ?? 'UPSC Final Result & Marksheet Gazette',
    verificationUrl: row.verification_url ?? row.verificationUrl ?? 'https://upsc.gov.in',
    createdAt: row.created_at ?? row.createdAt ?? new Date().toISOString(),
    updatedAt: row.updated_at ?? row.updatedAt ?? new Date().toISOString(),
    marks: {
      prelimsGs1: round2(m.prelims_gs1 ?? m.prelimsGs1 ?? 0),
      prelimsCsat: round2(m.prelims_csat ?? m.prelimsCsat ?? 0),
      qualifyingIndianLang: round2(m.qualifying_indian_lang ?? m.qualifyingIndianLang ?? 0),
      qualifyingEnglish: round2(m.qualifying_english ?? m.qualifyingEnglish ?? 0),
      essay: round2(m.essay ?? 0),
      gs1: round2(m.gs1 ?? 0),
      gs2: round2(m.gs2 ?? 0),
      gs3: round2(m.gs3 ?? 0),
      gs4: round2(m.gs4 ?? 0),
      optionalPaper1: round2(m.optional_paper1 ?? m.optionalPaper1 ?? 0),
      optionalPaper2: round2(m.optional_paper2 ?? m.optionalPaper2 ?? 0),
      mainsWrittenTotal: writtenMarks || writtenFromMarks,
      interviewMarks: interviewMarks || interviewFromMarks,
      finalTotal: totalMarks || finalFromMarks,
    },
  };
}

function normalizeDocument(doc: any) {
  return {
    id: doc.id,
    examYearId: doc.exam_year_id ?? doc.examYearId,
    documentType: (doc.document_type ?? doc.documentType) as DocumentType,
    documentTitle: doc.document_title ?? doc.documentTitle ?? '',
    originalFilename: doc.original_filename ?? doc.originalFilename ?? '',
    fileUrl: `/api/toppers/documents/${encodeURIComponent(doc.id)}/stream`,
    downloadUrl: `/api/toppers/documents/${encodeURIComponent(doc.id)}/download`,
    storageKey: doc.storage_key ?? doc.storageKey ?? '',
    storageProvider: doc.storage_provider ?? doc.storageProvider ?? 'local',
    fileSizeBytes: Number(doc.file_size_bytes ?? doc.fileSizeBytes ?? 0),
    fileSize: doc.file_size ?? doc.fileSize ?? formatFileSize(Number(doc.file_size_bytes ?? doc.fileSizeBytes ?? 0)),
    uploadDate: doc.upload_date ?? doc.uploadDate ?? new Date().toISOString(),
    isPublished: (doc.is_published ?? doc.isPublished) !== false,
    createdAt: doc.created_at ?? doc.createdAt ?? new Date().toISOString(),
    updatedAt: doc.updated_at ?? doc.updatedAt ?? new Date().toISOString(),
  };
}

function pickDefaultYearId(
  years: ReturnType<typeof normalizeYear>[],
  candidates: ReturnType<typeof normalizeCandidate>[],
  documents: ReturnType<typeof normalizeDocument>[],
): string {
  if (years.length === 0) return '';
  const explicitDefault = years.find((y) => y.isDefault);
  const yearHasData = (yId: string) =>
    candidates.some((c) => c.yearId === yId) || documents.some((d) => d.examYearId === yId);
  if (explicitDefault && yearHasData(explicitDefault.id)) {
    return explicitDefault.id;
  }
  const latestWithData = years.find((y) => yearHasData(y.id));
  if (latestWithData) return latestWithData.id;
  return explicitDefault?.id || years[0].id;
}

async function loadAllNormalizedData(): Promise<{
  years: ReturnType<typeof normalizeYear>[];
  candidates: ReturnType<typeof normalizeCandidate>[];
  documents: ReturnType<typeof normalizeDocument>[];
}> {
  if (isPostgresEnabled()) {
    const pool = getPool();
    const [yearsRes, candsRes, docsRes] = await Promise.all([
      pool.query('SELECT * FROM topper_exam_years ORDER BY year DESC'),
      pool.query(`
        SELECT tc.*, tm.prelims_gs1, tm.prelims_csat, tm.qualifying_indian_lang, tm.qualifying_english,
               tm.essay, tm.gs1, tm.gs2, tm.gs3, tm.gs4, tm.optional_paper1, tm.optional_paper2,
               tm.mains_written_total, tm.interview_marks AS tm_interview_marks, tm.final_total
        FROM topper_candidates tc
        LEFT JOIN topper_marks tm ON tm.candidate_id = tc.id
        ORDER BY tc.air_rank ASC, tc.created_at ASC
      `),
      pool.query('SELECT * FROM upsc_result_documents ORDER BY upload_date DESC'),
    ]);
    return {
      years: yearsRes.rows.map(normalizeYear),
      candidates: candsRes.rows.map((r) =>
        normalizeCandidate({
          ...r,
          interview_marks: r.interview_marks ?? r.tm_interview_marks,
        }),
      ),
      documents: docsRes.rows.map(normalizeDocument),
    };
  }

  const local = readLocalToppers();
  return {
    years: local.years.map(normalizeYear).sort((a, b) => b.year - a.year),
    candidates: local.candidates.map(normalizeCandidate).sort((a, b) => a.airRank - b.airRank),
    documents: local.documents.map(normalizeDocument),
  };
}

// ---------- Public / Media Streaming Endpoints ----------

toppersRouter.get('/photos/:fileName(*)', async (req: Request, res: Response) => {
  try {
    const relKey = decodeURIComponent(String(req.params.fileName || '')).replace(/^(\.\.[/\\])+/, '');
    if (!relKey || relKey.includes('..')) {
      return res.status(400).json({ error: 'Invalid photo key' });
    }
    const provider = req.query.provider === 'supabase' ? 'supabase' : 'local';
    const buf = await fetchStoredAssetBuffer('photo', provider, relKey);
    if (!buf) {
      return res.status(404).json({ error: 'Photo not found' });
    }
    const mime = detectImageMime(buf) || 'image/jpeg';
    res.setHeader('Content-Type', mime);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(buf);
  } catch (err) {
    console.error('[Toppers] Photo stream failed:', err);
    return res.status(500).json({ error: 'Failed to load photo' });
  }
});

async function handleDocumentServe(req: Request, res: Response, asDownload: boolean) {
  try {
    const { docId } = req.params;
    const data = await loadAllNormalizedData();
    const doc = data.documents.find((d) => d.id === docId);
    if (!doc) {
      return res.status(404).json({ error: 'Document Not Available' });
    }
    const parentYear = data.years.find((y) => y.id === doc.examYearId);
    const admin = isAdminSession(req);
    if (!admin && (!doc.isPublished || !parentYear?.isPublished)) {
      return res.status(404).json({ error: 'Document Not Available' });
    }

    const buf = await fetchStoredAssetBuffer('pdf', doc.storageProvider, doc.storageKey);
    if (!buf) {
      return res.status(404).json({ error: 'Document file missing on storage' });
    }

    const downloadName = sanitizeFileName(doc.originalFilename || `${doc.documentTitle || doc.documentType}.pdf`, '.pdf');
    const disposition = asDownload ? 'attachment' : 'inline';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${disposition}; filename="${downloadName}"; filename*=UTF-8''${encodeURIComponent(downloadName)}`,
    );
    res.setHeader('Content-Length', String(buf.length));
    res.setHeader('Cache-Control', 'private, max-age=300');
    return res.send(buf);
  } catch (err) {
    console.error('[Toppers] Document serve failed:', err);
    return res.status(500).json({ error: 'Failed to serve document' });
  }
}

toppersRouter.get('/documents/:docId/stream', (req: Request, res: Response) => handleDocumentServe(req, res, false));
toppersRouter.get('/documents/:docId/download', (req: Request, res: Response) => handleDocumentServe(req, res, true));

// ---------- Student Public Endpoints ----------

toppersRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const { years, candidates, documents } = await loadAllNormalizedData();
    const publishedYears = years.filter((y) => y.isPublished);
    const publishedYearIds = new Set(publishedYears.map((y) => y.id));
    const publishedCandidates = candidates.filter((c) => publishedYearIds.has(c.yearId) && c.isPublished);
    const publishedDocs = documents.filter((d) => publishedYearIds.has(d.examYearId) && d.isPublished);

    const defaultYearId = pickDefaultYearId(publishedYears, publishedCandidates, publishedDocs);

    return res.json({
      years: publishedYears,
      defaultYearId,
      candidates: publishedCandidates,
      documents: publishedDocs,
    });
  } catch (err: any) {
    console.error('[Toppers] GET / failed:', err);
    return res.status(500).json({ error: 'Failed to load UPSC Toppers archive' });
  }
});

toppersRouter.get('/search', async (req: Request, res: Response) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    const { years, candidates, documents } = await loadAllNormalizedData();
    const publishedYears = years.filter((y) => y.isPublished);
    const publishedYearMap = new Map(publishedYears.map((y) => [y.id, y]));
    const publishedCandidates = candidates.filter((c) => publishedYearMap.has(c.yearId) && c.isPublished);
    const publishedDocs = documents.filter((d) => publishedYearMap.has(d.examYearId) && d.isPublished);

    if (!q) {
      return res.json({ query: '', matches: [], matchingYearIds: [] });
    }

    const numericRankQuery = q.replace(/^air\s*/i, '').trim();
    const candidateMatches = publishedCandidates
      .filter((c) => {
        const y = publishedYearMap.get(c.yearId);
        const yearStr = y ? String(y.year) : '';
        return (
          c.name.toLowerCase().includes(q) ||
          c.homeState.toLowerCase().includes(q) ||
          c.optionalSubject.toLowerCase().includes(q) ||
          c.serviceAllotted.toLowerCase().includes(q) ||
          yearStr.includes(q) ||
          `air ${c.airRank}`.includes(q) ||
          (numericRankQuery && /^\d+$/.test(numericRankQuery) && String(c.airRank) === numericRankQuery)
        );
      })
      .map((c) => {
        const y = publishedYearMap.get(c.yearId)!;
        return {
          type: 'candidate' as const,
          yearId: y.id,
          year: y.year,
          candidate: c,
        };
      });

    const yearMatches = publishedYears
      .filter((y) => String(y.year).includes(q) || y.resultStatus.toLowerCase().includes(q))
      .map((y) => y.id);

    const docMatches = publishedDocs
      .filter((d) => d.documentTitle.toLowerCase().includes(q) || d.originalFilename.toLowerCase().includes(q))
      .map((d) => d.examYearId);

    const matchingYearIds = Array.from(
      new Set([...candidateMatches.map((m) => m.yearId), ...yearMatches, ...docMatches]),
    );

    return res.json({
      query: q,
      matches: candidateMatches,
      matchingYearIds,
    });
  } catch (err) {
    console.error('[Toppers] GET /search failed:', err);
    return res.status(500).json({ error: 'Search failed' });
  }
});

// ---------- Admin Endpoints ----------

toppersRouter.get('/admin', requireAdminAuth, async (_req: Request, res: Response) => {
  try {
    const { years, candidates, documents } = await loadAllNormalizedData();
    const publishedYearsCount = years.filter((y) => y.isPublished).length;
    const draftYearsCount = years.length - publishedYearsCount;
    const missingDocumentsCount = years.reduce((acc, y) => {
      const present = documents.filter((d) => d.examYearId === y.id).length;
      return acc + Math.max(0, 3 - present);
    }, 0);

    return res.json({
      years,
      candidates,
      documents,
      stats: {
        totalYears: years.length,
        totalToppers: candidates.length,
        totalDocuments: documents.length,
        publishedYears: publishedYearsCount,
        draftYears: draftYearsCount,
        missingDocuments: missingDocumentsCount,
      },
    });
  } catch (err) {
    console.error('[Toppers] GET /admin failed:', err);
    return res.status(500).json({ error: 'Failed to load admin toppers data' });
  }
});

// Seed empty 2015-2026 skeleton years safely without overwriting any existing year
toppersRouter.post('/admin/seed-years', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const startYear = Math.max(2000, Math.min(2050, Number(req.body?.startYear || 2015)));
    const endYear = Math.max(startYear, Math.min(2050, Number(req.body?.endYear || 2026)));
    const defaultPublished = Boolean(req.body?.isPublished ?? true);
    const created: number[] = [];

    if (isPostgresEnabled()) {
      const pool = getPool();
      const existing = await pool.query('SELECT year FROM topper_exam_years');
      const existingSet = new Set(existing.rows.map((r) => Number(r.year)));
      for (let yr = startYear; yr <= endYear; yr++) {
        if (existingSet.has(yr)) continue;
        const id = `yr-${yr}`;
        const resultStatus = yr >= 2026 ? 'Awaiting Results' : 'Final Result Declared';
        await pool.query(
          `INSERT INTO topper_exam_years (id, year, title, result_status, is_default, is_published)
           VALUES ($1, $2, $3, $4, FALSE, $5)
           ON CONFLICT (year) DO NOTHING`,
          [id, yr, `UPSC CSE ${yr} Toppers & Final Merit Archive`, resultStatus, defaultPublished],
        );
        created.push(yr);
      }
      return res.json({ success: true, created });
    }

    const local = readLocalToppers();
    const existingSet = new Set(local.years.map((y) => Number(y.year)));
    for (let yr = startYear; yr <= endYear; yr++) {
      if (existingSet.has(yr)) continue;
      local.years.push({
        id: `yr-${yr}`,
        year: yr,
        title: `UPSC CSE ${yr} Toppers & Final Merit Archive`,
        resultStatus: yr >= 2026 ? 'Awaiting Results' : 'Final Result Declared',
        isDefault: false,
        isPublished: defaultPublished,
        rankersPdfUrl: '',
        rankersPdfTitle: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      created.push(yr);
    }
    writeLocalToppers(local);
    return res.json({ success: true, created });
  } catch (err) {
    console.error('[Toppers] POST /admin/seed-years failed:', err);
    return res.status(500).json({ error: 'Failed to seed exam years' });
  }
});

// Upload Photo or Legacy Asset (validated)
toppersRouter.post('/upload', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { fileName, base64Data, kind = 'photo', replaceStorageKey, replaceStorageProvider } = req.body || {};
    if (!base64Data || typeof base64Data !== 'string') {
      return res.status(400).json({ error: 'base64Data is required' });
    }
    const buffer = parseBase64Payload(base64Data);
    if (!buffer.length) {
      return res.status(400).json({ error: 'Empty file buffer' });
    }

    if (kind === 'pdf') {
      if (buffer.length > MAX_PDF_BYTES) {
        return res.status(413).json({ error: 'PDF exceeds 50 MB limit' });
      }
      if (!isPdfBuffer(buffer)) {
        return res.status(400).json({ error: 'Invalid PDF file (missing %PDF- signature)' });
      }
      const saved = await storeToppersAsset({
        kind: 'pdf',
        buffer,
        originalName: fileName || 'document.pdf',
        mimeType: 'application/pdf',
      });
      return res.json(saved);
    }

    if (buffer.length > MAX_PHOTO_BYTES) {
      return res.status(413).json({ error: 'Photo exceeds 10 MB limit' });
    }
    const detectedMime = detectImageMime(buffer);
    if (!detectedMime) {
      return res.status(400).json({ error: 'Unsupported image format. Please upload JPG, PNG, WEBP or GIF.' });
    }

    const saved = await storeToppersAsset({
      kind: 'photo',
      buffer,
      originalName: fileName || 'topper-photo.jpg',
      mimeType: detectedMime,
    });

    if (replaceStorageKey) {
      await deleteStoredAsset('photo', String(replaceStorageProvider || 'local'), String(replaceStorageKey));
    }

    return res.json({
      url: saved.url,
      storageKey: saved.storageKey,
      storageProvider: saved.storageProvider,
      fileSizeBytes: saved.fileSizeBytes,
      fileSize: saved.fileSize,
    });
  } catch (err) {
    console.error('[Toppers] POST /upload failed:', err);
    return res.status(500).json({ error: 'Failed to process upload' });
  }
});

// Create Exam Year
toppersRouter.post('/years', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const yearNum = Number(req.body?.year);
    if (!Number.isInteger(yearNum) || yearNum < 2000 || yearNum > 2100) {
      return res.status(400).json({ error: 'Valid examination year (2000-2100) is required' });
    }
    const title = String(req.body?.title || `UPSC CSE ${yearNum} Toppers & Final Merit Archive`);
    const resultStatus = VALID_RESULT_STATUSES.includes(req.body?.resultStatus)
      ? req.body.resultStatus
      : 'Final Result Declared';
    const isDefault = Boolean(req.body?.isDefault ?? false);
    const isPublished = (req.body?.isPublished ?? true) !== false;
    const rankersPdfUrl = String(req.body?.rankersPdfUrl || '');
    const rankersPdfTitle = String(req.body?.rankersPdfTitle || '');
    const id = `yr-${yearNum}`;

    if (isPostgresEnabled()) {
      const pool = getPool();
      const dup = await pool.query('SELECT id FROM topper_exam_years WHERE year = $1', [yearNum]);
      if (dup.rows.length > 0) {
        return res.status(409).json({ error: `Examination year ${yearNum} already exists` });
      }
      if (isDefault) {
        await pool.query('UPDATE topper_exam_years SET is_default = FALSE');
      }
      const inserted = await pool.query(
        `INSERT INTO topper_exam_years (id, year, title, result_status, is_default, is_published, rankers_pdf_url, rankers_pdf_title)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [id, yearNum, title, resultStatus, isDefault, isPublished, rankersPdfUrl, rankersPdfTitle],
      );
      return res.status(201).json({ success: true, id, yearRecord: normalizeYear(inserted.rows[0]) });
    }

    const local = readLocalToppers();
    if (local.years.some((y) => Number(y.year) === yearNum)) {
      return res.status(409).json({ error: `Examination year ${yearNum} already exists` });
    }
    if (isDefault) {
      local.years = local.years.map((y) => ({ ...y, isDefault: false }));
    }
    const record = {
      id,
      year: yearNum,
      title,
      resultStatus,
      isDefault,
      isPublished,
      rankersPdfUrl,
      rankersPdfTitle,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    local.years.push(record);
    writeLocalToppers(local);
    return res.status(201).json({ success: true, id, yearRecord: normalizeYear(record) });
  } catch (err: any) {
    console.error('[Toppers] POST /years failed:', err);
    return res.status(500).json({ error: 'Failed to create exam year' });
  }
});

// Update Exam Year
toppersRouter.put('/years/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, resultStatus, isDefault, isPublished, rankersPdfUrl, rankersPdfTitle } = req.body || {};

    if (isPostgresEnabled()) {
      const pool = getPool();
      const existingRes = await pool.query('SELECT * FROM topper_exam_years WHERE id = $1', [id]);
      if (existingRes.rows.length === 0) {
        return res.status(404).json({ error: 'Exam year not found' });
      }
      const cur = existingRes.rows[0];
      const nextStatus = VALID_RESULT_STATUSES.includes(resultStatus) ? resultStatus : cur.result_status;
      const nextDefault = typeof isDefault === 'boolean' ? isDefault : Boolean(cur.is_default);
      if (nextDefault) {
        await pool.query('UPDATE topper_exam_years SET is_default = FALSE WHERE id <> $1', [id]);
      }
      const updated = await pool.query(
        `UPDATE topper_exam_years
         SET title = $1, result_status = $2, is_default = $3, is_published = $4,
             rankers_pdf_url = $5, rankers_pdf_title = $6, updated_at = NOW()
         WHERE id = $7
         RETURNING *`,
        [
          title ?? cur.title,
          nextStatus,
          nextDefault,
          typeof isPublished === 'boolean' ? isPublished : cur.is_published,
          rankersPdfUrl ?? cur.rankers_pdf_url,
          rankersPdfTitle ?? cur.rankers_pdf_title,
          id,
        ],
      );
      return res.json({ success: true, yearRecord: normalizeYear(updated.rows[0]) });
    }

    const local = readLocalToppers();
    const idx = local.years.findIndex((y) => y.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Exam year not found' });
    const nextDefault = typeof isDefault === 'boolean' ? isDefault : Boolean(local.years[idx].isDefault);
    if (nextDefault) {
      local.years = local.years.map((y) => ({ ...y, isDefault: false }));
    }
    local.years[idx] = {
      ...local.years[idx],
      title: title ?? local.years[idx].title,
      resultStatus: VALID_RESULT_STATUSES.includes(resultStatus)
        ? resultStatus
        : local.years[idx].resultStatus || 'Final Result Declared',
      isDefault: nextDefault,
      isPublished: typeof isPublished === 'boolean' ? isPublished : local.years[idx].isPublished,
      rankersPdfUrl: rankersPdfUrl ?? local.years[idx].rankersPdfUrl ?? '',
      rankersPdfTitle: rankersPdfTitle ?? local.years[idx].rankersPdfTitle ?? '',
      updatedAt: new Date().toISOString(),
    };
    writeLocalToppers(local);
    return res.json({ success: true, yearRecord: normalizeYear(local.years[idx]) });
  } catch (err) {
    console.error('[Toppers] PUT /years/:id failed:', err);
    return res.status(500).json({ error: 'Failed to update exam year' });
  }
});

// Delete Exam Year (with full photo + PDF storage cleanup)
toppersRouter.delete('/years/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await loadAllNormalizedData();
    const yearCands = data.candidates.filter((c) => c.yearId === id);
    const yearDocs = data.documents.filter((d) => d.examYearId === id);

    for (const c of yearCands) {
      const ref = c.photoStorageKey
        ? { provider: c.photoStorageProvider, key: c.photoStorageKey }
        : extractPhotoKeyFromUrl(c.photoUrl);
      if (ref) await deleteStoredAsset('photo', ref.provider, ref.key);
    }
    for (const d of yearDocs) {
      if (d.storageKey) await deleteStoredAsset('pdf', d.storageProvider, d.storageKey);
    }

    if (isPostgresEnabled()) {
      await getPool().query('DELETE FROM topper_exam_years WHERE id = $1', [id]);
      return res.json({ success: true });
    }
    const local = readLocalToppers();
    local.years = local.years.filter((y) => y.id !== id);
    local.candidates = local.candidates.filter((c) => c.yearId !== id && c.year_id !== id);
    local.documents = local.documents.filter((d) => d.examYearId !== id && d.exam_year_id !== id);
    writeLocalToppers(local);
    return res.json({ success: true });
  } catch (err) {
    console.error('[Toppers] DELETE /years/:id failed:', err);
    return res.status(500).json({ error: 'Failed to delete exam year' });
  }
});

// ---------- Candidate CRUD ----------

function resolveCandidateMarksPayload(body: any) {
  const m = body.marks || {};
  const writtenInput =
    body.writtenMarks !== undefined
      ? round2(body.writtenMarks)
      : round2(
          m.mainsWrittenTotal !== undefined
            ? m.mainsWrittenTotal
            : round2(m.essay) +
                round2(m.gs1) +
                round2(m.gs2) +
                round2(m.gs3) +
                round2(m.gs4) +
                round2(m.optionalPaper1) +
                round2(m.optionalPaper2),
        );
  const interviewInput =
    body.interviewMarks !== undefined ? round2(body.interviewMarks) : round2(m.interviewMarks);
  const totalInput =
    body.totalMarks !== undefined && Number(body.totalMarks) > 0
      ? round2(body.totalMarks)
      : round2(writtenInput + interviewInput);
  const maxInput =
    body.maximumMarks !== undefined && Number(body.maximumMarks) > 0 ? round2(body.maximumMarks) : 2025;

  return {
    writtenMarks: writtenInput,
    interviewMarks: interviewInput,
    totalMarks: totalInput,
    maximumMarks: maxInput,
    marks: {
      prelimsGs1: round2(m.prelimsGs1),
      prelimsCsat: round2(m.prelimsCsat),
      qualifyingIndianLang: round2(m.qualifyingIndianLang),
      qualifyingEnglish: round2(m.qualifyingEnglish),
      essay: round2(m.essay),
      gs1: round2(m.gs1),
      gs2: round2(m.gs2),
      gs3: round2(m.gs3),
      gs4: round2(m.gs4),
      optionalPaper1: round2(m.optionalPaper1),
      optionalPaper2: round2(m.optionalPaper2),
      mainsWrittenTotal: writtenInput,
      interviewMarks: interviewInput,
      finalTotal: totalInput,
    },
  };
}

toppersRouter.post('/candidates', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.yearId || !b.name) {
      return res.status(400).json({ error: 'yearId and candidate name are required' });
    }
    const id = `cand-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const isPublished =
      typeof b.isPublished === 'boolean' ? b.isPublished : (b.status || 'published') === 'published';
    const resolved = resolveCandidateMarksPayload(b);

    if (isPostgresEnabled()) {
      const pool = getPool();
      await pool.query('BEGIN');
      try {
        await pool.query(
          `INSERT INTO topper_candidates (
            id, year_id, air_rank, name, photo_url, photo_storage_key, photo_storage_provider,
            optional_subject, category, service_allotted, attempt_number, home_state,
            written_marks, interview_marks, total_marks, maximum_marks, additional_information,
            is_published, status, verification_source, verification_url
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
          [
            id,
            b.yearId,
            Number(b.airRank) || 1,
            String(b.name).trim(),
            b.photoUrl || '',
            b.photoStorageKey || '',
            b.photoStorageProvider || 'local',
            b.optionalSubject || 'General Studies',
            b.category || 'General',
            b.serviceAllotted || 'IAS',
            Number(b.attemptNumber) || 1,
            b.homeState || '',
            resolved.writtenMarks,
            resolved.interviewMarks,
            resolved.totalMarks,
            resolved.maximumMarks,
            b.additionalInformation || '',
            isPublished,
            isPublished ? 'published' : 'draft',
            b.verificationSource || 'UPSC Official Merit Gazette',
            b.verificationUrl || 'https://upsc.gov.in',
          ],
        );
        await pool.query(
          `INSERT INTO topper_marks (
            candidate_id, prelims_gs1, prelims_csat, qualifying_indian_lang, qualifying_english,
            essay, gs1, gs2, gs3, gs4, optional_paper1, optional_paper2,
            mains_written_total, interview_marks, final_total
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
          [
            id,
            resolved.marks.prelimsGs1,
            resolved.marks.prelimsCsat,
            resolved.marks.qualifyingIndianLang,
            resolved.marks.qualifyingEnglish,
            resolved.marks.essay,
            resolved.marks.gs1,
            resolved.marks.gs2,
            resolved.marks.gs3,
            resolved.marks.gs4,
            resolved.marks.optionalPaper1,
            resolved.marks.optionalPaper2,
            resolved.writtenMarks,
            resolved.interviewMarks,
            resolved.totalMarks,
          ],
        );
        await pool.query('COMMIT');
        return res.status(201).json({ success: true, id });
      } catch (innerErr) {
        await pool.query('ROLLBACK');
        throw innerErr;
      }
    }

    const local = readLocalToppers();
    local.candidates.push({
      id,
      yearId: b.yearId,
      airRank: Number(b.airRank) || 1,
      name: String(b.name).trim(),
      photoUrl: b.photoUrl || '',
      photoStorageKey: b.photoStorageKey || '',
      photoStorageProvider: b.photoStorageProvider || 'local',
      optionalSubject: b.optionalSubject || 'General Studies',
      category: b.category || 'General',
      serviceAllotted: b.serviceAllotted || 'IAS',
      attemptNumber: Number(b.attemptNumber) || 1,
      homeState: b.homeState || '',
      writtenMarks: resolved.writtenMarks,
      interviewMarks: resolved.interviewMarks,
      totalMarks: resolved.totalMarks,
      maximumMarks: resolved.maximumMarks,
      additionalInformation: b.additionalInformation || '',
      isPublished,
      status: isPublished ? 'published' : 'draft',
      verificationSource: b.verificationSource || 'UPSC Official Merit Gazette',
      verificationUrl: b.verificationUrl || 'https://upsc.gov.in',
      marks: resolved.marks,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    writeLocalToppers(local);
    return res.status(201).json({ success: true, id });
  } catch (err) {
    console.error('[Toppers] POST /candidates failed:', err);
    return res.status(500).json({ error: 'Failed to save topper candidate' });
  }
});

toppersRouter.put('/candidates/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const b = req.body || {};
    const resolved = resolveCandidateMarksPayload(b);

    if (isPostgresEnabled()) {
      const pool = getPool();
      const prevRes = await pool.query('SELECT * FROM topper_candidates WHERE id = $1', [id]);
      if (prevRes.rows.length === 0) return res.status(404).json({ error: 'Candidate not found' });
      const prev = prevRes.rows[0];
      const nextIsPublished =
        typeof b.isPublished === 'boolean'
          ? b.isPublished
          : b.status !== undefined
            ? b.status === 'published'
            : Boolean(prev.is_published);
      const nextPhotoUrl = b.photoUrl !== undefined ? b.photoUrl : prev.photo_url;
      const nextPhotoKey =
        b.photoStorageKey !== undefined ? b.photoStorageKey : nextPhotoUrl === prev.photo_url ? prev.photo_storage_key : '';
      const nextPhotoProv =
        b.photoStorageProvider !== undefined
          ? b.photoStorageProvider
          : nextPhotoUrl === prev.photo_url
            ? prev.photo_storage_provider
            : 'local';

      // Clean up replaced old photo if changed
      if (prev.photo_url && nextPhotoUrl !== prev.photo_url) {
        const oldRef = prev.photo_storage_key
          ? { provider: prev.photo_storage_provider || 'local', key: prev.photo_storage_key }
          : extractPhotoKeyFromUrl(prev.photo_url);
        if (oldRef) await deleteStoredAsset('photo', oldRef.provider, oldRef.key);
      }

      await pool.query('BEGIN');
      try {
        await pool.query(
          `UPDATE topper_candidates
           SET air_rank = $1, name = $2, photo_url = $3, photo_storage_key = $4, photo_storage_provider = $5,
               optional_subject = $6, category = $7, service_allotted = $8, attempt_number = $9,
               home_state = $10, written_marks = $11, interview_marks = $12, total_marks = $13,
               maximum_marks = $14, additional_information = $15, is_published = $16, status = $17,
               verification_source = $18, verification_url = $19, year_id = $20, updated_at = NOW()
           WHERE id = $21`,
          [
            Number(b.airRank ?? prev.air_rank),
            String(b.name ?? prev.name).trim(),
            nextPhotoUrl,
            nextPhotoKey,
            nextPhotoProv,
            b.optionalSubject ?? prev.optional_subject,
            b.category ?? prev.category,
            b.serviceAllotted ?? prev.service_allotted,
            Number(b.attemptNumber ?? prev.attempt_number),
            b.homeState ?? prev.home_state,
            resolved.writtenMarks,
            resolved.interviewMarks,
            resolved.totalMarks,
            resolved.maximumMarks,
            b.additionalInformation ?? prev.additional_information ?? '',
            nextIsPublished,
            nextIsPublished ? 'published' : 'draft',
            b.verificationSource ?? prev.verification_source,
            b.verificationUrl ?? prev.verification_url,
            b.yearId ?? prev.year_id,
            id,
          ],
        );
        await pool.query(
          `INSERT INTO topper_marks (
            candidate_id, prelims_gs1, prelims_csat, qualifying_indian_lang, qualifying_english,
            essay, gs1, gs2, gs3, gs4, optional_paper1, optional_paper2,
            mains_written_total, interview_marks, final_total
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
          ON CONFLICT (candidate_id) DO UPDATE SET
            prelims_gs1 = EXCLUDED.prelims_gs1, prelims_csat = EXCLUDED.prelims_csat,
            qualifying_indian_lang = EXCLUDED.qualifying_indian_lang, qualifying_english = EXCLUDED.qualifying_english,
            essay = EXCLUDED.essay, gs1 = EXCLUDED.gs1, gs2 = EXCLUDED.gs2, gs3 = EXCLUDED.gs3, gs4 = EXCLUDED.gs4,
            optional_paper1 = EXCLUDED.optional_paper1, optional_paper2 = EXCLUDED.optional_paper2,
            mains_written_total = EXCLUDED.mains_written_total, interview_marks = EXCLUDED.interview_marks,
            final_total = EXCLUDED.final_total`,
          [
            id,
            resolved.marks.prelimsGs1,
            resolved.marks.prelimsCsat,
            resolved.marks.qualifyingIndianLang,
            resolved.marks.qualifyingEnglish,
            resolved.marks.essay,
            resolved.marks.gs1,
            resolved.marks.gs2,
            resolved.marks.gs3,
            resolved.marks.gs4,
            resolved.marks.optionalPaper1,
            resolved.marks.optionalPaper2,
            resolved.writtenMarks,
            resolved.interviewMarks,
            resolved.totalMarks,
          ],
        );
        await pool.query('COMMIT');
        return res.json({ success: true });
      } catch (innerErr) {
        await pool.query('ROLLBACK');
        throw innerErr;
      }
    }

    const local = readLocalToppers();
    const idx = local.candidates.findIndex((c) => c.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Candidate not found' });
    const prev = local.candidates[idx];
    const nextPhotoUrl = b.photoUrl !== undefined ? b.photoUrl : prev.photoUrl;
    if (prev.photoUrl && nextPhotoUrl !== prev.photoUrl) {
      const oldRef = prev.photoStorageKey
        ? { provider: prev.photoStorageProvider || 'local', key: prev.photoStorageKey }
        : extractPhotoKeyFromUrl(prev.photoUrl);
      if (oldRef) await deleteStoredAsset('photo', oldRef.provider, oldRef.key);
    }
    const nextIsPublished =
      typeof b.isPublished === 'boolean'
        ? b.isPublished
        : b.status !== undefined
          ? b.status === 'published'
          : (prev.isPublished ?? (prev.status || 'published') === 'published');

    local.candidates[idx] = {
      ...prev,
      ...b,
      writtenMarks: resolved.writtenMarks,
      interviewMarks: resolved.interviewMarks,
      totalMarks: resolved.totalMarks,
      maximumMarks: resolved.maximumMarks,
      isPublished: nextIsPublished,
      status: nextIsPublished ? 'published' : 'draft',
      marks: resolved.marks,
      updatedAt: new Date().toISOString(),
    };
    writeLocalToppers(local);
    return res.json({ success: true });
  } catch (err) {
    console.error('[Toppers] PUT /candidates/:id failed:', err);
    return res.status(500).json({ error: 'Failed to update candidate' });
  }
});

toppersRouter.delete('/candidates/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await loadAllNormalizedData();
    const cand = data.candidates.find((c) => c.id === id);
    if (cand) {
      const ref = cand.photoStorageKey
        ? { provider: cand.photoStorageProvider, key: cand.photoStorageKey }
        : extractPhotoKeyFromUrl(cand.photoUrl);
      if (ref) await deleteStoredAsset('photo', ref.provider, ref.key);
    }

    if (isPostgresEnabled()) {
      await getPool().query('DELETE FROM topper_candidates WHERE id = $1', [id]);
      return res.json({ success: true });
    }
    const local = readLocalToppers();
    local.candidates = local.candidates.filter((c) => c.id !== id);
    writeLocalToppers(local);
    return res.json({ success: true });
  } catch (err) {
    console.error('[Toppers] DELETE /candidates/:id failed:', err);
    return res.status(500).json({ error: 'Failed to delete candidate' });
  }
});

// ---------- Official Result PDF Documents Management ----------

async function handlePdfUploadCore(options: {
  examYearId: string;
  documentType: DocumentType;
  documentTitle?: string;
  fileName: string;
  buffer: Buffer;
  isPublished?: boolean;
}) {
  const { examYearId, documentType, documentTitle, fileName, buffer, isPublished = true } = options;

  if (!buffer.length) {
    throw Object.assign(new Error('Uploaded PDF is empty'), { statusCode: 400 });
  }
  if (buffer.length > MAX_PDF_BYTES) {
    throw Object.assign(new Error('PDF file exceeds maximum 50 MB size limit'), { statusCode: 413 });
  }
  if (!isPdfBuffer(buffer)) {
    throw Object.assign(new Error('Invalid PDF file format (missing %PDF- signature)'), { statusCode: 400 });
  }

  const data = await loadAllNormalizedData();
  const yearRec = data.years.find((y) => y.id === examYearId);
  if (!yearRec) {
    throw Object.assign(new Error('Target examination year not found'), { statusCode: 404 });
  }

  const existingDoc = data.documents.find(
    (d) => d.examYearId === examYearId && d.documentType === documentType,
  );
  const docId = existingDoc?.id || `doc-${yearRec.year}-${documentType}`;
  const cleanTitle =
    String(documentTitle || '').trim() || DEFAULT_DOC_TITLES[documentType](yearRec.year);
  const cleanFilename = sanitizeFileName(fileName || `${cleanTitle}.pdf`, '.pdf');

  // Store new PDF first, then clean up old storage object if different key
  const stored = await storeToppersAsset({
    kind: 'pdf',
    buffer,
    originalName: cleanFilename,
    mimeType: 'application/pdf',
    subFolder: String(yearRec.year),
    docIdForUrl: docId,
  });

  if (existingDoc?.storageKey && existingDoc.storageKey !== stored.storageKey) {
    await deleteStoredAsset('pdf', existingDoc.storageProvider, existingDoc.storageKey);
  }

  const now = new Date().toISOString();
  if (isPostgresEnabled()) {
    const savedRes = await getPool().query(
      `INSERT INTO upsc_result_documents (
        id, exam_year_id, document_type, document_title, original_filename,
        file_url, storage_key, storage_provider, file_size_bytes, file_size,
        upload_date, is_published, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW(),$11,NOW())
      ON CONFLICT (exam_year_id, document_type) DO UPDATE SET
        document_title = EXCLUDED.document_title,
        original_filename = EXCLUDED.original_filename,
        file_url = EXCLUDED.file_url,
        storage_key = EXCLUDED.storage_key,
        storage_provider = EXCLUDED.storage_provider,
        file_size_bytes = EXCLUDED.file_size_bytes,
        file_size = EXCLUDED.file_size,
        upload_date = NOW(),
        is_published = EXCLUDED.is_published,
        updated_at = NOW()
      RETURNING *`,
      [
        docId,
        examYearId,
        documentType,
        cleanTitle,
        cleanFilename,
        stored.url,
        stored.storageKey,
        stored.storageProvider,
        stored.fileSizeBytes,
        stored.fileSize,
        isPublished,
      ],
    );
    return normalizeDocument(savedRes.rows[0]);
  }

  const local = readLocalToppers();
  const record = {
    id: docId,
    examYearId,
    documentType,
    documentTitle: cleanTitle,
    originalFilename: cleanFilename,
    fileUrl: stored.url,
    storageKey: stored.storageKey,
    storageProvider: stored.storageProvider,
    fileSizeBytes: stored.fileSizeBytes,
    fileSize: stored.fileSize,
    uploadDate: now,
    isPublished,
    createdAt: existingDoc?.createdAt || now,
    updatedAt: now,
  };
  const idx = local.documents.findIndex(
    (d) => (d.examYearId || d.exam_year_id) === examYearId && (d.documentType || d.document_type) === documentType,
  );
  if (idx >= 0) {
    local.documents[idx] = record;
  } else {
    local.documents.push(record);
  }
  writeLocalToppers(local);
  return normalizeDocument(record);
}

// Binary XHR PDF upload endpoint (supports real upload progress bars)
toppersRouter.post(
  '/documents/upload-binary',
  requireAdminAuth,
  express.raw({ type: ['application/pdf', 'application/octet-stream'], limit: '55mb' }),
  async (req: Request, res: Response) => {
    try {
      const examYearId = String(req.query.examYearId || '');
      const documentType = String(req.query.documentType || '') as DocumentType;
      const documentTitle = String(req.query.documentTitle || '');
      const fileName = decodeURIComponent(
        String(req.headers['x-file-name'] || req.query.fileName || 'official-result.pdf'),
      );
      const isPublished = req.query.isPublished !== 'false';

      if (!examYearId || !VALID_DOC_TYPES.includes(documentType)) {
        return res.status(400).json({ error: 'Valid examYearId and documentType are required' });
      }
      const buffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      const doc = await handlePdfUploadCore({
        examYearId,
        documentType,
        documentTitle,
        fileName,
        buffer,
        isPublished,
      });
      return res.status(201).json({ success: true, document: doc });
    } catch (err: any) {
      const code = err?.statusCode || 500;
      return res.status(code).json({ error: err?.message || 'PDF upload failed' });
    }
  },
);

// JSON Base64 PDF upload endpoint
toppersRouter.post('/documents/upload', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { examYearId, documentType, documentTitle, fileName, base64Data, isPublished = true } = req.body || {};
    if (!examYearId || !VALID_DOC_TYPES.includes(documentType)) {
      return res.status(400).json({ error: 'Valid examYearId and documentType are required' });
    }
    if (!base64Data || typeof base64Data !== 'string') {
      return res.status(400).json({ error: 'base64Data is required' });
    }
    const buffer = parseBase64Payload(base64Data);
    const doc = await handlePdfUploadCore({
      examYearId,
      documentType,
      documentTitle,
      fileName: fileName || 'official-result.pdf',
      buffer,
      isPublished: Boolean(isPublished),
    });
    return res.status(201).json({ success: true, document: doc });
  } catch (err: any) {
    const code = err?.statusCode || 500;
    return res.status(code).json({ error: err?.message || 'PDF upload failed' });
  }
});

toppersRouter.put('/documents/:docId', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { docId } = req.params;
    const { documentTitle, isPublished } = req.body || {};

    if (isPostgresEnabled()) {
      const pool = getPool();
      const curRes = await pool.query('SELECT * FROM upsc_result_documents WHERE id = $1', [docId]);
      if (curRes.rows.length === 0) return res.status(404).json({ error: 'Document not found' });
      const cur = curRes.rows[0];
      const updated = await pool.query(
        `UPDATE upsc_result_documents
         SET document_title = $1, is_published = $2, updated_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [
          documentTitle !== undefined ? String(documentTitle).trim() || cur.document_title : cur.document_title,
          typeof isPublished === 'boolean' ? isPublished : cur.is_published,
          docId,
        ],
      );
      return res.json({ success: true, document: normalizeDocument(updated.rows[0]) });
    }

    const local = readLocalToppers();
    const idx = local.documents.findIndex((d) => d.id === docId);
    if (idx === -1) return res.status(404).json({ error: 'Document not found' });
    local.documents[idx] = {
      ...local.documents[idx],
      documentTitle:
        documentTitle !== undefined
          ? String(documentTitle).trim() || local.documents[idx].documentTitle
          : local.documents[idx].documentTitle,
      isPublished: typeof isPublished === 'boolean' ? isPublished : local.documents[idx].isPublished,
      updatedAt: new Date().toISOString(),
    };
    writeLocalToppers(local);
    return res.json({ success: true, document: normalizeDocument(local.documents[idx]) });
  } catch (err) {
    console.error('[Toppers] PUT /documents/:docId failed:', err);
    return res.status(500).json({ error: 'Failed to update document metadata' });
  }
});

toppersRouter.delete('/documents/:docId', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const { docId } = req.params;
    const data = await loadAllNormalizedData();
    const doc = data.documents.find((d) => d.id === docId);
    if (!doc) return res.status(404).json({ error: 'Document not found' });

    if (doc.storageKey) {
      await deleteStoredAsset('pdf', doc.storageProvider, doc.storageKey);
    }

    if (isPostgresEnabled()) {
      await getPool().query('DELETE FROM upsc_result_documents WHERE id = $1', [docId]);
      return res.json({ success: true });
    }

    const local = readLocalToppers();
    local.documents = local.documents.filter((d) => d.id !== docId);
    writeLocalToppers(local);
    return res.json({ success: true });
  } catch (err) {
    console.error('[Toppers] DELETE /documents/:docId failed:', err);
    return res.status(500).json({ error: 'Failed to delete document' });
  }
});
