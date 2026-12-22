-- Upgrade UPSC Toppers Module (2015-2026+ Archive & Official PDFs)
-- Safely alters existing topper_exam_years and topper_candidates while preserving all existing rows,
-- adds upsc_result_documents, and provisions Supabase Storage buckets.

ALTER TABLE topper_exam_years
  ADD COLUMN IF NOT EXISTS result_status TEXT NOT NULL DEFAULT 'Final Result Declared',
  ADD COLUMN IF NOT EXISTS is_default BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE topper_candidates
  ADD COLUMN IF NOT EXISTS written_marks NUMERIC(6,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS interview_marks NUMERIC(6,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_marks NUMERIC(6,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS maximum_marks NUMERIC(6,2) NOT NULL DEFAULT 2025,
  ADD COLUMN IF NOT EXISTS additional_information TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS photo_storage_key TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS photo_storage_provider TEXT DEFAULT 'local';

-- Backfill candidate summary marks & publication status from existing topper_marks/status
UPDATE topper_candidates tc
SET
  written_marks = COALESCE(NULLIF(tc.written_marks, 0), tm.mains_written_total, 0),
  interview_marks = COALESCE(NULLIF(tc.interview_marks, 0), tm.interview_marks, 0),
  total_marks = COALESCE(
    NULLIF(tc.total_marks, 0),
    NULLIF(tm.final_total, 0),
    COALESCE(tm.mains_written_total, 0) + COALESCE(tm.interview_marks, 0)
  ),
  is_published = CASE WHEN COALESCE(tc.status, 'published') = 'published' THEN TRUE ELSE FALSE END
FROM topper_marks tm
WHERE tm.candidate_id = tc.id;

-- Backfill default year if none marked yet (pick latest published year)
UPDATE topper_exam_years
SET is_default = TRUE
WHERE id = (
  SELECT id FROM topper_exam_years
  WHERE is_published = TRUE
  ORDER BY year DESC
  LIMIT 1
)
AND NOT EXISTS (SELECT 1 FROM topper_exam_years WHERE is_default = TRUE);

CREATE TABLE IF NOT EXISTS upsc_result_documents (
  id TEXT PRIMARY KEY,
  exam_year_id TEXT NOT NULL REFERENCES topper_exam_years(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('prelims_result', 'mains_result', 'selected_candidates')),
  document_title TEXT NOT NULL,
  original_filename TEXT NOT NULL DEFAULT '',
  file_url TEXT NOT NULL DEFAULT '',
  storage_key TEXT NOT NULL DEFAULT '',
  storage_provider TEXT NOT NULL DEFAULT 'local',
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  file_size TEXT NOT NULL DEFAULT '0 KB',
  upload_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (exam_year_id, document_type)
);

CREATE INDEX IF NOT EXISTS idx_topper_years_default ON topper_exam_years (is_default DESC, year DESC);
CREATE INDEX IF NOT EXISTS idx_topper_candidates_published ON topper_candidates (year_id, is_published, air_rank ASC);
CREATE INDEX IF NOT EXISTS idx_upsc_result_docs_year ON upsc_result_documents (exam_year_id, document_type, is_published);

ALTER TABLE topper_exam_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE topper_candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE topper_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE upsc_result_documents ENABLE ROW LEVEL SECURITY;

-- Provision Supabase Storage buckets if storage schema exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('upsc-toppers', 'upsc-toppers', TRUE, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('upsc-result-pdfs', 'upsc-result-pdfs', FALSE, 52428800, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;
