import { apiClient } from '../services/apiClient';
import { adminService } from '../services/adminService';
import { AdminMockQuestion, AdminMockTest } from '../types/admin';
import {
  MainsPaperCategory,
  MainsTestQuestion,
  PrelimsMCQQuestion,
  PrelimsPaperCategory,
} from '../types/testSeries';

/**
 * Fetches live mock tests from /api/test-series and merges with adminService local config
 * so both Supabase-persisted tests and newly created local admin tests appear immediately.
 */
export async function fetchMergedMockTests(params?: {
  category?: 'Prelims' | 'Mains' | 'Optional' | 'Languages';
  examId?: string;
  onlyLive?: boolean;
}): Promise<AdminMockTest[]> {
  const localTests = adminService.getConfig().testSeries || [];
  let remoteTests: AdminMockTest[] = [];

  try {
    const query = new URLSearchParams();
    query.set('limit', '200');
    if (params?.category) query.set('category', params.category);
    if (params?.examId) query.set('examId', params.examId);
    if (params?.onlyLive) query.set('isLive', 'true');

    const res = await apiClient.get<{ success: boolean; data?: AdminMockTest[] }>(
      `/test-series?${query.toString()}`
    );
    if (res?.success && Array.isArray(res.data)) {
      remoteTests = res.data;
    }
  } catch {
    // Fallback to localTests
  }

  const byId = new Map<string, AdminMockTest>();
  for (const t of remoteTests) {
    if (t?.id) byId.set(t.id, t);
  }
  for (const t of localTests) {
    if (t?.id && !byId.has(t.id)) {
      byId.set(t.id, t);
    }
  }

  let merged = Array.from(byId.values());
  if (params?.category) {
    merged = merged.filter((t) => {
      if (t.category) return t.category === params.category;
      if (params.category === 'Prelims') {
        const pt = (t.paperType || '').toUpperCase();
        return pt.includes('GS') || pt.includes('CSAT') || pt.includes('PRELIMS');
      }
      return true;
    });
  }
  if (params?.examId && params.examId !== 'all') {
    const target = params.examId.toUpperCase();
    merged = merged.filter((t) => {
      const scope = String(t.examId || 'UPSC_CSE').toUpperCase();
      return scope === 'SHARED' || scope === target;
    });
  }
  if (params?.onlyLive) {
    merged = merged.filter((t) => t.isLive !== false);
  }

  return merged;
}

/** Converts AdminMockQuestion[] into PrelimsMCQQuestion[] for PrelimsActiveTestView. */
export function mapAdminQuestionsToPrelims(
  test: AdminMockTest,
  paperCategory: PrelimsPaperCategory
): PrelimsMCQQuestion[] {
  const isGS = paperCategory === 'general-studies';
  const defaultMarks = isGS ? 2 : 2.5;
  const defaultNeg = test.negativeMarksPerWrong || (isGS ? 0.66 : 0.833);
  const keys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

  return (test.questions || []).map((q: AdminMockQuestion, idx: number) => {
    const optsArray = Array.isArray(q.options) ? q.options : ['', '', '', ''];
    const options = keys.map((key, kIdx) => ({
      key,
      text: String(optsArray[kIdx] || `Option ${key}`),
    }));

    let correctOption: 'A' | 'B' | 'C' | 'D' = 'A';
    if (q.correctAnswer && keys.includes(q.correctAnswer as any)) {
      correctOption = q.correctAnswer as 'A' | 'B' | 'C' | 'D';
    } else if (typeof q.correctOptionIndex === 'number' && keys[q.correctOptionIndex]) {
      correctOption = keys[q.correctOptionIndex];
    }

    return {
      id: q.id || `${test.id}-q${idx + 1}`,
      questionNumber: q.questionNumber || idx + 1,
      subject: q.subject || test.subject || (isGS ? 'General Studies' : 'CSAT Paper II'),
      topic: q.topic || test.topic || test.title,
      questionText: q.heading ? `${q.heading}: ${q.questionText}` : q.questionText,
      options,
      correctOption,
      explanation: q.explanation || 'Refer to standard UPSC reference notes for detailed analysis.',
      marks: q.marks || defaultMarks,
      negativeMarks: defaultNeg,
    };
  });
}

