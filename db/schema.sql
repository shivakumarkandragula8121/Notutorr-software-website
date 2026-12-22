-- ==============================================================================
-- Notutorr Study Space (v2.5.0) - Production PostgreSQL Schema
-- Designed for 200,000 - 300,000+ UPSC Aspirants
-- ==============================================================================

CREATE TABLE IF NOT EXISTS aspirants (
  id TEXT PRIMARY KEY,
  s_no SERIAL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  avatar_url TEXT DEFAULT '',
  enrolled_date TIMESTAMPTZ DEFAULT NOW(),
  plan TEXT NOT NULL DEFAULT 'Free',
  membership_status TEXT NOT NULL DEFAULT 'Active',
  billing_cycle TEXT NOT NULL DEFAULT 'Monthly',
  auto_subscription BOOLEAN NOT NULL DEFAULT FALSE,
  account_status TEXT NOT NULL DEFAULT 'Active',
  target_year INTEGER,
  optional_subject TEXT DEFAULT '',
  mentorship_joined BOOLEAN NOT NULL DEFAULT FALSE,
  profile_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_aspirants_email ON aspirants (email);
CREATE INDEX IF NOT EXISTS idx_aspirants_phone ON aspirants (phone);
CREATE INDEX IF NOT EXISTS idx_aspirants_plan ON aspirants (plan);
CREATE INDEX IF NOT EXISTS idx_aspirants_account_status ON aspirants (account_status);
CREATE INDEX IF NOT EXISTS idx_aspirants_mentorship ON aspirants (mentorship_joined);
CREATE INDEX IF NOT EXISTS idx_aspirants_created_at ON aspirants (created_at DESC);

CREATE TABLE IF NOT EXISTS current_affairs (
  id TEXT PRIMARY KEY,
  serial_number INTEGER,
  published_date DATE NOT NULL,
  title TEXT NOT NULL,
  gs_paper TEXT NOT NULL,
  subject TEXT NOT NULL,
  source TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ca_date ON current_affairs (published_date DESC);
CREATE INDEX IF NOT EXISTS idx_ca_paper_subject ON current_affairs (gs_paper, subject);

CREATE TABLE IF NOT EXISTS pyqs (
  id TEXT PRIMARY KEY,
  year INTEGER NOT NULL,
  category TEXT NOT NULL,
  prelims_type TEXT,
  paper TEXT NOT NULL,
  subject TEXT NOT NULL,
  topic TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pyqs_filter ON pyqs (category, year DESC, paper, subject);

CREATE TABLE IF NOT EXISTS test_series (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  prelims_type TEXT,
  year INTEGER,
  title TEXT NOT NULL,
  is_live BOOLEAN NOT NULL DEFAULT TRUE,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_test_series_category ON test_series (category, is_live);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  is_urgent BOOLEAN NOT NULL DEFAULT FALSE,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS website_inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  inquiry_type TEXT DEFAULT 'General',
  status TEXT NOT NULL DEFAULT 'New',
  message TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON website_inquiries (status, created_at DESC);

CREATE TABLE IF NOT EXISTS app_configs (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS) on all public tables so anon/public Data API
-- access is locked down by default while backend service-role/Postgres connections work.
ALTER TABLE aspirants ENABLE ROW LEVEL SECURITY;
ALTER TABLE current_affairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE pyqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_series ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_configs ENABLE ROW LEVEL SECURITY;

-- Student Auth Columns
ALTER TABLE aspirants ADD COLUMN IF NOT EXISTS password_hash TEXT DEFAULT '';
ALTER TABLE aspirants ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;

-- Courses & Learning Content
CREATE TABLE IF NOT EXISTS course_papers (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published',
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_subjects (
  id TEXT PRIMARY KEY,
  paper_id TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published',
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_topics (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL,
  paper_id TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_lessons (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  paper_id TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_study_materials (
  lesson_id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_revision_notes (
  lesson_id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_questions (
  id TEXT PRIMARY KEY,
  lesson_id TEXT NOT NULL,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_course_progress (
  user_id TEXT PRIMARY KEY,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Student Notebook (Folders, Pages, Blocks, Resources)
CREATE TABLE IF NOT EXISTS notebook_folders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'aspirant-current',
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notebook_pages (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'aspirant-current',
  folder_id TEXT,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notebook_blocks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'aspirant-current',
  page_id TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notebook_resources (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'aspirant-current',
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Payment Orders (for Razorpay / Stripe integration)
CREATE TABLE IF NOT EXISTS payment_orders (
  id TEXT PRIMARY KEY,
  aspirant_id TEXT NOT NULL,
  plan TEXT NOT NULL,
  amount_inr INTEGER NOT NULL,
  provider TEXT NOT NULL DEFAULT 'razorpay',
  status TEXT NOT NULL DEFAULT 'created',
  provider_order_id TEXT DEFAULT '',
  provider_payment_id TEXT DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_course_subjects_paper ON course_subjects (paper_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_course_topics_subject ON course_topics (subject_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_course_lessons_topic ON course_lessons (topic_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_notebook_folders_user ON notebook_folders (user_id);
CREATE INDEX IF NOT EXISTS idx_notebook_pages_user ON notebook_pages (user_id, folder_id);
CREATE INDEX IF NOT EXISTS idx_notebook_blocks_page ON notebook_blocks (user_id, page_id, position);
CREATE INDEX IF NOT EXISTS idx_notebook_resources_user ON notebook_resources (user_id);
CREATE INDEX IF NOT EXISTS idx_payment_orders_aspirant ON payment_orders (aspirant_id, created_at DESC);

ALTER TABLE course_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_study_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_revision_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_course_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE notebook_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE notebook_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notebook_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notebook_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_orders ENABLE ROW LEVEL SECURITY;

-- Active Study Plans & Activation History
CREATE TABLE IF NOT EXISTS student_study_plans (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'custom',
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  total_days INTEGER NOT NULL,
  total_weeks INTEGER NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  subjects_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  exam_components_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  schedule_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  reminders_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  personal_notes_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS plan_activation_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  plan_id TEXT NOT NULL,
  plan_name TEXT NOT NULL,
  action TEXT NOT NULL DEFAULT 'activated',
  activated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_study_plans_user ON student_study_plans (user_id, status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_plan_activation_history_user ON plan_activation_history (user_id, activated_at DESC);

ALTER TABLE student_study_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_activation_history ENABLE ROW LEVEL SECURITY;

-- UPSC Downloads Module
CREATE TABLE IF NOT EXISTS downloads_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT DEFAULT '',
  icon_name TEXT DEFAULT 'FileText',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS downloads_resources (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES downloads_categories(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  subject TEXT DEFAULT 'General',
  exam_stage TEXT DEFAULT 'Both',
  paper_tag TEXT DEFAULT '',
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  file_url TEXT NOT NULL,
  file_format TEXT DEFAULT 'PDF',
  file_size TEXT DEFAULT '1.2 MB',
  author TEXT DEFAULT '',
  edition TEXT DEFAULT '',
  recommendation TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  publish_at TIMESTAMPTZ,
  sort_order INTEGER NOT NULL DEFAULT 0,
  download_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS downloads_analytics (
  id TEXT PRIMARY KEY,
  resource_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_downloads_cat_order ON downloads_categories (sort_order);
CREATE INDEX IF NOT EXISTS idx_downloads_res_cat ON downloads_resources (category_id, is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_downloads_analytics_res ON downloads_analytics (resource_id, downloaded_at DESC);

ALTER TABLE downloads_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE downloads_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE downloads_analytics ENABLE ROW LEVEL SECURITY;

-- UPSC Toppers Module
CREATE TABLE IF NOT EXISTS topper_exam_years (
  id TEXT PRIMARY KEY,
  year INTEGER UNIQUE NOT NULL,
  title TEXT DEFAULT '',
  rankers_pdf_url TEXT DEFAULT '',
  rankers_pdf_title TEXT DEFAULT '',
  result_status TEXT NOT NULL DEFAULT 'Final Result Declared',
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS topper_candidates (
  id TEXT PRIMARY KEY,
  year_id TEXT NOT NULL REFERENCES topper_exam_years(id) ON DELETE CASCADE,
  air_rank INTEGER NOT NULL,
  name TEXT NOT NULL,
  photo_url TEXT DEFAULT '',
  photo_storage_key TEXT DEFAULT '',
  photo_storage_provider TEXT DEFAULT 'local',
  optional_subject TEXT NOT NULL DEFAULT 'PSIR',
  category TEXT DEFAULT 'General',
  service_allotted TEXT DEFAULT 'IAS',
  attempt_number INTEGER DEFAULT 1,
  home_state TEXT DEFAULT '',
  written_marks NUMERIC(6,2) NOT NULL DEFAULT 0,
  interview_marks NUMERIC(6,2) NOT NULL DEFAULT 0,
  total_marks NUMERIC(6,2) NOT NULL DEFAULT 0,
  maximum_marks NUMERIC(6,2) NOT NULL DEFAULT 2025,
  additional_information TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'published',
  verification_source TEXT DEFAULT 'UPSC Final Result & Marksheet Gazette',
  verification_url TEXT DEFAULT 'https://upsc.gov.in',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS topper_marks (
  candidate_id TEXT PRIMARY KEY REFERENCES topper_candidates(id) ON DELETE CASCADE,
  prelims_gs1 NUMERIC(6,2) DEFAULT 0,
  prelims_csat NUMERIC(6,2) DEFAULT 0,
  qualifying_indian_lang NUMERIC(6,2) DEFAULT 0,
  qualifying_english NUMERIC(6,2) DEFAULT 0,
  essay NUMERIC(6,2) NOT NULL DEFAULT 0,
  gs1 NUMERIC(6,2) NOT NULL DEFAULT 0,
  gs2 NUMERIC(6,2) NOT NULL DEFAULT 0,
  gs3 NUMERIC(6,2) NOT NULL DEFAULT 0,
  gs4 NUMERIC(6,2) NOT NULL DEFAULT 0,
  optional_paper1 NUMERIC(6,2) NOT NULL DEFAULT 0,
  optional_paper2 NUMERIC(6,2) NOT NULL DEFAULT 0,
  mains_written_total NUMERIC(6,2) NOT NULL DEFAULT 0,
  interview_marks NUMERIC(6,2) NOT NULL DEFAULT 0,
  final_total NUMERIC(6,2) NOT NULL DEFAULT 0
);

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

CREATE INDEX IF NOT EXISTS idx_topper_years_desc ON topper_exam_years (year DESC);
CREATE INDEX IF NOT EXISTS idx_topper_years_default ON topper_exam_years (is_default DESC, year DESC);
CREATE INDEX IF NOT EXISTS idx_topper_candidates_year_rank ON topper_candidates (year_id, air_rank ASC);
CREATE INDEX IF NOT EXISTS idx_topper_candidates_status ON topper_candidates (status, optional_subject);
CREATE INDEX IF NOT EXISTS idx_topper_candidates_published ON topper_candidates (year_id, is_published, air_rank ASC);
CREATE INDEX IF NOT EXISTS idx_upsc_result_docs_year ON upsc_result_documents (exam_year_id, document_type, is_published);

ALTER TABLE topper_exam_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE topper_candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE topper_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE upsc_result_documents ENABLE ROW LEVEL SECURITY;

-- Subject Learning Dashboard Module (Learning Space)
CREATE TABLE IF NOT EXISTS ls_subjects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  paper_name TEXT NOT NULL DEFAULT 'General Studies',
  paper_number TEXT NOT NULL DEFAULT 'Paper I',
  paper_code TEXT NOT NULL DEFAULT 'GS Paper 1',
  prelims_weightage_marks TEXT NOT NULL DEFAULT '15-20 Marks',
  mains_weightage_marks TEXT NOT NULL DEFAULT '25-35 Marks',
  estimated_hours NUMERIC(6,1) NOT NULL DEFAULT 30,
  description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  track TEXT NOT NULL DEFAULT 'study-material' CHECK (track IN ('study-material', 'ncert')),
  class_range TEXT NOT NULL DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE ls_subjects ADD COLUMN IF NOT EXISTS track TEXT NOT NULL DEFAULT 'study-material';
ALTER TABLE ls_subjects ADD COLUMN IF NOT EXISTS class_range TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS ls_modules (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES ls_subjects(id) ON DELETE CASCADE,
  module_number TEXT NOT NULL DEFAULT '01',
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  estimated_hours NUMERIC(6,1) NOT NULL DEFAULT 8,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ls_chapters (
  id TEXT PRIMARY KEY,
  module_id TEXT NOT NULL REFERENCES ls_modules(id) ON DELETE CASCADE,
  subject_id TEXT NOT NULL REFERENCES ls_subjects(id) ON DELETE CASCADE,
  chapter_number INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  subheading TEXT DEFAULT '',
  estimated_minutes INTEGER NOT NULL DEFAULT 45,
  sort_order INTEGER NOT NULL DEFAULT 0,
  entitlement_overrides JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ls_chapter_resources (
  id TEXT PRIMARY KEY,
  chapter_id TEXT NOT NULL REFERENCES ls_chapters(id) ON DELETE CASCADE,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('video', 'notes', 'revision-notes', 'pyqs', 'mcqs')),
  required_plan TEXT NOT NULL DEFAULT 'Pro',
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (chapter_id, resource_type)
);

CREATE TABLE IF NOT EXISTS ls_student_progress (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  module_id TEXT NOT NULL,
  chapter_id TEXT NOT NULL,
  video_watched BOOLEAN NOT NULL DEFAULT FALSE,
  video_progress_pct INTEGER NOT NULL DEFAULT 0,
  material_completed BOOLEAN NOT NULL DEFAULT FALSE,
  revision_completed BOOLEAN NOT NULL DEFAULT FALSE,
  pyq_practiced BOOLEAN NOT NULL DEFAULT FALSE,
  mcq_practiced BOOLEAN NOT NULL DEFAULT FALSE,
  mcq_best_score NUMERIC(6,2),
  mcq_total_marks NUMERIC(6,2),
  completion_pct INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, chapter_id)
);

CREATE INDEX IF NOT EXISTS idx_ls_subjects_track_sort ON ls_subjects (track, sort_order ASC, name ASC);
CREATE INDEX IF NOT EXISTS idx_ls_modules_subject ON ls_modules (subject_id, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_ls_chapters_module ON ls_chapters (module_id, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_ls_chapters_subject ON ls_chapters (subject_id, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_ls_resources_chapter ON ls_chapter_resources (chapter_id, resource_type);
CREATE INDEX IF NOT EXISTS idx_ls_progress_student_subject ON ls_student_progress (student_id, subject_id);

ALTER TABLE ls_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE ls_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE ls_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE ls_chapter_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE ls_student_progress ENABLE ROW LEVEL SECURITY;

-- Learning Space CMS Extensions (Normalized Papers, Resources, Policies, Versions & Audit Logs)
CREATE TABLE IF NOT EXISTS ls_exam_papers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  paper_number TEXT NOT NULL,
  code TEXT NOT NULL,
  description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE ls_subjects ADD COLUMN IF NOT EXISTS paper_id TEXT DEFAULT '';
ALTER TABLE ls_subjects ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published';
ALTER TABLE ls_subjects ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE ls_modules ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published';
ALTER TABLE ls_chapters ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published';

CREATE TABLE IF NOT EXISTS ls_learning_videos (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES ls_subjects(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL REFERENCES ls_modules(id) ON DELETE CASCADE,
  chapter_id TEXT NOT NULL REFERENCES ls_chapters(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  faculty TEXT DEFAULT 'Notutorr IAS Faculty',
  duration TEXT DEFAULT '45:00',
  thumbnail_url TEXT DEFAULT '',
  video_source TEXT DEFAULT '',
  storage_key TEXT DEFAULT '',
  chapters_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft',
  allowed_plans JSONB,
  version INTEGER NOT NULL DEFAULT 1,
  last_modified_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ls_study_materials (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES ls_subjects(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL REFERENCES ls_modules(id) ON DELETE CASCADE,
  chapter_id TEXT NOT NULL REFERENCES ls_chapters(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  keywords TEXT DEFAULT '',
  html_content TEXT NOT NULL DEFAULT '',
  header_text TEXT DEFAULT 'NOTUTORR IAS ACADEMY · UPSC CSE',
  footer_text TEXT DEFAULT 'Confidential Study Material · Read-Only Student Copy',
  pdf_url TEXT DEFAULT '',
  source_docx_name TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft',
  allowed_plans JSONB,
  version INTEGER NOT NULL DEFAULT 1,
  last_modified_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ls_revision_notes (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES ls_subjects(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL REFERENCES ls_modules(id) ON DELETE CASCADE,
  chapter_id TEXT NOT NULL REFERENCES ls_chapters(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary TEXT DEFAULT '',
  sections_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  html_content TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft',
  allowed_plans JSONB,
  version INTEGER NOT NULL DEFAULT 1,
  last_modified_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ls_pyq_questions (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES ls_subjects(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL REFERENCES ls_modules(id) ON DELETE CASCADE,
  chapter_id TEXT NOT NULL REFERENCES ls_chapters(id) ON DELETE CASCADE,
  paper TEXT DEFAULT 'GS Paper 1',
  exam_year INTEGER NOT NULL DEFAULT 2024,
  exam_stage TEXT NOT NULL DEFAULT 'prelims' CHECK (exam_stage IN ('prelims', 'mains')),
  question_type TEXT NOT NULL DEFAULT 'objective' CHECK (question_type IN ('objective', 'descriptive')),
  statement TEXT NOT NULL,
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_option INTEGER DEFAULT 0,
  explanation TEXT DEFAULT '',
  model_answer TEXT DEFAULT '',
  marks NUMERIC(5,1) DEFAULT 2,
  word_limit INTEGER DEFAULT 150,
  difficulty TEXT DEFAULT 'Moderate',
  tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft',
  allowed_plans JSONB,
  version INTEGER NOT NULL DEFAULT 1,
  last_modified_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ls_mcq_questions (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES ls_subjects(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL REFERENCES ls_modules(id) ON DELETE CASCADE,
  chapter_id TEXT NOT NULL REFERENCES ls_chapters(id) ON DELETE CASCADE,
  exam_stage TEXT NOT NULL DEFAULT 'prelims' CHECK (exam_stage IN ('prelims', 'mains')),
  statement TEXT NOT NULL,
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_option INTEGER DEFAULT 0,
  explanation TEXT DEFAULT '',
  option_explanations_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  difficulty TEXT DEFAULT 'Moderate',
  tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft',
  allowed_plans JSONB,
  version INTEGER NOT NULL DEFAULT 1,
  last_modified_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ls_resource_access_policies (
  resource_type TEXT PRIMARY KEY CHECK (resource_type IN ('video', 'notes', 'revision-notes', 'pyqs', 'mcqs')),
  allowed_plans JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT DEFAULT 'admin',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ls_access_policy_history (
  id TEXT PRIMARY KEY,
  policy_snapshot JSONB NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ls_resource_access_overrides (
  id TEXT PRIMARY KEY,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  allowed_plans JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_by TEXT DEFAULT 'admin',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (resource_type, resource_id)
);

CREATE TABLE IF NOT EXISTS ls_document_versions (
  id TEXT PRIMARY KEY,
  document_id TEXT NOT NULL,
  doc_type TEXT NOT NULL CHECK (doc_type IN ('study_material', 'revision_note')),
  version_number INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL DEFAULT '',
  content_snapshot JSONB NOT NULL,
  modified_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ls_admin_audit_logs (
  id TEXT PRIMARY KEY,
  admin_user TEXT NOT NULL,
  admin_role TEXT NOT NULL DEFAULT 'Super Admin',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notebook_explorer_folders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  parent_id TEXT REFERENCES notebook_explorer_folders(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'folder',
  color TEXT NOT NULL DEFAULT '#258FD0',
  is_starred BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Officers Space Private Social Network
CREATE TABLE IF NOT EXISTS officers_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS officers_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  prep_category TEXT DEFAULT 'CSE 2027',
  optional_subject TEXT DEFAULT '',
  account_status TEXT NOT NULL DEFAULT 'active',
  restricted_until TIMESTAMPTZ,
  violation_count INTEGER NOT NULL DEFAULT 0,
  privacy_settings JSONB NOT NULL DEFAULT '{"visibility":"public","whoCanReply":"everyone","whoCanMention":"everyone"}'::jsonb,
  notification_settings JSONB NOT NULL DEFAULT '{"likes":true,"replies":true,"mentions":true,"followers":true,"reposts":true}'::jsonb,
  content_preferences JSONB NOT NULL DEFAULT '{"preferredCategories":[]}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS officers_posts (
  id TEXT PRIMARY KEY,
  author_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  title TEXT DEFAULT '',
  content TEXT NOT NULL,
  category_id TEXT REFERENCES officers_categories(id) ON DELETE SET NULL,
  post_type TEXT NOT NULL DEFAULT 'post',
  hashtags JSONB NOT NULL DEFAULT '[]'::jsonb,
  mentions JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS officers_post_images (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES officers_posts(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS officers_comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES officers_posts(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  parent_comment_id TEXT REFERENCES officers_comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS officers_comment_images (
  id TEXT PRIMARY KEY,
  comment_id TEXT NOT NULL REFERENCES officers_comments(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS officers_likes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('post', 'comment')),
  target_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, target_type, target_id)
);

CREATE TABLE IF NOT EXISTS officers_follows (
  id TEXT PRIMARY KEY,
  follower_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  following_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (follower_id, following_id)
);

CREATE TABLE IF NOT EXISTS officers_bookmarks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  post_id TEXT NOT NULL REFERENCES officers_posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, post_id)
);

CREATE TABLE IF NOT EXISTS officers_reposts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  post_id TEXT NOT NULL REFERENCES officers_posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, post_id)
);

CREATE TABLE IF NOT EXISTS officers_reports (
  id TEXT PRIMARY KEY,
  reporter_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  reported_user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  post_id TEXT,
  comment_id TEXT,
  report_category TEXT NOT NULL,
  explanation TEXT DEFAULT '',
  evidence_url TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS officers_moderation_cases (
  id TEXT PRIMARY KEY,
  reported_user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  case_status TEXT NOT NULL DEFAULT 'pending',
  unique_report_count INTEGER NOT NULL DEFAULT 0,
  violation_number INTEGER NOT NULL DEFAULT 0,
  moderator_id TEXT DEFAULT '',
  decision TEXT DEFAULT '',
  user_explanation TEXT DEFAULT '',
  appeal_text TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS officers_moderation_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  case_id TEXT,
  action TEXT NOT NULL,
  reason TEXT DEFAULT '',
  moderator_id TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS officers_notifications (
  id TEXT PRIMARY KEY,
  recipient_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  actor_id TEXT,
  notification_type TEXT NOT NULL,
  target_id TEXT DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS officers_user_blocks (
  id TEXT PRIMARY KEY,
  blocker_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  blocked_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (blocker_id, blocked_id)
);

CREATE TABLE IF NOT EXISTS officers_user_mutes (
  id TEXT PRIMARY KEY,
  muter_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  muted_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (muter_id, muted_id)
);

CREATE TABLE IF NOT EXISTS officers_drafts (
  id TEXT PRIMARY KEY,
  author_id TEXT NOT NULL REFERENCES officers_profiles(id) ON DELETE CASCADE,
  title TEXT DEFAULT '',
  content TEXT DEFAULT '',
  category_id TEXT DEFAULT '',
  hashtags JSONB NOT NULL DEFAULT '[]'::jsonb,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- NOTUTORR PERSONAL DIGITAL JOURNAL SCHEMA
-- ============================================================================

CREATE TABLE IF NOT EXISTS journals (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  icon TEXT NOT NULL DEFAULT '📔',
  cover_image TEXT DEFAULT '',
  theme TEXT NOT NULL DEFAULT 'warm-ivory',
  privacy TEXT NOT NULL DEFAULT 'private',
  is_favourite BOOLEAN NOT NULL DEFAULT FALSE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  last_opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS journal_folders (
  id TEXT PRIMARY KEY,
  journal_id TEXT NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
  owner_id TEXT NOT NULL,
  parent_id TEXT REFERENCES journal_folders(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY,
  journal_id TEXT NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
  folder_id TEXT REFERENCES journal_folders(id) ON DELETE SET NULL,
  owner_id TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT 'Untitled Entry',
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  content_html TEXT NOT NULL DEFAULT '',
  content_text TEXT NOT NULL DEFAULT '',
  mood TEXT DEFAULT '',
  reflection_sections JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_favourite BOOLEAN NOT NULL DEFAULT FALSE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS journal_entry_tags (
  id TEXT PRIMARY KEY,
  entry_id TEXT NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  owner_id TEXT NOT NULL,
  tag TEXT NOT NULL,
  UNIQUE (entry_id, tag)
);

CREATE TABLE IF NOT EXISTS journal_entry_attachments (
  id TEXT PRIMARY KEY,
  entry_id TEXT NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  owner_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  file_size BIGINT NOT NULL DEFAULT 0,
  attachment_type TEXT NOT NULL DEFAULT 'file',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS journal_settings (
  owner_id TEXT PRIMARY KEY,
  is_pin_locked BOOLEAN NOT NULL DEFAULT FALSE,
  pin_hash TEXT DEFAULT '',
  default_theme TEXT NOT NULL DEFAULT 'warm-ivory',
  show_reflection_sections BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast owner, journal, folder, date, and tag queries
CREATE INDEX IF NOT EXISTS idx_journals_owner ON journals(owner_id, is_deleted, is_archived, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_journal_folders_journal ON journal_folders(journal_id, owner_id, parent_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_owner_date ON journal_entries(owner_id, entry_date DESC, is_deleted, is_archived);
CREATE INDEX IF NOT EXISTS idx_journal_entries_journal ON journal_entries(journal_id, folder_id, is_deleted, is_archived);
CREATE INDEX IF NOT EXISTS idx_journal_entry_tags_tag ON journal_entry_tags(owner_id, tag);
CREATE INDEX IF NOT EXISTS idx_journal_entry_attachments_entry ON journal_entry_attachments(entry_id, owner_id);

-- Supabase Row Level Security (Owner-Only Access)
ALTER TABLE journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entry_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entry_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "journals_owner_all" ON journals;
CREATE POLICY "journals_owner_all" ON journals
  FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = owner_id)
  WITH CHECK ((SELECT auth.uid())::text = owner_id);

DROP POLICY IF EXISTS "journal_folders_owner_all" ON journal_folders;
CREATE POLICY "journal_folders_owner_all" ON journal_folders
  FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = owner_id)
  WITH CHECK ((SELECT auth.uid())::text = owner_id);

DROP POLICY IF EXISTS "journal_entries_owner_all" ON journal_entries;
CREATE POLICY "journal_entries_owner_all" ON journal_entries
  FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = owner_id)
  WITH CHECK ((SELECT auth.uid())::text = owner_id);

DROP POLICY IF EXISTS "journal_entry_tags_owner_all" ON journal_entry_tags;
CREATE POLICY "journal_entry_tags_owner_all" ON journal_entry_tags
  FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = owner_id)
  WITH CHECK ((SELECT auth.uid())::text = owner_id);

DROP POLICY IF EXISTS "journal_entry_attachments_owner_all" ON journal_entry_attachments;
CREATE POLICY "journal_entry_attachments_owner_all" ON journal_entry_attachments
  FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = owner_id)
  WITH CHECK ((SELECT auth.uid())::text = owner_id);

DROP POLICY IF EXISTS "journal_settings_owner_all" ON journal_settings;
CREATE POLICY "journal_settings_owner_all" ON journal_settings
  FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = owner_id)
  WITH CHECK ((SELECT auth.uid())::text = owner_id);


-- ============================================================================
-- NOTUTORR PERSONAL SKILL DEVELOPMENT WORKSPACE SCHEMA
-- ============================================================================

CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Other',
  icon TEXT NOT NULL DEFAULT '🎯',
  why_learn TEXT DEFAULT '',
  current_level TEXT NOT NULL DEFAULT 'Beginner',
  target_level TEXT NOT NULL DEFAULT 'Advanced',
  target_date DATE,
  weekly_hours NUMERIC(5,2) NOT NULL DEFAULT 3,
  daily_minutes INTEGER NOT NULL DEFAULT 30,
  learning_objective TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'not_started',
  progress_percent INTEGER NOT NULL DEFAULT 0,
  total_practice_minutes INTEGER NOT NULL DEFAULT 0,
  last_practiced_at TIMESTAMPTZ,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  is_draft BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skill_milestones (
  id TEXT PRIMARY KEY,
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  stage_title TEXT NOT NULL,
  description TEXT DEFAULT '',
  target_date DATE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skill_tasks (
  id TEXT PRIMARY KEY,
  milestone_id TEXT NOT NULL REFERENCES skill_milestones(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS practice_sessions (
  id TEXT PRIMARY KEY,
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  practice_date DATE NOT NULL DEFAULT CURRENT_DATE,
  duration_minutes INTEGER NOT NULL DEFAULT 0,
  activity TEXT NOT NULL DEFAULT '',
  learned TEXT DEFAULT '',
  difficulties TEXT DEFAULT '',
  self_rating INTEGER NOT NULL DEFAULT 4,
  notes TEXT DEFAULT '',
  evidence_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skill_resources (
  id TEXT PRIMARY KEY,
  skill_id TEXT REFERENCES skills(id) ON DELETE SET NULL,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  resource_type TEXT NOT NULL DEFAULT 'link',
  url TEXT DEFAULT '',
  folder_name TEXT DEFAULT 'General',
  tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT DEFAULT '',
  file_size BIGINT NOT NULL DEFAULT 0,
  mime_type TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learning_paths (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learning_path_skills (
  id TEXT PRIMARY KEY,
  path_id TEXT NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  phase_label TEXT NOT NULL DEFAULT 'Month 1',
  sort_order INTEGER NOT NULL DEFAULT 0,
  milestone_note TEXT DEFAULT '',
  is_completed BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS skill_reminders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  skill_id TEXT REFERENCES skills(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  reminder_type TEXT NOT NULL DEFAULT 'practice',
  due_date DATE,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  is_dismissed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skills_user ON skills(user_id, is_deleted, is_archived, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_skill_milestones_skill ON skill_milestones(skill_id, user_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_skill_tasks_milestone ON skill_tasks(milestone_id, user_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_user_date ON practice_sessions(user_id, practice_date DESC);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_skill ON practice_sessions(skill_id, user_id);
CREATE INDEX IF NOT EXISTS idx_skill_resources_user ON skill_resources(user_id, skill_id);
CREATE INDEX IF NOT EXISTS idx_learning_paths_user ON learning_paths(user_id);
CREATE INDEX IF NOT EXISTS idx_skill_reminders_user ON skill_reminders(user_id, is_enabled, is_dismissed);

ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_reminders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "skills_owner_all" ON skills;
CREATE POLICY "skills_owner_all" ON skills FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "skill_milestones_owner_all" ON skill_milestones;
CREATE POLICY "skill_milestones_owner_all" ON skill_milestones FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "skill_tasks_owner_all" ON skill_tasks;
CREATE POLICY "skill_tasks_owner_all" ON skill_tasks FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "practice_sessions_owner_all" ON practice_sessions;
CREATE POLICY "practice_sessions_owner_all" ON practice_sessions FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "skill_resources_owner_all" ON skill_resources;
CREATE POLICY "skill_resources_owner_all" ON skill_resources FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "learning_paths_owner_all" ON learning_paths;
CREATE POLICY "learning_paths_owner_all" ON learning_paths FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "learning_path_skills_owner_all" ON learning_path_skills;
CREATE POLICY "learning_path_skills_owner_all" ON learning_path_skills FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "skill_reminders_owner_all" ON skill_reminders;
CREATE POLICY "skill_reminders_owner_all" ON skill_reminders FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);


-- ============================================================================
-- NOTUTORR PERSONAL HABIT TRACKER SCHEMA
-- ============================================================================

CREATE TABLE IF NOT EXISTS habits (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  why_build TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Study & Learning',
  icon TEXT NOT NULL DEFAULT '🎯',
  target_type TEXT NOT NULL DEFAULT 'completion',
  target_value NUMERIC(10,2) NOT NULL DEFAULT 1,
  target_unit TEXT DEFAULT '',
  minimum_target NUMERIC(10,2),
  frequency TEXT NOT NULL DEFAULT 'daily',
  scheduled_days JSONB NOT NULL DEFAULT '[0,1,2,3,4,5,6]'::jsonb,
  preferred_time TEXT NOT NULL DEFAULT 'morning',
  scheduled_time_label TEXT DEFAULT '',
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  reminder_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  reminder_time TEXT DEFAULT '07:00',
  reminder_frequency TEXT DEFAULT 'daily',
  status TEXT NOT NULL DEFAULT 'active',
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS habit_logs (
  id TEXT PRIMARY KEY,
  habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  log_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  target_value_snapshot NUMERIC(10,2) NOT NULL DEFAULT 1,
  actual_value NUMERIC(10,2) NOT NULL DEFAULT 0,
  completion_percentage INTEGER NOT NULL DEFAULT 0,
  notes TEXT DEFAULT '',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (habit_id, log_date)
);

CREATE TABLE IF NOT EXISTS habit_categories (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '📌',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS habit_reminders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  reminder_time TEXT NOT NULL DEFAULT '07:00',
  reminder_days JSONB NOT NULL DEFAULT '[0,1,2,3,4,5,6]'::jsonb,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS habit_settings (
  user_id TEXT PRIMARY KEY,
  daily_reminders_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  week_start TEXT NOT NULL DEFAULT 'monday',
  default_view TEXT NOT NULL DEFAULT 'overview',
  show_rest_days BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_habits_user ON habits(user_id, is_deleted, status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_habit_logs_user_date ON habit_logs(user_id, log_date DESC);
CREATE INDEX IF NOT EXISTS idx_habit_logs_habit ON habit_logs(habit_id, log_date DESC);
CREATE INDEX IF NOT EXISTS idx_habit_categories_user ON habit_categories(user_id);
CREATE INDEX IF NOT EXISTS idx_habit_reminders_user ON habit_reminders(user_id, habit_id);

ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "habits_owner_all" ON habits;
CREATE POLICY "habits_owner_all" ON habits FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "habit_logs_owner_all" ON habit_logs;
CREATE POLICY "habit_logs_owner_all" ON habit_logs FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "habit_categories_owner_all" ON habit_categories;
CREATE POLICY "habit_categories_owner_all" ON habit_categories FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "habit_reminders_owner_all" ON habit_reminders;
CREATE POLICY "habit_reminders_owner_all" ON habit_reminders FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "habit_settings_owner_all" ON habit_settings;
CREATE POLICY "habit_settings_owner_all" ON habit_settings FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);


-- ============================================================================
-- NOTUTORR ADMIN PANEL – USER MANAGEMENT & DATABASE SCHEMA
-- ============================================================================

CREATE TABLE IF NOT EXISTS profiles (
  user_id TEXT PRIMARY KEY,
  unique_user_code TEXT UNIQUE,
  full_name TEXT NOT NULL,
  avatar_url TEXT DEFAULT '',
  mobile_number TEXT DEFAULT '',
  email TEXT NOT NULL,
  date_of_birth DATE,
  gender TEXT DEFAULT '',
  address_street TEXT DEFAULT '',
  address_city TEXT DEFAULT '',
  address_state TEXT DEFAULT '',
  address_pincode TEXT DEFAULT '',
  account_status TEXT NOT NULL DEFAULT 'Active',
  registration_platform TEXT NOT NULL DEFAULT 'Web App',
  verification_status TEXT NOT NULL DEFAULT 'Verified',
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS aspirant_exam_profiles (
  user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
  target_exam TEXT NOT NULL DEFAULT 'UPSC CSE',
  target_attempt_year INTEGER NOT NULL DEFAULT 2027,
  total_prelims_attempts INTEGER NOT NULL DEFAULT 0,
  prelims_cleared INTEGER NOT NULL DEFAULT 0,
  total_mains_attempts INTEGER NOT NULL DEFAULT 0,
  interview_attempts INTEGER NOT NULL DEFAULT 0,
  optional_subject TEXT DEFAULT 'PSIR',
  preferred_service TEXT DEFAULT 'IAS',
  preparation_stage TEXT DEFAULT 'Foundation',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS education_details (
  user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
  highest_qualification TEXT DEFAULT 'Graduate',
  degree TEXT DEFAULT '',
  specialization TEXT DEFAULT '',
  institution TEXT DEFAULT '',
  graduation_year INTEGER,
  additional_qualifications TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS professional_details (
  user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
  profession TEXT DEFAULT 'Full-time Aspirant',
  employment_status TEXT DEFAULT 'Student / Preparing',
  organization TEXT DEFAULT '',
  experience_years NUMERIC(4,1) NOT NULL DEFAULT 0,
  aspirant_category TEXT DEFAULT 'Full-Time Aspirant',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
  plan_tier TEXT NOT NULL DEFAULT 'Free',
  plan_display_name TEXT NOT NULL DEFAULT 'Free Plan',
  status TEXT NOT NULL DEFAULT 'Active',
  billing_cycle TEXT NOT NULL DEFAULT 'Monthly',
  purchase_date DATE,
  expiry_date DATE,
  renewal_date DATE,
  payment_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  transaction_reference TEXT DEFAULT '',
  auto_renew BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subscription_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  plan_tier TEXT NOT NULL,
  plan_display_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Paid',
  amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  transaction_reference TEXT DEFAULT '',
  payment_method TEXT DEFAULT 'System',
  purchase_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expiry_date DATE,
  changed_by TEXT DEFAULT 'system',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_activity (
  user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
  study_plan_progress INTEGER NOT NULL DEFAULT 0,
  study_hours NUMERIC(7,1) NOT NULL DEFAULT 0,
  learning_space_completed INTEGER NOT NULL DEFAULT 0,
  video_completion_percent INTEGER NOT NULL DEFAULT 0,
  notebook_docs_count INTEGER NOT NULL DEFAULT 0,
  notes_created_count INTEGER NOT NULL DEFAULT 0,
  pyqs_attempted INTEGER NOT NULL DEFAULT 0,
  mcqs_attempted INTEGER NOT NULL DEFAULT 0,
  mock_tests_taken INTEGER NOT NULL DEFAULT 0,
  mock_avg_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  habits_active INTEGER NOT NULL DEFAULT 0,
  skills_active INTEGER NOT NULL DEFAULT 0,
  journal_entries_count INTEGER NOT NULL DEFAULT 0,
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_devices (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  platform TEXT NOT NULL DEFAULT 'Web Browser',
  device_name TEXT DEFAULT 'Desktop',
  browser_or_os TEXT DEFAULT '',
  ip_address TEXT DEFAULT '',
  last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_current BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_notes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  note_type TEXT NOT NULL DEFAULT 'remark',
  content TEXT NOT NULL,
  author_admin TEXT NOT NULL DEFAULT 'Admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id TEXT PRIMARY KEY,
  target_user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  admin_actor TEXT NOT NULL DEFAULT 'Admin',
  admin_role TEXT NOT NULL DEFAULT 'Super Admin',
  action TEXT NOT NULL,
  details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(LOWER(email));
CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(account_status, registered_at DESC);
CREATE INDEX IF NOT EXISTS idx_subscriptions_tier ON subscriptions(plan_tier, status);
CREATE INDEX IF NOT EXISTS idx_subscription_history_user ON subscription_history(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_notes_user ON admin_notes(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_target ON admin_audit_logs(target_user_id, created_at DESC);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE aspirant_exam_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE education_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE professional_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_self_select" ON profiles;
CREATE POLICY "profiles_self_select" ON profiles FOR SELECT TO authenticated
  USING ((SELECT auth.uid())::text = user_id);
DROP POLICY IF EXISTS "profiles_self_update" ON profiles;
CREATE POLICY "profiles_self_update" ON profiles FOR UPDATE TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "exam_profiles_self_all" ON aspirant_exam_profiles;
CREATE POLICY "exam_profiles_self_all" ON aspirant_exam_profiles FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "education_self_all" ON education_details;
CREATE POLICY "education_self_all" ON education_details FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "professional_self_all" ON professional_details;
CREATE POLICY "professional_self_all" ON professional_details FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id) WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "subscriptions_self_select" ON subscriptions;
CREATE POLICY "subscriptions_self_select" ON subscriptions FOR SELECT TO authenticated
  USING ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "subscription_history_self_select" ON subscription_history;
CREATE POLICY "subscription_history_self_select" ON subscription_history FOR SELECT TO authenticated
  USING ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "user_activity_self_select" ON user_activity;
CREATE POLICY "user_activity_self_select" ON user_activity FOR SELECT TO authenticated
  USING ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "user_devices_self_select" ON user_devices;
CREATE POLICY "user_devices_self_select" ON user_devices FOR SELECT TO authenticated
  USING ((SELECT auth.uid())::text = user_id);


-- ==============================================================================
-- HELP DESK TICKETS & AI PROFESSOR SESSIONS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS help_desk_tickets (
  id TEXT PRIMARY KEY,
  aspirant_id TEXT NOT NULL,
  aspirant_name TEXT NOT NULL DEFAULT 'UPSC Aspirant',
  aspirant_email TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Normal',
  status TEXT NOT NULL DEFAULT 'Open',
  attachment_name TEXT DEFAULT '',
  admin_reply TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_help_desk_aspirant ON help_desk_tickets (aspirant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_help_desk_status ON help_desk_tickets (status, created_at DESC);

CREATE TABLE IF NOT EXISTS ai_tutor_sessions (
  id TEXT PRIMARY KEY,
  aspirant_id TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT 'New UPSC Study Session',
  category TEXT DEFAULT 'General Studies',
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_tutor_aspirant ON ai_tutor_sessions (aspirant_id, updated_at DESC);


-- ==============================================================================
-- NOTUTORR NOTEBOOK v3: PLANS, ATTACHMENTS, LINKS, USAGE & MONITORING
-- ==============================================================================

ALTER TABLE notebook_documents ADD COLUMN IF NOT EXISTS word_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE notebook_documents ADD COLUMN IF NOT EXISTS last_edited_device TEXT NOT NULL DEFAULT '';
ALTER TABLE notebook_documents ADD COLUMN IF NOT EXISTS attachment_id TEXT NOT NULL DEFAULT '';
ALTER TABLE notebook_document_versions ADD COLUMN IF NOT EXISTS word_count INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS notebook_plans (
  tier TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  max_folders INTEGER NOT NULL,
  max_pages INTEGER NOT NULL,
  max_storage_bytes BIGINT NOT NULL,
  max_files INTEGER NOT NULL,
  max_file_size_bytes BIGINT NOT NULL,
  max_video_links INTEGER NOT NULL,
  features_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notebook_attachments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  page_id TEXT,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  storage_provider TEXT NOT NULL DEFAULT 'local',
  storage_key TEXT NOT NULL,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notebook_links (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  folder_id TEXT REFERENCES notebook_explorer_folders(id) ON DELETE SET NULL,
  page_id TEXT,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  platform TEXT NOT NULL DEFAULT 'web',
  thumbnail_url TEXT NOT NULL DEFAULT '',
  is_starred BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  last_opened_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notebook_usage (
  user_id TEXT PRIMARY KEY,
  folders_count INTEGER NOT NULL DEFAULT 0,
  pages_count INTEGER NOT NULL DEFAULT 0,
  files_count INTEGER NOT NULL DEFAULT 0,
  links_count INTEGER NOT NULL DEFAULT 0,
  storage_used_bytes BIGINT NOT NULL DEFAULT 0,
  failed_uploads_count INTEGER NOT NULL DEFAULT 0,
  save_errors_count INTEGER NOT NULL DEFAULT 0,
  last_error_message TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notebook_error_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  target_name TEXT NOT NULL DEFAULT '',
  error_message TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_nb_folders_user_parent ON notebook_explorer_folders(user_id, is_deleted, parent_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_nb_docs_user_folder ON notebook_documents(user_id, is_deleted, folder_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_nb_attachments_user ON notebook_attachments(user_id, is_deleted, page_id);
CREATE INDEX IF NOT EXISTS idx_nb_links_user ON notebook_links(user_id, is_deleted, folder_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_nb_versions_doc ON notebook_document_versions(document_id, user_id, version_number DESC);
CREATE INDEX IF NOT EXISTS idx_nb_errors_created ON notebook_error_logs(created_at DESC);

-- Notutorr Digital Library Relational Schema
CREATE TABLE IF NOT EXISTS library_shelves (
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

CREATE TABLE IF NOT EXISTS library_categories (
  id TEXT PRIMARY KEY,
  shelf_id TEXT NOT NULL REFERENCES library_shelves(id) ON DELETE CASCADE,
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

CREATE TABLE IF NOT EXISTS library_folders (
  id TEXT PRIMARY KEY,
  shelf_id TEXT NOT NULL REFERENCES library_shelves(id) ON DELETE CASCADE,
  category_id TEXT REFERENCES library_categories(id) ON DELETE SET NULL,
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

CREATE TABLE IF NOT EXISTS library_books (
  id TEXT PRIMARY KEY,
  shelf_id TEXT NOT NULL REFERENCES library_shelves(id) ON DELETE CASCADE,
  category_id TEXT REFERENCES library_categories(id) ON DELETE SET NULL,
  folder_id TEXT REFERENCES library_folders(id) ON DELETE SET NULL,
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

CREATE TABLE IF NOT EXISTS library_student_progress (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  book_id TEXT NOT NULL REFERENCES library_books(id) ON DELETE CASCADE,
  last_page INTEGER NOT NULL DEFAULT 1,
  total_pages INTEGER NOT NULL DEFAULT 1,
  last_opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, book_id)
);

CREATE TABLE IF NOT EXISTS library_analytics_events (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL REFERENCES library_books(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL DEFAULT 'guest',
  event_type TEXT NOT NULL CHECK (event_type IN ('view', 'download')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS library_tags (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'subject' CHECK (kind IN ('subject', 'tag')),
  color TEXT NOT NULL DEFAULT '#3294FF',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS library_audit_logs (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL DEFAULT 'admin',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  entity_title TEXT NOT NULL DEFAULT '',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lib_shelves_active ON library_shelves (deleted_at, visibility, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_lib_categories_shelf ON library_categories (shelf_id, deleted_at, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_lib_folders_parent ON library_folders (shelf_id, category_id, parent_folder_id, deleted_at, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_lib_books_hierarchy ON library_books (shelf_id, category_id, folder_id, deleted_at, status, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_lib_books_search_meta ON library_books (publication_year DESC, publication_month ASC, language, subject);
CREATE INDEX IF NOT EXISTS idx_lib_student_progress_recent ON library_student_progress (student_id, last_opened_at DESC);
CREATE INDEX IF NOT EXISTS idx_lib_analytics_book_date ON library_analytics_events (book_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lib_audit_created ON library_audit_logs (created_at DESC);

ALTER TABLE library_shelves ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_audit_logs ENABLE ROW LEVEL SECURITY;

-- Notutorr Agents Management System
CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  purpose TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Academic',
  icon TEXT NOT NULL DEFAULT 'bot',
  development_status TEXT NOT NULL DEFAULT 'Not Built'
    CHECK (development_status IN ('Not Built', 'Under Development', 'Ready for Testing')),
  operational_status TEXT NOT NULL DEFAULT 'Inactive'
    CHECK (operational_status IN ('Active', 'Inactive', 'Error')),
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  last_activity_at TIMESTAMPTZ NULL,
  tasks_executed_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_configurations (
  id TEXT PRIMARY KEY,
  agent_id TEXT UNIQUE NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  responsibilities_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  capabilities_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  model_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  execution_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  notification_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_permissions (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  resource TEXT NOT NULL,
  permission_type TEXT NOT NULL
    CHECK (permission_type IN ('Read', 'Write', 'Create', 'Update', 'Delete', 'Restricted')),
  approval_required BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by TEXT NOT NULL DEFAULT 'admin',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (agent_id, resource, permission_type)
);

CREATE TABLE IF NOT EXISTS agent_tasks (
  id TEXT PRIMARY KEY,
  agent_id TEXT NULL REFERENCES agents(id) ON DELETE SET NULL,
  agent_name TEXT NOT NULL DEFAULT '',
  task_name TEXT NOT NULL,
  task_status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (task_status IN ('Pending', 'Running', 'Successful', 'Failed', 'Cancelled')),
  started_at TIMESTAMPTZ NULL,
  completed_at TIMESTAMPTZ NULL,
  execution_duration TEXT NOT NULL DEFAULT '',
  error_details TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_logs (
  id TEXT PRIMARY KEY,
  agent_id TEXT NULL REFERENCES agents(id) ON DELETE SET NULL,
  agent_name TEXT NOT NULL DEFAULT '',
  task_id TEXT NULL REFERENCES agent_tasks(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  description TEXT NOT NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_approvals (
  id TEXT PRIMARY KEY,
  agent_id TEXT NULL REFERENCES agents(id) ON DELETE SET NULL,
  agent_name TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  resource TEXT NOT NULL DEFAULT '',
  approval_status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (approval_status IN ('Pending', 'Approved', 'Rejected')),
  approved_by TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_global_settings (
  id TEXT PRIMARY KEY,
  emergency_stop_active BOOLEAN NOT NULL DEFAULT FALSE,
  emergency_stopped_at TIMESTAMPTZ NULL,
  emergency_stopped_by TEXT NOT NULL DEFAULT '',
  default_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  model_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  execution_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  notification_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  security_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agents_status ON agents (development_status, operational_status, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_agent_permissions_agent_res ON agent_permissions (agent_id, resource);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_agent_created ON agent_tasks (agent_id, task_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_logs_agent_created ON agent_logs (agent_id, event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_approvals_status ON agent_approvals (agent_id, approval_status, created_at DESC);

ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_global_settings ENABLE ROW LEVEL SECURITY;

-- Notutorr Senior Current Affairs Intelligence Agent (14 Entities)
CREATE TABLE IF NOT EXISTS ca_sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Newspaper',
  hierarchy_tier TEXT NOT NULL DEFAULT 'Primary Daily',
  feed_url TEXT NOT NULL DEFAULT '',
  website_url TEXT NOT NULL DEFAULT '',
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  is_authorized BOOLEAN NOT NULL DEFAULT TRUE,
  fetch_frequency_hours INTEGER NOT NULL DEFAULT 24,
  last_fetched_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_research_sessions (
  id TEXT PRIMARY KEY,
  agent_id TEXT NULL REFERENCES agents(id) ON DELETE SET NULL,
  trigger_type TEXT NOT NULL DEFAULT 'manual',
  target_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Running'
    CHECK (status IN ('Running', 'Paused', 'Stopped', 'Completed', 'Failed')),
  current_stage TEXT NOT NULL DEFAULT 'NEWS COLLECTION',
  stages_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  discovered_count INTEGER NOT NULL DEFAULT 0,
  duplicates_removed_count INTEGER NOT NULL DEFAULT 0,
  shortlisted_count INTEGER NOT NULL DEFAULT 0,
  priority_a_count INTEGER NOT NULL DEFAULT 0,
  priority_b_count INTEGER NOT NULL DEFAULT 0,
  priority_c_count INTEGER NOT NULL DEFAULT 0,
  rejected_count INTEGER NOT NULL DEFAULT 0,
  error_message TEXT NOT NULL DEFAULT '',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ NULL,
  triggered_by TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_source_articles (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES ca_research_sessions(id) ON DELETE CASCADE,
  source_id TEXT NULL REFERENCES ca_sources(id) ON DELETE SET NULL,
  original_headline TEXT NOT NULL,
  source_name TEXT NOT NULL,
  original_url TEXT NOT NULL DEFAULT '',
  publication_date TEXT NOT NULL DEFAULT '',
  relevant_extract TEXT NOT NULL DEFAULT '',
  research_date TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'Newspaper Verified'
    CHECK (verification_status IN ('Verified Primary', 'Newspaper Verified', 'Disputed Sources', 'Unverified')),
  discrepancy_notes TEXT NOT NULL DEFAULT '',
  content_hash TEXT NOT NULL DEFAULT '',
  is_duplicate BOOLEAN NOT NULL DEFAULT FALSE,
  duplicate_of_id TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_shortlisted_news (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES ca_research_sessions(id) ON DELETE CASCADE,
  source_article_id TEXT NOT NULL REFERENCES ca_source_articles(id) ON DELETE CASCADE,
  headline TEXT NOT NULL,
  source_name TEXT NOT NULL,
  original_url TEXT NOT NULL DEFAULT '',
  score_syllabus_relevance NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_exam_potential NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_national_importance NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_conceptual_depth NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_current_significance NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_static_connection NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_long_term NUMERIC(5,2) NOT NULL DEFAULT 0,
  total_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  priority_tier TEXT NOT NULL DEFAULT 'Rejected'
    CHECK (priority_tier IN ('Priority A', 'Priority B', 'Priority C', 'Rejected')),
  screening_rationale TEXT NOT NULL DEFAULT '',
  syllabus_papers_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  syllabus_topics_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  static_dynamic_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  deep_research_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'Screened'
    CHECK (status IN ('Screened', 'Researched', 'Generated', 'Skipped')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_generated_articles (
  id TEXT PRIMARY KEY,
  shortlisted_id TEXT NULL REFERENCES ca_shortlisted_news(id) ON DELETE SET NULL,
  session_id TEXT NULL REFERENCES ca_research_sessions(id) ON DELETE SET NULL,
  target_date TEXT NOT NULL,
  priority_tier TEXT NOT NULL DEFAULT 'Priority A',
  title TEXT NOT NULL,
  gs_paper TEXT NOT NULL DEFAULT 'GS-2',
  subject TEXT NOT NULL DEFAULT 'Polity & Governance',
  syllabus_mapping_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  static_dynamic_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  sections_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  teaching_notes_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  exam_angles_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  source_references_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  qa_report_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  approval_status TEXT NOT NULL DEFAULT 'Pending Approval'
    CHECK (approval_status IN ('Pending Approval', 'Revision Requested', 'Approved', 'Rejected', 'Published')),
  version_number INTEGER NOT NULL DEFAULT 1,
  published_capsule_id TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_generated_mcqs (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL REFERENCES ca_generated_articles(id) ON DELETE CASCADE,
  shortlisted_id TEXT NULL REFERENCES ca_shortlisted_news(id) ON DELETE SET NULL,
  question TEXT NOT NULL,
  question_format TEXT NOT NULL DEFAULT 'Statement-based',
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer TEXT NOT NULL DEFAULT 'A',
  detailed_explanation TEXT NOT NULL DEFAULT '',
  incorrect_options_explanation_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  static_syllabus_connection TEXT NOT NULL DEFAULT '',
  difficulty_level TEXT NOT NULL DEFAULT 'Moderate'
    CHECK (difficulty_level IN ('Easy', 'Moderate', 'Difficult', 'Advanced')),
  source_reference TEXT NOT NULL DEFAULT '',
  qa_status TEXT NOT NULL DEFAULT 'Passed',
  approval_status TEXT NOT NULL DEFAULT 'Pending Approval'
    CHECK (approval_status IN ('Pending Approval', 'Approved', 'Rejected', 'Published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_mains_questions (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL REFERENCES ca_generated_articles(id) ON DELETE CASCADE,
  shortlisted_id TEXT NULL REFERENCES ca_shortlisted_news(id) ON DELETE SET NULL,
  question TEXT NOT NULL,
  directive_verb TEXT NOT NULL DEFAULT 'Examine',
  marks INTEGER NOT NULL DEFAULT 10,
  suggested_word_limit INTEGER NOT NULL DEFAULT 150,
  gs_paper TEXT NOT NULL DEFAULT 'GS-2',
  syllabus_topic TEXT NOT NULL DEFAULT '',
  difficulty_level TEXT NOT NULL DEFAULT 'Moderate',
  key_dimensions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  suggested_structure TEXT NOT NULL DEFAULT '',
  approval_status TEXT NOT NULL DEFAULT 'Pending Approval'
    CHECK (approval_status IN ('Pending Approval', 'Approved', 'Rejected', 'Published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_model_answer_outlines (
  id TEXT PRIMARY KEY,
  mains_question_id TEXT UNIQUE NOT NULL REFERENCES ca_mains_questions(id) ON DELETE CASCADE,
  introduction TEXT NOT NULL DEFAULT '',
  main_arguments_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  multiple_dimensions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  relevant_examples_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  constitutional_references_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  verified_data_points_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  challenges_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  way_forward TEXT NOT NULL DEFAULT '',
  conclusion TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_draft_versions (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL REFERENCES ca_generated_articles(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot_json JSONB NOT NULL,
  edited_by TEXT NOT NULL DEFAULT 'admin',
  change_summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_approval_history (
  id TEXT PRIMARY KEY,
  article_id TEXT NULL REFERENCES ca_generated_articles(id) ON DELETE SET NULL,
  entity_type TEXT NOT NULL DEFAULT 'package',
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  previous_status TEXT NOT NULL DEFAULT '',
  new_status TEXT NOT NULL DEFAULT '',
  reviewer_notes TEXT NOT NULL DEFAULT '',
  reviewed_by TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_published_articles (
  id TEXT PRIMARY KEY,
  generated_article_id TEXT NULL REFERENCES ca_generated_articles(id) ON DELETE SET NULL,
  current_affairs_capsule_id TEXT NOT NULL,
  title TEXT NOT NULL,
  gs_paper TEXT NOT NULL DEFAULT 'GS-2',
  subject TEXT NOT NULL DEFAULT '',
  published_date TEXT NOT NULL,
  published_by TEXT NOT NULL DEFAULT 'admin',
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_agent_feedback (
  id TEXT PRIMARY KEY,
  article_id TEXT NULL REFERENCES ca_generated_articles(id) ON DELETE SET NULL,
  feedback_type TEXT NOT NULL DEFAULT 'Editorial Standard',
  subject_scope TEXT NOT NULL DEFAULT 'All Subjects',
  instruction_text TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_training_documents (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  doc_category TEXT NOT NULL DEFAULT 'Editorial Guideline',
  subject_tag TEXT NOT NULL DEFAULT 'General Studies',
  content_text TEXT NOT NULL,
  source_reference TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  uploaded_by TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ca_execution_logs (
  id TEXT PRIMARY KEY,
  session_id TEXT NULL REFERENCES ca_research_sessions(id) ON DELETE SET NULL,
  stage_name TEXT NOT NULL,
  stage_status TEXT NOT NULL DEFAULT 'Completed'
    CHECK (stage_status IN ('Pending', 'Running', 'Completed', 'Failed', 'Skipped')),
  message TEXT NOT NULL,
  details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ca_sessions_date ON ca_research_sessions (target_date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ca_source_articles_hash ON ca_source_articles (content_hash, research_date DESC);
CREATE INDEX IF NOT EXISTS idx_ca_shortlisted_priority ON ca_shortlisted_news (session_id, priority_tier, total_score DESC);
CREATE INDEX IF NOT EXISTS idx_ca_articles_status ON ca_generated_articles (approval_status, target_date DESC);
CREATE INDEX IF NOT EXISTS idx_ca_mcqs_article ON ca_generated_mcqs (article_id, approval_status);
CREATE INDEX IF NOT EXISTS idx_ca_mains_article ON ca_mains_questions (article_id, approval_status);
CREATE INDEX IF NOT EXISTS idx_ca_exec_logs_session ON ca_execution_logs (session_id, created_at DESC);

ALTER TABLE ca_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_research_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_source_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_shortlisted_news ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_generated_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_generated_mcqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_mains_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_model_answer_outlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_draft_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_approval_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_published_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_agent_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_training_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_execution_logs ENABLE ROW LEVEL SECURITY;


-- ==============================================================================
-- Notutorr Seasonal Celebrations & Doodle Motion Engine
-- ==============================================================================

CREATE TABLE IF NOT EXISTS celebration_events (
  id TEXT PRIMARY KEY,
  event_name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'custom',
  event_date TEXT NOT NULL DEFAULT '',
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('active', 'scheduled', 'draft', 'paused', 'completed')),
  priority INTEGER NOT NULL DEFAULT 10,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  is_homepage_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  recurring_yearly BOOLEAN NOT NULL DEFAULT FALSE,
  workflow_mode TEXT NOT NULL DEFAULT 'multi_layer',
  homepage_placement TEXT NOT NULL DEFAULT 'hero_banner',
  sound_effect_url TEXT NOT NULL DEFAULT '',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS celebration_assets (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES celebration_events(id) ON DELETE CASCADE,
  asset_name TEXT NOT NULL,
  asset_type TEXT NOT NULL DEFAULT 'character',
  asset_format TEXT NOT NULL DEFAULT 'png',
  storage_url TEXT NOT NULL,
  layer_order INTEGER NOT NULL DEFAULT 1,
  position_x NUMERIC(6,2) NOT NULL DEFAULT 50,
  position_y NUMERIC(6,2) NOT NULL DEFAULT 50,
  width NUMERIC(6,2) NOT NULL DEFAULT 40,
  height NUMERIC(6,2) NOT NULL DEFAULT 40,
  opacity NUMERIC(4,2) NOT NULL DEFAULT 1,
  rotation NUMERIC(6,2) NOT NULL DEFAULT 0,
  scale NUMERIC(5,2) NOT NULL DEFAULT 1,
  animation_preset TEXT NOT NULL DEFAULT 'none',
  animation_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS celebration_scenes (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL UNIQUE REFERENCES celebration_events(id) ON DELETE CASCADE,
  scene_name TEXT NOT NULL DEFAULT 'Primary Scene',
  desktop_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  tablet_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  mobile_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  background_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  animation_duration NUMERIC(6,2) NOT NULL DEFAULT 14,
  loop_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS celebration_schedules (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL UNIQUE REFERENCES celebration_events(id) ON DELETE CASCADE,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  recurrence_rule TEXT NOT NULL DEFAULT 'none',
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS celebration_animation_presets (
  id TEXT PRIMARY KEY,
  preset_name TEXT NOT NULL,
  preset_type TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_celebration_events_window ON celebration_events (is_published, is_homepage_enabled, status, priority DESC, start_at, end_at);
CREATE INDEX IF NOT EXISTS idx_celebration_assets_event ON celebration_assets (event_id, layer_order ASC);

ALTER TABLE celebration_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE celebration_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE celebration_scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE celebration_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE celebration_animation_presets ENABLE ROW LEVEL SECURITY;
