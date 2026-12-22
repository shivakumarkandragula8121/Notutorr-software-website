import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { Request } from 'express';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { ADMIN_SESSION_COOKIE, parseAdminCookies, verifyAdminToken } from '../middleware/adminAuth';
import { verifyStudentToken } from '../routes/studentAuthRouter';
import {
  DEV_UNLOCK_ALL_PAID_FEATURES,
  normalizeServerPlanTier,
  SERVER_PLAN_RANKS,
  ServerPlanTier,
} from '../utils/entitlements';

export type LibraryVisibility = 'published' | 'draft' | 'hidden';
export type LibraryAccessLevel =
  | 'inherit'
  | 'public'
  | 'free'
  | 'logged_in'
  | 'basic'
  | 'pro'
  | 'premium'
  | 'admin';

export interface DigitalLibrarySettings {
  libraryTitle: string;
  librarySubtitle: string;
  bookshelfHeading: string;
  defaultAccessLevel: Exclude<LibraryAccessLevel, 'inherit'>;
  showEmptyFoldersDefault: boolean;
  allowDownloadsByDefault: boolean;
  maxUploadSizeMb: number;
}

export const DEFAULT_LIBRARY_SETTINGS: DigitalLibrarySettings = {
  libraryTitle: 'NOTUTORR DIGITAL LIBRARY',
  librarySubtitle: 'Your Complete UPSC Knowledge Repository',
  bookshelfHeading: 'UPSC RESOURCE LIBRARY',
  defaultAccessLevel: 'free',
  showEmptyFoldersDefault: false,
  allowDownloadsByDefault: true,
  maxUploadSizeMb: 100,
};

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const SUGGESTED_SHELVES: Array<{
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  accentColor: string;
  structureHint: string;
}> = [
  {
    id: 'shelf-ncert-books',
    name: 'NCERT Books',
    slug: 'ncert-books',
    description: 'Class 6 to Class 12 standard NCERT textbooks organized by Class, Subject & Chapter.',
    icon: 'BookOpen',
    accentColor: '#D4A853',
    structureHint: 'class_subject',
  },
  {
    id: 'shelf-free-downloads',
    name: 'Free Downloads',
    slug: 'free-downloads',
    description: 'Open-access UPSC strategy guides, syllabus booklets, toppers notes & study checklists.',
    icon: 'Download',
    accentColor: '#38BDF8',
    structureHint: 'custom',
  },
  {
    id: 'shelf-free-test-papers',
    name: 'Free Test Papers',
    slug: 'free-test-papers',
    description: 'Practice mock test papers arranged by Exam Stage, Year, Series & Individual Test PDFs.',
    icon: 'FileCheck2',
    accentColor: '#34D399',
    structureHint: 'exam_year',
  },
  {
    id: 'shelf-current-affairs',
    name: 'Current Affairs',
    slug: 'current-affairs',
    description: 'Daily, Weekly & Monthly current affairs compilations indexed chronologically.',
    icon: 'Newspaper',
    accentColor: '#F472B6',
    structureHint: 'year_month',
  },
  {
    id: 'shelf-yojana',
    name: 'Yojana',
    slug: 'yojana',
    description: 'Monthly Yojana magazine editions, editorial summaries & annual compilations.',
    icon: 'BookMarked',
    accentColor: '#F59E0B',
    structureHint: 'year_month',
  },
  {
    id: 'shelf-kurukshetra',
    name: 'Kurukshetra',
    slug: 'kurukshetra',
    description: 'Rural development & governance monthly journal archive across English and Hindi editions.',
    icon: 'Trees',
    accentColor: '#10B981',
    structureHint: 'year_month',
  },
  {
    id: 'shelf-down-to-earth',
    name: 'Down To Earth',
    slug: 'down-to-earth',
    description: 'Environment, climate change, science & ecology magazine archives and annual editions.',
    icon: 'Globe',
    accentColor: '#22C55E',
    structureHint: 'year_month',
  },
  {
    id: 'shelf-govt-official-releases',
    name: 'Government Official Releases',
    slug: 'government-official-releases',
    description: 'Official Ministry notifications, gazettes, white papers & cabinet policy briefs.',
    icon: 'Landmark',
    accentColor: '#60A5FA',
    structureHint: 'year_month',
  },
  {
    id: 'shelf-pib-publications',
    name: 'PIB Publications',
    slug: 'pib-publications',
    description: 'Press Information Bureau digests, year-end reviews & ministry fact sheets.',
    icon: 'ScrollText',
    accentColor: '#818CF8',
    structureHint: 'year_month',
  },
  {
    id: 'shelf-reports-govt-publications',
    name: 'Reports & Government Publications',
    slug: 'reports-government-publications',
    description: 'NITI Aayog, Law Commission, ARC reports, RBI & global multilateral summaries.',
    icon: 'FileSpreadsheet',
    accentColor: '#A78BFA',
    structureHint: 'custom',
  },
  {
    id: 'shelf-economic-survey-budget',
    name: 'Economic Survey & Union Budget',
    slug: 'economic-survey-union-budget',
    description: 'Annual Economic Survey volumes, Union Budget highlights, highlights & ministry allocations.',
    icon: 'TrendingUp',
    accentColor: '#2DD4BF',
    structureHint: 'year_month',
  },
  {
    id: 'shelf-pyqs',
    name: 'Previous Year Question Papers',
    slug: 'previous-year-question-papers',
    description: 'Official UPSC CSE Prelims & Mains previous year question papers arranged by Exam & Year.',
    icon: 'History',
    accentColor: '#FB923C',
    structureHint: 'exam_year',
  },
  {
    id: 'shelf-magazines-archive',
    name: 'Magazines Archive',
    slug: 'magazines-archive',
    description: 'Curated monthly UPSC magazines, Science Reporter, World Focus & editorial archives.',
    icon: 'Library',
    accentColor: '#E879F9',
    structureHint: 'year_month',
  },
  {
    id: 'shelf-maps-charts',
    name: 'Maps, Charts & Infographics',
    slug: 'maps-charts-infographics',
    description: 'High-resolution political, physical, river, biosphere & international corridor maps.',
    icon: 'Map',
    accentColor: '#38BDF8',
    structureHint: 'custom',
  },
  {
    id: 'shelf-constitution-acts',
    name: 'Constitution & Acts',
    slug: 'constitution-and-acts',
    description: 'Bare Acts, Constitutional Amendments, landmark Supreme Court digests & schedules.',
    icon: 'Scale',
    accentColor: '#FBBF24',
    structureHint: 'custom',
  },
  {
    id: 'shelf-yearbooks',
    name: 'State & India Yearbooks',
    slug: 'state-india-yearbooks',
    description: 'India Yearbook chapters, state socio-economic surveys & annual reference digests.',
    icon: 'Award',
    accentColor: '#FB7185',
    structureHint: 'year_month',
  },
];