/** Converts AdminMockQuestion[] into MainsTestQuestion[] for MainsActiveTestView. */
export function mapAdminQuestionsToMains(
  test: AdminMockTest,
  paperId: MainsPaperCategory = 'gs-1'
): MainsTestQuestion[] {
  return (test.questions || []).map((q: AdminMockQuestion, idx: number) => {
    const qNum = q.questionNumber || idx + 1;
    const marks = q.marks || (qNum <= 10 ? 10 : 15);
    const wordLimit = q.wordLimit || (marks <= 10 ? 150 : marks >= 100 ? 1200 : 250);
    return {
      id: q.id || `${test.id}-mq${qNum}`,
      qNumber: qNum,
      serialNo: `Q.${qNum < 10 ? '0' + qNum : qNum}`,
      paper: paperId,
      subject: q.subject || test.subject || test.paperType,
      topic: q.topic || test.topic || 'Core Syllabus',
      questionText: `${q.questionText} (${marks} Marks, ${wordLimit} Words)`,
      wordLimit,
      marks,
      criteria: {
        questionMeaning: 'Address the core directive word and every sub-part with conceptual clarity.',
        introGuidelines: 'Open with a concise 20–30 word definition, context, or empirical data point.',
        bodyDimensions: [
          'Substantiate arguments with constitutional, theoretical, or empirical examples.',
          'Include relevant diagrams, flowcharts, or thinker references where applicable.',
        ],
        conclusionGuidelines: 'Close with a balanced, forward-looking synthesis.',
      },
    };
  });
}

const OPTIONAL_SEED_BANK: Record<string, { topic: string; qText: string }[]> = {
  Geography: [
    { topic: 'Geomorphology & Plate Tectonics', qText: 'Critically examine the concept of isostasy and its application in understanding Himalayan uplift and crustal equilibrium.' },
    { topic: 'Climatology & Monsoon', qText: 'Discuss the role of the Madden-Julian Oscillation (MJO) and Indian Ocean Dipole in modulating Indian summer monsoon variability.' },
    { topic: 'Indian Geography & Resources', qText: 'Analyze the spatial distribution of critical minerals in India and evaluate their strategic importance for clean energy transition.' },
    { topic: 'Human & Regional Planning', qText: 'Evaluate the effectiveness of aspirational district planning in reducing regional socio-economic disparities in India.' },
  ],
  Sociology: [
    { topic: 'Sociological Thinkers', qText: 'Compare Max Weber’s concept of rationalization and bureaucracy with Karl Marx’s analysis of alienation in modern industrial societies.' },
    { topic: 'Social Stratification', qText: 'Examine the changing nature of caste-class intersectionality in contemporary urban India.' },
    { topic: 'Religion & Society', qText: 'Discuss secularization as a multidimensional process in India, highlighting challenges to pluralistic coexistence.' },
    { topic: 'Social Change in India', qText: 'Analyze the impact of digital gig work on kinship structures, gender roles, and informal labour solidarity.' },
  ],
  PSIR: [
    { topic: 'Political Theory', qText: 'Critically evaluate John Rawls’s Difference Principle in light of Amartya Sen’s capability approach to justice.' },
    { topic: 'Indian Government & Politics', qText: 'Examine the evolution of cooperative and competitive federalism in India since the introduction of the GST Council.' },
    { topic: 'Comparative Politics', qText: 'Analyze how populist mobilization reshapes institutional checks and balances in contemporary democracies.' },
    { topic: 'International Relations', qText: 'Assess India’s strategic autonomy in a multipolar world marked by US-China rivalry and Global South leadership.' },
  ],
  'Public Administration': [
    { topic: 'Administrative Thought', qText: 'Compare Woodrow Wilson’s politics-administration dichotomy with Herbert Simon’s bounded rationality in public decision-making.' },
    { topic: 'Accountability & Control', qText: 'Evaluate the role of social audits and Citizen Charters in strengthening grassroots administrative accountability.' },
    { topic: 'Financial Administration', qText: 'Examine outcome-based budgeting as an instrument for improving public expenditure efficiency in India.' },
    { topic: 'Personnel Administration', qText: 'Discuss Mission Karmayogi’s competency-based framework for transforming civil service capacity building.' },
  ],
  History: [
    { topic: 'Ancient India', qText: 'Analyze the socio-economic and religious factors that facilitated the rise of heterodox sects in sixth-century BCE India.' },
    { topic: 'Medieval India', qText: 'Examine the agrarian and mansabdari systems of the Mughal Empire as instruments of centralized fiscal control.' },
    { topic: 'Modern Indian History', qText: 'Critically evaluate the role of peasant and tribal movements in broadening the social base of the Indian National Movement.' },
    { topic: 'World History', qText: 'Discuss how the decolonization of Asia and Africa reshaped Cold War geopolitics between 1945 and 1975.' },
  ],
  Anthropology: [
    { topic: 'Biological Anthropology', qText: 'Discuss the evolutionary significance of bipedalism and encephalization in hominin adaptation.' },
    { topic: 'Socio-Cultural Anthropology', qText: 'Compare structuralism and symbolic anthropology in interpreting kinship and myth.' },
    { topic: 'Indian Anthropology', qText: 'Examine the constitutional safeguards for Scheduled Tribes under the Fifth and Sixth Schedules and their implementation gaps.' },
    { topic: 'Tribal Development', qText: 'Analyze the impact of forest conservation laws and displacement on indigenous livelihoods in Central India.' },
  ],
};

