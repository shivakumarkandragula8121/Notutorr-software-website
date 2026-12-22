import { apiClient } from './apiClient';
import {
  CmsAwpQuestion,
  CmsExamPaper,
  CmsInstructionDoc,
  CmsMainsQuestion,
  CmsOverviewStats,
  CmsPrelimsQuestion,
  CmsPublishStatus,
  CmsVersionSnapshot,
  PublicPracticeBundle,
} from '../types/practiceCms';

export const practiceCmsService = {
  // ADMIN
  getOverview: () =>
    apiClient.get<{ success: boolean; data: CmsOverviewStats }>('/practice-cms/admin/overview').then((r) => r.data),

  listPapers: () =>
    apiClient.get<{ success: boolean; data: CmsExamPaper[] }>('/practice-cms/admin/papers').then((r) => r.data),

  updatePaper: (id: string, patch: Partial<CmsExamPaper>, publishNow = false) =>
    apiClient
      .put<{ success: boolean; data: CmsExamPaper }>(`/practice-cms/admin/papers/${encodeURIComponent(id)}`, {
        ...patch,
        publishNow,
      })
      .then((r) => r.data),

  // Prelims Questions
  listPrelimsQuestions: (paperId?: string) =>
    apiClient
      .get<{ success: boolean; data: CmsPrelimsQuestion[] }>('/practice-cms/admin/prelims-questions', {
        params: paperId ? { paperId } : undefined,
      })
      .then((r) => r.data),

  savePrelimsQuestion: (payload: Partial<CmsPrelimsQuestion>) =>
    payload.id
      ? apiClient
          .put<{ success: boolean; data: CmsPrelimsQuestion }>(
            `/practice-cms/admin/prelims-questions/${encodeURIComponent(payload.id)}`,
            payload
          )
          .then((r) => r.data)
      : apiClient
          .post<{ success: boolean; data: CmsPrelimsQuestion }>('/practice-cms/admin/prelims-questions', payload)
          .then((r) => r.data),

  duplicatePrelimsQuestion: (id: string) =>
    apiClient
      .post<{ success: boolean; data: CmsPrelimsQuestion }>(
        `/practice-cms/admin/prelims-questions/${encodeURIComponent(id)}/duplicate`,
        {}
      )
      .then((r) => r.data),

  setPrelimsStatus: (id: string, status: CmsPublishStatus) =>
    apiClient
      .patch<{ success: boolean; data: CmsPrelimsQuestion }>(
        `/practice-cms/admin/prelims-questions/${encodeURIComponent(id)}/status`,
        { status }
      )
      .then((r) => r.data),

  deletePrelimsQuestion: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/practice-cms/admin/prelims-questions/${encodeURIComponent(id)}`),

  bulkImportPrelimsCsv: (paperId: string, csvContent: string, autoPublish: boolean) =>
    apiClient
      .post<{
        success: boolean;
        data: { totalRows: number; importedCount: number; failedCount: number; errors: Array<{ rowNumber: number; message: string }> };
      }>('/practice-cms/admin/prelims-questions/bulk-import', { paperId, csvContent, autoPublish })
      .then((r) => r.data),

  // Mains Questions
  listMainsQuestions: (paperId?: string) =>
    apiClient
      .get<{ success: boolean; data: CmsMainsQuestion[] }>('/practice-cms/admin/mains-questions', {
        params: paperId ? { paperId } : undefined,
      })
      .then((r) => r.data),

  saveMainsQuestion: (payload: Partial<CmsMainsQuestion>) =>
    payload.id
      ? apiClient
          .put<{ success: boolean; data: CmsMainsQuestion }>(
            `/practice-cms/admin/mains-questions/${encodeURIComponent(payload.id)}`,
            payload
          )
          .then((r) => r.data)
      : apiClient
          .post<{ success: boolean; data: CmsMainsQuestion }>('/practice-cms/admin/mains-questions', payload)
          .then((r) => r.data),

  setMainsStatus: (id: string, status: CmsPublishStatus) =>
    apiClient
      .patch<{ success: boolean; data: CmsMainsQuestion }>(
        `/practice-cms/admin/mains-questions/${encodeURIComponent(id)}/status`,
        { status }
      )
      .then((r) => r.data),

  deleteMainsQuestion: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/practice-cms/admin/mains-questions/${encodeURIComponent(id)}`),

  // Daily AWP Questions
  listAwpQuestions: (categoryId?: string) =>
    apiClient
      .get<{ success: boolean; data: CmsAwpQuestion[] }>('/practice-cms/admin/awp-questions', {
        params: categoryId ? { categoryId } : undefined,
      })
      .then((r) => r.data),

  saveAwpQuestion: (payload: Partial<CmsAwpQuestion>) =>
    payload.id
      ? apiClient
          .put<{ success: boolean; data: CmsAwpQuestion }>(
            `/practice-cms/admin/awp-questions/${encodeURIComponent(payload.id)}`,
            payload
          )
          .then((r) => r.data)
      : apiClient
          .post<{ success: boolean; data: CmsAwpQuestion }>('/practice-cms/admin/awp-questions', payload)
          .then((r) => r.data),

  setAwpStatus: (id: string, status: CmsPublishStatus) =>
    apiClient
      .patch<{ success: boolean; data: CmsAwpQuestion }>(
        `/practice-cms/admin/awp-questions/${encodeURIComponent(id)}/status`,
        { status }
      )
      .then((r) => r.data),

  deleteAwpQuestion: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/practice-cms/admin/awp-questions/${encodeURIComponent(id)}`),

  // Instructions & Settings
  listInstructions: () =>
    apiClient.get<{ success: boolean; data: CmsInstructionDoc[] }>('/practice-cms/admin/instructions').then((r) => r.data),

  saveInstruction: (slug: string, draftHtml: string, publishNow: boolean) =>
    apiClient
      .put<{ success: boolean; data: CmsInstructionDoc }>(
        `/practice-cms/admin/instructions/${encodeURIComponent(slug)}`,
        { draftHtml, publishNow }
      )
      .then((r) => r.data),

  getSettings: () =>
    apiClient.get<{ success: boolean; data: any }>('/practice-cms/admin/settings').then((r) => r.data),

  saveSettings: (key: 'awp_config' | 'system_rules' | 'evaluation_config', value: any, publishNow: boolean) =>
    apiClient
      .put<{ success: boolean; data: { version: number } }>(
        `/practice-cms/admin/settings/${encodeURIComponent(key)}`,
        { value, publishNow }
      )
      .then((r) => r.data),

  listVersions: () =>
    apiClient.get<{ success: boolean; data: CmsVersionSnapshot[] }>('/practice-cms/admin/versions').then((r) => r.data),

  publishAll: (changeSummary: string) =>
    apiClient
      .post<{ success: boolean; data: { bundleVersion: number } }>('/practice-cms/admin/publish-all', {
        changeSummary,
      })
      .then((r) => r.data),

  // PUBLIC / STUDENT
  getPublicBundle: () =>
    apiClient.get<{ success: boolean; data: PublicPracticeBundle }>('/practice-cms/public/bundle').then((r) => r.data),

  scorePrelims: (paperId: string, answers: Record<string, string>, attemptSnapshot?: any) =>
    apiClient
      .post<{
        success: boolean;
        data: { results: Record<string, { correctOption: string; explanationHtml: string; isCorrect: boolean }> };
      }>('/practice-cms/public/score-prelims', { paperId, answers, attemptSnapshot })
      .then((r) => r.data),

  recordAttemptSnapshot: (attempt: any) =>
    apiClient.post<{ success: boolean }>('/practice-cms/public/attempts', attempt),
};
