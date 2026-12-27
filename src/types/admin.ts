import type { CustomPlanDraft } from './myPlan';
import type { ExamId, ExamScope } from './examination';

export type AdminPageId =
  | 'exam-management'
  | 'home'
  | 'study-plan'
  | 'upsc-downloads'
  | 'upsc-toppers'
  | 'notutorr-courses'
  | 'notebook'
  | 'current-affairs'
  | 'current-affairs-synopsis'
  | 'pyqs'
  | 'test-series'
  | 'all-india-live-tests'
  | 'practice-assessment'
  | 'aspirants-performance'
  | 'group-discussions'
  | 'officers-space'
  | 'studyverse'
  | 'the-5am-club'
  | 'help-desk'
  | 'ask-ai-tutor'
  | 'notutorr-agents'
  | 'users-data'
  | 'aspirants-directory'
  | 'user-management'
  | 'notifications'
  | 'subscription-plans'
  | 'subscriptions'
  | 'legal-policies'
  | 'broadcasts'
  | 'media-banners'
  | 'event-celebrations'
  | 'doodle-events'
  | 'website-manager'
  | 'settings'
  | 'software-update'
  | 'focus-timer';

export interface AdminNavItem {
  id: AdminPageId;
  label: string;
  category?: 'Management Modules' | 'Software Pages' | 'Commerce & Operations';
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

export interface HomeQuickWidget {
  id: string;
  label: string;
  actionType: 'modal' | 'module' | 'url';
  target: string;
  iconName: 'Repeat' | 'Lightbulb' | 'CalendarCheck2' | 'BookMarked' | 'BookOpen' | 'Sparkles' | 'Target' | 'Newspaper' | 'Globe';
  accentColor: 'teal' | 'amber' | 'blue' | 'indigo' | 'emerald' | 'rose';
  isEnabled: boolean;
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
  quickWidgets?: HomeQuickWidget[];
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

export interface OptionalSyllabusSubject {
  id: string;
  name: string;
  syllabusText: string;
  images?: string[];
}

export interface StudyPlanSyllabusConfig {
  prelimsSyllabus: string;
  mainsSyllabus: string;
  prelimsImages?: string[];
  mainsImages?: string[];
  optionalSubjects: OptionalSyllabusSubject[];
}

export interface StudyPlanStrategySection {
  text: string;
  images?: string[];
}

export interface StudyPlanStrategyConfig {
  overviewText: string;
  notutorrStudent: StudyPlanStrategySection;
  workingProfessional: StudyPlanStrategySection;
  fullTimeAspirant: StudyPlanStrategySection;
}

export type StudyPlanPageKey =
  | 'upsc-notifications'
  | 'upsc-syllabus'
  | 'upsc-strategy'
  | 'notutorr-plan'
  | 'my-plan'
  | 'upsc-toppers'
  | 'upsc-downloads';

export interface AdminUPSCDownloadItem {
  id: string;
  title: string;
  description: string;
  category: 'Prelims' | 'Mains' | 'Syllabus' | 'NCERT' | 'PYQ' | 'General';
  fileUrl: string;
  fileSize?: string;
  isActive: boolean;
}

export interface StudyPlanPageHeadingConfig {
  title: string;
  subtitle: string;
  bgColor: string;
  textColor: string;
  bgImageUrl?: string;
}

export interface NotutorrDayReading {
  dayNumber: number;
  title: string;
  readingTask: string;
  hours?: number;
  imageUrl?: string;
}

export interface NotutorrWeekPlanItem {
  id: string;
  weekNumber: number;
  dayRange: string; // e.g., "Days 1 - 7"
  phase: 'Phase 1 (Days 1-100)' | 'Phase 2 (Days 101-200)' | 'Phase 3 (Days 201-300)';
  subjectsAndTopics: string;
  weeklyTestTitle: string;
  weeklyTestMarks: number; // 200
  weeklyTestPattern: string; // e.g., "Prelims + Mains Combined (Real Exam Pattern)"
  milestoneType: 'none' | 'monthly' | 'grand_1' | 'grand_2' | 'grand_3' | 'full_test_series';
  milestoneLabel?: string;
  imageUrl?: string;
  dailyReadings?: NotutorrDayReading[];
}

export interface NotutorrMasterPlanConfig {
  totalDays: number; // 300
  fullTestSeriesUnlockDay: number; // 100
  weeklyTestMarks: number; // 200
  prelimsPatternSummary: string;
  mainsPatternSummary: string;
  weeklyTestRuleSummary: string;
  weeks: NotutorrWeekPlanItem[];
}

export interface StudyPlanExamBlueprint {
  examId: 'APPSC_GROUP_1' | 'TGPSC_GROUP_1';
  prelimsSyllabusHtml?: string;
  mainsSyllabusHtml?: string;
  officialSyllabusDocUrl?: string;
  officialSyllabusDocName?: string;
  isOfficialSyllabusVerified?: boolean;
  syllabusSubjects?: string[];
  strategyOverviewHtml?: string;
  notifications?: AdminUPSCNotification[];
  notutorr10MonthDraft?: CustomPlanDraft;
  notutorr10MonthDescription?: string;
  planVersion?: string;
}

export interface StudyPlanConfig {
  planTitle: string;
  prelimsTargetDate: string;
  mainsTargetDate: string;
  dailyRecommendedHours: number;
  bannerUrl: string;
  notifications: AdminUPSCNotification[];
  syllabus?: StudyPlanSyllabusConfig;
  strategy?: StudyPlanStrategyConfig;
  pageHeadings?: Record<StudyPlanPageKey, StudyPlanPageHeadingConfig>;
  masterPlan?: NotutorrMasterPlanConfig;
  downloads?: AdminUPSCDownloadItem[];
  notutorr10MonthDraft?: CustomPlanDraft;
  notutorr10MonthDescription?: string;
  notutorr10MonthPdfUrl?: string;
  notutorr10MonthPdfName?: string;
  dailyCardImages?: string[];
  examBlueprints?: Partial<Record<'APPSC_GROUP_1' | 'TGPSC_GROUP_1', StudyPlanExamBlueprint>>;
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
  examScope?: ExamScope;
  regionTag?: 'National' | 'International' | 'Andhra Pradesh' | 'Telangana' | 'Schemes & Budget';
  serialNumber?: number | string;
  date: string; // YYYY-MM-DD
  title: string;
  gsPaper: 'GS-1' | 'GS-2' | 'GS-3' | 'GS-4' | 'Current Affairs' | string;
  subject?: string; // e.g. 'Polity & Governance', 'Economy', 'International Relations', etc.
  source?: string; // e.g. 'The Hindu', 'The Indian Express', 'PIB'
  tags: string[];
  articleContent?: string; // The full pasted current affair text
  summary: string;
  editorialAnalysis: string;
  keyFacts: string[];
  imageUrl?: string;
  imageLinks?: Array<{ url: string; caption?: string }>;
  prelimsMcq?: {
    question: string;
    options?: [string, string, string, string] | string[];
    correctAnswer?: string; // 'A' | 'B' | 'C' | 'D'
    explanation?: string;
    rawText?: string;
  };
  mainsPracticeQuestion?: {
    question: string;
    marks?: number; // 10 or 15 or 20
    wordLimit?: number; // 150 or 250
    modelFramework?: string; // Model answer points / structure
    rawText?: string;
  };
  sourceWatermark?: {
    newspaperName: string; // e.g. "The Hindu"
    attributionText: string;
    sourceUrl?: string;
    edition?: string;
  };
  sourceUrl?: string;
  watermarkAttribution?: { text?: string; [key: string]: any };
  isPublished: boolean;
  createdAt: string;
}

export interface AdminMockQuestion {
  id: string;
  questionNumber: number;
  heading?: string;
  questionText: string;
  options?: [string, string, string, string] | string[];
  correctOptionIndex?: number; // 0, 1, 2, 3
  correctAnswer?: string; // 'A' | 'B' | 'C' | 'D'
  explanation?: string;
  marks?: number;
  wordLimit?: number;
  modelAnswer?: string;
  subject: string;
  paper?: string;
  topic?: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface AdminMockTest {
  id: string;
  examId?: ExamScope;
  title: string;
  category?: 'Prelims' | 'Mains' | 'Optional' | 'Languages';
  prelimsType?: 'GS' | 'CSAT';
  paperType: string;
  subject?: string;
  topic?: string;
  year?: number;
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
  examId?: ExamId;
  year: number;
  category?: 'Prelims' | 'Mains' | 'Optional' | 'Languages';
  prelimsType?: 'GS' | 'CSAT';
  examType: 'Prelims' | 'Mains' | 'Optional' | 'Languages' | string;
  paper: string;
  subject: string;
  topic: string;
  heading?: string;
  questionNumber?: number;
  questionText: string;
  questionFormat?: any;
  questionType?: string;
  difficulty?: string;
  marks?: number;
  wordLimit?: number;
  wordCount?: number;
  modelAnswerEnglish: string;
  modelAnswerTelugu?: string;
  modelAnswerHindi?: string;
  options?: [string, string, string, string] | string[];
  correctOptionIndex?: number;
  correctOption?: number | string;
  correctAnswer?: string;
  explanation?: string;
  currentAffairsConnection?: string;
  demandAnalysis?: string;
  introduction?: string;
  mainBody?: { heading: string; points: string[] }[];
  factsAndArticles?: string[];
  criticalAnalysis?: string;
  wayForward?: string;
  conclusion?: string;
  strategyNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminPlanTier {
  id: 'free' | 'basic' | 'pro' | 'premium';
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  tagline: string;
  badge?: string;
  includesPrefix?: string;
  highlighted?: boolean;
  features: string[];
  featuresHtml?: string;
  isLocked?: boolean;
  restrictedMessage?: string;
  allowedExams?: Array<'UPSC_CSE' | 'APPSC_GROUP_1' | 'TGPSC_GROUP_1' | 'COMBINED'>;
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

export interface AspirantAddress {
  street: string;
  city: string;
  state: string;
  pincode: string;
}

export interface AspirantEducation {
  degree: string;
  institution: string;
  college?: string;
  graduationYear: number;
  passingYear?: number;
  scoreOrCgpa: string;
}

export interface AspirantPrelimsMarks {
  gs1Score: number;
  csatScore: number;
}

export interface AspirantMainsMarks {
  essay: number;
  gs1: number;
  gs2: number;
  gs3: number;
  gs4Ethics: number;
  optional1: number;
  optional2: number;
  interview: number;
  totalMainsScore: number;
  finalRank?: string;
}

export interface AspirantUpscDetails {
  targetYear: number;
  yearOfAppearing?: number;
  totalAttempts: number;
  prelimsQualifiedCount: number;
  mainsQualifiedCount: number;
  interviewAttendedCount: number;
  pastPrelimsQualified?: number;
  pastMainsQualified?: number;
  pastInterviewAttended?: number;
  optionalSubject: string;
  postPreferences: string[];
  prelimsMarks: AspirantPrelimsMarks;
  mainsMarks: AspirantMainsMarks;
  paperWiseMarks?: Record<string, any>;
}

export interface AspirantMembership {
  plan: 'Free' | 'Basic' | 'Pro' | 'Premium';
  status: 'Active' | 'Expired' | 'Suspended' | 'Trial';
  autoSubscription: boolean;
  billingCycle: 'Monthly' | 'Annual';
  joinedDate?: string;
  nextBillingDate?: string;
}

export interface AspirantSubscriptionInvoice {
  id?: string;
  invoiceNo?: string;
  invoiceNumber?: string;
  plan: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Renewed' | 'Refunded';
  paymentMethod: 'UPI' | 'Credit Card' | 'NetBanking' | 'Free Tier' | 'UPI / Razorpay';
}

export interface AspirantOfficersSpaceAvatar {
  handle: string;
  avatarPic?: string;
  officerBadgeUrl?: string;
  cadre: string;
  reputationPoints: number;
  totalDebates: number;
  conductStanding?: string;
}

export interface AspirantMentorship {
  hasJoined: boolean;
  joined?: boolean;
  assignedMentorName?: string;
  mentorName?: string;
  mentorshipBatch?: string;
  cohortBatch?: string;
  nextOneOnOneSlot?: string;
  mentorNotes?: string;
}

export interface AspirantCustomNotification {
  id: string;
  title: string;
  message: string;
  imageUrl?: string;
  linkUrl?: string;
  sentAt: string;
  status: 'Delivered' | 'Read';
  isUrgent?: boolean;
}

export interface AspirantAdminControls {
  accountStatus: 'Active' | 'Suspended' | 'Under Review';
  adminNotes?: string;
  internalNotes?: string;
  canAccessMockTests?: boolean;
  canAttemptMockTests?: boolean;
  canAccessAiProfessor?: boolean;
  canAskAiProfessor?: boolean;
  canPostInOfficersSpace?: boolean;
  canParticipateOfficersSpace?: boolean;
}

export interface AdminAspirantUser {
  sNo: number;
  id: string;
  name: string;
  phone: string;
  email: string;
  avatarUrl: string;
  enrolledDate?: string;
  address: AspirantAddress;
  education: AspirantEducation;
  upscCseDetails: AspirantUpscDetails;
  membership: AspirantMembership;
  references: {
    source: string;
    referralCodeUsed?: string;
    referralCode?: string;
  };
  subscriptionHistory?: AspirantSubscriptionInvoice[];
  subscriptionInvoices?: AspirantSubscriptionInvoice[];
  officersSpaceAvatar: AspirantOfficersSpaceAvatar;
  personalMentorship: AspirantMentorship;
  customNotificationsSent: AspirantCustomNotification[];
  adminControls: AspirantAdminControls;
}

export interface PlatformPushNotification {
  id: string;
  title: string;
  message: string;
  category: 'announcement' | 'evaluation' | 'test' | 'milestone' | 'general';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  targetAudience: 'All Students' | 'Free' | 'Basic' | 'Pro' | 'Premium';
  actionUrl?: string;
  createdAt: string;
  isActive: boolean;
}

export interface PlatformSettingsConfig {
  academyName: string;
  tagline: string;
  supportEmail: string;
  helplinePhone: string;
  academicYear: string;
  maintenanceMode: boolean;
  allowRegistrations: boolean;
  aiTutorActive: boolean;
  officersSpaceActive: boolean;
  portalVersion: string;
}

export interface SoftwareVersionRelease {
  id: string;
  version: string;
  buildNumber: string | number;
  releaseDate: string;
  releaseType: 'Major Release' | 'Minor Update' | 'Security Hotfix' | 'Feature Release';
  title: string;
  changelog: string[];
  packageFileName: string;
  packageFileSize: string;
  downloadUrl: string;
  sha256Checksum: string;
  minOsVersion: string;
  isCurrentLive: boolean;
  downloadCount: number;
  installCount: number;
  activeUsersCount: number;
  adoptionPercentage: number;
}

export type SoftwareReleaseItem = SoftwareVersionRelease;

export interface SoftwareUpdateConfig {
  currentVersion: string;
  currentBuild?: string;
  currentBuildNumber?: string | number;
  currentReleaseDate?: string;
  forceUpdateEnabled: boolean;
  minRequiredVersion: string;
  forceUpdateMessage: string;
  releases: SoftwareVersionRelease[];
}

export interface SoftwareFeedbackReport {
  id: string;
  candidateName: string;
  candidateEmail: string;
  candidateId: string;
  appVersion: string;
  osPlatform: string;
  category: 'Bug / Crash Report' | 'Performance / Lag' | 'Feature Request' | 'UI / UX Feedback' | 'Update Installation Issue';
  severity: 'Critical Blocker' | 'High' | 'Medium' | 'Low';
  title: string;
  description: string;
  screenshotUrl?: string;
  status: 'New' | 'Investigating' | 'Resolved in Next Build' | 'Closed';
  adminResponse?: string;
  createdAt?: string;
  submittedAt?: string;
  resolvedInVersion?: string;
}

export type SoftwareFeedbackItem = SoftwareFeedbackReport;

export interface AdminPlatformConfig {
  homePage: HomePageConfig;
  studyPlan: StudyPlanConfig;
  pageBanners: PageBannersConfig;
  courses: AdminCourse[];
  currentAffairs: AdminNewsCapsule[];
  testSeries: AdminMockTest[];
  pyqs: AdminPYQItem[];
  plans: AdminPlanTier[];
  annualDiscountPercent?: number;
  tickets: AdminSupportTicket[];
  discussionRooms: AdminDiscussionRoom[];
  broadcasts: AdminBroadcast[];
  aspirants?: AdminAspirantUser[];
  platformSettings?: PlatformSettingsConfig;
  pushNotifications?: PlatformPushNotification[];
  softwareUpdate?: SoftwareUpdateConfig;
  softwareFeedback?: SoftwareFeedbackReport[];
}
