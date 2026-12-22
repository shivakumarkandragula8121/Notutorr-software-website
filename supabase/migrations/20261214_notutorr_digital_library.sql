-- ==============================================================================
-- NOTUTORR DIGITAL LIBRARY — Relational Schema & Private Storage Bucket
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.library_shelves (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'BookOpen',
  accent_color TEXT NOT NULL DEFAULT '#D4A853',
  structure_hint TEXT NOT NULL DEFAULT 'year_month',
  show_empty_folders BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  visibility TEXT NOT NULL DEFAULT 'published' CHECK (visibility IN ('published', 'draft', 'hidden')),
  access_level TEXT NOT NULL DEFAULT 'free' CHECK (access_level IN ('public', 'free', 'logged_in', 'basic', 'pro', 'premium', 'admin')),
  original_location TEXT NOT NULL DEFAULT 'UPSC Resource Library',
  created_by TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.library_categories (
  id TEXT PRIMARY KEY,
  shelf_id TEXT NOT NULL REFERENCES public.library_shelves(id) ON DELETE CASCADE,
  parent_category_id TEXT,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'FolderOpen',
  display_order INTEGER NOT NULL DEFAULT 0,
  visibility TEXT NOT NULL DEFAULT 'published' CHECK (visibility IN ('published', 'draft', 'hidden')),
  access_level TEXT NOT NULL DEFAULT 'inherit' CHECK (access_level IN ('inherit', 'public', 'free', 'logged_in', 'basic', 'pro', 'premium', 'admin')),
  original_location TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.library_folders (
  id TEXT PRIMARY KEY,
  shelf_id TEXT NOT NULL REFERENCES public.library_shelves(id) ON DELETE CASCADE,
  category_id TEXT REFERENCES public.library_categories(id) ON DELETE SET NULL,
  parent_folder_id TEXT,
  name TEXT NOT NULL,
  folder_type TEXT NOT NULL DEFAULT 'folder',
  year INTEGER,
  month INTEGER,
  description TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  visibility TEXT NOT NULL DEFAULT 'published' CHECK (visibility IN ('published', 'draft', 'hidden')),
  access_level TEXT NOT NULL DEFAULT 'inherit' CHECK (access_level IN ('inherit', 'public', 'free', 'logged_in', 'basic', 'pro', 'premium', 'admin')),
  show_empty BOOLEAN NOT NULL DEFAULT FALSE,
  original_location TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.library_books (
  id TEXT PRIMARY KEY,
  shelf_id TEXT NOT NULL REFERENCES public.library_shelves(id) ON DELETE CASCADE,
  category_id TEXT REFERENCES public.library_categories(id) ON DELETE SET NULL,
  folder_id TEXT REFERENCES public.library_folders(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  file_path TEXT NOT NULL,
  storage_provider TEXT NOT NULL DEFAULT 'local' CHECK (storage_provider IN ('supabase', 'local', 'external')),
  original_filename TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  file_size TEXT NOT NULL DEFAULT '0 KB',
  file_type TEXT NOT NULL DEFAULT 'PDF',
  language TEXT NOT NULL DEFAULT 'English',
  publication_year INTEGER,
  publication_month INTEGER,
  subject TEXT NOT NULL DEFAULT 'General Studies',
  exam_stage TEXT NOT NULL DEFAULT 'Both',
  author TEXT NOT NULL DEFAULT '',
  access_level TEXT NOT NULL DEFAULT 'inherit' CHECK (access_level IN ('inherit', 'public', 'free', 'logged_in', 'basic', 'pro', 'premium', 'admin')),
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  display_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  view_count INTEGER NOT NULL DEFAULT 0,
  download_count INTEGER NOT NULL DEFAULT 0,
  original_location TEXT NOT NULL DEFAULT '',
  uploaded_by TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.library_student_progress (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  book_id TEXT NOT NULL REFERENCES public.library_books(id) ON DELETE CASCADE,
  last_page INTEGER NOT NULL DEFAULT 1,
  total_pages INTEGER NOT NULL DEFAULT 1,
  last_opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, book_id)
);

CREATE TABLE IF NOT EXISTS public.library_analytics_events (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL REFERENCES public.library_books(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL DEFAULT 'guest',
  event_type TEXT NOT NULL CHECK (event_type IN ('view', 'download')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.library_tags (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'subject' CHECK (kind IN ('subject', 'tag')),
  color TEXT NOT NULL DEFAULT '#3294FF',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.library_audit_logs (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL DEFAULT 'admin',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  entity_title TEXT NOT NULL DEFAULT '',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast shelf browsing, nested drilling, filtering & search
CREATE INDEX IF NOT EXISTS idx_lib_shelves_active ON public.library_shelves (deleted_at, visibility, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_lib_categories_shelf ON public.library_categories (shelf_id, deleted_at, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_lib_folders_parent ON public.library_folders (shelf_id, category_id, parent_folder_id, deleted_at, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_lib_books_hierarchy ON public.library_books (shelf_id, category_id, folder_id, deleted_at, status, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_lib_books_search_meta ON public.library_books (publication_year DESC, publication_month ASC, language, subject);
CREATE INDEX IF NOT EXISTS idx_lib_student_progress_recent ON public.library_student_progress (student_id, last_opened_at DESC);
CREATE INDEX IF NOT EXISTS idx_lib_analytics_book_date ON public.library_analytics_events (book_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lib_audit_created ON public.library_audit_logs (created_at DESC);

-- Enable Row Level Security (backend connects via Postgres/service role)
ALTER TABLE public.library_shelves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_audit_logs ENABLE ROW LEVEL SECURITY;

-- Provision private Supabase Storage bucket for Digital Library PDFs
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'digital-library',
  'digital-library',
  FALSE,
  104857600,
  ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;
