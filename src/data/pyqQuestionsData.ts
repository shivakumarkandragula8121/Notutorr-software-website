import {
  PYQPrelimsMCQ,
  PYQMainsQuestionItem,
  PYQOptionalQuestionItem,
  OptionalSubjectMeta,
  PYQLanguageMeta,
  LanguagePaperType,
  PYQLanguageQuestionItem,
  PrelimsPaperType,
  MainsPaperType,
  OptionalPaperType,
  PYQThematicBarItem,
} from '../types/pyqs';
import { AdminPYQItem } from '../types/admin';
import { adminService } from '../services/adminService';
import { ExamId, normalizeExamId } from '../types/examination';

function matchesPYQExam(p: AdminPYQItem, examId?: ExamId): boolean {
  if (!examId) return true;
  return normalizeExamId(p.examId) === normalizeExamId(examId);
}

export const PYQ_YEARS_10 = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017];

export const OPTIONAL_SUBJECTS_METAS: OptionalSubjectMeta[] = [
  { id: 'psir', name: 'Political Science & International Relations (PSIR)', code: 'PSIR', description: 'Political theory, Indian government, and international relations.' },
  { id: 'sociology', name: 'Sociology', code: 'SOC', description: 'Sociological thinkers, social stratification, and Indian society.' },
  { id: 'geography', name: 'Geography', code: 'GEO', description: 'Physical geography, human geography, and geography of India.' },
  { id: 'history', name: 'History', code: 'HIST', description: 'Ancient, medieval, modern Indian history, and world history.' },
  { id: 'public-administration', name: 'Public Administration', code: 'PUB-AD', description: 'Administrative theory, Indian administration, and public policies.' },
  { id: 'anthropology', name: 'Anthropology', code: 'ANTHRO', description: 'Physical anthropology, socio-cultural anthropology, and Indian anthropology.' },
];

export const INITIAL_LANGUAGE_METAS: PYQLanguageMeta[] = [
  { id: 'hindi-literature', name: 'Hindi Literature', code: 'HIN-LIT', category: 'literature', description: 'Hindi language history, poetic traditions, novels, and drama.' },
  { id: 'telugu-literature', name: 'Telugu Literature', code: 'TEL-LIT', category: 'literature', description: 'Classical Prabandha traditions, modern poetry, and literary criticism.' },
  { id: 'tamil-literature', name: 'Tamil Literature', code: 'TAM-LIT', category: 'literature', description: 'Sangam literature, Bhakti poetry, modern prose, and epics.' },
  { id: 'kannada-literature', name: 'Kannada Literature', code: 'KAN-LIT', category: 'literature', description: 'Vachana sahitya, Navodaya, Navya movements, and drama.' },
  { id: 'malayalam-literature', name: 'Malayalam Literature', code: 'MAL-LIT', category: 'literature', description: 'Manipravalam, romantic poetry, modern fiction, and prose.' },
  { id: 'sanskrit-literature', name: 'Sanskrit Literature', code: 'SAN-LIT', category: 'literature', description: 'Vedic, classical drama, Kavya, and philosophical traditions.' },
  { id: 'urdu-literature', name: 'Urdu Literature', code: 'URD-LIT', category: 'literature', description: 'Ghazal tradition, Dastan, modern Nazm, and critical essays.' },
  { id: 'english-compulsory', name: 'English (Compulsory Paper)', code: 'ENG-COMP', category: 'compulsory', description: 'Comprehension, précis writing, vocabulary, and grammar.' },
];

export const SUBJECT_COLOR_PALETTE: Record<string, string> = {
  'Indian Polity': '#145BE8',
  'Polity & Governance': '#145BE8',
  'Polity': '#145BE8',
  'Economy': '#16A36A',
  'Indian Economy': '#16A36A',
  'Environment & Ecology': '#15803D',
  'Environment': '#15803D',
  'Geography': '#059669',
  'History & Culture': '#D97706',
  'Modern History': '#D97706',
  'History': '#D97706',
  'Art & Culture': '#B45309',
  'Science & Technology': '#7C3AED',
  'Science & Tech': '#7C3AED',
  'International Relations': '#2563EB',
  'Current Affairs': '#E11D48',
  'CSAT Reasoning': '#0284C7',
  'CSAT Quantitative': '#F59E0B',
  'CSAT Reading Comp': '#8B5CF6',
  'Comprehension': '#8B5CF6',
  'Logical Reasoning': '#0284C7',
  'Quantitative Aptitude': '#F59E0B',
  'Other': '#64748B',
};

