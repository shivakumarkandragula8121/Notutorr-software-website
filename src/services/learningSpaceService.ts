import {
  SubjectDetailedData,
  TopicItem,
  ChapterActivityProgress,
  ResourceTypeKey,
} from '../types/learningSpace';
import { apiClient, getApiBase, STUDENT_TOKEN_KEY } from './apiClient';
import { PlanTier, getPlanDisplayName, getRequiredPlanForLearningResource } from './subscriptionService';

const STORAGE_PREFIX = 'notutorr_learning_space_';
const API_BASE = getApiBase();

export interface ResourceFetchResult<T = any> {
  ok: boolean;
  locked?: boolean;
  isAvailable?: boolean;
  requiredPlan?: PlanTier;
  requiredPlanDisplay?: string;
  currentPlan?: PlanTier;
  currentPlanDisplay?: string;
  benefits?: string[];
  message?: string;
  data?: T;
}

export class LearningSpaceService {
  /**
   * Synchronous fallback for initial render (clean empty structure — no dummy placeholder topics)
   */
  static getSubjectData(
    subjectId: string,
    subjectName: string,
    paperCode: string,
    weightage: string,
    estimatedHours: number
  ): SubjectDetailedData {
    try {
      const stored = localStorage.getItem(`${STORAGE_PREFIX}${subjectId}`);
      if (stored) {
        const parsed: SubjectDetailedData = JSON.parse(stored);
        if (parsed && Array.isArray(parsed.modules)) {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return {
      subjectId,
      subjectName,
      paperCode,
      weightage,
      estimatedHours,
      modulesCount: 0,
      userProgressPercent: 0,
      modules: [],
    };
  }

  /**
   * Fetches dynamic DB-backed subject data (with modules, chapters, resourceMeta & 3-level progress).
   * Returns a clean empty subject structure when no modules/chapters have been published yet
   * (never auto-seeds dummy placeholder topics).
   */
  static async fetchSubjectData(
    subjectId: string,
    subjectName: string,
    paperCode: string,
    weightage: string,
    estimatedHours: number,
    description = '',
    _sortOrder = 0,
    track?: 'study-material' | 'ncert',
    classRange = ''
  ): Promise<SubjectDetailedData> {
    try {
      const res = await apiClient.get<{ success: boolean; data: SubjectDetailedData | null }>(
        `/learning-space/subjects/${encodeURIComponent(subjectId)}`
      );
      if (res?.data) {
        return res.data;
      }

      const paperParts = paperCode.split('·')[0].trim();
      const paperNumberMatch = paperParts.match(/Paper\s*\d+|GS\s*\d+|CSAT|Essay|Optional/i);
      const resolvedTrack =
        track || (subjectId.startsWith('ncert-') ? 'ncert' : 'study-material');

      return {
        subjectId,
        subjectName,
        paperName: resolvedTrack === 'ncert' ? 'NCERT Foundation' : (paperParts || 'General Studies'),
        paperNumber: paperNumberMatch ? paperNumberMatch[0] : 'Paper I',
        paperCode,
        track: resolvedTrack,
        classRange: classRange || '',
        prelimsWeightageMarks: weightage || '15-20 Marks',
        mainsWeightageMarks: weightage || '25-35 Marks',
        weightage,
        estimatedHours,
        modulesCount: 0,
        userProgressPercent: 0,
        modules: [],
      };
    } catch {
      return this.getSubjectData(subjectId, subjectName, paperCode, weightage, estimatedHours);
    }
  }

  /**
   * Fetches a single chapter resource with backend subscription entitlement enforcement.
   * Returns { locked: true, ... } on HTTP 403 without exposing protected content.
   */
  static async fetchChapterResource<T = any>(
    chapterId: string,
    resourceType: ResourceTypeKey
  ): Promise<ResourceFetchResult<T>> {
    try {
      const token =
        typeof window !== 'undefined' ? window.localStorage.getItem(STUDENT_TOKEN_KEY) : null;
      const res = await fetch(
        `${API_BASE}/learning-space/chapters/${encodeURIComponent(chapterId)}/resources/${encodeURIComponent(resourceType)}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      const json = await res.json().catch(() => ({}));
      if (res.status === 403 || json.locked) {
        const reqPlan: PlanTier =
          json.requiredPlan || getRequiredPlanForLearningResource(resourceType);
        return {
          ok: false,
          locked: true,
          requiredPlan: reqPlan,
          requiredPlanDisplay: json.requiredPlanDisplay || getPlanDisplayName(reqPlan),
          currentPlan: json.currentPlan || 'Free',
          currentPlanDisplay: json.currentPlanDisplay || 'Free Plan',
          benefits: Array.isArray(json.benefits) ? json.benefits : [],
          message: json.message || `Upgrade to ${getPlanDisplayName(reqPlan)} to unlock this resource.`,
        };
      }

      if (!res.ok) {
        return {
          ok: false,
          message: json.message || 'Unable to load resource.',
        };
      }

      return {
        ok: true,
        isAvailable: json.isAvailable !== false,
        requiredPlan: json.requiredPlan,
        currentPlan: json.currentPlan,
        data: json.data as T,
      };
    } catch {
      return {
        ok: false,
        message: 'Network error while verifying resource access.',
      };
    }
  }

  /**
   * Saves activity-based chapter progress to Supabase & returns updated ChapterActivityProgress
   */
  static async saveChapterProgress(payload: {
    subjectId: string;
    moduleId: string;
    chapterId: string;
    videoWatched?: boolean;
    videoProgressPct?: number;
    materialCompleted?: boolean;
    revisionCompleted?: boolean;
    pyqPracticed?: boolean;
    mcqPracticed?: boolean;
    mcqBestScore?: number;
    mcqTotalMarks?: number;
  }): Promise<ChapterActivityProgress | null> {
    try {
      const res = await apiClient.put<{ success: boolean; data: ChapterActivityProgress }>(
        '/learning-space/progress',
        payload
      );
      return res?.data || null;
    } catch {
      return null;
    }
  }

  static saveSubjectData(data: SubjectDetailedData): void {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${data.subjectId}`, JSON.stringify(data));
    } catch {
      console.warn('Unable to persist learning space data');
    }
  }

  static updateTopic(subjectId: string, moduleId: string, updatedTopic: TopicItem): void {
    try {
      const stored = localStorage.getItem(`${STORAGE_PREFIX}${subjectId}`);
      if (stored) {
        const data: SubjectDetailedData = JSON.parse(stored);
        const moduleIndex = data.modules.findIndex((m) => m.id === moduleId);
        if (moduleIndex !== -1) {
          const topicIndex = data.modules[moduleIndex].topics.findIndex(
            (t) => t.id === updatedTopic.id
          );
          if (topicIndex !== -1) {
            data.modules[moduleIndex].topics[topicIndex] = updatedTopic;
            this.saveSubjectData(data);
          }
        }
      }
    } catch {
      console.warn('Failed to update topic');
    }
  }

  static recordQuizAttempt(
    topicId: string,
    score: number,
    totalMarks: number,
    correctCount: number,
    wrongCount: number
  ): void {
    try {
      const historyKey = `notutorr_quiz_history_${topicId}`;
      localStorage.setItem(
        historyKey,
        JSON.stringify({
          score,
          totalMarks,
          correctCount,
          wrongCount,
          attemptedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore
    }
  }

  // ============================================================================
  // ADMIN API METHODS
  // ============================================================================

  static async adminListSubjects() {
    const res = await apiClient.get<{ success: boolean; data: any[] }>('/learning-space/admin/subjects');
    return res.data || [];
  }

  static async adminGetSubjectTree(subjectId: string) {
    const res = await apiClient.get<{ success: boolean; data: any }>(
      `/learning-space/admin/subjects/${encodeURIComponent(subjectId)}`
    );
    return res.data;
  }

  static async adminSaveSubject(payload: any) {
    return apiClient.post<{ success: boolean; id: string }>('/learning-space/admin/subjects', payload);
  }

  static async adminDeleteSubject(subjectId: string) {
    return apiClient.delete<{ success: boolean }>(`/learning-space/admin/subjects/${encodeURIComponent(subjectId)}`);
  }

  static async adminSaveModule(payload: any) {
    return apiClient.post<{ success: boolean; id: string }>('/learning-space/admin/modules', payload);
  }

  static async adminReorderModules(orderedIds: string[]) {
    return apiClient.put<{ success: boolean }>('/learning-space/admin/modules/reorder', { orderedIds });
  }

  static async adminDeleteModule(moduleId: string) {
    return apiClient.delete<{ success: boolean }>(`/learning-space/admin/modules/${encodeURIComponent(moduleId)}`);
  }

  static async adminSaveChapter(payload: any) {
    return apiClient.post<{ success: boolean; id: string }>('/learning-space/admin/chapters', payload);
  }

  static async adminReorderChapters(orderedIds: string[]) {
    return apiClient.put<{ success: boolean }>('/learning-space/admin/chapters/reorder', { orderedIds });
  }

  static async adminDeleteChapter(chapterId: string) {
    return apiClient.delete<{ success: boolean }>(`/learning-space/admin/chapters/${encodeURIComponent(chapterId)}`);
  }

  static async adminSaveResource(
    chapterId: string,
    resourceType: ResourceTypeKey,
    payload: { requiredPlan: PlanTier; isAvailable: boolean; payload: any }
  ) {
    return apiClient.put<{ success: boolean }>(
      `/learning-space/admin/chapters/${encodeURIComponent(chapterId)}/resources/${encodeURIComponent(resourceType)}`,
      payload
    );
  }

  static async adminUpdateSubjectToggles(
    subjectId: string,
    resourceToggles: Partial<Record<ResourceTypeKey, boolean>>
  ) {
    return apiClient.put<{ success: boolean; resourceToggles: Record<ResourceTypeKey, boolean> }>(
      `/learning-space/admin/subjects/${encodeURIComponent(subjectId)}/toggles`,
      { resourceToggles }
    );
  }

  static async adminUpdateChapterToggles(
    chapterId: string,
    resourceToggles: Partial<Record<ResourceTypeKey, boolean>>
  ) {
    return apiClient.put<{ success: boolean; resourceToggles: Record<ResourceTypeKey, boolean> }>(
      `/learning-space/admin/chapters/${encodeURIComponent(chapterId)}/toggles`,
      { resourceToggles }
    );
  }

  static async adminGetAnalytics() {
    const res = await apiClient.get<{ success: boolean; data: { totalLearners: number; subjects: any[] } }>(
      '/learning-space/admin/analytics'
    );
    return res.data || { totalLearners: 0, subjects: [] };
  }
}
