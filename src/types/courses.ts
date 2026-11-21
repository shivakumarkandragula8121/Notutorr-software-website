// NOTUTORR IAS - Course & Learning Platform Types

export type CoursePublicationStatus = 'published' | 'draft' | 'archived';

export interface CoursePaper {
  id: string;
  paperNumber: string; // '01', '02', '03', '04', '05', '06', '07'
  code: string; // 'ESSAY', 'GS-1', 'GS-2', 'GS-3', 'GS-4', 'LANGUAGES', 'OPTIONAL'
  title: string;
  subtitle: string;
  description: string;
  coverImage: string;
  iconName: string;
  status: CoursePublicationStatus;
  order: number;
  subjectsCount: number;
  totalLessons: number;
  completedLessons: number;
  enrolledStudentsCount: number;
}

export interface CourseSubject {
  id: string;
  paperId: string;
  code: string;
  title: string;
  faculty: string;
  facultyRole: string;
  facultyAvatar: string;
  coverImage: string;
  description: string;
  syllabusCoverage: string;
  estimatedHours: number;
  totalTopics: number;
  totalLessons: number;
  completedLessons: number;
  status: CoursePublicationStatus;
  order: number;
}

export interface CourseTopic {
  id: string;
  subjectId: string;
  paperId: string;
  title: string;
  order: number;
  description: string;
  status: CoursePublicationStatus;
}

export interface CourseLesson {
  id: string;
  topicId: string;
  subjectId: string;
  paperId: string;
  title: string;
  lessonNumber: number;
  durationMinutes: number;
  durationFormatted: string;
  videoUrl: string;
  thumbnailUrl: string;
  faculty: string;
  facultyRole: string;
  keyHighlights: string[];
  order: number;
  status: CoursePublicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StudyMaterialSection {
  id: string;
  title: string;
  content: string; // Structured reading paragraphs
  keyPoints?: string[];
  tableData?: {
    headers: string[];
    rows: string[][];
  };
  diagramCaption?: string;
  diagramSvg?: string;
  upscRelevance?: string;
}

export interface CourseStudyMaterial {
  lessonId: string;
  title: string;
  readingTimeMinutes: number;
  overview: string;
  sections: StudyMaterialSection[];
  importantFacts: string[];
  upscRelevanceVerdict: string;
  conclusion: string;
  pdfDownloadUrl?: string;
  fileSizeBytes?: number;
}

export interface RevisionFact {
  label: string;
  value: string;
}

export interface RevisionDefinition {
  term: string;
  definition: string;
}

export interface RevisionTimelineEvent {
  year: string;
  event: string;
  significance: string;
}

export interface RevisionPersonality {
  name: string;
  role: string;
  contribution: string;
}

export interface RevisionComparisonRow {
  feature: string;
  col1Val: string;
  col2Val: string;
}

export interface RevisionMindMapNode {
  id: string;
  title: string;
  subitems: string[];
}

export interface RevisionArticleCase {
  reference: string;
  summary: string;
}

export interface CourseRevisionNotes {
  lessonId: string;
  quickSummary: string;
  importantFacts: RevisionFact[];
  keyDefinitions: RevisionDefinition[];
  timelineDates: RevisionTimelineEvent[];
  personalities: RevisionPersonality[];
  comparisonTable: {
    title: string;
    col1Header: string;
    col2Header: string;
    rows: RevisionComparisonRow[];
  };
  mindMapNodes: RevisionMindMapNode[];
  prelimsHighYield: string[];
  mainsAnalyticalPoints: string[];
  keyArticlesAndCases: RevisionArticleCase[];
  lastMinuteChecklist: string[];
}

export type QuestionExamStage = 'Prelims' | 'Mains';

export interface CourseQuestion {
  id: string;
  lessonId: string;
  subjectId: string;
  paperId: string;
  type: 'prelims_pyq' | 'mains_pyq' | 'topic_mcq' | 'practice_test';
  year?: number;
  examStage: QuestionExamStage;
  marks?: number; // 10 or 15
  wordLimit?: number; // 150 or 250
  directiveWord?: string; // 'Discuss', 'Critically Examine', 'Elucidate', 'Evaluate', 'Comment'
  suggestedTimeMinutes?: number;
  question: string;
  options?: string[]; // 4 options for Prelims & MCQs
  correctOptionIndex?: number;
  explanation: string;
  subtopicTag: string;
  modelAnswer?: {
    introduction: string;
    bodyDimensions: Array<{ heading: string; points: string[] }>;
    diagramRepresentation?: string;
    conclusion: string;
    evaluationRubric: Array<{ criteria: string; weightage: string; checklist: string }>;
  };
}

export interface AnswerSubmission {
  id: string;
  questionId: string;
  lessonId: string;
  studentAnswer: string;
  wordCount: number;
  charCount: number;
  submittedAt: string;
  status: 'draft' | 'submitted' | 'evaluated';
  selfScore?: number;
  feedbackNotes?: string;
}

export interface StudentCourseProgress {
  completedLessonIds: string[];
  lessonVideoPosition: Record<string, number>; // in seconds
  studyMaterialProgress: Record<string, number>; // 0 - 100%
  bookmarkedQuestionIds: string[];
  mcqAttempts: Record<
    string,
    {
      selectedIndex: number;
      isCorrect: boolean;
      timestamp: string;
    }
  >;
  submissions: Record<string, AnswerSubmission>;
  personalNotes?: Record<string, string>; // lessonId -> student personal notes
}

export type ActiveLessonLearningTab =
  | 'study-material'
  | 'answer-help'
  | 'pyq-mcq'
  | 'lesson-notes'
  | 'revision-notes'
  | 'answer-writing';

export interface CourseFilterState {
  searchQuery: string;
  paperId: string;
  subjectId?: string;
}