const DEFAULT_TAGS = [
  { id: 'tag-subj-gs1', name: 'GS Paper 1', kind: 'subject', color: '#F59E0B' },
  { id: 'tag-subj-gs2', name: 'GS Paper 2', kind: 'subject', color: '#3B82F6' },
  { id: 'tag-subj-gs3', name: 'GS Paper 3', kind: 'subject', color: '#10B981' },
  { id: 'tag-subj-gs4', name: 'GS Paper 4', kind: 'subject', color: '#EC4899' },
  { id: 'tag-subj-polity', name: 'Polity & Constitution', kind: 'subject', color: '#60A5FA' },
  { id: 'tag-subj-econ', name: 'Economy & Budget', kind: 'subject', color: '#2DD4BF' },
  { id: 'tag-subj-env', name: 'Environment & Ecology', kind: 'subject', color: '#22C55E' },
  { id: 'tag-subj-hist', name: 'History & Culture', kind: 'subject', color: '#FB923C' },
  { id: 'tag-subj-geog', name: 'Geography', kind: 'subject', color: '#14B8A6' },
  { id: 'tag-high-yield', name: 'High-Yield', kind: 'tag', color: '#FBBF24' },
  { id: 'tag-prelims', name: 'Prelims Focus', kind: 'tag', color: '#38BDF8' },
  { id: 'tag-mains', name: 'Mains Value-Add', kind: 'tag', color: '#A78BFA' },
];

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds')
    ? path.join(os.tmpdir(), 'notutorr-data')
    : path.resolve(process.cwd(), 'data'));
