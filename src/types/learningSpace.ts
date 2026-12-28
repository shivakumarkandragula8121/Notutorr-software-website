import { LucideIcon } from 'lucide-react';
import { ExamScope } from './examination';

export type LearningSpaceTrack = 'study-material' | 'ncert' | 'optional';

export interface LearningSubjectItem {
  id: string;
  name: string;
  paperCode: string;
  paperTag: string;
  track?: LearningSpaceTrack;
  examScope?: ExamScope;
  classRange?: string;
  iconBg: string;
  iconColor: string;
  weightage: string;
  modulesCount: number;
  lecturesCount: number;
  estimatedHours: number;
  description: string;
  syllabusTopics: string[];
}

export interface PrelimsQuestion {
  id: string;
  questionNumber: number;
  year?: string; // For PYQs
  difficulty?: 'Foundational' | 'Moderate' | 'High-Yield';
  question: string;
  options: string[];
  correctOption: number; // 0 for A, 1 for B, 2 for C, 3 for D
  explanation: string;
  topicRef?: string;
}

export interface MainsQuestion {
  id: string;
  year?: string; // For PYQs
  marks: string; // e.g. "10 Marks" or "15 Marks"
  wordLimit: string; // e.g. "150 Words" or "250 Words"
  question: string;
  directive?: string; // e.g. "Discuss", "Critically analyze", "Elucidate"
  demandOfQuestion?: string;
  evaluationCriteria?: string[];
  modelAnswerFramework?: {
    introduction: string;
    dimensions: { heading: string; points: string[] }[];
    valueAddition?: string; // flowcharts, quotes, committee reports
    conclusion: string;
  };
  modelFramework?: {
    introduction: string;
    coreArguments: string[];
    valueAdditionTip?: string;
    conclusion: string;
  };
}

export interface TopicVideoInfo {
  title: string;
  faculty: string;
  facultyDesignation: string;
  duration: string;
  hasAccess: boolean; // if false, displays "no access for the user"
  videoUrl?: string;
  thumbnailUrl?: string;
  chapters: { time: string; title: string }[];
}

export interface TopicDocumentInfo {
  title: string;
  subtitle: string;
  readTime: string;
  lastUpdated: string;
  pdfFileName: string;
  pdfDataUrl?: string;
  sections: {
    heading: string;
    subheading?: string;
    content: string[];
    keyTakeaway?: string;
    table?: {
      headers: string[];
      rows: string[][];
    };
  }[];
}

export type ResourceTypeKey = 'video' | 'notes' | 'revision-notes' | 'pyqs' | 'mcqs';

export interface ChapterActivityProgress {
  chapterId: string;
  videoWatched: boolean;
  videoProgressPct: number;
  materialCompleted: boolean;
  revisionCompleted: boolean;
  pyqPracticed: boolean;
  mcqPracticed: boolean;
  mcqBestScore?: number | null;
  mcqTotalMarks?: number | null;
  completionPct: number;
  isCompleted: boolean;
  updatedAt?: string;
}

export interface ChapterResourceMeta {
  resourceType: ResourceTypeKey;
  isAvailable: boolean;
  requiredPlan: 'Free' | 'Basic' | 'Pro' | 'Premium';
  hasAccess?: boolean;
}

export interface TopicItem {
  id: string;
  serialNumber: number;
  title: string;
  subheading?: string;
  estimatedMinutes?: number;
  isCompleted?: boolean;
  completionPct?: number;
  progress?: ChapterActivityProgress;
  resourceMeta?: Record<ResourceTypeKey, ChapterResourceMeta>;
  
  // Icon 1 - Media Play Button
  video: TopicVideoInfo;
  
  // Icon 2 - Notes (Comprehensive doc)
  notes: TopicDocumentInfo;
  
  // Icon 3 - Revision Notes (Quick revision bullet doc)
  revisionNotes: TopicDocumentInfo;
  
  // Icon 4 - PYQs (Prelims and Mains)
  hasPYQs: boolean;
  pyqs: {
    prelims: PrelimsQuestion[];
    mains: MainsQuestion[];
  };
  
  // Icon 5 - MCQs Practice (Prelims live quiz + Mains practice question)
  mcqs: {
    prelimsQuestions: PrelimsQuestion[];
    mainsPractice: MainsQuestion;
  };
}

export type ModuleStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface SubjectModule {
  id: string;
  moduleNumber: string; // e.g. "01", "02"
  title: string;
  description: string;
  topicsCount: number;
  estimatedHours: number;
  completedTopicsCount: number;
  completionPct?: number;
  status?: ModuleStatus;
  topics: TopicItem[];
}

export interface SubjectDetailedData {
  subjectId: string;
  subjectName: string;
  paperName?: string; // e.g. "General Studies"
  paperNumber?: string; // e.g. "Paper I"
  paperCode: string; // e.g. "GS Paper 1"
  track?: LearningSpaceTrack;
  classRange?: string;
  prelimsWeightageMarks?: string; // e.g. "12-16 Marks"
  mainsWeightageMarks?: string; // e.g. "20-25 Marks"
  weightage: string; // Combined or legacy weightage
  estimatedHours: number;
  modulesCount?: number;
  userProgressPercent: number;
  modules: SubjectModule[];
}

export interface SubSubjectOption {
  id: string;
  name: string;
  shortName: string;
  paperCode: string;
  weightage: string;
  estimatedHours: number;
  description: string;
  modules: SubjectModule[];
}
