export type TestSeriesRoute =
  | 'landing'
  | 'prelims'
  | 'prelims-active'
  | 'prelims-result'
  | 'mains'
  | 'mains-active'
  | 'mains-upload'
  | 'mains-report'
  | 'optional'
  | 'optional-active'
  | 'optional-upload'
  | 'optional-report'
  | 'all-india-live';

export type PrelimsPaperCategory = 'general-studies' | 'csat';

export interface PrelimsSubjectInfo {
  id: string;
  name: string;
  paperCategory: PrelimsPaperCategory;
  questionCount: number; // 100 for GS, 80 for CSAT
  durationMinutes: number; // 120 mins
  maxMarks: number; // 200 marks
  correctMarks: number; // 2 for GS, 2.5 for CSAT
  negativeDeduction: number; // 2/3 (0.66) for GS, 2.5/3 (0.833) for CSAT
  color: string;
  badgeBg: string;
  badgeText: string;
  description: string;
  source?: 'admin' | 'builtin';
  customQuestions?: PrelimsMCQQuestion[];
}

export interface PrelimsMCQQuestion {
  id: string;
  questionNumber: number;
  subject: string;
  topic: string;
  questionText: string;
  statements?: string[];
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  marks: number;
  negativeMarks: number;
}

export interface PrelimsTestSessionState {
  subjectId: string;
  subjectName: string;
  paperCategory: PrelimsPaperCategory;
  totalQuestions: number;
  timeRemainingSeconds: number;
  selectedAnswers: Record<number, 'A' | 'B' | 'C' | 'D'>;
  flaggedQuestions: number[]; // question numbers marked for review
  isCompleted: boolean;
  score: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracyPercentage: number;
}

export type MainsPaperCategory = 'essay' | 'gs-1' | 'gs-2' | 'gs-3' | 'gs-4';

export interface MainsSubjectInfo {
  id: MainsPaperCategory;
  name: string;
  code: string;
  questionCount: number; // 20 questions (Essay: 2 sections)
  maxMarks: number; // 250 marks
  durationMinutes: number; // 180 mins (3 hours)
  uploadBufferMinutes: number; // 20 mins for PDF upload
  description: string;
  subTopics: string[];
  source?: 'admin' | 'builtin';
  optionalSubjectName?: string;
  customMainsQuestions?: MainsTestQuestion[];
}

export interface MainsTestQuestion {
  id: string;
  qNumber: number;
  serialNo: string;
  paper: MainsPaperCategory;
  subject: string;
  topic: string;
  questionText: string;
  wordLimit: number; // 150 or 250 or 1200
  marks: number; // 10 or 15 or 125
  criteria: {
    questionMeaning: string;
    introGuidelines: string;
    bodyDimensions: string[];
    conclusionGuidelines: string;
  };
}

export interface QuestionEvaluationDetail {
  questionNumber: number;
  questionText: string;
  marksAwarded: number;
  maxMarks: number;
  questionMeaningAddressed: boolean;
  introductionRating: 'Excellent' | 'Good' | 'Average' | 'Needs Improvement';
  bodyDimensionsRating: 'Comprehensive' | 'Balanced' | 'Partial' | 'Generic';
  conclusionRating: 'Visionary' | 'Balanced' | 'Abrupt' | 'Missing';
  handwritingAndLegibility: 'Clear & Legible' | 'Readable' | 'Moderate' | 'Untidy';
  ownWordsKnowledgeScore: number; // out of 10
  perfectStructureScore: number; // out of 10
  strengths: string[];
  areasToImprove: string[];
  annotatedObservations: string;
}

export interface MainsEvaluationReport {
  paperTitle: string;
  paperCategory: string;
  totalMarksAwarded: number;
  maxTotalMarks: number;
  percentage: number;
  evaluationTimestamp: string;
  uploadFileName: string;
  handwritingSummary: string;
  overallFeedback: string;
  keyWeaknesses: string[];
  keyStrengths: string[];
  questionsEvaluation: QuestionEvaluationDetail[];
  systemDisclaimer: string;
}

export interface OptionalSubjectInfo {
  id: string;
  name: string;
  code: string;
  papers: ('paper-1' | 'paper-2')[];
  description: string;
}
