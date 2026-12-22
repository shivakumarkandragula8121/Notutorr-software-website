import { Router, Request, Response } from 'express';
import { db } from '../database/db';
import { AdminPYQItem } from '../../types/admin';
import { paginateList } from '../utils/pagination';

export const pyqsRouter = Router();

// GET all PYQ questions
pyqsRouter.get('/', (req: Request, res: Response) => {
  const { category, prelimsType, year, paper, subject, examId } = req.query;
  let list = db.get().pyqs;

  if (examId && examId !== 'all') {
    const target = String(examId).toUpperCase();
    list = list.filter((p) => String(p.examId || 'UPSC_CSE').toUpperCase() === target);
  }
  if (category) {
    list = list.filter((p) => (p.category || p.examType) === String(category));
  }
  if (prelimsType) {
    list = list.filter((p) => p.prelimsType === String(prelimsType));
  }
  if (year) {
    list = list.filter((p) => String(p.year) === String(year));
  }
  if (paper) {
    list = list.filter((p) => p.paper === String(paper));
  }
  if (subject) {
    list = list.filter((p) => p.subject === String(subject));
  }

  res.json({
    success: true,
    ...paginateList(list, req.query),
  });
});

// GET taxonomy (papers, subjects, topics, years)
pyqsRouter.get('/taxonomy', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: db.get().pyqTaxonomy,
  });
});

// PUT update dynamic taxonomy (add/delete paper, subject, topic, year)
pyqsRouter.put('/taxonomy', (req: Request, res: Response) => {
  const nextTaxonomy = req.body;
  if (!nextTaxonomy || !Array.isArray(nextTaxonomy.years)) {
    return res.status(400).json({ success: false, message: 'Invalid taxonomy payload' });
  }

  db.update((draft) => {
    draft.pyqTaxonomy = nextTaxonomy;
  });

  res.json({
    success: true,
    message: 'PYQ taxonomy saved successfully',
    data: db.get().pyqTaxonomy,
  });
});

// POST add new PYQ question
pyqsRouter.post('/', (req: Request, res: Response) => {
  const body = req.body as AdminPYQItem;
  if (!body.questionText) {
    return res.status(400).json({ success: false, message: 'Question prompt is required.' });
  }

  const newId = body.id || `pyq-${Date.now()}`;
  const newPyq: AdminPYQItem = {
    ...body,
    id: newId,
    createdAt: new Date().toISOString(),
  };

  db.update((draft) => {
    draft.pyqs.unshift(newPyq);
  });

  res.status(201).json({ success: true, data: newPyq });
});

// PUT update PYQ question
pyqsRouter.put('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;

  let updated: AdminPYQItem | null = null;
  db.update((draft) => {
    const idx = draft.pyqs.findIndex((p) => p.id === id);
    if (idx !== -1) {
      draft.pyqs[idx] = { ...draft.pyqs[idx], ...updates, updatedAt: new Date().toISOString() };
      updated = draft.pyqs[idx];
    }
  });

  if (!updated) return res.status(404).json({ success: false, message: 'Question not found' });
  res.json({ success: true, data: updated });
});

// DELETE all PYQ questions (clear archive)
pyqsRouter.delete('/', (_req: Request, res: Response) => {
  db.update((draft) => {
    draft.pyqs = [];
  });
  res.json({ success: true, message: 'All PYQ questions cleared successfully' });
});

// DELETE PYQ question
pyqsRouter.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  let deleted = false;
  db.update((draft) => {
    const initialLen = draft.pyqs.length;
    draft.pyqs = draft.pyqs.filter((p) => p.id !== id);
    if (draft.pyqs.length !== initialLen) deleted = true;
  });

  if (!deleted) return res.status(404).json({ success: false, message: 'Question not found' });
  res.json({ success: true, message: `Question ${id} deleted successfully` });
});
