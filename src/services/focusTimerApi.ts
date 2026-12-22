import { apiClient } from './apiClient';
import type {
  FocusSessionPhase,
  FocusSessionRecord,
  FocusTimerAdminConfig,
  FocusTimerDailySummary,
  FocusTimerRuntimePayload,
  FocusTimerSettings,
} from '../types/focusTimer';

export const FOCUS_TIMER_CONFIG_UPDATED_EVENT = 'notutorr:focus_timer_config_updated';

function notifyConfigUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(FOCUS_TIMER_CONFIG_UPDATED_EVENT));
  }
}

export const focusTimerApi = {
  async getStudentRuntime(): Promise<FocusTimerRuntimePayload | null> {
    try {
      const res = await apiClient.get<{
        success: boolean;
        adminConfig: FocusTimerAdminConfig;
        userSettings: FocusTimerSettings;
        summary: FocusTimerDailySummary;
        recentHistory: FocusSessionRecord[];
      }>('/focus-timer/config');
      if (!res?.adminConfig) return null;
      return {
        adminConfig: res.adminConfig,
        userSettings: res.userSettings,
        summary: res.summary,
        recentHistory: res.recentHistory || [],
      };
    } catch {
      return null;
    }
  },

  async saveStudentSettings(settings: FocusTimerSettings): Promise<FocusTimerSettings | null> {
    const res = await apiClient.put<{ success: boolean; userSettings: FocusTimerSettings }>(
      '/focus-timer/settings',
      settings
    );
    return res?.userSettings || null;
  },

  async recordSession(payload: {
    sessionType: FocusSessionPhase;
    startedAt: string;
    endedAt: string;
    actualFocusedSeconds: number;
    completionStatus: 'completed' | 'skipped';
  }): Promise<{ summary: FocusTimerDailySummary; recentHistory: FocusSessionRecord[] } | null> {
    try {
      const res = await apiClient.post<{
        success: boolean;
        summary: FocusTimerDailySummary;
        recentHistory: FocusSessionRecord[];
      }>('/focus-timer/sessions', payload);
      return {
        summary: res.summary,
        recentHistory: res.recentHistory || [],
      };
    } catch {
      return null;
    }
  },

  async getAdminConfig(): Promise<FocusTimerAdminConfig> {
    const res = await apiClient.get<{ success: boolean; config: FocusTimerAdminConfig }>(
      '/focus-timer/admin/config'
    );
    return res.config;
  },

  async saveAdminConfig(config: Partial<FocusTimerAdminConfig>): Promise<FocusTimerAdminConfig> {
    const res = await apiClient.put<{ success: boolean; config: FocusTimerAdminConfig }>(
      '/focus-timer/admin/config',
      config
    );
    notifyConfigUpdated();
    return res.config;
  },

  async resetAdminConfig(): Promise<FocusTimerAdminConfig> {
    const res = await apiClient.post<{ success: boolean; config: FocusTimerAdminConfig }>(
      '/focus-timer/admin/reset',
      {}
    );
    notifyConfigUpdated();
    return res.config;
  },
};
