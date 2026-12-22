import crypto from 'crypto';
import { getPool, isPostgresEnabled, setPostgresReachable } from '../database/pgAdapter';
import { db } from '../database/db';
import {
  AiAdminConversationItem,
  AiAdminOverviewStats,
  AiAnalyticsReport,
  AiPageSettings,
  AiPlanKey,
  AiSystemSettings,
} from '../../types/aiManagement';

export const DEFAULT_AI_PAGE_SETTINGS: AiPageSettings = {
  id: 'default',
  pageTitle: 'Notutorr Mentor',
  subtitle: 'YOUR UPSC PREPARATION ASSISTANT',
  inputPlaceholder: 'Ask your UPSC question...',
  welcomeHeading: 'Notutorr Mentor',
  welcomeDescription: 'YOUR UPSC PREPARATION ASSISTANT',
  isEnabled: true,
  showNewChatButton: true,
  conversationHistoryEnabled: true,
  showCopyButton: true,
  appearanceSettings: {
    primaryAccentColor: '#2878F0',
    messageStyle: 'modern',
    inputVisible: true,
    copyButtonVisible: true,
    historyVisible: true,
  },
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_AI_SYSTEM_SETTINGS: AiSystemSettings = {
  id: 'default',
  systemPrompt:
    'You are Notutorr Mentor, an authoritative academic UPSC Civil Services Examination learning assistant. Provide accurate, structured, exam-relevant answers grounded in NCERTs, standard reference texts, Constitutional provisions, and official Indian government policy data.',
  responseStyle: 'Academic & Concise',
  languageSettings: {
    primaryLanguage: 'English',
    allowBilingualTerms: true,
    toneNote: 'Maintain a calm, scholarly, distraction-free academic tone.',
  },
  answerFormat: {
    upscInstructions:
      'Always map concepts to the relevant UPSC CSE Syllabus paper (Prelims, GS-I, GS-II, GS-III, GS-IV, Essay, or Optional) where helpful.',
    answerStructure:
      'Organize answers clearly using concise Markdown headings, bullet points, comparison tables when comparing concepts, and key exam takeaways.',
    responseLength: 'balanced',
    academicAccuracyInstructions:
      'Never fabricate Constitutional Articles, Supreme Court cases, committee names, statistics, or URLs. Explicitly clarify uncertainty when facts vary across sources.',
    currentAffairsInstructions:
      'Separate confirmed policy facts, institutional mechanisms, and multi-dimensional UPSC Mains analytical implications.',
    prelimsFormat:
      'For factual or Prelims queries, highlight subtle statement traps, constitutional vs. statutory status, and elimination cues.',
    mainsFormat:
      'For analytical Mains queries, structure into crisp Introduction, multi-dimensional Body points with evidence/data, Challenges, and balanced Conclusion.',
  },
  modelConfiguration: {
    provider: 'gemini',
    modelName: process.env.AVISH_AI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    fallbackModel: 'gemini-3.5-flash',
    temperature: 0.3,
    maxOutputTokens: 2048,
    streamingEnabled: true,
    requestTimeoutSeconds: 45,
    rateLimitPerMinute: 12,
  },
  usageLimits: {
    globalMaxInputLength: 4000,
    globalMaxResponseLength: 8000,
    plans: {
      Free: {
        enabled: true,
        dailyQuestions: 15,
        monthlyQuestions: 200,
        maxInputLength: 2000,
        maxResponseLength: 4000,
        rateLimitPerMinute: 6,
      },
      Basic: {
        enabled: true,
        dailyQuestions: 50,
        monthlyQuestions: 1000,
        maxInputLength: 3000,
        maxResponseLength: 6000,
        rateLimitPerMinute: 10,
      },
      Pro: {
        enabled: true,
        dailyQuestions: 150,
        monthlyQuestions: 3500,
        maxInputLength: 4000,
        maxResponseLength: 8000,
        rateLimitPerMinute: 15,
      },
      Premium: {
        enabled: true,
        dailyQuestions: 500,
        monthlyQuestions: 15000,
        maxInputLength: 6000,
        maxResponseLength: 10000,
        rateLimitPerMinute: 25,
      },
    },
  },
  serviceControls: {
    aiServiceEnabled: true,
    streamingEnabled: true,
    conversationHistoryEnabled: true,
    followUpEnabled: true,
    copyResponseEnabled: true,
    maintenanceMessage:
      'Notutorr Mentor is currently undergoing scheduled academic updates. Please check back shortly.',
    serviceUnavailableMessage:
      'Notutorr Mentor is temporarily unavailable for your current access tier. Please try again later or contact support.',
  },
  updatedAt: new Date().toISOString(),
};

let aiMgmtSchemaEnsured = false;

export async function ensureAiManagementSchema(): Promise<void> {
  if (aiMgmtSchemaEnsured || !isPostgresEnabled()) return;
  const p = getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS ai_page_settings (
      id TEXT PRIMARY KEY DEFAULT 'default',
      page_title TEXT NOT NULL DEFAULT 'Notutorr AI',
      subtitle TEXT NOT NULL DEFAULT 'Your UPSC Learning Assistant.',
      input_placeholder TEXT NOT NULL DEFAULT 'Ask anything about UPSC...',
      welcome_heading TEXT NOT NULL DEFAULT 'Notutorr AI',
      welcome_description TEXT NOT NULL DEFAULT 'Your UPSC Learning Assistant.',
      is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      show_new_chat_button BOOLEAN NOT NULL DEFAULT TRUE,
      conversation_history_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      show_copy_button BOOLEAN NOT NULL DEFAULT TRUE,
      appearance_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ai_system_settings (
      id TEXT PRIMARY KEY DEFAULT 'default',
      system_prompt TEXT NOT NULL DEFAULT '',
      response_style TEXT NOT NULL DEFAULT 'Academic & Concise',
      language_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
      answer_format JSONB NOT NULL DEFAULT '{}'::jsonb,
      model_configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
      usage_limits JSONB NOT NULL DEFAULT '{}'::jsonb,
      service_controls JSONB NOT NULL DEFAULT '{}'::jsonb,
      provider_secrets JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ai_tutor_sessions (
      id TEXT PRIMARY KEY,
      aspirant_id TEXT NOT NULL,
      title TEXT NOT NULL DEFAULT 'New Chat',
      category TEXT DEFAULT 'General Studies',
      messages JSONB NOT NULL DEFAULT '[]'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE ai_tutor_sessions ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
    ALTER TABLE ai_tutor_sessions ADD COLUMN IF NOT EXISTS question_count INTEGER NOT NULL DEFAULT 0;
    CREATE INDEX IF NOT EXISTS idx_ai_tutor_aspirant ON ai_tutor_sessions (aspirant_id, updated_at DESC);

    CREATE TABLE IF NOT EXISTS ai_query_logs (
      id TEXT PRIMARY KEY,
      aspirant_id TEXT NOT NULL,
      plan_tier TEXT NOT NULL DEFAULT 'Free',
      session_id TEXT,
      subject TEXT NOT NULL DEFAULT 'General Studies',
      paper TEXT NOT NULL DEFAULT 'General',
      mode TEXT NOT NULL DEFAULT 'auto',
      response_time_ms INTEGER NOT NULL DEFAULT 0,
      tokens_estimated INTEGER NOT NULL DEFAULT 0,
      input_chars INTEGER NOT NULL DEFAULT 0,
      output_chars INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'success',
      error_message TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_ai_query_logs_created ON ai_query_logs (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_ai_query_logs_user ON ai_query_logs (aspirant_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS ai_admin_audit_logs (
      id TEXT PRIMARY KEY,
      admin_actor TEXT NOT NULL DEFAULT 'admin',
      action TEXT NOT NULL,
      target_id TEXT DEFAULT '',
      reason TEXT DEFAULT '',
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_ai_admin_audit_created ON ai_admin_audit_logs (created_at DESC);
  `);
  aiMgmtSchemaEnsured = true;
}

function mergePageSettings(raw?: Partial<AiPageSettings> | null): AiPageSettings {
  return {
    ...DEFAULT_AI_PAGE_SETTINGS,
    ...(raw || {}),
    appearanceSettings: {
      ...DEFAULT_AI_PAGE_SETTINGS.appearanceSettings,
      ...(raw?.appearanceSettings || {}),
    },
  };
}

function mergeSystemSettings(raw?: Partial<AiSystemSettings> | null): AiSystemSettings {
  return {
    ...DEFAULT_AI_SYSTEM_SETTINGS,
    ...(raw || {}),
    languageSettings: {
      ...DEFAULT_AI_SYSTEM_SETTINGS.languageSettings,
      ...(raw?.languageSettings || {}),
    },
    answerFormat: {
      ...DEFAULT_AI_SYSTEM_SETTINGS.answerFormat,
      ...(raw?.answerFormat || {}),
    },
    modelConfiguration: {
      ...DEFAULT_AI_SYSTEM_SETTINGS.modelConfiguration,
      ...(raw?.modelConfiguration || {}),
    },
    usageLimits: {
      ...DEFAULT_AI_SYSTEM_SETTINGS.usageLimits,
      ...(raw?.usageLimits || {}),
      plans: {
        Free: { ...DEFAULT_AI_SYSTEM_SETTINGS.usageLimits.plans.Free, ...(raw?.usageLimits?.plans?.Free || {}) },
        Basic: { ...DEFAULT_AI_SYSTEM_SETTINGS.usageLimits.plans.Basic, ...(raw?.usageLimits?.plans?.Basic || {}) },
        Pro: { ...DEFAULT_AI_SYSTEM_SETTINGS.usageLimits.plans.Pro, ...(raw?.usageLimits?.plans?.Pro || {}) },
        Premium: { ...DEFAULT_AI_SYSTEM_SETTINGS.usageLimits.plans.Premium, ...(raw?.usageLimits?.plans?.Premium || {}) },
      },
    },
    serviceControls: {
      ...DEFAULT_AI_SYSTEM_SETTINGS.serviceControls,
      ...(raw?.serviceControls || {}),
    },
  };
}

function maskKey(key: string): string {
  if (!key || key.length < 8) return key ? 'Configured' : '';
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

function redactPii(text: string): string {
  return String(text || '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/\b(?:\+?91[-\s]?)?[6-9]\d{9}\b/g, '[redacted-phone]');
}

function isPgConnError(err: any): boolean {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === 'ECONNREFUSED' ||
    code === 'ETIMEDOUT' ||
    code === 'ENOTFOUND' ||
    msg.includes('econnrefused') ||
    msg.includes('timeout') ||
    msg.includes('connect')
  );
}

export const aiManagementStore = {
  async getPageSettings(): Promise<AiPageSettings> {
    if (!isPostgresEnabled()) {
      const local = (db.get() as any)?.aiPageSettings;
      return mergePageSettings(local);
    }
    try {
      await ensureAiManagementSchema();
      const res = await getPool().query('SELECT * FROM ai_page_settings WHERE id = $1 LIMIT 1', ['default']);
      if (!res.rows[0]) {
        const legacy = (db.get() as any)?.aiPageSettings;
        const merged = mergePageSettings(legacy);
        await getPool()
          .query(
            `INSERT INTO ai_page_settings
               (id, page_title, subtitle, input_placeholder, welcome_heading, welcome_description,
                is_enabled, show_new_chat_button, conversation_history_enabled, show_copy_button,
                appearance_settings, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,NOW())
             ON CONFLICT (id) DO NOTHING`,
            [
              'default',
              merged.pageTitle,
              merged.subtitle,
              merged.inputPlaceholder,
              merged.welcomeHeading,
              merged.welcomeDescription,
              merged.isEnabled,
              merged.showNewChatButton,
              merged.conversationHistoryEnabled,
              merged.showCopyButton,
              JSON.stringify(merged.appearanceSettings),
            ]
          )
          .catch(() => {});
        return merged;
      }
      const r = res.rows[0];
      return mergePageSettings({
        id: r.id,
        pageTitle: r.page_title,
        subtitle: r.subtitle,
        inputPlaceholder: r.input_placeholder,
        welcomeHeading: r.welcome_heading,
        welcomeDescription: r.welcome_description,
        isEnabled: r.is_enabled,
        showNewChatButton: r.show_new_chat_button,
        conversationHistoryEnabled: r.conversation_history_enabled,
        showCopyButton: r.show_copy_button,
        appearanceSettings: r.appearance_settings,
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
      });
    } catch (err) {
      if (isPgConnError(err)) setPostgresReachable(false);
      return mergePageSettings((db.get() as any)?.aiPageSettings);
    }
  },

  async savePageSettings(patch: Partial<AiPageSettings>): Promise<AiPageSettings> {
    const existing = await this.getPageSettings();
    const next = mergePageSettings({
      ...existing,
      ...patch,
      appearanceSettings: {
        ...existing.appearanceSettings,
        ...(patch.appearanceSettings || {}),
      },
      updatedAt: new Date().toISOString(),
    });

    db.update((draft: any) => {
      draft.aiPageSettings = next;
    });

    if (isPostgresEnabled()) {
      try {
        await ensureAiManagementSchema();
        await getPool().query(
          `INSERT INTO ai_page_settings
             (id, page_title, subtitle, input_placeholder, welcome_heading, welcome_description,
              is_enabled, show_new_chat_button, conversation_history_enabled, show_copy_button,
              appearance_settings, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,NOW())
           ON CONFLICT (id) DO UPDATE SET
             page_title = EXCLUDED.page_title,
             subtitle = EXCLUDED.subtitle,
             input_placeholder = EXCLUDED.input_placeholder,
             welcome_heading = EXCLUDED.welcome_heading,
             welcome_description = EXCLUDED.welcome_description,
             is_enabled = EXCLUDED.is_enabled,
             show_new_chat_button = EXCLUDED.show_new_chat_button,
             conversation_history_enabled = EXCLUDED.conversation_history_enabled,
             show_copy_button = EXCLUDED.show_copy_button,
             appearance_settings = EXCLUDED.appearance_settings,
             updated_at = NOW()`,
          [
            'default',
            next.pageTitle,
            next.subtitle,
            next.inputPlaceholder,
            next.welcomeHeading,
            next.welcomeDescription,
            next.isEnabled,
            next.showNewChatButton,
            next.conversationHistoryEnabled,
            next.showCopyButton,
            JSON.stringify(next.appearanceSettings),
          ]
        );
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
        else throw err;
      }
    }

    return next;
  },

  async getSystemSettings(): Promise<AiSystemSettings> {
    const readLocal = () => {
      const local = (db.get() as any)?.aiSystemSettings;
      const legacyPrompt = (db.get() as any)?.adminPlatformConfig?.askAiConfig?.systemPrompt;
      return mergeSystemSettings({
        ...(local || {}),
        ...(legacyPrompt && !local?.systemPrompt ? { systemPrompt: legacyPrompt } : {}),
      });
    };
    if (!isPostgresEnabled()) {
      return readLocal();
    }
    try {
      await ensureAiManagementSchema();
      const res = await getPool().query(
        `SELECT id, system_prompt, response_style, language_settings, answer_format,
                model_configuration, usage_limits, service_controls, updated_at
         FROM ai_system_settings WHERE id = $1 LIMIT 1`,
        ['default']
      );
      if (!res.rows[0]) {
        const legacy = (db.get() as any)?.aiSystemSettings;
        const merged = mergeSystemSettings(legacy);
        await getPool()
          .query(
            `INSERT INTO ai_system_settings
               (id, system_prompt, response_style, language_settings, answer_format,
                model_configuration, usage_limits, service_controls, provider_secrets, updated_at)
             VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb,'{}'::jsonb,NOW())
             ON CONFLICT (id) DO NOTHING`,
            [
              'default',
              merged.systemPrompt,
              merged.responseStyle,
              JSON.stringify(merged.languageSettings),
              JSON.stringify(merged.answerFormat),
              JSON.stringify(merged.modelConfiguration),
              JSON.stringify(merged.usageLimits),
              JSON.stringify(merged.serviceControls),
            ]
          )
          .catch(() => {});
        return merged;
      }
      const r = res.rows[0];
      return mergeSystemSettings({
        id: r.id,
        systemPrompt: r.system_prompt,
        responseStyle: r.response_style,
        languageSettings: r.language_settings,
        answerFormat: r.answer_format,
        modelConfiguration: r.model_configuration,
        usageLimits: r.usage_limits,
        serviceControls: r.service_controls,
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
      });
    } catch (err) {
      if (isPgConnError(err)) setPostgresReachable(false);
      return readLocal();
    }
  },

  async saveSystemSettings(
    patch: Partial<AiSystemSettings>,
    secretUpdate?: { customApiKey?: string; clearCustomApiKey?: boolean }
  ): Promise<AiSystemSettings> {
    const existing = await this.getSystemSettings();
    const next = mergeSystemSettings({
      ...existing,
      ...patch,
      languageSettings: {
        ...existing.languageSettings,
        ...(patch.languageSettings || {}),
      },
      answerFormat: {
        ...existing.answerFormat,
        ...(patch.answerFormat || {}),
      },
      modelConfiguration: {
        ...existing.modelConfiguration,
        ...(patch.modelConfiguration || {}),
      },
      usageLimits: {
        ...existing.usageLimits,
        ...(patch.usageLimits || {}),
        plans: {
          ...existing.usageLimits.plans,
          ...(patch.usageLimits?.plans || {}),
        },
      },
      serviceControls: {
        ...existing.serviceControls,
        ...(patch.serviceControls || {}),
      },
      updatedAt: new Date().toISOString(),
    });

    db.update((draft: any) => {
      draft.aiSystemSettings = next;
      if (secretUpdate?.clearCustomApiKey) {
        if (draft.aiProviderSecrets) delete draft.aiProviderSecrets.geminiApiKey;
      } else if (secretUpdate?.customApiKey && secretUpdate.customApiKey.trim()) {
        draft.aiProviderSecrets = {
          ...(draft.aiProviderSecrets || {}),
          geminiApiKey: secretUpdate.customApiKey.trim(),
        };
      }
    });

    if (isPostgresEnabled()) {
      try {
        await ensureAiManagementSchema();
        let secretsObj: Record<string, any> = {};
        const existingSecRes = await getPool().query(
          'SELECT provider_secrets FROM ai_system_settings WHERE id = $1 LIMIT 1',
          ['default']
        );
        if (existingSecRes.rows[0]?.provider_secrets) {
          secretsObj = { ...existingSecRes.rows[0].provider_secrets };
        }
        if (secretUpdate?.clearCustomApiKey) {
          delete secretsObj.geminiApiKey;
        } else if (secretUpdate?.customApiKey && secretUpdate.customApiKey.trim()) {
          secretsObj.geminiApiKey = secretUpdate.customApiKey.trim();
        }

        await getPool().query(
          `INSERT INTO ai_system_settings
             (id, system_prompt, response_style, language_settings, answer_format,
              model_configuration, usage_limits, service_controls, provider_secrets, updated_at)
           VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb,$9::jsonb,NOW())
           ON CONFLICT (id) DO UPDATE SET
             system_prompt = EXCLUDED.system_prompt,
             response_style = EXCLUDED.response_style,
             language_settings = EXCLUDED.language_settings,
             answer_format = EXCLUDED.answer_format,
             model_configuration = EXCLUDED.model_configuration,
             usage_limits = EXCLUDED.usage_limits,
             service_controls = EXCLUDED.service_controls,
             provider_secrets = EXCLUDED.provider_secrets,
             updated_at = NOW()`,
          [
            'default',
            next.systemPrompt,
            next.responseStyle,
            JSON.stringify(next.languageSettings),
            JSON.stringify(next.answerFormat),
            JSON.stringify(next.modelConfiguration),
            JSON.stringify(next.usageLimits),
            JSON.stringify(next.serviceControls),
            JSON.stringify(secretsObj),
          ]
        );
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
        else throw err;
      }
    }

    return next;
  },

  async resolveEffectiveGeminiApiKey(): Promise<string> {
    if (isPostgresEnabled()) {
      try {
        await ensureAiManagementSchema();
        const res = await getPool().query(
          'SELECT provider_secrets FROM ai_system_settings WHERE id = $1 LIMIT 1',
          ['default']
        );
        const custom = String(res.rows[0]?.provider_secrets?.geminiApiKey || '').trim();
        if (custom) return custom;
      } catch {
        // fall through to env
      }
    } else {
      const localKey = String((db.get() as any)?.aiProviderSecrets?.geminiApiKey || '').trim();
      if (localKey) return localKey;
    }

    const envKey = String(process.env.GEMINI_API_KEY || '').trim();
    if (!envKey || envKey === 'MY_GEMINI_API_KEY' || envKey === 'none') return '';
    return envKey;
  },

  async getSecretStatus(): Promise<{
    geminiKeyConfigured: boolean;
    hasEnvKey: boolean;
    hasCustomServerKey: boolean;
    maskedKeyHint: string;
  }> {
    const envKey = String(process.env.GEMINI_API_KEY || '').trim();
    const hasEnvKey = Boolean(envKey && envKey !== 'MY_GEMINI_API_KEY' && envKey !== 'none');
    let customKey = '';

    if (isPostgresEnabled()) {
      try {
        await ensureAiManagementSchema();
        const res = await getPool().query(
          'SELECT provider_secrets FROM ai_system_settings WHERE id = $1 LIMIT 1',
          ['default']
        );
        customKey = String(res.rows[0]?.provider_secrets?.geminiApiKey || '').trim();
      } catch {
        // ignore
      }
    } else {
      customKey = String((db.get() as any)?.aiProviderSecrets?.geminiApiKey || '').trim();
    }

    const active = customKey || (hasEnvKey ? envKey : '');
    return {
      geminiKeyConfigured: Boolean(active),
      hasEnvKey,
      hasCustomServerKey: Boolean(customKey),
      maskedKeyHint: active ? maskKey(active) : 'Not configured',
    };
  },

  async checkStudentQuota(
    aspirantId: string,
    plan: AiPlanKey,
    questionText: string
  ): Promise<{
    allowed: boolean;
    reason?: string;
    usedToday: number;
    usedThisMonth: number;
    dailyLimit: number;
    monthlyLimit: number;
    maxInputLength: number;
    planEnabled: boolean;
  }> {
    const sys = await this.getSystemSettings();
    const planRule = sys.usageLimits.plans[plan] || sys.usageLimits.plans.Free;
    const maxInputLength = Math.min(
      sys.usageLimits.globalMaxInputLength || 4000,
      planRule.maxInputLength || 4000
    );

    if (!planRule.enabled) {
      return {
        allowed: false,
        reason: `Notutorr AI access is currently disabled for the ${plan} plan.`,
        usedToday: 0,
        usedThisMonth: 0,
        dailyLimit: planRule.dailyQuestions,
        monthlyLimit: planRule.monthlyQuestions,
        maxInputLength,
        planEnabled: false,
      };
    }

    if (questionText.length > maxInputLength) {
      return {
        allowed: false,
        reason: `Question exceeds your ${plan} plan input limit (${questionText.length}/${maxInputLength} characters).`,
        usedToday: 0,
        usedThisMonth: 0,
        dailyLimit: planRule.dailyQuestions,
        monthlyLimit: planRule.monthlyQuestions,
        maxInputLength,
        planEnabled: true,
      };
    }

    let usedToday = 0;
    let usedThisMonth = 0;
    let usedLastMinute = 0;

    let pgQuotaLoaded = false;
    if (isPostgresEnabled()) {
      try {
        await ensureAiManagementSchema();
        const res = await getPool().query(
          `SELECT
             COUNT(*) FILTER (WHERE created_at >= DATE_TRUNC('day', NOW()) AND status != 'blocked')::int AS today_cnt,
             COUNT(*) FILTER (WHERE created_at >= DATE_TRUNC('month', NOW()) AND status != 'blocked')::int AS month_cnt,
             COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '1 minute' AND status != 'blocked')::int AS min_cnt
           FROM ai_query_logs
           WHERE aspirant_id = $1`,
          [aspirantId]
        );
        usedToday = Number(res.rows[0]?.today_cnt || 0);
        usedThisMonth = Number(res.rows[0]?.month_cnt || 0);
        usedLastMinute = Number(res.rows[0]?.min_cnt || 0);
        pgQuotaLoaded = true;
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
      }
    }
    if (!pgQuotaLoaded) {
      const logs: any[] = (db.get() as any)?.aiQueryLogs || [];
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      const oneMinAgo = now.getTime() - 60_000;
      for (const l of logs) {
        if (l.aspirantId !== aspirantId || l.status === 'blocked') continue;
        const ts = new Date(l.createdAt).getTime();
        if (ts >= startOfMonth) usedThisMonth++;
        if (ts >= startOfDay) usedToday++;
        if (ts >= oneMinAgo) usedLastMinute++;
      }
    }

    const rpmLimit = planRule.rateLimitPerMinute || sys.modelConfiguration.rateLimitPerMinute || 12;
    if (usedLastMinute >= rpmLimit) {
      return {
        allowed: false,
        reason: `Rate limit reached (${rpmLimit} questions/minute). Please wait a moment before sending another question.`,
        usedToday,
        usedThisMonth,
        dailyLimit: planRule.dailyQuestions,
        monthlyLimit: planRule.monthlyQuestions,
        maxInputLength,
        planEnabled: true,
      };
    }

    if (usedToday >= planRule.dailyQuestions) {
      return {
        allowed: false,
        reason: `Daily limit reached (${usedToday}/${planRule.dailyQuestions} questions on your ${plan} plan). Upgrade or try again tomorrow.`,
        usedToday,
        usedThisMonth,
        dailyLimit: planRule.dailyQuestions,
        monthlyLimit: planRule.monthlyQuestions,
        maxInputLength,
        planEnabled: true,
      };
    }

    if (usedThisMonth >= planRule.monthlyQuestions) {
      return {
        allowed: false,
        reason: `Monthly question limit reached (${usedThisMonth}/${planRule.monthlyQuestions} on your ${plan} plan).`,
        usedToday,
        usedThisMonth,
        dailyLimit: planRule.dailyQuestions,
        monthlyLimit: planRule.monthlyQuestions,
        maxInputLength,
        planEnabled: true,
      };
    }

    return {
      allowed: true,
      usedToday,
      usedThisMonth,
      dailyLimit: planRule.dailyQuestions,
      monthlyLimit: planRule.monthlyQuestions,
      maxInputLength,
      planEnabled: true,
    };
  },

  async logQuery(entry: {
    aspirantId: string;
    planTier: string;
    sessionId?: string;
    subject: string;
    paper: string;
    mode: string;
    responseTimeMs: number;
    tokensEstimated: number;
    inputChars: number;
    outputChars: number;
    status: 'success' | 'failed' | 'blocked';
    errorMessage?: string;
  }): Promise<void> {
    const id = `qlog-${crypto.randomUUID()}`;
    const createdAt = new Date().toISOString();
    try {
      db.update((draft: any) => {
        if (!Array.isArray(draft.aiQueryLogs)) draft.aiQueryLogs = [];
        draft.aiQueryLogs.unshift({ id, ...entry, createdAt });
        draft.aiQueryLogs = draft.aiQueryLogs.slice(0, 1000);
      });
      if (isPostgresEnabled()) {
        await ensureAiManagementSchema();
        await getPool().query(
          `INSERT INTO ai_query_logs
             (id, aspirant_id, plan_tier, session_id, subject, paper, mode,
              response_time_ms, tokens_estimated, input_chars, output_chars, status, error_message)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          [
            id,
            entry.aspirantId,
            entry.planTier,
            entry.sessionId || null,
            entry.subject,
            entry.paper,
            entry.mode,
            Math.max(0, Math.round(entry.responseTimeMs)),
            Math.max(0, Math.round(entry.tokensEstimated)),
            Math.max(0, Math.round(entry.inputChars)),
            Math.max(0, Math.round(entry.outputChars)),
            entry.status,
            String(entry.errorMessage || '').slice(0, 400),
          ]
        );
      }
    } catch {
      // telemetry logging is non-blocking
    }
  },

  async logAdminAudit(entry: {
    adminActor: string;
    action: string;
    targetId?: string;
    reason?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    const id = `aiaudit-${crypto.randomUUID()}`;
    const createdAt = new Date().toISOString();
    try {
      db.update((draft: any) => {
        if (!Array.isArray(draft.aiAdminAuditLogs)) draft.aiAdminAuditLogs = [];
        draft.aiAdminAuditLogs.unshift({ id, ...entry, createdAt });
        draft.aiAdminAuditLogs = draft.aiAdminAuditLogs.slice(0, 200);
      });
      if (isPostgresEnabled()) {
        await ensureAiManagementSchema();
        await getPool().query(
          `INSERT INTO ai_admin_audit_logs (id, admin_actor, action, target_id, reason, metadata)
           VALUES ($1,$2,$3,$4,$5,$6::jsonb)`,
          [
            id,
            entry.adminActor || 'admin',
            entry.action,
            entry.targetId || '',
            entry.reason || '',
            JSON.stringify(entry.metadata || {}),
          ]
        );
      }
    } catch {
      // ignore audit failures
    }
  },

  async getOverviewStats(): Promise<AiAdminOverviewStats> {
    const page = await this.getPageSettings();
    const sys = await this.getSystemSettings();
    const secrets = await this.getSecretStatus();

    const serviceStatus: 'operational' | 'maintenance' | 'unavailable' =
      !page.isEnabled || !sys.serviceControls.aiServiceEnabled
        ? 'maintenance'
        : sys.modelConfiguration.provider === 'gemini' && !secrets.geminiKeyConfigured
          ? 'unavailable'
          : 'operational';

    if (!isPostgresEnabled()) {
      const sessions: any[] = (db.get() as any)?.aiTutorSessions || [];
      const logs: any[] = (db.get() as any)?.aiQueryLogs || [];
      const audits: any[] = ((db.get() as any)?.aiAdminAuditLogs || []).slice(0, 12);

      const activeConversations = sessions.filter((s) => s.status !== 'archived').length;
      const archivedConversations = sessions.filter((s) => s.status === 'archived').length;
      const successLogs = logs.filter((l) => l.status === 'success');
      const failedLogs = logs.filter((l) => l.status === 'failed');
      const totalUserMsgs = sessions.reduce(
        (sum, s) => sum + (Array.isArray(s.messages) ? s.messages.filter((m: any) => m.sender === 'user').length : 0),
        0
      );
      const totalAiMsgs = sessions.reduce(
        (sum, s) => sum + (Array.isArray(s.messages) ? s.messages.filter((m: any) => m.sender === 'ai').length : 0),
        0
      );
      const totalQuestions = Math.max(logs.filter((l) => l.status !== 'blocked').length, totalUserMsgs);
      const responsesGenerated = Math.max(successLogs.length, totalAiMsgs);
      const userSet = new Set([
        ...sessions.map((s) => s.aspirantId).filter(Boolean),
        ...logs.map((l) => l.aspirantId).filter(Boolean),
      ]);
      const avgResponseTimeMs =
        successLogs.length > 0
          ? Math.round(successLogs.reduce((s, l) => s + Number(l.responseTimeMs || 0), 0) / successLogs.length)
          : 0;

      return {
        totalConversations: sessions.length,
        activeConversations,
        archivedConversations,
        totalQuestions,
        activeUsers: userSet.size,
        responsesGenerated,
        failedRequests: failedLogs.length,
        avgResponseTimeMs,
        serviceStatus,
        provider: sys.modelConfiguration.provider,
        modelName: sys.modelConfiguration.modelName,
        geminiConfigured: secrets.geminiKeyConfigured,
        recentAuditLogs: audits,
      };
    }

    await ensureAiManagementSchema();
    const p = getPool();
    const [sessRes, logRes, auditRes] = await Promise.all([
      p.query(`
        SELECT
          COUNT(*)::int AS total_conv,
          COUNT(*) FILTER (WHERE COALESCE(status, 'active') = 'active')::int AS active_conv,
          COUNT(*) FILTER (WHERE status = 'archived')::int AS archived_conv,
          COUNT(DISTINCT aspirant_id)::int AS sess_users,
          COALESCE(SUM(CASE WHEN question_count > 0 THEN question_count ELSE jsonb_array_length(messages) / 2 END), 0)::int AS est_sess_q
        FROM ai_tutor_sessions
      `),
      p.query(`
        SELECT
          COUNT(*) FILTER (WHERE status != 'blocked')::int AS logged_questions,
          COUNT(*) FILTER (WHERE status = 'success')::int AS success_cnt,
          COUNT(*) FILTER (WHERE status = 'failed')::int AS failed_cnt,
          COUNT(DISTINCT aspirant_id)::int AS log_users,
          COALESCE(ROUND(AVG(response_time_ms) FILTER (WHERE status = 'success' AND response_time_ms > 0)), 0)::int AS avg_ms
        FROM ai_query_logs
      `),
      p.query(`
        SELECT id, admin_actor, action, target_id, reason, created_at
        FROM ai_admin_audit_logs
        ORDER BY created_at DESC
        LIMIT 12
      `),
    ]);

    const sRow = sessRes.rows[0] || {};
    const lRow = logRes.rows[0] || {};

    return {
      totalConversations: Number(sRow.total_conv || 0),
      activeConversations: Number(sRow.active_conv || 0),
      archivedConversations: Number(sRow.archived_conv || 0),
      totalQuestions: Math.max(Number(lRow.logged_questions || 0), Number(sRow.est_sess_q || 0)),
      activeUsers: Math.max(Number(lRow.log_users || 0), Number(sRow.sess_users || 0)),
      responsesGenerated: Number(lRow.success_cnt || 0),
      failedRequests: Number(lRow.failed_cnt || 0),
      avgResponseTimeMs: Number(lRow.avg_ms || 0),
      serviceStatus,
      provider: sys.modelConfiguration.provider,
      modelName: sys.modelConfiguration.modelName,
      geminiConfigured: secrets.geminiKeyConfigured,
      recentAuditLogs: auditRes.rows.map((r) => ({
        id: r.id,
        adminActor: r.admin_actor,
        action: r.action,
        targetId: r.target_id,
        reason: r.reason,
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : '',
      })),
    };
  },

  async listConversations(filters: {
    search?: string;
    user?: string;
    status?: 'all' | 'active' | 'archived';
    date?: string;
  }): Promise<AiAdminConversationItem[]> {
    const aspirants: any[] = (db.get() as any)?.aspirants || [];
    const aspirantMap = new Map<string, any>();
    for (const a of aspirants) aspirantMap.set(a.id, a);

    const resolveUserInfo = (aspirantId: string) => {
      const a = aspirantMap.get(aspirantId);
      if (a) {
        const maskedEmail = a.email ? String(a.email).replace(/(^.).*(@.*$)/, '$1***$2') : '';
        return {
          userLabel: a.name ? `${a.name}${maskedEmail ? ` (${maskedEmail})` : ''}` : aspirantId,
          userPlan: a.membership?.plan || 'Free',
        };
      }
      return {
        userLabel: aspirantId === 'aspirant-current' ? 'Guest / Local Session' : `Aspirant (${aspirantId.slice(0, 10)})`,
        userPlan: 'Free',
      };
    };

    let rows: any[] = [];
    if (!isPostgresEnabled()) {
      rows = ((db.get() as any)?.aiTutorSessions || []).map((s: any) => ({
        id: s.id,
        aspirant_id: s.aspirantId || 'aspirant-current',
        title: s.title || 'New Chat',
        category: s.category || 'General Studies',
        question_count: Array.isArray(s.messages)
          ? s.messages.filter((m: any) => m.sender === 'user').length
          : 0,
        message_count: Array.isArray(s.messages) ? s.messages.length : 0,
        status: s.status || 'active',
        created_at: s.createdAt || s.updatedAt || new Date().toISOString(),
        updated_at: s.updatedAt || new Date().toISOString(),
      }));
    } else {
      await ensureAiManagementSchema();
      const res = await getPool().query(`
        SELECT id, aspirant_id, title, category,
               COALESCE(status, 'active') AS status,
               CASE WHEN question_count > 0 THEN question_count
                    ELSE (SELECT COUNT(*) FROM jsonb_array_elements(messages) elem WHERE elem->>'sender' = 'user')
               END::int AS question_count,
               jsonb_array_length(messages)::int AS message_count,
               created_at, updated_at
        FROM ai_tutor_sessions
        ORDER BY updated_at DESC
        LIMIT 200
      `);
      rows = res.rows;
    }

    const qSearch = String(filters.search || '').trim().toLowerCase();
    const qUser = String(filters.user || '').trim().toLowerCase();
    const qStatus = filters.status || 'all';
    const qDate = String(filters.date || '').trim();

    return rows
      .map((r) => {
        const info = resolveUserInfo(r.aspirant_id);
        return {
          id: r.id,
          aspirantId: r.aspirant_id,
          userLabel: info.userLabel,
          userPlan: info.userPlan,
          title: String(r.title || 'New Chat'),
          category: String(r.category || 'General Studies'),
          questionCount: Number(r.question_count || 0),
          messageCount: Number(r.message_count || 0),
          status: r.status === 'archived' ? 'archived' : 'active',
          createdAt: r.created_at ? new Date(r.created_at).toISOString() : '',
          updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : '',
        } as AiAdminConversationItem;
      })
      .filter((item) => {
        if (qStatus !== 'all' && item.status !== qStatus) return false;
        if (qUser && !item.userLabel.toLowerCase().includes(qUser) && !item.aspirantId.toLowerCase().includes(qUser)) {
          return false;
        }
        if (qDate && !item.createdAt.startsWith(qDate) && !item.updatedAt.startsWith(qDate)) return false;
        if (
          qSearch &&
          !item.title.toLowerCase().includes(qSearch) &&
          !item.userLabel.toLowerCase().includes(qSearch) &&
          !item.category.toLowerCase().includes(qSearch)
        ) {
          return false;
        }
        return true;
      });
  },

  async inspectConversationWithAudit(
    sessionId: string,
    adminActor: string,
    auditReason: string
  ): Promise<{ id: string; title: string; status: string; messages: Array<{ id: string; sender: string; text: string; timestamp: string }> } | null> {
    await this.logAdminAudit({
      adminActor,
      action: 'CONVERSATION_INSPECTED',
      targetId: sessionId,
      reason: auditReason,
    });

    let found: any = null;
    if (!isPostgresEnabled()) {
      found = ((db.get() as any)?.aiTutorSessions || []).find((s: any) => s.id === sessionId);
    } else {
      await ensureAiManagementSchema();
      const res = await getPool().query(
        'SELECT id, title, COALESCE(status, \'active\') AS status, messages FROM ai_tutor_sessions WHERE id = $1 LIMIT 1',
        [sessionId]
      );
      found = res.rows[0] || null;
    }
    if (!found) return null;

    const msgs = Array.isArray(found.messages) ? found.messages : [];
    return {
      id: found.id,
      title: String(found.title || 'New Chat'),
      status: found.status === 'archived' ? 'archived' : 'active',
      messages: msgs.map((m: any) => ({
        id: String(m.id || ''),
        sender: m.sender === 'user' ? 'user' : 'ai',
        text: redactPii(String(m.text || '')),
        timestamp: String(m.timestamp || ''),
      })),
    };
  },

  async updateConversationStatus(
    sessionId: string,
    status: 'active' | 'archived',
    adminActor: string
  ): Promise<boolean> {
    await this.logAdminAudit({
      adminActor,
      action: status === 'archived' ? 'CONVERSATION_ARCHIVED' : 'CONVERSATION_RESTORED',
      targetId: sessionId,
    });

    if (!isPostgresEnabled()) {
      let updated = false;
      db.update((draft: any) => {
        const s = (draft.aiTutorSessions || []).find((x: any) => x.id === sessionId);
        if (s) {
          s.status = status;
          updated = true;
        }
      });
      return updated;
    }

    await ensureAiManagementSchema();
    const res = await getPool().query(
      'UPDATE ai_tutor_sessions SET status = $2, updated_at = NOW() WHERE id = $1',
      [sessionId, status]
    );
    return (res.rowCount || 0) > 0;
  },

  async deleteConversationAsAdmin(sessionId: string, adminActor: string): Promise<boolean> {
    await this.logAdminAudit({
      adminActor,
      action: 'CONVERSATION_DELETED',
      targetId: sessionId,
    });

    if (!isPostgresEnabled()) {
      let removed = false;
      db.update((draft: any) => {
        const before = (draft.aiTutorSessions || []).length;
        draft.aiTutorSessions = (draft.aiTutorSessions || []).filter((x: any) => x.id !== sessionId);
        removed = draft.aiTutorSessions.length < before;
      });
      return removed;
    }

    await ensureAiManagementSchema();
    const res = await getPool().query('DELETE FROM ai_tutor_sessions WHERE id = $1', [sessionId]);
    return (res.rowCount || 0) > 0;
  },

  async getAnalyticsReport(params: { range?: string; from?: string; to?: string }): Promise<AiAnalyticsReport> {
    const range = params.range || '30d';
    const now = new Date();
    let cutoffDate = new Date(0);
    if (params.from) {
      cutoffDate = new Date(params.from);
    } else if (range === '7d') {
      cutoffDate = new Date(now.getTime() - 7 * 86400_000);
    } else if (range === '30d') {
      cutoffDate = new Date(now.getTime() - 30 * 86400_000);
    } else if (range === '90d') {
      cutoffDate = new Date(now.getTime() - 90 * 86400_000);
    }
    const endDate = params.to ? new Date(`${params.to}T23:59:59.999Z`) : new Date(now.getTime() + 86400_000);

    let logs: any[] = [];
    if (!isPostgresEnabled()) {
      logs = ((db.get() as any)?.aiQueryLogs || []).filter((l: any) => {
        const ts = new Date(l.createdAt).getTime();
        return ts >= cutoffDate.getTime() && ts <= endDate.getTime();
      });
    } else {
      await ensureAiManagementSchema();
      const res = await getPool().query(
        `SELECT aspirant_id, plan_tier, subject, paper, response_time_ms, tokens_estimated, status, created_at
         FROM ai_query_logs
         WHERE created_at >= $1 AND created_at <= $2
         ORDER BY created_at ASC`,
        [cutoffDate.toISOString(), endDate.toISOString()]
      );
      logs = res.rows.map((r) => ({
        aspirantId: r.aspirant_id,
        planTier: r.plan_tier,
        subject: r.subject,
        paper: r.paper,
        responseTimeMs: Number(r.response_time_ms || 0),
        tokensEstimated: Number(r.tokens_estimated || 0),
        status: r.status,
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : '',
      }));
    }

    const totalQuestions = logs.filter((l) => l.status !== 'blocked').length;
    const successfulLogs = logs.filter((l) => l.status === 'success');
    const failedLogs = logs.filter((l) => l.status === 'failed');
    const activeUsers = new Set(logs.map((l) => l.aspirantId).filter(Boolean)).size;
    const avgResponseTimeMs =
      successfulLogs.length > 0
        ? Math.round(
            successfulLogs.reduce((sum, l) => sum + Number(l.responseTimeMs || 0), 0) /
              successfulLogs.length
          )
        : 0;
    const totalTokensEstimated = logs.reduce((sum, l) => sum + Number(l.tokensEstimated || 0), 0);

    const dailyMap = new Map<string, { questions: number; failed: number }>();
    const weeklyMap = new Map<string, number>();
    const monthlyMap = new Map<string, number>();
    const subjectMap = new Map<string, { subject: string; paper: string; count: number }>();
    const planMap = new Map<string, { count: number; users: Set<string> }>();

    for (const l of logs) {
      const d = new Date(l.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const dayKey = d.toISOString().slice(0, 10);
      const monthKey = d.toISOString().slice(0, 7);

      // ISO week label (YYYY-Wnn)
      const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
      utc.setUTCDate(utc.getUTCDate() + 4 - (utc.getUTCDay() || 7));
      const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
      const weekNo = Math.ceil((((utc.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
      const weekKey = `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;

      const dEntry = dailyMap.get(dayKey) || { questions: 0, failed: 0 };
      if (l.status === 'failed') dEntry.failed++;
      if (l.status !== 'blocked') dEntry.questions++;
      dailyMap.set(dayKey, dEntry);

      if (l.status !== 'blocked') {
        weeklyMap.set(weekKey, (weeklyMap.get(weekKey) || 0) + 1);
        monthlyMap.set(monthKey, (monthlyMap.get(monthKey) || 0) + 1);

        const subjKey = `${l.paper || 'General'}::${l.subject || 'General Studies'}`;
        const existingSubj = subjectMap.get(subjKey) || {
          subject: l.subject || 'General Studies',
          paper: l.paper || 'General',
          count: 0,
        };
        existingSubj.count++;
        subjectMap.set(subjKey, existingSubj);

        const pKey = l.planTier || 'Free';
        const pEntry = planMap.get(pKey) || { count: 0, users: new Set<string>() };
        pEntry.count++;
        if (l.aspirantId) pEntry.users.add(l.aspirantId);
        planMap.set(pKey, pEntry);
      }
    }

    return {
      range,
      totalQuestions,
      successfulResponses: successfulLogs.length,
      failedRequests: failedLogs.length,
      activeUsers,
      avgResponseTimeMs,
      totalTokensEstimated,
      dailyUsage: Array.from(dailyMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, val]) => ({ date, questions: val.questions, failed: val.failed })),
      weeklyUsage: Array.from(weeklyMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([week, questions]) => ({ week, questions })),
      monthlyUsage: Array.from(monthlyMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, questions]) => ({ month, questions })),
      topSubjects: Array.from(subjectMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 10),
      usageByPlan: Array.from(planMap.entries()).map(([plan, val]) => ({
        plan,
        questions: val.count,
        users: val.users.size,
      })),
    };
  },
};
