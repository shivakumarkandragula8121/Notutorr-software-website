import { CandidateInfo } from './practiceAssessmentData';
import type { ExamId } from '../types/examination';

export type MainsExamPaperId =
  | 'essay'
  | 'gs-1'
  | 'gs-2'
  | 'gs-3'
  | 'gs-4'
  | 'indian-language'
  | 'english-compulsory'
  | 'optional-1'
  | 'optional-2';

export interface MainsPaperConfig {
  id: MainsExamPaperId;
  paperOrder: number;
  paperCode: string;
  name: string;
  subjectsCovered: string[];
  durationMinutes: number;
  maxMarks: number;
  usesOptionalSubject?: boolean;
  defaultQuestionCount: number;
}

export interface MainsExamQuestionConfig {
  questionNumber: number;
  sectionLabel: string;
  subject: string;
  questionText: string;
  marks: number;
  wordLimit: number;
}

export type MainsQuestionStatus = 'uploaded' | 'pending-upload' | 'not-attempted';

export interface MainsUploadedFileItem {
  fileName: string;
  mimeType: string;
  previewUrl?: string;
  sizeKb: number;
}

export interface MainsQuestionAttemptState {
  questionNumber: number;
  status: MainsQuestionStatus;
  evaluationId?: string | null;
  files: MainsUploadedFileItem[];
  extractedText?: string;
  wordCount?: number;
  evaluationStatus: 'not-evaluated' | 'evaluated';
  suggestedMarks?: number;
  maxMarks?: number;
  evaluationSummary?: string;
}

export interface MainsFullLengthAttemptRecord {
  id: string;
  examId?: ExamId;
  paperId: MainsExamPaperId;
  paperName: string;
  candidateName: string;
  state?: string;
  district?: string;
  dateISO: string;
  dateFormatted: string;
  durationMinutes: number;
  timeTakenMinutes: number;
  questionsConfigured: MainsExamQuestionConfig[];
  questionStates: Record<number, MainsQuestionAttemptState>;
  answersUploadedCount: number;
  pendingUploadsCount: number;
  notAttemptedCount: number;
  evaluationStatus: 'Pending Upload' | 'Pending Evaluation' | 'Partially Evaluated' | 'Evaluated';
  finalMarks?: number;
  maxMarks: number;
  isSamplePrototype?: boolean;
}

export type AwpCategoryId =
  | 'essay'
  | 'gs-1'
  | 'gs-2'
  | 'gs-3'
  | 'gs-4'
  | 'optional-1'
  | 'optional-2';

export interface DailyAwpRecord {
  id: string;
  examId?: ExamId;
  dateISO: string;
  dateFormatted: string;
  categoryId: AwpCategoryId;
  subjectLabel: string;
  questionText: string;
  wordLimit: number;
  maxMarks: number;
  scheduledWritingMinutes: number;
  uploadWindowMinutes: number;
  uploadStatus: 'Uploaded' | 'Upload Missed (Pending)';
  evaluationStatus: 'Not Evaluated' | 'Evaluated';
  suggestedMarks?: number;
  evaluationId?: string | null;
  files?: MainsUploadedFileItem[];
  extractedText?: string;
  evaluationSummary?: string;
  sessionLocked: boolean;
  isSamplePrototype?: boolean;
}

