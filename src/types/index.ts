import type { ExamId } from './examination';

export type NavigationModuleId =
  | 'home'
  | 'study-plan'
  | 'upsc-downloads'
  | 'notebook'
  | 'notutorr-courses'
  | 'current-affairs'
  | 'pyqs'
  | 'test-series'
  | 'aspirants-performance'
  | 'practice-assessment'
  | 'group-discussions'
  | 'studyverse'
  | 'the-5am-club'
  | 'help-desk'
  | 'ask-ai-tutor'
  | 'my-profile'
  | 'settings'
  | 'habits'
  | 'skills'
  | 'journal';

export interface NavItemConfig {
  id: NavigationModuleId;
  label: string;
  iconName: string;
  badge?: string;
  shortcut?: string;
}

export interface AspirantProfile {
  name: string;
  avatarUrl: string;
  email: string;
  examTarget: string;
  targetExam?: string;
  needsExamSelection?: boolean;
  examPreferences?: {
    activeExam: ExamId;
    prepMode: 'single' | 'combined';
    combinedPair?: 'UPSC_APPSC' | 'UPSC_TGPSC';
    secondaryExam?: ExamId;
    enrolledExams: ExamId[];
  };
  mustChangePassword?: boolean;
  optionalSubject: string;
  aspirantId: string;
  registrationCode?: string;
  attemptTarget: string;
  mentorName: string;
  currentStreakDays: number;
  planName?: string;
  phone?: string;
  medium?: string;
  category?: string;
  state?: string;
  servicePreference?: string[];
  totalHoursLogged?: number;
  mockTestsCompleted?: number;
  mainsEvaluated?: number;
}

export interface TodayTask {
  id: string;
  subject: string;
  paper: 'GS-1' | 'GS-2' | 'GS-3' | 'GS-4' | 'CSAT' | 'Optional' | 'Essay';
  topic: string;
  timeSlot: string;
  estimatedMinutes: number;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
}

export interface CourseItem {
  id: string;
  title: string;
  category: 'Foundation' | 'Optional' | 'Mains Mentorship' | 'Prelims Sprint' | 'Ethics & Essay';
  instructor: string;
  totalModules: number;
  completedModules: number;
  progressPercentage: number;
  thumbnail: string;
  rating: number;
  enrolledStudentsCount: number;
  lastAccessedLesson?: string;
  nextLectureTime?: string;
}

export interface NotebookEntry {
  id: string;
  title: string;
  folder: string;
  paper: string;
  lastEdited: string;
  wordCount: number;
  isFavorite: boolean;
  previewSnippet: string;
  tags: string[];
}

export interface CurrentAffairsArticle {
  id: string;
  date: string;
  headline: string;
  source: string;
  prelimsRelevance: string[];
  mainsRelevance: string[];
  summary: string;
  keyTakeaways: string[];
  readTimeMinutes: number;
  saved: boolean;
}

export interface PYQItem {
  id: string;
  year: number;
  examStage: 'Prelims' | 'Mains';
  paper: string;
  subject: string;
  topic: string;
  question: string;
  difficulty: 'Moderate' | 'Challenging' | 'Standard';
  options?: string[];
  correctOptionIndex?: number;
  modelAnswerOverview: string;
  repeatedFrequency: number;
}

export interface TestSeriesMock {
  id: string;
  title: string;
  type: 'Prelims GS-1' | 'Prelims CSAT' | 'Mains Sectional' | 'Mains Full Length';
  totalQuestions: number;
  durationMinutes: number;
  scheduledDate: string;
  status: 'Available' | 'Completed' | 'Upcoming';
  userScore?: number;
  maxScore?: number;
  accuracyRate?: number;
  allIndiaRank?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  category: 'evaluation' | 'test' | 'mentor' | 'daily';
  targetModule?: NavigationModuleId;
}

export interface AdminBannerConfig {
  id: string;
  title: string;
  description: string;
  announcementTag: string;
  imageUrl: string;
  startDate: string;
  endDate: string;
  targetGroup: 'All Students' | 'UPSC CSE 2027 Foundation' | 'Geography Optional Cohort' | 'Mains Intensive Cohort';
  isPublished: boolean;
  ctaText?: string;
  ctaLink?: string;
}

export interface AdminQuoteConfig {
  quote: string;
  author: string;
  sourceContext?: string;
  scheduledDate: string;
  active: boolean;
}

export interface HabitItem {
  id: string;
  name: string;
  category: string;
  frequency: 'Daily' | 'Weekdays' | 'Weekly';
  streak: number;
  completedToday: boolean;
  history?: Record<string, boolean>;
}

export interface SkillItem {
  id: string;
  name: string;
  category: 'Prelims GS' | 'Mains Writing' | 'Optional Mastery' | 'Interview & Ethics' | 'CSAT Quant';
  level: number; // 1 to 5
  notes?: string;
  lastPracticed?: string;
}

export interface JournalEntry {
  date: string; // 'YYYY-MM-DD'
  title: string;
  content: string;
  tags?: string[];
  lastSavedAt: string;
}

export interface StatusUpdate {
  id: string;
  author: string;
  authorRole: string;
  avatarUrl: string;
  timestamp: string;
  type: 'image' | 'video' | 'text';
  title: string;
  content: string;
  mediaUrl?: string;
  viewed: boolean;
  likesCount?: number;
}

export interface CartItem {
  id: string;
  courseId: string;
  title: string;
  category: string;
  instructor: string;
  price: number;
  originalPrice: number;
  thumbnail: string;
}

export type { UPSCNotification } from './studyPlan';
export * from './learningSpace';

