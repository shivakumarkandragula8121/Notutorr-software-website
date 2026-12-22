export type CmsPublishStatus = 'draft' | 'published' | 'unpublished' | 'archived';
export type CmsDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface CmsSectionSlot {
  sectionName: string;
  questionCount: number;
  marksPerQuestion: number;
  wordLimit?: number;
}

export interface CmsExamPaper {
  id: string;
  category: 'prelims' | 'mains';
  paperOrder: number;
  paperCode: string;
  title: string;
  description: string;
  totalQuestions: number;
  maxMarks: number;
  marksPerCorrect: number;
  negativeMarks: number;
  durationMinutes: number;
  sectionCount: number;
  questionsPerSection: number;
  sectionStructure: CmsSectionSlot[];
  defaultWordLimits: number[];
  usesOptionalSubject: boolean;
  availabilityStatus: CmsPublishStatus;
  instructionsHtml: string;
  publishedVersion: number;
  publishedSnapshotJson?: Record<string, any> | null;
  updatedAt: string;
}

export interface CmsPrelimsOption {
  key: string;
  text: string;
}

export interface CmsPrelimsQuestion {
  id: string;
  paperId: string;
  questionNumber: number;
  sectionNumber: number;
  questionText: string;
  questionImageUrl: string;
  options: CmsPrelimsOption[];
  correctOption?: string; // omitted on live student exam payload
  explanationHtml?: string;
  subject: string;
  topic: string;
  subtopic: string;
  difficulty: CmsDifficulty;
  marks: number;
  negativeMarks: number;
  status: CmsPublishStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CmsMainsQuestion {
  id: string;
  paperId: string;
  questionNumber: number;
  sectionLabel: string;
  subject: string;
  topic: string;
  questionText: string;
  attachments: Array<{ name: string; url: string; type: string }>;
  subquestions: string[];
  marks: number;
  wordLimit: number;
  difficulty: CmsDifficulty;
  modelAnswerHtml?: string;
  expectedKeyPoints?: string[];
  evaluationRubric?: Record<string, any>;
  status: CmsPublishStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CmsAwpQuestion {
  id: string;
  categoryId: string;
  subject: string;
  topic: string;
  questionText: string;
  wordLimit: number;
  maxMarks: number;
  writingDurationMinutes: number;
  modelAnswerHtml?: string;
  expectedPoints?: string[];
  evaluationRubric?: Record<string, any>;
  publishDate: string | null;
  expiryDate: string | null;
  status: CmsPublishStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CmsInstructionDoc {
  slug: string;
  title: string;
  draftHtml: string;
  publishedHtml: string;
  status: CmsPublishStatus;
  version: number;
  updatedAt: string;
}

export interface CmsAwpTimerRule {
  wordLimit: number;
  marks: number;
  writingMinutes: number;
}

export interface CmsAwpCategoryConfig {
  id: string;
  label: string;
  enabled: boolean;
  wordLimits: number[];
  marksOptions: number[];
}

export interface CmsAwpConfig {
  wordLimitPresets: number[];
  marksPresets: number[];
  timerMatrix: CmsAwpTimerRule[];
  uploadWindowMinutes: number;
  allowEarlyFinishToUpload: boolean;
  lockSessionOnExpiry: boolean;
  allowLateHistoryUpload: boolean;
  categories: CmsAwpCategoryConfig[];
}

export interface CmsSystemRules {
  prelimsAnswerLocking: boolean;
  autoSubmitOnTimerExpiry: boolean;
  preventTimerReset: boolean;
  enforceUploadDeadline: boolean;
  allowSectionJumping: boolean;
  allowPreviousNextNav: boolean;
  mainsRequireFilePerQuestionToAttempt: boolean;
  allowedUploadFormats: string[];
  maxUploadFileSizeMb: number;
}

export interface CmsEvaluationCriterion {
  key: string;
  label: string;
  weightPercent: number;
  description: string;
}

export interface CmsEvaluationConfig {
  criteria: CmsEvaluationCriterion[];
  subjectRubrics: Record<string, string>;
  wordLimitTolerancePercent: number;
  penalizeExcessWords: boolean;
  strictFactualAccuracyCheck: boolean;
  checkIntroAndConclusion: boolean;
  checkStructureAndPresentation: boolean;
  feedbackTone: 'strict_upsc' | 'balanced_mentor' | 'encouraging';
  includeModelAnswerInFeedback: boolean;
  includeRedPenAnnotations: boolean;
  pdfHeaderTitle: string;
  pdfFooterNote: string;
}

export interface CmsVersionSnapshot {
  id: string;
  entityType: string;
  entityId: string;
  versionNumber: number;
  snapshotJson: Record<string, any>;
  changeSummary: string;
  publishedBy: string;
  createdAt: string;
}

export interface CmsAuditLogEntry {
  id: string;
  adminUser: string;
  action: string;
  entityType: string;
  entityId: string;
  detailsJson: Record<string, any>;
  createdAt: string;
}

export interface CmsOverviewStats {
  totalPrelimsQuestions: number;
  totalGsQuestions: number;
  totalCsatQuestions: number;
  totalMainsQuestions: number;
  totalPublishedPapers: number;
  totalAwpQuestions: number;
  draftQuestions: number;
  publishedQuestions: number;
  recentUpdates: Array<{
    id: string;
    kind: string;
    title: string;
    status: string;
    updatedAt: string;
  }>;
  auditLogs: CmsAuditLogEntry[];
}

export interface PublicPracticeBundle {
  bundleVersion: number;
  papers: CmsExamPaper[];
  prelimsQuestions: Record<string, CmsPrelimsQuestion[]>;
  mainsQuestions: Record<string, CmsMainsQuestion[]>;
  awpQuestions: CmsAwpQuestion[];
  instructions: Record<string, string>;
  awpConfig: CmsAwpConfig;
  systemRules: CmsSystemRules;
  evaluationConfig: CmsEvaluationConfig;
}
