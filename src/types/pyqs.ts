export type PYQStage = 'prelims' | 'mains' | 'optional' | 'languages';
export type PrelimsPaperType = 'general-studies' | 'csat';
export type MainsPaperType = 'essay' | 'gs-1' | 'gs-2' | 'gs-3' | 'gs-4';
export type OptionalPaperType = 'paper-1' | 'paper-2';
export type LanguagePaperType = 'paper-1' | 'paper-2';

export interface PYQThematicBarItem {
  subject: string;
  count: number;
  percentage: number;
  color: string;
}

export interface PYQPrelimsMCQ {
  id: string;
  year: number;
  paperType: PrelimsPaperType;
  questionNumber: number;
  serialNo: string;
  subject: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionText: string;
  statements?: string[];
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  staticLinkage?: string;
  currentLinkage?: string;
}

export interface PYQMainsQuestionItem {
  id: string;
  year: number;
  paper: MainsPaperType;
  paperLabel: string; // e.g. "GS Paper 1"
  questionNumber: number;
  serialNo: string; // e.g. "Q.01"
  questionText: string;
  subject: string;
  wordLimit: number; // e.g. 150 or 250 or 1200
  marks: number; // e.g. 10 or 15 or 125
  framework?: {
    introduction: string;
    bodyDimensions: string[];
    conclusion: string;
    strategyNotes?: string;
  };
}

export interface PYQOptionalQuestionItem {
  id: string;
  subjectId: string; // e.g. "sociology", "psir"
  subjectName: string; // e.g. "Sociology"
  paper: OptionalPaperType; // "paper-1" | "paper-2"
  paperLabel: string; // e.g. "Paper 1"
  year: number;
  questionNumber: number;
  serialNo: string; // e.g. "Q.01"
  questionText: string;
  topic: string; // e.g. "Sociological Thinkers: Karl Marx"
  wordLimit: number; // e.g. 150 or 250
  marks: number; // e.g. 10 or 20
  framework?: {
    introduction: string;
    bodyDimensions: string[];
    conclusion: string;
  };
}

export interface OptionalSubjectMeta {
  id: string;
  name: string;
  code: string;
  description: string;
}

export interface PYQLanguageMeta {
  id: string;
  name: string;
  code: string;
  category: 'literature' | 'compulsory';
  description: string;
}

export interface PYQLanguageQuestionItem {
  id: string;
  languageId: string;
  languageName: string;
  paper: LanguagePaperType;
  paperLabel: string;
  year: number;
  questionNumber: number;
  serialNo: string;
  questionText: string;
  topic: string;
  wordLimit: number;
  marks: number;
  framework?: {
    introduction: string;
    bodyDimensions: string[];
    conclusion: string;
  };
}
