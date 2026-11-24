export type AdminPageId =
  | 'home'
  | 'study-plan'
  | 'notutorr-courses'
  | 'notebook'
  | 'current-affairs'
  | 'pyqs'
  | 'test-series'
  | 'aspirants-performance'
  | 'group-discussions'
  | 'help-desk'
  | 'ask-ai-tutor'
  | 'aspirants-directory'
  | 'subscription-plans'
  | 'legal-policies'
  | 'broadcasts'
  | 'media-banners';

export interface AdminNavItem {
  id: AdminPageId;
  label: string;
  category: 'Software Pages' | 'Commerce & Operations';
  icon: string | React.ReactNode;
  badge?: string;
  description: string;
}

export interface PageBannersConfig {
  home: string;
  studyPlan: string;
  courses: string;
  currentAffairs: string;
  pyqs: string;
  testSeries: string;
  performance: string;
  officersSpace: string;
}

export interface HomePageConfig {
  heroBannerUrl: string;
  badgeText: string;
  headline: string;
  subtitle: string;
  quoteOfTheDay: string;
  quoteAuthor: string;
  announcementPillText: string;
  announcementBadge: string;
  isAnnouncementActive: boolean;
}

export interface AdminUPSCNotification {
  id: string;
  title: string;
  circularNo: string;
  date: string;
  category: 'Prelims' | 'Mains' | 'Interview' | 'Corrigendum' | 'General';
  pdfUrl: string;
  isActive: boolean;
  isImportant?: boolean;
}

export interface StudyPlanConfig {
  planTitle: string;
  prelimsTargetDate: string;
  mainsTargetDate: string;
  dailyRecommendedHours: number;
  bannerUrl: string;
  notifications: AdminUPSCNotification[];
}

export interface AdminCourseLecture {
  id: string;
  title: string;
  durationMinutes: number;
  videoUrl: string;
  pdfUrl?: string;
  pdfTitle?: string;
  isFreePreview?: boolean;
}

export interface AdminCourseModule {
  id: string;
  title: string;
  lectures: AdminCourseLecture[];
}

export interface AdminCourse {
  id: string;
  title: string;
  category: 'Foundation' | 'Optional' | 'Mains Mentorship' | 'Prelims Sprint' | 'Ethics & Essay';
  instructor: string;
  thumbnail: string;
  rating: number;
  enrolledStudentsCount: number;
  description: string;
  requiredPlan: 'Free' | 'Basic' | 'Pro' | 'Premium';
  modules: AdminCourseModule[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminNewsCapsule {
  id: string;
  date: string;
  title: string;
  gsPaper: 'GS-1' | 'GS-2' | 'GS-3' | 'GS-4' | 'Current Affairs';
  tags: string[];
  summary: string;
  editorialAnalysis: string;
  keyFacts: string[];
  sourceUrl?: string;
  isPublished: boolean;
  createdAt: string;
}

export interface AdminMockQuestion {
  id: string;
  questionNumber: number;
  questionText: string;
  options: [string, string, string, string];
  correctOptionIndex: number; // 0, 1, 2, 3
  explanation: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface AdminMockTest {
  id: string;
  title: string;
  paperType: 'Prelims GS-1' | 'CSAT Paper-2' | 'Mains GS-1' | 'Mains GS-2' | 'Mains GS-3' | 'Mains GS-4' | 'Essay';
  totalQuestions: number;
  durationMinutes: number;
  totalMarks: number;
  negativeMarksPerWrong: number;
  requiredPlan: 'Free' | 'Basic' | 'Pro' | 'Premium';
  scheduledDate: string;
  isLive: boolean;
  questions: AdminMockQuestion[];
  createdAt: string;
}

export interface AdminPYQItem {
  id: string;
  year: number;
  examType: 'Prelims' | 'Mains';
  paper: string;
  subject: string;
  topic: string;
  questionText: string;
  modelAnswerEnglish: string;
  modelAnswerTelugu?: string;
  modelAnswerHindi?: string;
  options?: [string, string, string, string];
  correctOptionIndex?: number;
}

export interface AdminPlanTier {
  id: 'free' | 'basic' | 'pro' | 'premium';
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  tagline: string;
  badge?: string;
  highlighted?: boolean;
  features: string[];
  restrictedMessage?: string;
}

export interface AdminSupportTicket {
  id: string;
  aspirantId: string;
  aspirantName: string;
  aspirantEmail: string;
  category:
    | 'Course & Subscription'
    | 'Payments & Billing'
    | 'Account & Login'
    | 'Study Material'
    | 'Technical Support'
    | 'Mentor Support';
  subject: string;
  message: string;
  adminReply?: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  createdAt: string;
  updatedAt: string;
}

export interface AdminDiscussionRoom {
  id: string;
  name: string;
  description: string;
  icon: string;
  pinnedNotice?: string;
  requiredPlan: 'Free' | 'Basic' | 'Pro' | 'Premium';
  totalPosts: number;
  isLocked: boolean;
}

export interface AdminBroadcast {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'urgent';
  linkUrl?: string;
  linkLabel?: string;
  targetPlan?: 'all' | 'free' | 'basic' | 'pro' | 'premium';
  isActive: boolean;
  createdAt: string;
}

export interface AdminPlatformConfig {
  homePage: HomePageConfig;
  studyPlan: StudyPlanConfig;
  pageBanners: PageBannersConfig;
  courses: AdminCourse[];
  currentAffairs: AdminNewsCapsule[];
  testSeries: AdminMockTest[];
  pyqs: AdminPYQItem[];
  plans: AdminPlanTier[];
  tickets: AdminSupportTicket[];
  discussionRooms: AdminDiscussionRoom[];
  broadcasts: AdminBroadcast[];
}
