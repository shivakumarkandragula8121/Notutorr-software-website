import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import { getPool, isPostgresEnabled, setPostgresReachable } from '../database/pgAdapter';
import { db } from '../database/db';
import { createRateLimiter } from '../middleware/rateLimit';
import { requireAdminAuth } from '../middleware/adminAuth';
import { getOptionalStudentId } from './studentAuthRouter';
import { resolveStudentEntitlement, normalizeServerPlanTier } from '../utils/entitlements';
import { aiManagementStore, ensureAiManagementSchema } from '../services/aiManagementStore';
import { knowledgeEngineStore, slugifyTopic } from '../services/avish/knowledgeEngineStore';
import { answerBriefFollowUp, generateAcademicBrief } from '../services/avish/knowledgeBriefGenerator';
import { fetchWikimediaCommonsImages } from '../services/avish/knowledgeResearcher';
import { classifyKnowledgeTopic } from '../services/avish/knowledgeClassifier';
import { AiPlanKey, AiRuntimeConfig } from '../../types/aiManagement';
import type { TopicImageItem } from '../../types/knowledgeEngine';
import {
  classifyAvishQuestion,
  evaluateChatBoundary,
  AvishMode,
} from '../services/avish/questionClassifier';
import {
  mapQuestionToSyllabus,
  UPSC_SYLLABUS_VERSION,
} from '../services/avish/syllabusArchitecture';
import {
  APPROVED_UPSC_SOURCES,
  extractCitationsFromGroundingMetadata,
  ResearchCitation,
} from '../services/avish/researchEngine';
import {
  AVISH_BRAND,
  buildAvishSystemPrompt,
  StudentContext,
} from '../services/avish/avishOrchestrator';
import {
  buildMainsEvaluatorPrompt,
  countAnswerWords,
  getDefaultWordLimit,
  MAINS_EVALUATOR_RUBRIC_VERSION,
  MANDATORY_EVALUATION_DISCLAIMER,
} from '../services/avish/mainsEvaluatorSkill';
import { AVISH_EVALUATION_DATASET } from '../services/avish/evaluationBenchmark';

export const aiTutorRouter = Router();

const avishRateLimit = createRateLimiter(50, 15 * 60 * 1000);
let schemaEnsured = false;

interface CacheEntry {
  answer: string;
  citations: ResearchCitation[];
  images?: TopicImageItem[];
  createdAt: number;
}
const RESPONSE_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 15 * 60 * 1000;

function isPgConnErr(err: any): boolean {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === 'ECONNREFUSED' ||
    code === 'ETIMEDOUT' ||
    code === 'ENOTFOUND' ||
    msg.includes('econnrefused') ||
    msg.includes('timeout')
  );
}

function wantsVisualResponse(query: string): boolean {
  return /\b(image|images|picture|pictures|pic|pics|photo|photos|diagram|diagrams|map|maps|sketch|infographic|visual|visuals|chart|illustrate|illustration|draw)\b/i.test(
    String(query || '')
  );
}

function cleanImageSearchPhrase(query: string): string {
  return String(query || '')
    .replace(
      /\b(show me|give me|send me|provide|can you|please|an?|the|with|for|of|in|on|image|images|picture|pictures|pic|pics|photo|photos|diagram|diagrams|map|maps|sketch|visual|chart|illustrate|illustration|draw)\b/gi,
      ' '
    )
    .replace(/\s+/g, ' ')
    .trim();
}

function stripExternalUrls(text: string): string {
  return String(text || '')
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/gi, '$1')
    .replace(/https?:\/\/[^\s)>\]]+/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function getAvishModelCandidates(preferred?: string, fallback?: string): string[] {
  const defaults = [
    preferred && !preferred.startsWith('gemini-2.5') ? preferred : '',
    fallback && !fallback.startsWith('gemini-2.5') ? fallback : '',
    process.env.AVISH_AI_MODEL || process.env.GEMINI_MODEL || '',
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.8-flash',
  ].filter((m) => Boolean(m) && !m.startsWith('gemini-2.5'));
  return Array.from(new Set(defaults));
}

async function generateWithFallback(
  genAI: GoogleGenAI,
  contents: string | any[],
  useSearch: boolean,
  options?: {
    preferredModel?: string;
    fallbackModel?: string;
    systemInstruction?: string;
    temperature?: number;
    maxOutputTokens?: number;
    timeoutMs?: number;
  }
): Promise<{ text: string; groundingMetadata: any; modelUsed: string }> {
  const models = getAvishModelCandidates(options?.preferredModel, options?.fallbackModel);
  let lastErr: any = null;
  const baseGenConfig: Record<string, any> = {};
  if (options?.systemInstruction) baseGenConfig.systemInstruction = options.systemInstruction;
  if (typeof options?.temperature === 'number') baseGenConfig.temperature = options.temperature;
  if (typeof options?.maxOutputTokens === 'number' && options.maxOutputTokens > 0) {
    baseGenConfig.maxOutputTokens = options.maxOutputTokens;
  }

  const runAttempt = async (model: string, withSearch: boolean) => {
    const cfg = withSearch
      ? { ...baseGenConfig, tools: [{ googleSearch: {} }] }
      : Object.keys(baseGenConfig).length > 0
        ? baseGenConfig
        : undefined;
    const callPromise = genAI.models.generateContent({ model, contents, config: cfg });
    const response =
      options?.timeoutMs && options.timeoutMs > 0
        ? await Promise.race([
            callPromise,
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error('AI request timed out.')), options.timeoutMs)
            ),
          ])
        : await callPromise;
    return {
      text: response?.text?.trim() || '',
      groundingMetadata: (response as any)?.candidates?.[0]?.groundingMetadata || null,
      modelUsed: model,
    };
  };

  if (useSearch) {
    for (const model of models) {
      try {
        return await runAttempt(model, true);
      } catch (err: any) {
        lastErr = err;
      }
    }
  }

  for (const model of models) {
    try {
      return await runAttempt(model, false);
    } catch (err: any) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('All Gemini models failed.');
}

