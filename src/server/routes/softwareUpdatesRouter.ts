import { Router, Request, Response } from 'express';
import { db } from '../database/db';
import { SoftwareReleaseItem, SoftwareFeedbackItem } from '../../types/admin';

export const softwareUpdatesRouter = Router();

// GET software status & telemetry
softwareUpdatesRouter.get('/', (req: Request, res: Response) => {
  const data = db.get();
  res.json({
    success: true,
    data: {
      config: data.softwareUpdateConfig,
      feedback: data.softwareFeedback,
    },
  });
});

// PATCH toggle force update switch
softwareUpdatesRouter.patch('/force', (req: Request, res: Response) => {
  const { forceUpdateEnabled, message } = req.body;

  db.update((draft) => {
    draft.softwareUpdateConfig.forceUpdateEnabled =
      typeof forceUpdateEnabled === 'boolean'
        ? forceUpdateEnabled
        : !draft.softwareUpdateConfig.forceUpdateEnabled;
    if (message) {
      draft.softwareUpdateConfig.forceUpdateMessage = message;
    }
  });

  res.json({
    success: true,
    forceUpdateEnabled: db.get().softwareUpdateConfig.forceUpdateEnabled,
    message: db.get().softwareUpdateConfig.forceUpdateMessage,
  });
});

// POST deploy a new software release
softwareUpdatesRouter.post('/release', (req: Request, res: Response) => {
  const body = req.body as SoftwareReleaseItem;
  if (!body.version || !body.title) {
    return res.status(400).json({ success: false, message: 'Version and title are required.' });
  }

  const newRelease: SoftwareReleaseItem = {
    ...body,
    id: body.id || `rel-${Date.now()}`,
    releaseDate: new Date().toISOString(),
    isCurrentLive: true,
    downloadCount: 0,
    installCount: 0,
    activeUsersCount: 0,
    adoptionPercentage: 0,
  };

  db.update((draft) => {
    draft.softwareUpdateConfig.releases.forEach((r) => {
      r.isCurrentLive = false;
    });
    draft.softwareUpdateConfig.releases.unshift(newRelease);
    draft.softwareUpdateConfig.currentVersion = newRelease.version;
    draft.softwareUpdateConfig.currentBuildNumber = newRelease.buildNumber;
    draft.softwareUpdateConfig.currentReleaseDate = newRelease.releaseDate;
  });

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

// PATCH update feedback status or admin response
softwareUpdatesRouter.patch('/feedback/:id', (req: Request, res: Response) => {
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
