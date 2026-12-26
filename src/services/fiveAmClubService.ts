import {
  ADMIN_TOKEN_KEY,
  STUDENT_TOKEN_KEY,
  isNativeMobilePlatform,
  resolveApiUrl,
} from './apiClient';
import type {
  ClubDashboardPayload,
  RevisionSubject,
  RevisionTopic,
  LeaderboardEntry,
} from '../types/fiveAmClub';

function getStudentHeaders(): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem(STUDENT_TOKEN_KEY) || '' : '';
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function getFiveAmAdminHeaders(): Record<string, string> {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem(ADMIN_TOKEN_KEY) ||
        sessionStorage.getItem('admin_token') ||
        localStorage.getItem('admin_token') ||
        ''
      : '';
  const adminRole =
    typeof window !== 'undefined' ? localStorage.getItem('notutorr_admin_role') || 'Super Admin' : 'Super Admin';
  return {
    'Content-Type': 'application/json',
    'X-Admin-Role': adminRole,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function apiJson<T = any>(path: string, init: RequestInit = {}, isAdmin = false): Promise<T> {
  const res = await fetch(resolveApiUrl(path), {
    ...init,
    credentials: isNativeMobilePlatform() ? 'omit' : 'include',
    cache: !init.method || init.method === 'GET' ? 'no-store' : undefined,
    headers: {
      ...(isAdmin ? getFiveAmAdminHeaders() : getStudentHeaders()),
      ...(init.headers || {}),
    },
  });
  const json = await res.json().catch(() => ({ success: false, error: `HTTP ${res.status}` }));
  if (!res.ok || json.success === false) {
    const err = new Error(json.error || json.message || `Request failed (${res.status})`) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  return json;
}

export const fiveAmClubService = {
  // Dashboard & Squads
  getDashboard: async (): Promise<ClubDashboardPayload> => {
    const res = await apiJson<{ success: boolean; data: ClubDashboardPayload }>('/api/five-am-club/dashboard');
    return res.data;
  },
  joinSquad: (squadId: string) =>
    apiJson('/api/five-am-club/squads/join', { method: 'POST', body: JSON.stringify({ squadId }) }),
  checkin: (squadId?: string) =>
    apiJson('/api/five-am-club/squads/checkin', { method: 'POST', body: JSON.stringify({ squadId }) }),
  toggleMission: (missionId: string) =>
    apiJson(`/api/five-am-club/missions/${encodeURIComponent(missionId)}/complete`, { method: 'POST', body: '{}' }),

  // Routine
  getRoutine: () => apiJson('/api/five-am-club/routine'),
  saveRoutine: (payload: any) =>
    apiJson('/api/five-am-club/routine', { method: 'PUT', body: JSON.stringify(payload) }),

  // Wellness
  updateWellnessPreferences: (payload: any) =>
    apiJson('/api/five-am-club/wellness/preferences', { method: 'PUT', body: JSON.stringify(payload) }),
  toggleWellnessActivity: (activityKey: string, durationMinutes = 0) =>
    apiJson('/api/five-am-club/wellness/complete', {
      method: 'POST',
      body: JSON.stringify({ activityKey, durationMinutes }),
    }),
  dismissWellnessToday: () =>
    apiJson('/api/five-am-club/wellness/dismiss', { method: 'POST', body: '{}' }),
  logWellnessReminderEvent: (reminderType: string, actionTaken: string) =>
    apiJson('/api/five-am-club/wellness/reminder-event', {
      method: 'POST',
      body: JSON.stringify({ reminderType, actionTaken }),
    }),

  // Unified Revision Studio
  getSubjects: async (examId = 'UPSC'): Promise<RevisionSubject[]> => {
    const res = await apiJson<{ success: boolean; data: RevisionSubject[] }>(
      `/api/five-am-club/revision/subjects?examId=${encodeURIComponent(examId)}`
    );
    return res.data;
  },
  getTopics: async (subjectId?: string): Promise<RevisionTopic[]> => {
    const q = subjectId ? `?subjectId=${encodeURIComponent(subjectId)}` : '';
    const res = await apiJson<{ success: boolean; data: RevisionTopic[] }>(`/api/five-am-club/revision/topics${q}`);
    return res.data;
  },
  getTopicWorkspace: (topicId: string) =>
    apiJson(`/api/five-am-club/revision/topic/${encodeURIComponent(topicId)}`),
  aiGenerateTopicNotes: (topicId: string) =>
    apiJson('/api/five-am-club/revision/ai-generate', { method: 'POST', body: JSON.stringify({ topicId }) }),
  reviewFlashcard: (payload: { flashcardId: string; topicId: string; rating?: string; bookmarked?: boolean }) =>
    apiJson('/api/five-am-club/revision/flashcards/review', { method: 'POST', body: JSON.stringify(payload) }),
  startSession: (payload: { subjectId: string; topicId: string; techniqueSlug: string }) =>
    apiJson('/api/five-am-club/revision/sessions/start', { method: 'POST', body: JSON.stringify(payload) }),
  logSessionEvent: (sessionId: string, eventType: string) =>
    apiJson('/api/five-am-club/revision/sessions/event', {
      method: 'POST',
      body: JSON.stringify({ sessionId, eventType }),
    }),
  finishSession: (payload: {
    sessionId?: string | null;
    subjectId: string;
    topicId: string;
    activeSeconds: number;
    pausedSeconds: number;
    techniqueSlug: string;
    markAsRevised: boolean;
    mcqScore?: number;
    mcqTotal?: number;
  }) => apiJson('/api/five-am-club/revision/sessions/finish', { method: 'POST', body: JSON.stringify(payload) }),
  recordMcqAttempt: (payload: { topicId: string; subjectId: string; score: number; total: number }) =>
    apiJson('/api/five-am-club/revision/mcq-attempt', { method: 'POST', body: JSON.stringify(payload) }),
  saveTechniqueSession: (payload: { topicId: string; techniqueId: string; notesText: string }) =>
    apiJson('/api/five-am-club/revision/technique-session', { method: 'POST', body: JSON.stringify(payload) }),
  rescheduleRevision: (scheduleId: string, scheduledDate: string) =>
    apiJson(`/api/five-am-club/revision/schedule/${encodeURIComponent(scheduleId)}/reschedule`, {
      method: 'POST',
      body: JSON.stringify({ scheduledDate }),
    }),
  toggleRevisionPlan: (topicId: string, subjectId: string) =>
    apiJson(`/api/five-am-club/revision/topic/${encodeURIComponent(topicId)}/toggle-plan`, {
      method: 'POST',
      body: JSON.stringify({ subjectId }),
    }),
  getRevisionAnalytics: () => apiJson('/api/five-am-club/revision/analytics'),

  // Hero Project & Leaderboard
  getHeroProject: () => apiJson('/api/five-am-club/hero'),
  claimHeroGift: (payload: any) =>
    apiJson('/api/five-am-club/hero/claim-gift', { method: 'POST', body: JSON.stringify(payload) }),
  getLeaderboard: async (scope: 'all-india' | 'state' | 'squad', filter?: string): Promise<LeaderboardEntry[]> => {
    const params = new URLSearchParams({ scope });
    if (scope === 'state' && filter) params.set('state', filter);
    if (scope === 'squad' && filter) params.set('squadId', filter);
    const res = await apiJson<{ success: boolean; data: LeaderboardEntry[] }>(
      `/api/five-am-club/leaderboard?${params.toString()}`
    );
    return res.data;
  },

  // Admin APIs
  adminGetOverview: () => apiJson('/api/five-am-club/admin/overview', {}, true),
  adminUpdateSettings: (payload: any) =>
    apiJson('/api/five-am-club/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }, true),
  adminUploadImage: (dataUrl: string, filename: string) =>
    apiJson('/api/five-am-club/admin/upload-image', { method: 'POST', body: JSON.stringify({ dataUrl, filename }) }, true),
  adminCreateBanner: (payload: any) =>
    apiJson('/api/five-am-club/admin/banners', { method: 'POST', body: JSON.stringify(payload) }, true),
  adminUpdateBanner: (id: string, payload: any) =>
    apiJson(`/api/five-am-club/admin/banners/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }, true),
  adminDeleteBanner: (id: string) =>
    apiJson(`/api/five-am-club/admin/banners/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),
  adminUpdateSquad: (id: string, payload: any) =>
    apiJson(`/api/five-am-club/admin/squads/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }, true),
  adminGetMissions: () => apiJson('/api/five-am-club/admin/missions', {}, true),
  adminCreateMission: (payload: any) =>
    apiJson('/api/five-am-club/admin/missions', { method: 'POST', body: JSON.stringify(payload) }, true),
  adminUpdateMission: (id: string, payload: any) =>
    apiJson(`/api/five-am-club/admin/missions/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }, true),
  adminDeleteMission: (id: string) =>
    apiJson(`/api/five-am-club/admin/missions/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),
  adminGetWellness: () => apiJson('/api/five-am-club/admin/wellness', {}, true),
  adminUpdateWellnessActivity: (id: string, payload: any) =>
    apiJson(`/api/five-am-club/admin/wellness/activity/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }, true),
  adminGetRevisionContent: () => apiJson('/api/five-am-club/admin/revision/content', {}, true),
  adminCreateSubject: (payload: any) =>
    apiJson('/api/five-am-club/admin/revision/subjects', { method: 'POST', body: JSON.stringify(payload) }, true),
  adminCreateTopic: (payload: any) =>
    apiJson('/api/five-am-club/admin/revision/topics', { method: 'POST', body: JSON.stringify(payload) }, true),
  adminSaveTopicContent: (topicId: string, payload: any) =>
    apiJson(`/api/five-am-club/admin/revision/content/${encodeURIComponent(topicId)}`, { method: 'PUT', body: JSON.stringify(payload) }, true),
  adminCreateFlashcard: (payload: any) =>
    apiJson('/api/five-am-club/admin/revision/flashcards', { method: 'POST', body: JSON.stringify(payload) }, true),
  adminDeleteFlashcard: (id: string) =>
    apiJson(`/api/five-am-club/admin/revision/flashcards/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),
  adminUpdateTechnique: (id: string, payload: any) =>
    apiJson(`/api/five-am-club/admin/revision/techniques/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }, true),
  adminUpdateGiftClaim: (id: string, payload: any) =>
    apiJson(`/api/five-am-club/admin/hero/gift-claims/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }, true),
  adminGetRoles: () => apiJson('/api/five-am-club/admin/roles', {}, true),
  adminSaveRole: (payload: any) =>
    apiJson('/api/five-am-club/admin/roles', { method: 'PUT', body: JSON.stringify(payload) }, true),
};
