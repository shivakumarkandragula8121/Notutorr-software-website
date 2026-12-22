export interface CurrentAffairsSyllabusMapping {
  paper: string;
  topic: string;
  relevanceType: 'Prelims' | 'Mains' | 'Both';
}

export interface CurrentAffairsPrelimsPointer {
  title: string;
  explanation: string;
}

export interface CurrentAffairsMainsQuestion {
  question: string;
  marks: number;
  wordLimit: number;
  framework: {
    introduction: string;
    bodyDimensions: string[];
    conclusion: string;
  };
}

export interface CurrentAffairsAnalysisSection {
  heading: string;
  paragraphs: string[];
  bulletPoints?: string[];
  tableData?: {
    headers: string[];
    rows: string[][];
  };
}

export interface CurrentAffairsWordDocument {
  title: string;
  subtitle: string;
  readTime: string;
  lastUpdated: string;
  sourceCitation: string;
  sourceEdition?: string;
  pdfFileName?: string;
  syllabusMapping: CurrentAffairsSyllabusMapping[];
  context: string;
  keyHighlights: string[];
  detailedAnalysis: CurrentAffairsAnalysisSection[];
  prelimsPointers: CurrentAffairsPrelimsPointer[];
  prelimsMcq?: {
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  };
  mainsPracticeQuestion?: CurrentAffairsMainsQuestion;
  imageLinks?: Array<{ url: string; caption?: string }>;
  sourcesAttribution: string;
}

export interface DailyCurrentAffairsTopic {
  id: string;
  serialNo: string; // e.g. "01", "02"
  date: string; // YYYY-MM-DD
  displayDate: string; // e.g. "Sunday, 22 November 2026"
  topicName: string;
  paperName: string; // e.g. "GS Paper 2", "GS Paper 3"
  paperTag: string; // e.g. "GS Paper II · International Relations"
  subjectName: string; // e.g. "International Relations", "Economy"
  source: string; // e.g. "The Hindu", "Indian Express", "PIB"
  sourceCitation: string; // e.g. "The Hindu · Page 01 (National Edition)"
  tags: string[];
  summary: string;
  wordDocument: CurrentAffairsWordDocument;
}

export interface DailyCurrentAffairsCollection {
  date: string; // YYYY-MM-DD
  displayDate: string;
  dayName: string;
  formattedDate: string;
  topics: DailyCurrentAffairsTopic[];
}
