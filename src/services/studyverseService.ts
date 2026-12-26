import {
  ADMIN_TOKEN_KEY,
  STUDENT_TOKEN_KEY,
  isNativeMobilePlatform,
  resolveApiUrl,
} from './apiClient';
import type {
  AchievementBadge,
  ActiveStudySession,
  DailyMotivationItem,
  LeaderboardResponse,
  PomodoroMode,
  PomodoroSessionRecord,
  RoomAnalyticsData,
  RoomChatMessage,
  RoomParticipantSummary,
  StudentJourneySummary,
  StudyActivityMode,
  StudyRoom,
  StudySessionRecord,
  StudyVerseAnnouncement,
  StudyVerseOverviewPayload,
  StudyVerseSettings,
} from '../types/studyverse';

function getStudentHeaders(): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem(STUDENT_TOKEN_KEY) || '' : '';
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function getAdminHeaders(): Record<string, string> {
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
      ...(isAdmin ? getAdminHeaders() : getStudentHeaders()),
      ...(init.headers || {}),
    },
  });
  const json = await res.json().catch(() => ({ success: false, message: `HTTP ${res.status}` }));
  if (!res.ok || json.success === false) {
    const err = new Error(json.message || json.error || `Request failed (${res.status})`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return json;
}

export interface PersistedPomodoroState {
  mode: PomodoroMode;
  customMinutes: number;
  plannedMinutes: number;
  remainingSeconds: number;
  status: 'idle' | 'running' | 'paused';
  endTimeMs: number | null;
  cycleNumber: number; // 1..4
  autoTransition: boolean;
  audioEnabled: boolean;
  linkedRoomId: string | null;
}

const POMODORO_STORAGE_KEY = 'notutorr_studyverse_pomodoro_v1';

export function getModeDefaultMinutes(mode: PomodoroMode, customMinutes = 30): number {
  switch (mode) {
    case 'short_break':
      return 5;
    case 'long_break':
      return 15;
    case 'custom':
      return Math.max(1, Math.min(180, customMinutes || 30));
    case 'pomodoro':
    default:
      return 25;
  }
}

export function loadPersistedPomodoroState(): PersistedPomodoroState {
  const fallback: PersistedPomodoroState = {
    mode: 'pomodoro',
    customMinutes: 30,
    plannedMinutes: 25,
    remainingSeconds: 25 * 60,
    status: 'idle',
    endTimeMs: null,
    cycleNumber: 1,
    autoTransition: true,
    audioEnabled: true,
    linkedRoomId: null,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(POMODORO_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedPomodoroState>;
    const merged: PersistedPomodoroState = { ...fallback, ...parsed };
    if (merged.status === 'running' && merged.endTimeMs) {
      const left = Math.max(0, Math.ceil((merged.endTimeMs - Date.now()) / 1000));
      merged.remainingSeconds = left;
    }
    return merged;
  } catch {
    return fallback;
  }
}

export function savePersistedPomodoroState(state: PersistedPomodoroState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(POMODORO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // non-fatal
  }
}

export const studyverseService = {
  async getOverview(): Promise<StudyVerseOverviewPayload> {
    const res = await apiJson<{ data: StudyVerseOverviewPayload }>('/api/studyverse/overview');
    return res.data;
  },

  async enterRoom(
    roomId: string,
    payload: {
      subject: string;
      bookName: string;
      activityMode: StudyActivityMode;
      displayName?: string;
      stateName?: string;
    }
  ): Promise<ActiveStudySession> {
    const res = await apiJson<{ data: ActiveStudySession }>(`/api/studyverse/rooms/${encodeURIComponent(roomId)}/enter`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async heartbeatSession(
    sessionId: string,
    payload: { isInactive: boolean; subject?: string; bookName?: string; activityMode?: StudyActivityMode }
  ): Promise<ActiveStudySession> {
    const res = await apiJson<{ data: ActiveStudySession }>(`/api/studyverse/sessions/${encodeURIComponent(sessionId)}/heartbeat`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async exitSession(sessionId: string, pomodoroCycles: number): Promise<StudySessionRecord | null> {
    const res = await apiJson<{ data: StudySessionRecord | null }>(`/api/studyverse/sessions/${encodeURIComponent(sessionId)}/exit`, {
      method: 'POST',
      body: JSON.stringify({ pomodoroCycles }),
    });
    return res.data;
  },

  async getRoomParticipants(roomId: string): Promise<RoomParticipantSummary[]> {
    const res = await apiJson<{ data: RoomParticipantSummary[] }>(`/api/studyverse/rooms/${encodeURIComponent(roomId)}/participants`);
    return res.data || [];
  },

  async getRoomAnalytics(roomId: string): Promise<RoomAnalyticsData> {
    const res = await apiJson<{ data: RoomAnalyticsData }>(`/api/studyverse/rooms/${encodeURIComponent(roomId)}/analytics`);
    return res.data;
  },

  async joinRoomChat(roomId: string): Promise<void> {
    await apiJson(`/api/studyverse/rooms/${encodeURIComponent(roomId)}/chat/join`, { method: 'POST', body: '{}' });
  },

  async getRoomChat(roomId: string, limit = 40, before?: string): Promise<{ messages: RoomChatMessage[]; hasMore: boolean }> {
    const qs = new URLSearchParams({ limit: String(limit) });
    if (before) qs.set('before', before);
    const res = await apiJson<{ data: { messages: RoomChatMessage[]; hasMore: boolean } }>(
      `/api/studyverse/rooms/${encodeURIComponent(roomId)}/chat?${qs.toString()}`
    );
    return res.data;
  },

  async postRoomChat(roomId: string, content: string, replyToId?: string | null): Promise<RoomChatMessage> {
    const res = await apiJson<{ data: RoomChatMessage }>(`/api/studyverse/rooms/${encodeURIComponent(roomId)}/chat`, {
      method: 'POST',
      body: JSON.stringify({ content, replyToId: replyToId || null }),
    });
    return res.data;
  },

  async reactToMessage(messageId: string, emoji: string) {
    const res = await apiJson<{ data: RoomChatMessage['reactions'] }>(`/api/studyverse/chat/${encodeURIComponent(messageId)}/react`, {
      method: 'POST',
      body: JSON.stringify({ emoji }),
    });
    return res.data;
  },

  async reportMessage(roomId: string, messageId: string, reason: string) {
    await apiJson(`/api/studyverse/chat/${encodeURIComponent(messageId)}/report`, {
      method: 'POST',
      body: JSON.stringify({ roomId, reason }),
    });
  },

  async muteOrBlockUser(roomId: string, targetStudentId: string, blockType: 'mute' | 'block', enable = true) {
    await apiJson('/api/studyverse/chat/mute', {
      method: 'POST',
      body: JSON.stringify({ roomId, targetStudentId, blockType, enable }),
    });
  },

  async completePomodoro(payload: {
    roomId?: string | null;
    mode: PomodoroMode;
    plannedMinutes: number;
    completedMinutes: number;
    cycleNumber: number;
  }): Promise<PomodoroSessionRecord> {
    const res = await apiJson<{ data: PomodoroSessionRecord }>('/api/studyverse/pomodoro/complete', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async toggleMotivationFavorite(motivationId: string): Promise<boolean> {
    const res = await apiJson<{ isFavorite: boolean }>(`/api/studyverse/motivations/${encodeURIComponent(motivationId)}/favorite`, {
      method: 'POST',
      body: '{}',
    });
    return res.isFavorite;
  },

  async getJourney(): Promise<StudentJourneySummary> {
    const res = await apiJson<{ data: StudentJourneySummary }>('/api/studyverse/journey');
    return res.data;
  },

  async getBadges(): Promise<AchievementBadge[]> {
    const res = await apiJson<{ data: AchievementBadge[] }>('/api/studyverse/badges');
    return res.data || [];
  },

  async getLeaderboard(period: 'daily' | 'weekly' | 'monthly'): Promise<LeaderboardResponse> {
    const res = await apiJson<{ data: LeaderboardResponse }>(`/api/studyverse/leaderboard?period=${period}`);
    return res.data;
  },

  async updatePrivacy(payload: { showOnLeaderboard: boolean; displayAlias: string; stateName: string }): Promise<void> {
    await apiJson('/api/studyverse/privacy', { method: 'PUT', body: JSON.stringify(payload) });
  },

  subscribeStream(
    handlers: {
      roomId?: string;
      onCommunityStats?: (payload: any) => void;
      onChatMessage?: (msg: RoomChatMessage) => void;
      onChatReaction?: (payload: { messageId: string; reactions: RoomChatMessage['reactions'] }) => void;
      onChatModerated?: (payload: any) => void;
    }
  ): () => void {
    if (typeof window === 'undefined' || typeof EventSource === 'undefined') return () => {};
    const qs = new URLSearchParams();
    if (handlers.roomId) qs.set('roomId', handlers.roomId);
    const tok = localStorage.getItem(STUDENT_TOKEN_KEY) || '';
    if (tok) qs.set('token', tok);
    const es = new EventSource(resolveApiUrl(`/api/studyverse/stream?${qs.toString()}`), {
      withCredentials: !isNativeMobilePlatform(),
    });
    if (handlers.onCommunityStats) {
      es.addEventListener('community_stats', (ev: any) => {
        try {
          handlers.onCommunityStats!(JSON.parse(ev.data));
        } catch {}
      });
    }
    if (handlers.onChatMessage) {
      es.addEventListener('chat_message', (ev: any) => {
        try {
          handlers.onChatMessage!(JSON.parse(ev.data));
        } catch {}
      });
    }
    if (handlers.onChatReaction) {
      es.addEventListener('chat_reaction', (ev: any) => {
        try {
          handlers.onChatReaction!(JSON.parse(ev.data));
        } catch {}
      });
    }
    if (handlers.onChatModerated) {
      es.addEventListener('chat_moderated', (ev: any) => {
        try {
          handlers.onChatModerated!(JSON.parse(ev.data));
        } catch {}
      });
    }
    return () => {
      try {
        es.close();
      } catch {}
    };
  },

  // Admin APIs
  async getAdminOverview() {
    const res = await apiJson<{ data: any }>('/api/studyverse/admin/overview', {}, true);
    return res.data;
  },
  async updateSettings(patch: Partial<StudyVerseSettings>) {
    const res = await apiJson<{ data: StudyVerseSettings }>('/api/studyverse/admin/settings', { method: 'PUT', body: JSON.stringify(patch) }, true);
    return res.data;
  },
  async saveRoom(room: Partial<StudyRoom>) {
    const res = await apiJson<{ data: StudyRoom }>('/api/studyverse/admin/rooms', { method: 'POST', body: JSON.stringify(room) }, true);
    return res.data;
  },
  async deleteRoom(roomId: string) {
    await apiJson(`/api/studyverse/admin/rooms/${encodeURIComponent(roomId)}`, { method: 'DELETE' }, true);
  },
  async saveMotivation(mot: Partial<DailyMotivationItem>) {
    const res = await apiJson<{ data: DailyMotivationItem }>('/api/studyverse/admin/motivations', { method: 'POST', body: JSON.stringify(mot) }, true);
    return res.data;
  },
  async deleteMotivation(id: string) {
    await apiJson(`/api/studyverse/admin/motivations/${encodeURIComponent(id)}`, { method: 'DELETE' }, true);
  },
  async saveBadge(badge: any) {
    await apiJson('/api/studyverse/admin/badges', { method: 'POST', body: JSON.stringify(badge) }, true);
  },
  async saveAnnouncement(ann: Partial<StudyVerseAnnouncement>) {
    const res = await apiJson<{ data: StudyVerseAnnouncement }>('/api/studyverse/admin/announcements', { method: 'POST', body: JSON.stringify(ann) }, true);
    return res.data;
  },
  async moderateMessage(messageId: string, action: 'delete' | 'pin' | 'unpin') {
    await apiJson(`/api/studyverse/admin/chat/${encodeURIComponent(messageId)}/moderate`, { method: 'POST', body: JSON.stringify({ action }) }, true);
  },
  async resolveReport(reportId: string, status: 'resolved' | 'dismissed', adminNote = '', deleteMessage = false) {
    await apiJson(`/api/studyverse/admin/reports/${encodeURIComponent(reportId)}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ status, adminNote, deleteMessage }),
    }, true);
  },
  async kickParticipant(sessionId: string) {
    await apiJson(`/api/studyverse/admin/participants/${encodeURIComponent(sessionId)}`, { method: 'DELETE' }, true);
  },
};
