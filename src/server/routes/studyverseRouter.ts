import { Router, Request, Response } from 'express';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { db } from '../database/db';
import { isSafeMediaUrl, requireStudentAuth, verifyStudentToken } from './studentAuthRouter';
import { requireAdminAuth } from '../middleware/adminAuth';
import { normalizeServerPlanTier } from '../utils/entitlements';
import type { StudyVersePlanTier } from '../../types/studyverse';
import {
  adminDeleteMotivation,
  adminDeleteRoom,
  adminKickParticipant,
  adminModerateMessage,
  adminResolveReport,
  adminSaveAnnouncement,
  adminSaveBadge,
  adminSaveMotivation,
  adminSaveRoom,
  adminUpdateSettings,
  countTodayRoomSessions,
  enterRoomSession,
  exitRoomSession,
  getAdminStudyVerseBundle,
  getLeaderboard,
  getOverviewForStudent,
  getRoomAnalytics,
  getRoomParticipants,
  getSettings,
  getStudentBadges,
  getStudentJourney,
  heartbeatRoomSession,
  isRoomMember,
  listRoomChatMessages,
  listRoomsWithStats,
  postRoomChatMessage,
  recordPomodoroCompletion,
  reportChatMessage,
  resolveEntitlements,
  toggleMessageReaction,
  toggleMotivationFavorite,
  toggleMuteOrBlock,
  updateStudentPrivacy,
} from '../services/studyverseService';

export const studyverseRouter = Router();

// Real-time SSE clients subscribed to StudyVerse updates
interface StreamClient {
  res: Response;
  studentId: string;
  roomId?: string;
}
const streamClients = new Set<StreamClient>();

function broadcastStudyVerseEvent(eventName: string, payload: any, roomId?: string): void {
  const serialized = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of streamClients) {
    if (roomId && client.roomId && client.roomId !== roomId) continue;
    try {
      client.res.write(serialized);
    } catch {
      streamClients.delete(client);
    }
  }
}

async function broadcastCommunitySnapshot(): Promise<void> {
  try {
    const { rooms, communityStats } = await listRoomsWithStats(false);
    broadcastStudyVerseEvent('community_stats', {
      communityStats,
      roomCounts: rooms.map((r) => ({ id: r.id, liveParticipantCount: r.liveParticipantCount, status: r.status })),
    });
  } catch {
    // non-fatal
  }
}

// Allow EventSource with ?token= on /stream before requireStudentAuth, otherwise enforce strict middleware
studyverseRouter.use((req: Request, res: Response, next) => {
  if (req.path.startsWith('/admin')) {
    return requireAdminAuth(req, res, next);
  }
  if (req.path === '/stream' && typeof req.query.token === 'string' && req.query.token.trim()) {
    const session = verifyStudentToken(req.query.token.trim());
    if (session?.sub) {
      (req as any).studentId = session.sub;
      (req as any).studentEmail = session.email;
      return next();
    }
  }
  return requireStudentAuth(req, res, next);
});

// Resolve canonical aspirants.id and subscription plan tier
async function resolveStudentContext(req: Request): Promise<{ studentId: string; planTier: StudyVersePlanTier }> {
  const rawId = String((req as any).studentId || 'aspirant-current');
  const email = String((req as any).studentEmail || '').trim().toLowerCase();

  if (isPostgresEnabled()) {
    try {
      const p = getPool();
      let row: any = null;
      const byId = await p.query(`SELECT id, plan_name FROM public.aspirants WHERE id = $1 LIMIT 1`, [rawId]);
      row = byId.rows[0];
      if (!row && email) {
        const byEmail = await p.query(`SELECT id, plan_name FROM public.aspirants WHERE LOWER(email) = LOWER($1) LIMIT 1`, [email]);
        row = byEmail.rows[0];
      }
      if (!row) {
        const fallbackEmail = email || `${rawId}@notutorr.local`;
        const fallbackName = email ? email.split('@')[0] : 'Aspirant';
        await p.query(
          `INSERT INTO public.aspirants (id, name, phone, email) VALUES ($1,$2,'',$3) ON CONFLICT DO NOTHING`,
          [rawId, fallbackName, fallbackEmail]
        );
        return { studentId: rawId, planTier: 'Free' };
      }
      return {
        studentId: row.id,
        planTier: normalizeServerPlanTier(row.plan_name),
      };
    } catch {
      return { studentId: rawId, planTier: 'Free' };
    }
  }

  const found = db.get().aspirants.find((a: any) => a.id === rawId || (email && String(a.email || '').toLowerCase() === email));
  const rawPlan = found?.membership?.plan || 'Free';
  return {
    studentId: found?.id || rawId,
    planTier: normalizeServerPlanTier(rawPlan),
  };
}

