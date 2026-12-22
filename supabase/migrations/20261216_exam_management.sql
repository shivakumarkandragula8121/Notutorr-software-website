-- ============================================================================
-- NOTUTORR — CENTRAL EXAMINATION MANAGEMENT MODULE
-- Adds `exam_catalog` as the authoritative source of examinations & availability
-- across Admin Panel, Registration, Login, Switcher, and all learning modules.
-- Relaxing strict 3-exam CHECK constraints on aspirant_exam_workspaces and
-- exam_study_syllabi enables newly created examinations without breaking UPSC/APPSC/TGPSC.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.exam_catalog (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  short_label TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  state_name TEXT NOT NULL DEFAULT 'All India',
  icon TEXT NOT NULL DEFAULT 'graduation-cap',
  accent_hex TEXT NOT NULL DEFAULT '#1677F8',
  supports_optional BOOLEAN NOT NULL DEFAULT FALSE,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  is_system_core BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT DEFAULT 'system'
);

INSERT INTO public.exam_catalog (
  id, code, name, short_label, description, state_name, icon, accent_hex,
  supports_optional, is_enabled, is_archived, is_system_core, sort_order
)
VALUES
  (
    'UPSC_CSE',
    'UPSC',
    'Union Public Service Commission',
    'UPSC CSE',
    'Prepare for Civil Services Examination.',
    'All India',
    'landmark',
    '#1677F8',
    TRUE,
    TRUE,
    FALSE,
    TRUE,
    1
  ),
  (
    'APPSC_GROUP_1',
    'APPSC',
    'Andhra Pradesh Public Service Commission',
    'APPSC Group I',
    'Prepare for Andhra Pradesh State Public Service Commission examinations.',
    'Andhra Pradesh',
    'compass',
    '#0EA5E9',
    FALSE,
    TRUE,
    FALSE,
    TRUE,
    2
  ),
  (
    'TGPSC_GROUP_1',
    'TGPSC',
    'Telangana Public Service Commission',
    'TGPSC Group I',
    'Prepare for Telangana State Public Service Commission examinations.',
    'Telangana',
    'graduation-cap',
    '#10B981',
    FALSE,
    TRUE,
    FALSE,
    TRUE,
    3
  )
ON CONFLICT (id) DO NOTHING;

-- Relax fixed 3-exam CHECK constraints so newly added examinations can store
-- student workspace selections and study plan syllabi safely.
DO $$
BEGIN
  IF to_regclass('public.aspirant_exam_workspaces') IS NOT NULL THEN
    ALTER TABLE public.aspirant_exam_workspaces
      DROP CONSTRAINT IF EXISTS aspirant_exam_workspaces_active_exam_check,
      DROP CONSTRAINT IF EXISTS aspirant_exam_workspaces_secondary_exam_check;
  END IF;

  IF to_regclass('public.exam_study_syllabi') IS NOT NULL THEN
    ALTER TABLE public.exam_study_syllabi
      DROP CONSTRAINT IF EXISTS exam_study_syllabi_exam_id_check;
  END IF;
END $$;

ALTER TABLE public.exam_catalog ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS exam_catalog_public_read ON public.exam_catalog;
CREATE POLICY exam_catalog_public_read ON public.exam_catalog
  FOR SELECT
  USING (is_archived = FALSE);