async function* streamWithFallback(
  genAI: GoogleGenAI,
  contents: string | any[],
  useSearch: boolean,
  options?: {
    preferredModel?: string;
    fallbackModel?: string;
    systemInstruction?: string;
    temperature?: number;
    maxOutputTokens?: number;
  }
): AsyncGenerator<{ text: string; groundingMetadata?: any }> {
  const models = getAvishModelCandidates(options?.preferredModel, options?.fallbackModel);
  let lastErr: any = null;
  const baseGenConfig: Record<string, any> = {};
  if (options?.systemInstruction) baseGenConfig.systemInstruction = options.systemInstruction;
  if (typeof options?.temperature === 'number') baseGenConfig.temperature = options.temperature;
  if (typeof options?.maxOutputTokens === 'number' && options.maxOutputTokens > 0) {
    baseGenConfig.maxOutputTokens = options.maxOutputTokens;
  }

  const tryStream = async function* (model: string, withSearch: boolean) {
    const cfg = withSearch
      ? { ...baseGenConfig, tools: [{ googleSearch: {} }] }
      : Object.keys(baseGenConfig).length > 0
        ? baseGenConfig
        : undefined;
    const stream = await genAI.models.generateContentStream({
      model,
      contents,
      config: cfg,
    });
    for await (const chunk of stream) {
      yield {
        text: chunk?.text || '',
        groundingMetadata: (chunk as any)?.candidates?.[0]?.groundingMetadata,
      };
    }
  };

  if (useSearch) {
    for (const model of models) {
      try {
        let yieldedAny = false;
        for await (const chunk of tryStream(model, true)) {
          yieldedAny = true;
          yield chunk;
        }
        if (yieldedAny) return;
      } catch (err: any) {
        lastErr = err;
      }
    }
  }

  for (const model of models) {
    try {
      for await (const chunk of tryStream(model, false)) {
        yield chunk;
      }
      return;
    } catch (err: any) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('All Gemini models failed.');
}

async function resolveGeminiApiKey(): Promise<string> {
  return aiManagementStore.resolveEffectiveGeminiApiKey();
}

function getAdminActor(req: Request): string {
  return String((req as any).adminUser || 'admin');
}

function estimateTokens(input: string, output: string): number {
  return Math.max(1, Math.round((input.length + output.length) / 4));
}

function getStudentContext(req: Request): StudentContext {
  const aspirantId = getOptionalStudentId(req);
  const aspirants = (db.get() as any)?.aspirants || [];
  const found = aspirants.find((a: any) => a.id === aspirantId);
  const sessions = ((db.get() as any)?.aiTutorSessions || []).filter(
    (s: any) => s.aspirantId === aspirantId
  );
  const recentTopics = sessions
    .slice(0, 5)
    .map((s: any) => String(s.title || '').trim())
    .filter(Boolean);

  return {
    id: aspirantId,
    name: found?.name,
    targetYear: found?.upscCseDetails?.targetYear || found?.upscCseDetails?.yearOfAppearing,
    optionalSubject: found?.upscCseDetails?.optionalSubject,
    preparationStage: found?.upscCseDetails?.attemptCategory || 'UPSC CSE Aspirant',
    plan: found?.membership?.plan || 'Free',
    recentTopics,
    weakAreas: Array.isArray(found?.studyProgress?.weakSubjects)
      ? found.studyProgress.weakSubjects
      : [],
  };
}

function recordAvishUsage(aspirantId: string, mode: AvishMode, paper: string, strategy: string) {
  try {
    db.update((draft: any) => {
      if (!draft.avishUsage) {
        draft.avishUsage = { totalQueries: 0, byMode: {}, byPaper: {}, byStrategy: {} };
      }
      draft.avishUsage.totalQueries = (draft.avishUsage.totalQueries || 0) + 1;
      draft.avishUsage.byMode[mode] = (draft.avishUsage.byMode[mode] || 0) + 1;
      draft.avishUsage.byPaper[paper] = (draft.avishUsage.byPaper[paper] || 0) + 1;
      draft.avishUsage.byStrategy[strategy] = (draft.avishUsage.byStrategy[strategy] || 0) + 1;
      draft.avishUsage.lastQueryAt = new Date().toISOString();
      draft.avishUsage.lastAspirantId = aspirantId;
    });
  } catch {
    // Non-blocking usage metric
  }
}

async function ensureAiTutorSchema(): Promise<void> {
  if (schemaEnsured || !isPostgresEnabled()) return;
  await ensureAiManagementSchema();
  schemaEnsured = true;
}

async function resolveAiStudentPlan(req: Request): Promise<{ studentId: string; planTier: AiPlanKey }> {
  const ent = await resolveStudentEntitlement(req);
  const studentId = ent.studentId;
  let rawPlan: string | null = null;

  if (studentId && studentId !== 'aspirant-current') {
    if (isPostgresEnabled()) {
      try {
        const res = await getPool().query('SELECT plan, payload FROM aspirants WHERE id = $1 LIMIT 1', [studentId]);
        if (res.rows[0]) {
          rawPlan = res.rows[0].plan || res.rows[0].payload?.membership?.plan || res.rows[0].payload?.planName || 'Free';
        }
      } catch {
        // fallback below
      }
    }
    if (!rawPlan) {
      const localFound = ((db.get() as any)?.aspirants || []).find((a: any) => a.id === studentId);
      if (localFound) {
        rawPlan = localFound.membership?.plan || localFound.plan || 'Free';
      }
    }
  }

  const normalized = normalizeServerPlanTier(rawPlan);
  return { studentId, planTier: normalized as AiPlanKey };
}

// GET /api/ai-tutor/runtime-config — Public/student configuration & live plan quota status (never exposes secrets)
aiTutorRouter.get('/runtime-config', async (req: Request, res: Response) => {
  try {
    const [pageSettings, sysSettings, acct, secrets] = await Promise.all([
      aiManagementStore.getPageSettings(),
      aiManagementStore.getSystemSettings(),
      resolveAiStudentPlan(req),
      aiManagementStore.getSecretStatus(),
    ]);

    const quota = await aiManagementStore.checkStudentQuota(
      acct.studentId,
      acct.planTier,
      ''
    );

    const status: AiRuntimeConfig['modelStatus']['status'] =
      !pageSettings.isEnabled || !sysSettings.serviceControls.aiServiceEnabled
        ? 'maintenance'
        : sysSettings.modelConfiguration.provider === 'gemini' && !secrets.geminiKeyConfigured
          ? 'unavailable'
          : 'operational';

    const runtimeConfig: AiRuntimeConfig = {
      pageSettings,
      serviceControls: sysSettings.serviceControls,
      usageStatus: {
        plan: acct.planTier,
        planEnabled: quota.planEnabled,
        dailyLimit: quota.dailyLimit,
        monthlyLimit: quota.monthlyLimit,
        usedToday: quota.usedToday,
        usedThisMonth: quota.usedThisMonth,
        maxInputLength: quota.maxInputLength,
        allowed: quota.allowed,
        reason: quota.reason,
      },
      modelStatus: {
        provider: sysSettings.modelConfiguration.provider,
        modelName: sysSettings.modelConfiguration.modelName,
        geminiConfigured: secrets.geminiKeyConfigured,
        streamingEnabled:
          sysSettings.serviceControls.streamingEnabled &&
          sysSettings.modelConfiguration.streamingEnabled,
        status,
      },
    };

    res.json({ success: true, config: runtimeConfig });
  } catch (err: any) {
    console.error('GET /api/ai-tutor/runtime-config error:', err);
    res.status(500).json({ success: false, message: 'Failed to load Notutorr AI configuration.' });
  }
});

// GET /api/ai-tutor/status
aiTutorRouter.get('/status', async (_req: Request, res: Response) => {
  const [secrets, sysSettings] = await Promise.all([
    aiManagementStore.getSecretStatus(),
    aiManagementStore.getSystemSettings(),
  ]);
  const geminiConfigured =
    secrets.geminiKeyConfigured && sysSettings.modelConfiguration.provider === 'gemini';
  res.json({
    success: true,
    brand: AVISH_BRAND.name,
    tagline: AVISH_BRAND.tagline,
    syllabusVersion: UPSC_SYLLABUS_VERSION,
    geminiConfigured,
    liveResearchEnabled: geminiConfigured,
    mode: geminiConfigured ? 'gemini-live' : 'curated-mentor',
    modelName: sysSettings.modelConfiguration.modelName,
    approvedSourcesCount: APPROVED_UPSC_SOURCES.length,
    supportedModes: [
      'professor',
      'prelims',
      'mains',
      'examiner',
      'mentor',
      'research',
      'current_affairs',
      'simple',
      'revision',
      'optional',
    ],
  });
});

// POST /api/ai-tutor/classify — instant question classification & syllabus mapping
aiTutorRouter.post('/classify', (req: Request, res: Response) => {
  const { question, mode = 'auto' } = req.body || {};
  const classification = classifyAvishQuestion(String(question || ''), String(mode));
  const syllabus = mapQuestionToSyllabus(classification.sanitizedQuery);
  res.json({
    success: true,
    classification,
    syllabus,
  });
});

// GET /api/ai-tutor/sessions
aiTutorRouter.get('/sessions', async (req: Request, res: Response) => {
  const aspirantId = getOptionalStudentId(req);
  const readLocal = () =>
    ((db.get() as any)?.aiTutorSessions || []).filter(
      (s: any) => s.aspirantId === aspirantId && s.status !== 'archived'
    );
  try {
    if (!isPostgresEnabled()) {
      return res.json({ success: true, sessions: readLocal(), source: 'local-fallback' });
    }
    try {
      await ensureAiTutorSchema();
      const result = await getPool().query(
        `SELECT id, title, category, messages, updated_at, created_at
         FROM ai_tutor_sessions
         WHERE aspirant_id = $1 AND COALESCE(status, 'active') != 'archived'
         ORDER BY updated_at DESC
         LIMIT 40`,
        [aspirantId]
      );
      return res.json({
        success: true,
        sessions: result.rows.map((r) => ({
          id: r.id,
          title: r.title,
          category: r.category,
          messages: Array.isArray(r.messages) ? r.messages : [],
          updatedAt: r.updated_at,
        })),
        source: 'postgres',
      });
    } catch (pgErr) {
      if (isPgConnErr(pgErr)) setPostgresReachable(false);
      return res.json({ success: true, sessions: readLocal(), source: 'local-fallback' });
    }
  } catch (err: any) {
    console.error('GET /api/ai-tutor/sessions error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load Notutorr AI sessions.' });
  }
});

