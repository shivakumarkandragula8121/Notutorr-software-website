import { Router, Request, Response } from 'express';
import { db } from '../database/db';
import { AdminAspirantUser, AspirantCustomNotification } from '../../types/admin';
import { paginateList } from '../utils/pagination';

export const aspirantsRouter = Router();

// GET all aspirants
aspirantsRouter.get('/', (req: Request, res: Response) => {
  const { plan, mentorship, status, q } = req.query;
  let list = db.get().aspirants;

  if (plan && plan !== 'all') {
    list = list.filter((a) => (a.membership?.plan || 'Free').toLowerCase() === String(plan).toLowerCase());
  }

  if (mentorship && mentorship !== 'all') {
    if (mentorship === 'joined') list = list.filter((a) => a.personalMentorship?.hasJoined);
    else if (mentorship === 'notJoined') list = list.filter((a) => !a.personalMentorship?.hasJoined);
  }

  if (status && status !== 'all') {
    list = list.filter((a) => (a.adminControls?.accountStatus || 'Active') === status);
  }

  if (q) {
    const term = String(q).toLowerCase();
    list = list.filter(
      (a) =>
        (a.name || '').toLowerCase().includes(term) ||
        (a.email || '').toLowerCase().includes(term) ||
        (a.phone || '').includes(term) ||
        (a.id || '').toLowerCase().includes(term) ||
        (a.upscCseDetails?.optionalSubject || '').toLowerCase().includes(term)
    );
  }

  res.json({
    success: true,
    activeCandidateName: db.get().activeCandidateName,
    ...paginateList(list, req.query),
  });
});

// GET single aspirant by id
aspirantsRouter.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const aspirant = db.get().aspirants.find((a) => a.id === id);
  if (!aspirant) {
    return res.status(404).json({ success: false, message: `Aspirant ${id} not found` });
  }
  res.json({ success: true, data: aspirant });
});

// POST register new aspirant
aspirantsRouter.post('/', (req: Request, res: Response) => {
  const body = req.body as AdminAspirantUser;
  if (!body.name || !body.email) {
    return res.status(400).json({ success: false, message: 'Name and email are required.' });
  }

  const randomSuffix = Math.floor(10000 + Math.random() * 90000);
  const newId = body.id || `ASP-2027-${randomSuffix}`;

  const newAspirant: AdminAspirantUser = {
    ...body,
    id: newId,
    sNo: db.get().aspirants.length + 1,
    avatarUrl: body.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    enrolledDate: body.enrolledDate || new Date().toISOString().split('T')[0],
  };

  db.update((draft) => {
    draft.aspirants.unshift(newAspirant);
    draft.activeCandidateName = newAspirant.name; // Automatically bind as active candidate
  });

  res.status(201).json({ success: true, data: newAspirant });
});

// PUT update aspirant
aspirantsRouter.put('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;

  let updated: AdminAspirantUser | null = null;
  db.update((draft) => {
    const idx = draft.aspirants.findIndex((a) => a.id === id);
    if (idx !== -1) {
      draft.aspirants[idx] = {
        ...draft.aspirants[idx],
        ...updates,
      };
      updated = draft.aspirants[idx];
    }
  });

  if (!updated) {
    return res.status(404).json({ success: false, message: `Aspirant ${id} not found` });
  }
  res.json({ success: true, data: updated });
});

// PATCH plan override
aspirantsRouter.patch('/:id/plan', (req: Request, res: Response) => {
  const { id } = req.params;
  const { plan } = req.body;
  if (!plan) return res.status(400).json({ success: false, message: 'Plan is required' });

  let updated: AdminAspirantUser | null = null;
  db.update((draft) => {
    const idx = draft.aspirants.findIndex((a) => a.id === id);
    if (idx !== -1) {
      draft.aspirants[idx].membership.plan = plan;
      updated = draft.aspirants[idx];
    }
  });

  if (!updated) return res.status(404).json({ success: false, message: 'Not found' });
  res.json({ success: true, data: updated });
});