// Empty legacy arrays — all Study Space PYQs now come exclusively from Admin Panel uploads.
export const INITIAL_PRELIMS_QUESTIONS: PYQPrelimsMCQ[] = [];
export const INITIAL_MAINS_QUESTIONS: PYQMainsQuestionItem[] = [];
export const INITIAL_LANGUAGE_QUESTIONS: PYQLanguageQuestionItem[] = [];
export const INITIAL_OPTIONAL_QUESTIONS: PYQOptionalQuestionItem[] = [];

function normalizeSlug(value: string): string {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getCategory(p: AdminPYQItem): 'prelims' | 'mains' | 'optional' | 'languages' {
  const raw = String(p.category || p.examType || '').toLowerCase().trim();
  if (raw.includes('prelim')) return 'prelims';
  if (raw.includes('optional')) return 'optional';
  if (raw.includes('lang') || raw.includes('literature') || raw.includes('compulsory')) return 'languages';
  if (raw.includes('main')) return 'mains';
  if (Array.isArray(p.options) && p.options.some((o) => String(o || '').trim().length > 0)) {
    return 'prelims';
  }
  return 'mains';
}

function isCSATItem(p: AdminPYQItem): boolean {
  const pType = String(p.prelimsType || '').toLowerCase();
  const paper = String(p.paper || '').toLowerCase();
  const subj = String(p.subject || '').toLowerCase();
  return (
    pType === 'csat' ||
    paper.includes('csat') ||
    paper.includes('paper 2') ||
    paper.includes('paper-2') ||
    paper.includes('paper ii') ||
    subj.includes('csat') ||
    subj.includes('comprehension') ||
    subj.includes('quantitative') ||
    subj.includes('logical reasoning')
  );
}

function resolveCorrectOption(p: AdminPYQItem): 'A' | 'B' | 'C' | 'D' {
  const letters: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  const rawAnswer = String(p.correctAnswer || p.correctOption || '').trim().toUpperCase();
  if (rawAnswer === 'A' || rawAnswer === 'B' || rawAnswer === 'C' || rawAnswer === 'D') {
    return rawAnswer;
  }
  if (typeof p.correctOptionIndex === 'number' && p.correctOptionIndex >= 0 && p.correctOptionIndex <= 3) {
    return letters[p.correctOptionIndex];
  }
  if (typeof p.correctOption === 'number' && p.correctOption >= 0 && p.correctOption <= 3) {
    return letters[p.correctOption];
  }
  return 'A';
}

function buildFramework(p: AdminPYQItem): {
  introduction: string;
  bodyDimensions: string[];
  conclusion: string;
  strategyNotes?: string;
} | undefined {
  const intro = String(p.introduction || p.demandAnalysis || '').trim();
  const conclusion = String(p.conclusion || '').trim();
  const strategyNotes = String(p.strategyNotes || '').trim();
  const bodyDimensions: string[] = [];

  if (Array.isArray(p.mainBody) && p.mainBody.length > 0) {
    p.mainBody.forEach((sec) => {
      if (sec.heading) bodyDimensions.push(sec.heading);
      if (Array.isArray(sec.points)) {
        sec.points.forEach((pt) => {
          if (pt && pt.trim()) bodyDimensions.push(pt.trim());
        });
      }
    });
  }

  if (p.modelAnswerEnglish && p.modelAnswerEnglish.trim()) {
    bodyDimensions.push(p.modelAnswerEnglish.trim());
  }
  if (p.modelAnswerTelugu && p.modelAnswerTelugu.trim()) {
    bodyDimensions.push(`Telugu Model Answer:\n${p.modelAnswerTelugu.trim()}`);
  }
  if (p.modelAnswerHindi && p.modelAnswerHindi.trim()) {
    bodyDimensions.push(`Hindi Model Answer:\n${p.modelAnswerHindi.trim()}`);
  }
  if (p.criticalAnalysis && p.criticalAnalysis.trim()) {
    bodyDimensions.push(`Critical Analysis: ${p.criticalAnalysis.trim()}`);
  }
  if (p.wayForward && p.wayForward.trim()) {
    bodyDimensions.push(`Way Forward: ${p.wayForward.trim()}`);
  }
  if (bodyDimensions.length === 0 && p.explanation && p.explanation.trim()) {
    bodyDimensions.push(p.explanation.trim());
  }

  if (!intro && bodyDimensions.length === 0 && !conclusion && !strategyNotes) {
    return undefined;
  }

  return {
    introduction: intro,
    bodyDimensions,
    conclusion,
    ...(strategyNotes ? { strategyNotes } : {}),
  };
}

export function getPYQCountsByStage(examId?: ExamId): {
  prelims: number;
  prelimsGS: number;
  prelimsCSAT: number;
  mains: number;
  optional: number;
  languages: number;
  total: number;
} {
  const all = adminService.getPYQs().filter((p) => matchesPYQExam(p, examId));
  let prelimsGS = 0;
  let prelimsCSAT = 0;
  let mains = 0;
  let optional = 0;
  let languages = 0;

  all.forEach((p) => {
    const cat = getCategory(p);
    if (cat === 'prelims') {
      if (isCSATItem(p)) prelimsCSAT += 1;
      else prelimsGS += 1;
    } else if (cat === 'mains') {
      mains += 1;
    } else if (cat === 'optional') {
      optional += 1;
    } else if (cat === 'languages') {
      languages += 1;
    }
  });

  return {
    prelims: prelimsGS + prelimsCSAT,
    prelimsGS,
    prelimsCSAT,
    mains,
    optional,
    languages,
    total: all.length,
  };
}

// Fetch Admin-uploaded Prelims MCQs for a given year & paperType
export function getYearPrelimsQuestions(
  year: number,
  paperType: PrelimsPaperType = 'general-studies',
  examId?: ExamId
): PYQPrelimsMCQ[] {
  const adminPYQs = adminService.getPYQs().filter((p) => matchesPYQExam(p, examId));
  const matching = adminPYQs.filter((p) => {
    if (Number(p.year) !== Number(year)) return false;
    if (getCategory(p) !== 'prelims') return false;
    const csat = isCSATItem(p);
    return paperType === 'csat' ? csat : !csat;
  });

  return matching.map((p, idx) => {
    const qNum = p.questionNumber || idx + 1;
    const rawOpts = Array.isArray(p.options) ? p.options : [];
    const options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[] = (['A', 'B', 'C', 'D'] as const).map(
      (key, oIdx) => ({
        key,
        text: String(rawOpts[oIdx] ?? ''),
      })
    );
    const difficulty =
      p.difficulty === 'Easy' || p.difficulty === 'Medium' || p.difficulty === 'Hard'
        ? p.difficulty
        : 'Medium';

    const explanationParts = [
      p.explanation?.trim(),
      p.modelAnswerEnglish?.trim(),
      p.modelAnswerTelugu?.trim() ? `Telugu Explanation:\n${p.modelAnswerTelugu.trim()}` : '',
      p.modelAnswerHindi?.trim() ? `Hindi Explanation:\n${p.modelAnswerHindi.trim()}` : '',
    ].filter(Boolean);

    return {
      id: p.id,
      year: Number(p.year),
      paperType,
      questionNumber: qNum,
      serialNo: String(qNum).padStart(2, '0'),
      subject: p.subject || (paperType === 'csat' ? 'CSAT Reasoning' : 'General Studies'),
      topic: p.topic || p.heading || 'General',
      difficulty,
      questionText: p.questionText,
      options,
      correctOption: resolveCorrectOption(p),
      explanation: explanationParts.join('\n\n'),
      staticLinkage: p.heading || p.demandAnalysis || undefined,
      currentLinkage: p.currentAffairsConnection || undefined,
    };
  });
}

// Compute dynamic thematic distribution for the Bar Diagram
export function computeThematicDistribution(questions: PYQPrelimsMCQ[]): PYQThematicBarItem[] {
  const total = questions.length || 1;
  const counts: Record<string, number> = {};

  questions.forEach((q) => {
    counts[q.subject] = (counts[q.subject] || 0) + 1;
  });

  return Object.entries(counts)
    .map(([subject, count]) => ({
      subject,
      count,
      percentage: Math.round((count / total) * 100),
      color: SUBJECT_COLOR_PALETTE[subject] || '#64748B',
    }))
    .sort((a, b) => b.count - a.count);
}

function matchesMainsPaper(adminPaper: string, target: MainsPaperType): boolean {
  const raw = adminPaper.toLowerCase();
  const norm = raw.replace(/[^a-z0-9]/g, '');
  if (target === 'essay') return norm.includes('essay');
  if (target === 'gs-1') {
    return (
      norm.includes('gs1') ||
      norm.includes('gspaper1') ||
      norm.includes('generalstudies1') ||
      /\bgs[\s\-_]*(paper)?[\s\-_]*i\b(?!i|v)/i.test(raw) ||
      /\bpaper[\s\-_]*1\b/i.test(raw)
    );
  }
  if (target === 'gs-2') {
    return (
      norm.includes('gs2') ||
      norm.includes('gspaper2') ||
      norm.includes('generalstudies2') ||
      /\bgs[\s\-_]*(paper)?[\s\-_]*ii\b(?!i)/i.test(raw) ||
      /\bpaper[\s\-_]*2\b/i.test(raw)
    );
  }
  if (target === 'gs-3') {
    return (
      norm.includes('gs3') ||
      norm.includes('gspaper3') ||
      norm.includes('generalstudies3') ||
      /\bgs[\s\-_]*(paper)?[\s\-_]*iii\b/i.test(raw) ||
      /\bpaper[\s\-_]*3\b/i.test(raw)
    );
  }
  if (target === 'gs-4') {
    return (
      norm.includes('gs4') ||
      norm.includes('gspaper4') ||
      norm.includes('generalstudies4') ||
      norm.includes('ethics') ||
      /\bgs[\s\-_]*(paper)?[\s\-_]*iv\b/i.test(raw) ||
      /\bpaper[\s\-_]*4\b/i.test(raw)
    );
  }
  return false;
}

// Fetch Admin-uploaded Mains questions for paper and year
export function getMainsQuestionsByPaperAndYear(
  paper: MainsPaperType,
  year: number,
  examId?: ExamId
): PYQMainsQuestionItem[] {
  const paperLabels: Record<MainsPaperType, string> = {
    'essay': 'Essay Paper',
    'gs-1': 'GS Paper 1',
    'gs-2': 'GS Paper 2',
    'gs-3': 'GS Paper 3',
    'gs-4': 'GS Paper 4 (Ethics)',
  };

  const matching = adminService.getPYQs().filter((p) => {
    if (!matchesPYQExam(p, examId)) return false;
    if (Number(p.year) !== Number(year)) return false;
    if (getCategory(p) !== 'mains') return false;
    return matchesMainsPaper(p.paper || '', paper);
  });

  return matching.map((p, idx) => {
    const qNum = p.questionNumber || idx + 1;
    const defaultMarks = paper === 'essay' ? 125 : 15;
    const defaultWords = paper === 'essay' ? 1200 : 250;
    return {
      id: p.id,
      year: Number(p.year),
      paper,
      paperLabel: paperLabels[paper],
      questionNumber: qNum,
      serialNo: `Q.${String(qNum).padStart(2, '0')}`,
      questionText: p.questionText,
      subject: p.subject || p.topic || paperLabels[paper],
      wordLimit: Number(p.wordLimit) || defaultWords,
      marks: Number(p.marks) || defaultMarks,
      framework: buildFramework(p),
    };
  });
}

function matchesPaperOneOrTwo(adminPaper: string, target: 'paper-1' | 'paper-2'): boolean {
  const norm = adminPaper.toLowerCase();
  const isTwo = /\bii\b|paper[\s\-_]*2|\bp2\b|(\b2\b)/.test(norm);
  return target === 'paper-2' ? isTwo : !isTwo;
}

// Fetch Admin-uploaded Language Literature / Compulsory questions
export function getLanguageQuestionsByLangPaperYear(
  languageId: string,
  paper: LanguagePaperType,
  year: number,
  allLanguageMetas: PYQLanguageMeta[] = INITIAL_LANGUAGE_METAS,
  examId?: ExamId
): PYQLanguageQuestionItem[] {
  const meta = allLanguageMetas.find((l) => l.id === languageId) || allLanguageMetas[0] || INITIAL_LANGUAGE_METAS[0];
  const langSlug = normalizeSlug(languageId);
  const langNameSlug = normalizeSlug(meta?.name || languageId);
  const langFirstWord = langNameSlug.split('-')[0] || langSlug.split('-')[0];

  const matching = adminService.getPYQs().filter((p) => {
    if (!matchesPYQExam(p, examId)) return false;
    if (Number(p.year) !== Number(year)) return false;
    if (getCategory(p) !== 'languages') return false;
    if (!matchesPaperOneOrTwo(p.paper || '', paper)) return false;

    const pSubjSlug = normalizeSlug(p.subject || '');
    const pPaperSlug = normalizeSlug(p.paper || '');
    return (
      pSubjSlug === langSlug ||
      pSubjSlug === langNameSlug ||
      (langFirstWord.length >= 3 && (pSubjSlug.includes(langFirstWord) || pPaperSlug.includes(langFirstWord)))
    );
  });

  return matching.map((p, idx) => {
    const qNum = p.questionNumber || idx + 1;
    return {
      id: p.id,
      languageId: meta?.id || languageId,
      languageName: meta?.name || p.subject || languageId,
      paper,
      paperLabel: paper === 'paper-1' ? 'Paper 1' : 'Paper 2',
      year: Number(p.year),
      questionNumber: qNum,
      serialNo: `Q.${String(qNum).padStart(2, '0')}`,
      questionText: p.questionText,
      topic: p.topic || p.heading || meta?.name || 'Language Study',
      wordLimit: Number(p.wordLimit) || 200,
      marks: Number(p.marks) || 20,
      framework: buildFramework(p),
    };
  });
}

// Fetch Admin-uploaded Optional subject questions
export function getOptionalQuestionsBySubjectPaperYear(
  subjectId: string,
  paper: OptionalPaperType,
  year: number,
  allOptionalMetas: OptionalSubjectMeta[] = OPTIONAL_SUBJECTS_METAS
): PYQOptionalQuestionItem[] {
  const meta =
    allOptionalMetas.find((s) => s.id === subjectId) ||
    allOptionalMetas.find((s) => normalizeSlug(s.name) === normalizeSlug(subjectId));
  const subjSlug = normalizeSlug(subjectId);
  const metaNameSlug = normalizeSlug(meta?.name || subjectId);
  const metaCodeSlug = normalizeSlug(meta?.code || '');
  const firstToken = metaNameSlug.split('-')[0] || subjSlug.split('-')[0];

  const matching = adminService.getPYQs().filter((p) => {
    if (Number(p.year) !== Number(year)) return false;
    if (getCategory(p) !== 'optional') return false;
    if (!matchesPaperOneOrTwo(p.paper || '', paper)) return false;

    const pSubjSlug = normalizeSlug(p.subject || '');
    const pPaperSlug = normalizeSlug(p.paper || '');
    return (
      pSubjSlug === subjSlug ||
      pSubjSlug === metaNameSlug ||
      (metaCodeSlug.length >= 2 && (pSubjSlug === metaCodeSlug || pSubjSlug.includes(metaCodeSlug) || pPaperSlug.includes(metaCodeSlug))) ||
      (firstToken.length >= 4 && (pSubjSlug.includes(firstToken) || pPaperSlug.includes(firstToken)))
    );
  });

  return matching.map((p, idx) => {
    const qNum = p.questionNumber || idx + 1;
    return {
      id: p.id,
      subjectId: meta?.id || subjectId,
      subjectName: meta?.name || p.subject || subjectId,
      paper,
      paperLabel: paper === 'paper-1' ? 'Paper 1' : 'Paper 2',
      year: Number(p.year),
      questionNumber: qNum,
      serialNo: `Q.${String(qNum).padStart(2, '0')}`,
      questionText: p.questionText,
      topic: p.topic || p.heading || meta?.name || 'Optional Core',
      wordLimit: Number(p.wordLimit) || 250,
      marks: Number(p.marks) || 20,
      framework: buildFramework(p),
    };
  });
}