// POST /api/ai-tutor/sessions — upsert a session
aiTutorRouter.post('/sessions', async (req: Request, res: Response) => {
  try {
    const aspirantId = getOptionalStudentId(req);
    const { id, title, category = 'General Studies', messages = [] } = req.body || {};
    const sessionId = typeof id === 'string' && id.trim() ? id.trim() : `ai-${crypto.randomUUID()}`;
    const updatedAt = new Date().toISOString();
    const msgList = Array.isArray(messages) ? messages : [];
    const questionCount = msgList.filter((m: any) => m?.sender === 'user').length;

    const saveLocal = () => {
      db.update((draft: any) => {
        if (!draft.aiTutorSessions) draft.aiTutorSessions = [];
        const idx = draft.aiTutorSessions.findIndex(
          (s: any) => s.id === sessionId && s.aspirantId === aspirantId
        );
        const rec = {
          id: sessionId,
          aspirantId,
          title: String(title || 'New Chat'),
          category: String(category),
          messages: msgList,
          questionCount,
          status: idx !== -1 ? draft.aiTutorSessions[idx].status || 'active' : 'active',
          createdAt: idx !== -1 ? draft.aiTutorSessions[idx].createdAt || updatedAt : updatedAt,
          updatedAt,
        };
        if (idx !== -1) {
          draft.aiTutorSessions[idx] = rec;
        } else {
          draft.aiTutorSessions.unshift(rec);
          draft.aiTutorSessions = draft.aiTutorSessions.slice(0, 60);
        }
      });
    };

    if (!isPostgresEnabled()) {
      saveLocal();
      return res.json({ success: true, id: sessionId, source: 'local-fallback' });
    }
    try {
      await ensureAiTutorSchema();
      await getPool().query(
        `INSERT INTO ai_tutor_sessions (id, aspirant_id, title, category, messages, question_count, status, updated_at)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6, 'active', NOW())
         ON CONFLICT (id) DO UPDATE SET
           title = EXCLUDED.title,
           category = EXCLUDED.category,
           messages = EXCLUDED.messages,
           question_count = EXCLUDED.question_count,
           updated_at = NOW()`,
        [sessionId, aspirantId, String(title || 'New Chat'), String(category), JSON.stringify(msgList), questionCount]
      );
      return res.json({ success: true, id: sessionId, source: 'postgres' });
    } catch (pgErr) {
      if (isPgConnErr(pgErr)) setPostgresReachable(false);
      saveLocal();
      return res.json({ success: true, id: sessionId, source: 'local-fallback' });
    }
  } catch (err: any) {
    console.error('POST /api/ai-tutor/sessions error:', err);
    return res.status(500).json({ success: false, message: 'Failed to save Notutorr AI session.' });
  }
});

// DELETE /api/ai-tutor/sessions/:id
aiTutorRouter.delete('/sessions/:id', async (req: Request, res: Response) => {
  try {
    const aspirantId = getOptionalStudentId(req);
    const deleteLocal = () => {
      db.update((draft: any) => {
        if (!draft.aiTutorSessions) return;
        draft.aiTutorSessions = draft.aiTutorSessions.filter(
          (s: any) => !(s.id === req.params.id && s.aspirantId === aspirantId)
        );
      });
    };
    if (!isPostgresEnabled()) {
      deleteLocal();
      return res.json({ success: true, source: 'local-fallback' });
    }
    try {
      await ensureAiTutorSchema();
      await getPool().query(
        'DELETE FROM ai_tutor_sessions WHERE id = $1 AND aspirant_id = $2',
        [req.params.id, aspirantId]
      );
      return res.json({ success: true });
    } catch (pgErr) {
      if (isPgConnErr(pgErr)) setPostgresReachable(false);
      deleteLocal();
      return res.json({ success: true, source: 'local-fallback' });
    }
  } catch (err: any) {
    console.error('DELETE /api/ai-tutor/sessions/:id error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete session.' });
  }
});

