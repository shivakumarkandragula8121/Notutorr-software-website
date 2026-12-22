-- NOTUTORR ADMIN PANEL: PRACTICE & ASSESSMENT CMS SCHEMA
-- Relational schema with immutable publication snapshots, audit logs, and default-deny RLS.

CREATE TABLE IF NOT EXISTS public.practice_exam_papers (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('prelims', 'mains')),
  paper_order INTEGER NOT NULL DEFAULT 1,
  paper_code TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  total_questions INTEGER NOT NULL DEFAULT 20 CHECK (total_questions >= 1),
  max_marks NUMERIC(6,2) NOT NULL DEFAULT 200 CHECK (max_marks > 0),
  marks_per_correct NUMERIC(5,2) NOT NULL DEFAULT 2,
  negative_marks NUMERIC(6,4) NOT NULL DEFAULT 0.6667,
  duration_minutes INTEGER NOT NULL DEFAULT 120 CHECK (duration_minutes >= 5),
  section_count INTEGER NOT NULL DEFAULT 4 CHECK (section_count >= 1),
  questions_per_section INTEGER NOT NULL DEFAULT 25 CHECK (questions_per_section >= 1),
  section_structure JSONB NOT NULL DEFAULT '[]'::jsonb,
  default_word_limits JSONB NOT NULL DEFAULT '[]'::jsonb,
  uses_optional_subject BOOLEAN NOT NULL DEFAULT FALSE,
  availability_status TEXT NOT NULL DEFAULT 'published' CHECK (availability_status IN ('draft', 'published', 'unpublished', 'archived')),
  instructions_html TEXT NOT NULL DEFAULT '',
  published_version INTEGER NOT NULL DEFAULT 1,
  published_snapshot_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.practice_prelims_questions (
  id TEXT PRIMARY KEY,
  paper_id TEXT NOT NULL REFERENCES public.practice_exam_papers(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL DEFAULT 1,
  section_number INTEGER NOT NULL DEFAULT 1,
  question_text TEXT NOT NULL,
  question_image_url TEXT NOT NULL DEFAULT '',
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_option TEXT NOT NULL DEFAULT 'A',
  explanation_html TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT 'General Studies',
  topic TEXT NOT NULL DEFAULT 'General',
  subtopic TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  marks NUMERIC(5,2) NOT NULL DEFAULT 2,
  negative_marks NUMERIC(6,4) NOT NULL DEFAULT 0.6667,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'unpublished', 'archived')),
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_practice_prelims_q_lookup
  ON public.practice_prelims_questions(paper_id, status, section_number, question_number);

CREATE TABLE IF NOT EXISTS public.practice_mains_questions (
  id TEXT PRIMARY KEY,
  paper_id TEXT NOT NULL REFERENCES public.practice_exam_papers(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL DEFAULT 1,
  section_label TEXT NOT NULL DEFAULT 'Section A',
  subject TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL DEFAULT '',
  question_text TEXT NOT NULL,
  attachments_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  subquestions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  marks NUMERIC(6,2) NOT NULL DEFAULT 15,
  word_limit INTEGER NOT NULL DEFAULT 250,
  difficulty TEXT NOT NULL DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  model_answer_html TEXT NOT NULL DEFAULT '',
  expected_key_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  evaluation_rubric_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'unpublished', 'archived')),
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_practice_mains_q_lookup
  ON public.practice_mains_questions(paper_id, status, question_number);

CREATE TABLE IF NOT EXISTS public.practice_awp_questions (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL,
  subject TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT '',
  question_text TEXT NOT NULL,
  word_limit INTEGER NOT NULL DEFAULT 150,
  max_marks NUMERIC(5,2) NOT NULL DEFAULT 10,
  writing_duration_minutes INTEGER NOT NULL DEFAULT 7,
  model_answer_html TEXT NOT NULL DEFAULT '',
  expected_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  evaluation_rubric_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  publish_date DATE,
  expiry_date DATE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'unpublished', 'archived')),
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_practice_awp_q_lookup
  ON public.practice_awp_questions(category_id, status, publish_date DESC);

CREATE TABLE IF NOT EXISTS public.practice_cms_instructions (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  draft_html TEXT NOT NULL DEFAULT '',
  published_html TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'unpublished', 'archived')),
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.practice_cms_settings (
  key TEXT PRIMARY KEY,
  draft_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  published_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  published_version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.practice_cms_versions (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  change_summary TEXT NOT NULL DEFAULT '',
  published_by TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_practice_cms_versions_entity
  ON public.practice_cms_versions(entity_type, entity_id, version_number DESC);

CREATE TABLE IF NOT EXISTS public.practice_student_attempts (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  attempt_kind TEXT NOT NULL CHECK (attempt_kind IN ('prelims', 'mains', 'awp')),
  paper_id TEXT NOT NULL,
  config_version INTEGER NOT NULL DEFAULT 1,
  question_snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  submission_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  score_obtained NUMERIC(7,2),
  max_marks NUMERIC(7,2) NOT NULL DEFAULT 200,
  status TEXT NOT NULL DEFAULT 'completed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_practice_student_attempts_lookup
  ON public.practice_student_attempts(student_id, attempt_kind, created_at DESC);

CREATE TABLE IF NOT EXISTS public.practice_admin_audit_logs (
  id TEXT PRIMARY KEY,
  admin_user TEXT NOT NULL DEFAULT 'admin',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_practice_admin_audit_recent
  ON public.practice_admin_audit_logs(created_at DESC);

-- Enable Row Level Security (strict default-deny for anon/authenticated direct REST;
-- backend Express API enforces admin HMAC auth & strips answer keys on student endpoints).
ALTER TABLE public.practice_exam_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_prelims_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_mains_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_awp_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_cms_instructions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_cms_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_cms_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_student_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_admin_audit_logs ENABLE ROW LEVEL SECURITY;