/** Generates subject-accurate Optional questions instead of falling back to GS-1. */
export function generateOptionalQuestions(
  optionalSubjectName: string,
  paperLabel: string
): MainsTestQuestion[] {
  const cleanSubject = optionalSubjectName.replace(/\s*Optional.*$/i, '').trim();
  const matchedKey =
    Object.keys(OPTIONAL_SEED_BANK).find((k) =>
      cleanSubject.toLowerCase().includes(k.toLowerCase())
    ) || 'Sociology';
  const seeds = OPTIONAL_SEED_BANK[matchedKey];

  const questions: MainsTestQuestion[] = [];
  for (let i = 1; i <= 20; i++) {
    const seed = seeds[(i - 1) % seeds.length];
    const isTenMarker = i <= 10;
    const marks = isTenMarker ? 10 : 15;
    const wordLimit = isTenMarker ? 150 : 250;
    questions.push({
      id: `ts-opt-${matchedKey.toLowerCase().replace(/\s+/g, '-')}-${paperLabel.toLowerCase().replace(/\s+/g, '-')}-q${i}`,
      qNumber: i,
      serialNo: `Q.${i < 10 ? '0' + i : i}`,
      paper: 'gs-1',
      subject: `${optionalSubjectName} (${paperLabel})`,
      topic: seed.topic,
      questionText: `${seed.qText} (${marks} Marks, ${wordLimit} Words)`,
      wordLimit,
      marks,
      criteria: {
        questionMeaning: `Addresses the ${optionalSubjectName} theoretical and applied dimensions accurately.`,
        introGuidelines: 'Define core disciplinary concepts or thinkers in 20–30 words.',
        bodyDimensions: [
          'Cite relevant scholars, empirical case studies, or regional examples.',
          'Contrast competing theoretical viewpoints with analytical depth.',
        ],
        conclusionGuidelines: 'Synthesize theoretical insights with contemporary relevance.',
      },
    });
  }
  return questions;
}
