import { Router, Request, Response } from 'express';
import { requireAdminAuth } from '../middleware/adminAuth';
import {
  checkAgentPermission,
  clearEmergencyStop,
  createAgentRecord,
  deleteAgentPreservingHistory,
  loadAgentsOverview,
  triggerEmergencyStop,
  updateAgentAndConfig,
  updateApprovalDecision,
  updateGlobalAgentSettings,
  upsertAgentPermissionsForAgent,
} from '../services/agents/agentsStore';
import {
  discardCaDraftCapsule,
  getCaWorkspaceData,
  publishCaDraftCapsule,
  runCurrentAffairsAgentTask,
  saveCaWorkspaceSettings,
} from '../services/agents/caAgentEngine';
import {
  getCaDailyScheduleStatus,
  triggerDailyCaRun,
} from '../services/agents/caDailyScheduler';
import {
  deleteAgentFeedbackRecord,
  deleteCaSourceRecord,
  deleteTrainingDocRecord,
  loadCaIntelligenceWorkspace,
  saveAgentFeedbackRecord,
  saveCaScoringAndScheduleSettings,
  saveTrainingDocRecord,
  upsertCaSourceRecord,
} from '../services/ca-intelligence/caIntelligenceStore';
import {
  controlActiveResearchSession,
  overrideShortlistedPriority,
  processApprovalAction,
  regenerateArticleSection,
  startSeniorCaResearchPipeline,
  toggleAgentPauseResume,
  updateChildQuestionApproval,
  updateGeneratedArticleWithVersion,
} from '../services/ca-intelligence/caIntelligencePipeline';
import {
  deleteProfessorNoteById,
  loadProfessorWorkspace,
  saveProfessorSettings,
} from '../services/professor/professorStore';
import {
  generateProfessorNotes,
  publishProfessorNoteToLearningSpace,
  refineProfessorNoteWithAi,
  updateProfessorNoteApproval,
} from '../services/professor/professorEngine';

export const agentsRouter = Router();

// Enforce admin authentication on every Notutorr Agents endpoint
agentsRouter.use(requireAdminAuth);

function getActorName(req: Request): string {
  return String((req as any).adminUser?.sub || req.headers['x-admin-role'] || 'admin');
}

// GET /api/agents/overview — centralized dashboard stats, 5+ agents, configs, permissions, tasks, logs, approvals, settings
agentsRouter.get('/overview', async (_req: Request, res: Response) => {
  try {
    const payload = await loadAgentsOverview();
    return res.json({ success: true, data: payload });
  } catch (err: any) {
    console.error('[Agents] GET /overview failed:', err);
    return res.status(500).json({ success: false, message: 'Failed to load Notutorr Agents dashboard' });
  }
});

// Fixed-path action/settings routes (must precede parameterized /:id routes)

// Current Affairs Agent (agent-01-current-affairs) Workspace Endpoints
agentsRouter.get('/ca/workspace', async (_req: Request, res: Response) => {
  try {
    const data = await getCaWorkspaceData();
    return res.json({ success: true, data });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load CA Agent workspace' });
  }
});

agentsRouter.put('/ca/config', async (req: Request, res: Response) => {
  try {
    const saved = await saveCaWorkspaceSettings(req.body || {}, getActorName(req));
    return res.json({ success: true, data: saved });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      success: false,
      message: err?.message || 'Failed to save CA Agent settings',
    });
  }
});

agentsRouter.post('/ca/run', async (req: Request, res: Response) => {
  try {
    const result = await runCurrentAffairsAgentTask(req.body || {}, getActorName(req));
    return res.json({ success: true, data: result });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({
      success: false,
      message: err?.message || 'CA Agent run failed',
    });
  }
});

// Daily IST Automation Schedule Status & Manual Trigger (ALWAYS draft-only!)
agentsRouter.get('/ca/schedule-status', (_req: Request, res: Response) => {
  return res.json({ success: true, data: getCaDailyScheduleStatus() });
});

agentsRouter.post('/ca/run-daily-now', async (req: Request, res: Response) => {
  try {
    const { targetDate, maxArticles } = req.body || {};
    const result = await triggerDailyCaRun(
      getActorName(req),
      typeof targetDate === 'string' && targetDate ? targetDate : undefined,
      typeof maxArticles === 'number' ? maxArticles : 12
    );
    return res.json({ success: true, data: result });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      success: false,
      message: err?.message || 'Daily CA automation run failed',
    });
  }
});

