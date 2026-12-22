-- Notutorr Professor AI Agent (25+ Years UPSC Senior Faculty)
-- Adds dedicated notes library & settings tables + registers agent-06-notutorr-professor

CREATE TABLE IF NOT EXISTS notutorr_professor_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  settings_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notutorr_professor_notes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  gs_paper TEXT NOT NULL,
  note_format TEXT NOT NULL DEFAULT 'comprehensive-foundation',
  status TEXT NOT NULL DEFAULT 'Pending Approval',
  quality_score INTEGER NOT NULL DEFAULT 0,
  payload_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prof_notes_status ON notutorr_professor_notes (status);
CREATE INDEX IF NOT EXISTS idx_prof_notes_subject ON notutorr_professor_notes (subject);
CREATE INDEX IF NOT EXISTS idx_prof_notes_updated ON notutorr_professor_notes (updated_at DESC);

ALTER TABLE notutorr_professor_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE notutorr_professor_notes ENABLE ROW LEVEL SECURITY;

INSERT INTO agents (
  id, name, description, purpose, category, icon, development_status, operational_status, is_system
) VALUES (
  'agent-06-notutorr-professor',
  'Notutorr Professor',
  'Senior UPSC CSE Professor with 25+ years of teaching experience across premier institutes (Vision IAS, Vajiram & Ravi, Drishti IAS), assigned to author gold-standard UPSC notes across all GS Papers, Prelims, Essay & Optional subjects.',
  'Authoring exam-ready UPSC CSE foundation notes, Prelims capsules, Mains value-addition sheets & revision dossiers.',
  'Academic Curriculum & Notes',
  'graduation-cap',
  'Ready for Testing',
  'Inactive',
  TRUE
) ON CONFLICT (id) DO NOTHING;

INSERT INTO agent_configurations (
  id, agent_id, responsibilities_json, capabilities_json, configuration, model_settings, execution_settings, notification_settings
) VALUES (
  'cfg-agent-06-notutorr-professor',
  'agent-06-notutorr-professor',
  '["Author comprehensive UPSC CSE notes across GS I-IV, Prelims, Essay & Optional subjects","Integrate NCERT foundations, Constitutional/Legal citations, 25-year PYQ trends & Mains value addition","Design exam-hall drawable diagrams, comparison tables, Prelims trap alerts & 1-minute revision boxes","Submit authored notes for admin review & publish approved notes to Learning Space"]'::jsonb,
  '["UPSC Syllabus & Micro-Topic Deconstructor","NCERT-to-Standard-Book Concept Architect","Constitutional, Legal & Committee Citation Engine","Prelims Trap Shield & UPSC MCQ Setter","Mains 360° Value Addition & Answer Frameworks","Exam-Hall Diagrams & Comparison Tables","25-Year PYQ Trend Decoder","Topper 1-Minute Revision Distiller"]'::jsonb,
  '{"targetModule":"Learning Space & Study Materials","scheduleMode":"On-Demand Professor Desk","experienceYears":25,"instituteLineage":"Vision IAS, Vajiram & Ravi, Drishti IAS Standard"}'::jsonb,
  '{"providerPlaceholder":"Google Gemini (Server-Side)","modelPlaceholder":"gemini-2.5-flash","apiConnectionStatus":"Server-Managed via GEMINI_API_KEY"}'::jsonb,
  '{"maxTasksPerRun":5,"timeoutSeconds":180,"requireAdminApproval":true}'::jsonb,
  '{"onError":true,"onCompletion":true,"onApprovalNeeded":true}'::jsonb
) ON CONFLICT (agent_id) DO NOTHING;

INSERT INTO agent_permissions (id, agent_id, resource, permission_type, approval_required, updated_by)
VALUES
  ('perm-06-prof-read', 'agent-06-notutorr-professor', 'study_materials', 'Read', FALSE, 'system'),
  ('perm-06-prof-create', 'agent-06-notutorr-professor', 'study_materials', 'Create', TRUE, 'system'),
  ('perm-06-prof-update', 'agent-06-notutorr-professor', 'study_materials', 'Update', TRUE, 'system'),
  ('perm-06-prof-billing-rest', 'agent-06-notutorr-professor', 'payments_billing', 'Restricted', TRUE, 'system'),
  ('perm-06-prof-users-rest', 'agent-06-notutorr-professor', 'user_accounts', 'Restricted', TRUE, 'system')
ON CONFLICT (agent_id, resource, permission_type) DO NOTHING;
