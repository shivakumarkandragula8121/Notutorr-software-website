import { apiClient } from './apiClient';

export interface NotebookPlanFeatureFlags {
  notebookEnabled: boolean;
  richTextBasic: boolean;
  richTextFull: boolean;
  docxImport: boolean;
  pdfViewer: boolean;
  imageInsert: boolean;
  templates: boolean;
  advancedTemplates: boolean;
  premiumTemplates: boolean;
  advancedSearch: boolean;
  aiAssistanceBasic: boolean;
  aiAssistanceAdvanced: boolean;
}

export interface NotebookPlanConfig {
  tier: 'Free' | 'Basic' | 'Pro' | 'Premium';
  display_name: string;
  max_folders: number;
  max_pages: number;
  max_storage_bytes: number;
  max_files: number;
  max_file_size_bytes: number;
  max_video_links: number;
  features_json: NotebookPlanFeatureFlags;
  updated_at?: string;
}

export interface NotebookUsageStats {
  foldersCount: number;
  pagesCount: number;
  filesCount: number;
  linksCount: number;
  storageUsedBytes: number;
  failedUploadsCount: number;
  saveErrorsCount: number;
}

export interface NotebookQuotaBundle {
  tier: 'Free' | 'Basic' | 'Pro' | 'Premium';
  plan: NotebookPlanConfig;
  usage: NotebookUsageStats;
  officialTemplates?: any[];
}

