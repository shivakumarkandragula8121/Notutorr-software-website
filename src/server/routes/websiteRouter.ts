import crypto from 'crypto';
import os from 'os';
import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { db } from '../database/db';
import {
  isPostgresReachable,
  setPostgresReachable,
  fetchWebsiteInquiriesFromPostgres,
  insertWebsiteInquiryInPostgres,
  updateWebsiteInquiryStatusInPostgres,
  deleteWebsiteInquiryInPostgres,
} from '../database/pgAdapter';
import { requireAdminAuth } from '../middleware/adminAuth';
import { broadcastPlatformConfigUpdate } from './authRouter';
import { applyUnifiedSubscriptionUpdate, resolveUnifiedPlans } from '../utils/subscriptionPricingSync';

export const websiteRouter = Router();

const BUNDLED_RELEASE_DIR = path.resolve(process.cwd(), 'Notutorr Software Version');
const RELEASE_DIR = process.cwd().includes('hbuilds')
  ? path.join(os.tmpdir(), 'notutorr-releases')
  : BUNDLED_RELEASE_DIR;
const ARCHIVE_DIR = path.join(RELEASE_DIR, 'archive');
const DEFAULT_WIN_FILENAME = 'Notutorr-Setup-2.5.0.exe';
const DEFAULT_MAC_FILENAME = 'Notutorr-Study-Space-v2.5.0-macOS-Universal.zip';

function resolveReleasePath(filename: string): string {
  const safeName = path.basename(String(filename || ''));
  const primary = path.join(RELEASE_DIR, safeName);
  if (fs.existsSync(primary)) return primary;
  const bundled = path.join(BUNDLED_RELEASE_DIR, safeName);
  if (fs.existsSync(bundled)) return bundled;
  return primary;
}

function normalizeSemverTag(ver?: string): string {
  const clean = String(ver || '').trim().replace(/^v/i, '');
  return clean || '2.5.0';
}

function syncDraftSoftwareUpdateConfig(
  draft: any,
  opts: {
    platform: 'windows' | 'macos';
    version: string;
    releaseDate: string;
    releaseNotes?: string;
    filename: string;
    size: string;
    sha256: string;
    externalUrl?: string;
    forceUpdate?: boolean;
    nowIso: string;
  }
) {
  const normalizedVer = normalizeSemverTag(opts.version);
  const existing = draft.softwareUpdateConfig || {
    currentVersion: normalizedVer,
    currentBuildNumber: 'Build 2500',
    currentReleaseDate: opts.nowIso,
    forceUpdateEnabled: false,
    forceUpdateMessage: 'A new software update is available with the latest features and fixes.',
    minRequiredVersion: normalizedVer,
    releases: [],
  };

  const changelogLines = String(opts.releaseNotes || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean);

  const releaseItem = {
    id: `rel-${opts.platform}-${normalizedVer.replace(/\./g, '-')}-${Date.now().toString().slice(-4)}`,
    version: normalizedVer,
    buildNumber: opts.platform === 'windows' ? 'Windows x64' : 'macOS Universal',
    releaseType: 'Minor Feature Update' as const,
    releaseDate: opts.nowIso,
    title: `Notutorr Study Space v${normalizedVer} (${opts.platform === 'windows' ? 'Windows' : 'macOS'})`,
    changelog:
      changelogLines.length > 0
        ? changelogLines
        : [`Published ${opts.platform === 'windows' ? 'Windows' : 'macOS'} v${normalizedVer} update.`],
    packageFileName: opts.filename,
    packageFileSize: opts.size || '—',
    downloadUrl: opts.externalUrl || `/api/download/${opts.platform}`,
    sha256Checksum: opts.sha256 || '',
    minOsVersion: opts.platform === 'windows' ? 'Windows 10/11 (64-bit)' : 'macOS 12+ Universal',
    isCurrentLive: true,
    downloadCount: 0,
    installCount: 0,
    activeUsersCount: 0,
    adoptionPercentage: 0,
    platform: opts.platform,
    publishedAt: opts.nowIso,
  };

  const updatedReleases = [
    releaseItem,
    ...((Array.isArray(existing.releases) ? existing.releases : []).map((r: any) => ({
      ...r,
      isCurrentLive: false,
    }))),
  ].slice(0, 50);

  const nextUpdateCfg = {
    ...existing,
    currentVersion: normalizedVer,
    minRequiredVersion: normalizedVer,
    currentReleaseDate: opts.releaseDate || opts.nowIso,
    forcePublishId: `force-${Date.now()}`,
    forceUpdateEnabled:
      typeof opts.forceUpdate === 'boolean' ? opts.forceUpdate : Boolean(existing.forceUpdateEnabled),
    releases: updatedReleases,
  };

  draft.softwareUpdateConfig = nextUpdateCfg;
  if (draft.adminPlatformConfig && typeof draft.adminPlatformConfig === 'object') {
    draft.adminPlatformConfig = {
      ...draft.adminPlatformConfig,
      softwareUpdate: {
        ...(draft.adminPlatformConfig.softwareUpdate || {}),
        ...nextUpdateCfg,
        currentBuild: nextUpdateCfg.currentBuildNumber,
      },
      _savedAt: opts.nowIso,
    };
  }
}

const ALLOWED_EXTENSIONS: Record<'windows' | 'macos', string[]> = {
  windows: ['.exe', '.msi', '.zip'],
  macos: ['.zip', '.dmg', '.pkg'],
};

export type PlatformReleaseStatus = 'live' | 'coming_soon' | 'unavailable';

