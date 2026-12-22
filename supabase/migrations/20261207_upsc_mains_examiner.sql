-- NOTUTORR AI – UPSC MAINS ANSWER EXAMINER SCHEMA
-- Creates all 8 tables, foreign keys, indexes, and Row-Level Security policies.

CREATE TABLE IF NOT EXISTS public.answer_evaluations (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  question_text TEXT DEFAULT '',
  paper_name TEXT DEFAULT 'Auto-Detect',
  max_marks INTEGER NOT NULL DEFAULT 15,
  word_limit INTEGER NOT NULL DEFAULT 250,
  status TEXT NOT NULL DEFAULT 'created',
  rubric_version TEXT NOT NULL DEFAULT 'notutorr-mains-v2.0',
  submission_hash TEXT DEFAULT '',
  job_progress INTEGER NOT NULL DEFAULT 0,
  error_message TEXT DEFAULT '',
  retry_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_answer_evaluations_student ON public.answer_evaluations(student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_answer_evaluations_status ON public.answer_evaluations(status);
CREATE INDEX IF NOT EXISTS idx_answer_evaluations_hash ON public.answer_evaluations(student_id, submission_hash);

CREATE TABLE IF NOT EXISTS public.answer_uploads (
  id TEXT PRIMARY KEY,
  evaluation_id TEXT NOT NULL REFERENCES public.answer_evaluations(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL DEFAULT 0,
  storage_path TEXT NOT NULL,
  sha256_hash TEXT DEFAULT '',
  page_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_answer_uploads_eval ON public.answer_uploads(evaluation_id);

CREATE TABLE IF NOT EXISTS public.answer_pages (
  id TEXT PRIMARY KEY,
  evaluation_id TEXT NOT NULL REFERENCES public.answer_evaluations(id) ON DELETE CASCADE,
  upload_id TEXT NOT NULL REFERENCES public.answer_uploads(id) ON DELETE CASCADE,
  page_number INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  orientation_degrees INTEGER NOT NULL DEFAULT 0,
  width_px INTEGER DEFAULT 0,
  height_px INTEGER DEFAULT 0,
  ocr_confidence NUMERIC(5,2) DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_answer_pages_eval ON public.answer_pages(evaluation_id, page_number);

CREATE TABLE IF NOT EXISTS public.extracted_answers (
  id TEXT PRIMARY KEY,
  evaluation_id TEXT NOT NULL UNIQUE REFERENCES public.answer_evaluations(id) ON DELETE CASCADE,
  detected_question TEXT DEFAULT '',
  extracted_text TEXT NOT NULL DEFAULT '',
  word_count INTEGER NOT NULL DEFAULT 0,
  ocr_confidence NUMERIC(5,2) DEFAULT 0,
  needs_confirmation BOOLEAN NOT NULL DEFAULT FALSE,
  confirmed_by_student BOOLEAN NOT NULL DEFAULT FALSE,
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.evaluation_scores (
  id TEXT PRIMARY KEY,
  evaluation_id TEXT NOT NULL UNIQUE REFERENCES public.answer_evaluations(id) ON DELETE CASCADE,
  total_marks NUMERIC(6,2) NOT NULL DEFAULT 0,
  max_marks INTEGER NOT NULL DEFAULT 15,
  performance_band TEXT NOT NULL DEFAULT 'Average',
  criteria_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.evaluation_corrections (
  id TEXT PRIMARY KEY,
  evaluation_id TEXT NOT NULL REFERENCES public.answer_evaluations(id) ON DELETE CASCADE,
  page_number INTEGER NOT NULL DEFAULT 1,
  correction_type TEXT NOT NULL,
  target_text TEXT DEFAULT '',
  comment TEXT NOT NULL DEFAULT '',
  x_pct NUMERIC(5,2) NOT NULL DEFAULT 10,
  y_pct NUMERIC(5,2) NOT NULL DEFAULT 15,
  w_pct NUMERIC(5,2) NOT NULL DEFAULT 70,
  h_pct NUMERIC(5,2) NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_evaluation_corrections_eval ON public.evaluation_corrections(evaluation_id, page_number);

CREATE TABLE IF NOT EXISTS public.evaluation_reports (
  id TEXT PRIMARY KEY,
  evaluation_id TEXT NOT NULL UNIQUE REFERENCES public.answer_evaluations(id) ON DELETE CASCADE,
  report_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  pdf_storage_path TEXT DEFAULT '',
  pdf_generated_at TIMESTAMPTZ,
  rubric_version TEXT NOT NULL DEFAULT 'notutorr-mains-v2.0',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.evaluation_feedback (
  id TEXT PRIMARY KEY,
  evaluation_id TEXT NOT NULL REFERENCES public.answer_evaluations(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  remarks TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_evaluation_feedback_eval ON public.evaluation_feedback(evaluation_id);

ALTER TABLE public.answer_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answer_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answer_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.extracted_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_corrections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_feedback ENABLE ROW LEVEL SECURITY;
