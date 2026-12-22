import type { ExamScope } from './examination';

export type LiveTestSectionType =
  | 'weekly'
  | 'scholarship'
  | 'daily_series'
  | 'pre_final_grand';

export type LiveTestMode = 'prelims' | 'mains' | 'optional';

export type LiveTestCategory =
  | 'Prelims GS'
  | 'CSAT'
  | 'Mains GS'
  | 'Essay'
  | 'Subject-Specific'
  | 'Optional';

export type LiveTestDisplayStatus =
  | 'Registration Open'
  | 'Registration Closing Soon'
  | 'Upcoming'
  | 'Live'
  | 'Completed';

export interface LiveTestQuestionItem {
  id: string;
  questionNumber: number;
  subject: string;
  topic: string;
  questionText: string;
  options?: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctOption?: 'A' | 'B' | 'C' | 'D';
  explanation?: string;
  marks: number;
  negativeMarks: number;
  wordLimit?: number;
  modelAnswer?: string;
}

export interface ScholarshipTierConfig {
  rankRange: string;
  rewardLabel: string;
  amountInr: number;
  eligibilityNote?: string;
}

export interface LiveTestEvent {
  id: string;
  examId?: ExamScope;
  title: string;
  description: string;
  sectionType: LiveTestSectionType;
  mode: LiveTestMode;
  category: LiveTestCategory;
  optionalSubjectName?: string;
  examDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm IST
  windowStartIso: string;
  windowEndIso: string;
  registrationDeadlineIso: string;
  durationMinutes: number;
  totalQuestions: number;
  maxMarks: number;
  marksPerCorrect: number;
  negativeMarks: number;
  language: string;
  feeInr: number; // default 49
  instructionsHtml: string;
  eligibilityCriteria: string;
  scholarshipTiers?: ScholarshipTierConfig[];
  seriesLabel?: string; // e.g., "30 Days Prelims Daily Test Series"
  isPublished: boolean;
  resultsPublished: boolean;
  registeredCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface LiveTestSeriesProgramConfig {
  weeklyDefaultFeeInr: number;
  scholarshipTitle: string;
  scholarshipMonthlySchedule: string;
  scholarshipEligibility: string;
  scholarshipDefaultPrizes: ScholarshipTierConfig[];
  dailySeriesTitle: string;
  dailySeriesActiveFrom: string;
  dailySeriesActiveTo: string;
  dailySeriesDurationDays: number;
  dailySeriesBundleFeeInr: number;
  dailySeriesPerTestFeeInr: number;
  dailySeriesEnabled: boolean;
  grandSeriesTitle: string;
  grandSeriesDescription: string;
  updatedAt: string;
}

export interface LiveTestRegistration {
  id: string;
  testId: string;
  aspirantId: string;
  candidateName: string;
  candidateEmail: string;
  state: string;
  district: string;
  pinCode: string;
  paymentId: string;
  orderId: string;
  providerPaymentId?: string;
  amountPaidInr: number;
  status: 'pending' | 'paid' | 'failed';
  receiptNumber: string;
  registeredAt: string;
}

export interface LiveTestAttempt {
  id: string;
  testId: string;
  registrationId: string;
  aspirantId: string;
  candidateName: string;
  startedAt: string;
  expiresAt: string;
  submittedAt?: string;
  status: 'in_progress' | 'submitted' | 'auto_submitted';
  timeTakenSeconds: number;
  prelimsResponses?: Record<number, 'A' | 'B' | 'C' | 'D'>;
  mainsAnswers?: Record<
    number,
    {
      fileName?: string;
      fileDataUrl?: string;
      mimeType?: string;
      wordCount?: number;
      status: string;
    }
  >;
}

export interface LiveTestSubjectBreakdown {
  subject: string;
  total: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  accuracyPercent: number;
  marksScored: number;
}

export interface LiveTestResult {
  id: string;
  attemptId: string;
  testId: string;
  aspirantId: string;
  candidateName: string;
  score: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracyPercent: number;
  percentage: number;
  timeTakenSeconds: number;
  subjectAnalysis: LiveTestSubjectBreakdown[];
  nationalRank?: number;
  totalParticipants?: number;
  percentile?: number;
  scholarshipAwarded?: string;
  published: boolean;
  evaluatedAt: string;
}

export interface LiveTestLeaderboardEntry {
  rank: number;
  aspirantId: string;
  candidateName: string;
  score: number;
  maxMarks: number;
  accuracyPercent: number;
  timeTakenSeconds: number;
  percentage: number;
  scholarshipAwarded?: string;
  submittedAt: string;
  isCurrentUser?: boolean;
}

export interface LiveTestsDashboardBundle {
  tests: Array<LiveTestEvent & { computedStatus: LiveTestDisplayStatus }>;
  programConfig: LiveTestSeriesProgramConfig;
  myRegistrations: LiveTestRegistration[];
  myAttempts: LiveTestAttempt[];
  myResults: LiveTestResult[];
}
