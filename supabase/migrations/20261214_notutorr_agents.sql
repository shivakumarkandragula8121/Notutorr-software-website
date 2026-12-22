-- Notutorr Agents — Centralized AI Agent Management System Schema
-- Creates tables: agents, agent_configurations, agent_permissions,
-- agent_tasks, agent_logs, agent_approvals, and agent_global_settings.
-- Note: Historical agent_tasks, agent_logs, and agent_approvals preserve audit trail
-- (ON DELETE SET NULL + agent_name snapshot) when an agent record is deleted.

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

-- Seed Global Settings Row (default safe inactive foundation)
INSERT INTO agent_global_settings (
  id, emergency_stop_active, default_preferences, model_config, execution_preferences, notification_settings, security_settings
) VALUES (
  'global',
  FALSE,
  '{"defaultDevelopmentStatus":"Not Built","requireApprovalBeforeActivation":true,"autoPauseOnError":true,"retainAuditLogsDays":365}'::jsonb,
  '{"defaultProvider":"Unconfigured (Placeholder)","defaultModel":"Select when integrating execution engine","integrationStatus":"Not Connected","maxOutputTokens":4096,"temperature":0.2}'::jsonb,
  '{"executionEngineStatus":"Standalone Management Foundation (Agents Pending Integration)","maxConcurrentAgents":3,"defaultTimeoutSeconds":120,"retryLimit":1}'::jsonb,
  '{"notifyOnFailure":true,"notifyOnApprovalRequest":true,"notifyOnEmergencyStop":true,"digestEmail":""}'::jsonb,
  '{"enforceResourcePermissions":true,"requireConfirmationForActivation":true,"restrictBillingAndSecrets":true,"immutableAuditTrail":true}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- Seed 5 Initial "Not Built" AI Workforce Records
INSERT INTO agents (id, name, description, purpose, category, icon, development_status, operational_status, is_system)
VALUES
  (
    'agent-01-current-affairs',
    'Current Affairs Agent',
    'Manages daily UPSC editorial research, PIB/news triage, and structured current affairs briefs.',
    'Daily UPSC current affairs research, analysis and content preparation.',
    'Content & Research',
    'newspaper',
    'Not Built',
    'Inactive',
    TRUE
  ),
  (
    'agent-02-test-series',
    'Test Series Agent',
    'Handles online test series orchestration, paper scheduling, and examination operations.',
    'Online test series administration, test management and examination operations.',
    'Examination & Testing',
    'clipboard-check',
    'Not Built',
    'Inactive',
    TRUE
  ),
  (
    'agent-03-content-notes',
    'Content & Notes Agent',
    'Assists administrators in curating study materials, NCERT capsules, and revision notes.',
    'Study materials, notes and educational content management.',
    'Academic Curriculum',
    'file-text',
    'Not Built',
    'Inactive',
    TRUE
  ),
  (
    'agent-04-answer-evaluation',
    'Answer Evaluation Agent',
    'Supports UPSC Mains handwritten answer assessment, rubric scoring, and aspirant feedback.',
    'UPSC mains answer evaluation, feedback and performance analysis.',
    'Evaluation & Feedback',
    'graduation-cap',
    'Not Built',
    'Inactive',
    TRUE
  ),
  (
    'agent-05-software-maintenance',
    'Software Maintenance Agent',
    'Monitors application health, logs, error patterns, and platform reliability checks.',
    'Application monitoring, error detection and software maintenance.',
    'Platform Operations',
    'shield-check',
    'Not Built',
    'Inactive',
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO agent_configurations (id, agent_id, responsibilities_json, capabilities_json, configuration, model_settings, execution_settings, notification_settings)
VALUES
  (
    'cfg-agent-01-current-affairs',
    'agent-01-current-affairs',
    '["Scan daily national & official policy releases","Classify issues by UPSC GS I-IV syllabus","Prepare draft daily current affairs briefs for admin review"]'::jsonb,
    '["Syllabus tagging","Draft capsule formatting","Source citation tracking"]'::jsonb,
    '{"targetModule":"Current Affairs","scheduleMode":"Manual Until Built"}'::jsonb,
    '{"providerPlaceholder":"Not Connected","modelPlaceholder":"Pending Phase 2 Integration","apiKeyConfigured":false}'::jsonb,
    '{"maxTasksPerRun":5,"timeoutSeconds":120,"requireAdminApproval":true}'::jsonb,
    '{"onError":true,"onCompletion":true,"onApprovalNeeded":true}'::jsonb
  ),
  (
    'cfg-agent-02-test-series',
    'agent-02-test-series',
    '["Draft structured Prelims & Mains test blueprints","Audit question formatting & negative marking rules","Assist test series schedule preparation"]'::jsonb,
    '["Paper template validation","PYQ/MCQ structuring","Schedule consistency checks"]'::jsonb,
    '{"targetModule":"Test Series & Practice","scheduleMode":"Manual Until Built"}'::jsonb,
    '{"providerPlaceholder":"Not Connected","modelPlaceholder":"Pending Phase 2 Integration","apiKeyConfigured":false}'::jsonb,
    '{"maxTasksPerRun":5,"timeoutSeconds":180,"requireAdminApproval":true}'::jsonb,
    '{"onError":true,"onCompletion":true,"onApprovalNeeded":true}'::jsonb
  ),
  (
    'cfg-agent-03-content-notes',
    'agent-03-content-notes',
    '["Organize subject study materials & quick revision sheets","Verify chapter taxonomy & NCERT coverage","Flag incomplete chapter resources for admins"]'::jsonb,
    '["Chapter completeness audit","Structured note formatting","NCERT syllabus mapping"]'::jsonb,
    '{"targetModule":"Learning Space & Digital Library","scheduleMode":"Manual Until Built"}'::jsonb,
    '{"providerPlaceholder":"Not Connected","modelPlaceholder":"Pending Phase 2 Integration","apiKeyConfigured":false}'::jsonb,
    '{"maxTasksPerRun":5,"timeoutSeconds":120,"requireAdminApproval":true}'::jsonb,
    '{"onError":true,"onCompletion":true,"onApprovalNeeded":true}'::jsonb
  ),
  (
    'cfg-agent-04-answer-evaluation',
    'agent-04-answer-evaluation',
    '["Evaluate uploaded Mains answer sheets against rubric","Generate structured strengths, gaps & model hints","Queue evaluations for mentor/admin sign-off"]'::jsonb,
    '["Rubric scoring template","Structure & word-limit diagnostics","Feedback summary generation"]'::jsonb,
    '{"targetModule":"Practice & Assessment / Mains","scheduleMode":"Manual Until Built"}'::jsonb,
    '{"providerPlaceholder":"Not Connected","modelPlaceholder":"Pending Phase 2 Integration","apiKeyConfigured":false}'::jsonb,
    '{"maxTasksPerRun":3,"timeoutSeconds":240,"requireAdminApproval":true}'::jsonb,
    '{"onError":true,"onCompletion":true,"onApprovalNeeded":true}'::jsonb
  ),
  (
    'cfg-agent-05-software-maintenance',
    'agent-05-software-maintenance',
    '["Inspect server health & database connectivity diagnostics","Aggregate client/API error signatures","Alert admins on degraded subsystems"]'::jsonb,
    '["Health telemetry inspection","Error pattern triage","Security posture check"]'::jsonb,
    '{"targetModule":"Platform Infrastructure","scheduleMode":"Manual Until Built"}'::jsonb,
    '{"providerPlaceholder":"Not Connected","modelPlaceholder":"Pending Phase 2 Integration","apiKeyConfigured":false}'::jsonb,
    '{"maxTasksPerRun":10,"timeoutSeconds":90,"requireAdminApproval":true}'::jsonb,
    '{"onError":true,"onCompletion":false,"onApprovalNeeded":true}'::jsonb
  )
ON CONFLICT (agent_id) DO NOTHING;

-- Baseline strict permissions for initial agents (sensitive billing/secrets default Restricted)
INSERT INTO agent_permissions (id, agent_id, resource, permission_type, approval_required, updated_by)
VALUES
  ('perm-01-ca-read', 'agent-01-current-affairs', 'current_affairs', 'Read', FALSE, 'system'),
  ('perm-01-ca-create', 'agent-01-current-affairs', 'current_affairs', 'Create', TRUE, 'system'),
  ('perm-01-billing-rest', 'agent-01-current-affairs', 'payments_billing', 'Restricted', TRUE, 'system'),
  ('perm-02-ts-read', 'agent-02-test-series', 'test_series', 'Read', FALSE, 'system'),
  ('perm-02-ts-create', 'agent-02-test-series', 'test_series', 'Create', TRUE, 'system'),
  ('perm-02-billing-rest', 'agent-02-test-series', 'payments_billing', 'Restricted', TRUE, 'system'),
  ('perm-03-cn-read', 'agent-03-content-notes', 'study_materials', 'Read', FALSE, 'system'),
  ('perm-03-cn-update', 'agent-03-content-notes', 'study_materials', 'Update', TRUE, 'system'),
  ('perm-03-billing-rest', 'agent-03-content-notes', 'payments_billing', 'Restricted', TRUE, 'system'),
  ('perm-04-ae-read', 'agent-04-answer-evaluation', 'mains_evaluation', 'Read', FALSE, 'system'),
  ('perm-04-ae-write', 'agent-04-answer-evaluation', 'mains_evaluation', 'Write', TRUE, 'system'),
  ('perm-04-billing-rest', 'agent-04-answer-evaluation', 'payments_billing', 'Restricted', TRUE, 'system'),
  ('perm-05-sm-read', 'agent-05-software-maintenance', 'system_health', 'Read', FALSE, 'system'),
  ('perm-05-sm-admin-rest', 'agent-05-software-maintenance', 'user_accounts', 'Restricted', TRUE, 'system'),
  ('perm-05-billing-rest', 'agent-05-software-maintenance', 'payments_billing', 'Restricted', TRUE, 'system')
ON CONFLICT (agent_id, resource, permission_type) DO NOTHING;