// POST /api/ai-tutor/stream — Real-time SSE streaming Notutorr AI response governed by Admin settings
aiTutorRouter.post('/stream', avishRateLimit, async (req: Request, res: Response) => {
  const startedAt = Date.now();
  const { question, mode = 'auto', history = [], sessionId } = req.body || {};
  const rawQuestion = String(question || '').trim();
  const classification = classifyAvishQuestion(rawQuestion, String(mode));

  if (!classification.sanitizedQuery) {
    return res.status(400).json({ success: false, message: 'Question is required.' });
  }
  if (classification.injectionFlagged) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a legitimate UPSC academic, mentorship, or exam question.',
    });
  }

  const [pageSettings, sysSettings, acct] = await Promise.all([
    aiManagementStore.getPageSettings(),
    aiManagementStore.getSystemSettings(),
    resolveAiStudentPlan(req),
  ]);

  if (!pageSettings.isEnabled || !sysSettings.serviceControls.aiServiceEnabled) {
    return res.status(503).json({
      success: false,
      maintenance: true,
      message:
        sysSettings.serviceControls.maintenanceMessage ||
        'Notutorr AI is currently undergoing scheduled maintenance.',
    });
  }

  if (Array.isArray(history) && history.length > 0 && !sysSettings.serviceControls.followUpEnabled) {
    return res.status(403).json({
      success: false,
      followUpBlocked: true,
      message: 'Follow-up questions are currently disabled by administrator. Start a New Chat to ask another question.',
    });
  }

  const boundary = evaluateChatBoundary(rawQuestion);
  if (!boundary.allowed) {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.write(`data: ${JSON.stringify({ type: 'chunk', text: boundary.politeReply })}\n\n`);
    res.write(
      `data: ${JSON.stringify({ type: 'done', engine: 'boundary-guard', citations: [], images: [] })}\n\n`
    );
    return res.end();
  }

  const syllabus = mapQuestionToSyllabus(classification.sanitizedQuery);
  const planTier = acct.planTier;
  const studentId = acct.studentId;
  const quota = await aiManagementStore.checkStudentQuota(studentId, planTier, rawQuestion);
  if (!quota.allowed) {
    await aiManagementStore.logQuery({
      aspirantId: studentId,
      planTier,
      sessionId,
      subject: syllabus.subject,
      paper: syllabus.paper,
      mode: classification.mode,
      responseTimeMs: Date.now() - startedAt,
      tokensEstimated: 0,
      inputChars: rawQuestion.length,
      outputChars: 0,
      status: 'blocked',
      errorMessage: quota.reason,
    });
    return res.status(429).json({
      success: false,
      quotaBlocked: true,
      message: quota.reason || 'Usage limit reached for your subscription plan.',
    });
  }

  const student = getStudentContext(req);
  recordAvishUsage(student.id, classification.mode, syllabus.paper, classification.strategy);

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const sendEvent = (payload: any) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  sendEvent({
    type: 'meta',
    brand: AVISH_BRAND.name,
    mode: classification.mode,
    autoDetected: classification.autoDetected,
    strategy: classification.strategy,
    requiresLiveResearch: classification.requiresLiveResearch,
    syllabus,
  });

  const apiKey =
    sysSettings.modelConfiguration.provider === 'gemini' ? await resolveGeminiApiKey() : '';
  if (!apiKey) {
    await aiManagementStore.logQuery({
      aspirantId: studentId,
      planTier,
      sessionId,
      subject: syllabus.subject,
      paper: syllabus.paper,
      mode: classification.mode,
      responseTimeMs: Date.now() - startedAt,
      tokensEstimated: 0,
      inputChars: rawQuestion.length,
      outputChars: 0,
      status: 'success',
    });
    sendEvent({
      type: 'done',
      engine: 'curated-mentor',
      answer: null,
      citations: [],
    });
    return res.end();
  }

  const wantsVisual = wantsVisualResponse(rawQuestion);
  const visualQuery = wantsVisual ? cleanImageSearchPhrase(classification.sanitizedQuery) : '';
  const { attachment } = req.body || {};
  const hasAttachment = Boolean(attachment?.base64Data && attachment?.mimeType);
  const cacheKey = `chatv4:${wantsVisual ? 'img' : 'txt'}::${sysSettings.updatedAt}::${classification.mode}::${classification.sanitizedQuery.toLowerCase()}`;
  const cached = !hasAttachment ? RESPONSE_CACHE.get(cacheKey) : undefined;
  if (
    cached &&
    Date.now() - cached.createdAt < CACHE_TTL_MS &&
    (!Array.isArray(history) || history.length === 0)
  ) {
    await aiManagementStore.logQuery({
      aspirantId: studentId,
      planTier,
      sessionId,
      subject: syllabus.subject,
      paper: syllabus.paper,
      mode: classification.mode,
      responseTimeMs: Date.now() - startedAt,
      tokensEstimated: estimateTokens(rawQuestion, cached.answer),
      inputChars: rawQuestion.length,
      outputChars: cached.answer.length,
      status: 'success',
    });
    sendEvent({ type: 'chunk', text: stripExternalUrls(cached.answer) });
    if (wantsVisual && cached.images && cached.images.length > 0) {
      sendEvent({ type: 'images', images: cached.images });
    }
    sendEvent({
      type: 'done',
      engine: 'gemini-live',
      citations: [],
      images: wantsVisual ? cached.images || [] : [],
      cached: true,
    });
    return res.end();
  }

  try {
    const systemPrompt = buildAvishSystemPrompt({
      classification,
      syllabus,
      student,
      hasLiveSearch: true,
      aiSystemSettings: sysSettings,
    });

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .map((m: any) => `${m.sender === 'user' ? 'Student' : 'Notutorr AI'}: ${String(m.text || '').slice(0, 1200)}`)
          .join('\n')
      : '';

    const userTurnText = `${
      recentHistory ? `RECENT CONVERSATION CONTEXT:\n${recentHistory}\n\n` : ''
    }${classification.sanitizedQuery}${
      wantsVisual
        ? '\n\n(The student requested an image/diagram/map. Verified images are displayed cleanly alongside your answer — keep your text brief, exact, and direct.)'
        : ''
    }`;
    const fullPromptText = `${systemPrompt}\n\n${userTurnText}`;

    const promptContents: string | any[] = hasAttachment
      ? [
          {
            inlineData: {
              mimeType: String(attachment.mimeType),
              data: String(attachment.base64Data),
            },
          },
          { text: userTurnText },
        ]
      : userTurnText;

    const imagePromise =
      wantsVisual && visualQuery.length >= 3
        ? fetchWikimediaCommonsImages(visualQuery, 2, 'general').catch(() => [])
        : Promise.resolve<TopicImageItem[]>([]);

    const genAI = new GoogleGenAI({ apiKey });
    let fullText = '';
    let lastGrounding: any = null;
    const streamEnabled =
      sysSettings.serviceControls.streamingEnabled && sysSettings.modelConfiguration.streamingEnabled;

    if (streamEnabled) {
      for await (const chunk of streamWithFallback(genAI, promptContents, classification.requiresLiveResearch, {
        preferredModel: sysSettings.modelConfiguration.modelName,
        fallbackModel: sysSettings.modelConfiguration.fallbackModel,
        systemInstruction: systemPrompt,
        temperature: sysSettings.modelConfiguration.temperature,
        maxOutputTokens: Math.min(2048, sysSettings.modelConfiguration.maxOutputTokens || 2048),
      })) {
        if (chunk.text) {
          fullText += chunk.text;
          sendEvent({ type: 'chunk', text: chunk.text });
        }
        if (chunk.groundingMetadata) lastGrounding = chunk.groundingMetadata;
      }
    } else {
      const generated = await generateWithFallback(genAI, promptContents, classification.requiresLiveResearch, {
        preferredModel: sysSettings.modelConfiguration.modelName,
        fallbackModel: sysSettings.modelConfiguration.fallbackModel,
        systemInstruction: systemPrompt,
        temperature: sysSettings.modelConfiguration.temperature,
        maxOutputTokens: Math.min(2048, sysSettings.modelConfiguration.maxOutputTokens || 2048),
        timeoutMs: (sysSettings.modelConfiguration.requestTimeoutSeconds || 45) * 1000,
      });
      fullText = generated.text;
      lastGrounding = generated.groundingMetadata;
      if (fullText) sendEvent({ type: 'chunk', text: fullText });
    }

    const images = await imagePromise;
    if (wantsVisual && images.length > 0) {
      sendEvent({ type: 'images', images });
    }

    const cleanFullText = stripExternalUrls(fullText);
    if (cleanFullText && !hasAttachment && (!Array.isArray(history) || history.length === 0)) {
      RESPONSE_CACHE.set(cacheKey, {
        answer: cleanFullText,
        citations: [],
        images: wantsVisual ? images : [],
        createdAt: Date.now(),
      });
    }

    await aiManagementStore.logQuery({
      aspirantId: studentId,
      planTier,
      sessionId,
      subject: syllabus.subject,
      paper: syllabus.paper,
      mode: classification.mode,
      responseTimeMs: Date.now() - startedAt,
      tokensEstimated: estimateTokens(fullPromptText, cleanFullText),
      inputChars: rawQuestion.length,
      outputChars: cleanFullText.length,
      status: 'success',
    });

    sendEvent({
      type: 'done',
      engine: 'gemini-live',
      citations: [],
      images: wantsVisual ? images : [],
      qualityChecked: true,
    });
    return res.end();
  } catch (err: any) {
    console.error('POST /api/ai-tutor/stream error:', err?.message || err);
    await aiManagementStore.logQuery({
      aspirantId: studentId,
      planTier,
      sessionId,
      subject: syllabus.subject,
      paper: syllabus.paper,
      mode: classification.mode,
      responseTimeMs: Date.now() - startedAt,
      tokensEstimated: 0,
      inputChars: rawQuestion.length,
      outputChars: 0,
      status: 'failed',
      errorMessage: err?.message || 'Streaming failed',
    });
    sendEvent({
      type: 'error',
      message: err?.message || 'Notutorr AI streaming failed.',
    });
    return res.end();
  }
});

