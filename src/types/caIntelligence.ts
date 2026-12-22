export type CaHierarchyTier =
  | 'Primary Daily'
  | 'Government & Constitutional'
  | 'Research & International';

export type CaVerificationStatus =
  | 'Verified Primary'
  | 'Newspaper Verified'
  | 'Disputed Sources'
  | 'Unverified';

export type CaPriorityTier = 'Priority A' | 'Priority B' | 'Priority C' | 'Rejected';

export type CaApprovalStatus =
  | 'Pending Approval'
  | 'Revision Requested'
  | 'Approved'
  | 'Rejected'
  | 'Published';

export type CaDifficultyLevel = 'Easy' | 'Moderate' | 'Difficult' | 'Advanced';

export type CaSessionStatus = 'Running' | 'Paused' | 'Stopped' | 'Completed' | 'Failed';

export const CA_PIPELINE_STAGES = [
  'NEWS COLLECTION',
  'SOURCE VERIFICATION',
  'DUPLICATE REMOVAL',
  'NEWS SCREENING',
  'UPSC RELEVANCE SCORING',
  'PRIORITY CLASSIFICATION',
  'STATIC-DYNAMIC MAPPING',
  'DEEP RESEARCH',
  'ARTICLE GENERATION',
  'PRELIMS MCQ GENERATION',
  'MAINS QUESTION GENERATION',
  'FACTUAL VALIDATION',
  'EDITORIAL QUALITY CHECK',
  'ADMIN APPROVAL',
  'PUBLISH TO NOTUTORR',
] as const;

export type CaPipelineStageName = (typeof CA_PIPELINE_STAGES)[number];

export interface CaPipelineStageRecord {
  stage: CaPipelineStageName;
  status: 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Skipped';
  message?: string;
  updatedAt?: string;
}

