-- Add dual-mode track support ('study-material' vs 'ncert') and optional NCERT class_range to ls_subjects
ALTER TABLE public.ls_subjects
  ADD COLUMN IF NOT EXISTS track TEXT NOT NULL DEFAULT 'study-material',
  ADD COLUMN IF NOT EXISTS class_range TEXT NOT NULL DEFAULT '';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'ls_subjects_track_check' AND conrelid = 'public.ls_subjects'::regclass
  ) THEN
    ALTER TABLE public.ls_subjects
      ADD CONSTRAINT ls_subjects_track_check CHECK (track IN ('study-material', 'ncert'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_ls_subjects_track_sort
  ON public.ls_subjects (track, sort_order ASC, name ASC);