// GET /api/studyverse/stream — Live SSE stream for participant counts, community stats & chat messages
studyverseRouter.get('/stream', async (req: Request, res: Response) => {
  const ctx = await resolveStudentContext(req);
  const roomId = typeof req.query.roomId === 'string' && req.query.roomId.trim() ? req.query.roomId.trim() : undefined;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  (res as any).flushHeaders?.();

  const client: StreamClient = { res, studentId: ctx.studentId, roomId };
  streamClients.add(client);

  const { rooms, communityStats } = await listRoomsWithStats(false);
  res.write(
    `event: community_stats\ndata: ${JSON.stringify({
      communityStats,
      roomCounts: rooms.map((r) => ({ id: r.id, liveParticipantCount: r.liveParticipantCount, status: r.status })),
    })}\n\n`
  );

  const keepAlive = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(keepAlive);
      streamClients.delete(client);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(keepAlive);
    streamClients.delete(client);
  });
});

// GET /api/studyverse/overview — Main StudyVerse state bundle
studyverseRouter.get('/overview', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const data = await getOverviewForStudent(ctx.studentId, ctx.planTier);
    return res.json({ success: true, data });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load StudyVerse overview' });
  }
});

// GET /api/studyverse/rooms/:roomId/participants
studyverseRouter.get('/rooms/:roomId/participants', async (req: Request, res: Response) => {
  try {
    const participants = await getRoomParticipants(req.params.roomId);
    return res.json({ success: true, data: participants });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load participants' });
  }
});

// GET /api/studyverse/rooms/:roomId/analytics
studyverseRouter.get('/rooms/:roomId/analytics', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const settings = await getSettings();
    const ent = resolveEntitlements(settings, ctx.planTier);
    if (!ent.canViewAnalytics) {
      return res.status(403).json({ success: false, message: `Room analytics require an upgraded plan from ${ctx.planTier}.` });
    }
    const analytics = await getRoomAnalytics(req.params.roomId);
    if (!analytics) return res.status(404).json({ success: false, message: 'Study room not found.' });
    return res.json({ success: true, data: analytics });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load room analytics' });
  }
});

// POST /api/studyverse/rooms/:roomId/enter
studyverseRouter.post('/rooms/:roomId/enter', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const settings = await getSettings();
    if (!settings.moduleEnabled) {
      return res.status(503).json({ success: false, message: settings.maintenanceMessage });
    }
    const ent = resolveEntitlements(settings, ctx.planTier);
    if (!ent.canJoinRooms) {
      return res.status(403).json({ success: false, message: 'Joining StudyVerse rooms is restricted for your current plan.' });
    }
    const todayCount = await countTodayRoomSessions(ctx.studentId);
    if (todayCount >= ent.maxDailyRoomSessions) {
      return res.status(403).json({
        success: false,
        message: `You have reached today's ${ent.maxDailyRoomSessions} room session limit on ${ctx.planTier} Plan.`,
      });
    }

    const { subject = 'Polity', bookName = '', activityMode = 'reading', displayName = '', stateName = '' } = req.body || {};
    const result = await enterRoomSession({
      roomId: req.params.roomId,
      studentId: ctx.studentId,
      displayName: String(displayName || ''),
      stateName: String(stateName || ''),
      subject: String(subject || 'Polity').slice(0, 60),
      bookName: String(bookName || '').slice(0, 120),
      activityMode: ['reading', 'writing', 'revising'].includes(activityMode) ? activityMode : 'reading',
    });

    if (result.joinMessage) {
      broadcastStudyVerseEvent('chat_message', result.joinMessage, req.params.roomId);
    }
    await broadcastCommunitySnapshot();
    return res.json({ success: true, data: result.session });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to enter study room' });
  }
});

// POST /api/studyverse/sessions/:sessionId/heartbeat
studyverseRouter.post('/sessions/:sessionId/heartbeat', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const { isInactive = false, subject, bookName, activityMode } = req.body || {};
    const updated = await heartbeatRoomSession({
      sessionId: req.params.sessionId,
      studentId: ctx.studentId,
      isInactive: Boolean(isInactive),
      subject: typeof subject === 'string' ? subject.slice(0, 60) : undefined,
      bookName: typeof bookName === 'string' ? bookName.slice(0, 120) : undefined,
      activityMode: ['reading', 'writing', 'revising'].includes(activityMode) ? activityMode : undefined,
    });
    if (!updated) return res.status(404).json({ success: false, message: 'Active study session not found or expired.' });
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Heartbeat failed' });
  }
});

// POST /api/studyverse/sessions/:sessionId/exit
studyverseRouter.post('/sessions/:sessionId/exit', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const pomodoroCycles = Number(req.body?.pomodoroCycles || 0);
    const result = await exitRoomSession(req.params.sessionId, ctx.studentId, pomodoroCycles);
    if (result.leaveMessage && result.roomId) {
      broadcastStudyVerseEvent('chat_message', result.leaveMessage, result.roomId);
    }
    await broadcastCommunitySnapshot();
    return res.json({ success: true, data: result.savedRecord });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to exit study session' });
  }
});

