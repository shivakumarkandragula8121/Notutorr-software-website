-- ============================================================================
-- NOTUTORR — ALL INDIA LIVE TEST SERIES (ISOLATED SCHEMA)
-- Safe additive migration: touches zero existing Test Series or Practice tables
-- ============================================================================

CREATE TABLE IF NOT EXISTS live_test_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  section_type TEXT NOT NULL CHECK (section_type IN ('weekly', 'scholarship', 'daily_series', 'pre_final_grand')),
  mode TEXT NOT NULL CHECK (mode IN ('prelims', 'mains', 'optional')),
  category TEXT NOT NULL,
  optional_subject_name TEXT DEFAULT '',
  exam_date TEXT NOT NULL,
  start_time TEXT NOT NULL DEFAULT '09:30',
  window_start_iso TIMESTAMPTZ NOT NULL,
  window_end_iso TIMESTAMPTZ NOT NULL,
  registration_deadline_iso TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 120,
  total_questions INTEGER NOT NULL DEFAULT 100,
  max_marks NUMERIC(8,2) NOT NULL DEFAULT 200,
  marks_per_correct NUMERIC(6,2) NOT NULL DEFAULT 2,
  negative_marks NUMERIC(6,3) NOT NULL DEFAULT 0.66,
  language TEXT NOT NULL DEFAULT 'English',
  fee_inr NUMERIC(10,2) NOT NULL DEFAULT 49,
  instructions_html TEXT NOT NULL DEFAULT '',
  eligibility_criteria TEXT NOT NULL DEFAULT 'Open to all UPSC CSE aspirants',
  scholarship_tiers JSONB NOT NULL DEFAULT '[]'::jsonb,
  series_label TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  results_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_live_test_events_pub ON live_test_events (is_published, section_type, window_start_iso);

CREATE TABLE IF NOT EXISTS live_test_questions (
  id TEXT PRIMARY KEY,
  test_id TEXT NOT NULL REFERENCES live_test_events(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL,
  subject TEXT NOT NULL DEFAULT 'General Studies',
  topic TEXT NOT NULL DEFAULT 'General',
  question_text TEXT NOT NULL,
  options JSONB DEFAULT '[]'::jsonb,
  correct_option TEXT DEFAULT 'A',
  explanation TEXT DEFAULT '',
  marks NUMERIC(6,2) NOT NULL DEFAULT 2,
  negative_marks NUMERIC(6,3) NOT NULL DEFAULT 0.66,
  word_limit INTEGER DEFAULT 250,
  model_answer TEXT DEFAULT '',
  UNIQUE (test_id, question_number)
);
CREATE INDEX IF NOT EXISTS idx_live_test_questions_test ON live_test_questions (test_id, question_number);

CREATE TABLE IF NOT EXISTS live_test_program_config (
  id TEXT PRIMARY KEY,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS live_test_payments (
  id TEXT PRIMARY KEY,
  test_id TEXT NOT NULL REFERENCES live_test_events(id) ON DELETE CASCADE,
  aspirant_id TEXT NOT NULL,
  amount_inr NUMERIC(10,2) NOT NULL,
  provider TEXT NOT NULL DEFAULT 'razorpay',
  provider_order_id TEXT NOT NULL,
  provider_payment_id TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'paid', 'failed')),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_live_test_payments_user ON live_test_payments (aspirant_id, test_id, status);

CREATE TABLE IF NOT EXISTS live_test_registrations (
  id TEXT PRIMARY KEY,
  test_id TEXT NOT NULL REFERENCES live_test_events(id) ON DELETE CASCADE,
  aspirant_id TEXT NOT NULL,
  candidate_name TEXT NOT NULL,
  candidate_email TEXT DEFAULT '',
  state TEXT DEFAULT '',
  district TEXT DEFAULT '',
  pin_code TEXT DEFAULT '',
  payment_id TEXT NOT NULL,
  order_id TEXT NOT NULL,
  provider_payment_id TEXT DEFAULT '',
  amount_paid_inr NUMERIC(10,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'paid' CHECK (status IN ('pending', 'paid', 'failed')),
  receipt_number TEXT NOT NULL,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (test_id, aspirant_id)
);
CREATE INDEX IF NOT EXISTS idx_live_test_regs_user ON live_test_registrations (aspirant_id, status);

CREATE TABLE IF NOT EXISTS live_test_attempts (
  id TEXT PRIMARY KEY,
  test_id TEXT NOT NULL REFERENCES live_test_events(id) ON DELETE CASCADE,
  registration_id TEXT NOT NULL REFERENCES live_test_registrations(id) ON DELETE CASCADE,
  aspirant_id TEXT NOT NULL,
  candidate_name TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  submitted_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'auto_submitted')),
  time_taken_seconds INTEGER NOT NULL DEFAULT 0,
  prelims_responses JSONB DEFAULT '{}'::jsonb,
  mains_answers JSONB DEFAULT '{}'::jsonb,
  UNIQUE (test_id, aspirant_id)
);
CREATE INDEX IF NOT EXISTS idx_live_test_attempts_test ON live_test_attempts (test_id, aspirant_id, status);

CREATE TABLE IF NOT EXISTS live_test_results (
  id TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL UNIQUE REFERENCES live_test_attempts(id) ON DELETE CASCADE,
  test_id TEXT NOT NULL REFERENCES live_test_events(id) ON DELETE CASCADE,
  aspirant_id TEXT NOT NULL,
  candidate_name TEXT NOT NULL,
  score NUMERIC(8,2) NOT NULL DEFAULT 0,
  max_marks NUMERIC(8,2) NOT NULL DEFAULT 200,
  correct_count INTEGER NOT NULL DEFAULT 0,
  incorrect_count INTEGER NOT NULL DEFAULT 0,
  unattempted_count INTEGER NOT NULL DEFAULT 0,
  accuracy_percent NUMERIC(6,2) NOT NULL DEFAULT 0,
  percentage NUMERIC(6,2) NOT NULL DEFAULT 0,
  time_taken_seconds INTEGER NOT NULL DEFAULT 0,
  subject_analysis JSONB NOT NULL DEFAULT '[]'::jsonb,
  scholarship_awarded TEXT DEFAULT '',
  evaluated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_live_test_results_rank ON live_test_results (test_id, score DESC, accuracy_percent DESC, time_taken_seconds ASC);

-- Default-deny RLS policies matching Practice CMS
ALTER TABLE live_test_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_test_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_test_program_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_test_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_test_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_test_results ENABLE ROW LEVEL SECURITY;
