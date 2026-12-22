import { apiClient } from './apiClient';
import type {
  AiAdminConversationItem,
  AiAdminOverviewStats,
  AiAnalyticsReport,
  AiModelConfiguration,
  AiPageSettings,
  AiServiceControls,
  AiSystemSettings,
  AiUsageLimits,
} from '../types/aiManagement';

export interface AiSecretStatus {
  geminiKeyConfigured: boolean;
  hasEnvKey: boolean;
  hasCustomServerKey: boolean;
  maskedKeyHint: string;
}

export const AI_CONFIG_UPDATED_EVENT = 'notutorr:ai_config_updated';

function broadcastConfigUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AI_CONFIG_UPDATED_EVENT));
  }
}

export const aiManagementApi = {
  async getOverview(): Promise<AiAdminOverviewStats> {
    const res = await apiClient.get<{ success: boolean; overview: AiAdminOverviewStats }>(
      '/ai-tutor/admin/overview'
    );
    return res.overview;
  },

  async getSettings(): Promise<{
    pageSettings: AiPageSettings;
    systemSettings: AiSystemSettings;
    secretStatus: AiSecretStatus;
  }> {
    const res = await apiClient.get<{
      success: boolean;
      pageSettings: AiPageSettings;
      systemSettings: AiSystemSettings;
      secretStatus: AiSecretStatus;
    }>('/ai-tutor/admin/settings');
    return {
      pageSettings: res.pageSettings,
      systemSettings: res.systemSettings,
      secretStatus: res.secretStatus,
    };
  },

  async savePageSettings(patch: Partial<AiPageSettings>): Promise<AiPageSettings> {
    const res = await apiClient.put<{ success: boolean; pageSettings: AiPageSettings }>(
      '/ai-tutor/admin/page-settings',
      patch
    );
    broadcastConfigUpdate();
    return res.pageSettings;
  },

  async saveSystemInstructions(patch: {
    systemPrompt: string;
    responseStyle: string;
    languageSettings: AiSystemSettings['languageSettings'];
    answerFormat: AiSystemSettings['answerFormat'];
  }): Promise<AiSystemSettings> {
    const res = await apiClient.put<{ success: boolean; systemSettings: AiSystemSettings }>(
      '/ai-tutor/admin/system-instructions',
      patch
    );
    broadcastConfigUpdate();
    return res.systemSettings;
  },

  async saveModelConfig(params: {
    modelConfiguration: AiModelConfiguration;
    customApiKey?: string;
    clearCustomApiKey?: boolean;
  }): Promise<{ systemSettings: AiSystemSettings; secretStatus: AiSecretStatus }> {
    const res = await apiClient.put<{
      success: boolean;
      systemSettings: AiSystemSettings;
      secretStatus: AiSecretStatus;
    }>('/ai-tutor/admin/model-config', params);
    broadcastConfigUpdate();
    return { systemSettings: res.systemSettings, secretStatus: res.secretStatus };
  },

  async saveUsageLimits(usageLimits: AiUsageLimits): Promise<AiSystemSettings> {
    const res = await apiClient.put<{ success: boolean; systemSettings: AiSystemSettings }>(
      '/ai-tutor/admin/usage-limits',
      { usageLimits }
    );
    broadcastConfigUpdate();
    return res.systemSettings;
  },

  async saveServiceControls(serviceControls: AiServiceControls): Promise<AiSystemSettings> {
    const res = await apiClient.put<{ success: boolean; systemSettings: AiSystemSettings }>(
      '/ai-tutor/admin/service-controls',
      { serviceControls }
    );
    broadcastConfigUpdate();
    return res.systemSettings;
  },

  async listConversations(params?: {
    search?: string;
    user?: string;
    date?: string;
    status?: 'all' | 'active' | 'archived';
  }): Promise<AiAdminConversationItem[]> {
    const res = await apiClient.get<{
      success: boolean;
      conversations: AiAdminConversationItem[];
    }>('/ai-tutor/admin/conversations', { params });
    return res.conversations || [];
  },

  async inspectConversation(
    id: string,
    auditReason: string
  ): Promise<{
    id: string;
    title: string;
    status: string;
    messages: Array<{ id: string; sender: string; text: string; timestamp: string }>;
  }> {
    const res = await apiClient.post<{ success: boolean; conversation: any }>(
      `/ai-tutor/admin/conversations/${encodeURIComponent(id)}/inspect`,
      { auditReason }
    );
    return res.conversation;
  },

  async updateConversationStatus(id: string, status: 'active' | 'archived'): Promise<void> {
    await apiClient.patch(`/ai-tutor/admin/conversations/${encodeURIComponent(id)}`, { status });
  },

  async deleteConversation(id: string): Promise<void> {
    await apiClient.delete(`/ai-tutor/admin/conversations/${encodeURIComponent(id)}`);
  },

  async getAnalytics(params?: {
    range?: string;
    from?: string;
    to?: string;
  }): Promise<AiAnalyticsReport> {
    const res = await apiClient.get<{ success: boolean; report: AiAnalyticsReport }>(
      '/ai-tutor/admin/analytics',
      { params }
    );
    return res.report;
  },
};