agentsRouter.post('/ca/publish/:capsuleId', async (req: Request, res: Response) => {
  try {
    const updated = await publishCaDraftCapsule(req.params.capsuleId, getActorName(req));
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      success: false,
      message: err?.message || 'Failed to publish CA capsule',
    });
  }
});

agentsRouter.delete('/ca/draft/:capsuleId', async (req: Request, res: Response) => {
  try {
    await discardCaDraftCapsule(req.params.capsuleId, getActorName(req));
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      success: false,
      message: err?.message || 'Failed to discard CA draft',
    });
  }
});

// =====================================================================
// Senior Current Affairs Intelligence Agent (/api/agents/ca-intel/*)
// =====================================================================

agentsRouter.get('/ca-intel/workspace', async (_req: Request, res: Response) => {
  try {
    const data = await loadCaIntelligenceWorkspace();
    return res.json({ success: true, data });
  } catch (err: any) {
    console.error('[CA Intel] GET /workspace failed:', err);
    return res.status(500).json({ success: false, message: 'Failed to load CA Intelligence workspace' });
  }
});

agentsRouter.post('/ca-intel/research/start', async (req: Request, res: Response) => {
  try {
    const result = await startSeniorCaResearchPipeline(req.body || {}, getActorName(req));
    return res.json({ success: true, data: result });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({
      success: false,
      message: err?.message || 'Research pipeline failed',
    });
  }
});

agentsRouter.post('/ca-intel/research/:sessionId/control', async (req: Request, res: Response) => {
  const cmd = req.body?.command;
  if (cmd !== 'pause' && cmd !== 'resume' && cmd !== 'stop') {
    return res.status(400).json({ success: false, message: 'Invalid command' });
  }
  controlActiveResearchSession(req.params.sessionId, cmd);
  return res.json({ success: true });
});

agentsRouter.post('/ca-intel/agent/pause-resume', async (req: Request, res: Response) => {
  try {
    const nextState = req.body?.state === 'Paused' ? 'Paused' : 'Idle';
    const settings = await toggleAgentPauseResume(nextState, getActorName(req));
    return res.json({ success: true, data: settings });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update agent state' });
  }
});

agentsRouter.put('/ca-intel/settings', async (req: Request, res: Response) => {
  try {
    const saved = await saveCaScoringAndScheduleSettings(req.body || {}, getActorName(req));
    return res.json({ success: true, data: saved });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to save CA settings' });
  }
});

agentsRouter.post('/ca-intel/sources', async (req: Request, res: Response) => {
  try {
    const saved = await upsertCaSourceRecord(req.body || {});
    return res.status(201).json({ success: true, data: saved });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to save source' });
  }
});

agentsRouter.put('/ca-intel/sources/:id', async (req: Request, res: Response) => {
  try {
    const saved = await upsertCaSourceRecord({ ...(req.body || {}), id: req.params.id });
    return res.json({ success: true, data: saved });
  } catch (err: any) {
    return res.status(400).json({ success: false, message: err?.message || 'Failed to update source' });
  }
});

agentsRouter.delete('/ca-intel/sources/:id', async (req: Request, res: Response) => {
  try {
    await deleteCaSourceRecord(req.params.id);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to delete source' });
  }
});

agentsRouter.put('/ca-intel/shortlisted/:id/priority', async (req: Request, res: Response) => {
  try {
    await overrideShortlistedPriority(req.params.id, req.body?.priorityTier, getActorName(req));
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({ success: false, message: err?.message || 'Failed to override priority' });
  }
});

agentsRouter.put('/ca-intel/articles/:id', async (req: Request, res: Response) => {
  try {
    const updated = await updateGeneratedArticleWithVersion(
      req.params.id,
      req.body || {},
      getActorName(req),
      req.body?.changeSummary || 'Edited in CA Agent workspace',
    );
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({ success: false, message: err?.message || 'Update failed' });
  }
});

agentsRouter.post('/ca-intel/articles/:id/regenerate-section', async (req: Request, res: Response) => {
  try {
    const targetSection = req.body?.targetSection;
    if (targetSection !== 'teachingNotes' && targetSection !== 'examAngles' && targetSection !== 'sections') {
      return res.status(400).json({ success: false, message: 'Invalid targetSection' });
    }
    const updated = await regenerateArticleSection(
      req.params.id,
      targetSection,
      String(req.body?.instructionNote || ''),
      getActorName(req),
    );
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({ success: false, message: err?.message || 'Regeneration failed' });
  }
});

