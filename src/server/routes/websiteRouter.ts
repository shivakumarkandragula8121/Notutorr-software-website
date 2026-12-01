import crypto from 'crypto';
import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { db } from '../database/db';

export const websiteRouter = Router();

const RELEASE_DIR = path.resolve(process.cwd(), 'Notutorr Software Version');
const DEFAULT_WIN_FILENAME = 'Notutorr-Setup-2.5.0.exe';
const DEFAULT_MAC_FILENAME = 'Notutorr-Study-Space-v2.5.0-macOS-Universal.zip';

function ensureReleaseDir() {
  if (!fs.existsSync(RELEASE_DIR)) {
    fs.mkdirSync(RELEASE_DIR, { recursive: true });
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
  const winPath = path.join(RELEASE_DIR, DEFAULT_WIN_FILENAME);
  const macPath = path.join(RELEASE_DIR, DEFAULT_MAC_FILENAME);
  const winMeta = getFileMeta(winPath);
  const macMeta = getFileMeta(macPath);

  return {
    heroTagline: 'Version 2.5.0 Released · Standalone Desktop Software',
    heroHeadline: 'UPSC preparation, reimagined.',
    heroSubheadline:
      'A distraction-free desktop operating space developed for civil services aspirants. Structured Notutorr binders, daily editorial analysis, 15-year past papers, and a 24/7 AI syllabus mentor.',
    announcementTicker:
      'UPSC CSE 2027 Master Strategy Session & 15-Year Question Bank updated with model answers.',
    socialLinks: {
      instagram: 'https://instagram.com/notutorr',
      facebook: 'https://facebook.com/notutorr',
      youtube: 'https://youtube.com/@notutorr',
      whatsapp: 'https://whatsapp.com/channel/notutorr',
      telegram: 'https://t.me/notutorr',
      twitter: '',
      linkedin: '',
    },
    pricing: {
      annualDiscountPercent: 20,
      free: { price: 0, annualPrice: 0, label: 'Free Tier' },
      basic: { price: 149, annualPrice: 1428, label: 'Basic Tier' },
      pro: { price: 499, annualPrice: 4788, label: 'Pro Tier' },
      officer: { price: 999, annualPrice: 9588, label: 'Officer Tier' },
    },
    software: {
      version: '2.5.0',
      releaseDate: 'November 28, 2026',
      channel: 'Stable Enterprise',
      windows: {
        filename: DEFAULT_WIN_FILENAME,
        size: winMeta ? winMeta.sizeStr : '147.1 MB',
        sha256: winMeta
          ? winMeta.sha256
          : 'AC00B5AC8270019CE5B4E939092B0EF6ECD4A8F8748A184AA8D03CFDB431ECB5',
        externalUrl: '',
        uploadedAt: winMeta ? winMeta.uploadedAt : '',
      },
      macos: {
        filename: DEFAULT_MAC_FILENAME,
        size: macMeta ? macMeta.sizeStr : '15.7 MB',
        sha256: macMeta
          ? macMeta.sha256
          : '5737748BDCE86DAF6F423993CCAE1A22A8ADCD0B1DA9CE5A21DFE17836416B5D',
        externalUrl: '',
        uploadedAt: macMeta ? macMeta.uploadedAt : '',
      },
    },
  };
}

function getMergedWebsiteConfig() {
  const data = db.get() as any;
  const defaults = getDefaultWebsiteConfig();
  const saved = data.websiteConfig || {};

  return {
    ...defaults,
    ...saved,
    socialLinks: {
      ...defaults.socialLinks,
      ...(saved.socialLinks || {}),
    },
    pricing: {
      ...defaults.pricing,
      ...(saved.pricing || {}),
      free: { ...defaults.pricing.free, ...(saved.pricing?.free || {}) },
      basic: { ...defaults.pricing.basic, ...(saved.pricing?.basic || {}) },
      pro: { ...defaults.pricing.pro, ...(saved.pricing?.pro || {}) },
      officer: { ...defaults.pricing.officer, ...(saved.pricing?.officer || {}) },
    },
    software: {
      ...defaults.software,
      ...(saved.software || {}),
      windows: { ...defaults.software.windows, ...(saved.software?.windows || {}) },
      macos: { ...defaults.software.macos, ...(saved.software?.macos || {}) },
    },
  };
}

// GET /api/download/info - Live metadata for downloads
websiteRouter.get('/download/info', (req: Request, res: Response) => {
  const cfg = getMergedWebsiteConfig();
  const winFilename = cfg.software.windows.filename || DEFAULT_WIN_FILENAME;
  const macFilename = cfg.software.macos.filename || DEFAULT_MAC_FILENAME;
  const winPath = path.join(RELEASE_DIR, winFilename);
  const macPath = path.join(RELEASE_DIR, macFilename);
  const winMeta = getFileMeta(winPath);
  const macMeta = getFileMeta(macPath);

  res.setHeader('Cache-Control', 'public, max-age=60');
  res.json({
    success: true,
    version: cfg.software.version || '2.5.0',
    releaseDate: cfg.software.releaseDate || 'November 28, 2026',
    channel: cfg.software.channel || 'Stable Enterprise',
    windows: {
      available: Boolean(winMeta) || Boolean(cfg.software.windows.externalUrl),
      filename: winFilename,
      size: winMeta ? winMeta.sizeStr : cfg.software.windows.size,
      sha256: cfg.software.windows.sha256 || (winMeta ? winMeta.sha256 : ''),
      architecture: 'x64 (64-bit)',
      minOS: 'Windows 10 / 11 (64-bit)',
      externalUrl: cfg.software.windows.externalUrl || '',
      uploadedAt: cfg.software.windows.uploadedAt || '',
      downloadUrl: cfg.software.windows.externalUrl || '/api/download/windows',
    },
    macos: {
      available: Boolean(macMeta) || Boolean(cfg.software.macos.externalUrl),
      filename: macFilename,
      size: macMeta ? macMeta.sizeStr : cfg.software.macos.size,
      sha256: cfg.software.macos.sha256 || (macMeta ? macMeta.sha256 : ''),
      architecture: 'Universal (Apple Silicon M1/M2/M3/M4 & Intel x64)',
      minOS: 'macOS 12 Monterey or later',
      externalUrl: cfg.software.macos.externalUrl || '',
      uploadedAt: cfg.software.macos.uploadedAt || '',
      downloadUrl: cfg.software.macos.externalUrl || '/api/download/macos',
    },
    systemRequirements: {
      ram: '4 GB minimum (8 GB recommended)',
      disk: '500 MB free space',
      display: '1280x800 resolution or higher',
      offlineSupport: 'Full offline access with local JSON database',
    },
  });
});

// GET /api/download/windows - Direct download Windows installer
websiteRouter.get('/download/windows', (req: Request, res: Response) => {
  const cfg = getMergedWebsiteConfig();
  if (cfg.software.windows.externalUrl) {
    return res.redirect(cfg.software.windows.externalUrl);
  }
  const winFilename = cfg.software.windows.filename || DEFAULT_WIN_FILENAME;
  const winPath = path.join(RELEASE_DIR, winFilename);
  if (fs.existsSync(winPath)) {
    res.download(winPath, winFilename);
  } else {
    res.status(404).json({
      success: false,
      message: 'Windows setup package is not uploaded yet. Upload it from the Admin Panel.',
    });
  }
});

// GET /api/download/macos - Direct download macOS Universal package
websiteRouter.get('/download/macos', (req: Request, res: Response) => {
  const cfg = getMergedWebsiteConfig();
  if (cfg.software.macos.externalUrl) {
    return res.redirect(cfg.software.macos.externalUrl);
  }
  const macFilename = cfg.software.macos.filename || DEFAULT_MAC_FILENAME;
  const macPath = path.join(RELEASE_DIR, macFilename);
  if (fs.existsSync(macPath)) {
    res.download(macPath, macFilename);
  } else {
    res.status(404).json({
      success: false,
      message: 'macOS universal package is not uploaded yet. Upload it from the Admin Panel.',
    });
  }
});

// POST /api/website/upload-software/:platform - Stream binary installer file upload from Admin Panel
websiteRouter.post('/website/upload-software/:platform', (req: Request, res: Response) => {
  const platform = req.params.platform as 'windows' | 'macos';
  if (platform !== 'windows' && platform !== 'macos') {
    return res.status(400).json({ success: false, message: 'Platform must be "windows" or "macos".' });
  }

  try {
    ensureReleaseDir();
    const rawName = (req.headers['x-file-name'] as string) || '';
    const version = (req.headers['x-version'] as string) || '';
    const fallbackName = platform === 'windows' ? DEFAULT_WIN_FILENAME : DEFAULT_MAC_FILENAME;
    const safeFileName = path.basename(decodeURIComponent(rawName || fallbackName)).replace(/[^a-zA-Z0-9._-]/g, '_');

    if (!safeFileName) {
      return res.status(400).json({ success: false, message: 'Invalid filename.' });
    }

    const targetPath = path.join(RELEASE_DIR, safeFileName);
    const writeStream = fs.createWriteStream(targetPath);
    const hash = crypto.createHash('sha256');
    let totalBytes = 0;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      hash.update(chunk);
    });

    req.pipe(writeStream);

    writeStream.on('finish', () => {
      const sha256 = hash.digest('hex').toUpperCase();
      const sizeStr = formatMB(totalBytes);
      const uploadedAt = new Date().toISOString();

      db.update((draft: any) => {
        const current = getMergedWebsiteConfig();
        draft.websiteConfig = {
          ...current,
          software: {
            ...current.software,
            version: version || current.software.version,
            releaseDate: new Date().toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            }),
            [platform]: {
              ...current.software[platform],
              filename: safeFileName,
              size: sizeStr,
              sha256,
              externalUrl: '',
              uploadedAt,
            },
          },
          updatedAt: uploadedAt,
        };
      });

      res.json({
        success: true,
        message: `${platform === 'windows' ? 'Windows' : 'macOS'} installer "${safeFileName}" (${sizeStr}) uploaded successfully!`,
        data: {
          platform,
          filename: safeFileName,
          size: sizeStr,
          sha256,
          uploadedAt,
          version: version || getMergedWebsiteConfig().software.version,
        },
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

// GET /api/website/config - Get current website configuration
websiteRouter.get('/website/config', (req: Request, res: Response) => {
  try {
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json({ success: true, data: getMergedWebsiteConfig() });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/website/config - Update website configuration from Admin Panel
websiteRouter.put('/website/config', (req: Request, res: Response) => {
  try {
    const updated = db.update((draft: any) => {
      const current = getMergedWebsiteConfig();
      const body = req.body || {};
      draft.websiteConfig = {
        ...current,
        ...body,
        socialLinks: {
          ...current.socialLinks,
          ...(body.socialLinks || {}),
        },
        pricing: {
          ...current.pricing,
          ...(body.pricing || {}),
        },
        software: {
          ...current.software,
          ...(body.software || {}),
          windows: { ...current.software.windows, ...(body.software?.windows || {}) },
          macos: { ...current.software.macos, ...(body.software?.macos || {}) },
        },
        updatedAt: new Date().toISOString(),
      };
    }) as any;
    res.json({
      success: true,
      message: 'Website configuration updated successfully',
      data: updated.websiteConfig,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/website/contact - Contact / Footer / Demo enquiry submission
websiteRouter.post('/website/contact', (req: Request, res: Response) => {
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
      id: `inq-${Date.now()}`,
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

    db.update((draft: any) => {
      if (!draft.websiteInquiries) {
        draft.websiteInquiries = [];
      }
      draft.websiteInquiries.unshift(newInquiry);
    });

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
websiteRouter.get('/website/inquiries', (req: Request, res: Response) => {
  try {
    const data = db.get() as any;
    const inquiries = data.websiteInquiries || [];
    res.json({ success: true, data: inquiries });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/website/inquiries/:id - Update inquiry status (pending / contacted / resolved)
websiteRouter.patch('/website/inquiries/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['pending', 'contacted', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    let updatedItem: any = null;
    db.update((draft: any) => {
      if (!draft.websiteInquiries) return;
      const idx = draft.websiteInquiries.findIndex((i: any) => i.id === id);
      if (idx !== -1) {
        draft.websiteInquiries[idx] = {
          ...draft.websiteInquiries[idx],
          status,
          updatedAt: new Date().toISOString(),
        };
        updatedItem = draft.websiteInquiries[idx];
      }
    });

    if (!updatedItem) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }

    res.json({ success: true, data: updatedItem });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/website/inquiries/:id - Delete an inquiry
websiteRouter.delete('/website/inquiries/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    let removed = false;
    db.update((draft: any) => {
      if (!draft.websiteInquiries) return;
      const before = draft.websiteInquiries.length;
      draft.websiteInquiries = draft.websiteInquiries.filter((i: any) => i.id !== id);
      removed = draft.websiteInquiries.length < before;
    });

    if (!removed) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }

    res.json({ success: true, message: 'Inquiry deleted.' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});
