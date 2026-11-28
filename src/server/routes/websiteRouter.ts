import crypto from 'crypto';
import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { db } from '../database/db';

export const websiteRouter = Router();

const RELEASE_DIR = path.resolve(process.cwd(), 'Notutorr Software Version');
const WIN_INSTALLER = path.join(RELEASE_DIR, 'Notutorr-Setup-2.5.0.exe');
const MAC_BUNDLE = path.join(RELEASE_DIR, 'Notutorr-Study-Space-v2.5.0-macOS-Universal.zip');

function getFileChecksum(filePath: string): string {
  try {
    if (!fs.existsSync(filePath)) return '';
    const fileBuffer = fs.readFileSync(filePath);
    return crypto.createHash('sha256').update(fileBuffer).digest('hex').toUpperCase();
  } catch {
    return '';
  }
}

// GET /api/download/info - Live metadata for downloads
websiteRouter.get('/download/info', (req: Request, res: Response) => {
  const winExists = fs.existsSync(WIN_INSTALLER);
  const macExists = fs.existsSync(MAC_BUNDLE);

  const winSize = winExists ? `${(fs.statSync(WIN_INSTALLER).size / (1024 * 1024)).toFixed(1)} MB` : '147.1 MB';
  const macSize = macExists ? `${(fs.statSync(MAC_BUNDLE).size / (1024 * 1024)).toFixed(1)} MB` : '15.7 MB';
  const winSha256 = winExists ? getFileChecksum(WIN_INSTALLER) : 'AC00B5AC8270019CE5B4E939092B0EF6ECD4A8F8748A184AA8D03CFDB431ECB5';
  const macSha256 = macExists ? getFileChecksum(MAC_BUNDLE) : '5737748BDCE86DAF6F423993CCAE1A22A8ADCD0B1DA9CE5A21DFE17836416B5D';

  res.json({
    success: true,
    version: '2.5.0',
    releaseDate: 'November 28, 2026',
    channel: 'Stable Enterprise',
    windows: {
      available: winExists,
      filename: 'Notutorr-Setup-2.5.0.exe',
      size: winSize,
      sha256: winSha256,
      architecture: 'x64 (64-bit)',
      minOS: 'Windows 10 / 11 (64-bit)',
      downloadUrl: '/api/download/windows',
    },
    macos: {
      available: macExists,
      filename: 'Notutorr-Study-Space-v2.5.0-macOS-Universal.zip',
      size: macSize,
      sha256: macSha256,
      architecture: 'Universal (Apple Silicon M1/M2/M3/M4 & Intel x64)',
      minOS: 'macOS 12 Monterey or later',
      downloadUrl: '/api/download/macos',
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
  if (fs.existsSync(WIN_INSTALLER)) {
    res.download(WIN_INSTALLER, 'Notutorr-Setup-2.5.0.exe');
  } else {
    res.status(404).json({
      success: false,
      message: 'Windows setup package is currently compiling. Please check back in a moment.',
    });
  }
});

// GET /api/download/macos - Direct download macOS Universal package
websiteRouter.get('/download/macos', (req: Request, res: Response) => {
  if (fs.existsSync(MAC_BUNDLE)) {
    res.download(MAC_BUNDLE, 'Notutorr-Study-Space-v2.5.0-macOS-Universal.zip');
  } else {
    res.status(404).json({
      success: false,
      message: 'macOS universal package is currently compiling. Please check back in a moment.',
    });
  }
});

// GET /api/website/config - Get current website configuration
websiteRouter.get('/website/config', (req: Request, res: Response) => {
  try {
    const data = db.get() as any;
    const config = data.websiteConfig || {
      heroTagline: 'Version 2.5.0 Released · Standalone Desktop Software',
      heroHeadline: 'UPSC preparation, reimagined.',
      heroSubheadline: 'A distraction-free desktop operating space for civil services aspirants. Structured Notion-style binders, daily editorial analysis, 15-year past papers, and an intelligent 24/7 syllabus mentor.',
      announcementTicker: 'UPSC CSE 2027 Master Strategy Session & 15-Year Question Bank updated with model answers.',
      stats: {
        activeAspirants: '14,200+',
        notesAuthored: '1.2M+',
        practiceQuestions: '45,000+',
        satisfactionRate: '99.4%',
      },
      pricing: {
        essential: { price: 99, period: '/month', label: 'Essential Plan' },
        pro: { price: 299, period: '/month', label: 'Pro Plan' },
        premium: { price: 499, period: '/month', label: 'Premium Officer Plan' },
      },
    };
    res.json({ success: true, data: config });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/website/config - Update website configuration from Admin Panel
websiteRouter.put('/website/config', (req: Request, res: Response) => {
  try {
    const updated = db.update((draft: any) => {
      draft.websiteConfig = {
        ...(draft.websiteConfig || {}),
        ...req.body,
        updatedAt: new Date().toISOString(),
      };
    }) as any;
    res.json({ success: true, message: 'Website configuration updated successfully', data: updated.websiteConfig });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/website/contact - Contact / Demo request submission
websiteRouter.post('/website/contact', (req: Request, res: Response) => {
  try {
    const { name, email, phone, purpose, message } = req.body;
    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required.' });
    }

    const newInquiry = {
      id: `inq-${Date.now()}`,
      name,
      email,
      phone: phone || '',
      purpose: purpose || 'General Inquiry',
      message: message || '',
      submittedAt: new Date().toISOString(),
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
