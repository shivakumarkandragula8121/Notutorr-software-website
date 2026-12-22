import { apiClient } from './apiClient';

export const officersSpaceService = {
  getMe: () => apiClient.get<{ success: boolean; data: any }>('/officers-space/me').then((r) => r.data),
  updateMe: (payload: any) => apiClient.put<{ success: boolean }>('/officers-space/me', payload),

  uploadImage: (fileName: string, base64Data: string) =>
    apiClient.post<{ success: boolean; imageUrl: string }>('/officers-space/upload-image', { fileName, base64Data }),

  getFeed: (params?: { tab?: string; filter?: string; categoryId?: string; search?: string; limit?: number; offset?: number }) =>
    apiClient.get<{ success: boolean; data: any[] }>('/officers-space/feed', { params }).then((r) => r.data || []),

  createPost: (payload: {
    title?: string;
    content: string;
    categoryId?: string;
    postType?: string;
    images?: string[];
    hashtags?: string[];
    mentions?: string[];
  }) => apiClient.post<{ success: boolean; id: string }>('/officers-space/posts', payload),

  deletePost: (id: string) => apiClient.delete<{ success: boolean }>(`/officers-space/posts/${encodeURIComponent(id)}`),

  getPostDetail: (id: string, sort: 'latest' | 'most-liked' = 'latest') =>
    apiClient.get<{ success: boolean; data: { post: any; comments: any[] } }>(`/officers-space/posts/${encodeURIComponent(id)}`, { params: { sort } }).then((r) => r.data),

  addComment: (postId: string, payload: { content: string; parentCommentId?: string; images?: string[] }) =>
    apiClient.post<{ success: boolean; id: string }>(`/officers-space/posts/${encodeURIComponent(postId)}/comments`, payload),

  // Drafts
  listDrafts: () => apiClient.get<{ success: boolean; data: any[] }>('/officers-space/drafts').then((r) => r.data || []),
  saveDraft: (payload: any) => apiClient.post<{ success: boolean; id: string }>('/officers-space/drafts', payload),
  deleteDraft: (id: string) => apiClient.delete<{ success: boolean }>(`/officers-space/drafts/${encodeURIComponent(id)}`),

  // Interactions
  toggleLike: (targetType: 'post' | 'comment', targetId: string) =>
    apiClient.post<{ success: boolean; liked: boolean }>('/officers-space/likes/toggle', { targetType, targetId }),
  toggleRepost: (postId: string) =>
    apiClient.post<{ success: boolean; reposted: boolean }>('/officers-space/reposts/toggle', { postId }),
  toggleBookmark: (postId: string) =>
    apiClient.post<{ success: boolean; bookmarked: boolean }>('/officers-space/bookmarks/toggle', { postId }),
  toggleFollow: (targetProfileId: string) =>
    apiClient.post<{ success: boolean; following: boolean }>('/officers-space/follows/toggle', { targetProfileId }),
  toggleBlock: (targetProfileId: string) =>
    apiClient.post<{ success: boolean; blocked: boolean }>('/officers-space/blocks/toggle', { targetProfileId }),
  toggleMute: (targetProfileId: string) =>
    apiClient.post<{ success: boolean; muted: boolean }>('/officers-space/mutes/toggle', { targetProfileId }),

  // Profiles, Discovery & Notifications
  getProfile: (profileId: string) =>
    apiClient.get<{ success: boolean; data: any }>(`/officers-space/profiles/${encodeURIComponent(profileId)}`).then((r) => r.data),
  getDiscovery: () =>
    apiClient.get<{ success: boolean; data: any }>('/officers-space/discovery').then((r) => r.data),
  listNotifications: () =>
    apiClient.get<{ success: boolean; data: any[] }>('/officers-space/notifications').then((r) => r.data || []),
  readAllNotifications: () =>
    apiClient.put<{ success: boolean }>('/officers-space/notifications/read-all', {}),
  deleteNotification: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/officers-space/notifications/${encodeURIComponent(id)}`),

  // Reporting & Appeals
  submitReport: (payload: {
    reportedUserId: string;
    postId?: string;
    commentId?: string;
    reportCategory: string;
    explanation?: string;
    evidenceUrl?: string;
  }) => apiClient.post<{ success: boolean; id: string; uniqueReportCount: number }>('/officers-space/reports', payload),
  submitAppeal: (payload: { caseId?: string; appealText: string }) =>
    apiClient.post<{ success: boolean }>('/officers-space/appeals', payload),

  // Admin Moderation
  adminGetOverview: () =>
    apiClient.get<{ success: boolean; data: any }>('/officers-space/admin/overview').then((r) => r.data),
  adminModerate: (payload: {
    targetProfileId: string;
    caseId?: string;
    action: 'warning' | 'restrict_90d' | 'permanent_block' | 'restore' | 'reject_reports' | 'close_case' | 'remove_post';
    reason?: string;
    postId?: string;
  }) => apiClient.post<{ success: boolean }>('/officers-space/admin/moderate', payload),
  adminSaveCategory: (payload: any) =>
    apiClient.post<{ success: boolean; id: string }>('/officers-space/admin/categories', payload),
  adminDeleteCategory: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/officers-space/admin/categories/${encodeURIComponent(id)}`),
};
