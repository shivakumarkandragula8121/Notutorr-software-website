export type ProfessorSkillId =
  | 'syllabus_deconstructor'
  | 'static_foundation_architect'
  | 'editorial_longform_notes_architect'
  | 'constitutional_committee_vault'
  | 'prelims_trap_shield'
  | 'mains_value_addition_forge'
  | 'visual_framework_designer'
  | 'pyq_trend_decoder'
  | 'last_day_revision_distiller';

export type ProfessorNoteFormat =
  | 'editorial-deep-dive'
  | 'comprehensive-foundation'
  | 'prelims-crisp-capsule'
  | 'mains-value-addition'
  | 'ncert-bridge'
  | 'one-pager-revision'
  | 'ethics-case-dossier';

export type ProfessorGsPaper =
  | 'GS Paper 1'
  | 'GS Paper 2'
  | 'GS Paper 3'
  | 'GS Paper 4'
  | 'Essay'
  | 'Prelims GS'
  | 'CSAT'
  | 'Optional';

export type ProfessorNoteStatus =
  | 'Draft'
  | 'Pending Approval'
  | 'Approved'
  | 'Published'
  | 'Revision Requested';

export interface ProfessorSkillDefinition {
  id: ProfessorSkillId;
  name: string;
  shortTitle: string;
  category: 'Pedagogy' | 'Prelims Mastery' | 'Mains Excellence' | 'Citation & Accuracy' | 'Revision';
  description: string;
  coachingBenchmark: string;
  defaultEnabled: boolean;
  promptDirective: string;
}

export interface ProfessorNoteSection {
  heading: string;
  summary: string;
  bulletPoints: string[];
  keyTerms?: string[];
}

export interface ProfessorComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ProfessorDiagramBlock {
  title: string;
  diagramType: 'Flowchart' | 'Hub-and-Spoke' | 'Timeline' | 'Hierarchy' | 'Cycle';
  asciiOrStructuredVisual: string;
  examUsageTip: string;
}

export interface ProfessorPrelimsMcq {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Moderate' | 'Tough' | 'UPSC-Standard';
}

export interface ProfessorMainsQuestion {
  question: string;
  marks: 10 | 15 | 20;
  wordLimit: number;
  directive: string;
  modelApproach: {
    introduction: string;
    bodyPoints: string[];
    conclusion: string;
  };
}

export interface ProfessorResearchCitation {
  title: string;
  url: string;
  domain: string;
  tier: 'Official Indian Primary' | 'Multilateral & Scientific' | 'Editorial & Reference' | 'Notutorr Internal';
  approved: boolean;
}

export interface ProfessorResearchDossier {
  collectedAt: string;
  liveSearchUsed: boolean;
  researchSummary: string;
  citations: ProfessorResearchCitation[];
  internalCaMatches: Array<{ title: string; date: string; gsPaper: string; source: string }>;
  internalPyqMatches: Array<{ year: number; examType: string; questionText: string }>;
}

export interface ProfessorNoteVersion {
  version: number;
  updatedAt: string;
  updatedBy: string;
  changeSummary: string;
}

export interface ProfessorNotePackage {
  id: string;
  title: string;
  subtitle: string;
  subject: string;
  gsPaper: ProfessorGsPaper;
  syllabusSubtopic: string;
  noteFormat: ProfessorNoteFormat;
  targetExamStage: 'Prelims + Mains Integrated' | 'Prelims Focused' | 'Mains Focused' | 'Interview / Essay';
  readingTimeMinutes: number;
  professorCredentialsTag: string;

  executiveOverview: string;
  whyInSpotlight?: string;
  staticFoundation: ProfessorNoteSection[];
  constitutionalLegalFramework: string[];
  currentAffairsLinkage: string[];
  comparisonTables: ProfessorComparisonTable[];
  diagramsAndFlowcharts: ProfessorDiagramBlock[];
  prelimsPowerBullets: string[];
  prelimsTrapAlerts: string[];
  mainsValueAddition: {
    dataAndReports: string[];
    caseStudiesAndExamples: string[];
    challengesAndCritique: string[];
    wayForward: string[];
  };
  pyqTrendAnalysis: {
    historicalTrend: string;
    samplePyqThemes: string[];
    predictedExamAngle: string;
  };
  faqs?: Array<{ question: string; answer: string }>;
  practiceMcqs: ProfessorPrelimsMcq[];
  practiceMainsQuestions: ProfessorMainsQuestion[];
  quickRevisionBox: {
    oneMinuteSummary: string[];
    keywordsToUnderline: string[];
    mnemonics: string[];
  };

  htmlContent: string;
  markdownContent: string;

  skillsApplied: ProfessorSkillId[];
  researchDossier?: ProfessorResearchDossier | null;
  qualityScore: number;
  status: ProfessorNoteStatus;
  version: number;
  versionHistory: ProfessorNoteVersion[];
  adminFeedback: string;
  publishedTarget?: {
    targetType: 'study_material' | 'revision_note';
    resourceId: string;
    subjectId: string;
    moduleId: string;
    chapterId: string;
    publishedAt: string;
  } | null;

  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfessorWorkspaceSettings {
  defaultNoteFormat: ProfessorNoteFormat;
  enabledSkills: ProfessorSkillId[];
  citationStrictness: 'Strict (Verified Only)' | 'Balanced Academic';
  includePracticeQuestions: boolean;
  includeDiagramsAndTables: boolean;
  customProfessorDirectives: string;
  updatedAt: string;
}

export interface ProfessorGenerateRequest {
  topic: string;
  subject: string;
  gsPaper: ProfessorGsPaper;
  syllabusSubtopic?: string;
  noteFormat?: ProfessorNoteFormat;
  targetExamStage?: ProfessorNotePackage['targetExamStage'];
  referenceMaterial?: string;
  customInstructions?: string;
  enabledSkills?: ProfessorSkillId[];
  enableLiveResearch?: boolean;
}

export interface ProfessorWorkspacePayload {
  agent: import('./agents').NotutorrAgent | null;
  aiConfigured: boolean;
  permissionStatus: { allowed: boolean; approvalRequired: boolean; reason: string };
  skillsCatalog: ProfessorSkillDefinition[];
  settings: ProfessorWorkspaceSettings;
  notes: ProfessorNotePackage[];
  stats: {
    totalNotes: number;
    drafts: number;
    pendingApproval: number;
    approved: number;
    published: number;
    subjectsCovered: number;
  };
}
