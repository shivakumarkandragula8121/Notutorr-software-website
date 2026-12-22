-- ============================================================================
-- NOTUTORR — MULTI-EXAMINATION PLATFORM EXPANSION (UPSC + APPSC + TGPSC)
-- Non-destructive additive migration. All existing UPSC records remain untouched
-- and default cleanly to 'UPSC_CSE'.
-- ============================================================================

-- 1. Aspirant examination workspace preferences & active mode persistence
CREATE TABLE IF NOT EXISTS public.aspirant_exam_workspaces (
  student_id TEXT PRIMARY KEY,
  active_exam TEXT NOT NULL DEFAULT 'UPSC_CSE' CHECK (active_exam IN ('UPSC_CSE', 'APPSC_GROUP_1', 'TGPSC_GROUP_1')),
  preparation_mode TEXT NOT NULL DEFAULT 'single' CHECK (preparation_mode IN ('single', 'combined')),
  combined_pair TEXT CHECK (combined_pair IN ('UPSC_APPSC', 'UPSC_TGPSC')),
  secondary_exam TEXT CHECK (secondary_exam IN ('UPSC_CSE', 'APPSC_GROUP_1', 'TGPSC_GROUP_1')),
  enrolled_exams JSONB NOT NULL DEFAULT '["UPSC_CSE"]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Examination-specific Study Plan blueprints & official syllabus PDF verification
CREATE TABLE IF NOT EXISTS public.exam_study_syllabi (
  exam_id TEXT PRIMARY KEY CHECK (exam_id IN ('UPSC_CSE', 'APPSC_GROUP_1', 'TGPSC_GROUP_1')),
  prelims_syllabus_html TEXT NOT NULL DEFAULT '',
  mains_syllabus_html TEXT NOT NULL DEFAULT '',
  official_syllabus_doc_url TEXT NOT NULL DEFAULT '',
  official_syllabus_doc_name TEXT NOT NULL DEFAULT '',
  is_official_syllabus_verified BOOLEAN NOT NULL DEFAULT FALSE,
  syllabus_subjects JSONB NOT NULL DEFAULT '[]'::jsonb,
  strategy_overview_html TEXT NOT NULL DEFAULT '',
  plan_version TEXT NOT NULL DEFAULT 'v2027.1',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.exam_study_syllabi (exam_id, is_official_syllabus_verified, plan_version)
VALUES
  ('UPSC_CSE', TRUE, 'v2027.1'),
  ('APPSC_GROUP_1', FALSE, 'v2027.1'),
  ('TGPSC_GROUP_1', FALSE, 'v2027.1')
ON CONFLICT (exam_id) DO NOTHING;

-- 3. Subscription tier examination entitlements
CREATE TABLE IF NOT EXISTS public.exam_resource_entitlements (
  plan_id TEXT PRIMARY KEY CHECK (plan_id IN ('free', 'basic', 'pro', 'premium')),
  allowed_exams JSONB NOT NULL DEFAULT '["UPSC_CSE","APPSC_GROUP_1","TGPSC_GROUP_1","COMBINED"]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.exam_resource_entitlements (plan_id, allowed_exams)
VALUES
  ('free', '["UPSC_CSE","APPSC_GROUP_1","TGPSC_GROUP_1","COMBINED"]'::jsonb),
  ('basic', '["UPSC_CSE","APPSC_GROUP_1","TGPSC_GROUP_1","COMBINED"]'::jsonb),
  ('pro', '["UPSC_CSE","APPSC_GROUP_1","TGPSC_GROUP_1","COMBINED"]'::jsonb),
  ('premium', '["UPSC_CSE","APPSC_GROUP_1","TGPSC_GROUP_1","COMBINED"]'::jsonb)
ON CONFLICT (plan_id) DO NOTHING;

-- 4. Safely add exam scoping columns to existing core tables (never altering UPSC rows)
DO $$
BEGIN
  IF to_regclass('public.student_study_plans') IS NOT NULL THEN
    ALTER TABLE public.student_study_plans
      ADD COLUMN IF NOT EXISTS exam_id TEXT NOT NULL DEFAULT 'UPSC_CSE',
      ADD COLUMN IF NOT EXISTS is_combined_plan BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS combined_pair TEXT,
      ADD COLUMN IF NOT EXISTS exam_tag TEXT;
    CREATE INDEX IF NOT EXISTS idx_student_study_plans_exam ON public.student_study_plans (user_id, exam_id);
  END IF;

  IF to_regclass('public.ls_subjects') IS NOT NULL THEN
    ALTER TABLE public.ls_subjects
      ADD COLUMN IF NOT EXISTS exam_scope TEXT NOT NULL DEFAULT 'UPSC_CSE';
    CREATE INDEX IF NOT EXISTS idx_ls_subjects_exam_scope ON public.ls_subjects (exam_scope, track);
  END IF;

  IF to_regclass('public.live_test_events') IS NOT NULL THEN
    ALTER TABLE public.live_test_events
      ADD COLUMN IF NOT EXISTS exam_id TEXT NOT NULL DEFAULT 'UPSC_CSE';
    CREATE INDEX IF NOT EXISTS idx_live_test_events_exam ON public.live_test_events (exam_id, is_published);
  END IF;

  IF to_regclass('public.practice_exam_papers') IS NOT NULL THEN
    ALTER TABLE public.practice_exam_papers
      ADD COLUMN IF NOT EXISTS exam_id TEXT NOT NULL DEFAULT 'UPSC_CSE';
    CREATE INDEX IF NOT EXISTS idx_practice_exam_papers_exam ON public.practice_exam_papers (exam_id, category);
  END IF;

  IF to_regclass('public.practice_student_attempts') IS NOT NULL THEN
    ALTER TABLE public.practice_student_attempts
      ADD COLUMN IF NOT EXISTS exam_id TEXT NOT NULL DEFAULT 'UPSC_CSE';
    CREATE INDEX IF NOT EXISTS idx_practice_attempts_exam ON public.practice_student_attempts (student_id, exam_id, attempt_kind);
  END IF;

  IF to_regclass('public.current_affairs') IS NOT NULL THEN
    ALTER TABLE public.current_affairs
      ADD COLUMN IF NOT EXISTS exam_scope TEXT NOT NULL DEFAULT 'UPSC_CSE',
      ADD COLUMN IF NOT EXISTS region_tag TEXT DEFAULT 'National';
    CREATE INDEX IF NOT EXISTS idx_current_affairs_exam_scope ON public.current_affairs (exam_scope);
  END IF;

  IF to_regclass('public.pyqs') IS NOT NULL THEN
    ALTER TABLE public.pyqs
      ADD COLUMN IF NOT EXISTS exam_id TEXT NOT NULL DEFAULT 'UPSC_CSE';
    CREATE INDEX IF NOT EXISTS idx_pyqs_exam_id ON public.pyqs (exam_id);
  END IF;

  IF to_regclass('public.test_series') IS NOT NULL THEN
    ALTER TABLE public.test_series
      ADD COLUMN IF NOT EXISTS exam_id TEXT NOT NULL DEFAULT 'UPSC_CSE';
    CREATE INDEX IF NOT EXISTS idx_test_series_exam_id ON public.test_series (exam_id);
  END IF;
END $$;

-- 5. Enable Row Level Security (strict default-deny direct anon access; backend Express enforces student/admin auth)
ALTER TABLE public.aspirant_exam_workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_study_syllabi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_resource_entitlements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS exam_workspaces_owner_only ON public.aspirant_exam_workspaces;
CREATE POLICY exam_workspaces_owner_only ON public.aspirant_exam_workspaces
  FOR ALL
  USING (auth.uid()::text = student_id)
  WITH CHECK (auth.uid()::text = student_id);

DROP POLICY IF EXISTS exam_study_syllabi_public_read ON public.exam_study_syllabi;
CREATE POLICY exam_study_syllabi_public_read ON public.exam_study_syllabi
  FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS exam_entitlements_public_read ON public.exam_resource_entitlements;
CREATE POLICY exam_entitlements_public_read ON public.exam_resource_entitlements
  FOR SELECT
  USING (TRUE);
