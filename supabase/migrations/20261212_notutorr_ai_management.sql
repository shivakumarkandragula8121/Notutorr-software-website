-- NOTUTORR AI MANAGEMENT & WORKSPACE SCHEMA
-- Creates normalized AI settings, query telemetry, and audit tables while preserving ai_tutor_sessions.

CREATE TABLE IF NOT EXISTS public.ai_page_settings (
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
  appearance_settings JSONB NOT NULL DEFAULT '{"primaryAccentColor":"#2878F0","messageStyle":"modern","inputVisible":true,"copyButtonVisible":true,"historyVisible":true}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_system_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  system_prompt TEXT NOT NULL DEFAULT '',
  response_style TEXT NOT NULL DEFAULT 'Academic & Structured',
  language_settings JSONB NOT NULL DEFAULT '{"primaryLanguage":"English","allowBilingualTerms":true,"toneNote":""}'::jsonb,
  answer_format JSONB NOT NULL DEFAULT '{}'::jsonb,
  model_configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  usage_limits JSONB NOT NULL DEFAULT '{}'::jsonb,
  service_controls JSONB NOT NULL DEFAULT '{}'::jsonb,
  provider_secrets JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Extend existing conversation table non-destructively
CREATE TABLE IF NOT EXISTS public.ai_tutor_sessions (
  id TEXT PRIMARY KEY,
  aspirant_id TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT 'New Chat',
  category TEXT DEFAULT 'General Studies',
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ai_tutor_sessions ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE public.ai_tutor_sessions ADD COLUMN IF NOT EXISTS question_count INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_ai_tutor_aspirant ON public.ai_tutor_sessions (aspirant_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_tutor_status ON public.ai_tutor_sessions (status, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.ai_query_logs (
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
  status TEXT NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'failed', 'blocked')),
  error_message TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_query_logs_created ON public.ai_query_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_query_logs_user ON public.ai_query_logs (aspirant_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.ai_admin_audit_logs (
  id TEXT PRIMARY KEY,
  admin_actor TEXT NOT NULL DEFAULT 'admin',
  action TEXT NOT NULL,
  target_id TEXT DEFAULT '',
  reason TEXT DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_admin_audit_created ON public.ai_admin_audit_logs (created_at DESC);

-- Enable default-deny RLS for direct Supabase PostgREST access (backend Node service connects via service role / Postgres pool)
ALTER TABLE public.ai_page_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_query_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_admin_audit_logs ENABLE ROW LEVEL SECURITY;