// POST /api/ai-tutor/ask — Non-streaming Notutorr AI endpoint governed by Admin settings
aiTutorRouter.post('/ask', avishRateLimit, async (req: Request, res: Response) => {
  const startedAt = Date.now();
  try {
    const { question, mode = 'auto', history = [], sessionId } = req.body || {};
    const rawQuestion = String(question || '').trim();
    const classification = classifyAvishQuestion(rawQuestion, String(mode));
    if (!classification.sanitizedQuery) {
      return res.status(400).json({ success: false, message: 'Question is required.' });
    }
    if (classification.injectionFlagged) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a legitimate UPSC academic, mentorship, or exam question.',
      });
    }

    const [pageSettings, sysSettings, acct] = await Promise.all([
      aiManagementStore.getPageSettings(),
      aiManagementStore.getSystemSettings(),
      resolveAiStudentPlan(req),
    ]);

    if (!pageSettings.isEnabled || !sysSettings.serviceControls.aiServiceEnabled) {
      return res.status(503).json({
        success: false,
        maintenance: true,
        message:
          sysSettings.serviceControls.maintenanceMessage ||
          'Notutorr AI is currently undergoing scheduled maintenance.',
      });
    }

    if (Array.isArray(history) && history.length > 0 && !sysSettings.serviceControls.followUpEnabled) {
      return res.status(403).json({
        success: false,
        followUpBlocked: true,
        message: 'Follow-up questions are currently disabled by administrator. Start a New Chat to ask another question.',
      });
    }

    const boundary = evaluateChatBoundary(rawQuestion);
    if (!boundary.allowed) {
      return res.json({
        success: true,
        mode: 'boundary-guard',
        classification,
        syllabus: mapQuestionToSyllabus(classification.sanitizedQuery),
        answer: boundary.politeReply,
        citations: [],
        images: [],
      });
    }

    const syllabus = mapQuestionToSyllabus(classification.sanitizedQuery);
    const planTier = acct.planTier;
    const studentId = acct.studentId;
    const quota = await aiManagementStore.checkStudentQuota(studentId, planTier, rawQuestion);
    if (!quota.allowed) {
      await aiManagementStore.logQuery({
        aspirantId: studentId,
        planTier,
        sessionId,
        subject: syllabus.subject,
        paper: syllabus.paper,
        mode: classification.mode,
        responseTimeMs: Date.now() - startedAt,
        tokensEstimated: 0,
        inputChars: rawQuestion.length,
        outputChars: 0,
        status: 'blocked',
        errorMessage: quota.reason,
      });
      return res.status(429).json({
        success: false,
        quotaBlocked: true,
        message: quota.reason || 'Usage limit reached for your subscription plan.',
      });
    }

    const student = getStudentContext(req);
    recordAvishUsage(student.id, classification.mode, syllabus.paper, classification.strategy);

    const apiKey =
      sysSettings.modelConfiguration.provider === 'gemini' ? await resolveGeminiApiKey() : '';
    if (!apiKey) {
      await aiManagementStore.logQuery({
        aspirantId: studentId,
        planTier,
        sessionId,
        subject: syllabus.subject,
        paper: syllabus.paper,
        mode: classification.mode,
        responseTimeMs: Date.now() - startedAt,
        tokensEstimated: 0,
        inputChars: rawQuestion.length,
        outputChars: 0,
        status: 'success',
      });
      return res.json({
        success: true,
        mode: 'curated-mentor',
        classification,
        syllabus,
        answer: null,
        citations: [],
      });
    }

    const { attachment } = req.body || {};
    const hasAttachment = Boolean(attachment?.base64Data && attachment?.mimeType);
    const wantsVisual = wantsVisualResponse(rawQuestion);
    const visualQuery = wantsVisual ? cleanImageSearchPhrase(classification.sanitizedQuery) : '';

    const systemPrompt = buildAvishSystemPrompt({
      classification,
      syllabus,
      student,
      hasLiveSearch: true,
      aiSystemSettings: sysSettings,
    });

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .map((m: any) => `${m.sender === 'user' ? 'Student' : 'Notutorr AI'}: ${String(m.text || '').slice(0, 1200)}`)
          .join('\n')
      : '';

    const userTurnText = `${
      recentHistory ? `RECENT CONVERSATION CONTEXT:\n${recentHistory}\n\n` : ''
    }${classification.sanitizedQuery}${
      wantsVisual
        ? '\n\n(The student requested an image/diagram/map. Verified images are displayed cleanly alongside your answer — keep your text brief, exact, and direct.)'
        : ''
    }`;
    const fullPromptText = `${systemPrompt}\n\n${userTurnText}`;

    const promptContents: string | any[] = hasAttachment
      ? [
          {
            inlineData: {
              mimeType: String(attachment.mimeType),
              data: String(attachment.base64Data),
            },
          },
          { text: userTurnText },
        ]
      : userTurnText;

    const genAI = new GoogleGenAI({ apiKey });
    const [generated, images] = await Promise.all([
      generateWithFallback(
        genAI,
        promptContents,
        classification.requiresLiveResearch,
        {
          preferredModel: sysSettings.modelConfiguration.modelName,
          fallbackModel: sysSettings.modelConfiguration.fallbackModel,
          systemInstruction: systemPrompt,
          temperature: sysSettings.modelConfiguration.temperature,
          maxOutputTokens: Math.min(2048, sysSettings.modelConfiguration.maxOutputTokens || 2048),
          timeoutMs: (sysSettings.modelConfiguration.requestTimeoutSeconds || 45) * 1000,
        }
      ),
      wantsVisual && visualQuery.length >= 3
        ? fetchWikimediaCommonsImages(visualQuery, 2, 'general').catch(() => [])
        : Promise.resolve<TopicImageItem[]>([]),
    ]);

    const answerText = stripExternalUrls(generated.text);

    await aiManagementStore.logQuery({
      aspirantId: studentId,
      planTier,
      sessionId,
      subject: syllabus.subject,
      paper: syllabus.paper,
      mode: classification.mode,
      responseTimeMs: Date.now() - startedAt,
      tokensEstimated: estimateTokens(fullPromptText, answerText),
      inputChars: rawQuestion.length,
      outputChars: answerText.length,
      status: 'success',
    });

    return res.json({
      success: true,
      mode: 'gemini-live',
      classification,
      syllabus,
      answer: answerText || null,
      citations: [],
      images: wantsVisual ? images : [],
    });
  } catch (err: any) {
    console.error('POST /api/ai-tutor/ask error:', err?.message || err);
    return res.status(500).json({
      success: false,
      message: err?.message || 'Notutorr AI generation failed.',
    });
  }
});

// POST /api/ai-tutor/ocr-answer — Transcribe handwritten/printed image or PDF Mains answer into text
aiTutorRouter.post('/ocr-answer', avishRateLimit, async (req: Request, res: Response) => {
  try {
    const { mimeType, base64Data, fileName } = req.body || {};
    if (!base64Data || !mimeType) {
      return res.status(400).json({
        success: false,
        message: 'Image (JPEG/PNG) or PDF file data is required for OCR.',
      });
    }

    const apiKey = await resolveGeminiApiKey();
    if (!apiKey) {
      return res.status(503).json({
        success: false,
        message: 'OCR service requires GEMINI_API_KEY configuration on the server.',
      });
    }

    const genAI = new GoogleGenAI({ apiKey });
    const ocrPrompt = `You are a precise OCR transcription assistant for UPSC Mains answer sheets (${fileName || 'uploaded file'}).
Transcribe ONLY the student's written answer verbatim into clean, readable plain text:
- Preserve paragraph breaks, headings, bullet points, and numbering.
- Do NOT evaluate, correct, summarize, or add any commentary.
- If a word or phrase is genuinely illegible, write [illegible] in place of guessing.
- If the image/PDF contains no readable answer, reply with: [NO_READABLE_TEXT]`;

    const generated = await generateWithFallback(
      genAI,
      [
        {
          inlineData: {
            mimeType: String(mimeType),
            data: String(base64Data),
          },
        },
        { text: ocrPrompt },
      ],
      false
    );

    const extractedText = generated.text.trim();
    return res.json({
      success: true,
      extractedText,
      wordCount: countAnswerWords(extractedText),
    });
  } catch (err: any) {
    console.error('POST /api/ai-tutor/ocr-answer error:', err);
    return res.status(500).json({
      success: false,
      message: err?.message || 'OCR extraction failed. Please try a clearer image or PDF.',
    });
  }
});

// POST /api/ai-tutor/evaluate — Dedicated Notutorr AI UPSC Mains Answer Examiner (20-Module Master Skill)
aiTutorRouter.post('/evaluate', avishRateLimit, async (req: Request, res: Response) => {
  try {
    const {
      question,
      studentAnswer,
      maxMarks = 15,
      wordLimit,
      paperType = 'auto',
      attachment,
    } = req.body || {};

    const cleanQ =
      String(question || '').trim() ||
      'Identify the UPSC Mains question from the submitted answer sheet (or infer the central question if only the answer is provided).';
    const cleanAns = String(studentAnswer || '').trim();
    const hasAttachment = Boolean(attachment?.base64Data && attachment?.mimeType);

    if (!cleanAns && !hasAttachment) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an answer image/PDF or enter your written answer.',
      });
    }

    const numericMaxMarks = Math.max(5, Math.min(250, Number(maxMarks || 15)));
    const resolvedWordLimit = Math.max(50, Math.min(2500, Number(wordLimit || getDefaultWordLimit(numericMaxMarks))));
    const wordCount = cleanAns ? countAnswerWords(cleanAns) : null;

    const syllabus = mapQuestionToSyllabus(cleanQ);
    const student = getStudentContext(req);
    recordAvishUsage(student.id, 'examiner', syllabus.paper, 'QUICK_ANSWER');

    const apiKey = await resolveGeminiApiKey();
    if (!apiKey) {
      return res.json({
        success: true,
        mode: 'curated-mentor',
        rubricVersion: MAINS_EVALUATOR_RUBRIC_VERSION,
        wordCount,
        wordLimit: resolvedWordLimit,
        maxMarks: numericMaxMarks,
        syllabus,
        evaluation: `### Mains Answer Evaluation (Offline Rubric Guide)\n\n**Question:** ${cleanQ}\n**Syllabus Mapping:** ${syllabus.paper} — ${syllabus.subject}\n**Word Count:** ${wordCount ?? 'Attachment'} / ${resolvedWordLimit} words\n\n*Live AI Examiner is awaiting \`GEMINI_API_KEY\` configuration on the server. Meanwhile, self-check against the 6-Dimensional Rubric: Demand (25%), Knowledge & Accuracy (20%), Analytical Depth (20%), Multidimensionality (15%), Structure & Presentation (10%), and Examples & Value Addition (10%).*\n\n${MANDATORY_EVALUATION_DISCLAIMER}`,
      });
    }

    const evaluatorPrompt = buildMainsEvaluatorPrompt({
      question: cleanQ,
      studentAnswer: cleanAns,
      maxMarks: numericMaxMarks,
      wordLimit: resolvedWordLimit,
      paperType: String(paperType || 'auto'),
      hasAttachment,
      attachmentName: attachment?.fileName ? String(attachment.fileName) : undefined,
      syllabus,
      student,
    });

    const contents: string | any[] = hasAttachment
      ? [
          {
            inlineData: {
              mimeType: String(attachment.mimeType),
              data: String(attachment.base64Data),
            },
          },
          { text: evaluatorPrompt },
        ]
      : evaluatorPrompt;

    const genAI = new GoogleGenAI({ apiKey });
    const generated = await generateWithFallback(genAI, contents, false);

    return res.json({
      success: true,
      mode: 'gemini-live',
      rubricVersion: MAINS_EVALUATOR_RUBRIC_VERSION,
      wordCount,
      wordLimit: resolvedWordLimit,
      maxMarks: numericMaxMarks,
      syllabus,
      evaluation: generated.text,
    });
  } catch (err: any) {
    console.error('POST /api/ai-tutor/evaluate error:', err);
    return res.status(500).json({ success: false, message: err?.message || 'Evaluation failed.' });
  }
});