export interface SoftwareReleaseRecord {
  id: string;
  platform: 'windows' | 'macos';
  version: string;
  filename: string;
  storedFilename: string;
  size: string;
  sizeBytes?: number;
  sha256: string;
  releaseNotes: string;
  releaseDate: string;
  uploadedAt: string;
  publishedAt?: string;
  status: 'draft' | 'live' | 'archived';
  externalUrl?: string;
  uploadedBy?: string;
}

export interface SoftwareActivityLog {
  id: string;
  action: 'upload_draft' | 'publish' | 'coming_soon' | 'remove' | 'restore' | 'delete_permanent' | 'sync';
  platform: 'windows' | 'macos';
  version: string;
  filename: string;
  actor: string;
  details: string;
  timestamp: string;
}

function ensureReleaseDir() {
  if (!fs.existsSync(RELEASE_DIR)) {
    fs.mkdirSync(RELEASE_DIR, { recursive: true });
  }
  if (!fs.existsSync(ARCHIVE_DIR)) {
    fs.mkdirSync(ARCHIVE_DIR, { recursive: true });
  }
}

function moveFileSafe(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  try {
    fs.renameSync(src, dest);
  } catch {
    fs.copyFileSync(src, dest);
    fs.unlinkSync(src);
  }
}

interface CachedFileMeta {
  mtimeMs: number;
  size: number;
  sizeStr: string;
  sha256: string;
  uploadedAt: string;
}

const fileMetaCache = new Map<string, CachedFileMeta>();

function getFileMeta(filePath: string): CachedFileMeta | null {
  try {
    if (!fs.existsSync(filePath)) {
      fileMetaCache.delete(filePath);
      return null;
    }
    const stat = fs.statSync(filePath);
    const cached = fileMetaCache.get(filePath);
    if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
      return cached;
    }
    const fileBuffer = fs.readFileSync(filePath);
    const sha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex').toUpperCase();
    const meta: CachedFileMeta = {
      mtimeMs: stat.mtimeMs,
      size: stat.size,
      sizeStr: formatMB(stat.size),
      sha256,
      uploadedAt: stat.mtime.toISOString(),
    };
    fileMetaCache.set(filePath, meta);
    return meta;
  } catch {
    return null;
  }
}

function formatMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getDefaultWebsiteConfig() {
  const winPath = resolveReleasePath(DEFAULT_WIN_FILENAME);
  const macPath = resolveReleasePath(DEFAULT_MAC_FILENAME);
  const winMeta = getFileMeta(winPath);
  const macMeta = getFileMeta(macPath);

  return {
    heroTagline: 'Version 2.5.0 Released · Standalone Desktop Software',
    heroHeadline: 'UPSC preparation, reimagined.',
    heroSubheadline:
      'A distraction-free desktop operating space developed for civil services aspirants. Structured Notutorr binders, daily editorial analysis, 15-year past papers, and a 24/7 AI syllabus mentor.',
    announcementTicker:
      'UPSC CSE 2027 Master Strategy Session & 15-Year Question Bank updated with model answers.',
    websiteStatus: 'live' as 'live' | 'coming_soon' | 'maintenance',
    websiteStatusUpdatedAt: '',
    websiteStatusUpdatedBy: '',
    socialLinks: {
      instagram: 'https://instagram.com/notutorr',
      facebook: 'https://facebook.com/notutorr',
      youtube: 'https://youtube.com/@notutorr',
      twitter: 'https://x.com/notutorr',
      telegram: 'https://t.me/notutorr',
      whatsapp: '',
      linkedin: '',
    },
    pricing: {
      annualDiscountPercent: 20,
      free: { price: 0, annualPrice: 0, label: 'Free Plan' },
      basic: { price: 149, annualPrice: 1428, label: 'Essential Plan' },
      pro: { price: 499, annualPrice: 4788, label: 'Pro Scholar' },
      officer: { price: 999, annualPrice: 9588, label: 'Premium Officer' },
    },
    software: {
      version: '2.5.0',
      releaseDate: 'November 28, 2026',
      channel: 'Stable Enterprise',
      windows: {
        status: (winMeta ? 'live' : 'coming_soon') as PlatformReleaseStatus,
        version: '2.5.0',
        releaseDate: 'November 28, 2026',
        releaseNotes: '',
        filename: DEFAULT_WIN_FILENAME,
        size: winMeta ? winMeta.sizeStr : '—',
        sha256: winMeta ? winMeta.sha256 : '',
        externalUrl: '',
        uploadedAt: winMeta ? winMeta.uploadedAt : '',
        publishedAt: winMeta ? winMeta.uploadedAt : '',
      },
      macos: {
        status: (macMeta ? 'live' : 'coming_soon') as PlatformReleaseStatus,
        version: '2.5.0',
        releaseDate: 'November 28, 2026',
        releaseNotes: '',
        filename: DEFAULT_MAC_FILENAME,
        size: macMeta ? macMeta.sizeStr : '—',
        sha256: macMeta ? macMeta.sha256 : '',
        externalUrl: '',
        uploadedAt: macMeta ? macMeta.uploadedAt : '',
        publishedAt: macMeta ? macMeta.uploadedAt : '',
      },
      releases: [] as SoftwareReleaseRecord[],
      activityLogs: [] as SoftwareActivityLog[],
    },
  };
}

function getMergedWebsiteConfig() {
  const data = db.get() as any;
  const defaults = getDefaultWebsiteConfig();
  const saved = data.websiteConfig || {};
  const unified = resolveUnifiedPlans(data);

  return {
    ...defaults,
    ...saved,
    socialLinks: {
      ...defaults.socialLinks,
      ...(saved.socialLinks || {}),
    },
    pricing: {
      ...defaults.pricing,
      ...unified.pricing,
      free: { ...defaults.pricing.free, ...(unified.pricing?.free || {}) },
      basic: { ...defaults.pricing.basic, ...(unified.pricing?.basic || {}) },
      pro: { ...defaults.pricing.pro, ...(unified.pricing?.pro || {}) },
      officer: { ...defaults.pricing.officer, ...(unified.pricing?.officer || {}) },
    },
    software: {
      ...defaults.software,
      ...(saved.software || {}),
      windows: { ...defaults.software.windows, ...(saved.software?.windows || {}) },
      macos: { ...defaults.software.macos, ...(saved.software?.macos || {}) },
      releases: Array.isArray(saved.software?.releases) ? saved.software.releases : [],
      activityLogs: Array.isArray(saved.software?.activityLogs) ? saved.software.activityLogs : [],
    },
  };
}