export interface NotebookFolderItem {
  id: string;
  user_id: string;
  parent_id: string | null;
  name: string;
  icon: string;
  color: string;
  is_starred: boolean;
  is_deleted: boolean;
  deleted_at?: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface NotebookDocItem {
  id: string;
  user_id: string;
  doc_type: string;
  subject_id?: string | null;
  topic_id?: string | null;
  folder_id: string | null;
  title: string;
  content_json: any;
  html_content: string;
  plain_text: string;
  word_count?: number;
  last_edited_device?: string;
  attachment_id?: string;
  file_url?: string;
  download_url?: string;
  file_name?: string;
  file_mime?: string;
  file_size_bytes?: number;
  metadata?: any;
  is_starred: boolean;
  is_archived?: boolean;
  is_deleted: boolean;
  deleted_at?: string | null;
  version: number;
  last_opened_at: string;
  created_at: string;
  updated_at: string;
}

export interface NotebookLinkItem {
  id: string;
  user_id: string;
  folder_id: string | null;
  page_id?: string | null;
  url: string;
  title: string;
  description: string;
  platform: string;
  thumbnail_url: string;
  is_starred: boolean;
  is_deleted: boolean;
  deleted_at?: string | null;
  last_opened_at?: string | null;
  created_at: string;
  updated_at: string;
}

export const notebookSystemService = {
  getQuota: () =>
    apiClient.get<{ success: boolean; data: NotebookQuotaBundle }>('/notebook-system/quota').then((r) => r.data),

  getWorkspace: () =>
    apiClient.get<{ success: boolean; data: any }>('/notebook-system/workspace').then((r) => r.data),
  updateWorkspace: (payload: { hasEnteredWorkspace?: boolean; stationeryConfig?: any }) =>
    apiClient.put<{ success: boolean }>('/notebook-system/workspace', payload),

  // Explorer Tree (Folders, Documents, Video Links, Recycle Bin & Quota)
  getExplorerTree: () =>
    apiClient
      .get<{
        success: boolean;
        data: {
          folders: NotebookFolderItem[];
          documents: NotebookDocItem[];
          links: NotebookLinkItem[];
          deletedFolders: NotebookFolderItem[];
          deletedDocuments: NotebookDocItem[];
          deletedLinks: NotebookLinkItem[];
          quota: NotebookQuotaBundle;
          officialTemplates: any[];
        };
      }>('/notebook-system/explorer/tree')
      .then((r) => r.data),

  saveExplorerFolder: (payload: {
    id?: string;
    parentId?: string | null;
    name: string;
    icon?: string;
    color?: string;
    isStarred?: boolean;
    sortOrder?: number;
  }) => apiClient.post<{ success: boolean; id: string }>('/notebook-system/explorer/folders', payload),

  seedUpscExplorerFolders: () =>
    apiClient.post<{ success: boolean; created?: number }>('/notebook-system/explorer/folders/seed-upsc', {}),

  duplicateExplorerFolder: (id: string) =>
    apiClient.post<{ success: boolean; id: string }>(`/notebook-system/explorer/folders/${encodeURIComponent(id)}/duplicate`, {}),

  restoreExplorerFolder: (id: string) =>
    apiClient.post<{ success: boolean }>(`/notebook-system/explorer/folders/${encodeURIComponent(id)}/restore`, {}),

  deleteExplorerFolder: (id: string, permanent = false) =>
    apiClient.delete<{ success: boolean }>(
      `/notebook-system/explorer/folders/${encodeURIComponent(id)}${permanent ? '?permanent=true' : ''}`
    ),

  moveExplorerDocument: (id: string, folderId: string | null) =>
    apiClient.put<{ success: boolean }>(`/notebook-system/explorer/documents/${encodeURIComponent(id)}/move`, {
      folderId,
    }),

  restoreExplorerDocument: (id: string) =>
    apiClient.post<{ success: boolean }>(`/notebook-system/explorer/documents/${encodeURIComponent(id)}/restore`, {}),

  // Upload & DOCX Import
  uploadFile: (fileName: string, base64Data: string, mimeType: string, pageId?: string | null) =>
    apiClient.post<{
      success: boolean;
      attachmentId: string;
      fileUrl: string;
      downloadUrl: string;
      fileName: string;
      fileMime: string;
      fileSizeBytes: number;
      kind: 'pdf' | 'docx' | 'image';
    }>('/notebook-system/upload', { fileName, base64Data, mimeType, pageId: pageId || null }),

  previewDocxImport: (fileName: string, base64Data: string, keepOriginal = true) =>
    apiClient
      .post<{
        success: boolean;
        data: {
          title: string;
          htmlContent: string;
          plainText: string;
          wordCount: number;
          warnings: string[];
          originalAttachment?: {
            attachmentId: string;
            fileUrl: string;
            downloadUrl: string;
            fileName: string;
            fileMime: string;
            fileSizeBytes: number;
          } | null;
        };
      }>('/notebook-system/docx-import/preview', { fileName, base64Data, keepOriginal })
      .then((r) => r.data),

  // Documents
  listDocuments: (params?: Record<string, string>) =>
    apiClient.get<{ success: boolean; data: NotebookDocItem[] }>('/notebook-system/documents', params).then((r) => r.data || []),

  saveDocument: (payload: any) =>
    apiClient.post<{ success: boolean; id: string; version: number; document?: NotebookDocItem }>(
      '/notebook-system/documents',
      payload
    ),

  openDocument: (id: string) =>
    apiClient
      .post<{ success: boolean; data: NotebookDocItem }>(`/notebook-system/documents/${encodeURIComponent(id)}/open`, {})
      .then((r) => r.data),

  duplicateDocument: (id: string) =>
    apiClient.post<{ success: boolean; id: string }>(`/notebook-system/documents/${encodeURIComponent(id)}/duplicate`, {}),

  deleteDocument: (id: string, permanent = false) =>
    apiClient.delete<{ success: boolean }>(
      `/notebook-system/documents/${encodeURIComponent(id)}${permanent ? '?permanent=true' : ''}`
    ),

  getDocumentVersions: (id: string) =>
    apiClient
      .get<{ success: boolean; data: any[] }>(`/notebook-system/documents/${encodeURIComponent(id)}/versions`)
      .then((r) => r.data || []),

  restoreDocumentVersion: (docId: string, versionId: string) =>
    apiClient.post<{ success: boolean; document: NotebookDocItem }>(
      `/notebook-system/documents/${encodeURIComponent(docId)}/restore-version/${encodeURIComponent(versionId)}`,
      {}
    ),

  // Video & Resource Links
  listLinks: () =>
    apiClient.get<{ success: boolean; data: NotebookLinkItem[] }>('/notebook-system/links').then((r) => r.data || []),

  saveLink: (payload: {
    id?: string;
    folderId?: string | null;
    pageId?: string | null;
    url: string;
    title?: string;
    description?: string;
    isStarred?: boolean;
  }) => apiClient.post<{ success: boolean; id: string; data: NotebookLinkItem }>('/notebook-system/links', payload),

  openLink: (id: string) =>
    apiClient
      .post<{ success: boolean; data: NotebookLinkItem }>(`/notebook-system/links/${encodeURIComponent(id)}/open`, {})
      .then((r) => r.data),

  restoreLink: (id: string) =>
    apiClient.post<{ success: boolean }>(`/notebook-system/links/${encodeURIComponent(id)}/restore`, {}),

  deleteLink: (id: string, permanent = false) =>
    apiClient.delete<{ success: boolean }>(
      `/notebook-system/links/${encodeURIComponent(id)}${permanent ? '?permanent=true' : ''}`
    ),

  // Search
  searchNotebook: (q: string) =>
    apiClient
      .get<{
        success: boolean;
        data: { folders: NotebookFolderItem[]; documents: NotebookDocItem[]; links: NotebookLinkItem[] };
      }>('/notebook-system/search', { q })
      .then((r) => r.data),

  // PDF Annotations
  listAnnotations: (documentId: string) =>
    apiClient
      .get<{ success: boolean; data: any[] }>(`/notebook-system/annotations/${encodeURIComponent(documentId)}`)
      .then((r) => r.data || []),
  saveAnnotation: (payload: any) =>
    apiClient.post<{ success: boolean; id: string }>('/notebook-system/annotations', payload),
  deleteAnnotation: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/notebook-system/annotations/${encodeURIComponent(id)}`),

  // Admin Notebook Controls
  adminGetOverview: () =>
    apiClient
      .get<{
        success: boolean;
        data: {
          plans: NotebookPlanConfig[];
          templates: any[];
          storageSummary: any;
          studentUsage: any[];
          recentErrors: any[];
        };
      }>('/notebook-system/admin/overview')
      .then((r) => r.data),

  adminUpdatePlan: (
    tier: 'Free' | 'Basic' | 'Pro' | 'Premium',
    payload: {
      maxFolders: number;
      maxPages: number;
      maxStorageBytes: number;
      maxFiles: number;
      maxFileSizeBytes: number;
      maxVideoLinks: number;
      features: Partial<NotebookPlanFeatureFlags>;
    }
  ) =>
    apiClient
      .put<{ success: boolean; data: NotebookPlanConfig[] }>(
        `/notebook-system/admin/plans/${encodeURIComponent(tier)}`,
        payload
      )
      .then((r) => r.data),

  adminGetTemplates: () =>
    apiClient
      .get<{ success: boolean; data: { templates: any[]; storageSummary: any } }>('/notebook-system/admin/templates')
      .then((r) => r.data),
  adminSaveTemplate: (payload: any) =>
    apiClient.post<{ success: boolean; id: string }>('/notebook-system/admin/templates', payload),
  adminDeleteTemplate: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/notebook-system/admin/templates/${encodeURIComponent(id)}`),

