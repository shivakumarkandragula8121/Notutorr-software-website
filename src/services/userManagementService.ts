import { apiClient, ADMIN_TOKEN_KEY, getApiBase } from './apiClient';
import type {
  PlanTier,
  UserDossier,
  UserSummaryRow,
  UsersDashboardSummary,
} from '../types/userManagement';

export interface ListUsersParams {
  tab: 'all' | PlanTier;
  search?: string;
  status?: string;
  profession?: string;
  targetYear?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  page?: number;
  limit?: number;
  regRange?: 'daily' | 'weekly' | 'monthly';
}

export const userManagementService = {
  async listUsers(params: ListUsersParams): Promise<{
    summary: UsersDashboardSummary;
    users: UserSummaryRow[];
    total: number;
    page: number;
    limit: number;
  }> {
    const res = await apiClient.get<{
      success: boolean;
      summary: UsersDashboardSummary;
      users: UserSummaryRow[];
      total: number;
      page: number;
      limit: number;
    }>('/user-management/users', params);
    return res;
  },

  async getUserDossier(userId: string): Promise<UserDossier> {
    const res = await apiClient.get<{ success: boolean; data: UserDossier }>(
      `/user-management/users/${userId}`
    );
    return res.data;
  },

  async updateUserDetails(
    userId: string,
    payload: Partial<Pick<UserDossier, 'profile' | 'examProfile' | 'education' | 'professional'>>
  ): Promise<void> {
    await apiClient.patch(`/user-management/users/${userId}`, payload);
  },

  async updateSubscription(
    userId: string,
    payload: {
      planTier: PlanTier;
      status?: string;
      billingCycle?: string;
      expiryDate?: string;
      extendDays?: number;
      paymentAmount?: number;
      transactionReference?: string;
      notes?: string;
    }
  ): Promise<void> {
    await apiClient.patch(`/user-management/users/${userId}/subscription`, payload);
  },

  async updateAccountStatus(
    userId: string,
    accountStatus: 'Active' | 'Suspended' | 'Under Review',
    reason?: string
  ): Promise<void> {
    await apiClient.patch(`/user-management/users/${userId}/status`, {
      accountStatus,
      reason,
    });
  },

  async addAdminNote(
    userId: string,
    noteType: 'remark' | 'support' | 'complaint',
    content: string
  ): Promise<void> {
    await apiClient.post(`/user-management/users/${userId}/notes`, {
      noteType,
      content,
    });
  },

  async deleteUser(userId: string): Promise<void> {
    await apiClient.delete(`/user-management/users/${encodeURIComponent(userId)}`);
  },

  async bulkDeleteUsers(userIds: string[]): Promise<{ deletedCount: number }> {
    const res = await apiClient.post<{ success: boolean; deletedCount: number }>(
      '/user-management/users/bulk-delete',
      { userIds }
    );
    return { deletedCount: res.deletedCount ?? userIds.length };
  },

  async exportCsv(tab: 'all' | PlanTier): Promise<void> {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY) || '';
    const role = localStorage.getItem('notutorr_admin_role') || 'Super Admin';
    const res = await fetch(`${getApiBase()}/user-management/export?tab=${encodeURIComponent(tab)}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        'X-Admin-Role': role,
      },
    });
    if (!res.ok) throw new Error('Export failed');
    const csv = await res.text();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notutorr_users_${tab}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
