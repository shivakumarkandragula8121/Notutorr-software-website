import { Router, Request, Response } from 'express';
import { db } from '../database/db';
import { AdminNewsCapsule } from '../../types/admin';
import { paginateList } from '../utils/pagination';

export const currentAffairsRouter = Router();

// GET all current affairs
currentAffairsRouter.get('/', (req: Request, res: Response) => {
  const { date, paper, subject } = req.query;
  let list = db.get().currentAffairs;

  if (date) {
    list = list.filter((c) => c.date === String(date));
  }
  if (paper && paper !== 'all') {
    list = list.filter((c) => c.gsPaper === String(paper));
  }
  if (subject && subject !== 'all') {
    list = list.filter((c) => c.subject === String(subject));
  }

  res.json({
    success: true,
    ...paginateList(list, req.query),
  });
});

// GET single current affair
currentAffairsRouter.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const item = db.get().currentAffairs.find((c) => c.id === id);
  if (!item) return res.status(404).json({ success: false, message: 'Current affair not found' });
  res.json({ success: true, data: item });
});

// POST add new current affair (from 4-sided curved rectangular box)
currentAffairsRouter.post('/', (req: Request, res: Response) => {
  const body = req.body as AdminNewsCapsule;
  if (!body.title) {
    return res.status(400).json({ success: false, message: 'Article title is required.' });
  }

  const newId = body.id || `ca-${Date.now()}`;
  const newItem: AdminNewsCapsule = {
    ...body,
    id: newId,
    serialNumber: body.serialNumber || db.get().currentAffairs.length + 1,
    createdAt: new Date().toISOString(),
    isPublished: typeof body.isPublished === 'boolean' ? body.isPublished : true,
  };

  db.update((draft) => {
    draft.currentAffairs.unshift(newItem);
  });

  res.status(201).json({ success: true, data: newItem });
});

// PUT update current affair
currentAffairsRouter.put('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;

  let updated: AdminNewsCapsule | null = null;
  db.update((draft) => {
    const idx = draft.currentAffairs.findIndex((c) => c.id === id);
    if (idx !== -1) {
      draft.currentAffairs[idx] = { ...draft.currentAffairs[idx], ...updates };
      updated = draft.currentAffairs[idx];
    }
  });

  if (!updated) return res.status(404).json({ success: false, message: 'Not found' });
  res.json({ success: true, data: updated });
});

// DELETE current affair
currentAffairsRouter.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  let deleted = false;
  db.update((draft) => {
    const initialLen = draft.currentAffairs.length;
    draft.currentAffairs = draft.currentAffairs.filter((c) => c.id !== id);
    if (draft.currentAffairs.length !== initialLen) deleted = true;
  });

  if (!deleted) return res.status(404).json({ success: false, message: 'Not found' });
  res.json({ success: true, message: `Current affair ${id} deleted successfully` });
});
