import { Router, Request, Response } from 'express';
import { db } from '../database/db';
import { requireAdminAuth } from '../middleware/adminAuth';
import { broadcastPlatformConfigUpdate } from './authRouter';
import { SoftwareReleaseItem, SoftwareFeedbackItem } from '../../types/admin';

export function isReleaseDateReached(releaseDateStr?: string): boolean {
  const raw = String(releaseDateStr || '').trim();
  if (!raw) return true;

  // Exact ISO timestamp with time portion
  if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
    const t = Date.parse(raw);
    return Number.isNaN(t) ? true : Date.now() >= t;
  }

  // Calendar date like "2026-12-25" or "December 25, 2026"
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return true;

  const targetStart = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
    0,
    0,
    0,
    0
  ).getTime();
  return Date.now() >= targetStart;
}

export const softwareUpdatesRouter = Router();

// GET software status, real platform downloads, scheduled release gate & live sync metadata
softwareUpdatesRouter.get('/', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const data = db.get() as any;
  const webSoft = data?.websiteConfig?.software || {};
  const win = webSoft.windows || {};
  const mac = webSoft.macos || {};
  const updCfg = data.softwareUpdateConfig || {};

  const winReleaseDate = win.releaseDate || webSoft.releaseDate || updCfg.currentReleaseDate || '';
  const macReleaseDate = mac.releaseDate || webSoft.releaseDate || updCfg.currentReleaseDate || '';

  res.json({
    success: true,
    data: {
      config: updCfg,
      feedback: data.softwareFeedback || [],
      sync: {
        syncRevision: updCfg.syncRevision || null,
        lastSyncedAt: updCfg.lastSyncedAt || null,
        note: updCfg.lastSyncNote || '',
      },
      platforms: {
        windows: {
          status: win.status || 'unavailable',
          version: String(win.version || updCfg.currentVersion || '2.5.0').replace(/^v/i, ''),
          filename: win.filename || 'Notutorr-Setup-2.5.0.exe',
          size: win.size || '—',
          sha256: win.sha256 || '',
          releaseNotes: win.releaseNotes || '',
          releaseDate: winReleaseDate,
          releaseDateReached: isReleaseDateReached(winReleaseDate),
          publishedAt: win.publishedAt || win.uploadedAt || '',
          downloadUrl:
            win.status === 'live' ? win.externalUrl || '/api/download/windows' : null,
        },
        macos: {
          status: mac.status || 'unavailable',
          version: String(mac.version || updCfg.currentVersion || '2.5.0').replace(/^v/i, ''),
          filename: mac.filename || 'Notutorr-Study-Space-v2.5.0-macOS-Universal.zip',
          size: mac.size || '—',
          sha256: mac.sha256 || '',
          releaseNotes: mac.releaseNotes || '',
          releaseDate: macReleaseDate,
          releaseDateReached: isReleaseDateReached(macReleaseDate),
          publishedAt: mac.publishedAt || mac.uploadedAt || '',
          downloadUrl:
            mac.status === 'live' ? mac.externalUrl || '/api/download/macos' : null,
        },
      },
    },
  });
});

// POST /api/software-updates/sync — Push small content/config changes to all connected Web Apps & Desktop apps
softwareUpdatesRouter.post('/sync', requireAdminAuth, (req: Request, res: Response) => {
  const nowIso = new Date().toISOString();
  const syncRevision = `sync-${Date.now()}`;
  const note = String(req.body?.note || 'Platform content & configuration sync').trim();
  const actor = String((req as any).adminUser || 'admin');

  db.update((draft: any) => {
    if (!draft.softwareUpdateConfig) {
      draft.softwareUpdateConfig = {};
    }
    draft.softwareUpdateConfig.lastSyncedAt = nowIso;
    draft.softwareUpdateConfig.syncRevision = syncRevision;
    draft.softwareUpdateConfig.lastSyncNote = note;

    if (draft.websiteConfig && typeof draft.websiteConfig === 'object') {
      draft.websiteConfig.updatedAt = nowIso;
      if (draft.websiteConfig.software && Array.isArray(draft.websiteConfig.software.activityLogs)) {
        draft.websiteConfig.software.activityLogs.unshift({
          id: `log-${Date.now()}`,
          action: 'sync',
          platform: 'windows',
          version: String(draft.softwareUpdateConfig.currentVersion || draft.websiteConfig.software.version || '2.5.0').replace(/^v/i, ''),
          filename: 'Web App & Desktop Software',
          actor,
          details: `Synced live changes across connected Web Apps and Desktop Softwares (${note}).`,
          timestamp: nowIso,
        });
        draft.websiteConfig.software.activityLogs = draft.websiteConfig.software.activityLogs.slice(0, 100);
      }
    }

    draft.adminPlatformConfig = {
      ...(draft.adminPlatformConfig || {}),
      softwareUpdate: {
        ...((draft.adminPlatformConfig && draft.adminPlatformConfig.softwareUpdate) || {}),
        ...draft.softwareUpdateConfig,
      },
      _savedAt: nowIso,
      _syncRevision: syncRevision,
    };
  });

  broadcastPlatformConfigUpdate(nowIso, {
    kind: 'sync',
    revision: syncRevision,
    message: note,
  });

  res.json({
    success: true,
    syncRevision,
    lastSyncedAt: nowIso,
    message: 'Live changes synced to all connected Web Apps and Desktop Softwares!',
  });
});

