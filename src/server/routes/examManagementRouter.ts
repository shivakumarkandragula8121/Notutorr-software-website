import { Router, Request, Response } from 'express';
import { requireAdminAuth } from '../middleware/adminAuth';
import { examManagementStore } from '../services/examManagementStore';
import { broadcastPlatformConfigUpdate } from './authRouter';

export const examManagementRouter = Router();

// GET /api/exams — Public read endpoint for student app, registration, login & switcher
examManagementRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const allKnown = await examManagementStore.listExams({
      includeDisabled: true,
      includeArchived: false,
    });
    const enabledExams = allKnown.filter((e) => e.isEnabled && !e.isArchived);
    return res.json({
      success: true,
      exams: enabledExams,
      allExams: allKnown,
      updatedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('Failed to list public examinations:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load examinations.' });
  }
});

// GET /api/exams/admin — Full administrative list with linked student & content counts
examManagementRouter.get('/admin', requireAdminAuth, async (_req: Request, res: Response) => {
  try {
    const exams = await examManagementStore.listAdminExamsWithCounts();
    return res.json({
      success: true,
      exams,
    });
  } catch (err: any) {
    console.error('Failed to list admin examinations:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load examinations.' });
  }
});

// POST /api/exams/admin — Add a new examination
examManagementRouter.post('/admin', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    const exam = await examManagementStore.createExam(req.body || {}, actor);
    broadcastPlatformConfigUpdate(new Date().toISOString());
    return res.status(201).json({
      success: true,
      exam,
      message: `${exam.code} examination created successfully.`,
    });
  } catch (err: any) {
    return res
      .status(err?.status || 500)
      .json({ success: false, message: err?.message || 'Failed to create examination.' });
  }
});

// PUT /api/exams/admin/:id — Edit an existing examination
examManagementRouter.put('/admin/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    const exam = await examManagementStore.updateExam(req.params.id, req.body || {}, actor);
    broadcastPlatformConfigUpdate(new Date().toISOString());
    return res.json({
      success: true,
      exam,
      message: `${exam.code} updated successfully.`,
    });
  } catch (err: any) {
    return res
      .status(err?.status || 500)
      .json({ success: false, message: err?.message || 'Failed to update examination.' });
  }
});

// PATCH /api/exams/admin/:id/status — Toggle ON / OFF
examManagementRouter.patch('/admin/:id/status', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    const isEnabled = Boolean(req.body?.isEnabled);
    const exam = await examManagementStore.setExamStatus(req.params.id, isEnabled, actor);
    broadcastPlatformConfigUpdate(new Date().toISOString());
    return res.json({
      success: true,
      exam,
      message: `${exam.code} turned ${exam.isEnabled ? 'ON' : 'OFF'}.`,
    });
  } catch (err: any) {
    return res
      .status(err?.status || 500)
      .json({ success: false, message: err?.message || 'Failed to update status.' });
  }
});

// POST /api/exams/admin/:id/restore — Restore an archived examination
examManagementRouter.post('/admin/:id/restore', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    const exam = await examManagementStore.restoreExam(req.params.id, actor);
    broadcastPlatformConfigUpdate(new Date().toISOString());
    return res.json({
      success: true,
      exam,
      message: `${exam.code} restored and set to ON.`,
    });
  } catch (err: any) {
    return res
      .status(err?.status || 500)
      .json({ success: false, message: err?.message || 'Failed to restore examination.' });
  }
});

// DELETE /api/exams/admin/:id — Safe archival or permanent delete (only when zero student/content records exist)
examManagementRouter.delete('/admin/:id', requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const actor = (req as any).adminUser || 'admin';
    const mode =
      req.query?.mode === 'permanent'
        ? 'permanent'
        : req.query?.mode === 'archive'
          ? 'archive'
          : 'auto';
    const result = await examManagementStore.deleteOrArchiveExam(req.params.id, mode, actor);
    broadcastPlatformConfigUpdate(new Date().toISOString());
    return res.json({
      success: true,
      ...result,
      message:
        result.action === 'archived'
          ? `${result.exam.code} archived & deactivated safely (${result.linkedStudentCount} student records and ${result.linkedContentCount} content items preserved).`
          : `${result.exam.code} permanently deleted.`,
    });
  } catch (err: any) {
    return res
      .status(err?.status || 500)
      .json({ success: false, message: err?.message || 'Failed to delete examination.' });
  }
});