// GET /api/studyverse/rooms/:roomId/chat
studyverseRouter.get('/rooms/:roomId/chat', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const limit = Number(req.query.limit || 40);
    const before = typeof req.query.before === 'string' ? req.query.before : undefined;
    // Allow viewing room chat if already a member or after joining on open
    const member = await isRoomMember(req.params.roomId, ctx.studentId);
    if (!member) {
      return res.status(403).json({ success: false, message: 'Enter or join this study room first to access its group chat.' });
    }
    const result = await listRoomChatMessages(req.params.roomId, ctx.studentId, limit, before);
    return res.json({ success: true, data: result });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load chat' });
  }
});

// POST /api/studyverse/rooms/:roomId/chat/join — explicitly grant membership when opening chat from dashboard
studyverseRouter.post('/rooms/:roomId/chat/join', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const settings = await getSettings();
    const ent = resolveEntitlements(settings, ctx.planTier);
    if (!ent.canUseGroupChat) {
      return res.status(403).json({ success: false, message: 'Group chat is disabled for your plan tier.' });
    }
    const { ensureMembership } = await import('../services/studyverseService');
    await ensureMembership(req.params.roomId, ctx.studentId);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to join room chat' });
  }
});

// POST /api/studyverse/rooms/:roomId/chat
studyverseRouter.post('/rooms/:roomId/chat', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const settings = await getSettings();
    const ent = resolveEntitlements(settings, ctx.planTier);
    if (!ent.canUseGroupChat) {
      return res.status(403).json({ success: false, message: 'Group chat is disabled for your plan tier.' });
    }
    const member = await isRoomMember(req.params.roomId, ctx.studentId);
    if (!member) {
      return res.status(403).json({ success: false, message: 'Join this room first before sending messages.' });
    }
    const msg = await postRoomChatMessage({
      roomId: req.params.roomId,
      senderId: ctx.studentId,
      senderRole: 'student',
      content: String(req.body?.content || ''),
      replyToId: req.body?.replyToId || null,
    });
    broadcastStudyVerseEvent('chat_message', msg, req.params.roomId);
    return res.json({ success: true, data: msg });
  } catch (err: any) {
    const status = /wait/i.test(String(err?.message)) ? 429 : 400;
    return res.status(status).json({ success: false, message: err?.message || 'Failed to send message' });
  }
});

// POST /api/studyverse/chat/:messageId/react
studyverseRouter.post('/chat/:messageId/react', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const result = await toggleMessageReaction(req.params.messageId, ctx.studentId, String(req.body?.emoji || '👍'));
    if (!result) return res.status(404).json({ success: false, message: 'Message not found' });
    broadcastStudyVerseEvent('chat_reaction', { messageId: req.params.messageId, reactions: result.reactions }, result.roomId);
    return res.json({ success: true, data: result.reactions });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to react' });
  }
});

// POST /api/studyverse/chat/:messageId/report
studyverseRouter.post('/chat/:messageId/report', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const report = await reportChatMessage({
      roomId: String(req.body?.roomId || ''),
      messageId: req.params.messageId,
      reporterId: ctx.studentId,
      reason: String(req.body?.reason || 'Inappropriate or spam content'),
    });
    return res.json({ success: true, data: report });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to submit report' });
  }
});

// POST /api/studyverse/chat/mute
studyverseRouter.post('/chat/mute', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    await toggleMuteOrBlock({
      studentId: ctx.studentId,
      targetStudentId: String(req.body?.targetStudentId || ''),
      roomId: String(req.body?.roomId || ''),
      blockType: req.body?.blockType === 'block' ? 'block' : 'mute',
      enable: req.body?.enable !== false,
    });
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to update chat mute setting' });
  }
});

// POST /api/studyverse/pomodoro/complete
studyverseRouter.post('/pomodoro/complete', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const rec = await recordPomodoroCompletion({
      studentId: ctx.studentId,
      roomId: req.body?.roomId || null,
      mode: ['pomodoro', 'short_break', 'long_break', 'custom'].includes(req.body?.mode) ? req.body.mode : 'pomodoro',
      plannedMinutes: Number(req.body?.plannedMinutes || 25),
      completedMinutes: Number(req.body?.completedMinutes || 25),
      cycleNumber: Number(req.body?.cycleNumber || 1),
    });
    return res.json({ success: true, data: rec });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to log Pomodoro session' });
  }
});

// POST /api/studyverse/motivations/:id/favorite
studyverseRouter.post('/motivations/:id/favorite', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const isFavorite = await toggleMotivationFavorite(ctx.studentId, req.params.id);
    return res.json({ success: true, isFavorite });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update favorite' });
  }
});

