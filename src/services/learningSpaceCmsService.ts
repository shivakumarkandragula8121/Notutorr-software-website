import { apiClient } from './apiClient';

export const learningSpaceCmsService = {
  getDashboard: () => apiClient.get<{ success: boolean; data: any }>('/learning-space/cms/dashboard').then((r) => r.data),
  getHierarchy: () => apiClient.get<{ success: boolean; data: any }>('/learning-space/cms/hierarchy').then((r) => r.data),

  // Videos
  listVideos: (params?: Record<string, string>) =>
    apiClient.get<{ success: boolean; data: any[] }>('/learning-space/cms/videos', { params }).then((r) => r.data || []),
  saveVideo: (payload: any) => apiClient.post<{ success: boolean; id: string }>('/learning-space/cms/videos', payload),
  deleteVideo: (id: string) => apiClient.delete<{ success: boolean }>(`/learning-space/cms/videos/${encodeURIComponent(id)}`),

  // Study Materials
  listMaterials: (params?: Record<string, string>) =>
    apiClient.get<{ success: boolean; data: any[] }>('/learning-space/cms/materials', { params }).then((r) => r.data || []),
  saveMaterial: (payload: any) =>
    apiClient.post<{ success: boolean; id: string; version: number }>('/learning-space/cms/materials', payload),
  deleteMaterial: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/learning-space/cms/materials/${encodeURIComponent(id)}`),
  getMaterialVersions: (id: string) =>
    apiClient.get<{ success: boolean; data: any[] }>(`/learning-space/cms/materials/${encodeURIComponent(id)}/versions`).then((r) => r.data || []),
  importDocx: (base64: string) =>
    apiClient.post<{ success: boolean; html: string }>('/learning-space/cms/materials/import-docx', { base64 }),
  uploadMaterialFile: (fileName: string, base64: string) =>
    apiClient.post<{
      success: boolean;
      fileId: string;
      fileUrl: string;
      fileType: 'docx' | 'pdf';
      fileName: string;
      sizeBytes: number;
    }>('/learning-space/cms/materials/upload-file', { fileName, base64 }),

  // Revision Notes
  listRevisionNotes: (params?: Record<string, string>) =>
    apiClient.get<{ success: boolean; data: any[] }>('/learning-space/cms/revision-notes', { params }).then((r) => r.data || []),
  saveRevisionNote: (payload: any) =>
    apiClient.post<{ success: boolean; id: string; version: number }>('/learning-space/cms/revision-notes', payload),
  deleteRevisionNote: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/learning-space/cms/revision-notes/${encodeURIComponent(id)}`),

  // PYQs
  listPyqs: (params?: Record<string, string>) =>
    apiClient.get<{ success: boolean; data: any[] }>('/learning-space/cms/pyqs', { params }).then((r) => r.data || []),
  savePyq: (payload: any) => apiClient.post<{ success: boolean; id: string }>('/learning-space/cms/pyqs', payload),
  deletePyq: (id: string) => apiClient.delete<{ success: boolean }>(`/learning-space/cms/pyqs/${encodeURIComponent(id)}`),

  // MCQs
  listMcqs: (params?: Record<string, string>) =>
    apiClient.get<{ success: boolean; data: any[] }>('/learning-space/cms/mcqs', { params }).then((r) => r.data || []),
  saveMcq: (payload: any) => apiClient.post<{ success: boolean; id: string }>('/learning-space/cms/mcqs', payload),
  bulkImportMcqs: (items: any[]) =>
    apiClient.post<{ success: boolean; inserted: number }>('/learning-space/cms/mcqs/bulk-import', { items }),
  deleteMcq: (id: string) => apiClient.delete<{ success: boolean }>(`/learning-space/cms/mcqs/${encodeURIComponent(id)}`),

  // Access Policies & Overrides
  getAccessPolicies: () =>
    apiClient.get<{ success: boolean; data: { policies: any; history: any[]; overrides: any[] } }>('/learning-space/cms/access-policies').then((r) => r.data),
  saveAccessPolicies: (policies: Record<string, string[]>) =>
    apiClient.put<{ success: boolean; version: number }>('/learning-space/cms/access-policies', { policies }),
  saveAccessOverride: (payload: { resourceType: string; resourceId: string; allowedPlans: string[] }) =>
    apiClient.put<{ success: boolean; id: string }>('/learning-space/cms/access-overrides', payload),
  deleteAccessOverride: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/learning-space/cms/access-overrides/${encodeURIComponent(id)}`),

  // Preview & Audit Logs
  previewAsStudent: (subjectId: string, plan: string) =>
    apiClient
      .get<{ success: boolean; simulatedPlan: string; data: any }>(
        `/learning-space/cms/preview-student/${encodeURIComponent(subjectId)}`,
        { params: { plan } }
      )
      .then((r) => r),
  getAuditLogs: () =>
    apiClient.get<{ success: boolean; data: any[] }>('/learning-space/cms/audit-logs').then((r) => r.data || []),
};
