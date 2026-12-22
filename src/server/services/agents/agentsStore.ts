import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { getPool, isPostgresEnabled } from '../../database/pgAdapter';
import type {
  AgentApprovalRecord,
  AgentApprovalStatus,
  AgentConfiguration,
  AgentDevelopmentStatus,
  AgentGlobalSettings,
  AgentIconKey,
  AgentLogRecord,
  AgentOperationalStatus,
  AgentPermission,
  AgentPermissionType,
  AgentResourceOption,
  AgentsOverviewPayload,
  AgentTaskRecord,
  NotutorrAgent,
} from '../../../types/agents';

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds') ? path.join(os.tmpdir(), 'notutorr-data') : path.resolve(process.cwd(), 'data'));
const AGENTS_LOCAL_FILE = path.join(DATA_DIR, 'notutorr_agents_local.json');

export const AGENT_RESOURCES_CATALOG: AgentResourceOption[] = [
  { key: 'current_affairs', label: 'Current Affairs', description: 'Daily editorial capsules, PIB digests & syllabus tags' },
  { key: 'test_series', label: 'Test Series & Practice', description: 'Prelims/Mains mock papers & practice question banks' },
  { key: 'study_materials', label: 'Learning Space & Notes', description: 'Subject study materials, NCERT modules & revision notes' },
  { key: 'mains_evaluation', label: 'Answer Evaluation', description: 'Handwritten Mains answer rubrics & evaluation feedback' },
  { key: 'system_health', label: 'System Health & Telemetry', description: 'Read-only health checks, error logs & maintenance diagnostics' },
  { key: 'user_accounts', label: 'User Accounts', description: 'Aspirant profiles & subscription account records', sensitive: true },
  { key: 'payments_billing', label: 'Payments & Billing', description: 'Razorpay transactions, invoices & fee configuration', sensitive: true },
  { key: 'admin_settings', label: 'Admin Settings & Keys', description: 'Platform security settings & authentication controls', sensitive: true },
];

export const VALID_DEV_STATUSES: AgentDevelopmentStatus[] = [
  'Not Built',
  'Under Development',
  'Ready for Testing',
];
export const VALID_OP_STATUSES: AgentOperationalStatus[] = ['Active', 'Inactive', 'Error'];
export const VALID_PERMISSION_TYPES: AgentPermissionType[] = [
  'Read',
  'Write',
  'Create',
  'Update',
  'Delete',
  'Restricted',
];
export const VALID_ICONS: AgentIconKey[] = [
  'newspaper',
  'clipboard-check',
  'file-text',
  'graduation-cap',
  'shield-check',
  'bot',
  'brain-circuit',
  'compass',
  'sparkles',
];

const FORBIDDEN_SECRET_KEYS = /api[_-]?key|secret|token|password|private[_-]?key|credential/i;

export function sanitizeNoSecrets<T>(obj: T): T {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map((item) => sanitizeNoSecrets(item)) as unknown as T;
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj as Record<string, any>)) {
    if (FORBIDDEN_SECRET_KEYS.test(k)) continue;
    out[k] = typeof v === 'object' && v !== null ? sanitizeNoSecrets(v) : v;
  }
  return out as T;
}

function buildDefaultGlobalSettings(): AgentGlobalSettings {
  const now = new Date().toISOString();
  return {
    id: 'global',
    emergencyStopActive: false,
    emergencyStoppedAt: null,
    emergencyStoppedBy: '',
    defaultPreferences: {
      defaultDevelopmentStatus: 'Not Built',
      requireApprovalBeforeActivation: true,
      autoPauseOnError: true,
      retainAuditLogsDays: 365,
    },
    modelConfig: {
      defaultProvider: 'Unconfigured (Placeholder)',
      defaultModel: 'Select when integrating execution engine',
      integrationStatus: 'Not Connected',
      maxOutputTokens: 4096,
      temperature: 0.2,
    },
    executionPreferences: {
      executionEngineStatus: 'Management Foundation Active (Agents Pending Integration)',
      maxConcurrentAgents: 3,
      defaultTimeoutSeconds: 120,
      retryLimit: 1,
    },
    notificationSettings: {
      notifyOnFailure: true,
      notifyOnApprovalRequest: true,
      notifyOnEmergencyStop: true,
      digestEmail: '',
    },
    securitySettings: {
      enforceResourcePermissions: true,
      requireConfirmationForActivation: true,
      restrictBillingAndSecrets: true,
      immutableAuditTrail: true,
    },
    updatedAt: now,
  };
}

