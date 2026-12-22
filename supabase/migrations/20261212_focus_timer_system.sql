-- NOTUTORR CUSTOMIZABLE DEEP FOCUS STUDY TIMER SCHEMA

CREATE TABLE IF NOT EXISTS public.focus_timer_admin_config (
  id TEXT PRIMARY KEY DEFAULT 'default',
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  allow_student_customization BOOLEAN NOT NULL DEFAULT TRUE,
  default_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  duration_limits JSONB NOT NULL DEFAULT '{}'::jsonb,
  presets JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.focus_timer_user_settings (
  user_id TEXT PRIMARY KEY,
  study_duration_minutes INTEGER NOT NULL DEFAULT 25 CHECK (study_duration_minutes >= 1 AND study_duration_minutes <= 360),
  short_break_minutes INTEGER NOT NULL DEFAULT 5 CHECK (short_break_minutes >= 1 AND short_break_minutes <= 60),
  long_break_minutes INTEGER NOT NULL DEFAULT 15 CHECK (long_break_minutes >= 1 AND long_break_minutes <= 120),
  sessions_before_long_break INTEGER NOT NULL DEFAULT 4 CHECK (sessions_before_long_break >= 2 AND sessions_before_long_break <= 6),
  total_sessions INTEGER DEFAULT 4,
  is_indefinite BOOLEAN NOT NULL DEFAULT FALSE,
  auto_transition BOOLEAN NOT NULL DEFAULT TRUE,
  sound_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  browser_notifications_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  active_preset_id TEXT DEFAULT 'preset-25-5',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.focus_timer_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  session_type TEXT NOT NULL CHECK (session_type IN ('study', 'short_break', 'long_break')),
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ NOT NULL,
  actual_focused_seconds INTEGER NOT NULL DEFAULT 0,
  completion_status TEXT NOT NULL DEFAULT 'completed' CHECK (completion_status IN ('completed', 'skipped')),
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_focus_sessions_user_date
  ON public.focus_timer_sessions (user_id, session_date DESC, ended_at DESC);

ALTER TABLE public.focus_timer_admin_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_timer_user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_timer_sessions ENABLE ROW LEVEL SECURITY;
