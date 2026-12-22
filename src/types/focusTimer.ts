export type FocusSessionPhase = 'study' | 'short_break' | 'long_break';

export interface FocusTimerPreset {
  id: string;
  label: string;
  studyMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  isPublished: boolean;
  isSystemDefault?: boolean;
}

export interface FocusTimerSettings {
  studyHours: number; // 0-5
  studyMinutes: number; // 0-59 (total >= 1 min)
  shortBreakMinutes: number; // 1-30
  longBreakMinutes: number; // 1-60
  sessionsBeforeLongBreak: number; // 2-6
  totalSessions: number; // 1-24
  isIndefinite: boolean;
  autoTransition: boolean;
  soundEnabled: boolean;
  browserNotificationsEnabled: boolean;
  activePresetId: string;
}

export interface FocusTimerDurationLimits {
  minStudyMinutes: number;
  maxStudyMinutes: number;
  minShortBreakMinutes: number;
  maxShortBreakMinutes: number;
  minLongBreakMinutes: number;
  maxLongBreakMinutes: number;
}

export interface FocusTimerAdminConfig {
  id: string;
  isEnabled: boolean;
  allowStudentCustomization: boolean;
  defaultSettings: FocusTimerSettings;
  durationLimits: FocusTimerDurationLimits;
  presets: FocusTimerPreset[];
  updatedAt: string;
}

export interface FocusSessionRecord {
  id: string;
  userId: string;
  sessionType: FocusSessionPhase;
  startedAt: string;
  endedAt: string;
  actualFocusedSeconds: number;
  completionStatus: 'completed' | 'skipped';
  sessionDate: string; // YYYY-MM-DD
}

export interface FocusTimerDailySummary {
  todayFocusedSeconds: number;
  todayCompletedSessions: number;
  todayBreaksTaken: number;
  totalFocusedSeconds: number;
  totalCompletedSessions: number;
  totalBreaksTaken: number;
}

export interface FocusTimerRuntimePayload {
  adminConfig: FocusTimerAdminConfig;
  userSettings: FocusTimerSettings;
  summary: FocusTimerDailySummary;
  recentHistory: FocusSessionRecord[];
}