agentsRouter.post('/ca-intel/articles/:id/approval', async (req: Request, res: Response) => {
  try {
    const result = await processApprovalAction({
      articleId: req.params.id,
      action: req.body?.action,
      notes: String(req.body?.notes || ''),
      actor: getActorName(req),
    });
    return res.json({ success: true, data: result });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({ success: false, message: err?.message || 'Approval action failed' });
  }
});

agentsRouter.put('/ca-intel/mcqs/:id/approval', async (req: Request, res: Response) => {
  try {
    await updateChildQuestionApproval('mcq', req.params.id, req.body?.status, getActorName(req));
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({ success: false, message: err?.message || 'MCQ approval failed' });
  }
});

agentsRouter.put('/ca-intel/mains/:id/approval', async (req: Request, res: Response) => {
  try {
    await updateChildQuestionApproval('mains', req.params.id, req.body?.status, getActorName(req));
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({ success: false, message: err?.message || 'Mains approval failed' });
  }
});

agentsRouter.post('/ca-intel/training-docs', async (req: Request, res: Response) => {
  try {
    const doc = await saveTrainingDocRecord(req.body || {}, getActorName(req));
    return res.status(201).json({ success: true, data: doc });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({ success: false, message: err?.message || 'Failed to save document' });
  }
});

agentsRouter.delete('/ca-intel/training-docs/:id', async (req: Request, res: Response) => {
  try {
    await deleteTrainingDocRecord(req.params.id);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Delete failed' });
  }
});

agentsRouter.post('/ca-intel/feedback', async (req: Request, res: Response) => {
  try {
    const fb = await saveAgentFeedbackRecord(req.body || {}, getActorName(req));
    return res.status(201).json({ success: true, data: fb });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({ success: false, message: err?.message || 'Failed to save feedback' });
  }
});

agentsRouter.delete('/ca-intel/feedback/:id', async (req: Request, res: Response) => {
  try {
    await deleteAgentFeedbackRecord(req.params.id);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Delete failed' });
  }
});

// =====================================================================
// Notutorr Professor Agent (/api/agents/professor/*)
// =====================================================================

agentsRouter.get('/professor/workspace', async (_req: Request, res: Response) => {
  try {
    const data = await loadProfessorWorkspace();
    return res.json({ success: true, data });
  } catch (err: any) {
    console.error('[Professor Agent] GET /workspace failed:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Failed to load Notutorr Professor workspace' });
  }
});

agentsRouter.put('/professor/settings', async (req: Request, res: Response) => {
  try {
    const saved = await saveProfessorSettings(req.body || {}, getActorName(req));
    return res.json({ success: true, data: saved });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      success: false,
      message: err?.message || 'Failed to save Notutorr Professor settings',
    });
  }
});

agentsRouter.post('/professor/generate', async (req: Request, res: Response) => {
  try {
    const result = await generateProfessorNotes(req.body || {}, getActorName(req));
    return res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({
      success: false,
      message: err?.message || 'Notutorr Professor failed to author notes',
    });
  }
});

agentsRouter.post('/professor/notes/:id/refine', async (req: Request, res: Response) => {
  try {
    const updated = await refineProfessorNoteWithAi(
      req.params.id,
      String(req.body?.instruction || ''),
      getActorName(req),
    );
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({
      success: false,
      message: err?.message || 'Failed to refine Professor notes',
    });
  }
});

agentsRouter.post('/professor/notes/:id/approval', async (req: Request, res: Response) => {
  try {
    const status = req.body?.status;
    if (!['Draft', 'Pending Approval', 'Approved', 'Published', 'Revision Requested'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid note status' });
    }
    const updated = await updateProfessorNoteApproval(
      req.params.id,
      status,
      String(req.body?.feedback || ''),
      getActorName(req),
    );
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({
      success: false,
      message: err?.message || 'Failed to update approval status',
    });
  }
});

agentsRouter.post('/professor/notes/:id/publish-learning-space', async (req: Request, res: Response) => {
  try {
    const result = await publishProfessorNoteToLearningSpace(
      req.params.id,
      {
        targetType: req.body?.targetType === 'revision_note' ? 'revision_note' : 'study_material',
        subjectId: String(req.body?.subjectId || ''),
        moduleId: String(req.body?.moduleId || ''),
        chapterId: String(req.body?.chapterId || ''),
        publishImmediately: Boolean(req.body?.publishImmediately),
      },
      getActorName(req),
    );
    return res.json({ success: true, data: result });
  } catch (err: any) {
    return res.status(err?.statusCode || 400).json({
      success: false,
      message: err?.message || 'Failed to publish note to Learning Space',
    });
  }
});

agentsRouter.delete('/professor/notes/:id', async (req: Request, res: Response) => {
  try {
    await deleteProfessorNoteById(req.params.id, getActorName(req));
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      success: false,
      message: err?.message || 'Failed to delete Professor note',
    });
  }
});