// POST /api/ai-tutor/revision — Generate One-Page Notes, Flashcards & Mind Map
aiTutorRouter.post('/revision', avishRateLimit, async (req: Request, res: Response) => {
  try {
    const { topic } = req.body || {};
    const classification = classifyAvishQuestion(String(topic || ''), 'revision');
    if (!classification.sanitizedQuery) {
      return res.status(400).json({ success: false, message: 'Topic is required.' });
    }
    const syllabus = mapQuestionToSyllabus(classification.sanitizedQuery);
    const student = getStudentContext(req);
    recordAvishUsage(student.id, 'revision', syllabus.paper, 'QUICK_ANSWER');

    const apiKey = await resolveGeminiApiKey();
    if (!apiKey) {
      return res.json({
        success: true,
        mode: 'curated-mentor',
        syllabus,
        revisionPack: null,
      });
    }

    const systemPrompt = buildAvishSystemPrompt({
      classification,
      syllabus,
      student,
      hasLiveSearch: false,
    });

    const genAI = new GoogleGenAI({ apiKey });
    const generated = await generateWithFallback(
      genAI,
      `${systemPrompt}\n\nCreate a complete Revision & Memory Pack for: "${classification.sanitizedQuery}"`,
      false
    );

    return res.json({
      success: true,
      mode: 'gemini-live',
      syllabus,
      revisionPack: generated.text || null,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'Revision generation failed.' });
  }
});

// GET /api/ai-tutor/benchmark — Returns the 13-category AVISH evaluation dataset + classifier pass rate
aiTutorRouter.get('/benchmark', requireAdminAuth, (_req: Request, res: Response) => {
  const results = AVISH_EVALUATION_DATASET.map((tc) => {
    const cls = classifyAvishQuestion(tc.prompt, 'auto');
    const syl = mapQuestionToSyllabus(tc.prompt);
    return {
      id: tc.id,
      category: tc.category,
      expectedMode: tc.expectedMode,
      detectedMode: cls.mode,
      modeMatch: cls.mode === tc.expectedMode,
      expectedPaper: tc.expectedPaper,
      detectedPaper: syl.paper,
      paperMatch: syl.paper === tc.expectedPaper,
      strategy: cls.strategy,
      rubricChecks: tc.rubricChecks,
    };
  });

  const modeAccuracy = Math.round(
    (results.filter((r) => r.modeMatch).length / results.length) * 100
  );
  const paperAccuracy = Math.round(
    (results.filter((r) => r.paperMatch).length / results.length) * 100
  );

  res.json({
    success: true,
    brand: AVISH_BRAND.name,
    syllabusVersion: UPSC_SYLLABUS_VERSION,
    totalCases: results.length,
    modeAccuracyPercent: modeAccuracy,
    paperAccuracyPercent: paperAccuracy,
    usage: (db.get() as any)?.avishUsage || { totalQueries: 0 },
    results,
  });
});

// ============================================================================
// ADMIN MANAGEMENT ENDPOINTS (/api/ai-tutor/admin/* — protected by requireAdminAuth)
// ============================================================================

aiTutorRouter.use('/admin', requireAdminAuth);

aiTutorRouter.get('/admin/overview', async (_req: Request, res: Response) => {
  try {
    const overview = await aiManagementStore.getOverviewStats();
    res.json({ success: true, overview });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load AI overview.' });
  }
});

aiTutorRouter.get('/admin/settings', async (_req: Request, res: Response) => {
  try {
    const [pageSettings, systemSettings, secretStatus] = await Promise.all([
      aiManagementStore.getPageSettings(),
      aiManagementStore.getSystemSettings(),
      aiManagementStore.getSecretStatus(),
    ]);
    res.json({
      success: true,
      pageSettings,
      systemSettings,
      secretStatus,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load AI settings.' });
  }
});

aiTutorRouter.put('/admin/page-settings', async (req: Request, res: Response) => {
  try {
    const pageSettings = await aiManagementStore.savePageSettings(req.body || {});
    await aiManagementStore.logAdminAudit({
      adminActor: getAdminActor(req),
      action: 'UPDATED_PAGE_AND_APPEARANCE_SETTINGS',
      targetId: 'ai_page_settings',
    });
    res.json({ success: true, pageSettings });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err?.message || 'Failed to save page settings.' });
  }
});

aiTutorRouter.put('/admin/system-instructions', async (req: Request, res: Response) => {
  try {
    const { systemPrompt, responseStyle, languageSettings, answerFormat } = req.body || {};
    const systemSettings = await aiManagementStore.saveSystemSettings({
      ...(typeof systemPrompt === 'string' ? { systemPrompt } : {}),
      ...(typeof responseStyle === 'string' ? { responseStyle } : {}),
      ...(languageSettings ? { languageSettings } : {}),
      ...(answerFormat ? { answerFormat } : {}),
    });
    RESPONSE_CACHE.clear();
    await aiManagementStore.logAdminAudit({
      adminActor: getAdminActor(req),
      action: 'UPDATED_AI_SYSTEM_INSTRUCTIONS',
      targetId: 'ai_system_settings',
    });
    res.json({ success: true, systemSettings });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err?.message || 'Failed to save instructions.' });
  }
});

aiTutorRouter.put('/admin/model-config', async (req: Request, res: Response) => {
  try {
    const { modelConfiguration, customApiKey, clearCustomApiKey } = req.body || {};
    const systemSettings = await aiManagementStore.saveSystemSettings(
      { ...(modelConfiguration ? { modelConfiguration } : {}) },
      { customApiKey, clearCustomApiKey }
    );
    const secretStatus = await aiManagementStore.getSecretStatus();
    await aiManagementStore.logAdminAudit({
      adminActor: getAdminActor(req),
      action: 'UPDATED_AI_MODEL_CONFIGURATION',
      targetId: 'ai_system_settings',
      metadata: {
        provider: systemSettings.modelConfiguration.provider,
        modelName: systemSettings.modelConfiguration.modelName,
        updatedApiKey: Boolean(customApiKey || clearCustomApiKey),
      },
    });
    res.json({ success: true, systemSettings, secretStatus });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err?.message || 'Failed to save model configuration.' });
  }
});

aiTutorRouter.put('/admin/usage-limits', async (req: Request, res: Response) => {
  try {
    const { usageLimits } = req.body || {};
    const systemSettings = await aiManagementStore.saveSystemSettings({ usageLimits });
    await aiManagementStore.logAdminAudit({
      adminActor: getAdminActor(req),
      action: 'UPDATED_AI_USAGE_LIMITS',
      targetId: 'ai_system_settings',
    });
    res.json({ success: true, systemSettings });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err?.message || 'Failed to save usage limits.' });
  }
});