const PRIVATE_LIB_ROOT = path.join(DATA_DIR, 'digital-library-private');
const COVERS_LIB_ROOT = path.join(DATA_DIR, 'digital-library-covers');
const LOCAL_LIB_FILE = path.join(DATA_DIR, 'digital_library_local.json');

export interface LocalLibraryState {
  initialized: boolean;
  settings: DigitalLibrarySettings;
  shelves: any[];
  categories: any[];
  folders: any[];
  books: any[];
  progress: any[];
  analytics: any[];
  tags: any[];
  auditLogs: any[];
}

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(PRIVATE_LIB_ROOT)) fs.mkdirSync(PRIVATE_LIB_ROOT, { recursive: true });
  if (!fs.existsSync(COVERS_LIB_ROOT)) fs.mkdirSync(COVERS_LIB_ROOT, { recursive: true });
}

function createInitialLocalState(): LocalLibraryState {
  const now = new Date().toISOString();
  return {
    initialized: true,
    settings: { ...DEFAULT_LIBRARY_SETTINGS },
    shelves: SUGGESTED_SHELVES.map((s, idx) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      description: s.description,
      coverImage: '',
      icon: s.icon,
      accentColor: s.accentColor,
      structureHint: s.structureHint,
      showEmptyFolders: false,
      displayOrder: idx,
      visibility: 'published',
      accessLevel: 'free',
      originalLocation: 'UPSC Resource Library',
      createdBy: 'system',
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    })),
    categories: [],
    folders: [],
    books: [],
    progress: [],
    analytics: [],
    tags: [...DEFAULT_TAGS.map((t) => ({ ...t, createdAt: now }))],
    auditLogs: [],
  };
}

export function loadLocalLibrary(): LocalLibraryState {
  ensureDirs();
  try {
    if (fs.existsSync(LOCAL_LIB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_LIB_FILE, 'utf-8').replace(/^\uFEFF/, ''));
      if (parsed && parsed.initialized) {
        return {
          initialized: true,
          settings: { ...DEFAULT_LIBRARY_SETTINGS, ...(parsed.settings || {}) },
          shelves: Array.isArray(parsed.shelves) ? parsed.shelves : [],
          categories: Array.isArray(parsed.categories) ? parsed.categories : [],
          folders: Array.isArray(parsed.folders) ? parsed.folders : [],
          books: Array.isArray(parsed.books) ? parsed.books : [],
          progress: Array.isArray(parsed.progress) ? parsed.progress : [],
          analytics: Array.isArray(parsed.analytics) ? parsed.analytics : [],
          tags: Array.isArray(parsed.tags) && parsed.tags.length > 0 ? parsed.tags : [...DEFAULT_TAGS],
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        };
      }
    }
  } catch (err) {
    console.warn('[DigitalLibrary] Failed to load local store, creating initial state:', err);
  }
  const initial = createInitialLocalState();
  saveLocalLibrary(initial);
  return initial;
}