// PATCH toggle auto-subscription
aspirantsRouter.patch('/:id/auto-sub', (req: Request, res: Response) => {
  const { id } = req.params;
  const { autoSubscription } = req.body;

  let updated: AdminAspirantUser | null = null;
  db.update((draft) => {
    const idx = draft.aspirants.findIndex((a) => a.id === id);
    if (idx !== -1) {
      const current = draft.aspirants[idx].membership.autoSubscription;
      draft.aspirants[idx].membership.autoSubscription = typeof autoSubscription === 'boolean' ? autoSubscription : !current;
      updated = draft.aspirants[idx];
    }
  });

  if (!updated) return res.status(404).json({ success: false, message: 'Not found' });
  res.json({ success: true, data: updated });
});

// PATCH toggle mentorship
aspirantsRouter.patch('/:id/mentorship', (req: Request, res: Response) => {
  const { id } = req.params;
  const { hasJoined, assignedMentorName, mentorshipBatch } = req.body;

  let updated: AdminAspirantUser | null = null;
  db.update((draft) => {
    const idx = draft.aspirants.findIndex((a) => a.id === id);
    if (idx !== -1) {
      const currentJoined = draft.aspirants[idx].personalMentorship?.hasJoined || false;
      const nextJoined = typeof hasJoined === 'boolean' ? hasJoined : !currentJoined;

      draft.aspirants[idx].personalMentorship = {
        ...draft.aspirants[idx].personalMentorship,
        hasJoined: nextJoined,
        assignedMentorName: nextJoined ? assignedMentorName || 'Dr. Vikas Divyakirti' : undefined,
        mentorshipBatch: nextJoined ? mentorshipBatch || '2027 Officer Guidance Batch' : undefined,
      };
      updated = draft.aspirants[idx];
    }
  });

  if (!updated) return res.status(404).json({ success: false, message: 'Not found' });
  res.json({ success: true, data: updated });
});

// POST send custom notification to specific aspirant
aspirantsRouter.post('/:id/notification', (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, message, imageUrl, linkUrl } = req.body;
  if (!title || !message) {
    return res.status(400).json({ success: false, message: 'Title and message are required.' });
  }

  const notif: AspirantCustomNotification = {
    id: `notif-${Date.now()}`,
    title,
    message,
    imageUrl,
    linkUrl,
    sentAt: new Date().toISOString(),
    status: 'Delivered',
  };

  let found = false;
  db.update((draft) => {
    const idx = draft.aspirants.findIndex((a) => a.id === id);
    if (idx !== -1) {
      if (!draft.aspirants[idx].customNotificationsSent) {
        draft.aspirants[idx].customNotificationsSent = [];
      }
      draft.aspirants[idx].customNotificationsSent.unshift(notif);
      found = true;
    }
  });

  if (!found) return res.status(404).json({ success: false, message: 'Not found' });
  res.status(201).json({ success: true, data: notif });
});

// DELETE aspirant
aspirantsRouter.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  let deleted = false;
  db.update((draft) => {
    const initialLen = draft.aspirants.length;
    draft.aspirants = draft.aspirants.filter((a) => a.id !== id);
    if (draft.aspirants.length !== initialLen) {
      deleted = true;
    }
  });

  if (!deleted) return res.status(404).json({ success: false, message: 'Not found' });
  res.json({ success: true, message: `Aspirant ${id} deleted successfully` });
});

// GET export CSV
aspirantsRouter.get('/export/csv', (_req: Request, res: Response) => {
  const list = db.get().aspirants || [];
  const csvCell = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const headers = ['S.No', 'ID', 'Name', 'Email', 'Phone', 'City', 'State', 'Degree', 'Plan', 'AutoSub', 'Mentorship'];
  const rows = list.map((a, idx) => [
    a.sNo ?? idx + 1,
    csvCell(a.id),
    csvCell(a.name),
    csvCell(a.email),
    csvCell(a.phone),
    csvCell(a.address?.city),
    csvCell(a.address?.state),
    csvCell(a.education?.degree),
    csvCell(a.membership?.plan || 'Free'),
    a.membership?.autoSubscription ? 'ON' : 'OFF',
    a.personalMentorship?.hasJoined ? 'Joined' : 'Not Joined',
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="notutorr_aspirants_database.csv"');
  res.send(csv);
});