aiTutorRouter.put('/admin/service-controls', async (req: Request, res: Response) => {
  try {
    const { serviceControls } = req.body || {};
    const systemSettings = await aiManagementStore.saveSystemSettings({ serviceControls });
    await aiManagementStore.logAdminAudit({
      adminActor: getAdminActor(req),
      action: 'UPDATED_AI_SERVICE_CONTROLS',
      targetId: 'ai_system_settings',
      metadata: {
        aiServiceEnabled: systemSettings.serviceControls.aiServiceEnabled,
        streamingEnabled: systemSettings.serviceControls.streamingEnabled,
      },
    });
    res.json({ success: true, systemSettings });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err?.message || 'Failed to save service controls.' });
  }
});

aiTutorRouter.get('/admin/conversations', async (req: Request, res: Response) => {
  try {
    const conversations = await aiManagementStore.listConversations({
      search: String(req.query.search || ''),
      user: String(req.query.user || ''),
      date: String(req.query.date || ''),
      status: (String(req.query.status || 'all') as 'all' | 'active' | 'archived'),
    });
    res.json({ success: true, conversations });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load conversations.' });
  }
});

aiTutorRouter.post('/admin/conversations/:id/inspect', async (req: Request, res: Response) => {
  try {
    const reason = String(req.body?.auditReason || '').trim();
    if (reason.length < 5) {
      return res.status(400).json({
        success: false,
        message: 'A brief audit justification reason (minimum 5 characters) is required to inspect a student conversation.',
      });
    }
    const conversation = await aiManagementStore.inspectConversationWithAudit(
      req.params.id,
      getAdminActor(req),
      reason
    );
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found.' });
    }
    res.json({ success: true, conversation });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to inspect conversation.' });
  }
});

aiTutorRouter.patch('/admin/conversations/:id', async (req: Request, res: Response) => {
  try {
    const status = req.body?.status === 'archived' ? 'archived' : 'active';
    const updated = await aiManagementStore.updateConversationStatus(
      req.params.id,
      status,
      getAdminActor(req)
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Conversation not found.' });
    }
    res.json({ success: true, status });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to update conversation.' });
  }
});

aiTutorRouter.delete('/admin/conversations/:id', async (req: Request, res: Response) => {
  try {
    const removed = await aiManagementStore.deleteConversationAsAdmin(
      req.params.id,
      getAdminActor(req)
    );
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Conversation not found.' });
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to delete conversation.' });
  }
});

aiTutorRouter.get('/admin/analytics', async (req: Request, res: Response) => {
  try {
    const report = await aiManagementStore.getAnalyticsReport({
      range: String(req.query.range || '30d'),
      from: req.query.from ? String(req.query.from) : undefined,
      to: req.query.to ? String(req.query.to) : undefined,
    });
    res.json({ success: true, report });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load AI analytics.' });
  }
});

// ============================================================================
// NOTUTORR KNOWLEDGE & RESEARCH ENGINE ROUTES (Student + Admin)
// ============================================================================