export function saveLocalLibrary(state: LocalLibraryState): void {
  ensureDirs();
  const tmp = `${LOCAL_LIB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmp, LOCAL_LIB_FILE);
}

let pgInitChecked = false;

export async function ensureLibraryInitialized(): Promise<void> {
  if (!isPostgresEnabled()) {
    loadLocalLibrary();
    return;
  }
  if (pgInitChecked) return;
  const p = getPool();
  const cfg = await p.query("SELECT value FROM app_configs WHERE key = 'digital_library_seeded' LIMIT 1");
  const countRes = await p.query('SELECT COUNT(*)::int AS cnt FROM library_shelves');
  const existingCnt = Number(countRes.rows[0]?.cnt || 0);

  if (!cfg.rows[0] && existingCnt === 0) {
    const client = await p.connect();
    try {
      await client.query('BEGIN');
      for (let i = 0; i < SUGGESTED_SHELVES.length; i++) {
        const s = SUGGESTED_SHELVES[i];
        await client.query(
          `INSERT INTO library_shelves (
             id, name, slug, description, icon, accent_color, structure_hint,
             show_empty_folders, display_order, visibility, access_level, original_location, created_by
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,FALSE,$8,'published','free','UPSC Resource Library','system')
           ON CONFLICT (id) DO NOTHING`,
          [s.id, s.name, s.slug, s.description, s.icon, s.accentColor, s.structureHint, i]
        );
      }
      for (const t of DEFAULT_TAGS) {
        await client.query(
          `INSERT INTO library_tags (id, name, kind, color) VALUES ($1,$2,$3,$4) ON CONFLICT (id) DO NOTHING`,
          [t.id, t.name, t.kind, t.color]
        );
      }
      await client.query(
        `INSERT INTO app_configs (key, value, updated_at)
         VALUES ('digital_library_seeded', 'true'::jsonb, NOW())
         ON CONFLICT (key) DO UPDATE SET value = 'true'::jsonb, updated_at = NOW()`
      );
      await client.query(
        `INSERT INTO app_configs (key, value, updated_at)
         VALUES ('digital_library_settings', $1::jsonb, NOW())
         ON CONFLICT (key) DO NOTHING`,
        [JSON.stringify(DEFAULT_LIBRARY_SETTINGS)]
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
  pgInitChecked = true;
}

export async function getLibrarySettings(): Promise<DigitalLibrarySettings> {
  if (!isPostgresEnabled()) {
    return loadLocalLibrary().settings;
  }
  const p = getPool();
  const res = await p.query("SELECT value FROM app_configs WHERE key = 'digital_library_settings' LIMIT 1");
  return { ...DEFAULT_LIBRARY_SETTINGS, ...(res.rows[0]?.value || {}) };
}

export async function saveLibrarySettings(next: Partial<DigitalLibrarySettings>, actor = 'admin'): Promise<DigitalLibrarySettings> {
  const current = await getLibrarySettings();
  const merged: DigitalLibrarySettings = {
    ...current,
    ...next,
    maxUploadSizeMb: Math.max(5, Math.min(250, Number(next.maxUploadSizeMb ?? current.maxUploadSizeMb ?? 100))),
  };
  if (!isPostgresEnabled()) {
    const store = loadLocalLibrary();
    store.settings = merged;
    store.auditLogs.unshift({
      id: `lib-aud-${Date.now()}`,
      actor,
      action: 'update_settings',
      entityType: 'settings',
      entityId: 'digital_library_settings',
      entityTitle: 'Library Settings',
      details: merged,
      createdAt: new Date().toISOString(),
    });
    store.auditLogs = store.auditLogs.slice(0, 200);
    saveLocalLibrary(store);
    return merged;
  }
  await getPool().query(
    `INSERT INTO app_configs (key, value, updated_at)
     VALUES ('digital_library_settings', $1::jsonb, NOW())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [JSON.stringify(merged)]
  );
  await recordLibraryAudit(actor, 'update_settings', 'settings', 'digital_library_settings', 'Library Settings', merged);
  return merged;
}

