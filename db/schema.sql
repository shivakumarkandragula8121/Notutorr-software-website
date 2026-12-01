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