// PATCH toggle force update switch & target version/releaseDate/message (Admin-protected)
softwareUpdatesRouter.patch('/force', requireAdminAuth, (req: Request, res: Response) => {
  const { forceUpdateEnabled, minRequiredVersion, message, releaseDate } = req.body || {};
  const nowIso = new Date().toISOString();
  const forcePublishId = `force-${Date.now()}`;

  db.update((draft: any) => {
    const nextEnabled =
      typeof forceUpdateEnabled === 'boolean'
        ? forceUpdateEnabled
        : !draft.softwareUpdateConfig.forceUpdateEnabled;
    draft.softwareUpdateConfig.forceUpdateEnabled = nextEnabled;
    if (minRequiredVersion && String(minRequiredVersion).trim()) {
      const cleanVer = String(minRequiredVersion).trim().replace(/^v/i, '');
      draft.softwareUpdateConfig.minRequiredVersion = cleanVer;
      draft.softwareUpdateConfig.currentVersion = cleanVer;
    }
    if (typeof message === 'string' && message.trim()) {
      draft.softwareUpdateConfig.forceUpdateMessage = message.trim();
    }
    if (typeof releaseDate === 'string' && releaseDate.trim()) {
      draft.softwareUpdateConfig.currentReleaseDate = releaseDate.trim();
      if (draft.websiteConfig?.software) {
        draft.websiteConfig.software.releaseDate = releaseDate.trim();
        if (draft.websiteConfig.software.windows) {
          draft.websiteConfig.software.windows.releaseDate = releaseDate.trim();
        }
        if (draft.websiteConfig.software.macos) {
          draft.websiteConfig.software.macos.releaseDate = releaseDate.trim();
        }
      }
    }
    draft.softwareUpdateConfig.forcePublishId = forcePublishId;

    if (draft.adminPlatformConfig && typeof draft.adminPlatformConfig === 'object') {
      draft.adminPlatformConfig = {
        ...draft.adminPlatformConfig,
        softwareUpdate: {
          ...(draft.adminPlatformConfig.softwareUpdate || {}),
          ...draft.softwareUpdateConfig,
        },
        _savedAt: nowIso,
      };
    }
  });

  broadcastPlatformConfigUpdate(nowIso, {
    kind: 'force_update',
    revision: forcePublishId,
  });

  const cfg = (db.get() as any).softwareUpdateConfig;
  res.json({
    success: true,
    forceUpdateEnabled: cfg.forceUpdateEnabled,
    minRequiredVersion: cfg.minRequiredVersion,
    releaseDate: cfg.currentReleaseDate,
    message: cfg.forceUpdateMessage,
  });
});

// POST deploy a new software release (Admin-protected)
softwareUpdatesRouter.post('/release', requireAdminAuth, (req: Request, res: Response) => {
  const body = req.body as SoftwareReleaseItem;
  if (!body.version || !body.title) {
    return res.status(400).json({ success: false, message: 'Version and title are required.' });
  }

  const nowIso = new Date().toISOString();
  const normalizedVer = String(body.version).trim().replace(/^v/i, '');

  const newRelease: SoftwareReleaseItem = {
    ...body,
    id: body.id || `rel-${Date.now()}`,
    version: normalizedVer,
    releaseDate: nowIso,
    isCurrentLive: true,
    downloadCount: 0,
    installCount: 0,
    activeUsersCount: 0,
    adoptionPercentage: 0,
  };

  db.update((draft: any) => {
    draft.softwareUpdateConfig.releases.forEach((r: any) => {
      r.isCurrentLive = false;
    });
    draft.softwareUpdateConfig.releases.unshift(newRelease);
    draft.softwareUpdateConfig.currentVersion = newRelease.version;
    draft.softwareUpdateConfig.minRequiredVersion = newRelease.version;
    draft.softwareUpdateConfig.currentBuildNumber = newRelease.buildNumber;
    draft.softwareUpdateConfig.currentReleaseDate = newRelease.releaseDate;
    if (draft.adminPlatformConfig && typeof draft.adminPlatformConfig === 'object') {
      draft.adminPlatformConfig = {
        ...draft.adminPlatformConfig,
        softwareUpdate: {
          ...(draft.adminPlatformConfig.softwareUpdate || {}),
          ...draft.softwareUpdateConfig,
        },
        _savedAt: nowIso,
      };
    }
  });

  broadcastPlatformConfigUpdate(nowIso);
  res.status(201).json({ success: true, data: newRelease });
});

// POST submit feedback or bug report from desktop client
softwareUpdatesRouter.post('/feedback', (req: Request, res: Response) => {
  const body = req.body as SoftwareFeedbackItem;
  if (!body.title || !body.description) {
    return res.status(400).json({ success: false, message: 'Title and description are required.' });
  }

  const newFeedback: SoftwareFeedbackItem = {
    ...body,
    id: `fb-${Date.now()}`,
    submittedAt: new Date().toISOString(),
    status: 'Investigating',
  };

  db.update((draft) => {
    draft.softwareFeedback.unshift(newFeedback);
  });

  res.status(201).json({ success: true, data: newFeedback });
});

// PATCH update feedback status or admin response (Admin-protected)
softwareUpdatesRouter.patch('/feedback/:id', requireAdminAuth, (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, adminResponse } = req.body;

  let updated: SoftwareFeedbackItem | null = null;
  db.update((draft) => {
    const idx = draft.softwareFeedback.findIndex((f) => f.id === id);
    if (idx !== -1) {
      if (status) draft.softwareFeedback[idx].status = status;
      if (adminResponse !== undefined) draft.softwareFeedback[idx].adminResponse = adminResponse;
      updated = draft.softwareFeedback[idx];
    }
  });

  if (!updated) return res.status(404).json({ success: false, message: 'Feedback not found' });
  res.json({ success: true, data: updated });
});