function resolvePlatformState(
  cfg: ReturnType<typeof getMergedWebsiteConfig>,
  platform: 'windows' | 'macos'
) {
  const plat = cfg.software[platform];
  const filename = plat.filename || (platform === 'windows' ? DEFAULT_WIN_FILENAME : DEFAULT_MAC_FILENAME);
  const filePath = resolveReleasePath(filename);
  const meta = getFileMeta(filePath);
  const hasArtifact = Boolean(meta) || Boolean(plat.externalUrl);

  let status: PlatformReleaseStatus = plat.status || (hasArtifact ? 'live' : 'coming_soon');
  if (status === 'live' && !hasArtifact) {
    status = 'coming_soon';
  }

  return {
    status,
    available: status === 'live' && hasArtifact,
    version: plat.version || cfg.software.version || '2.5.0',
    releaseDate: plat.releaseDate || cfg.software.releaseDate || 'November 28, 2026',
    releaseNotes: plat.releaseNotes || '',
    filename,
    size: meta ? meta.sizeStr : plat.size || '—',
    sha256: plat.sha256 || (meta ? meta.sha256 : ''),
    externalUrl: plat.externalUrl || '',
    uploadedAt: plat.uploadedAt || (meta ? meta.uploadedAt : ''),
    publishedAt: plat.publishedAt || '',
    downloadUrl: status === 'live' && hasArtifact ? (plat.externalUrl || `/api/download/${platform}`) : null,
  };
}

// GET /api/download/info - Live metadata for downloads
websiteRouter.get('/download/info', (req: Request, res: Response) => {
  const cfg = getMergedWebsiteConfig();
  const win = resolvePlatformState(cfg, 'windows');
  const mac = resolvePlatformState(cfg, 'macos');

  res.setHeader('Cache-Control', 'no-cache');
  res.json({
    success: true,
    version: cfg.software.version || '2.5.0',
    releaseDate: cfg.software.releaseDate || 'November 28, 2026',
    channel: cfg.software.channel || 'Stable Enterprise',
    windows: {
      ...win,
      architecture: 'x64 (64-bit)',
      minOS: 'Windows 10 / 11 (64-bit)',
    },
    macos: {
      ...mac,
      architecture: 'Universal (Apple Silicon M1/M2/M3/M4 & Intel x64)',
      minOS: 'macOS 12 Monterey or later',
    },
    systemRequirements: {
      ram: '4 GB minimum (8 GB recommended)',
      disk: '500 MB free space',
      display: '1280x800 resolution or higher',
      offlineSupport: 'Full offline access with local JSON database',
    },
  });
});

// GET /api/download/windows - Direct download Windows installer (validated against live status)
websiteRouter.get('/download/windows', (req: Request, res: Response) => {
  const cfg = getMergedWebsiteConfig();
  const win = resolvePlatformState(cfg, 'windows');
  if (win.status === 'coming_soon') {
    return res.status(403).json({
      success: false,
      status: 'coming_soon',
      message: 'Windows Desktop release is marked as Coming Soon.',
    });
  }
  if (win.status === 'unavailable' || !win.available) {
    return res.status(404).json({
      success: false,
      status: 'unavailable',
      message: 'Windows Desktop installer is currently unavailable.',
    });
  }
  if (win.externalUrl) {
    return res.redirect(win.externalUrl);
  }
  const winPath = resolveReleasePath(win.filename);
  if (fs.existsSync(winPath)) {
    res.download(winPath, win.filename);
  } else {
    res.status(404).json({
      success: false,
      status: 'unavailable',
      message: 'Windows setup package is not uploaded yet.',
    });
  }
});

// GET /api/download/macos - Direct download macOS Universal package (validated against live status)
websiteRouter.get('/download/macos', (req: Request, res: Response) => {
  const cfg = getMergedWebsiteConfig();
  const mac = resolvePlatformState(cfg, 'macos');
  if (mac.status === 'coming_soon') {
    return res.status(403).json({
      success: false,
      status: 'coming_soon',
      message: 'macOS Desktop release is marked as Coming Soon.',
    });
  }
  if (mac.status === 'unavailable' || !mac.available) {
    return res.status(404).json({
      success: false,
      status: 'unavailable',
      message: 'macOS Desktop installer is currently unavailable.',
    });
  }
  if (mac.externalUrl) {
    return res.redirect(mac.externalUrl);
  }
  const macPath = resolveReleasePath(mac.filename);
  if (fs.existsSync(macPath)) {
    res.download(macPath, mac.filename);
  } else {
    res.status(404).json({
      success: false,
      status: 'unavailable',
      message: 'macOS universal package is not uploaded yet.',
    });
  }
});

