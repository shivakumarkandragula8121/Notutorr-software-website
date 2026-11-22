import { LucideIcon } from 'lucide-react';

export interface LearningSubjectItem {
  id: string;
  name: string;
  paperCode: string;
  paperTag: string;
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

export interface TopicItem {
  id: string;
  serialNumber: number;
  title: string;
  subheading?: string;
  estimatedMinutes?: number;
  isCompleted?: boolean;
  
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

export interface SubjectModule {
  id: string;
  moduleNumber: string; // e.g. "01", "02"
  title: string;
  description: string;
  topicsCount: number;
  estimatedHours: number;
  completedTopicsCount: number;
  topics: TopicItem[];
}

export interface SubjectDetailedData {
  subjectId: string;
  subjectName: string;
  paperCode: string; // Button 1 - e.g. "GS Paper 1"
  weightage: string; // Button 2 - e.g. "~35-45 Marks"
  estimatedHours: number; // Button 4 - e.g. 32 Hours
  userProgressPercent: number; // Button 5 - e.g. 25%
  modules: SubjectModule[]; // Button 3 - dropdown of modules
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
