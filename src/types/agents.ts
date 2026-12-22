export type AgentDevelopmentStatus = 'Not Built' | 'Under Development' | 'Ready for Testing';
export type AgentOperationalStatus = 'Active' | 'Inactive' | 'Error';

export type AgentIconKey =
  | 'newspaper'
  | 'clipboard-check'
  | 'file-text'
  | 'graduation-cap'
  | 'shield-check'
  | 'bot'
  | 'brain-circuit'
  | 'compass'
  | 'sparkles';

export type AgentPermissionType =
  | 'Read'
  | 'Write'
  | 'Create'
  | 'Update'
  | 'Delete'
  | 'Restricted';

export type AgentResourceKey =
  | 'current_affairs'
  | 'test_series'
  | 'study_materials'
  | 'mains_evaluation'
  | 'system_health'
  | 'user_accounts'
  | 'payments_billing'
  | 'admin_settings';

export type AgentTaskStatus =
  | 'Pending'
  | 'Running'
  | 'Successful'
  | 'Failed'
  | 'Cancelled';

export type AgentApprovalStatus = 'Pending' | 'Approved' | 'Rejected';

export interface AgentResourceOption {
  key: AgentResourceKey;
  label: string;
  description: string;
  sensitive?: boolean;
}

export interface NotutorrAgent {
  id: string;
  name: string;
  description: string;
  purpose: string;
  category: string;
  icon: AgentIconKey;
  developmentStatus: AgentDevelopmentStatus;
  operationalStatus: AgentOperationalStatus;
  isSystem: boolean;
  lastActivityAt: string | null;
  tasksExecutedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AgentConfiguration {
  id: string;
  agentId: string;
  responsibilities: string[];
  capabilities: string[];
  configuration: Record<string, any>;
  modelSettings: {
    providerPlaceholder?: string;
    modelPlaceholder?: string;
    apiConnectionStatus?: string;
    temperature?: number;
    maxTokens?: number;
  };
  executionSettings: {
    maxTasksPerRun?: number;
    timeoutSeconds?: number;
    requireAdminApproval?: boolean;
    scheduleMode?: string;
  };
  notificationSettings: {
    onError?: boolean;
    onCompletion?: boolean;
    onApprovalNeeded?: boolean;
  };
  updatedAt: string;
}

export interface AgentPermission {
  id: string;
  agentId: string;
  resource: AgentResourceKey | string;
  permissionType: AgentPermissionType;
  approvalRequired: boolean;
  updatedBy: string;
  updatedAt: string;
}

export interface AgentTaskRecord {
  id: string;
  agentId: string | null;
  agentName: string;
  taskName: string;
  taskStatus: AgentTaskStatus;
  startedAt: string | null;
  completedAt: string | null;
  executionDuration: string;
  errorDetails: string;
  createdAt: string;
}

export interface AgentLogRecord {
  id: string;
  agentId: string | null;
  agentName: string;
  taskId: string | null;
  eventType: string;
  description: string;
  metadata: Record<string, any>;
  createdAt: string;
}

export interface AgentApprovalRecord {
  id: string;
  agentId: string | null;
  agentName: string;
  action: string;
  resource: string;
  approvalStatus: AgentApprovalStatus;
  approvedBy: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgentGlobalSettings {
  id: string;
  emergencyStopActive: boolean;
  emergencyStoppedAt: string | null;
  emergencyStoppedBy: string;
  defaultPreferences: {
    defaultDevelopmentStatus: AgentDevelopmentStatus;
    requireApprovalBeforeActivation: boolean;
    autoPauseOnError: boolean;
    retainAuditLogsDays: number;
  };
  modelConfig: {
    defaultProvider: string;
    defaultModel: string;
    integrationStatus: string;
    maxOutputTokens: number;
    temperature: number;
  };
  executionPreferences: {
    executionEngineStatus: string;
    maxConcurrentAgents: number;
    defaultTimeoutSeconds: number;
    retryLimit: number;
  };
  notificationSettings: {
    notifyOnFailure: boolean;
    notifyOnApprovalRequest: boolean;
    notifyOnEmergencyStop: boolean;
    digestEmail: string;
  };
  securitySettings: {
    enforceResourcePermissions: boolean;
    requireConfirmationForActivation: boolean;
    restrictBillingAndSecrets: boolean;
    immutableAuditTrail: boolean;
  };
  updatedAt: string;
}

export interface AgentsDashboardStats {
  totalAgents: number;
  activeAgents: number;
  totalTasksExecuted: number;
  agentsRequiringAttention: number;
  emergencyStopActive: boolean;
}

export interface AgentsOverviewPayload {
  stats: AgentsDashboardStats;
  agents: NotutorrAgent[];
  configurations: AgentConfiguration[];
  permissions: AgentPermission[];
  tasks: AgentTaskRecord[];
  logs: AgentLogRecord[];
  approvals: AgentApprovalRecord[];
  globalSettings: AgentGlobalSettings;
  resourcesCatalog: AgentResourceOption[];
}

// Legacy compatibility types retained so unmounted draft services continue to typecheck
export type NotutorrAgentId = 'ca-agent' | 'test-series-agent' | 'notutorr-ai-agent' | 'mentorship-agent';

export interface AgentSourceConfig {
  id: string;
  name: string;
  category: 'PIB' | 'Newspaper' | 'Research' | 'Custom';
  url: string;
  enabled: boolean;
}

export interface CaAgentConfig {
  enabled: boolean;
  maxArticlesPerRun: number;
  autoPublish: boolean;
  scheduleEnabled: boolean;
  scheduleTimeIst: string;
  customInstructions: string;
  sources: AgentSourceConfig[];
  lastRunAt?: string;
}

export interface AgentRunLog {
  id: string;
  agentId: NotutorrAgentId;
  startedAt: string;
  finishedAt?: string;
  status: 'running' | 'completed' | 'failed';
  summary: string;
  itemsFetched: number;
  itemsGenerated: number;
  createdIds: string[];
  error?: string;
}

export interface AgentCardMeta {
  id: NotutorrAgentId;
  code: string;
  name: string;
  tagline: string;
  description: string;
  status: 'live' | 'beta' | 'coming-soon';
  capabilities: string[];
  accentColor: string;
}

export interface CaAgentRunRequest {
  date?: string;
  sourceIds?: string[];
  maxArticles?: number;
  autoPublish?: boolean;
  customInstructions?: string;
  manualInputText?: string;
  manualSourceName?: string;
  manualSourceUrl?: string;
}

export interface TestSeriesAgentRunRequest {
  title?: string;
  category: 'Prelims' | 'Mains';
  paperType: string;
  subject: string;
  topic?: string;
  questionCount: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  includeRecentCa: boolean;
  requiredPlan: 'Free' | 'Basic' | 'Pro' | 'Premium';
  publishLive: boolean;
}

export interface NotutorrAiAgentRunRequest {
  focusArea: 'audit-all' | 'ca-knowledge-gaps' | 'prompt-quality';
  topicQuery?: string;
}

export interface NotutorrAiAuditResult {
  checkedAt: string;
  geminiConnected: boolean;
  totalKnowledgeBriefs: number;
  totalCurrentAffairs: number;
  gapTopics: string[];
  recommendations: string[];
  summary: string;
}

export interface MentorshipAgentRunRequest {
  aspirantId?: string;
  focusGoal: string;
  daysHorizon: number;
}

export interface MentorshipPlanResult {
  generatedAt: string;
  targetLabel: string;
  cohortStats: {
    totalAspirants: number;
    activeAspirants: number;
    paidAspirants: number;
  };
  insights: string[];
  actionPlan: Array<{ day: string; focus: string; task: string }>;
  nudgeMessage: string;
}

export interface NotutorrAgentsState {
  caConfig: CaAgentConfig;
  runs: AgentRunLog[];
  lastAiAudit?: NotutorrAiAuditResult;
  lastMentorshipPlan?: MentorshipPlanResult;
}