agentsRouter.post('/emergency-stop', async (req: Request, res: Response) => {
  try {
    if (req.body?.confirm !== true) {
      return res.status(400).json({
        success: false,
        message: 'Emergency Stop All Agents requires explicit confirmation (confirm: true)',
      });
    }
    const globalSettings = await triggerEmergencyStop(getActorName(req));
    return res.json({ success: true, data: globalSettings });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Emergency stop failed' });
  }
});

agentsRouter.post('/emergency-stop/resume', async (req: Request, res: Response) => {
  try {
    if (req.body?.confirm !== true) {
      return res.status(400).json({
        success: false,
        message: 'Clearing Emergency Stop requires explicit confirmation (confirm: true)',
      });
    }
    const globalSettings = await clearEmergencyStop(getActorName(req));
    return res.json({ success: true, data: globalSettings });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to clear emergency stop' });
  }
});

agentsRouter.put('/global-settings', async (req: Request, res: Response) => {
  try {
    const updated = await updateGlobalAgentSettings(req.body || {}, getActorName(req));
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Failed to update global settings' });
  }
});

agentsRouter.post('/approvals/:approvalId/decision', async (req: Request, res: Response) => {
  try {
    const decision = req.body?.decision;
    if (decision !== 'Approved' && decision !== 'Rejected') {
      return res.status(400).json({ success: false, message: 'decision must be Approved or Rejected' });
    }
    const updated = await updateApprovalDecision(
      req.params.approvalId,
      decision,
      getActorName(req),
      String(req.body?.notes || ''),
    );
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      success: false,
      message: err?.message || 'Approval update failed',
    });
  }
});

// POST /api/agents — register a new agent record (starts Inactive)
agentsRouter.post('/', async (req: Request, res: Response) => {
  try {
    const created = await createAgentRecord({
      ...(req.body || {}),
      actor: getActorName(req),
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      success: false,
      message: err?.message || 'Failed to create agent',
    });
  }
});

// PUT /api/agents/:id — update agent profile, dev status, operational status (with confirmation/guards), & configuration
agentsRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const updated = await updateAgentAndConfig(req.params.id, {
      ...(req.body || {}),
      actor: getActorName(req),
    });
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      success: false,
      message: err?.message || 'Failed to update agent',
    });
  }
});

// DELETE /api/agents/:id — delete agent record while preserving historical tasks & audit logs
agentsRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const confirmDelete =
      req.body?.confirmDelete === true || req.query.confirmDelete === 'true';
    if (!confirmDelete) {
      return res.status(400).json({
        success: false,
        message: 'Deletion requires explicit confirmDelete=true confirmation',
      });
    }
    await deleteAgentPreservingHistory(req.params.id, getActorName(req));
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      success: false,
      message: err?.message || 'Failed to delete agent',
    });
  }
});

// PUT /api/agents/:id/permissions — replace/save agent resource permission matrix
agentsRouter.put('/:id/permissions', async (req: Request, res: Response) => {
  try {
    const entries = Array.isArray(req.body?.permissions) ? req.body.permissions : [];
    const saved = await upsertAgentPermissionsForAgent(req.params.id, entries, getActorName(req));
    return res.json({ success: true, data: saved });
  } catch (err: any) {
    return res.status(err?.statusCode || 500).json({
      success: false,
      message: err?.message || 'Failed to update agent permissions',
    });
  }
});

// POST /api/agents/:id/permissions/check — server-side permission verification endpoint
agentsRouter.post('/:id/permissions/check', async (req: Request, res: Response) => {
  try {
    const { resource, action } = req.body || {};
    if (!resource || !action) {
      return res.status(400).json({ success: false, message: 'resource and action are required' });
    }
    const result = await checkAgentPermission(req.params.id, String(resource), action);
    return res.json({ success: true, data: result });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Permission check failed' });
  }
});