export function getMainsPapersSchedule(optionalSubject?: string, examId: ExamId = 'UPSC_CSE'): MainsPaperConfig[] {
  if (examId === 'APPSC_GROUP_1') {
    return [
      {
        id: 'essay',
        paperOrder: 1,
        paperCode: 'PAPER I – ESSAY',
        name: 'General Essay (APPSC)',
        subjectsCovered: ['Current Affairs & Socio-Political Themes', 'Andhra Pradesh Regional Development'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 3,
      },
      {
        id: 'gs-1',
        paperOrder: 2,
        paperCode: 'PAPER II – HISTORY & GEOGRAPHY',
        name: 'History, Culture & Geography (India & AP)',
        subjectsCovered: ['Indian Heritage & History', 'Andhra Pradesh History & Culture', 'AP Geography & Basins'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 15,
      },
      {
        id: 'gs-2',
        paperOrder: 3,
        paperCode: 'PAPER III – POLITY, GOVERNANCE & ETHICS',
        name: 'Polity, Constitution, Law & Ethics',
        subjectsCovered: ['Indian Constitution', 'AP Governance & Administration', 'Public Service Ethics'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 15,
      },
      {
        id: 'gs-3',
        paperOrder: 4,
        paperCode: 'PAPER IV – ECONOMY & DEVELOPMENT',
        name: 'Economy & Development (India & AP)',
        subjectsCovered: ['Indian Economy & Budgeting', 'AP Socio-Economic Survey', 'Irrigation & Corridors'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 15,
      },
      {
        id: 'gs-4',
        paperOrder: 5,
        paperCode: 'PAPER V – SCIENCE, TECH & ENVIRONMENT',
        name: 'Science, Technology & Environmental Issues',
        subjectsCovered: ['ISRO, ICT & Biotechnology', 'Biodiversity & Climate', 'Coastal Disaster Management'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 15,
      },
      {
        id: 'indian-language',
        paperOrder: 6,
        paperCode: 'QUALIFYING – TELUGU',
        name: 'Telugu Paper (Qualifying)',
        subjectsCovered: ['Comprehension', 'Précis', 'Grammar & Correspondence'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 6,
      },
      {
        id: 'english-compulsory',
        paperOrder: 7,
        paperCode: 'QUALIFYING – ENGLISH',
        name: 'English Paper (Qualifying)',
        subjectsCovered: ['Reading & Précis', 'Official Letters', 'Grammar'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 6,
      },
    ];
  }

  if (examId === 'TGPSC_GROUP_1') {
    return [
      {
        id: 'essay',
        paperOrder: 1,
        paperCode: 'PAPER I – ESSAY',
        name: 'General Essay (TGPSC)',
        subjectsCovered: ['Contemporary Socio-Economic Issues', 'Telangana Policy & Governance'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 3,
      },
      {
        id: 'gs-1',
        paperOrder: 2,
        paperCode: 'PAPER II – HISTORY, CULTURE & GEOGRAPHY',
        name: 'History, Culture & Geography (India & Telangana)',
        subjectsCovered: ['Indian Heritage & Modern India', 'Telangana Dynasties & Heritage', 'Telangana Geography'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 15,
      },
      {
        id: 'gs-2',
        paperOrder: 3,
        paperCode: 'PAPER III – SOCIETY, POLITY & GOVERNANCE',
        name: 'Indian Society, Constitution & Governance',
        subjectsCovered: ['Telangana Society & Tribes', 'Indian Constitution', 'Telangana Administration & Acts'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 15,
      },
      {
        id: 'gs-3',
        paperOrder: 4,
        paperCode: 'PAPER IV – ECONOMY & DEVELOPMENT',
        name: 'Economy & Development (India & Telangana)',
        subjectsCovered: ['Indian Macro Economy', 'Telangana Socio-Economic Outlook', 'Irrigation & TS-iPASS'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 15,
      },
      {
        id: 'gs-4',
        paperOrder: 5,
        paperCode: 'PAPER V – SCIENCE, TECH & DATA INTERPRETATION',
        name: 'Science, Tech & Data Interpretation',
        subjectsCovered: ['S&T Applications', 'Environmental Issues', 'Data Interpretation & Problem Solving'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 15,
      },
      {
        id: 'indian-language',
        paperOrder: 6,
        paperCode: 'PAPER VI – TELANGANA MOVEMENT',
        name: 'Telangana Movement & State Formation (1948–2014)',
        subjectsCovered: ['Idea of Telangana (1948–1970)', 'Mobilisational Phase (1971–1990)', 'State Formation (1991–2014)'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 15,
      },
      {
        id: 'english-compulsory',
        paperOrder: 7,
        paperCode: 'QUALIFYING – ENGLISH',
        name: 'General English (Qualifying)',
        subjectsCovered: ['Comprehension', 'Précis', 'Grammar & Report Drafting'],
        durationMinutes: 180,
        maxMarks: 150,
        defaultQuestionCount: 6,
      },
    ];
  }

  const optName = optionalSubject?.trim() || 'Optional Subject';
  return [
    {
      id: 'essay',
      paperOrder: 1,
      paperCode: 'PAPER 1 – ESSAY',
      name: 'Essay',
      subjectsCovered: ['Philosophical & Socio-Economic Reflections', 'Section A & Section B'],
      durationMinutes: 180,
      maxMarks: 250,
      defaultQuestionCount: 2,
    },
    {
      id: 'gs-1',
      paperOrder: 2,
      paperCode: 'PAPER 2 – GENERAL STUDIES I',
      name: 'General Studies I',
      subjectsCovered: ['Indian Heritage & Culture', 'History & Geography', 'Indian Society'],
      durationMinutes: 180,
      maxMarks: 250,
      defaultQuestionCount: 20,
    },
    {
      id: 'gs-2',
      paperOrder: 3,
      paperCode: 'PAPER 3 – GENERAL STUDIES II',
      name: 'General Studies II',
      subjectsCovered: ['Constitution & Polity', 'Governance', 'Social Justice', 'International Relations'],
      durationMinutes: 180,
      maxMarks: 250,
      defaultQuestionCount: 20,
    },
    {
      id: 'gs-3',
      paperOrder: 4,
      paperCode: 'PAPER 4 – GENERAL STUDIES III',
      name: 'General Studies III',
      subjectsCovered: ['Economy', 'Science & Technology', 'Environment', 'Internal Security', 'Disaster Management'],
      durationMinutes: 180,
      maxMarks: 250,
      defaultQuestionCount: 20,
    },
    {
      id: 'gs-4',
      paperOrder: 5,
      paperCode: 'PAPER 5 – GENERAL STUDIES IV',
      name: 'General Studies IV',
      subjectsCovered: ['Ethics', 'Integrity', 'Aptitude', 'Case Studies'],
      durationMinutes: 180,
      maxMarks: 250,
      defaultQuestionCount: 12,
    },
    {
      id: 'indian-language',
      paperOrder: 6,
      paperCode: 'PAPER 6 – INDIAN LANGUAGE',
      name: 'Indian Language (Compulsory)',
      subjectsCovered: ['Essay', 'Reading Comprehension', 'Précis Writing', 'Translation & Usage'],
      durationMinutes: 180,
      maxMarks: 300,
      defaultQuestionCount: 5,
    },
    {
      id: 'english-compulsory',
      paperOrder: 7,
      paperCode: 'PAPER 7 – ENGLISH',
      name: 'English (Compulsory)',
      subjectsCovered: ['Essay Writing', 'Reading Comprehension', 'Précis', 'Grammar & Vocabulary'],
      durationMinutes: 180,
      maxMarks: 300,
      defaultQuestionCount: 5,
    },
    {
      id: 'optional-1',
      paperOrder: 8,
      paperCode: 'PAPER 8 – OPTIONAL SUBJECT I',
      name: `${optName} – Paper I`,
      subjectsCovered: [`${optName} Foundational Theories`, 'Comparative Perspectives'],
      durationMinutes: 180,
      maxMarks: 250,
      usesOptionalSubject: true,
      defaultQuestionCount: 8,
    },
    {
      id: 'optional-2',
      paperOrder: 9,
      paperCode: 'PAPER 9 – OPTIONAL SUBJECT II',
      name: `${optName} – Paper II`,
      subjectsCovered: [`${optName} Indian Context`, 'Contemporary Applications'],
      durationMinutes: 180,
      maxMarks: 250,
      usesOptionalSubject: true,
      defaultQuestionCount: 8,
    },
  ];
}

const MAINS_PROMPTS_BY_PAPER: Record<MainsExamPaperId, Array<{ subject: string; text: string; marks: number; wordLimit: number }>> = {
  essay: [
    {
      subject: 'Section A · Philosophical Essay',
      text: 'Write an essay on: "Truth is not merely the absence of falsehood; it is the courage to examine our own certainties." Choose one topic from Section A and develop a multi-dimensional philosophical and socio-historical essay.',
      marks: 125,
      wordLimit: 1000,
    },
    {
      subject: 'Section B · Governance & Society Essay',
      text: 'Write an essay on: "Technology amplifies human intent; only institutional wisdom turns innovation into human dignity." Address economic, ethical, global, and Constitutional facets.',
      marks: 125,
      wordLimit: 1000,
    },
  ],
  'gs-1': [
    {
      subject: 'Indian Heritage & Culture',
      text: 'Examine how rock-cut temple architecture in Peninsular India evolved from early structural experimentation to mature Dravida monumentality. Illustrate with prominent dynastic sites.',
      marks: 10,
      wordLimit: 150,
    },
    {
      subject: 'Modern History',
      text: 'Discuss how socio-religious reform movements of the nineteenth century laid the ideological groundwork for constitutional nationalism and social justice in India.',
      marks: 15,
      wordLimit: 250,
    },
    {
      subject: 'Geography',
      text: 'Account for the increasing frequency of urban cloudbursts and flash floods in Himalayan and peninsular cities. Suggest ecologically sensitive urban planning remedies.',
      marks: 15,
      wordLimit: 250,
    },
    {
      subject: 'Indian Society',
      text: 'Analyze the dual impact of digital platform economies on women’s workforce participation and informal care burdens in urban India.',
      marks: 10,
      wordLimit: 150,
    },
  ],
  'gs-2': [
    {
      subject: 'Constitution & Polity',
      text: 'Critically examine the role of Parliamentary Standing Committees in ensuring executive accountability during legislative scrutiny. Suggest reforms to strengthen their institutional efficacy.',
      marks: 15,
      wordLimit: 250,
    },
    {
      subject: 'Governance & Federalism',
      text: 'How has cooperative fiscal federalism evolved under the Goods and Services Tax (GST) Council? Evaluate the tensions between revenue centralization and state fiscal autonomy.',
      marks: 15,
      wordLimit: 250,
    },
    {
      subject: 'Social Justice',
      text: 'Evaluate the effectiveness of Aspirational Districts Programme in bridging sub-national human development disparities through data-driven convergence.',
      marks: 10,
      wordLimit: 150,
    },
    {
      subject: 'International Relations',
      text: 'Examine India’s strategic balancing act in West Asia amidst shifting geopolitical alignments and connectivity corridors such as IMEC.',
      marks: 15,
      wordLimit: 250,
    },
  ],
  'gs-3': [
    {
      subject: 'Indian Economy',
      text: 'Distinguish between capital expenditure-led multiplier growth and consumption-driven stimulus. How should India balance fiscal consolidation under the FRBM framework with green infrastructure investment?',
      marks: 15,
      wordLimit: 250,
    },
    {
      subject: 'Science & Technology',
      text: 'Discuss the strategic imperatives of building a sovereign semiconductor fabrication and design ecosystem in India. Highlight key bottlenecks in talent and supply-chain readiness.',
      marks: 10,
      wordLimit: 150,
    },
    {
      subject: 'Environment & Disaster Management',
      text: 'Evaluate India’s transition commitments towards Net Zero 2070 in the power and transport sectors without compromising energy affordability for industrializing states.',
      marks: 15,
      wordLimit: 250,
    },
    {
      subject: 'Internal Security',
      text: 'Critically analyze the evolving challenges of hybrid cyber-threats to critical financial and energy infrastructure. Suggest a unified national cyber resilience architecture.',
      marks: 10,
      wordLimit: 150,
    },
  ],
  'gs-4': [
    {
      subject: 'Ethics & Human Values (Section A)',
      text: 'What do you understand by "constitutional morality" as distinguished from public morality? Illustrate how an administrator resolves conflicts between personal conscience and statutory duty.',
      marks: 10,
      wordLimit: 150,
    },
    {
      subject: 'Probity in Governance (Section A)',
      text: 'Transparency without empathy risks bureaucratic rigidity, while empathy without integrity breeds favoritism. Critically examine this statement in public service delivery.',
      marks: 10,
      wordLimit: 150,
    },
    {
      subject: 'Applied Ethics Case Study (Section B)',
      text: 'Case Study: You are the District Collector of an industrially backward district where a major lithium-processing investor promises 4,000 jobs, but tribal gram sabhas raise groundwater contamination concerns. Analyze the stakeholders, ethical dilemmas, and outline your principled administrative course of action.',
      marks: 20,
      wordLimit: 250,
    },
  ],
  'indian-language': [
    {
      subject: 'Short Essay Writing',
      text: 'Write an essay (approx. 600 words) in your selected Scheduled Language on: "The role of mother-tongue education in fostering scientific creativity and inclusive citizenship."',
      marks: 100,
      wordLimit: 600,
    },
    {
      subject: 'Précis & Passage Comprehension',
      text: 'Read the literary prose passage provided and summarize its central argument into one-third of its original length in clear idiomatic prose.',
      marks: 60,
      wordLimit: 200,
    },
    {
      subject: 'Translation & Idiomatic Usage',
      text: 'Translate the provided English administrative and constitutional extract accurately into the Indian language, preserving technical and civic nuances.',
      marks: 40,
      wordLimit: 250,
    },
  ],
  'english-compulsory': [
    {
      subject: 'Essay Writing',
      text: 'Write an essay of about 600 words on: "Civic responsibility in an era of algorithmic information bubbles."',
      marks: 100,
      wordLimit: 600,
    },
    {
      subject: 'Reading Comprehension',
      text: 'Analyze the economic passage and answer the five inferential questions in your own clear and concise words without lifting verbatim sentences.',
      marks: 75,
      wordLimit: 250,
    },
    {
      subject: 'Précis Writing',
      text: 'Write a précis of the 480-word passage in approximately 160 words, adhering strictly to grammatical precision and neutral third-person reporting.',
      marks: 75,
      wordLimit: 160,
    },
  ],
  'optional-1': [
    {
      subject: 'Foundational Theory',
      text: 'Critically evaluate the methodological debate between positivist empiricism and interpretive understanding in explaining social and institutional change.',
      marks: 20,
      wordLimit: 250,
    },
    {
      subject: 'Thinkers & Paradigms',
      text: 'Compare the concept of structural power and hegemony in classical theory with contemporary post-structural critiques.',
      marks: 15,
      wordLimit: 200,
    },
    {
      subject: 'Short Notes',
      text: 'Examine the relevance of institutional path dependency in reform trajectories across developing democracies.',
      marks: 10,
      wordLimit: 150,
    },
  ],
  'optional-2': [
    {
      subject: 'Indian Context & Policy',
      text: 'Assess the changing dynamics of agrarian mobilization, supply chains, and rural governance institutions in contemporary India.',
      marks: 20,
      wordLimit: 250,
    },
    {
      subject: 'Contemporary Applications',
      text: 'Discuss how decentralization through Panchayati Raj Institutions can be aligned with climate adaptation planning at the block level.',
      marks: 15,
      wordLimit: 200,
    },
    {
      subject: 'Critical Appraisal',
      text: 'Evaluate recent judicial and regulatory interventions in balancing developmental imperatives with constitutional safeguards.',
      marks: 10,
      wordLimit: 150,
    },
  ],
};

export function generatePaperQuestions(paper: MainsPaperConfig): MainsExamQuestionConfig[] {
  const templates = MAINS_PROMPTS_BY_PAPER[paper.id] || MAINS_PROMPTS_BY_PAPER['gs-1'];
  const count = paper.defaultQuestionCount;
  const list: MainsExamQuestionConfig[] = [];

  for (let i = 0; i < count; i++) {
    const qNum = i + 1;
    const tpl = templates[i % templates.length];
    const setRound = Math.floor(i / templates.length) + 1;

    // For GS papers 1-3: first 10 questions 10 marks / 150w, next 10 questions 15 marks / 250w (authentic UPSC pattern)
    let marks = tpl.marks;
    let wordLimit = tpl.wordLimit;
    if (paper.id === 'gs-1' || paper.id === 'gs-2' || paper.id === 'gs-3') {
      marks = qNum <= 10 ? 10 : 15;
      wordLimit = qNum <= 10 ? 150 : 250;
    }

    list.push({
      questionNumber: qNum,
      sectionLabel:
        paper.id === 'essay'
          ? qNum === 1
            ? 'Section A'
            : 'Section B'
          : paper.id === 'gs-4'
            ? qNum <= 6
              ? 'Section A (Theory)'
              : 'Section B (Case Studies)'
            : qNum <= 10
              ? 'Part I (150 Words)'
              : 'Part II (250 Words)',
      subject: paper.usesOptionalSubject ? `${paper.name} · ${tpl.subject}` : tpl.subject,
      questionText: setRound === 1 ? tpl.text : `[Q.${qNum} · Practice Item] ${tpl.text}`,
      marks,
      wordLimit,
    });
  }
  return list;
}

export interface AwpCategoryOption {
  id: AwpCategoryId;
  label: string;
  wordLimits: number[];
  marksOptions: number[];
}

export function getAwpCategories(optionalSubject?: string, examId: ExamId = 'UPSC_CSE'): AwpCategoryOption[] {
  if (examId === 'APPSC_GROUP_1') {
    return [
      { id: 'essay', label: 'General Essay (APPSC)', wordLimits: [500, 1000], marksOptions: [30, 50] },
      { id: 'gs-1', label: 'Paper II · AP History & Geography', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
      { id: 'gs-2', label: 'Paper III · Polity, Governance & Ethics', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
      { id: 'gs-3', label: 'Paper IV · AP & Indian Economy', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
      { id: 'gs-4', label: 'Paper V · Science, Tech & Environment', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
    ];
  }
  if (examId === 'TGPSC_GROUP_1') {
    return [
      { id: 'essay', label: 'Paper I · General Essay (TGPSC)', wordLimits: [500, 1000], marksOptions: [30, 50] },
      { id: 'gs-1', label: 'Paper II · Telangana & Indian History/Geo', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
      { id: 'gs-2', label: 'Paper III · Society, Constitution & Governance', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
      { id: 'gs-3', label: 'Paper IV · Telangana Economy & Development', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
      { id: 'gs-4', label: 'Paper VI · Telangana Movement & S&T/DI', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
    ];
  }
  const optName = optionalSubject?.trim() || 'Optional Subject';
  return [
    { id: 'essay', label: 'Essay', wordLimits: [500, 1000], marksOptions: [30, 50] },
    { id: 'gs-1', label: 'General Studies I', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
    { id: 'gs-2', label: 'General Studies II', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
    { id: 'gs-3', label: 'General Studies III', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
    { id: 'gs-4', label: 'General Studies IV', wordLimits: [150, 250], marksOptions: [10, 15, 20] },
    { id: 'optional-1', label: `${optName} – Paper I`, wordLimits: [150, 250], marksOptions: [10, 15, 20] },
    { id: 'optional-2', label: `${optName} – Paper II`, wordLimits: [150, 250], marksOptions: [10, 15, 20] },
  ];
}

export function calculateAwpWritingMinutes(wordLimit: number, marks: number): number {
  // Authentic UPSC Mains pacing: ~7 min for 150w/10m, ~11 min for 250w/15m, ~14 min for 20m, ~25 min for 500w, ~45 min for 1000w
  if (wordLimit >= 1000 || marks >= 50) return 45;
  if (wordLimit >= 500 || marks >= 30) return 25;
  if (marks >= 20) return 14;
  if (wordLimit >= 250 || marks >= 15) return 11;
  return 7;
}

export function pickAwpSampleQuestion(categoryId: AwpCategoryId, wordLimit: number, marks: number, optionalSubject?: string): string {
  const mappedPaper: MainsExamPaperId = categoryId;
  const list = MAINS_PROMPTS_BY_PAPER[mappedPaper] || MAINS_PROMPTS_BY_PAPER['gs-1'];
  const picked = list[0];
  if (categoryId === 'optional-1' || categoryId === 'optional-2') {
    const optLabel = optionalSubject?.trim() || 'Optional Subject';
    return `[${optLabel}] ${picked.text} (${wordLimit} words, ${marks} marks)`;
  }
  return `${picked.text} (${wordLimit} words, ${marks} marks)`;
}

export function createInitialMainsQuestionStates(questions: MainsExamQuestionConfig[]): Record<number, MainsQuestionAttemptState> {
  const map: Record<number, MainsQuestionAttemptState> = {};
  questions.forEach((q) => {
    map[q.questionNumber] = {
      questionNumber: q.questionNumber,
      status: 'not-attempted',
      files: [],
      evaluationStatus: 'not-evaluated',
    };
  });
  return map;
}

export function summarizeMainsAttempt(
  attempt: MainsFullLengthAttemptRecord
): Pick<
  MainsFullLengthAttemptRecord,
  'answersUploadedCount' | 'pendingUploadsCount' | 'notAttemptedCount' | 'evaluationStatus' | 'finalMarks'
> {
  const list = Object.values(attempt.questionStates);
  const answersUploadedCount = list.filter((s) => s.status === 'uploaded').length;
  const pendingUploadsCount = list.filter((s) => s.status === 'pending-upload').length;
  const notAttemptedCount = list.filter((s) => s.status === 'not-attempted').length;

  const evaluatedItems = list.filter((s) => s.evaluationStatus === 'evaluated' && typeof s.suggestedMarks === 'number');
  const totalEvaluatedMarks = evaluatedItems.reduce((sum, s) => sum + Number(s.suggestedMarks || 0), 0);

  let evaluationStatus: MainsFullLengthAttemptRecord['evaluationStatus'] = 'Pending Evaluation';
  if (answersUploadedCount === 0 && pendingUploadsCount > 0) {
    evaluationStatus = 'Pending Upload';
  } else if (answersUploadedCount === 0) {
    evaluationStatus = 'Pending Upload';
  } else if (evaluatedItems.length > 0 && evaluatedItems.length === answersUploadedCount && pendingUploadsCount === 0) {
    evaluationStatus = 'Evaluated';
  } else if (evaluatedItems.length > 0) {
    evaluationStatus = 'Partially Evaluated';
  }

  return {
    answersUploadedCount,
    pendingUploadsCount,
    notAttemptedCount,
    evaluationStatus,
    finalMarks: evaluatedItems.length > 0 ? Number(totalEvaluatedMarks.toFixed(1)) : undefined,
  };
}

const MAINS_HISTORY_KEY = 'notutorr_mains_exam_history_v1';
const AWP_HISTORY_KEY = 'notutorr_daily_awp_history_v1';

export function buildSampleMainsAttempts(candidate: Partial<CandidateInfo>, optionalSubject?: string): MainsFullLengthAttemptRecord[] {
  const schedule = getMainsPapersSchedule(optionalSubject);
  const gs2 = schedule.find((p) => p.id === 'gs-2')!;
  const gs2Questions = generatePaperQuestions(gs2);
  const gs2States = createInitialMainsQuestionStates(gs2Questions);

  // Sample realistic uploaded & partial evaluated questions
  [1, 2, 3].forEach((qNum) => {
    gs2States[qNum] = {
      questionNumber: qNum,
      status: 'uploaded',
      files: [{ fileName: `GS2_Q${qNum}_Handwritten.pdf`, mimeType: 'application/pdf', sizeKb: 420 }],
      extractedText: 'Sample prototype handwritten transcript covering Constitutional articles, S.R. Bommai precedent, and Sarkaria Commission reforms.',
      wordCount: 238,
      evaluationStatus: qNum <= 2 ? 'evaluated' : 'not-evaluated',
      suggestedMarks: qNum === 1 ? 8.5 : qNum === 2 ? 9.0 : undefined,
      maxMarks: gs2Questions[qNum - 1].marks,
    };
  });
  gs2States[4].status = 'pending-upload';

  const base1: MainsFullLengthAttemptRecord = {
    id: 'SAMPLE-MAINS-GS2-01',
    paperId: 'gs-2',
    paperName: gs2.name,
    candidateName: candidate.candidateName || 'UPSC Aspirant',
    state: candidate.state || 'Telangana',
    district: candidate.district || 'Hyderabad',
    dateISO: '2026-12-08T10:00:00Z',
    dateFormatted: '08 Dec 2026',
    durationMinutes: 180,
    timeTakenMinutes: 174,
    questionsConfigured: gs2Questions,
    questionStates: gs2States,
    answersUploadedCount: 3,
    pendingUploadsCount: 1,
    notAttemptedCount: gs2Questions.length - 4,
    evaluationStatus: 'Partially Evaluated',
    finalMarks: 17.5,
    maxMarks: 250,
    isSamplePrototype: true,
  };
  return [base1];
}

export function loadMainsExamHistory(candidateName?: string, optionalSubject?: string): MainsFullLengthAttemptRecord[] {
  try {
    const raw = localStorage.getItem(MAINS_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  const initial = buildSampleMainsAttempts({ candidateName }, optionalSubject);
  try {
    localStorage.setItem(MAINS_HISTORY_KEY, JSON.stringify(initial));
  } catch {}
  return initial;
}

export function saveMainsExamHistoryList(list: MainsFullLengthAttemptRecord[]): MainsFullLengthAttemptRecord[] {
  try {
    localStorage.setItem(MAINS_HISTORY_KEY, JSON.stringify(list));
  } catch {}
  return list;
}

export function buildSampleAwpHistory(): DailyAwpRecord[] {
  return [
    {
      id: 'SAMPLE-AWP-2026-01',
      dateISO: '2026-12-11T07:30:00Z',
      dateFormatted: '11 Dec 2026',
      categoryId: 'gs-2',
      subjectLabel: 'General Studies II',
      questionText: MAINS_PROMPTS_BY_PAPER['gs-2'][0].text,
      wordLimit: 250,
      maxMarks: 15,
      scheduledWritingMinutes: 11,
      uploadWindowMinutes: 5,
      uploadStatus: 'Uploaded',
      evaluationStatus: 'Evaluated',
      suggestedMarks: 9.5,
      files: [{ fileName: 'Daily_AWP_GS2_Polity.jpg', mimeType: 'image/jpeg', sizeKb: 310 }],
      extractedText: 'Sample AWP handwritten extract addressing Article 105, Parliamentary Standing Committee scrutiny, and 2nd ARC reform points.',
      sessionLocked: true,
      isSamplePrototype: true,
    },
    {
      id: 'SAMPLE-AWP-2026-02',
      dateISO: '2026-12-09T08:00:00Z',
      dateFormatted: '09 Dec 2026',
      categoryId: 'gs-3',
      subjectLabel: 'General Studies III',
      questionText: MAINS_PROMPTS_BY_PAPER['gs-3'][0].text,
      wordLimit: 250,
      maxMarks: 15,
      scheduledWritingMinutes: 11,
      uploadWindowMinutes: 5,
      uploadStatus: 'Upload Missed (Pending)',
      evaluationStatus: 'Not Evaluated',
      sessionLocked: true,
      isSamplePrototype: true,
    },
  ];
}

export function loadAwpHistory(): DailyAwpRecord[] {
  try {
    const raw = localStorage.getItem(AWP_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  const initial = buildSampleAwpHistory();
  try {
    localStorage.setItem(AWP_HISTORY_KEY, JSON.stringify(initial));
  } catch {}
  return initial;
}

export function saveAwpHistoryList(list: DailyAwpRecord[]): DailyAwpRecord[] {
  try {
    localStorage.setItem(AWP_HISTORY_KEY, JSON.stringify(list));
  } catch {}
  return list;
}