export async function recordLibraryAudit(
  actor: string,
  action: string,
  entityType: string,
  entityId: string,
  entityTitle: string,
  details: Record<string, any> = {}
): Promise<void> {
  const id = `lib-aud-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  if (!isPostgresEnabled()) {
    const store = loadLocalLibrary();
    store.auditLogs.unshift({
      id,
      actor,
      action,
      entityType,
      entityId,
      entityTitle,
      details,
      createdAt: new Date().toISOString(),
    });
    store.auditLogs = store.auditLogs.slice(0, 200);
    saveLocalLibrary(store);
    return;
  }
  try {
    await getPool().query(
      `INSERT INTO library_audit_logs (id, actor, action, entity_type, entity_id, entity_title, details)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)`,
      [id, actor, action, entityType, entityId, entityTitle, JSON.stringify(details)]
    );
  } catch (err) {
    console.warn('[DigitalLibrary] Failed to record audit log:', err);
  }
}

export function formatBytes(bytes: number): string {
  const n = Number(bytes || 0);
  if (!Number.isFinite(n) || n <= 0) return '0 KB';
  if (n >= 1024 * 1024 * 1024) return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}

export function validateLibraryUpload(
  fileName: string,
  buffer: Buffer,
  kind: 'pdf' | 'cover'
): { ok: true; ext: string; cleanName: string; mimeType: string } | { ok: false; message: string } {
  const cleanName = path.basename(String(fileName || 'file')).replace(/[^a-zA-Z0-9._-]/g, '_');
  const ext = cleanName.split('.').pop()?.toLowerCase() || '';
  if (!buffer || buffer.length === 0) {
    return { ok: false, message: 'Uploaded file is empty.' };
  }

  if (kind === 'pdf') {
    if (ext !== 'pdf') {
      return { ok: false, message: 'Only PDF documents (.pdf) are allowed for library books.' };
    }
    const header = buffer.subarray(0, 5).toString('ascii');
    if (header !== '%PDF-') {
      return { ok: false, message: 'Invalid PDF file header (%PDF- signature missing).' };
    }
    return { ok: true, ext: 'pdf', cleanName, mimeType: 'application/pdf' };
  }

  if (ext === 'png') {
    const isPng =
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47;
    if (!isPng) return { ok: false, message: 'Invalid PNG image signature.' };
    return { ok: true, ext, cleanName, mimeType: 'image/png' };
  }
  if (ext === 'jpg' || ext === 'jpeg') {
    const isJpg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    if (!isJpg) return { ok: false, message: 'Invalid JPEG image signature.' };
    return { ok: true, ext, cleanName, mimeType: 'image/jpeg' };
  }
  if (ext === 'webp') {
    const isWebp =
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    if (!isWebp) return { ok: false, message: 'Invalid WEBP image signature.' };
    return { ok: true, ext, cleanName, mimeType: 'image/webp' };
  }
  return { ok: false, message: 'Cover images must be PNG, JPG, JPEG, or WEBP.' };
}

export async function storeLibraryBinaryFile(options: {
  kind: 'pdf' | 'cover';
  shelfSlug?: string;
  cleanName: string;
  buffer: Buffer;
  mimeType: string;
}): Promise<{ storageProvider: 'supabase' | 'local'; filePath: string; coverUrl?: string }> {
  ensureDirs();
  const safeSlug = String(options.shelfSlug || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/^-|-$/g, '') || 'general';
  const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${options.cleanName}`;
  const storageKey = options.kind === 'cover' ? `covers/${uniqueName}` : `${safeSlug}/${uniqueName}`;

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && serviceKey) {
    const bucket = 'digital-library';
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
        return {
          storageProvider: 'supabase',
          filePath: storageKey,
          ...(options.kind === 'cover'
            ? { coverUrl: `/api/downloads/library/covers/${encodeURIComponent(uniqueName)}?provider=supabase` }
            : {}),
        };
      }
    } catch (err) {
      console.warn('[DigitalLibrary] Supabase Storage upload failed, falling back to private local storage:', err);
    }
  }

  if (options.kind === 'cover') {
    const coverPath = path.join(COVERS_LIB_ROOT, uniqueName);
    fs.writeFileSync(coverPath, options.buffer);
    return {
      storageProvider: 'local',
      filePath: uniqueName,
      coverUrl: `/api/downloads/library/covers/${encodeURIComponent(uniqueName)}`,
    };
  }

  const folderDir = path.join(PRIVATE_LIB_ROOT, safeSlug);
  fs.mkdirSync(folderDir, { recursive: true });
  const localRelKey = `${safeSlug}/${uniqueName}`;
  fs.writeFileSync(path.join(PRIVATE_LIB_ROOT, localRelKey), options.buffer);
  return {
    storageProvider: 'local',
    filePath: localRelKey,
  };
}

export function resolvePrivatePdfLocalPath(relKey: string): string | null {
  ensureDirs();
  const normalized = path.normalize(String(relKey || '')).replace(/^(\.\.[/\\])+/, '');
  const candidate = path.resolve(PRIVATE_LIB_ROOT, normalized);
  if (candidate.startsWith(path.resolve(PRIVATE_LIB_ROOT)) && fs.existsSync(candidate)) {
    return candidate;
  }
  // Legacy fallback: /uploads/downloads/<filename>
  if (relKey.startsWith('/uploads/downloads/')) {
    const name = path.basename(relKey);
    const legacy = path.resolve(process.cwd(), 'data', 'uploads', 'downloads', name);
    if (fs.existsSync(legacy)) return legacy;
  }
  return null;
}

