import { Router, Request, Response } from 'express';
import { db } from '../database/db';
import { AdminMockTest } from '../../types/admin';
import { paginateList } from '../utils/pagination';

export const testSeriesRouter = Router();

// GET all mock tests
testSeriesRouter.get('/', (req: Request, res: Response) => {
  const { category, prelimsType, year } = req.query;
  let list = db.get().testSeries;

  if (category) {
    list = list.filter((t) => t.category === String(category));
  }
  if (prelimsType) {
    list = list.filter((t) => t.prelimsType === String(prelimsType));
  }
  if (year) {
    list = list.filter((t) => String(t.year) === String(year));
  }

  res.json({
    success: true,
    ...paginateList(list, req.query),
  });
});

// GET test series taxonomy
testSeriesRouter.get('/taxonomy', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: db.get().testTaxonomy,
  });
});

// PUT update test series taxonomy
testSeriesRouter.put('/taxonomy', (req: Request, res: Response) => {
  const nextTaxonomy = req.body;
  if (!nextTaxonomy || !Array.isArray(nextTaxonomy.years)) {
    return res.status(400).json({ success: false, message: 'Invalid test taxonomy payload' });
  }

  db.update((draft) => {
    draft.testTaxonomy = nextTaxonomy;
  });

  res.json({
    success: true,
    message: 'Test series taxonomy saved successfully',
    data: db.get().testTaxonomy,
  });
});

// POST add new mock test
testSeriesRouter.post('/', (req: Request, res: Response) => {
  const body = req.body as AdminMockTest;
  if (!body.title) {
    return res.status(400).json({ success: false, message: 'Test title is required.' });
  }

  const newId = body.id || `mock-${Date.now()}`;
  const newTest: AdminMockTest = {
    ...body,
    id: newId,
    createdAt: new Date().toISOString(),
  };

  db.update((draft) => {
    draft.testSeries.unshift(newTest);
  });

  res.status(201).json({ success: true, data: newTest });
});

// PUT update mock test
testSeriesRouter.put('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;

  let updated: AdminMockTest | null = null;
  db.update((draft) => {
    const idx = draft.testSeries.findIndex((t) => t.id === id);
    if (idx !== -1) {
      draft.testSeries[idx] = { ...draft.testSeries[idx], ...updates };
      updated = draft.testSeries[idx];
    }
  });

  if (!updated) return res.status(404).json({ success: false, message: 'Mock test not found' });
  res.json({ success: true, data: updated });
});

// DELETE mock test
testSeriesRouter.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  let deleted = false;
  db.update((draft) => {
    const initialLen = draft.testSeries.length;
    draft.testSeries = draft.testSeries.filter((t) => t.id !== id);
    if (draft.testSeries.length !== initialLen) deleted = true;
  });

  if (!deleted) return res.status(404).json({ success: false, message: 'Mock test not found' });
  res.json({ success: true, message: `Mock test ${id} deleted successfully` });
});