function buildInitialSeedState(): AgentsLocalState {
  const now = new Date().toISOString();
  const agents: NotutorrAgent[] = [
    {
      id: 'agent-01-current-affairs',
      name: 'Notutorr CA Agent',
      description: 'Manages daily UPSC editorial research, PIB/news triage, and structured current affairs briefs.',
      purpose: 'Daily UPSC current affairs research, analysis and content preparation.',
      category: 'Content & Research',
      icon: 'newspaper',
      developmentStatus: 'Ready for Testing',
      operationalStatus: 'Inactive',
      isSystem: true,
      lastActivityAt: null,
      tasksExecutedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'agent-02-test-series',
      name: 'Test Series Agent',
      description: 'Handles online test series orchestration, paper scheduling, and examination operations.',
      purpose: 'Online test series administration, test management and examination operations.',
      category: 'Examination & Testing',
      icon: 'clipboard-check',
      developmentStatus: 'Not Built',
      operationalStatus: 'Inactive',
      isSystem: true,
      lastActivityAt: null,
      tasksExecutedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'agent-03-content-notes',
      name: 'Content & Notes Agent',
      description: 'Assists administrators in curating study materials, NCERT capsules, and revision notes.',
      purpose: 'Study materials, notes and educational content management.',
      category: 'Academic Curriculum',
      icon: 'file-text',
      developmentStatus: 'Not Built',
      operationalStatus: 'Inactive',
      isSystem: true,
      lastActivityAt: null,
      tasksExecutedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'agent-04-answer-evaluation',
      name: 'Answer Evaluation Agent',
      description: 'Supports UPSC Mains handwritten answer assessment, rubric scoring, and aspirant feedback.',
      purpose: 'UPSC mains answer evaluation, feedback and performance analysis.',
      category: 'Evaluation & Feedback',
      icon: 'graduation-cap',
      developmentStatus: 'Not Built',
      operationalStatus: 'Inactive',
      isSystem: true,
      lastActivityAt: null,
      tasksExecutedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'agent-05-software-maintenance',
      name: 'Software Maintenance Agent',
      description: 'Monitors application health, logs, error patterns, and platform reliability checks.',
      purpose: 'Application monitoring, error detection and software maintenance.',
      category: 'Platform Operations',
      icon: 'shield-check',
      developmentStatus: 'Not Built',
      operationalStatus: 'Inactive',
      isSystem: true,
      lastActivityAt: null,
      tasksExecutedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'agent-06-notutorr-professor',
      name: 'Notutorr Professor',
      description:
        'Senior UPSC CSE Professor with 25+ years of teaching experience across premier institutes (Vision IAS, Vajiram & Ravi, Drishti IAS), assigned to author gold-standard UPSC notes across all GS Papers, Prelims, Essay & Optional subjects.',
      purpose: 'Authoring exam-ready UPSC CSE foundation notes, Prelims capsules, Mains value-addition sheets & revision dossiers.',
      category: 'Academic Curriculum & Notes',
      icon: 'graduation-cap',
      developmentStatus: 'Ready for Testing',
      operationalStatus: 'Inactive',
      isSystem: true,
      lastActivityAt: null,
      tasksExecutedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const configurations: AgentConfiguration[] = [
    {
      id: 'cfg-agent-01-current-affairs',
      agentId: 'agent-01-current-affairs',
      responsibilities: [
        'Scan daily national & official policy releases',
        'Classify issues by UPSC GS I-IV syllabus',
        'Prepare draft daily current affairs briefs for admin review',
      ],
      capabilities: ['Syllabus tagging', 'Draft capsule formatting', 'Source citation tracking'],
      configuration: {
        targetModule: 'Current Affairs',
        scheduleMode: 'Manual Execution Ready',
        maxArticlesPerRun: 6,
        autoPublish: false,
        customInstructions:
          'Prioritize Constitutional/Governance bills, Supreme Court judgments, RBI/Economy policy, International groupings, Environment treaties, and PIB flagship schemes. Avoid pure political party news, crime, or celebrity news.',
        sources: [
          { id: 'src-pib', name: 'PIB (Press Information Bureau)', category: 'PIB', url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3', enabled: true },
          { id: 'src-hindu', name: 'The Hindu (National)', category: 'Newspaper', url: 'https://www.thehindu.com/news/national/feeder/default.rss', enabled: true },
          { id: 'src-ie-explained', name: 'The Indian Express (Explained)', category: 'Newspaper', url: 'https://indianexpress.com/section/explained/feed/', enabled: true },
          { id: 'src-prs', name: 'PRS Legislative Research', category: 'Research', url: 'https://prsindia.org/rss.xml', enabled: true },
          { id: 'src-dte', name: 'Down To Earth (Environment & S&T)', category: 'Research', url: 'https://www.downtoearth.org.in/rss/news', enabled: false },
        ],
      },
      modelSettings: { providerPlaceholder: 'Not Connected', modelPlaceholder: 'Pending Phase 2 Integration' },
      executionSettings: { maxTasksPerRun: 5, timeoutSeconds: 120, requireAdminApproval: true },
      notificationSettings: { onError: true, onCompletion: true, onApprovalNeeded: true },
      updatedAt: now,
    },
    {
      id: 'cfg-agent-02-test-series',
      agentId: 'agent-02-test-series',
      responsibilities: [
        'Draft structured Prelims & Mains test blueprints',
        'Audit question formatting & negative marking rules',
        'Assist test series schedule preparation',
      ],
      capabilities: ['Paper template validation', 'PYQ/MCQ structuring', 'Schedule consistency checks'],
      configuration: { targetModule: 'Test Series & Practice', scheduleMode: 'Manual Until Built' },
      modelSettings: { providerPlaceholder: 'Not Connected', modelPlaceholder: 'Pending Phase 2 Integration' },
      executionSettings: { maxTasksPerRun: 5, timeoutSeconds: 180, requireAdminApproval: true },
      notificationSettings: { onError: true, onCompletion: true, onApprovalNeeded: true },
      updatedAt: now,
    },
    {
      id: 'cfg-agent-03-content-notes',
      agentId: 'agent-03-content-notes',
      responsibilities: [
        'Organize subject study materials & quick revision sheets',
        'Verify chapter taxonomy & NCERT coverage',
        'Flag incomplete chapter resources for admins',
      ],
      capabilities: ['Chapter completeness audit', 'Structured note formatting', 'NCERT syllabus mapping'],
      configuration: { targetModule: 'Learning Space & Digital Library', scheduleMode: 'Manual Until Built' },
      modelSettings: { providerPlaceholder: 'Not Connected', modelPlaceholder: 'Pending Phase 2 Integration' },
      executionSettings: { maxTasksPerRun: 5, timeoutSeconds: 120, requireAdminApproval: true },
      notificationSettings: { onError: true, onCompletion: true, onApprovalNeeded: true },
      updatedAt: now,
    },
    {
      id: 'cfg-agent-04-answer-evaluation',
      agentId: 'agent-04-answer-evaluation',
      responsibilities: [
        'Evaluate uploaded Mains answer sheets against rubric',
        'Generate structured strengths, gaps & model hints',
        'Queue evaluations for mentor/admin sign-off',
      ],
      capabilities: ['Rubric scoring template', 'Structure & word-limit diagnostics', 'Feedback summary generation'],
      configuration: { targetModule: 'Practice & Assessment / Mains', scheduleMode: 'Manual Until Built' },
      modelSettings: { providerPlaceholder: 'Not Connected', modelPlaceholder: 'Pending Phase 2 Integration' },
      executionSettings: { maxTasksPerRun: 3, timeoutSeconds: 240, requireAdminApproval: true },
      notificationSettings: { onError: true, onCompletion: true, onApprovalNeeded: true },
      updatedAt: now,
    },
    {
      id: 'cfg-agent-05-software-maintenance',
      agentId: 'agent-05-software-maintenance',
      responsibilities: [
        'Inspect server health & database connectivity diagnostics',
        'Aggregate client/API error signatures',
        'Alert admins on degraded subsystems',
      ],
      capabilities: ['Health telemetry inspection', 'Error pattern triage', 'Security posture check'],
      configuration: { targetModule: 'Platform Infrastructure', scheduleMode: 'Manual Until Built' },
      modelSettings: { providerPlaceholder: 'Not Connected', modelPlaceholder: 'Pending Phase 2 Integration' },
      executionSettings: { maxTasksPerRun: 10, timeoutSeconds: 90, requireAdminApproval: true },
      notificationSettings: { onError: true, onCompletion: false, onApprovalNeeded: true },
      updatedAt: now,
    },
    {
      id: 'cfg-agent-06-notutorr-professor',
      agentId: 'agent-06-notutorr-professor',
      responsibilities: [
        'Author comprehensive UPSC CSE notes across GS I–IV, Prelims, Essay & Optional subjects',
        'Integrate NCERT foundations, Constitutional/Legal citations, 25-year PYQ trends & Mains value addition',
        'Design exam-hall drawable diagrams, comparison tables, Prelims trap alerts & 1-minute revision boxes',
        'Submit authored notes for admin review & publish approved notes to Learning Space',
      ],
      capabilities: [
        'UPSC Syllabus & Micro-Topic Deconstructor',
        'NCERT-to-Standard-Book Concept Architect',
        'Editorial Long-Form UPSC Notes Architect',
        'Constitutional, Legal & Committee Citation Engine',
        'Prelims Trap Shield & UPSC MCQ Setter',
        'Mains 360° Value Addition & Answer Frameworks',
        'Exam-Hall Diagrams & Comparison Tables',
        '25-Year PYQ Trend Decoder',
        "Topper's 1-Minute Revision Distiller",
      ],
      configuration: {
        targetModule: 'Learning Space & Study Materials',
        scheduleMode: 'On-Demand Professor Desk',
        experienceYears: 25,
        instituteLineage: 'Vision IAS, Vajiram & Ravi, Drishti IAS Standard',
      },
      modelSettings: {
        providerPlaceholder: 'Google Gemini (Server-Side)',
        modelPlaceholder: 'gemini-2.5-flash',
        apiConnectionStatus: 'Server-Managed via GEMINI_API_KEY',
      },
      executionSettings: { maxTasksPerRun: 5, timeoutSeconds: 180, requireAdminApproval: true },
      notificationSettings: { onError: true, onCompletion: true, onApprovalNeeded: true },
      updatedAt: now,
    },
  ];

  const permissions: AgentPermission[] = [
    { id: 'perm-01-ca-read', agentId: 'agent-01-current-affairs', resource: 'current_affairs', permissionType: 'Read', approvalRequired: false, updatedBy: 'system', updatedAt: now },
    { id: 'perm-01-ca-create', agentId: 'agent-01-current-affairs', resource: 'current_affairs', permissionType: 'Create', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-01-billing-rest', agentId: 'agent-01-current-affairs', resource: 'payments_billing', permissionType: 'Restricted', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-02-ts-read', agentId: 'agent-02-test-series', resource: 'test_series', permissionType: 'Read', approvalRequired: false, updatedBy: 'system', updatedAt: now },
    { id: 'perm-02-ts-create', agentId: 'agent-02-test-series', resource: 'test_series', permissionType: 'Create', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-02-billing-rest', agentId: 'agent-02-test-series', resource: 'payments_billing', permissionType: 'Restricted', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-03-cn-read', agentId: 'agent-03-content-notes', resource: 'study_materials', permissionType: 'Read', approvalRequired: false, updatedBy: 'system', updatedAt: now },
    { id: 'perm-03-cn-update', agentId: 'agent-03-content-notes', resource: 'study_materials', permissionType: 'Update', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-03-billing-rest', agentId: 'agent-03-content-notes', resource: 'payments_billing', permissionType: 'Restricted', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-04-ae-read', agentId: 'agent-04-answer-evaluation', resource: 'mains_evaluation', permissionType: 'Read', approvalRequired: false, updatedBy: 'system', updatedAt: now },
    { id: 'perm-04-ae-write', agentId: 'agent-04-answer-evaluation', resource: 'mains_evaluation', permissionType: 'Write', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-04-billing-rest', agentId: 'agent-04-answer-evaluation', resource: 'payments_billing', permissionType: 'Restricted', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-05-sm-read', agentId: 'agent-05-software-maintenance', resource: 'system_health', permissionType: 'Read', approvalRequired: false, updatedBy: 'system', updatedAt: now },
    { id: 'perm-05-sm-admin-rest', agentId: 'agent-05-software-maintenance', resource: 'user_accounts', permissionType: 'Restricted', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-05-billing-rest', agentId: 'agent-05-software-maintenance', resource: 'payments_billing', permissionType: 'Restricted', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-06-prof-read', agentId: 'agent-06-notutorr-professor', resource: 'study_materials', permissionType: 'Read', approvalRequired: false, updatedBy: 'system', updatedAt: now },
    { id: 'perm-06-prof-create', agentId: 'agent-06-notutorr-professor', resource: 'study_materials', permissionType: 'Create', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-06-prof-update', agentId: 'agent-06-notutorr-professor', resource: 'study_materials', permissionType: 'Update', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-06-prof-billing-rest', agentId: 'agent-06-notutorr-professor', resource: 'payments_billing', permissionType: 'Restricted', approvalRequired: true, updatedBy: 'system', updatedAt: now },
    { id: 'perm-06-prof-users-rest', agentId: 'agent-06-notutorr-professor', resource: 'user_accounts', permissionType: 'Restricted', approvalRequired: true, updatedBy: 'system', updatedAt: now },
  ];

  return {
    agents,
    configurations,
    permissions,
    tasks: [],
    logs: [],
    approvals: [],
    globalSettings: buildDefaultGlobalSettings(),
  };
}

interface AgentsLocalState {
  agents: NotutorrAgent[];
  configurations: AgentConfiguration[];
  permissions: AgentPermission[];
  tasks: AgentTaskRecord[];
  logs: AgentLogRecord[];
  approvals: AgentApprovalRecord[];
  globalSettings: AgentGlobalSettings;
}

function readLocalAgentsState(): AgentsLocalState {
  try {
    if (fs.existsSync(AGENTS_LOCAL_FILE)) {
      const raw = JSON.parse(fs.readFileSync(AGENTS_LOCAL_FILE, 'utf-8'));
      return {
        agents: Array.isArray(raw?.agents) ? raw.agents : [],
        configurations: Array.isArray(raw?.configurations) ? raw.configurations : [],
        permissions: Array.isArray(raw?.permissions) ? raw.permissions : [],
        tasks: Array.isArray(raw?.tasks) ? raw.tasks : [],
        logs: Array.isArray(raw?.logs) ? raw.logs : [],
        approvals: Array.isArray(raw?.approvals) ? raw.approvals : [],
        globalSettings: raw?.globalSettings || buildDefaultGlobalSettings(),
      };
    }
  } catch {
    // recreate seed if file corrupt
  }
  const seed = buildInitialSeedState();
  writeLocalAgentsState(seed);
  return seed;
}

function writeLocalAgentsState(state: AgentsLocalState): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${AGENTS_LOCAL_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmp, AGENTS_LOCAL_FILE);
}

function mapPgAgent(r: any): NotutorrAgent {
  return {
    id: r.id,
    name: r.name,
    description: r.description || '',
    purpose: r.purpose || '',
    category: r.category || 'Academic',
    icon: (VALID_ICONS.includes(r.icon) ? r.icon : 'bot') as AgentIconKey,
    developmentStatus: (VALID_DEV_STATUSES.includes(r.development_status) ? r.development_status : 'Not Built') as AgentDevelopmentStatus,
    operationalStatus: (VALID_OP_STATUSES.includes(r.operational_status) ? r.operational_status : 'Inactive') as AgentOperationalStatus,
    isSystem: Boolean(r.is_system),
    lastActivityAt: r.last_activity_at ? new Date(r.last_activity_at).toISOString() : null,
    tasksExecutedCount: Number(r.tasks_executed_count || 0),
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

function mapPgConfig(r: any): AgentConfiguration {
  return {
    id: r.id,
    agentId: r.agent_id,
    responsibilities: Array.isArray(r.responsibilities_json) ? r.responsibilities_json : [],
    capabilities: Array.isArray(r.capabilities_json) ? r.capabilities_json : [],
    configuration: sanitizeNoSecrets(r.configuration || {}),
    modelSettings: sanitizeNoSecrets(r.model_settings || {}),
    executionSettings: r.execution_settings || {},
    notificationSettings: r.notification_settings || {},
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

function mapPgPermission(r: any): AgentPermission {
  return {
    id: r.id,
    agentId: r.agent_id,
    resource: r.resource,
    permissionType: r.permission_type,
    approvalRequired: Boolean(r.approval_required),
    updatedBy: r.updated_by || 'admin',
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

function mapPgTask(r: any): AgentTaskRecord {
  return {
    id: r.id,
    agentId: r.agent_id || null,
    agentName: r.agent_name || '',
    taskName: r.task_name,
    taskStatus: r.task_status,
    startedAt: r.started_at ? new Date(r.started_at).toISOString() : null,
    completedAt: r.completed_at ? new Date(r.completed_at).toISOString() : null,
    executionDuration: r.execution_duration || '',
    errorDetails: r.error_details || '',
    createdAt: new Date(r.created_at).toISOString(),
  };
}

function mapPgLog(r: any): AgentLogRecord {
  return {
    id: r.id,
    agentId: r.agent_id || null,
    agentName: r.agent_name || '',
    taskId: r.task_id || null,
    eventType: r.event_type,
    description: r.description,
    metadata: sanitizeNoSecrets(r.metadata_json || {}),
    createdAt: new Date(r.created_at).toISOString(),
  };
}

function mapPgApproval(r: any): AgentApprovalRecord {
  return {
    id: r.id,
    agentId: r.agent_id || null,
    agentName: r.agent_name || '',
    action: r.action,
    resource: r.resource || '',
    approvalStatus: r.approval_status,
    approvedBy: r.approved_by || '',
    notes: r.notes || '',
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

function mapPgGlobalSettings(r: any): AgentGlobalSettings {
  const def = buildDefaultGlobalSettings();
  if (!r) return def;
  return {
    id: r.id || 'global',
    emergencyStopActive: Boolean(r.emergency_stop_active),
    emergencyStoppedAt: r.emergency_stopped_at ? new Date(r.emergency_stopped_at).toISOString() : null,
    emergencyStoppedBy: r.emergency_stopped_by || '',
    defaultPreferences: { ...def.defaultPreferences, ...(r.default_preferences || {}) },
    modelConfig: { ...def.modelConfig, ...sanitizeNoSecrets(r.model_config || {}) },
    executionPreferences: { ...def.executionPreferences, ...(r.execution_preferences || {}) },
    notificationSettings: { ...def.notificationSettings, ...(r.notification_settings || {}) },
    securitySettings: { ...def.securitySettings, ...(r.security_settings || {}) },
    updatedAt: new Date(r.updated_at || Date.now()).toISOString(),
  };
}

export async function recordAgentAuditLog(entry: {
  agentId?: string | null;
  agentName: string;
  taskId?: string | null;
  eventType: string;
  description: string;
  metadata?: Record<string, any>;
}): Promise<AgentLogRecord> {
  const id = `alog-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const now = new Date().toISOString();
  const safeMeta = sanitizeNoSecrets(entry.metadata || {});

  if (isPostgresEnabled()) {
    const res = await getPool().query(
      `INSERT INTO agent_logs (id, agent_id, agent_name, task_id, event_type, description, metadata_json)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [id, entry.agentId ?? null, entry.agentName, entry.taskId ?? null, entry.eventType, entry.description, JSON.stringify(safeMeta)],
    );
    return mapPgLog(res.rows[0]);
  }

  const local = readLocalAgentsState();
  const logRec: AgentLogRecord = {
    id,
    agentId: entry.agentId ?? null,
    agentName: entry.agentName,
    taskId: entry.taskId ?? null,
    eventType: entry.eventType,
    description: entry.description,
    metadata: safeMeta,
    createdAt: now,
  };
  local.logs.unshift(logRec);
  writeLocalAgentsState(local);
  return logRec;
}

let professorSeedEnsured = false;

async function ensureProfessorSystemAgent(): Promise<void> {
  if (professorSeedEnsured) return;
  const seed = buildInitialSeedState();
  const profAgent = seed.agents.find((a) => a.id === 'agent-06-notutorr-professor')!;
  const profCfg = seed.configurations.find((c) => c.agentId === 'agent-06-notutorr-professor')!;
  const profPerms = seed.permissions.filter((p) => p.agentId === 'agent-06-notutorr-professor');

  if (isPostgresEnabled()) {
    try {
      const pool = getPool();
      const exists = await pool.query(`SELECT id FROM agents WHERE id = $1`, [profAgent.id]);
      if (exists.rows.length === 0) {
        await pool.query(
          `INSERT INTO agents (id, name, description, purpose, category, icon, development_status, operational_status, is_system)
           VALUES ($1,$2,$3,$4,$5,$6,$7,'Inactive',TRUE) ON CONFLICT (id) DO NOTHING`,
          [profAgent.id, profAgent.name, profAgent.description, profAgent.purpose, profAgent.category, profAgent.icon, profAgent.developmentStatus],
        );
        await pool.query(
          `INSERT INTO agent_configurations (id, agent_id, responsibilities_json, capabilities_json, configuration, model_settings, execution_settings, notification_settings)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (agent_id) DO NOTHING`,
          [
            profCfg.id,
            profCfg.agentId,
            JSON.stringify(profCfg.responsibilities),
            JSON.stringify(profCfg.capabilities),
            JSON.stringify(profCfg.configuration),
            JSON.stringify(profCfg.modelSettings),
            JSON.stringify(profCfg.executionSettings),
            JSON.stringify(profCfg.notificationSettings),
          ],
        );
        for (const p of profPerms) {
          await pool.query(
            `INSERT INTO agent_permissions (id, agent_id, resource, permission_type, approval_required, updated_by)
             VALUES ($1,$2,$3,$4,$5,'system') ON CONFLICT (agent_id, resource, permission_type) DO NOTHING`,
            [p.id, p.agentId, p.resource, p.permissionType, p.approvalRequired],
          );
        }
      }
      professorSeedEnsured = true;
    } catch {
      // Do not crash overview if schema is still migrating
    }
  } else {
    const local = readLocalAgentsState();
    if (!local.agents.some((a) => a.id === profAgent.id)) {
      local.agents.push(profAgent);
      if (!local.configurations.some((c) => c.agentId === profAgent.id)) {
        local.configurations.push(profCfg);
      }
      for (const p of profPerms) {
        if (!local.permissions.some((ep) => ep.agentId === p.agentId && ep.resource === p.resource && ep.permissionType === p.permissionType)) {
          local.permissions.push(p);
        }
      }
      writeLocalAgentsState(local);
    }
    professorSeedEnsured = true;
  }
}

export async function loadAgentsOverview(): Promise<AgentsOverviewPayload> {
  await ensureProfessorSystemAgent();
  let agents: NotutorrAgent[];
  let configurations: AgentConfiguration[];
  let permissions: AgentPermission[];
  let tasks: AgentTaskRecord[];
  let logs: AgentLogRecord[];
  let approvals: AgentApprovalRecord[];
  let globalSettings: AgentGlobalSettings;

  if (isPostgresEnabled()) {
    const pool = getPool();
    const [aRes, cRes, pRes, tRes, lRes, apRes, gRes] = await Promise.all([
      pool.query('SELECT * FROM agents ORDER BY is_system DESC, created_at ASC'),
      pool.query('SELECT * FROM agent_configurations'),
      pool.query('SELECT * FROM agent_permissions ORDER BY resource ASC, permission_type ASC'),
      pool.query('SELECT * FROM agent_tasks ORDER BY created_at DESC LIMIT 200'),
      pool.query('SELECT * FROM agent_logs ORDER BY created_at DESC LIMIT 300'),
      pool.query('SELECT * FROM agent_approvals ORDER BY created_at DESC LIMIT 150'),
      pool.query("SELECT * FROM agent_global_settings WHERE id = 'global'"),
    ]);

    agents = aRes.rows.map(mapPgAgent);
    configurations = cRes.rows.map(mapPgConfig);
    permissions = pRes.rows.map(mapPgPermission);
    tasks = tRes.rows.map(mapPgTask);
    logs = lRes.rows.map(mapPgLog);
    approvals = apRes.rows.map(mapPgApproval);
    globalSettings = mapPgGlobalSettings(gRes.rows[0]);
  } else {
    const local = readLocalAgentsState();
    agents = [...local.agents];
    configurations = local.configurations.map((c) => sanitizeNoSecrets(c));
    permissions = [...local.permissions];
    tasks = [...local.tasks].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    logs = [...local.logs].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    approvals = [...local.approvals].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    globalSettings = {
      ...buildDefaultGlobalSettings(),
      ...local.globalSettings,
      modelConfig: sanitizeNoSecrets(local.globalSettings?.modelConfig || buildDefaultGlobalSettings().modelConfig),
    };
  }

  const pendingApprovals = approvals.filter((a) => a.approvalStatus === 'Pending').length;
  const errorAgents = agents.filter((a) => a.operationalStatus === 'Error').length;

  return {
    stats: {
      totalAgents: agents.length,
      activeAgents: agents.filter((a) => a.operationalStatus === 'Active').length,
      totalTasksExecuted: tasks.length,
      agentsRequiringAttention: errorAgents + pendingApprovals,
      emergencyStopActive: globalSettings.emergencyStopActive,
    },
    agents,
    configurations,
    permissions,
    tasks,
    logs,
    approvals,
    globalSettings,
    resourcesCatalog: AGENT_RESOURCES_CATALOG,
  };
}

export async function createAgentRecord(payload: {
  name: string;
  description?: string;
  purpose?: string;
  category?: string;
  icon?: AgentIconKey;
  developmentStatus?: AgentDevelopmentStatus;
  responsibilities?: string[];
  capabilities?: string[];
  initialPermissions?: Array<{ resource: string; permissionType: AgentPermissionType; approvalRequired?: boolean }>;
  actor?: string;
}): Promise<NotutorrAgent> {
  const name = String(payload.name || '').trim();
  if (!name) throw Object.assign(new Error('Agent name is required'), { statusCode: 400 });

  const devStatus = VALID_DEV_STATUSES.includes(payload.developmentStatus as AgentDevelopmentStatus)
    ? (payload.developmentStatus as AgentDevelopmentStatus)
    : 'Not Built';
  const icon = VALID_ICONS.includes(payload.icon as AgentIconKey) ? (payload.icon as AgentIconKey) : 'bot';
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'custom';
  const id = `agent-${slug}-${crypto.randomBytes(2).toString('hex')}`;
  const cfgId = `cfg-${id}`;
  const now = new Date().toISOString();
  const actor = payload.actor || 'admin';

  // Operational status always initializes to Inactive; existing config never auto-activates an agent
  const agent: NotutorrAgent = {
    id,
    name,
    description: String(payload.description || '').trim(),
    purpose: String(payload.purpose || '').trim(),
    category: String(payload.category || 'Custom Workforce').trim(),
    icon,
    developmentStatus: devStatus,
    operationalStatus: 'Inactive',
    isSystem: false,
    lastActivityAt: null,
    tasksExecutedCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  const responsibilities = Array.isArray(payload.responsibilities)
    ? payload.responsibilities.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const capabilities = Array.isArray(payload.capabilities)
    ? payload.capabilities.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const permRows: AgentPermission[] = [];
  if (Array.isArray(payload.initialPermissions)) {
    for (const p of payload.initialPermissions) {
      if (!p?.resource || !VALID_PERMISSION_TYPES.includes(p.permissionType)) continue;
      permRows.push({
        id: `perm-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        agentId: id,
        resource: String(p.resource),
        permissionType: p.permissionType,
        approvalRequired: p.approvalRequired !== false,
        updatedBy: actor,
        updatedAt: now,
      });
    }
  }
  // Enforce baseline restriction on billing unless explicitly configured later
  if (!permRows.some((p) => p.resource === 'payments_billing')) {
    permRows.push({
      id: `perm-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      agentId: id,
      resource: 'payments_billing',
      permissionType: 'Restricted',
      approvalRequired: true,
      updatedBy: 'system',
      updatedAt: now,
    });
  }

  if (isPostgresEnabled()) {
    const pool = getPool();
    await pool.query('BEGIN');
    try {
      await pool.query(
        `INSERT INTO agents (id, name, description, purpose, category, icon, development_status, operational_status, is_system)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'Inactive',FALSE)`,
        [id, agent.name, agent.description, agent.purpose, agent.category, agent.icon, agent.developmentStatus],
      );
      await pool.query(
        `INSERT INTO agent_configurations (id, agent_id, responsibilities_json, capabilities_json, configuration, model_settings, execution_settings, notification_settings)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          cfgId,
          id,
          JSON.stringify(responsibilities),
          JSON.stringify(capabilities),
          JSON.stringify({ scheduleMode: 'Manual Until Built' }),
          JSON.stringify({ providerPlaceholder: 'Not Connected', modelPlaceholder: 'Pending Integration' }),
          JSON.stringify({ maxTasksPerRun: 5, timeoutSeconds: 120, requireAdminApproval: true }),
          JSON.stringify({ onError: true, onCompletion: true, onApprovalNeeded: true }),
        ],
      );
      for (const p of permRows) {
        await pool.query(
          `INSERT INTO agent_permissions (id, agent_id, resource, permission_type, approval_required, updated_by)
           VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (agent_id, resource, permission_type) DO NOTHING`,
          [p.id, id, p.resource, p.permissionType, p.approvalRequired, actor],
        );
      }
      await pool.query('COMMIT');
    } catch (err) {
      await pool.query('ROLLBACK');
      throw err;
    }
  } else {
    const local = readLocalAgentsState();
    local.agents.push(agent);
    local.configurations.push({
      id: cfgId,
      agentId: id,
      responsibilities,
      capabilities,
      configuration: { scheduleMode: 'Manual Until Built' },
      modelSettings: { providerPlaceholder: 'Not Connected', modelPlaceholder: 'Pending Integration' },
      executionSettings: { maxTasksPerRun: 5, timeoutSeconds: 120, requireAdminApproval: true },
      notificationSettings: { onError: true, onCompletion: true, onApprovalNeeded: true },
      updatedAt: now,
    });
    local.permissions.push(...permRows);
    writeLocalAgentsState(local);
  }

  await recordAgentAuditLog({
    agentId: id,
    agentName: agent.name,
    eventType: 'agent_created',
    description: `Registered new AI agent "${agent.name}" (${agent.developmentStatus}, Inactive).`,
    metadata: { category: agent.category, actor },
  });

  return agent;
}

export async function updateAgentAndConfig(
  agentId: string,
  payload: {
    name?: string;
    description?: string;
    purpose?: string;
    category?: string;
    icon?: AgentIconKey;
    developmentStatus?: AgentDevelopmentStatus;
    operationalStatus?: AgentOperationalStatus;
    confirmActivation?: boolean;
    responsibilities?: string[];
    capabilities?: string[];
    configuration?: Record<string, any>;
    modelSettings?: Record<string, any>;
    executionSettings?: Record<string, any>;
    notificationSettings?: Record<string, any>;
    actor?: string;
  },
): Promise<{ agent: NotutorrAgent; configuration: AgentConfiguration | null }> {
  const actor = payload.actor || 'admin';
  const overview = await loadAgentsOverview();
  const existing = overview.agents.find((a) => a.id === agentId);
  if (!existing) throw Object.assign(new Error('Agent not found'), { statusCode: 404 });

  const nextDevStatus = VALID_DEV_STATUSES.includes(payload.developmentStatus as AgentDevelopmentStatus)
    ? (payload.developmentStatus as AgentDevelopmentStatus)
    : existing.developmentStatus;

  let nextOpStatus = VALID_OP_STATUSES.includes(payload.operationalStatus as AgentOperationalStatus)
    ? (payload.operationalStatus as AgentOperationalStatus)
    : existing.operationalStatus;

  // Enforce backend activation safeguards
  if (nextOpStatus === 'Active' && existing.operationalStatus !== 'Active') {
    if (overview.globalSettings.emergencyStopActive) {
      throw Object.assign(
        new Error('Cannot activate agent while Emergency Stop All Agents is engaged. Resume system controls first.'),
        { statusCode: 423 },
      );
    }
    if (nextDevStatus !== 'Ready for Testing') {
      throw Object.assign(
        new Error(`Agent cannot become Active while development status is "${nextDevStatus}". Set development status to "Ready for Testing" first.`),
        { statusCode: 400 },
      );
    }
    if (overview.globalSettings.securitySettings.requireConfirmationForActivation && !payload.confirmActivation) {
      throw Object.assign(
        new Error('Explicit admin activation confirmation is required before enabling an agent.'),
        { statusCode: 400 },
      );
    }
  }

  // If downgraded back to Not Built, force Inactive
  if (nextDevStatus === 'Not Built' && nextOpStatus === 'Active') {
    nextOpStatus = 'Inactive';
  }

  const nextName = payload.name !== undefined ? String(payload.name).trim() || existing.name : existing.name;
  const nextDesc = payload.description !== undefined ? String(payload.description).trim() : existing.description;
  const nextPurpose = payload.purpose !== undefined ? String(payload.purpose).trim() : existing.purpose;
  const nextCategory = payload.category !== undefined ? String(payload.category).trim() || existing.category : existing.category;
  const nextIcon = VALID_ICONS.includes(payload.icon as AgentIconKey) ? (payload.icon as AgentIconKey) : existing.icon;
  const now = new Date().toISOString();

  const existingCfg = overview.configurations.find((c) => c.agentId === agentId);
  const nextResponsibilities =
    payload.responsibilities !== undefined
      ? payload.responsibilities.map((s) => String(s).trim()).filter(Boolean)
      : existingCfg?.responsibilities || [];
  const nextCapabilities =
    payload.capabilities !== undefined
      ? payload.capabilities.map((s) => String(s).trim()).filter(Boolean)
      : existingCfg?.capabilities || [];
  const nextConfigObj = sanitizeNoSecrets(payload.configuration ?? existingCfg?.configuration ?? {});
  const nextModelSettings = sanitizeNoSecrets(payload.modelSettings ?? existingCfg?.modelSettings ?? {});
  const nextExecSettings = payload.executionSettings ?? existingCfg?.executionSettings ?? {};
  const nextNotifSettings = payload.notificationSettings ?? existingCfg?.notificationSettings ?? {};

  let updatedAgent: NotutorrAgent;
  let updatedCfg: AgentConfiguration | null = null;

  if (isPostgresEnabled()) {
    const pool = getPool();
    const aRes = await pool.query(
      `UPDATE agents
       SET name=$1, description=$2, purpose=$3, category=$4, icon=$5,
           development_status=$6, operational_status=$7, updated_at=NOW()
       WHERE id=$8 RETURNING *`,
      [nextName, nextDesc, nextPurpose, nextCategory, nextIcon, nextDevStatus, nextOpStatus, agentId],
    );
    updatedAgent = mapPgAgent(aRes.rows[0]);

    const cRes = await pool.query(
      `INSERT INTO agent_configurations (id, agent_id, responsibilities_json, capabilities_json, configuration, model_settings, execution_settings, notification_settings, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
       ON CONFLICT (agent_id) DO UPDATE SET
         responsibilities_json = EXCLUDED.responsibilities_json,
         capabilities_json = EXCLUDED.capabilities_json,
         configuration = EXCLUDED.configuration,
         model_settings = EXCLUDED.model_settings,
         execution_settings = EXCLUDED.execution_settings,
         notification_settings = EXCLUDED.notification_settings,
         updated_at = NOW()
       RETURNING *`,
      [
        existingCfg?.id || `cfg-${agentId}`,
        agentId,
        JSON.stringify(nextResponsibilities),
        JSON.stringify(nextCapabilities),
        JSON.stringify(nextConfigObj),
        JSON.stringify(nextModelSettings),
        JSON.stringify(nextExecSettings),
        JSON.stringify(nextNotifSettings),
      ],
    );
    updatedCfg = mapPgConfig(cRes.rows[0]);

    if (nextOpStatus !== existing.operationalStatus) {
      await pool.query(
        `INSERT INTO agent_approvals (id, agent_id, agent_name, action, resource, approval_status, approved_by, notes)
         VALUES ($1,$2,$3,$4,$5,'Approved',$6,$7)`,
        [
          `appr-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          agentId,
          updatedAgent.name,
          `Operational status changed: ${existing.operationalStatus} → ${nextOpStatus}`,
          'admin_settings',
          actor,
          `Development status: ${nextDevStatus}`,
        ],
      );
    }
  } else {
    const local = readLocalAgentsState();
    const idx = local.agents.findIndex((a) => a.id === agentId);
    local.agents[idx] = {
      ...local.agents[idx],
      name: nextName,
      description: nextDesc,
      purpose: nextPurpose,
      category: nextCategory,
      icon: nextIcon,
      developmentStatus: nextDevStatus,
      operationalStatus: nextOpStatus,
      updatedAt: now,
    };
    updatedAgent = local.agents[idx];

    const cfgIdx = local.configurations.findIndex((c) => c.agentId === agentId);
    updatedCfg = {
      id: existingCfg?.id || `cfg-${agentId}`,
      agentId,
      responsibilities: nextResponsibilities,
      capabilities: nextCapabilities,
      configuration: nextConfigObj,
      modelSettings: nextModelSettings,
      executionSettings: nextExecSettings,
      notificationSettings: nextNotifSettings,
      updatedAt: now,
    };
    if (cfgIdx >= 0) local.configurations[cfgIdx] = updatedCfg;
    else local.configurations.push(updatedCfg);

    if (nextOpStatus !== existing.operationalStatus) {
      local.approvals.unshift({
        id: `appr-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        agentId,
        agentName: updatedAgent.name,
        action: `Operational status changed: ${existing.operationalStatus} → ${nextOpStatus}`,
        resource: 'admin_settings',
        approvalStatus: 'Approved',
        approvedBy: actor,
        notes: `Development status: ${nextDevStatus}`,
        createdAt: now,
        updatedAt: now,
      });
    }
    writeLocalAgentsState(local);
  }

  await recordAgentAuditLog({
    agentId,
    agentName: updatedAgent.name,
    eventType:
      nextOpStatus !== existing.operationalStatus
        ? 'operational_status_changed'
        : nextDevStatus !== existing.developmentStatus
          ? 'development_status_changed'
          : 'configuration_updated',
    description:
      nextOpStatus !== existing.operationalStatus
        ? `Operational status updated from ${existing.operationalStatus} to ${nextOpStatus} by ${actor}.`
        : `Updated profile/configuration for "${updatedAgent.name}".`,
    metadata: { actor, developmentStatus: nextDevStatus, operationalStatus: nextOpStatus },
  });

  return { agent: updatedAgent, configuration: updatedCfg };
}

export async function deleteAgentPreservingHistory(agentId: string, actor = 'admin'): Promise<void> {
  const overview = await loadAgentsOverview();
  const target = overview.agents.find((a) => a.id === agentId);
  if (!target) throw Object.assign(new Error('Agent not found'), { statusCode: 404 });

  // Write audit log BEFORE deleting so historical audit record captures deleted agent reference
  await recordAgentAuditLog({
    agentId: null,
    agentName: target.name,
    eventType: 'agent_deleted',
    description: `Agent "${target.name}" (${target.id}) deleted by ${actor}. Historical tasks and audit logs preserved.`,
    metadata: { deletedAgentId: target.id, actor },
  });

  if (isPostgresEnabled()) {
    await getPool().query('DELETE FROM agents WHERE id = $1', [agentId]);
    return;
  }

  const local = readLocalAgentsState();
  local.agents = local.agents.filter((a) => a.id !== agentId);
  local.configurations = local.configurations.filter((c) => c.agentId !== agentId);
  local.permissions = local.permissions.filter((p) => p.agentId !== agentId);
  // Null out agentId on historical tasks, logs, approvals while preserving rows & agentName!
  local.tasks = local.tasks.map((t) => (t.agentId === agentId ? { ...t, agentId: null } : t));
  local.logs = local.logs.map((l) => (l.agentId === agentId ? { ...l, agentId: null } : l));
  local.approvals = local.approvals.map((ap) => (ap.agentId === agentId ? { ...ap, agentId: null } : ap));
  writeLocalAgentsState(local);
}

export async function upsertAgentPermissionsForAgent(
  agentId: string,
  entries: Array<{ resource: string; permissionType: AgentPermissionType; approvalRequired: boolean }>,
  actor = 'admin',
): Promise<AgentPermission[]> {
  const overview = await loadAgentsOverview();
  const agent = overview.agents.find((a) => a.id === agentId);
  if (!agent) throw Object.assign(new Error('Agent not found'), { statusCode: 404 });

  const cleanEntries = entries
    .filter((e) => e?.resource && VALID_PERMISSION_TYPES.includes(e.permissionType))
    .map((e) => ({
      id: `perm-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      agentId,
      resource: String(e.resource),
      permissionType: e.permissionType,
      approvalRequired: Boolean(e.approvalRequired),
      updatedBy: actor,
      updatedAt: new Date().toISOString(),
    }));

  if (isPostgresEnabled()) {
    const pool = getPool();
    await pool.query('BEGIN');
    try {
      await pool.query('DELETE FROM agent_permissions WHERE agent_id = $1', [agentId]);
      for (const p of cleanEntries) {
        await pool.query(
          `INSERT INTO agent_permissions (id, agent_id, resource, permission_type, approval_required, updated_by, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,NOW())
           ON CONFLICT (agent_id, resource, permission_type) DO UPDATE SET
             approval_required = EXCLUDED.approval_required,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()`,
          [p.id, agentId, p.resource, p.permissionType, p.approvalRequired, actor],
        );
      }
      await pool.query('COMMIT');
    } catch (err) {
      await pool.query('ROLLBACK');
      throw err;
    }
  } else {
    const local = readLocalAgentsState();
    local.permissions = local.permissions.filter((p) => p.agentId !== agentId);
    local.permissions.push(...cleanEntries);
    writeLocalAgentsState(local);
  }

  await recordAgentAuditLog({
    agentId,
    agentName: agent.name,
    eventType: 'permissions_updated',
    description: `Updated ${cleanEntries.length} permission rule(s) for "${agent.name}" by ${actor}.`,
    metadata: {
      actor,
      resources: Array.from(new Set(cleanEntries.map((e) => e.resource))),
    },
  });

  return cleanEntries;
}

/**
 * Backend authorization validator for future execution engines and admin policy verification.
 */
export async function checkAgentPermission(
  agentId: string,
  resource: string,
  action: Exclude<AgentPermissionType, 'Restricted'>,
): Promise<{ allowed: boolean; approvalRequired: boolean; reason: string }> {
  const overview = await loadAgentsOverview();
  const agent = overview.agents.find((a) => a.id === agentId);
  if (!agent) return { allowed: false, approvalRequired: true, reason: 'Agent record does not exist' };
  if (overview.globalSettings.emergencyStopActive) {
    return { allowed: false, approvalRequired: true, reason: 'Blocked by Emergency Stop All Agents' };
  }
  if (agent.operationalStatus !== 'Active') {
    return {
      allowed: false,
      approvalRequired: true,
      reason: `Agent operational status is "${agent.operationalStatus}" (must be Active)`,
    };
  }

  const perms = overview.permissions.filter((p) => p.agentId === agentId && p.resource === resource);
  if (perms.some((p) => p.permissionType === 'Restricted')) {
    return { allowed: false, approvalRequired: true, reason: `Access to "${resource}" is explicitly Restricted` };
  }
  const match = perms.find((p) => p.permissionType === action);
  if (!match) {
    return { allowed: false, approvalRequired: true, reason: `Missing "${action}" permission on "${resource}"` };
  }
  return {
    allowed: true,
    approvalRequired: match.approvalRequired,
    reason: match.approvalRequired ? 'Allowed with mandatory admin approval' : 'Allowed automatically',
  };
}

export async function triggerEmergencyStop(actor = 'admin'): Promise<AgentGlobalSettings> {
  const now = new Date().toISOString();
  if (isPostgresEnabled()) {
    const pool = getPool();
    await pool.query('BEGIN');
    try {
      await pool.query(
        `UPDATE agent_global_settings
         SET emergency_stop_active = TRUE, emergency_stopped_at = NOW(), emergency_stopped_by = $1, updated_at = NOW()
         WHERE id = 'global'`,
        [actor],
      );
      await pool.query(`UPDATE agents SET operational_status = 'Inactive', updated_at = NOW() WHERE operational_status = 'Active'`);
      await pool.query(
        `UPDATE agent_tasks SET task_status = 'Cancelled', completed_at = NOW(), error_details = 'Halted by Emergency Stop All Agents'
         WHERE task_status IN ('Pending', 'Running')`,
      );
      await pool.query('COMMIT');
    } catch (err) {
      await pool.query('ROLLBACK');
      throw err;
    }
  } else {
    const local = readLocalAgentsState();
    local.globalSettings = {
      ...local.globalSettings,
      emergencyStopActive: true,
      emergencyStoppedAt: now,
      emergencyStoppedBy: actor,
      updatedAt: now,
    };
    local.agents = local.agents.map((a) =>
      a.operationalStatus === 'Active' ? { ...a, operationalStatus: 'Inactive', updatedAt: now } : a,
    );
    local.tasks = local.tasks.map((t) =>
      t.taskStatus === 'Pending' || t.taskStatus === 'Running'
        ? { ...t, taskStatus: 'Cancelled', completedAt: now, errorDetails: 'Halted by Emergency Stop All Agents' }
        : t,
    );
    writeLocalAgentsState(local);
  }

  await recordAgentAuditLog({
    agentId: null,
    agentName: 'ALL AGENTS',
    eventType: 'emergency_stop_triggered',
    description: `EMERGENCY STOP ALL AGENTS activated by ${actor}. All active agents deactivated and queued tasks cancelled.`,
    metadata: { actor },
  });

  return (await loadAgentsOverview()).globalSettings;
}

export async function clearEmergencyStop(actor = 'admin'): Promise<AgentGlobalSettings> {
  const now = new Date().toISOString();
  if (isPostgresEnabled()) {
    await getPool().query(
      `UPDATE agent_global_settings SET emergency_stop_active = FALSE, updated_at = NOW() WHERE id = 'global'`,
    );
  } else {
    const local = readLocalAgentsState();
    local.globalSettings = {
      ...local.globalSettings,
      emergencyStopActive: false,
      updatedAt: now,
    };
    writeLocalAgentsState(local);
  }

  await recordAgentAuditLog({
    agentId: null,
    agentName: 'ALL AGENTS',
    eventType: 'emergency_stop_cleared',
    description: `Emergency Stop lock cleared by ${actor}. Agents remain Inactive until individually reviewed and activated.`,
    metadata: { actor },
  });

  return (await loadAgentsOverview()).globalSettings;
}

export async function updateGlobalAgentSettings(
  patch: Partial<AgentGlobalSettings>,
  actor = 'admin',
): Promise<AgentGlobalSettings> {
  const cur = (await loadAgentsOverview()).globalSettings;
  const next: AgentGlobalSettings = {
    ...cur,
    defaultPreferences: { ...cur.defaultPreferences, ...(patch.defaultPreferences || {}) },
    modelConfig: sanitizeNoSecrets({ ...cur.modelConfig, ...(patch.modelConfig || {}) }),
    executionPreferences: { ...cur.executionPreferences, ...(patch.executionPreferences || {}) },
    notificationSettings: { ...cur.notificationSettings, ...(patch.notificationSettings || {}) },
    securitySettings: { ...cur.securitySettings, ...(patch.securitySettings || {}) },
    updatedAt: new Date().toISOString(),
  };

  if (isPostgresEnabled()) {
    await getPool().query(
      `UPDATE agent_global_settings
       SET default_preferences = $1, model_config = $2, execution_preferences = $3,
           notification_settings = $4, security_settings = $5, updated_at = NOW()
       WHERE id = 'global'`,
      [
        JSON.stringify(next.defaultPreferences),
        JSON.stringify(next.modelConfig),
        JSON.stringify(next.executionPreferences),
        JSON.stringify(next.notificationSettings),
        JSON.stringify(next.securitySettings),
      ],
    );
  } else {
    const local = readLocalAgentsState();
    local.globalSettings = next;
    writeLocalAgentsState(local);
  }

  await recordAgentAuditLog({
    agentId: null,
    agentName: 'GLOBAL SETTINGS',
    eventType: 'global_settings_updated',
    description: `Global Notutorr Agents settings updated by ${actor}.`,
    metadata: { actor },
  });

  return next;
}

export async function updateApprovalDecision(
  approvalId: string,
  decision: Exclude<AgentApprovalStatus, 'Pending'>,
  actor = 'admin',
  notes = '',
): Promise<AgentApprovalRecord> {
  const now = new Date().toISOString();
  let updated: AgentApprovalRecord | null = null;

  if (isPostgresEnabled()) {
    const res = await getPool().query(
      `UPDATE agent_approvals SET approval_status = $1, approved_by = $2, notes = $3, updated_at = NOW() WHERE id = $4 RETURNING *`,
      [decision, actor, notes, approvalId],
    );
    if (res.rows.length > 0) updated = mapPgApproval(res.rows[0]);
  } else {
    const local = readLocalAgentsState();
    const idx = local.approvals.findIndex((a) => a.id === approvalId);
    if (idx >= 0) {
      local.approvals[idx] = {
        ...local.approvals[idx],
        approvalStatus: decision,
        approvedBy: actor,
        notes: notes || local.approvals[idx].notes,
        updatedAt: now,
      };
      updated = local.approvals[idx];
      writeLocalAgentsState(local);
    }
  }

  if (!updated) throw Object.assign(new Error('Approval request not found'), { statusCode: 404 });

  await recordAgentAuditLog({
    agentId: updated.agentId,
    agentName: updated.agentName,
    eventType: `approval_${decision.toLowerCase()}`,
    description: `Approval "${updated.action}" marked ${decision} by ${actor}.`,
    metadata: { approvalId, actor },
  });

  return updated;
}

export async function createAgentTaskRecord(entry: {
  agentId: string;
  agentName: string;
  taskName: string;
  taskStatus: 'Pending' | 'Running';
}): Promise<AgentTaskRecord> {
  const id = `task-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  if (isPostgresEnabled()) {
    const res = await getPool().query(
      `INSERT INTO agent_tasks (id, agent_id, agent_name, task_name, task_status, started_at)
       VALUES ($1,$2,$3,$4,$5,NOW()) RETURNING *`,
      [id, entry.agentId, entry.agentName, entry.taskName, entry.taskStatus],
    );
    return mapPgTask(res.rows[0]);
  }
  const local = readLocalAgentsState();
  const task: AgentTaskRecord = {
    id,
    agentId: entry.agentId,
    agentName: entry.agentName,
    taskName: entry.taskName,
    taskStatus: entry.taskStatus,
    startedAt: now,
    completedAt: null,
    executionDuration: '',
    errorDetails: '',
    createdAt: now,
  };
  local.tasks.unshift(task);
  writeLocalAgentsState(local);
  return task;
}

export async function finishAgentTaskRecord(entry: {
  taskId: string;
  agentId: string;
  taskStatus: 'Successful' | 'Failed' | 'Cancelled';
  executionDuration: string;
  errorDetails?: string;
}): Promise<void> {
  const now = new Date().toISOString();
  if (isPostgresEnabled()) {
    const pool = getPool();
    await pool.query(
      `UPDATE agent_tasks SET task_status = $1, completed_at = NOW(), execution_duration = $2, error_details = $3 WHERE id = $4`,
      [entry.taskStatus, entry.executionDuration, entry.errorDetails || '', entry.taskId],
    );
    await pool.query(
      `UPDATE agents
       SET last_activity_at = NOW(),
           tasks_executed_count = tasks_executed_count + 1,
           updated_at = NOW()
       WHERE id = $1`,
      [entry.agentId],
    );
    return;
  }

  const local = readLocalAgentsState();
  const tIdx = local.tasks.findIndex((t) => t.id === entry.taskId);
  if (tIdx >= 0) {
    local.tasks[tIdx] = {
      ...local.tasks[tIdx],
      taskStatus: entry.taskStatus,
      completedAt: now,
      executionDuration: entry.executionDuration,
      errorDetails: entry.errorDetails || '',
    };
  }
  const aIdx = local.agents.findIndex((a) => a.id === entry.agentId);
  if (aIdx >= 0) {
    local.agents[aIdx] = {
      ...local.agents[aIdx],
      lastActivityAt: now,
      tasksExecutedCount: Number(local.agents[aIdx].tasksExecutedCount || 0) + 1,
      updatedAt: now,
    };
  }
  writeLocalAgentsState(local);
}