export function resolveCoverLocalPath(fileName: string): string | null {
  ensureDirs();
  const safe = path.basename(String(fileName || ''));
  if (!safe || !/^[a-zA-Z0-9._-]+$/.test(safe)) return null;
  const full = path.join(COVERS_LIB_ROOT, safe);
  return fs.existsSync(full) ? full : null;
}

export async function fetchLibraryStorageBuffer(storageProvider: string, filePath: string): Promise<Buffer | null> {
  if (storageProvider === 'supabase') {
    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && serviceKey) {
      const resp = await fetch(`${supabaseUrl}/storage/v1/object/authenticated/digital-library/${filePath}`, {
        headers: { Authorization: `Bearer ${serviceKey}` },
      });
      if (resp.ok) {
        return Buffer.from(await resp.arrayBuffer());
      }
    }
    return null;
  }
  const localPath = resolvePrivatePdfLocalPath(filePath);
  if (localPath) {
    return fs.readFileSync(localPath);
  }
  return null;
}

export function extractAuthFromRequest(req: Request): {
  isAdmin: boolean;
  adminUser: string;
  studentId: string;
  isLoggedIn: boolean;
  studentPlan: ServerPlanTier;
} {
  const cookies = parseAdminCookies(req.headers.cookie);
  const cookieAdminToken = cookies[ADMIN_SESSION_COOKIE];
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const queryToken = typeof req.query.token === 'string' ? req.query.token.trim() : '';

  const adminToken = cookieAdminToken || bearerToken;
  const adminPayload = adminToken ? verifyAdminToken(adminToken) : null;
  if (adminPayload) {
    return {
      isAdmin: true,
      adminUser: adminPayload.sub || 'admin',
      studentId: 'admin',
      isLoggedIn: true,
      studentPlan: 'Premium',
    };
  }

  const stuToken = bearerToken || queryToken;
  const stuPayload = stuToken ? verifyStudentToken(stuToken) : null;
  const studentId = stuPayload?.sub || 'guest';
  const isLoggedIn = Boolean(stuPayload?.sub);

  return {
    isAdmin: false,
    adminUser: '',
    studentId,
    isLoggedIn,
    studentPlan: DEV_UNLOCK_ALL_PAID_FEATURES ? 'Premium' : 'Free',
  };
}

export async function resolveStudentContext(req: Request): Promise<{
  isAdmin: boolean;
  studentId: string;
  isLoggedIn: boolean;
  currentPlan: ServerPlanTier;
}> {
  const base = extractAuthFromRequest(req);
  if (base.isAdmin) {
    return { isAdmin: true, studentId: 'admin', isLoggedIn: true, currentPlan: 'Premium' };
  }
  let currentPlan: ServerPlanTier = base.studentPlan;
  let studentId = base.studentId;
  if (base.isLoggedIn) {
    const authReq = Object.assign({}, req, {
      headers: {
        ...req.headers,
        authorization:
          req.headers.authorization ||
          (typeof req.query.token === 'string' ? `Bearer ${req.query.token}` : ''),
      },
    }) as Request;
    const ent = await resolvePlanSafe(authReq);
    studentId = ent.studentId;
    currentPlan = ent.currentPlan;
  }
  return {
    isAdmin: false,
    studentId,
    isLoggedIn: base.isLoggedIn,
    currentPlan,
  };
}

async function resolvePlanSafe(req: Request): Promise<{ studentId: string; currentPlan: ServerPlanTier }> {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const session = token ? verifyStudentToken(token) : null;
  const studentId = session?.sub || 'guest';

  if (DEV_UNLOCK_ALL_PAID_FEATURES) {
    return { studentId, currentPlan: 'Premium' };
  }
  let rawPlan = 'Free';
  if (isPostgresEnabled() && session?.sub) {
    try {
      const r = await getPool().query('SELECT plan, payload FROM aspirants WHERE id = $1 LIMIT 1', [session.sub]);
      if (r.rows[0]) {
        rawPlan = r.rows[0].plan || r.rows[0].payload?.planName || 'Free';
      }
    } catch {
      // keep Free
    }
  }
  return { studentId, currentPlan: normalizeServerPlanTier(rawPlan) };
}

export function resolveEffectiveAccessLevel(chain: Array<string | undefined | null>, defaultLevel: Exclude<LibraryAccessLevel, 'inherit'> = 'free'): Exclude<LibraryAccessLevel, 'inherit'> {
  for (const level of chain) {
    if (level && level !== 'inherit') {
      return level as Exclude<LibraryAccessLevel, 'inherit'>;
    }
  }
  return defaultLevel;
}

