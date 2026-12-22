import { apiClient, getApiBase, STUDENT_TOKEN_KEY } from './apiClient';
import type {
  AcademicBrief,
  KnowledgeAdminConfig,
  SavedBookmarkEntry,
  SearchHistoryEntry,
} from '../types/knowledgeEngine';

export const SUGGESTED_KNOWLEDGE_TOPICS = [
  'United Nations Security Council',
  'Carbon Atom',
  'Indian Monsoon',
  'Article 32 of the Constitution',
  'Inflation',
  'BRICS',
  'Green Hydrogen',
  'Indus Valley Civilisation',
];

export const knowledgeEngineApi = {
  async getStudentState(): Promise<{
    searchHistory: SearchHistoryEntry[];
    bookmarks: SavedBookmarkEntry[];
  }> {
    try {
      const res = await apiClient.get<{
        success: boolean;
        searchHistory: SearchHistoryEntry[];
        bookmarks: SavedBookmarkEntry[];
      }>('/ai-tutor/knowledge/state');
      return {
        searchHistory: res?.searchHistory || [],
        bookmarks: res?.bookmarks || [],
      };
    } catch {
      return { searchHistory: [], bookmarks: [] };
    }
  },

  async streamSearchBrief(
    query: string,
    callbacks: {
      onStage?: (step: number, label: string) => void;
    },
    options?: { forceRefresh?: boolean; signal?: AbortSignal }
  ): Promise<AcademicBrief> {
    const token =
      typeof window !== 'undefined' ? window.localStorage.getItem(STUDENT_TOKEN_KEY) : null;
    const res = await fetch(`${getApiBase()}/ai-tutor/knowledge/search/stream`, {
      method: 'POST',
      signal: options?.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ query, forceRefresh: Boolean(options?.forceRefresh) }),
    });

    if (!res.ok || !res.body) {
      let errMsg = 'Unable to search topic right now.';
      try {
        const j = await res.json();
        if (j?.message) errMsg = j.message;
      } catch {
        // ignore
      }
      throw new Error(errMsg);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let resultBrief: AcademicBrief | null = null;
    let streamError: string | null = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop() || '';
      for (const chunk of parts) {
        const line = chunk.split('\n').find((l) => l.startsWith('data: '));
        if (!line) continue;
        try {
          const payload = JSON.parse(line.slice(6));
          if (payload.type === 'stage') {
            callbacks.onStage?.(Number(payload.step || 1), String(payload.label || ''));
          } else if (payload.type === 'brief' && payload.brief) {
            resultBrief = payload.brief as AcademicBrief;
          } else if (payload.type === 'error') {
            streamError = payload.message || 'Research error';
          }
        } catch {
          // ignore malformed SSE chunk
        }
      }
    }

    if (streamError) throw new Error(streamError);
    if (!resultBrief) throw new Error('Completed without academic brief output.');
    return resultBrief;
  },

  async toggleBookmark(brief: AcademicBrief): Promise<{ bookmarked: boolean; bookmarks: SavedBookmarkEntry[] }> {
    return apiClient.post('/ai-tutor/knowledge/bookmark', {
      briefId: brief.id,
      slug: brief.slug,
      topic: brief.topic,
      categories: brief.classification.categories,
    });
  },

  async saveToLearningSpace(slug: string): Promise<{ success: boolean; savedId: string }> {
    return apiClient.post('/ai-tutor/knowledge/save-learning-space', { slug });
  },

  async askFollowUp(params: {
    topic: string;
    briefSummary: string;
    question: string;
    history: Array<{ sender: 'user' | 'ai'; text: string }>;
  }): Promise<{ answer: string; sources: Array<{ title: string; url: string; domain: string }> }> {
    return apiClient.post('/ai-tutor/knowledge/followup', params);
  },

  async getAdminKnowledgeConfig(): Promise<{
    knowledgeConfig: KnowledgeAdminConfig;
    qualityTopics: Array<{
      id: string;
      slug: string;
      topic: string;
      primaryDomain: string;
      categories: string[];
      version: number;
      liveResearchUsed: boolean;
      referencesCount: number;
      imagesCount: number;
      lastCheckedAt: string;
      flaggedForQuality: boolean;
      qualityNote: string;
    }>;
  }> {
    return apiClient.get('/ai-tutor/admin/knowledge-config');
  },

  async saveAdminKnowledgeConfig(patch: Partial<KnowledgeAdminConfig>): Promise<KnowledgeAdminConfig> {
    const res = await apiClient.put<{ success: boolean; knowledgeConfig: KnowledgeAdminConfig }>(
      '/ai-tutor/admin/knowledge-config',
      patch
    );
    return res.knowledgeConfig;
  },

  async flagTopicQuality(slug: string, flagged: boolean, qualityNote: string): Promise<void> {
    await apiClient.post(`/ai-tutor/admin/knowledge-topics/${encodeURIComponent(slug)}/flag`, {
      flagged,
      qualityNote,
    });
  },

  async regenerateTopic(slug: string, topic?: string): Promise<AcademicBrief> {
    const res = await apiClient.post<{ success: boolean; brief: AcademicBrief }>(
      `/ai-tutor/admin/knowledge-topics/${encodeURIComponent(slug)}/regenerate`,
      { topic }
    );
    return res.brief;
  },
};