// GET /api/website/releases - Admin Software Release Management dashboard state
websiteRouter.get('/website/releases', requireAdminAuth, (_req: Request, res: Response) => {
  try {
    const cfg = getMergedWebsiteConfig();
    const windows = resolvePlatformState(cfg, 'windows');
    const macos = resolvePlatformState(cfg, 'macos');
    const releases: SoftwareReleaseRecord[] = Array.isArray(cfg.software.releases)
      ? cfg.software.releases
      : [];
    const activityLogs: SoftwareActivityLog[] = Array.isArray(cfg.software.activityLogs)
      ? cfg.software.activityLogs
      : [];

    const liveCount = [windows, macos].filter((p) => p.status === 'live').length;
    const comingSoonCount = [windows, macos].filter((p) => p.status === 'coming_soon').length;
    const archivedCount = releases.filter((r) => r.status === 'archived').length;
    const draftCount = releases.filter((r) => r.status === 'draft').length;
    const fullDb = db.get() as any;
    const updCfg = fullDb?.softwareUpdateConfig || {};
    const feedback = Array.isArray(fullDb?.softwareFeedback) ? fullDb.softwareFeedback : [];

    res.json({
      success: true,
      data: {
        platforms: { windows, macos },
        releases,
        activityLogs,
        summary: { liveCount, comingSoonCount, archivedCount, draftCount },
        forceUpdate: {
          enabled: Boolean(updCfg.forceUpdateEnabled),
          minRequiredVersion: normalizeSemverTag(updCfg.minRequiredVersion || cfg.software.version || '2.5.0'),
          currentVersion: normalizeSemverTag(updCfg.currentVersion || cfg.software.version || '2.5.0'),
          message:
            updCfg.forceUpdateMessage ||
            'A critical update is required to access the latest Notutorr features and synced materials.',
        },
        feedback,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/website/upload-software/:platform - Stream binary installer upload (Publish Now or Save as Draft)
websiteRouter.post('/website/upload-software/:platform', requireAdminAuth, (req: Request, res: Response) => {
  const platform = req.params.platform as 'windows' | 'macos';
  if (platform !== 'windows' && platform !== 'macos') {
    return res.status(400).json({ success: false, message: 'Platform must be "windows" or "macos".' });
  }

  try {
    ensureReleaseDir();
    const rawName = (req.headers['x-file-name'] as string) || '';
    const version = String(req.headers['x-version'] || '').trim();
    const releaseNotes = decodeURIComponent(String(req.headers['x-release-notes'] || '')).trim();
    const releaseDateHeader = decodeURIComponent(String(req.headers['x-release-date'] || '')).trim();
    const forceUpdateHeader = String(req.headers['x-force-update'] || '').trim().toLowerCase();
    const forceUpdateFlag =
      forceUpdateHeader === 'true' ? true : forceUpdateHeader === 'false' ? false : undefined;
    const publishMode = String(req.headers['x-publish-mode'] || 'publish').toLowerCase() === 'draft'
      ? 'draft'
      : 'publish';
    const expectedSha = String(req.headers['x-expected-sha256'] || '').trim().toUpperCase();

    const fallbackName = platform === 'windows' ? DEFAULT_WIN_FILENAME : DEFAULT_MAC_FILENAME;
    const safeFileName = path.basename(decodeURIComponent(rawName || fallbackName)).replace(/[^a-zA-Z0-9._-]/g, '_');

    if (!safeFileName) {
      return res.status(400).json({ success: false, message: 'Invalid filename.' });
    }

    const ext = path.extname(safeFileName).toLowerCase();
    if (!ALLOWED_EXTENSIONS[platform].includes(ext)) {
      return res.status(400).json({
        success: false,
        message: `Invalid file extension "${ext}" for ${platform}. Allowed: ${ALLOWED_EXTENSIONS[platform].join(', ')}`,
      });
    }

    const releaseId = `rel-${platform}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const storedFilename = publishMode === 'draft' ? `${releaseId}-${safeFileName}` : safeFileName;
    const targetPath = publishMode === 'draft'
      ? path.join(ARCHIVE_DIR, storedFilename)
      : path.join(RELEASE_DIR, safeFileName);

    // If publishing over a filename that already exists in RELEASE_DIR, move existing to ARCHIVE_DIR first
    if (publishMode === 'publish' && fs.existsSync(targetPath)) {
      const backupName = `archived-${Date.now()}-${safeFileName}`;
      moveFileSafe(targetPath, path.join(ARCHIVE_DIR, backupName));
    }

    const writeStream = fs.createWriteStream(targetPath);
    const hash = crypto.createHash('sha256');
    let totalBytes = 0;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      hash.update(chunk);
    });

    req.pipe(writeStream);

    writeStream.on('finish', () => {
      if (totalBytes === 0) {
        try { fs.unlinkSync(targetPath); } catch {}
        return res.status(400).json({ success: false, message: 'Uploaded installer file is empty (0 bytes).' });
      }

      const sha256 = hash.digest('hex').toUpperCase();
      if (expectedSha && expectedSha !== sha256) {
        try { fs.unlinkSync(targetPath); } catch {}
        return res.status(400).json({
          success: false,
          message: `SHA256 checksum verification failed. Expected ${expectedSha}, got ${sha256}.`,
        });
      }

      const sizeStr = formatMB(totalBytes);
      const nowIso = new Date().toISOString();
      const formattedReleaseDate =
        releaseDateHeader ||
        new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      const actor = String((req as any).adminUser || 'admin');

      let createdRecord: SoftwareReleaseRecord | null = null;

      db.update((draft: any) => {
        const current = getMergedWebsiteConfig();
        const finalVersion = version || current.software[platform]?.version || current.software.version || '2.5.0';
        const existingReleases: SoftwareReleaseRecord[] = Array.isArray(current.software.releases)
          ? [...current.software.releases]
          : [];
        const existingLogs: SoftwareActivityLog[] = Array.isArray(current.software.activityLogs)
          ? [...current.software.activityLogs]
          : [];

        if (publishMode === 'publish') {
          // Archive any previous live release for this platform
          for (let i = 0; i < existingReleases.length; i++) {
            const rec = existingReleases[i];
            if (rec.platform === platform && rec.status === 'live') {
              const prevPath = path.join(RELEASE_DIR, rec.filename);
              const archName = rec.storedFilename && rec.storedFilename !== rec.filename
                ? rec.storedFilename
                : `archived-${Date.now()}-${rec.filename}`;
              if (fs.existsSync(prevPath)) {
                moveFileSafe(prevPath, path.join(ARCHIVE_DIR, archName));
              }
              existingReleases[i] = { ...rec, status: 'archived', storedFilename: archName };
            }
          }
        }

        createdRecord = {
          id: releaseId,
          platform,
          version: finalVersion,
          filename: safeFileName,
          storedFilename,
          size: sizeStr,
          sizeBytes: totalBytes,
          sha256,
          releaseNotes,
          releaseDate: formattedReleaseDate,
          uploadedAt: nowIso,
          publishedAt: publishMode === 'publish' ? nowIso : undefined,
          status: publishMode === 'publish' ? 'live' : 'draft',
          externalUrl: '',
          uploadedBy: actor,
        };

        existingReleases.unshift(createdRecord);
        existingLogs.unshift({
          id: `log-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          action: publishMode === 'publish' ? 'publish' : 'upload_draft',
          platform,
          version: finalVersion,
          filename: safeFileName,
          actor,
          details:
            publishMode === 'publish'
              ? `Published ${platform} v${finalVersion} (${sizeStr}) and archived previous live release.`
              : `Saved ${platform} v${finalVersion} (${sizeStr}) as draft.`,
          timestamp: nowIso,
        });

        draft.websiteConfig = {
          ...current,
          software: {
            ...current.software,
            version: publishMode === 'publish' ? finalVersion : current.software.version,
            releaseDate: publishMode === 'publish' ? formattedReleaseDate : current.software.releaseDate,
            [platform]:
              publishMode === 'publish'
                ? {
                    ...current.software[platform],
                    status: 'live',
                    version: finalVersion,
                    releaseDate: formattedReleaseDate,
                    releaseNotes,
                    filename: safeFileName,
                    size: sizeStr,
                    sha256,
                    externalUrl: '',
                    uploadedAt: nowIso,
                    publishedAt: nowIso,
                  }
                : current.software[platform],
            releases: existingReleases.slice(0, 100),
            activityLogs: existingLogs.slice(0, 100),
          },
          updatedAt: nowIso,
        };

        if (publishMode === 'publish') {
          syncDraftSoftwareUpdateConfig(draft, {
            platform,
            version: finalVersion,
            releaseDate: formattedReleaseDate,
            releaseNotes,
            filename: safeFileName,
            size: sizeStr,
            sha256,
            externalUrl: '',
            forceUpdate: forceUpdateFlag,
            nowIso,
          });
        }
      });

      if (publishMode === 'publish') {
        broadcastPlatformConfigUpdate(nowIso);
      }

      res.json({
        success: true,
        message:
          publishMode === 'publish'
            ? `${platform === 'windows' ? 'Windows' : 'macOS'} v${createdRecord!.version} (${sizeStr}) published live!`
            : `${platform === 'windows' ? 'Windows' : 'macOS'} v${createdRecord!.version} (${sizeStr}) saved as draft.`,
        data: createdRecord,
      });
    });

    writeStream.on('error', (err) => {
      console.error('Software upload write error:', err);
      res.status(500).json({ success: false, message: `Failed to save file: ${err.message}` });
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/website/releases/:platform/status - Change platform availability (live, coming_soon, unavailable)
websiteRouter.post('/website/releases/:platform/status', requireAdminAuth, (req: Request, res: Response) => {
  const platform = req.params.platform as 'windows' | 'macos';
  if (platform !== 'windows' && platform !== 'macos') {
    return res.status(400).json({ success: false, message: 'Platform must be "windows" or "macos".' });
  }

  const nextStatus = req.body?.status as PlatformReleaseStatus;
  if (!['live', 'coming_soon', 'unavailable'].includes(nextStatus)) {
    return res.status(400).json({ success: false, message: 'Invalid status value.' });
  }

  try {
    ensureReleaseDir();
    const nowIso = new Date().toISOString();
    const actor = String((req as any).adminUser || 'admin');

    db.update((draft: any) => {
      const current = getMergedWebsiteConfig();
      const plat = current.software[platform];
      const existingReleases: SoftwareReleaseRecord[] = Array.isArray(current.software.releases)
        ? [...current.software.releases]
        : [];
      const existingLogs: SoftwareActivityLog[] = Array.isArray(current.software.activityLogs)
        ? [...current.software.activityLogs]
        : [];

      let nextPlat = { ...plat, status: nextStatus };

      if (nextStatus === 'unavailable') {
        // Move active installer into secure archive storage and archive active release records
        if (plat.filename) {
          const activePath = path.join(RELEASE_DIR, plat.filename);
          const archName = `removed-${Date.now()}-${plat.filename}`;
          if (fs.existsSync(activePath)) {
            moveFileSafe(activePath, path.join(ARCHIVE_DIR, archName));
          }
          for (let i = 0; i < existingReleases.length; i++) {
            if (existingReleases[i].platform === platform && existingReleases[i].status === 'live') {
              existingReleases[i] = {
                ...existingReleases[i],
                status: 'archived',
                storedFilename: fs.existsSync(path.join(ARCHIVE_DIR, archName))
                  ? archName
                  : existingReleases[i].storedFilename,
              };
            }
          }
        }
        nextPlat.externalUrl = '';
      }

      const actionType =
        nextStatus === 'coming_soon' ? 'coming_soon' : nextStatus === 'unavailable' ? 'remove' : 'publish';

      existingLogs.unshift({
        id: `log-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        action: actionType,
        platform,
        version: plat.version || current.software.version || '2.5.0',
        filename: plat.filename || '—',
        actor,
        details:
          nextStatus === 'coming_soon'
            ? `Marked ${platform} platform as Coming Soon (files retained).`
            : nextStatus === 'unavailable'
            ? `Removed ${platform} download from website (installer archived safely).`
            : `Set ${platform} platform status to Live.`,
        timestamp: nowIso,
      });

      draft.websiteConfig = {
        ...current,
        software: {
          ...current.software,
          [platform]: nextPlat,
          releases: existingReleases,
          activityLogs: existingLogs.slice(0, 100),
        },
        updatedAt: nowIso,
      };
    });

    broadcastPlatformConfigUpdate(nowIso);

    return res.json({
      success: true,
      message: `${platform === 'windows' ? 'Windows' : 'macOS'} status updated to "${nextStatus}".`,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/website/releases/:id/restore - Restore / Republish an archived or draft release
websiteRouter.post('/website/releases/:id/restore', requireAdminAuth, (req: Request, res: Response) => {
  try {
    ensureReleaseDir();
    const releaseId = req.params.id;
    const nowIso = new Date().toISOString();
    const actor = String((req as any).adminUser || 'admin');
    let restored: SoftwareReleaseRecord | null = null;
    let errorMsg: string | null = null;

    db.update((draft: any) => {
      const current = getMergedWebsiteConfig();
      const existingReleases: SoftwareReleaseRecord[] = Array.isArray(current.software.releases)
        ? [...current.software.releases]
        : [];
      const existingLogs: SoftwareActivityLog[] = Array.isArray(current.software.activityLogs)
        ? [...current.software.activityLogs]
        : [];

      const targetIdx = existingReleases.findIndex((r) => r.id === releaseId);
      if (targetIdx === -1) {
        errorMsg = 'Release record not found.';
        return;
      }

      const target = existingReleases[targetIdx];
      const platform = target.platform;
      const archPath = path.join(ARCHIVE_DIR, target.storedFilename || target.filename);
      const activePath = path.join(RELEASE_DIR, target.filename);

      if (!target.externalUrl && !fs.existsSync(archPath) && !fs.existsSync(activePath)) {
        errorMsg = `Installer file "${target.filename}" not found in archive storage.`;
        return;
      }

      // Archive current live release for this platform
      for (let i = 0; i < existingReleases.length; i++) {
        const rec = existingReleases[i];
        if (rec.id !== target.id && rec.platform === platform && rec.status === 'live') {
          const prevPath = path.join(RELEASE_DIR, rec.filename);
          const backupName = `archived-${Date.now()}-${rec.filename}`;
          if (fs.existsSync(prevPath)) {
            moveFileSafe(prevPath, path.join(ARCHIVE_DIR, backupName));
          }
          existingReleases[i] = { ...rec, status: 'archived', storedFilename: backupName };
        }
      }

      // Copy/restore archived file into RELEASE_DIR
      if (fs.existsSync(archPath)) {
        fs.copyFileSync(archPath, activePath);
      }

      restored = {
        ...target,
        status: 'live',
        publishedAt: nowIso,
      };
      existingReleases[targetIdx] = restored;

      existingLogs.unshift({
        id: `log-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        action: 'restore',
        platform,
        version: target.version,
        filename: target.filename,
        actor,
        details: `Restored and republished ${platform} v${target.version} (${target.filename}).`,
        timestamp: nowIso,
      });

      draft.websiteConfig = {
        ...current,
        software: {
          ...current.software,
          version: target.version,
          releaseDate: target.releaseDate,
          [platform]: {
            ...current.software[platform],
            status: 'live',
            version: target.version,
            releaseDate: target.releaseDate,
            releaseNotes: target.releaseNotes || '',
            filename: target.filename,
            size: target.size,
            sha256: target.sha256,
            externalUrl: target.externalUrl || '',
            uploadedAt: target.uploadedAt,
            publishedAt: nowIso,
          },
          releases: existingReleases,
          activityLogs: existingLogs.slice(0, 100),
        },
        updatedAt: nowIso,
      };

      syncDraftSoftwareUpdateConfig(draft, {
        platform,
        version: target.version,
        releaseDate: target.releaseDate,
        releaseNotes: target.releaseNotes || '',
        filename: target.filename,
        size: target.size,
        sha256: target.sha256,
        externalUrl: target.externalUrl || '',
        nowIso,
      });
    });

    if (errorMsg) {
      return res.status(404).json({ success: false, message: errorMsg });
    }

    broadcastPlatformConfigUpdate(nowIso);

    return res.json({
      success: true,
      message: `Restored and published v${restored!.version} (${restored!.filename})!`,
      data: restored,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/website/releases/:id - Explicit permanent delete of archived or draft release
websiteRouter.delete('/website/releases/:id', requireAdminAuth, (req: Request, res: Response) => {
  try {
    const releaseId = req.params.id;
    const nowIso = new Date().toISOString();
    const actor = String((req as any).adminUser || 'admin');
    let errorMsg: string | null = null;
    let deletedRec: SoftwareReleaseRecord | null = null;

    db.update((draft: any) => {
      const current = getMergedWebsiteConfig();
      const existingReleases: SoftwareReleaseRecord[] = Array.isArray(current.software.releases)
        ? [...current.software.releases]
        : [];
      const existingLogs: SoftwareActivityLog[] = Array.isArray(current.software.activityLogs)
        ? [...current.software.activityLogs]
        : [];

      const targetIdx = existingReleases.findIndex((r) => r.id === releaseId);
      if (targetIdx === -1) {
        errorMsg = 'Release record not found.';
        return;
      }

      const target = existingReleases[targetIdx];
      if (target.status === 'live') {
        errorMsg = 'Cannot permanently delete a live release. Remove it from the website first.';
        return;
      }

      const archPath = path.join(ARCHIVE_DIR, target.storedFilename || target.filename);
      if (fs.existsSync(archPath)) {
        try { fs.unlinkSync(archPath); } catch {}
      }

      deletedRec = target;
      existingReleases.splice(targetIdx, 1);

      existingLogs.unshift({
        id: `log-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        action: 'delete_permanent',
        platform: target.platform,
        version: target.version,
        filename: target.filename,
        actor,
        details: `Permanently deleted ${target.status} release ${target.platform} v${target.version} (${target.filename}).`,
        timestamp: nowIso,
      });

      draft.websiteConfig = {
        ...current,
        software: {
          ...current.software,
          releases: existingReleases,
          activityLogs: existingLogs.slice(0, 100),
        },
        updatedAt: nowIso,
      };
    });

    if (errorMsg) {
      return res.status(400).json({ success: false, message: errorMsg });
    }

    return res.json({
      success: true,
      message: `Permanently deleted ${deletedRec!.filename}.`,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/website/config - Get current website configuration
websiteRouter.get('/website/config', (req: Request, res: Response) => {
  try {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json({ success: true, data: getMergedWebsiteConfig() });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/subscriptions/plans - Unified subscription pricing & features (Website + Study Space + Gateway)
websiteRouter.get('/subscriptions/plans', (_req: Request, res: Response) => {
  try {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const data = db.get() as any;
    const unified = resolveUnifiedPlans(data);
    res.json({
      success: true,
      plans: unified.plans,
      annualDiscountPercent: unified.annualDiscountPercent,
      pricing: unified.pricing,
      updatedAt: data?.websiteConfig?.pricingUpdatedAt || data?.adminPlatformConfig?._pricingUpdatedAt || null,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/subscriptions/plans - Single Admin endpoint updating Website, Study Space, and Payment Gateway atomically
websiteRouter.put('/subscriptions/plans', requireAdminAuth, (req: Request, res: Response) => {
  try {
    const { plans, pricing, annualDiscountPercent } = req.body || {};
    if (!Array.isArray(plans) && (!pricing || typeof pricing !== 'object')) {
      return res.status(400).json({ success: false, message: 'plans array or pricing object is required.' });
    }

    let result: ReturnType<typeof applyUnifiedSubscriptionUpdate> | null = null;
    db.update((draft: any) => {
      result = applyUnifiedSubscriptionUpdate(draft, { plans, pricing, annualDiscountPercent });
    });

    if (result) {
      broadcastPlatformConfigUpdate((result as any).updatedAt);
    }

    res.json({
      success: true,
      message: 'Subscription plans updated across Website, Study Space & Razorpay Gateway.',
      ...(result || {}),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/website/status - Public current website operating status
websiteRouter.get('/website/status', (_req: Request, res: Response) => {
  const cfg = getMergedWebsiteConfig();
  const status = ['live', 'coming_soon', 'maintenance'].includes(cfg.websiteStatus)
    ? cfg.websiteStatus
    : 'live';
  res.json({
    success: true,
    status,
    updatedAt: cfg.websiteStatusUpdatedAt || null,
    updatedBy: cfg.websiteStatusUpdatedBy || null,
  });
});

// PUT /api/website/status - Admin-only update of website operating mode
websiteRouter.put('/website/status', requireAdminAuth, (req: Request, res: Response) => {
  try {
    const requestedStatus = String(req.body?.status || '').trim();
    if (!['live', 'coming_soon', 'maintenance'].includes(requestedStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid website status. Must be "live", "coming_soon", or "maintenance".',
      });
    }

    const updatedAt = new Date().toISOString();
    const updatedBy = (req as any).adminUser || 'admin';
    const current = getMergedWebsiteConfig();
    const updated = {
      ...current,
      websiteStatus: requestedStatus,
      websiteStatusUpdatedAt: updatedAt,
      websiteStatusUpdatedBy: updatedBy,
    };

    db.update((draft: any) => {
      draft.websiteConfig = updated;
    });

    res.json({
      success: true,
      status: requestedStatus,
      updatedAt,
      updatedBy,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/website/config - Update website configuration from Admin Panel
websiteRouter.put('/website/config', requireAdminAuth, (req: Request, res: Response) => {
  try {
    let broadcastAt: string | null = null;
    const updated = db.update((draft: any) => {
      const current = getMergedWebsiteConfig();
      const body = req.body || {};
      const nextBody = { ...body };
      delete nextBody.pricing; // Keep unified pricing synced via applyUnifiedSubscriptionUpdate when provided
      const nowIso = new Date().toISOString();
      draft.websiteConfig = {
        ...current,
        ...nextBody,
        socialLinks: {
          ...current.socialLinks,
          ...(body.socialLinks || {}),
        },
        software: {
          ...current.software,
          ...(body.software || {}),
          windows: { ...current.software.windows, ...(body.software?.windows || {}) },
          macos: { ...current.software.macos, ...(body.software?.macos || {}) },
        },
        updatedAt: nowIso,
      };
      if (body.software) {
        const winPlat = draft.websiteConfig.software.windows;
        const macPlat = draft.websiteConfig.software.macos;
        const primaryVer = normalizeSemverTag(
          body.software.version || winPlat?.version || macPlat?.version || current.software.version
        );
        if (draft.softwareUpdateConfig) {
          draft.softwareUpdateConfig.currentVersion = primaryVer;
          draft.softwareUpdateConfig.minRequiredVersion = primaryVer;
        }
        if (draft.adminPlatformConfig && typeof draft.adminPlatformConfig === 'object') {
          draft.adminPlatformConfig = {
            ...draft.adminPlatformConfig,
            softwareUpdate: {
              ...(draft.adminPlatformConfig.softwareUpdate || {}),
              ...(draft.softwareUpdateConfig || {}),
              currentVersion: primaryVer,
              minRequiredVersion: primaryVer,
            },
            _savedAt: nowIso,
          };
        }
        broadcastAt = broadcastAt || nowIso;
      }
      if (body.pricing && typeof body.pricing === 'object') {
        const synced = applyUnifiedSubscriptionUpdate(draft, { pricing: body.pricing });
        broadcastAt = synced.updatedAt;
      }
    }) as any;
    if (broadcastAt) {
      broadcastPlatformConfigUpdate(broadcastAt);
    }
    res.json({
      success: true,
      message: 'Website configuration updated successfully',
      data: getMergedWebsiteConfig(),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/website/contact - Contact / Footer / Demo enquiry submission
websiteRouter.post('/website/contact', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, role, purpose, inquiryType, subject, source, message } = req.body;
    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required.' });
    }

    const now = new Date().toISOString();
    const resolvedType = inquiryType || purpose || subject || 'General Inquiry';
    const resolvedSource =
      source || (subject === 'Footer Quick Enquiry' ? 'Footer Quick Enquiry' : 'Contact Page');

    const newInquiry = {
      id: `inq-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      name: String(name).trim(),
      email: String(email).trim(),
      phone: phone ? String(phone).trim() : '',
      role: role || 'Aspirant',
      inquiryType: resolvedType,
      purpose: resolvedType,
      source: resolvedSource,
      message: message ? String(message).trim() : '',
      submittedAt: now,
      timestamp: now,
      status: 'pending',
    };

    let savedViaPg = false;
    if (isPostgresReachable()) {
      try {
        await insertWebsiteInquiryInPostgres(newInquiry);
        const draft = db.get() as any;
        if (!draft.websiteInquiries) draft.websiteInquiries = [];
        draft.websiteInquiries.unshift(newInquiry);
        savedViaPg = true;
      } catch (pgErr) {
        setPostgresReachable(false);
        console.warn('⚠️ Postgres enquiry insert failed, falling back to local DB:', (pgErr as any)?.message || pgErr);
      }
    }
    if (!savedViaPg) {
      db.update((draft: any) => {
        if (!draft.websiteInquiries) {
          draft.websiteInquiries = [];
        }
        draft.websiteInquiries.unshift(newInquiry);
      });
    }

    res.json({
      success: true,
      message: 'Thank you! Your inquiry has been received. Our academic team will reach out within 24 hours.',
      inquiryId: newInquiry.id,
      data: newInquiry,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/website/inquiries - Admin review of website inquiries
websiteRouter.get('/website/inquiries', async (req: Request, res: Response) => {
  try {
    let inquiries: any[] = [];
    let loadedViaPg = false;
    if (isPostgresReachable()) {
      try {
        inquiries = await fetchWebsiteInquiriesFromPostgres();
        (db.get() as any).websiteInquiries = inquiries;
        loadedViaPg = true;
      } catch (pgErr) {
        setPostgresReachable(false);
        console.warn('⚠️ Postgres enquiry fetch failed, falling back to local DB:', (pgErr as any)?.message || pgErr);
      }
    }
    if (!loadedViaPg) {
      const data = db.get() as any;
      inquiries = data.websiteInquiries || [];
    }
    res.json({ success: true, data: inquiries });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/website/inquiries/:id - Update inquiry status (pending / contacted / resolved)
websiteRouter.patch('/website/inquiries/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { status } = req.body;
    if (!['pending', 'contacted', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const updatedAt = new Date().toISOString();
    let updatedItem: any = null;
    let updatedViaPg = false;
    if (isPostgresReachable()) {
      try {
        updatedItem = await updateWebsiteInquiryStatusInPostgres(id, status, updatedAt);
        const list = (db.get() as any).websiteInquiries || [];
        const idx = list.findIndex((i: any) => i.id === id);
        if (idx !== -1 && updatedItem) list[idx] = updatedItem;
        updatedViaPg = true;
      } catch (pgErr) {
        setPostgresReachable(false);
        console.warn('⚠️ Postgres enquiry update failed, falling back to local DB:', (pgErr as any)?.message || pgErr);
      }
    }
    if (!updatedViaPg) {
      db.update((draft: any) => {
        if (!draft.websiteInquiries) return;
        const idx = draft.websiteInquiries.findIndex((i: any) => i.id === id);
        if (idx !== -1) {
          draft.websiteInquiries[idx] = {
            ...draft.websiteInquiries[idx],
            status,
            updatedAt,
          };
          updatedItem = draft.websiteInquiries[idx];
        }
      });
    }

    if (!updatedItem) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }

    res.json({ success: true, data: updatedItem });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/website/inquiries/:id - Delete an inquiry
websiteRouter.delete('/website/inquiries/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    let removed = false;
    let deletedViaPg = false;
    if (isPostgresReachable()) {
      try {
        removed = await deleteWebsiteInquiryInPostgres(id);
        const draft = db.get() as any;
        if (draft.websiteInquiries) {
          draft.websiteInquiries = draft.websiteInquiries.filter((i: any) => i.id !== id);
        }
        deletedViaPg = true;
      } catch (pgErr) {
        setPostgresReachable(false);
        console.warn('⚠️ Postgres enquiry delete failed, falling back to local DB:', (pgErr as any)?.message || pgErr);
      }
    }
    if (!deletedViaPg) {
      db.update((draft: any) => {
        if (!draft.websiteInquiries) return;
        const before = draft.websiteInquiries.length;
        draft.websiteInquiries = draft.websiteInquiries.filter((i: any) => i.id !== id);
        removed = draft.websiteInquiries.length < before;
      });
    }

    if (!removed) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }

    res.json({ success: true, message: 'Inquiry deleted.' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});
