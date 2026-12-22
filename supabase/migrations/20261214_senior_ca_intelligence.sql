-- Notutorr Senior Current Affairs Intelligence Agent — 14-Table Database Foundation
-- Note: Publishing promotes explicitly approved content into existing current_affairs / db.currentAffairs.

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

-- Seed Authorized Primary & Institutional UPSC Research Sources
INSERT INTO ca_sources (id, name, category, hierarchy_tier, feed_url, website_url, is_enabled, is_authorized)
VALUES
  ('src-pib', 'Press Information Bureau (PIB)', 'PIB', 'Primary Daily', 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3', 'https://pib.gov.in', TRUE, TRUE),
  ('src-hindu', 'The Hindu (National)', 'Newspaper', 'Primary Daily', 'https://www.thehindu.com/news/national/feeder/default.rss', 'https://www.thehindu.com', TRUE, TRUE),
  ('src-ie-explained', 'The Indian Express (Explained)', 'Newspaper', 'Primary Daily', 'https://indianexpress.com/section/explained/feed/', 'https://indianexpress.com', TRUE, TRUE),
  ('src-prs', 'PRS Legislative Research', 'Parliament & Policy', 'Government & Constitutional', 'https://prsindia.org/rss.xml', 'https://prsindia.org', TRUE, TRUE),
  ('src-rbi', 'Reserve Bank of India (RBI Press)', 'Regulator', 'Government & Constitutional', 'https://rbi.org.in/pressreleases_rss.xml', 'https://rbi.org.in', TRUE, TRUE),
  ('src-mea', 'Ministry of External Affairs (MEA)', 'Government Ministry', 'Government & Constitutional', '', 'https://www.mea.gov.in', FALSE, TRUE),
  ('src-finmin', 'Ministry of Finance', 'Government Ministry', 'Government & Constitutional', '', 'https://finmin.nic.in', FALSE, TRUE),
  ('src-moefcc', 'Ministry of Environment, Forest & Climate Change', 'Government Ministry', 'Government & Constitutional', '', 'https://moef.gov.in', FALSE, TRUE),
  ('src-dst', 'Ministry of Science & Technology', 'Government Ministry', 'Government & Constitutional', '', 'https://dst.gov.in', FALSE, TRUE),
  ('src-niti', 'NITI Aayog', 'Policy Think Tank', 'Government & Constitutional', '', 'https://www.niti.gov.in', FALSE, TRUE),
  ('src-sci', 'Supreme Court of India', 'Judiciary', 'Government & Constitutional', '', 'https://www.sci.gov.in', FALSE, TRUE),
  ('src-eci', 'Election Commission of India', 'Constitutional Body', 'Government & Constitutional', '', 'https://www.eci.gov.in', FALSE, TRUE),
  ('src-isro', 'ISRO', 'Science & Space', 'Government & Constitutional', '', 'https://www.isro.gov.in', FALSE, TRUE),
  ('src-cag', 'Comptroller and Auditor General (CAG)', 'Constitutional Body', 'Government & Constitutional', '', 'https://cag.gov.in', FALSE, TRUE),
  ('src-dte', 'Down To Earth (Environment & S&T)', 'Research', 'Research & International', 'https://www.downtoearth.org.in/rss/news', 'https://www.downtoearth.org.in', FALSE, TRUE),
  ('src-un', 'UN News & Agencies (UNEP / UNESCO / IPCC / IMF / World Bank)', 'International Organization', 'Research & International', 'https://news.un.org/feed/subscribe/en/news/all/rss.xml', 'https://news.un.org', FALSE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Update Agent 01 Identity to NOTUTORR SENIOR CURRENT AFFAIRS FACULTY
UPDATE agents
SET name = 'Notutorr Senior Current Affairs Faculty',
    description = 'Chief UPSC Current Affairs Researcher, Senior Faculty, Editorial Head and Examination Question Setter conducting multi-stage UPSC research, scoring, static-dynamic mapping, 19-section articles, MCQs, and Mains questions.',
    purpose = 'Convert daily developments into structured, syllabus-oriented, examination-ready UPSC knowledge subject to mandatory administrator approval.',
    updated_at = NOW()
WHERE id = 'agent-01-current-affairs';
