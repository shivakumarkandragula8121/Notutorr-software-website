import { Router, Request, Response } from 'express';
import { requireAdminAuth } from '../middleware/adminAuth';
import { getOptionalStudentId } from './studentAuthRouter';
import { focusTimerStore } from '../services/focusTimerStore';
import type { FocusSessionPhase } from '../../types/focusTimer';

export const focusTimerRouter = Router();

// GET /api/focus-timer/config — Student + Admin runtime timer payload
focusTimerRouter.get('/config', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const [adminConfig, userSettings, stats] = await Promise.all([
      focusTimerStore.getAdminConfig(),
      focusTimerStore.getUserSettings(userId),
      focusTimerStore.getUserStatsAndHistory(userId),
    ]);
    res.json({
      success: true,
      adminConfig,
      userSettings,
      summary: stats.summary,
      recentHistory: stats.recentHistory,
    });
  } catch (err: any) {
    console.error('GET /api/focus-timer/config error:', err);
    res.status(500).json({ success: false, message: 'Failed to load Focus Timer configuration.' });
  }
});

// PUT /api/focus-timer/settings — Save student's own timer settings (never touches admin defaults)
focusTimerRouter.put('/settings', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const userSettings = await focusTimerStore.saveUserSettings(userId, req.body || {});
    res.json({ success: true, userSettings });
  } catch (err: any) {
    const msg = err?.message || 'Failed to save timer settings.';
    const status = msg.includes('disabled by administrator') ? 403 : 400;
    res.status(status).json({ success: false, message: msg });
  }
});

// GET /api/focus-timer/sessions — Student daily summary & session history
focusTimerRouter.get('/sessions', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const stats = await focusTimerStore.getUserStatsAndHistory(userId);
    res.json({ success: true, ...stats });
  } catch (err: any) {
    res.status(500).json({ success: false, message: 'Failed to load study session history.' });
  }
});

// POST /api/focus-timer/sessions — Record a completed or skipped study/break session
focusTimerRouter.post('/sessions', async (req: Request, res: Response) => {
  try {
    const userId = getOptionalStudentId(req);
    const {
      sessionType = 'study',
      startedAt,
      endedAt,
      actualFocusedSeconds = 0,
      completionStatus = 'completed',
    } = req.body || {};

    const validPhase: FocusSessionPhase =
      sessionType === 'short_break' || sessionType === 'long_break' ? sessionType : 'study';

    const session = await focusTimerStore.recordSession({
      userId,
      sessionType: validPhase,
      startedAt: String(startedAt || new Date().toISOString()),
      endedAt: String(endedAt || new Date().toISOString()),
      actualFocusedSeconds: Number(actualFocusedSeconds || 0),
      completionStatus: completionStatus === 'skipped' ? 'skipped' : 'completed',
    });

    const stats = await focusTimerStore.getUserStatsAndHistory(userId);
    res.json({ success: true, session, ...stats });
  } catch (err: any) {
    console.error('POST /api/focus-timer/sessions error:', err);
    res.status(500).json({ success: false, message: 'Failed to record study session.' });
  }
});

// ============================================================================
// ADMIN ENDPOINTS (/api/focus-timer/admin/* — protected by requireAdminAuth)
// ============================================================================

focusTimerRouter.use('/admin', requireAdminAuth);

focusTimerRouter.get('/admin/config', async (_req: Request, res: Response) => {
  try {
    const config = await focusTimerStore.getAdminConfig();
    res.json({ success: true, config });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load admin timer config.' });
  }
});

focusTimerRouter.put('/admin/config', async (req: Request, res: Response) => {
  try {
    const config = await focusTimerStore.saveAdminConfig(req.body || {});
    res.json({ success: true, config });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err?.message || 'Failed to update admin timer config.' });
  }
});

focusTimerRouter.post('/admin/reset', async (_req: Request, res: Response) => {
  try {
    const config = await focusTimerStore.resetAdminConfigToDefaults();
    res.json({ success: true, config });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to reset admin timer config.' });
  }
});
