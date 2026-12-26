export type StudyVerseTabId =
  | 'dashboard'
  | 'study-rooms'
  | 'my-routine'
  | 'revision-studio'
  | 'leaderboard'
  | 'hall-of-heroes'
  | 'wellness';

export type StudyRoomStatus = 'Live' | 'Upcoming' | 'Completed';

export type StudyActivityMode = 'reading' | 'writing' | 'revising';

export type StudySubject =
  | 'Polity'
  | 'History'
  | 'Geography'
  | 'Economy'
  | 'Environment'
  | 'Science & Technology'
  | 'Ethics'
  | 'International Relations'
  | 'Current Affairs'
  | 'Other';

export const STUDYVERSE_SUBJECTS: StudySubject[] = [
  'Polity',
  'History',
  'Geography',
  'Economy',
  'Environment',
  'Science & Technology',
  'Ethics',
  'International Relations',
  'Current Affairs',
  'Other',
];

export type StudyVersePlanTier = 'Free' | 'Basic' | 'Pro' | 'Premium';

export interface StudyVerseEntitlements {
  planTier: StudyVersePlanTier;
  canViewDashboard: boolean;
  canJoinRooms: boolean;
  canUseGroupChat: boolean;
  canUsePomodoro: boolean;
  canViewAnalytics: boolean;
  canViewLeaderboard: boolean;
  maxDailyRoomSessions: number;
}

export interface StudyRoom {
  id: string;
  slug: string;
  roomOrder: number;
  name: string;
  tagline: string;
  description: string;
  startTimeIst: string; // HH:mm 24h IST e.g. '04:00'
  endTimeIst: string;   // HH:mm 24h IST e.g. '06:00' or '02:00'
  scheduleLabel: string; // e.g. '04:00 AM – 06:00 AM IST'
  artworkUrl: string;
  accentGradient: string;
  themeColor: string;
  iconName: string;
  crossesMidnight: boolean;
  isDefault: boolean;
  isEnabled: boolean;
  maxCapacity: number;
  // Computed dynamically on server in Asia/Kolkata
  status: StudyRoomStatus;
  liveParticipantCount: number;
  totalCompletedHours: number;
}

export interface LiveCommunityStats {
  totalStudying: number;
  readingCount: number;
  writingCount: number;
  revisingCount: number;
  statesCount: number;
  activeStates: string[];
  istTimeLabel: string;
  istDate: string;
}

export interface RoomParticipantSummary {
  studentId: string;
  displayName: string;
  avatarUrl?: string;
  stateName?: string;
  subject: string;
  bookName?: string;
  activityMode: StudyActivityMode;
  startedAt: string;
  elapsedMinutes: number;
  isInactivePaused: boolean;
}

export interface ActiveStudySession {
  id: string;
  roomId: string;
  roomName: string;
  studentId: string;
  subject: StudySubject | string;
  bookName: string;
  activityMode: StudyActivityMode;
  status: 'active' | 'paused';
  startedAt: string;
  lastHeartbeatAt: string;
  validatedSeconds: number;
  isInactivePaused: boolean;
}

export interface StudySessionRecord {
  id: string;
  roomId: string;
  roomName: string;
  studentId: string;
  subject: string;
  bookName: string;
  activityMode: StudyActivityMode;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  pomodoroCycles: number;
  validationStatus: 'validated' | 'partial' | 'capped';
  sessionDateIst: string;
}

export interface RoomChatReaction {
  emoji: string;
  count: number;
  reactedByMe: boolean;
}

export interface RoomChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  senderRole?: 'student' | 'admin' | 'system';
  messageType: 'text' | 'join' | 'leave' | 'system';
  content: string;
  replyToId?: string | null;
  replyPreview?: {
    senderName: string;
    content: string;
  } | null;
  reactions: RoomChatReaction[];
  isPinned?: boolean;
  isDeleted?: boolean;
  createdAt: string;
}

export interface ChatModerationReport {
  id: string;
  roomId: string;
  roomName?: string;
  messageId: string;
  messageContent?: string;
  messageSenderId?: string;
  messageSenderName?: string;
  reporterId: string;
  reporterName?: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  adminNote?: string;
  createdAt: string;
}

export type PomodoroMode = 'pomodoro' | 'short_break' | 'long_break' | 'custom';

export interface PomodoroSessionRecord {
  id: string;
  studentId: string;
  roomId?: string | null;
  mode: PomodoroMode;
  plannedMinutes: number;
  completedMinutes: number;
  cycleNumber: number;
  completedAt: string;
}