export interface CaSource {
  id: string;
  name: string;
  category: string;
  hierarchyTier: CaHierarchyTier;
  feedUrl: string;
  websiteUrl: string;
  isEnabled: boolean;
  isAuthorized: boolean;
  fetchFrequencyHours: number;
  lastFetchedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CaResearchSession {
  id: string;
  agentId: string | null;
  triggerType: 'manual' | 'scheduled' | 'manual_extract';
  targetDate: string;
  status: CaSessionStatus;
  currentStage: string;
  stages: CaPipelineStageRecord[];
  discoveredCount: number;
  duplicatesRemovedCount: number;
  shortlistedCount: number;
  priorityACount: number;
  priorityBCount: number;
  priorityCCount: number;
  rejectedCount: number;
  errorMessage: string;
  startedAt: string;
  completedAt: string | null;
  triggeredBy: string;
  createdAt: string;
}

export interface CaSourceArticle {
  id: string;
  sessionId: string;
  sourceId: string | null;
  originalHeadline: string;
  sourceName: string;
  originalUrl: string;
  publicationDate: string;
  relevantExtract: string;
  researchDate: string;
  verificationStatus: CaVerificationStatus;
  discrepancyNotes: string;
  contentHash: string;
  isDuplicate: boolean;
  duplicateOfId: string | null;
  createdAt: string;
}

export interface CaStaticDynamicMapping {
  staticSyllabusConnection: string;
  dynamicDevelopment: string;
  historicalBackground: string;
  constitutionalProvisions: string[];
  lawsAndPolicies: string[];
  importantInstitutions: string[];
  previousUpscConnections: string;
  interdisciplinaryConnections: string[];
}

export interface CaShortlistedNews {
  id: string;
  sessionId: string;
  sourceArticleId: string;
  headline: string;
  sourceName: string;
  originalUrl: string;
  scoreSyllabusRelevance: number;
  scoreExamPotential: number;
  scoreNationalImportance: number;
  scoreConceptualDepth: number;
  scoreCurrentSignificance: number;
  scoreStaticConnection: number;
  scoreLongTerm: number;
  totalScore: number;
  priorityTier: CaPriorityTier;
  screeningRationale: string;
  syllabusPapers: string[];
  syllabusTopics: string[];
  staticDynamic: Partial<CaStaticDynamicMapping>;
  deepResearch: Record<string, any>;
  status: 'Screened' | 'Researched' | 'Generated' | 'Skipped';
  createdAt: string;
  updatedAt: string;
}

export interface CaArticleSections {
  whyInNews: string;
  introduction: string;
  backgroundAndHistory: string;
  understandingTheIssue: string;
  latestDevelopments: string;
  importantFactsAndData: string[];
  constitutionalAndLegal: string;
  governmentInitiatives: string;
  institutionalFramework: string;
  challengesAndCriticism: string;
  opportunities: string;
  internationalPerspective: string;
  staticSyllabusConnections: string;
  prelimsPointers: string[];
  mainsAnalysis: string;
  wayForward: string;
  conclusion: string;
}

export interface CaFacultyTeachingNotes {
  whatHappened: string;
  whyItHappened: string;
  underlyingConcept: string;
  whyAspirantsStudy: string;
  whatSyllabusExpects: string;
  howUpscFramesQuestions: string;
  whatToRemember: string[];
  whatToAvoidMemorising: string[];
  analogiesAndExamples: string;
}

export interface CaExamAngles {
  prelimsAngles: string[];
  mainsAngles: string[];
  essayConnections: string[];
  staticConnections: string[];
  interdisciplinaryConnections: string[];
  conceptualTraps: string[];
  commonlyMisunderstood: string[];
  historicalQuestionPatterns: string;
}

export interface CaQaReport {
  overallPassed: boolean;
  completenessScore: number;
  checks: Array<{ name: string; passed: boolean; details: string }>;
  flaggedIssues: string[];
  contradictorySources: string[];
  humanVerificationRequired: boolean;
}

export interface CaGeneratedArticle {
  id: string;
  shortlistedId: string | null;
  sessionId: string | null;
  targetDate: string;
  priorityTier: CaPriorityTier;
  title: string;
  gsPaper: string;
  subject: string;
  syllabusMapping: {
    papers: string[];
    topics: string[];
    prelimsRelevant: boolean;
    mainsRelevant: boolean;
    essayRelevant: boolean;
    geographyOptionalRelevant: boolean;
  };
  staticDynamic: CaStaticDynamicMapping;
  sections: CaArticleSections;
  teachingNotes: CaFacultyTeachingNotes;
  examAngles: CaExamAngles;
  sourceReferences: Array<{
    sourceName: string;
    originalHeadline: string;
    originalUrl: string;
    publicationDate: string;
    verificationStatus: CaVerificationStatus;
  }>;
  qaReport: CaQaReport;
  approvalStatus: CaApprovalStatus;
  versionNumber: number;
  publishedCapsuleId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaGeneratedMcq {
  id: string;
  articleId: string;
  shortlistedId: string | null;
  question: string;
  questionFormat: string;
  options: [string, string, string, string];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  detailedExplanation: string;
  incorrectOptionsExplanation: Record<'A' | 'B' | 'C' | 'D', string>;
  staticSyllabusConnection: string;
  difficultyLevel: CaDifficultyLevel;
  sourceReference: string;
  qaStatus: 'Passed' | 'Flagged';
  approvalStatus: 'Pending Approval' | 'Approved' | 'Rejected' | 'Published';
  createdAt: string;
  updatedAt: string;
}

export interface CaMainsQuestion {
  id: string;
  articleId: string;
  shortlistedId: string | null;
  question: string;
  directiveVerb: string;
  marks: number;
  suggestedWordLimit: number;
  gsPaper: string;
  syllabusTopic: string;
  difficultyLevel: CaDifficultyLevel;
  keyDimensions: string[];
  suggestedStructure: string;
  approvalStatus: 'Pending Approval' | 'Approved' | 'Rejected' | 'Published';
  createdAt: string;
  updatedAt: string;
}

export interface CaModelAnswerOutline {
  id: string;
  mainsQuestionId: string;
  introduction: string;
  mainArguments: string[];
  multipleDimensions: string[];
  relevantExamples: string[];
  constitutionalReferences: string[];
  verifiedDataPoints: string[];
  challenges: string[];
  wayForward: string;
  conclusion: string;
  updatedAt: string;
}

export interface CaDraftVersion {
  id: string;
  articleId: string;
  versionNumber: number;
  snapshot: Record<string, any>;
  editedBy: string;
  changeSummary: string;
  createdAt: string;
}

export interface CaApprovalHistory {
  id: string;
  articleId: string | null;
  entityType: 'article' | 'mcq' | 'mains' | 'package';
  entityId: string;
  action: string;
  previousStatus: string;
  newStatus: string;
  reviewerNotes: string;
  reviewedBy: string;
  createdAt: string;
}

export interface CaPublishedArticle {
  id: string;
  generatedArticleId: string | null;
  currentAffairsCapsuleId: string;
  title: string;
  gsPaper: string;
  subject: string;
  publishedDate: string;
  publishedBy: string;
  publishedAt: string;
}

export interface CaAgentFeedback {
  id: string;
  articleId: string | null;
  feedbackType:
    | 'Editorial Standard'
    | 'Relevance Correction'
    | 'Rejection Example'
    | 'Approval Example'
    | 'Subject Rule';
  subjectScope: string;
  instructionText: string;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
}

export interface CaTrainingDocument {
  id: string;
  title: string;
  docCategory:
    | 'UPSC Syllabus'
    | 'Prelims PYQs'
    | 'Mains PYQs'
    | 'Official Report'
    | 'Government Policy'
    | 'Editorial Guideline'
    | 'Approved Example'
    | 'Rejected Example'
    | 'Reference Material';
  subjectTag: string;
  contentText: string;
  sourceReference: string;
  isActive: boolean;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaExecutionLog {
  id: string;
  sessionId: string | null;
  stageName: string;
  stageStatus: 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Skipped';
  message: string;
  details: Record<string, any>;
  createdAt: string;
}

export interface CaScoringSettings {
  weights: {
    syllabusRelevance: number; // default 25
    examPotential: number; // default 20
    nationalImportance: number; // default 15
    conceptualDepth: number; // default 15
    currentSignificance: number; // default 10
    staticConnection: number; // default 10
    longTermRelevance: number; // default 5
  };
  thresholds: {
    priorityAMin: number; // default 75
    priorityBMin: number; // default 55
    priorityCMin: number; // default 35
  };
  maxPriorityATopicsPerRun: number;
  maxPriorityBTopicsPerRun: number;
  customEditorialInstructions: string;
  scheduleEnabled: boolean;
  scheduleTimeIst: string;
  agentRunState: 'Idle' | 'Paused';
}

export interface CaIntelligenceDashboardStats {
  newsDiscoveredToday: number;
  newsShortlisted: number;
  priorityAArticles: number;
  priorityBArticles: number;
  draftsGenerated: number;
  mcqsGenerated: number;
  mainsQuestionsGenerated: number;
  pendingApproval: number;
  articlesPublished: number;
  failedTasks: number;
}

export interface CaIntelligenceWorkspacePayload {
  agent: any;
  aiConfigured: boolean;
  permissionStatus: { allowed: boolean; approvalRequired: boolean; reason: string };
  stats: CaIntelligenceDashboardStats;
  settings: CaScoringSettings;
  sources: CaSource[];
  sessions: CaResearchSession[];
  sourceArticles: CaSourceArticle[];
  shortlistedNews: CaShortlistedNews[];
  articles: CaGeneratedArticle[];
  mcqs: CaGeneratedMcq[];
  mainsQuestions: CaMainsQuestion[];
  outlines: CaModelAnswerOutline[];
  draftVersions: CaDraftVersion[];
  approvalHistory: CaApprovalHistory[];
  publishedArticles: CaPublishedArticle[];
  feedbackList: CaAgentFeedback[];
  trainingDocs: CaTrainingDocument[];
  executionLogs: CaExecutionLog[];
}