aiTutorRouter.get('/knowledge/state', async (req: Request, res: Response) => {
  try {
    const { studentId } = await resolveAiStudentPlan(req);
    const [searchHistory, bookmarks, adminConfig] = await Promise.all([
      knowledgeEngineStore.getSearchHistory(studentId),
      knowledgeEngineStore.getBookmarks(studentId),
      knowledgeEngineStore.getAdminConfig(),
    ]);
    res.json({
      success: true,
      searchHistory,
      bookmarks,
      adminSettingsSummary: {
        enableImageRetrieval: adminConfig.enableImageRetrieval,
        currentAffairsWindowMonths: adminConfig.currentAffairsWindowMonths,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load Knowledge state.' });
  }
});

aiTutorRouter.get('/knowledge/topic/:slug', async (req: Request, res: Response) => {
  try {
    const cfg = await knowledgeEngineStore.getAdminConfig();
    const cached = await knowledgeEngineStore.getCachedBriefBySlug(req.params.slug, cfg.cacheTtlHours);
    if (!cached) {
      return res.status(404).json({ success: false, message: 'Cached academic brief not found.' });
    }
    res.json({ success: true, brief: cached });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load topic brief.' });
  }
});

aiTutorRouter.post('/knowledge/search/stream', avishRateLimit, async (req: Request, res: Response) => {
  const startedAt = Date.now();
  const { query, forceRefresh = false } = req.body || {};
  const cleanQuery = String(query || '').trim();
  const classificationCheck = classifyAvishQuestion(cleanQuery, 'research');

  if (!classificationCheck.sanitizedQuery) {
    return res.status(400).json({ success: false, message: 'Please enter a topic or question to research.' });
  }
  if (classificationCheck.injectionFlagged) {
    return res.status(400).json({ success: false, message: 'Please enter a legitimate UPSC academic topic.' });
  }

  const [pageSettings, sysSettings, acct, knowledgeCfg] = await Promise.all([
    aiManagementStore.getPageSettings(),
    aiManagementStore.getSystemSettings(),
    resolveAiStudentPlan(req),
    knowledgeEngineStore.getAdminConfig(),
  ]);

  if (!pageSettings.isEnabled || !sysSettings.serviceControls.aiServiceEnabled) {
    return res.status(503).json({
      success: false,
      maintenance: true,
      message: sysSettings.serviceControls.maintenanceMessage || 'Notutorr AI is currently in maintenance mode.',
    });
  }

  const quota = await aiManagementStore.checkStudentQuota(acct.studentId, acct.planTier, cleanQuery);
  if (!quota.allowed) {
    return res.status(429).json({
      success: false,
      quotaBlocked: true,
      message: quota.reason || 'Usage limit reached for your subscription plan.',
    });
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const abortController = new AbortController();
  req.on('close', () => abortController.abort());

  const sendEvent = (payload: any) => {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  try {
    const apiKey =
      sysSettings.modelConfiguration.provider === 'gemini' ? await resolveGeminiApiKey() : '';

    const brief = await generateAcademicBrief({
      query: cleanQuery,
      apiKey,
      adminConfig: knowledgeCfg,
      aiSystemSettings: sysSettings,
      forceRefresh: Boolean(forceRefresh),
      onStage: (step, label) => sendEvent({ type: 'stage', step, label }),
      abortSignal: abortController.signal,
    });

    await knowledgeEngineStore.recordSearchHistory(
      acct.studentId,
      cleanQuery,
      brief.slug,
      brief.classification.categories
    );

    const kClass = classifyKnowledgeTopic(cleanQuery);
    await aiManagementStore.logQuery({
      aspirantId: acct.studentId,
      planTier: acct.planTier,
      subject: kClass.categories[0] || 'General Studies',
      paper: kClass.gsPapers[0] || 'GS-II',
      mode: 'knowledge_research',
      responseTimeMs: Date.now() - startedAt,
      tokensEstimated: Math.round(JSON.stringify(brief.sections).length / 4),
      inputChars: cleanQuery.length,
      outputChars: JSON.stringify(brief.sections).length,
      status: 'success',
    });

    sendEvent({ type: 'brief', brief });
    sendEvent({ type: 'done' });
    return res.end();
  } catch (err: any) {
    if (err?.message === 'Cancelled') {
      return res.end();
    }
    await aiManagementStore.logQuery({
      aspirantId: acct.studentId,
      planTier: acct.planTier,
      subject: 'Knowledge Research',
      paper: 'General',
      mode: 'knowledge_research',
      responseTimeMs: Date.now() - startedAt,
      tokensEstimated: 0,
      inputChars: cleanQuery.length,
      outputChars: 0,
      status: 'failed',
      errorMessage: err?.message || 'Brief generation failed',
    });
    sendEvent({ type: 'error', message: err?.message || 'Unable to generate academic brief.' });
    return res.end();
  }
});

aiTutorRouter.post('/knowledge/search', avishRateLimit, async (req: Request, res: Response) => {
  const startedAt = Date.now();
  try {
    const { query, forceRefresh = false } = req.body || {};
    const cleanQuery = String(query || '').trim();
    const classificationCheck = classifyAvishQuestion(cleanQuery, 'research');
    if (!classificationCheck.sanitizedQuery) {
      return res.status(400).json({ success: false, message: 'Search query is required.' });
    }
    if (classificationCheck.injectionFlagged) {
      return res.status(400).json({ success: false, message: 'Please enter a valid UPSC topic.' });
    }

    const [pageSettings, sysSettings, acct, knowledgeCfg] = await Promise.all([
      aiManagementStore.getPageSettings(),
      aiManagementStore.getSystemSettings(),
      resolveAiStudentPlan(req),
      knowledgeEngineStore.getAdminConfig(),
    ]);

    if (!pageSettings.isEnabled || !sysSettings.serviceControls.aiServiceEnabled) {
      return res.status(503).json({
        success: false,
        maintenance: true,
        message: sysSettings.serviceControls.maintenanceMessage || 'Notutorr AI is in maintenance mode.',
      });
    }

    const quota = await aiManagementStore.checkStudentQuota(acct.studentId, acct.planTier, cleanQuery);
    if (!quota.allowed) {
      return res.status(429).json({
        success: false,
        quotaBlocked: true,
        message: quota.reason || 'Usage limit reached.',
      });
    }

    const apiKey =
      sysSettings.modelConfiguration.provider === 'gemini' ? await resolveGeminiApiKey() : '';
    const brief = await generateAcademicBrief({
      query: cleanQuery,
      apiKey,
      adminConfig: knowledgeCfg,
      aiSystemSettings: sysSettings,
      forceRefresh: Boolean(forceRefresh),
    });

    await knowledgeEngineStore.recordSearchHistory(
      acct.studentId,
      cleanQuery,
      brief.slug,
      brief.classification.categories
    );

    const kClass = classifyKnowledgeTopic(cleanQuery);
    await aiManagementStore.logQuery({
      aspirantId: acct.studentId,
      planTier: acct.planTier,
      subject: kClass.categories[0] || 'General Studies',
      paper: kClass.gsPapers[0] || 'GS-II',
      mode: 'knowledge_research',
      responseTimeMs: Date.now() - startedAt,
      tokensEstimated: Math.round(JSON.stringify(brief.sections).length / 4),
      inputChars: cleanQuery.length,
      outputChars: JSON.stringify(brief.sections).length,
      status: 'success',
    });

    res.json({ success: true, brief });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Knowledge search failed.' });
  }
});

aiTutorRouter.post('/knowledge/bookmark', async (req: Request, res: Response) => {
  try {
    const { studentId } = await resolveAiStudentPlan(req);
    const { briefId, slug, topic, categories = [] } = req.body || {};
    if (!slug || !topic) {
      return res.status(400).json({ success: false, message: 'slug and topic are required.' });
    }
    const result = await knowledgeEngineStore.toggleBookmark(
      studentId,
      String(briefId || slug),
      String(slug),
      String(topic),
      Array.isArray(categories) ? categories : []
    );
    res.json({ success: true, ...result });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Bookmark update failed.' });
  }
});

aiTutorRouter.post('/knowledge/save-learning-space', async (req: Request, res: Response) => {
  try {
    const { studentId } = await resolveAiStudentPlan(req);
    const { slug } = req.body || {};
    const cfg = await knowledgeEngineStore.getAdminConfig();
    const brief = slug
      ? await knowledgeEngineStore.getCachedBriefBySlug(String(slug), cfg.cacheTtlHours * 30)
      : null;
    if (!brief) {
      return res.status(404).json({ success: false, message: 'Academic brief not found to save.' });
    }
    const saved = await knowledgeEngineStore.saveToLearningSpace(studentId, brief);
    res.json({ success: true, savedId: saved.id, topic: brief.topic });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to save to Learning Space.' });
  }
});

aiTutorRouter.post('/knowledge/followup', avishRateLimit, async (req: Request, res: Response) => {
  try {
    const { topic, briefSummary, question, history = [] } = req.body || {};
    const cleanQ = String(question || '').trim();
    if (!cleanQ || !topic) {
      return res.status(400).json({ success: false, message: 'Topic and follow-up question are required.' });
    }
    const [sysSettings, acct] = await Promise.all([
      aiManagementStore.getSystemSettings(),
      resolveAiStudentPlan(req),
    ]);
    if (!sysSettings.serviceControls.followUpEnabled) {
      return res.status(403).json({ success: false, message: 'Follow-up questions are disabled by administrator.' });
    }
    const quota = await aiManagementStore.checkStudentQuota(acct.studentId, acct.planTier, cleanQ);
    if (!quota.allowed) {
      return res.status(429).json({ success: false, quotaBlocked: true, message: quota.reason });
    }
    const apiKey =
      sysSettings.modelConfiguration.provider === 'gemini' ? await resolveGeminiApiKey() : '';
    const reply = await answerBriefFollowUp({
      topic: String(topic),
      briefSummary: String(briefSummary || ''),
      question: cleanQ,
      history: Array.isArray(history) ? history : [],
      apiKey,
      aiSystemSettings: sysSettings,
    });
    res.json({ success: true, ...reply });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Follow-up failed.' });
  }
});

// ADMIN KNOWLEDGE ENGINE MANAGEMENT ROUTES (already protected by aiTutorRouter.use('/admin', requireAdminAuth))
aiTutorRouter.get('/admin/knowledge-config', async (_req: Request, res: Response) => {
  try {
    const [knowledgeConfig, qualityTopics] = await Promise.all([
      knowledgeEngineStore.getAdminConfig(),
      knowledgeEngineStore.listTopicsForQualityAdmin(),
    ]);
    res.json({ success: true, knowledgeConfig, qualityTopics });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load Knowledge Engine admin config.' });
  }
});

aiTutorRouter.put('/admin/knowledge-config', async (req: Request, res: Response) => {
  try {
    const knowledgeConfig = await knowledgeEngineStore.saveAdminConfig(req.body || {});
    await aiManagementStore.logAdminAudit({
      adminActor: getAdminActor(req),
      action: 'UPDATED_KNOWLEDGE_ENGINE_CONFIG',
      targetId: 'knowledge_config',
    });
    res.json({ success: true, knowledgeConfig });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err?.message || 'Failed to save Knowledge Engine config.' });
  }
});

aiTutorRouter.post('/admin/knowledge-topics/:slug/flag', async (req: Request, res: Response) => {
  try {
    const flagged = Boolean(req.body?.flagged);
    const qualityNote = String(req.body?.qualityNote || '');
    const ok = await knowledgeEngineStore.flagTopicQuality(req.params.slug, flagged, qualityNote);
    if (!ok) return res.status(404).json({ success: false, message: 'Topic not found.' });
    await aiManagementStore.logAdminAudit({
      adminActor: getAdminActor(req),
      action: flagged ? 'FLAGGED_BRIEF_QUALITY' : 'CLEARED_BRIEF_FLAG',
      targetId: req.params.slug,
      reason: qualityNote,
    });
    res.json({ success: true, flagged, qualityNote });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to update quality flag.' });
  }
});

aiTutorRouter.post('/admin/knowledge-topics/:slug/regenerate', async (req: Request, res: Response) => {
  try {
    const slug = slugifyTopic(req.params.slug);
    const topics = await knowledgeEngineStore.listTopicsForQualityAdmin();
    const target = topics.find((t) => t.slug === slug);
    const topicTitle = String(req.body?.topic || target?.topic || slug.replace(/-/g, ' '));
    await knowledgeEngineStore.invalidateCachedTopic(slug);

    const [knowledgeCfg, sysSettings] = await Promise.all([
      knowledgeEngineStore.getAdminConfig(),
      aiManagementStore.getSystemSettings(),
    ]);
    const apiKey =
      sysSettings.modelConfiguration.provider === 'gemini' ? await resolveGeminiApiKey() : '';
    const brief = await generateAcademicBrief({
      query: topicTitle,
      apiKey,
      adminConfig: knowledgeCfg,
      aiSystemSettings: sysSettings,
      forceRefresh: true,
    });

    await aiManagementStore.logAdminAudit({
      adminActor: getAdminActor(req),
      action: 'REGENERATED_ACADEMIC_BRIEF',
      targetId: slug,
    });
    res.json({ success: true, brief });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Regeneration failed.' });
  }
});
