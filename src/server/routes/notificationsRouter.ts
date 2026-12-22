import { Router, Request, Response } from 'express';
import { db } from '../database/db';
import { AdminUPSCNotification } from '../../types/admin';
import { broadcastPlatformConfigUpdate } from './authRouter';

export const notificationsRouter = Router();

// GET all circular notifications
notificationsRouter.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    total: db.get().notifications.length,
    data: db.get().notifications,
  });
});

// POST add new circular notification
notificationsRouter.post('/', (req: Request, res: Response) => {
  const body = req.body as AdminUPSCNotification;
  if (!body.title) {
    return res.status(400).json({ success: false, message: 'Notification title is required' });
  }

  const newNotif: AdminUPSCNotification = {
    ...body,
    id: body.id || `notif-${Date.now()}`,
    date: body.date || new Date().toISOString().split('T')[0],
    isActive: typeof body.isActive === 'boolean' ? body.isActive : true,
  };

  db.update((draft) => {
    draft.notifications.unshift(newNotif);
  });
  broadcastPlatformConfigUpdate(new Date().toISOString());

  res.status(201).json({ success: true, data: newNotif });
});

// DELETE circular notification
notificationsRouter.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  let deleted = false;
  db.update((draft) => {
    const initialLen = draft.notifications.length;
    draft.notifications = draft.notifications.filter((n) => n.id !== id);
    if (draft.notifications.length !== initialLen) deleted = true;
  });

  if (!deleted) return res.status(404).json({ success: false, message: 'Not found' });
  broadcastPlatformConfigUpdate(new Date().toISOString());
  res.json({ success: true, message: `Notification ${id} deleted successfully` });
});
