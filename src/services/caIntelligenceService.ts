import { apiClient } from './apiClient';
import type {
  CaAgentFeedback,
  CaGeneratedArticle,
  CaIntelligenceWorkspacePayload,
  CaPriorityTier,
  CaResearchSession,
  CaScoringSettings,
  CaSource,
  CaTrainingDocument,
} from '../types/caIntelligence';

interface Envelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

class CaIntelligenceService {
  async fetchWorkspace(): Promise<CaIntelligenceWorkspacePayload> {
    const res = await apiClient.get<Envelope<CaIntelligenceWorkspacePayload>>('/agents/ca-intel/workspace');
    return res.data;
  }

  async startResearch(payload: {
    targetDate?: string;
    sourceIds?: string[];
    manualHeadline?: string;
    manualSourceName?: string;
    manualSourceUrl?: string;
    manualExtract?: string;
  }): Promise<{ session: CaResearchSession; generatedArticleIds: string[] }> {
    const res = await apiClient.post<Envelope<{ session: CaResearchSession; generatedArticleIds: string[] }>>(
      '/agents/ca-intel/research/start',
      payload,
    );
    return res.data;
  }

  async controlSession(sessionId: string, command: 'pause' | 'resume' | 'stop'): Promise<void> {
    await apiClient.post(`/agents/ca-intel/research/${encodeURIComponent(sessionId)}/control`, { command });
  }

  async setPauseResume(state: 'Idle' | 'Paused'): Promise<CaScoringSettings> {
    const res = await apiClient.post<Envelope<CaScoringSettings>>('/agents/ca-intel/agent/pause-resume', { state });
    return res.data;
  }

  async saveSettings(patch: Partial<CaScoringSettings>): Promise<CaScoringSettings> {
    const res = await apiClient.put<Envelope<CaScoringSettings>>('/agents/ca-intel/settings', patch);
    return res.data;
  }

  async saveSource(source: Partial<CaSource>): Promise<CaSource> {
    if (source.id) {
      const res = await apiClient.put<Envelope<CaSource>>(
        `/agents/ca-intel/sources/${encodeURIComponent(source.id)}`,
        source,
      );
      return res.data;
    }
    const res = await apiClient.post<Envelope<CaSource>>('/agents/ca-intel/sources', source);
    return res.data;
  }

  async deleteSource(sourceId: string): Promise<void> {
    await apiClient.delete(`/agents/ca-intel/sources/${encodeURIComponent(sourceId)}`);
  }

  async overridePriority(shortlistedId: string, priorityTier: CaPriorityTier): Promise<void> {
    await apiClient.put(`/agents/ca-intel/shortlisted/${encodeURIComponent(shortlistedId)}/priority`, {
      priorityTier,
    });
  }

  async updateArticle(
    articleId: string,
    patch: Partial<CaGeneratedArticle> & { changeSummary?: string },
  ): Promise<CaGeneratedArticle> {
    const res = await apiClient.put<Envelope<CaGeneratedArticle>>(
      `/agents/ca-intel/articles/${encodeURIComponent(articleId)}`,
      patch,
    );
    return res.data;
  }

  async regenerateSection(
    articleId: string,
    targetSection: 'teachingNotes' | 'examAngles' | 'sections',
    instructionNote = '',
  ): Promise<CaGeneratedArticle> {
    const res = await apiClient.post<Envelope<CaGeneratedArticle>>(
      `/agents/ca-intel/articles/${encodeURIComponent(articleId)}/regenerate-section`,
      { targetSection, instructionNote },
    );
    return res.data;
  }

  async submitApproval(
    articleId: string,
    action: 'Approve' | 'Request Revision' | 'Reject' | 'Save Draft' | 'Approve and Publish',
    notes = '',
  ) {
    const res = await apiClient.post<Envelope<{ article: CaGeneratedArticle; publishedCapsule?: any }>>(
      `/agents/ca-intel/articles/${encodeURIComponent(articleId)}/approval`,
      { action, notes },
    );
    return res.data;
  }

  async decideQuestionApproval(kind: 'mcq' | 'mains', questionId: string, status: 'Approved' | 'Rejected') {
    await apiClient.put(`/agents/ca-intel/${kind === 'mcq' ? 'mcqs' : 'mains'}/${encodeURIComponent(questionId)}/approval`, {
      status,
    });
  }

  async saveTrainingDoc(doc: Partial<CaTrainingDocument>): Promise<CaTrainingDocument> {
    const res = await apiClient.post<Envelope<CaTrainingDocument>>('/agents/ca-intel/training-docs', doc);
    return res.data;
  }

  async deleteTrainingDoc(docId: string): Promise<void> {
    await apiClient.delete(`/agents/ca-intel/training-docs/${encodeURIComponent(docId)}`);
  }

  async saveFeedback(fb: Partial<CaAgentFeedback>): Promise<CaAgentFeedback> {
    const res = await apiClient.post<Envelope<CaAgentFeedback>>('/agents/ca-intel/feedback', fb);
    return res.data;
  }

  async deleteFeedback(fbId: string): Promise<void> {
    await apiClient.delete(`/agents/ca-intel/feedback/${encodeURIComponent(fbId)}`);
  }
}

export const caIntelligenceService = new CaIntelligenceService();
