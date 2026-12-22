export interface ClubSettings {
  id: string;
  moduleEnabled: boolean;
  pageVisibility: {
    dashboard: boolean;
    routine: boolean;
    revisionStudio: boolean;
    leaderboard: boolean;
    heroProject: boolean;
  };
  navOrder: string[];
  dashboardSections: {
    heroBanner: boolean;
    progressSummary: boolean;
    morningLeague: boolean;
    todaysMission: boolean;
    quickRevision: boolean;
    heroProjectBanner: boolean;
    wellnessPopup: boolean;
  };
  heroRotationMode: 'active' | 'daily' | 'date';
  wellnessEnabled: boolean;
  defaultRevisionIntervalMin: number;
  defaultBreakDurationMin: number;
  postRevisionReminderEnabled: boolean;
  spacedIntervalsDays: number[];
  missedRevisionPolicy: 'reschedule_next_day' | 'keep_missed' | 'reset_interval';
}

export interface ClubSquad {
  id: string;
  name: string;
  slug: string;
  timeSlot: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  iconName: string;
  accentColor: string;
  capacity: number;
  leaderName: string;
  checkinWindowMinutes: number;
  isActive: boolean;
  displayOrder: number;
  liveActiveCount: number;
  totalMembersCount: number;
}

export interface ClubHeroBanner {
  id: string;
  title: string;
  imageUrl: string;
  quote: string;
  isActive: boolean;
  scheduledDate?: string | null;
  displayOrder: number;
}

export interface ClubMembership {
  studentId: string;
  squadId: string | null;
  wakeUpTime: string;
  revisionDurationMin: number;
  dailyRoutine: Array<{
    id: string;
    time: string;
    title: string;
    category: 'revision' | 'wellness' | 'mcq' | 'optional' | 'break';
    durationMin: number;
    completedToday?: boolean;
  }>;
  weeklyRoutine: Record<string, string[]>;
  privacyPublicLeaderboard: boolean;
  displayAlias: string;
  stateName: string;
}

export interface ClubMission {
  id: string;
  title: string;
  description: string;
  missionType: string;
  targetMinutes: number;
  targetCount: number;
  frequency: 'daily' | 'weekly';
  scheduledDate?: string | null;
  isPublished: boolean;
  displayOrder: number;
  completedToday: boolean;
  progressCount: number;
  completedAt?: string | null;
}

export interface WellnessActivity {
  id: string;
  activityKey: string;
  title: string;
  description: string;
  suggestedMinutes: number;
  iconName: string;
  isPublished: boolean;
  displayOrder: number;
  completedToday: boolean;
  completedAt?: string | null;
}

export interface WellnessPreferences {
  studentId: string;
  enabled: boolean;
  morningReminders: boolean;
  meditationReadingReminders: boolean;
  revisionIntervalMinutes: number;
  breakDurationMinutes: number;
  postRevisionReminders: boolean;
  weekendMode: boolean;
  browserNotifications: boolean;
  dismissedDate?: string | null;
}

export interface HeroMilestone {
  id: string;
  daysRequired: number;
  stageNumber: number;
  stageTitle: string;
  badgeName: string;
  badgeColor: string;
  description: string;
  rewardType: string;
  unlocked?: boolean;
}

export interface HeroProgress {
  studentId: string;
  currentStreakDays: number;
  longestStreakDays: number;
  totalValidDays: number;
  currentStageNumber: number;
  lastValidDate?: string | null;
  unlockedBadges: string[];
}

export interface HeroGiftClaim {
  id: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  milestoneDays: number;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  tShirtSize: string;
  status: 'pending' | 'verified' | 'dispatched' | 'delivered' | 'rejected';
  trackingNumber: string;
  adminNotes: string;
  claimedAt: string;
}

export interface RevisionSubject {
  id: string;
  examId: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  accentColor: string;
  displayOrder: number;
  isPublished: boolean;
  topicCount?: number;
  revisedCount?: number;
  totalSessions?: number;
  totalActiveSeconds?: number;
  masteryPercent?: number;
}

export interface RevisionTopic {
  id: string;
  subjectId: string;
  parentTopicId?: string | null;
  title: string;
  subtopicGroup: string;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedMinutes: number;
  displayOrder: number;
  isPublished: boolean;
  revisionCount: number;
  totalActiveSeconds: number;
  masteryPercent: number;
  isMarkedRevised: boolean;
  inRevisionPlan: boolean;
  lastRevisedAt?: string | null;
}

export interface RevisionContent {
  id: string;
  topicId: string;
  status: 'draft' | 'published' | 'archived';
  overview: string;
  notesMd: string;
  keyPoints: string[];
  mindMap: {
    center: string;
    branches: Array<{ title: string; items: string[] }>;
  };
  pyqs: Array<{ year: number; question: string; answer: string }>;
  mcqs: Array<{
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  oneMinSummary: string;
  memoryTriggers: string[];
  sourceReferences: string[];
  aiGenerated: boolean;
  reviewedBy: string;
  publishedAt?: string | null;
}

export interface RevisionFlashcard {
  id: string;
  topicId: string;
  frontText: string;
  backText: string;
  hint: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: string;
  displayOrder: number;
  rating?: 'known' | 'difficult' | 'again' | null;
  bookmarked?: boolean;
  reviewCount?: number;
}

export interface RevisionTechnique {
  id: string;
  slug: string;
  name: string;
  description: string;
  instructions: string[];
  exampleText: string;
  recommendedFor: string;
  isVisible: boolean;
  displayOrder: number;
}

export interface RevisionScheduleItem {
  id: string;
  topicId: string;
  topicTitle?: string;
  subjectName?: string;
  intervalDay: number;
  scheduledDate: string;
  status: 'upcoming' | 'completed' | 'missed' | 'rescheduled';
  performanceScore?: number | null;
}

export interface RevisionHistoryItem {
  id: string;
  subjectId: string;
  topicId: string;
  topicTitle?: string;
  subjectName?: string;
  activeSeconds: number;
  techniqueSlug: string;
  revisedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  studentId: string;
  displayName: string;
  stateName: string;
  squadId: string | null;
  squadName: string;
  currentStreakDays: number;
  totalValidDays: number;
  missionsCompleted: number;
  revisionMinutes: number;
  consistencyScore: number;
}

export interface ClubDashboardPayload {
  settings: ClubSettings;
  activeBanner: ClubHeroBanner | null;
  announcements: Array<{ id: string; title: string; message: string; priority: string }>;
  squads: ClubSquad[];
  membership: ClubMembership | null;
  todayCheckin: {
    id: string;
    squadId: string;
    checkedInAt: string;
    expiresAt: string;
    streakDay: number;
  } | null;
  missions: ClubMission[];
  heroProgress: HeroProgress;
  milestones: HeroMilestone[];
  wellnessActivities: WellnessActivity[];
  wellnessPreferences: WellnessPreferences;
  quickStats: {
    totalActiveSeconds: number;
    totalSessions: number;
    topicsRevised: number;
    dueRevisionsCount: number;
  };
}