export function canUserAccessLevel(
  effectiveLevel: Exclude<LibraryAccessLevel, 'inherit'>,
  ctx: { isAdmin: boolean; isLoggedIn: boolean; currentPlan: ServerPlanTier }
): { allowed: boolean; reason?: string } {
  if (ctx.isAdmin) return { allowed: true };
  if (effectiveLevel === 'admin') {
    return { allowed: false, reason: 'Administrator access required.' };
  }
  if (effectiveLevel === 'public' || effectiveLevel === 'free') {
    return { allowed: true };
  }
  if (effectiveLevel === 'logged_in') {
    return ctx.isLoggedIn
      ? { allowed: true }
      : { allowed: false, reason: 'Please log in to your Notutorr account to read or download this resource.' };
  }
  const requiredTier: ServerPlanTier =
    effectiveLevel === 'premium' ? 'Premium' : effectiveLevel === 'pro' ? 'Pro' : 'Basic';
  if (SERVER_PLAN_RANKS[ctx.currentPlan] >= SERVER_PLAN_RANKS[requiredTier]) {
    return { allowed: true };
  }
  return {
    allowed: false,
    reason: `Requires ${requiredTier} subscription or higher.`,
  };
}

export function parseBulkPdfMetadata(fileName: string): {
  title: string;
  year: number | null;
  month: number | null;
  language: string;
} {
  const base = path.basename(fileName, path.extname(fileName));
  const cleanTitle = base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const yearMatch = base.match(/(?:^|\D)(20[1-3]\d)(?:\D|$)/);
  const year = yearMatch ? Number(yearMatch[1]) : null;

  let month: number | null = null;
  const lower = cleanTitle.toLowerCase();
  const shortMonths = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  for (let i = 0; i < MONTH_NAMES.length; i++) {
    const full = MONTH_NAMES[i].toLowerCase();
    const abbr = shortMonths[i];
    if (new RegExp(`\\b${full}\\b`).test(lower) || new RegExp(`\\b${abbr}\\b`).test(lower)) {
      month = i + 1;
      break;
    }
  }

  let language = 'English';
  if (/\bhindi\b/i.test(lower)) language = 'Hindi';
  else if (/\btelugu\b/i.test(lower)) language = 'Telugu';
  else if (/\btamil\b/i.test(lower)) language = 'Tamil';

  return { title: cleanTitle || base, year, month, language };
}

export function mapShelfRow(r: any) {
  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    description: r.description || '',
    coverImage: r.cover_image ?? r.coverImage ?? '',
    icon: r.icon || 'BookOpen',
    accentColor: r.accent_color ?? r.accentColor ?? '#D4A853',
    structureHint: r.structure_hint ?? r.structureHint ?? 'year_month',
    showEmptyFolders: Boolean(r.show_empty_folders ?? r.showEmptyFolders),
    displayOrder: Number(r.display_order ?? r.displayOrder ?? 0),
    visibility: (r.visibility || 'published') as LibraryVisibility,
    accessLevel: (r.access_level ?? r.accessLevel ?? 'free') as LibraryAccessLevel,
    originalLocation: r.original_location ?? r.originalLocation ?? 'UPSC Resource Library',
    createdBy: r.created_by ?? r.createdBy ?? 'admin',
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at ?? r.createdAt,
    updatedAt: r.updated_at instanceof Date ? r.updated_at.toISOString() : r.updated_at ?? r.updatedAt,
    deletedAt: r.deleted_at instanceof Date ? r.deleted_at.toISOString() : r.deleted_at ?? r.deletedAt ?? null,
  };
}

