import { apiClient } from './apiClient';
import type {
  AgentApprovalRecord,
  AgentApprovalStatus,
  AgentConfiguration,
  AgentDevelopmentStatus,
  AgentGlobalSettings,
  AgentIconKey,
  AgentOperationalStatus,
  AgentPermission,
  AgentPermissionType,
  AgentSourceConfig,
  AgentsOverviewPayload,
  CaAgentRunRequest,
  NotutorrAgent,
} from '../types/agents';
import type { AdminNewsCapsule } from '../types/admin';

export interface CaWorkspacePayload {
  agent: NotutorrAgent | null;
  aiConfigured: boolean;
  permissionStatus: { allowed: boolean; approvalRequired: boolean; reason: string };
  caSettings: {
    sources: AgentSourceConfig[];
    maxArticlesPerRun: number;
    autoPublish: boolean;
    customInstructions: string;
    scheduleMode: string;
  };
  drafts: AdminNewsCapsule[];
  recentAgentCapsules: AdminNewsCapsule[];
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

class AgentsService {
  async fetchOverview(): Promise<AgentsOverviewPayload> {
    const res = await apiClient.get<ApiEnvelope<AgentsOverviewPayload>>('/agents/overview');
    return res.data;
  }

  async createAgent(payload: {
    name: string;
    description?: string;
    purpose?: string;
    category?: string;
    icon?: AgentIconKey;
    developmentStatus?: AgentDevelopmentStatus;
    responsibilities?: string[];
    capabilities?: string[];
    initialPermissions?: Array<{
      resource: string;
      permissionType: AgentPermissionType;
      approvalRequired?: boolean;
    }>;
  }): Promise<NotutorrAgent> {
    const res = await apiClient.post<ApiEnvelope<NotutorrAgent>>('/agents', payload);
    return res.data;
  }

  async updateAgent(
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
    },
  ): Promise<{ agent: NotutorrAgent; configuration: AgentConfiguration | null }> {
    const res = await apiClient.put<ApiEnvelope<{ agent: NotutorrAgent; configuration: AgentConfiguration | null }>>(
      `/agents/${encodeURIComponent(agentId)}`,
      payload,
    );
    return res.data;
  }

  async deleteAgent(agentId: string): Promise<void> {
    await apiClient.delete(`/agents/${encodeURIComponent(agentId)}?confirmDelete=true`);
  }

  async savePermissions(
    agentId: string,
    permissions: Array<{ resource: string; permissionType: AgentPermissionType; approvalRequired: boolean }>,
  ): Promise<AgentPermission[]> {
    const res = await apiClient.put<ApiEnvelope<AgentPermission[]>>(
      `/agents/${encodeURIComponent(agentId)}/permissions`,
      { permissions },
    );
    return res.data;
  }

  async checkPermission(
    agentId: string,
    resource: string,
    action: Exclude<AgentPermissionType, 'Restricted'>,
  ): Promise<{ allowed: boolean; approvalRequired: boolean; reason: string }> {
    const res = await apiClient.post<ApiEnvelope<{ allowed: boolean; approvalRequired: boolean; reason: string }>>(
      `/agents/${encodeURIComponent(agentId)}/permissions/check`,
      { resource, action },
    );
    return res.data;
  }

  async triggerEmergencyStop(): Promise<AgentGlobalSettings> {
    const res = await apiClient.post<ApiEnvelope<AgentGlobalSettings>>('/agents/emergency-stop', {
      confirm: true,
    });
    return res.data;
  }

  async clearEmergencyStop(): Promise<AgentGlobalSettings> {
    const res = await apiClient.post<ApiEnvelope<AgentGlobalSettings>>('/agents/emergency-stop/resume', {
      confirm: true,
    });
    return res.data;
  }

  async updateGlobalSettings(patch: Partial<AgentGlobalSettings>): Promise<AgentGlobalSettings> {
    const res = await apiClient.put<ApiEnvelope<AgentGlobalSettings>>('/agents/global-settings', patch);
    return res.data;
  }

  async decideApproval(
    approvalId: string,
    decision: Exclude<AgentApprovalStatus, 'Pending'>,
    notes = '',
  ): Promise<AgentApprovalRecord> {
    const res = await apiClient.post<ApiEnvelope<AgentApprovalRecord>>(
      `/agents/approvals/${encodeURIComponent(approvalId)}/decision`,
      { decision, notes },
    );
    return res.data;
  }

  // Current Affairs Agent (agent-01-current-affairs) Workspace Methods
  async fetchCaWorkspace(): Promise<CaWorkspacePayload> {
    const res = await apiClient.get<ApiEnvelope<CaWorkspacePayload>>('/agents/ca/workspace');
    return res.data;
  }

  async saveCaConfig(patch: {
    sources?: AgentSourceConfig[];
    maxArticlesPerRun?: number;
    autoPublish?: boolean;
    customInstructions?: string;
    scheduleMode?: string;
  }): Promise<CaWorkspacePayload['caSettings']> {
    const res = await apiClient.put<ApiEnvelope<CaWorkspacePayload['caSettings']>>('/agents/ca/config', patch);
    return res.data;
  }

  async runCaAgent(payload: CaAgentRunRequest): Promise<{
    taskId: string;
    duration: string;
    fetchedCount: number;
    capsules: AdminNewsCapsule[];
    publishedImmediately: boolean;
    summary: string;
  }> {
    const res = await apiClient.post<ApiEnvelope<any>>('/agents/ca/run', payload);
    return res.data;
  }

  async publishCaDraft(capsuleId: string): Promise<AdminNewsCapsule> {
    const res = await apiClient.post<ApiEnvelope<AdminNewsCapsule>>(
      `/agents/ca/publish/${encodeURIComponent(capsuleId)}`,
    );
    return res.data;
  }

  async discardCaDraft(capsuleId: string): Promise<void> {
    await apiClient.delete(`/agents/ca/draft/${encodeURIComponent(capsuleId)}`);
  }
}

export const agentsService = new AgentsService();