export interface DailyMotivationItem {
  id: string;
  title: string;
  quote: string;
  author: string;
  theme:
    | 'UPSC Preparation'
    | 'Discipline'
    | 'Consistency'
    | 'Public Service'
    | 'Leadership'
    | 'Resilience'
    | 'Time Management';
  imageUrl: string;
  scheduledDateIst?: string | null;
  isActive: boolean;
  isFavorite?: boolean;
}

export interface StudentJourneySummary {
  todayHours: number;
  weeklyHours: number;
  monthlyHours: number;
  totalHours: number;
  currentStreakDays: number;
  longestStreakDays: number;
  totalCompletedSessions: number;
  totalPomodoroCycles: number;
  subjectBreakdown: Array<{ subject: string; minutes: number; percentage: number }>;
  roomParticipationHistory: Array<{
    roomId: string;
    roomName: string;
    sessions: number;
    totalMinutes: number;
    lastStudiedAt: string;
  }>;
  weeklyDailyHours: Array<{ dateIst: string; label: string; minutes: number }>;
  heatmapDays: Array<{ dateIst: string; minutes: number; level: 0 | 1 | 2 | 3 | 4 }>;
  recentSessions: StudySessionRecord[];
}

export interface LeaderboardEntry {
  rank: number;
  studentId: string;
  displayName: string;
  stateName: string;
  studyHours: number;
  sessionsCount: number;
  streakDays: number;
  consistencyScore: number;
  isCurrentUser: boolean;
}

export interface LeaderboardResponse {
  period: 'daily' | 'weekly' | 'monthly';
  entries: LeaderboardEntry[];
  stateParticipation: Array<{ stateName: string; aspirantsCount: number; totalHours: number }>;
  myPrivacy: {
    showOnLeaderboard: boolean;
    displayAlias: string;
    stateName: string;
  };
}

export interface AchievementBadge {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: 'consistency' | 'hours' | 'focus' | 'milestone';
  iconName: string;
  targetValue: number;
  unit: string;
  accentColor: string;
  currentProgress: number;
  unlocked: boolean;
  unlockedAt?: string | null;
}

export interface RoomAnalyticsData {
  room: StudyRoom;
  totalParticipantsAllTime: number;
  currentActiveParticipants: number;
  totalStudyHours: number;
  averageSessionMinutes: number;
  dailyParticipation: Array<{ dateIst: string; label: string; participants: number; minutes: number }>;
  weeklyParticipation: Array<{ weekLabel: string; participants: number; hours: number }>;
  subjectDistribution: Array<{ subject: string; minutes: number; percentage: number }>;
  recentActivity: Array<{
    id: string;
    displayName: string;
    subject: string;
    durationMinutes: number;
    endedAt: string;
  }>;
  liveParticipants: RoomParticipantSummary[];
}

export interface StudyVerseAnnouncement {
  id: string;
  title: string;
  message: string;
  badgeText: string;
  isActive: boolean;
  createdAt: string;
}

export interface StudyVerseSettings {
  id: string;
  moduleEnabled: boolean;
  maintenanceMessage: string;
  inactivityTimeoutMinutes: number;
  maxSessionHoursPerEntry: number;
  leaderboardEnabled: boolean;
  publicChatEnabled: boolean;
  chatRateLimitSeconds: number;
  planPermissions: Record<
    StudyVersePlanTier,
    {
      canViewDashboard: boolean;
      canJoinRooms: boolean;
      canUseGroupChat: boolean;
      canUsePomodoro: boolean;
      canViewAnalytics: boolean;
      canViewLeaderboard: boolean;
      maxDailyRoomSessions: number;
    }
  >;
}

export interface StudyVerseOverviewPayload {
  settings: StudyVerseSettings;
  entitlements: StudyVerseEntitlements;
  communityStats: LiveCommunityStats;
  rooms: StudyRoom[];
  suggestedRoomId: string;
  activeSession: ActiveStudySession | null;
  motivations: DailyMotivationItem[];
  todayMotivationIndex: number;
  announcements: StudyVerseAnnouncement[];
  pomodoroHistory: PomodoroSessionRecord[];
  recentSessions: StudySessionRecord[];
  privacy: {
    showOnLeaderboard: boolean;
    displayAlias: string;
    stateName: string;
  };
  mutedUserIds: string[];
  blockedUserIds: string[];
}