export function mapCategoryRow(r: any) {
  return {
    id: r.id,
    shelfId: r.shelf_id ?? r.shelfId,
    parentCategoryId: r.parent_category_id ?? r.parentCategoryId ?? null,
    name: r.name,
    description: r.description || '',
    coverImage: r.cover_image ?? r.coverImage ?? '',
    icon: r.icon || 'FolderOpen',
    displayOrder: Number(r.display_order ?? r.displayOrder ?? 0),
    visibility: (r.visibility || 'published') as LibraryVisibility,
    accessLevel: (r.access_level ?? r.accessLevel ?? 'inherit') as LibraryAccessLevel,
    originalLocation: r.original_location ?? r.originalLocation ?? '',
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at ?? r.createdAt,
    updatedAt: r.updated_at instanceof Date ? r.updated_at.toISOString() : r.updated_at ?? r.updatedAt,
    deletedAt: r.deleted_at instanceof Date ? r.deleted_at.toISOString() : r.deleted_at ?? r.deletedAt ?? null,
  };
}

export function mapFolderRow(r: any) {
  return {
    id: r.id,
    shelfId: r.shelf_id ?? r.shelfId,
    categoryId: r.category_id ?? r.categoryId ?? null,
    parentFolderId: r.parent_folder_id ?? r.parentFolderId ?? null,
    name: r.name,
    folderType: r.folder_type ?? r.folderType ?? 'folder',
    year: r.year !== null && r.year !== undefined ? Number(r.year) : null,
    month: r.month !== null && r.month !== undefined ? Number(r.month) : null,
    description: r.description || '',
    coverImage: r.cover_image ?? r.coverImage ?? '',
    displayOrder: Number(r.display_order ?? r.displayOrder ?? 0),
    visibility: (r.visibility || 'published') as LibraryVisibility,
    accessLevel: (r.access_level ?? r.accessLevel ?? 'inherit') as LibraryAccessLevel,
    showEmpty: Boolean(r.show_empty ?? r.showEmpty),
    originalLocation: r.original_location ?? r.originalLocation ?? '',
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at ?? r.createdAt,
    updatedAt: r.updated_at instanceof Date ? r.updated_at.toISOString() : r.updated_at ?? r.updatedAt,
    deletedAt: r.deleted_at instanceof Date ? r.deleted_at.toISOString() : r.deleted_at ?? r.deletedAt ?? null,
  };
}

export function mapBookRow(r: any, includeStorageKey = false) {
  const mapped: any = {
    id: r.id,
    shelfId: r.shelf_id ?? r.shelfId,
    categoryId: r.category_id ?? r.categoryId ?? null,
    folderId: r.folder_id ?? r.folderId ?? null,
    title: r.title,
    description: r.description || '',
    originalFilename: r.original_filename ?? r.originalFilename ?? '',
    coverImage: r.cover_image ?? r.coverImage ?? '',
    fileSizeBytes: Number(r.file_size_bytes ?? r.fileSizeBytes ?? 0),
    fileSize: r.file_size ?? r.fileSize ?? '0 KB',
    fileType: r.file_type ?? r.fileType ?? 'PDF',
    language: r.language || 'English',
    publicationYear: r.publication_year ?? r.publicationYear ?? null,
    publicationMonth: r.publication_month ?? r.publicationMonth ?? null,
    subject: r.subject || 'General Studies',
    examStage: r.exam_stage ?? r.examStage ?? 'Both',
    author: r.author || '',
    accessLevel: (r.access_level ?? r.accessLevel ?? 'inherit') as LibraryAccessLevel,
    tags: Array.isArray(r.tags) ? r.tags : [],
    displayOrder: Number(r.display_order ?? r.displayOrder ?? 0),
    status: (r.status || 'published') as 'published' | 'draft',
    isFeatured: Boolean(r.is_featured ?? r.isFeatured),
    viewCount: Number(r.view_count ?? r.viewCount ?? 0),
    downloadCount: Number(r.download_count ?? r.downloadCount ?? 0),
    originalLocation: r.original_location ?? r.originalLocation ?? '',
    uploadedBy: r.uploaded_by ?? r.uploadedBy ?? 'admin',
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at ?? r.createdAt,
    updatedAt: r.updated_at instanceof Date ? r.updated_at.toISOString() : r.updated_at ?? r.updatedAt,
    deletedAt: r.deleted_at instanceof Date ? r.deleted_at.toISOString() : r.deleted_at ?? r.deletedAt ?? null,
  };
  if (includeStorageKey) {
    mapped.filePath = r.file_path ?? r.filePath ?? '';
    mapped.storageProvider = r.storage_provider ?? r.storageProvider ?? 'local';
  }
  return mapped;
}
