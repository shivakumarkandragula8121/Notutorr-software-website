export type ExamResultStatus =
  | 'Prelims Result Declared'
  | 'Mains Result Declared'
  | 'Final Result Declared'
  | 'Awaiting Results';

export type UpscDocumentType = 'prelims_result' | 'mains_result' | 'selected_candidates';

export interface TopperExamYear {
  id: string;
  year: number;
  title: string;
  resultStatus: ExamResultStatus;
  isDefault: boolean;
  isPublished: boolean;
  rankersPdfUrl?: string;
  rankersPdfTitle?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TopperMarks {
  prelimsGs1?: number;
  prelimsCsat?: number;
  qualifyingIndianLang?: number;
  qualifyingEnglish?: number;
  essay: number;
  gs1: number;
  gs2: number;
  gs3: number;
  gs4: number;
  optionalPaper1: number;
  optionalPaper2: number;
  mainsWrittenTotal: number;
  interviewMarks: number;
  finalTotal: number;
}

export interface TopperCandidate {
  id: string;
  yearId: string;
  airRank: number;
  name: string;
  photoUrl: string;
  photoStorageKey?: string;
  photoStorageProvider?: 'supabase' | 'local';
  optionalSubject: string;
  category: 'General' | 'EWS' | 'OBC' | 'SC' | 'ST' | string;
  serviceAllotted: string;
  attemptNumber: number;
  homeState: string;
  writtenMarks: number;
  interviewMarks: number;
  totalMarks: number;
  maximumMarks: number;
  additionalInformation: string;
  isPublished: boolean;
  status: 'published' | 'draft';
  verificationSource: string;
  verificationUrl?: string;
  marks: TopperMarks;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpscResultDocument {
  id: string;
  examYearId: string;
  documentType: UpscDocumentType;
  documentTitle: string;
  originalFilename: string;
  fileUrl: string;
  downloadUrl: string;
  storageKey: string;
  storageProvider: 'supabase' | 'local';
  fileSizeBytes: number;
  fileSize: string;
  uploadDate: string;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ToppersAdminStats {
  totalYears: number;
  totalToppers: number;
  totalDocuments: number;
  publishedYears: number;
  draftYears: number;
  missingDocuments: number;
}

export interface ToppersPublicPayload {
  years: TopperExamYear[];
  defaultYearId: string;
  candidates: TopperCandidate[];
  documents: UpscResultDocument[];
}

export interface ToppersAdminPayload {
  years: TopperExamYear[];
  candidates: TopperCandidate[];
  documents: UpscResultDocument[];
  stats: ToppersAdminStats;
}

export interface ToppersSearchMatch {
  type: 'candidate';
  yearId: string;
  year: number;
  candidate: TopperCandidate;
}

export interface ToppersSearchResult {
  query: string;
  matches: ToppersSearchMatch[];
  matchingYearIds: string[];
}