// GET /api/studyverse/journey
studyverseRouter.get('/journey', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const data = await getStudentJourney(ctx.studentId);
    return res.json({ success: true, data });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load study journey' });
  }
});

// GET /api/studyverse/badges
studyverseRouter.get('/badges', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const data = await getStudentBadges(ctx.studentId);
    return res.json({ success: true, data });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load Hall of Heroes' });
  }
});

// GET /api/studyverse/leaderboard
studyverseRouter.get('/leaderboard', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    const period = req.query.period === 'weekly' ? 'weekly' : req.query.period === 'monthly' ? 'monthly' : 'daily';
    const data = await getLeaderboard(ctx.studentId, period);
    return res.json({ success: true, data });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load leaderboard' });
  }
});

// PUT /api/studyverse/privacy
studyverseRouter.put('/privacy', async (req: Request, res: Response) => {
  try {
    const ctx = await resolveStudentContext(req);
    await updateStudentPrivacy(ctx.studentId, {
      showOnLeaderboard: req.body?.showOnLeaderboard !== false,
      displayAlias: String(req.body?.displayAlias || ''),
      stateName: String(req.body?.stateName || ''),
    });
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to update privacy' });
  }
});

// =========================================================================
// ADMIN ENDPOINTS (/api/studyverse/admin/*)
// =========================================================================

studyverseRouter.get('/admin/overview', async (_req: Request, res: Response) => {
  try {
    const bundle = await getAdminStudyVerseBundle();
    return res.json({ success: true, data: bundle });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load admin overview' });
  }
});

studyverseRouter.put('/admin/settings', async (req: Request, res: Response) => {
  try {
    const updated = await adminUpdateSettings(req.body || {});
    broadcastStudyVerseEvent('settings_updated', updated);
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to update settings' });
  }
});

studyverseRouter.post('/admin/rooms', async (req: Request, res: Response) => {
  try {
    if (req.body?.artworkUrl && !isSafeMediaUrl(req.body.artworkUrl)) {
      return res.status(400).json({ success: false, message: 'Unsafe artwork URL' });
    }
    const saved = await adminSaveRoom(req.body || {});
    await broadcastCommunitySnapshot();
    return res.json({ success: true, data: saved });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to save room' });
  }
});

studyverseRouter.delete('/admin/rooms/:id', async (req: Request, res: Response) => {
  try {
    await adminDeleteRoom(req.params.id);
    await broadcastCommunitySnapshot();
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to delete room' });
  }
});

studyverseRouter.post('/admin/motivations', async (req: Request, res: Response) => {
  try {
    if (req.body?.imageUrl && !isSafeMediaUrl(req.body.imageUrl)) {
      return res.status(400).json({ success: false, message: 'Unsafe motivation image URL' });
    }
    const saved = await adminSaveMotivation(req.body || {});
    return res.json({ success: true, data: saved });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to save motivation' });
  }
});

studyverseRouter.delete('/admin/motivations/:id', async (req: Request, res: Response) => {
  try {
    await adminDeleteMotivation(req.params.id);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to delete motivation' });
  }
});

studyverseRouter.post('/admin/badges', async (req: Request, res: Response) => {
  try {
    await adminSaveBadge(req.body || {});
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to save badge' });
  }
});

studyverseRouter.post('/admin/announcements', async (req: Request, res: Response) => {
  try {
    const saved = await adminSaveAnnouncement(req.body || {});
    broadcastStudyVerseEvent('announcement_updated', saved);
    return res.json({ success: true, data: saved });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to save announcement' });
  }
});

studyverseRouter.post('/admin/chat/:messageId/moderate', async (req: Request, res: Response) => {
  try {
    const action = req.body?.action === 'pin' ? 'pin' : req.body?.action === 'unpin' ? 'unpin' : 'delete';
    const roomId = await adminModerateMessage(req.params.messageId, action);
    if (roomId) {
      broadcastStudyVerseEvent('chat_moderated', { messageId: req.params.messageId, action }, roomId);
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to moderate message' });
  }
});

studyverseRouter.post('/admin/reports/:reportId/resolve', async (req: Request, res: Response) => {
  try {
    const status = req.body?.status === 'dismissed' ? 'dismissed' : 'resolved';
    const roomId = await adminResolveReport(req.params.reportId, status, String(req.body?.adminNote || ''), Boolean(req.body?.deleteMessage));
    if (roomId) {
      broadcastStudyVerseEvent('chat_moderated', { reportId: req.params.reportId }, roomId);
    }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to resolve report' });
  }
});

studyverseRouter.delete('/admin/participants/:sessionId', async (req: Request, res: Response) => {
  try {
    await adminKickParticipant(req.params.sessionId);
    await broadcastCommunitySnapshot();
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to remove participant' });
  }
});