  // Legacy compatibility stubs (kept only so legacy unused modules remain type-safe)
  seedUpscSubjects: () => Promise.resolve({ success: true, data: [] as any[] }),
  saveSubject: (_payload: any) => Promise.resolve({ success: true, id: '' }),
  deleteSubject: (_id: string) => Promise.resolve({ success: true }),
  saveTopic: (_payload: any) => Promise.resolve({ success: true, id: '' }),
  deleteTopic: (_id: string) => Promise.resolve({ success: true }),
  linkDocument: (_id: string, _payload: any) => Promise.resolve({ success: true, id: '' }),
  listAnswers: () => Promise.resolve([] as any[]),
  saveAnswer: (_payload: any) => Promise.resolve({ success: true, id: '' }),
  deleteAnswer: (_id: string) => Promise.resolve({ success: true }),
  listTestPapers: () => Promise.resolve([] as any[]),
  saveTestPaper: (_payload: any) => Promise.resolve({ success: true, id: '' }),
  deleteTestPaper: (_id: string) => Promise.resolve({ success: true }),
  listPyqs: () => Promise.resolve([] as any[]),
  savePyq: (_payload: any) => Promise.resolve({ success: true, id: '' }),
  deletePyq: (_id: string) => Promise.resolve({ success: true }),
  listMcqSets: () => Promise.resolve([] as any[]),
  saveMcqSet: (_payload: any) => Promise.resolve({ success: true, id: '' }),
  saveMcqQuestion: (_payload: any) => Promise.resolve({ success: true, id: '' }),
  recordMcqAttempt: (_setId: string, _score: number) => Promise.resolve({ success: true }),
  listBookmarks: (_category?: string) => Promise.resolve([] as any[]),
  saveBookmark: (_payload: any) => Promise.resolve({ success: true, id: '' }),
  deleteBookmark: (_id: string) => Promise.resolve({ success: true }),
  listStickyNotes: () => Promise.resolve([] as any[]),
  saveStickyNote: (_payload: any) => Promise.resolve({ success: true, id: '' }),
  deleteStickyNote: (_id: string) => Promise.resolve({ success: true }),
  saveRevision: (_payload: any) => Promise.resolve({ success: true, id: '' }),
  search: (q: string, _subjectId?: string, _docType?: string) =>
    apiClient
      .get<{ success: boolean; data: any }>('/notebook-system/search', { q })
      .then((r) => r.data),
};
