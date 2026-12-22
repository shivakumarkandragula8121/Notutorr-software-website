-- NOTUTORR AI – UPSC KNOWLEDGE & RESEARCH ENGINE DATABASE SCHEMA
-- Preserves existing tables (ai_page_settings, ai_system_settings, ai_query_logs, ai_admin_audit_logs, current_affairs, pyqs).

CREATE TABLE IF NOT EXISTS public.academic_topics (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  topic TEXT NOT NULL,
  primary_domain TEXT NOT NULL DEFAULT 'general',
  categories_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  classification_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  brief_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  live_research_used BOOLEAN NOT NULL DEFAULT FALSE,
  last_checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  flagged_for_quality BOOLEAN NOT NULL DEFAULT FALSE,
  quality_note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_academic_topics_slug ON public.academic_topics (slug);
CREATE INDEX IF NOT EXISTS idx_academic_topics_updated ON public.academic_topics (updated_at DESC);

CREATE TABLE IF NOT EXISTS public.academic_sections (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL REFERENCES public.academic_topics(id) ON DELETE CASCADE,
  section_key TEXT NOT NULL,
  section_order INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  markdown_content TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_academic_sections_topic ON public.academic_sections (topic_id, section_order ASC);

CREATE TABLE IF NOT EXISTS public.source_references (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL REFERENCES public.academic_topics(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  domain TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Official Government Sources',
  priority_tier INTEGER NOT NULL DEFAULT 1,
  publication_date TEXT DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_source_references_topic ON public.source_references (topic_id);

CREATE TABLE IF NOT EXISTS public.topic_images (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL REFERENCES public.academic_topics(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  thumbnail_url TEXT DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Educational Visual',
  creator_or_org TEXT NOT NULL DEFAULT '',
  source_page_url TEXT NOT NULL DEFAULT '',
  attribution TEXT NOT NULL DEFAULT '',
  license TEXT NOT NULL DEFAULT '',
  license_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_topic_images_topic ON public.topic_images (topic_id);

CREATE TABLE IF NOT EXISTS public.topic_relationships (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL REFERENCES public.academic_topics(id) ON DELETE CASCADE,
  related_topic TEXT NOT NULL,
  related_slug TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  reason TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_topic_relationships_topic ON public.topic_relationships (topic_id);

CREATE TABLE IF NOT EXISTS public.upsc_syllabus_mapping (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL REFERENCES public.academic_topics(id) ON DELETE CASCADE,
  gs_paper TEXT NOT NULL,
  syllabus_theme TEXT NOT NULL,
  connection_explanation TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_upsc_syllabus_topic ON public.upsc_syllabus_mapping (topic_id);

CREATE TABLE IF NOT EXISTS public.upsc_previous_year_questions (
  id TEXT PRIMARY KEY,
  topic_id TEXT REFERENCES public.academic_topics(id) ON DELETE SET NULL,
  year INTEGER NOT NULL,
  exam_type TEXT NOT NULL DEFAULT 'Prelims',
  paper TEXT NOT NULL DEFAULT 'GS-I',
  question_text TEXT NOT NULL,
  answer_or_approach TEXT NOT NULL DEFAULT '',
  source_ref TEXT NOT NULL DEFAULT 'notutorr_db',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_search_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  query TEXT NOT NULL,
  slug TEXT NOT NULL,
  categories_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_search_history_user ON public.ai_search_history (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.user_bookmarks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  brief_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  topic TEXT NOT NULL,
  categories_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, slug)
);

CREATE TABLE IF NOT EXISTS public.saved_academic_briefs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  brief_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  topic TEXT NOT NULL,
  notebook_entry_id TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, slug)
);

-- Extend existing ai_system_settings & ai_query_logs cleanly
ALTER TABLE public.ai_system_settings ADD COLUMN IF NOT EXISTS knowledge_config JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.ai_query_logs ADD COLUMN IF NOT EXISTS topic_slug TEXT DEFAULT '';
ALTER TABLE public.ai_query_logs ADD COLUMN IF NOT EXISTS cached BOOLEAN NOT NULL DEFAULT FALSE;

-- Default-deny RLS on all new Knowledge Engine tables
ALTER TABLE public.academic_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.source_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topic_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topic_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upsc_syllabus_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upsc_previous_year_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_academic_briefs ENABLE ROW LEVEL SECURITY;
