import type { ExamId } from '../types/examination';

export type PracticeExamType = 'gs' | 'csat';
export type OptionLetter = 'A' | 'B' | 'C' | 'D';

export interface CandidateInfo {
  candidateName: string;
  paperTitle: string;
  state: string;
  district: string;
  pinCode: string;
}

export interface PracticeQuestion {
  id: string;
  questionNumber: number;
  sectionNumber: 1 | 2 | 3 | 4;
  sectionTitle: string;
  subject: string;
  topic: string;
  questionText: string;
  options: Record<OptionLetter, string>;
  correctOption: OptionLetter;
  explanationOfMistake: string;
  recommendedImprovement: string;
}

export interface AttemptQuestionRecord {
  questionNumber: number;
  subject: string;
  topic: string;
  studentAnswer: OptionLetter | null;
  correctAnswer: OptionLetter;
  result: 'Correct' | 'Incorrect' | 'Unanswered';
  explanationOfMistake: string;
  recommendedImprovement: string;
}

export interface SubjectBreakdownItem {
  subject: string;
  total: number;
  attempted: number;
  correct: number;
  incorrect: number;
  accuracy: number;
}

export interface PracticeAttemptRecord {
  id: string;
  examId?: ExamId;
  examType: PracticeExamType;
  examinationName: string;
  candidateName: string;
  state?: string;
  district?: string;
  dateISO: string;
  dateFormatted: string;
  timeTakenMinutes: number;
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  marksPerCorrect: number;
  negativePerWrong: number;
  negativeMarks: number;
  maxMarks: number;
  finalScore: number;
  accuracy: number;
  isSamplePrototype?: boolean;
  subjectAnalysis: SubjectBreakdownItem[];
  strengths: { subject: string; topic: string; note: string }[];
  weaknesses: { subject: string; topic: string; note: string }[];
  revisionStrategy: string[];
  questionRecords: AttemptQuestionRecord[];
}

export const PRACTICE_EXAM_CONFIG: Record<
  PracticeExamType,
  {
    type: PracticeExamType;
    title: string;
    shortTitle: string;
    totalQuestions: number;
    sectionSize: number;
    totalMarks: number;
    durationMinutes: number;
    marksPerCorrect: number;
    negativeFractionLabel: string;
    negativePerWrong: number;
  }
> = {
  gs: {
    type: 'gs',
    title: 'General Studies Paper I',
    shortTitle: 'GS Paper I',
    totalQuestions: 100,
    sectionSize: 25,
    totalMarks: 200,
    durationMinutes: 120,
    marksPerCorrect: 2,
    negativeFractionLabel: '1/3 Negative Marking (-0.66)',
    negativePerWrong: 2 / 3,
  },
  csat: {
    type: 'csat',
    title: 'CSAT Paper II',
    shortTitle: 'CSAT Paper II',
    totalQuestions: 80,
    sectionSize: 20,
    totalMarks: 200,
    durationMinutes: 120,
    marksPerCorrect: 2.5,
    negativeFractionLabel: '1/3 Negative Marking (-0.83)',
    negativePerWrong: 2.5 / 3,
  },
};

const GS_SUBJECT_SEEDS: Array<{
  subject: string;
  topic: string;
  stem: string;
  options: Record<OptionLetter, string>;
  correct: OptionLetter;
  mistakeExp: string;
  improvement: string;
}> = [
  {
    subject: 'Indian Polity',
    topic: 'Parliamentary Procedures & Money Bills',
    stem: 'With reference to the Constitution of India, consider the following statements regarding a Money Bill:\n1. A Money Bill can only be introduced in the Lok Sabha with the prior recommendation of the President.\n2. The Rajya Sabha can amend or reject a Money Bill within fourteen days of its receipt.\n3. In case of a deadlock over a Money Bill, the President summons a joint sitting under Article 108.\nWhich of the statements given above is/are correct?',
    options: { A: '1 only', B: '1 and 2 only', C: '2 and 3 only', D: '1, 2 and 3' },
    correct: 'A',
    mistakeExp: 'Under Article 109, the Rajya Sabha cannot amend or reject a Money Bill; it can only make recommendations, and Article 108 joint sitting does not apply to Money Bills.',
    improvement: 'Revise Articles 108–110 in Indian Polity focusing on the asymmetrical powers of Lok Sabha and Rajya Sabha.',
  },
  {
    subject: 'Economy',
    topic: 'Monetary Policy Instruments & Liquidity',
    stem: 'If the Reserve Bank of India decides to adopt an expansionary monetary policy to stimulate domestic credit demand, which of the following actions would it most likely undertake?\n1. Decreasing the Statutory Liquidity Ratio (SLR)\n2. Increasing the Marginal Standing Facility (MSF) rate\n3. Conducting Open Market Purchase of Government Securities\nSelect the correct answer using the code given below:',
    options: { A: '1 and 2 only', B: '1 and 3 only', C: '2 and 3 only', D: '1, 2 and 3' },
    correct: 'B',
    mistakeExp: 'Increasing MSF makes emergency overnight borrowing costlier (contractionary), whereas lowering SLR and purchasing G-Secs inject liquidity into banking channels.',
    improvement: 'Map each RBI quantitative tool against liquidity expansion vs contraction effects.',
  },
  {
    subject: 'Modern History',
    topic: 'Constitutional Reforms & Act of 1919',
    stem: 'Which of the following features was introduced for the first time at the Provincial level by the Government of India Act, 1919 (Montagu-Chelmsford Reforms)?',
    options: {
      A: 'Bicameralism in all British Indian provinces',
      B: 'Dyarchy dividing provincial subjects into Reserved and Transferred lists',
      C: 'Establishment of an All-India Federation',
      D: 'Separate electorates exclusively for depressed classes',
    },
    correct: 'B',
    mistakeExp: 'The Act of 1919 introduced Dyarchy in the provinces and bicameralism at the Centre; All-India Federation and provincial autonomy arrived under the 1935 Act.',
    improvement: 'Create a comparative timeline chart distinguishing the 1909, 1919, and 1935 Constitutional Acts.',
  },
  {
    subject: 'Geography',
    topic: 'Indian Monsoon & Jet Streams',
    stem: 'Consider the following geographical phenomena:\n1. Shifting of the Inter-Tropical Convergence Zone (ITCZ) northwards over the Ganga plains\n2. Presence of the Sub-Tropical Westerly Jet Stream south of the Himalayas during July\n3. Development of the Tropical Easterly Jet Stream over peninsular India\nWhich of the above conditions favor an active South-West Monsoon over India?',
    options: { A: '1 and 2 only', B: '2 and 3 only', C: '1 and 3 only', D: '1, 2 and 3' },
    correct: 'C',
    mistakeExp: 'The Sub-Tropical Westerly Jet withdraws north of the Tibetan plateau in summer; its persistence south of the Himalayas delays monsoon onset.',
    improvement: 'Review NCERT Class 11 Indian Physical Environment chapters on monsoon mechanisms and upper-air circulation.',
  },
  {
    subject: 'Environment & Ecology',
    topic: 'Wetlands Conservation & Ramsar Criteria',
    stem: 'With reference to Ramsar Wetlands in India, consider the following statements:\n1. A wetland designated under the Montreux Record indicates that ecological character changes have occurred or are occurring due to technological development or pollution.\n2. Every Ramsar Site in India is automatically classified as a National Park under the Wildlife (Protection) Act, 1972.\nWhich of the statements given above is/are correct?',
    options: { A: '1 only', B: '2 only', C: 'Both 1 and 2', D: 'Neither 1 nor 2' },
    correct: 'A',
    mistakeExp: 'Ramsar designation is an international conservation commitment and does not automatically convert a wetland into a statutory National Park under WPA 1972.',
    improvement: 'Clarify legal distinctions between international treaties (Ramsar, Montreux Record) and domestic statutes (WPA 1972, Wetland Rules 2017).',
  },
  {
    subject: 'Science & Technology',
    topic: 'Orbital Mechanics & Satellite Orbits',
    stem: 'Why are Earth Observation and remote-sensing satellites frequently placed in Sun-Synchronous Polar Orbits (SSPO) rather than Geostationary Orbits?',
    options: {
      A: 'SSPO keeps the satellite stationary above a single equatorial longitude continuously.',
      B: 'SSPO ensures the satellite passes over any given latitude at the same local solar time, providing consistent illumination for imagery comparison.',
      C: 'SSPO satellites require zero station-keeping fuel throughout their lifecycle.',
      D: 'SSPO is positioned above 35,786 km altitude to avoid atmospheric drag.',
    },
    correct: 'B',
    mistakeExp: 'Geostationary satellites sit at 35,786 km above the equator; SSPO is a low-Earth polar orbit (600–900 km) maintaining constant sun angle for optical comparison.',
    improvement: 'Contrast LEO, SSO, MEO, GTO, and GEO altitudes, inclinations, and mission applications.',
  },
  {
    subject: 'Art & Culture',
    topic: 'Temple Architecture & Vesara Style',
    stem: 'Which of the following architectural traits are characteristically associated with Hoysala temples such as Chennakeshava (Belur) and Hoysaleswara (Halebeedu)?\n1. Stellate (star-shaped) ground plan raised on a jagati platform\n2. Extensive use of soapstone (chloritic schist) permitting intricate carving\n3. Complete absence of ornamental sculptures on exterior walls\nSelect the correct answer using the code given below:',
    options: { A: '1 and 2 only', B: '2 and 3 only', C: '1 and 3 only', D: '1, 2 and 3' },
    correct: 'A',
    mistakeExp: 'Hoysala temples are famous for exuberant exterior wall sculptures carved in soft soapstone over stellate plans.',
    improvement: 'Compare Nagara, Dravida, and Vesara/Hoysala temple plan features with concrete UNESCO examples.',
  },
  {
    subject: 'International Relations',
    topic: 'Multilateral Groupings & India’s Strategic Outreach',
    stem: 'Which one of the following groupings includes India, Israel, the United Arab Emirates, and the United States as its founding members focusing on joint investments in water, energy, and food security?',
    options: { A: 'IPEF', B: 'I2U2', C: 'BIMSTEC', D: 'SCO' },
    correct: 'B',
    mistakeExp: 'I2U2 stands for India, Israel, UAE, and USA, focused on geoeconomic infrastructure corridors in West Asia.',
    improvement: 'Maintain a concise current-affairs matrix of plurilateral groupings with member lists and flagship initiatives.',
  },
];

const CSAT_QUESTION_SEEDS: Array<{
  subject: string;
  topic: string;
  stem: string;
  options: Record<OptionLetter, string>;
  correct: OptionLetter;
  mistakeExp: string;
  improvement: string;
}> = [
  {
    subject: 'Reading Comprehension',
    topic: 'Inference & Assumption',
    stem: 'Passage: Sustainable urban mobility requires shifting public expenditure away from widening urban expressways toward integrated last-mile public transit, shaded pedestrian corridors, and dedicated cycling lanes. Expanding road lanes merely induces higher private vehicle ownership within a few years.\nWhich of the following is the most logical assumption underlying the passage?',
    options: {
      A: 'Private vehicle ownership should be completely banned in metropolitan cities.',
      B: 'Increasing road capacity creates induced demand that offsets initial congestion relief.',
      C: 'Rural transportation networks face identical congestion pressures.',
      D: 'Electric vehicles solve urban traffic bottlenecks independently.',
    },
    correct: 'B',
    mistakeExp: 'Avoid extreme policy assumptions ("completely banned") or outside concepts ("rural", "electric vehicles"); the passage directly rests on induced demand from widened lanes.',
    improvement: 'Practice separating author’s direct logical bridge from external general knowledge in CSAT RC.',
  },
  {
    subject: 'Quantitative Aptitude',
    topic: 'Percentages & Ratio Analysis',
    stem: 'A candidate’s study hours increase by 25% in March compared to February, and then decrease by 20% in April compared to March. What is the net percentage change in daily study hours from February to April?',
    options: { A: '5% increase', B: '5% decrease', C: '0% (No net change)', D: '2.5% increase' },
    correct: 'C',
    mistakeExp: 'Applying successive percentage change: 100 -> 125 (+25%) -> 125 * 0.80 = 100 (-20%), resulting in zero net change rather than adding +25 and -20 linearly.',
    improvement: 'Apply the successive change formula a + b + (ab/100) carefully under timed exam pressure.',
  },
  {
    subject: 'Logical Reasoning',
    topic: 'Syllogism & Deduction',
    stem: 'Statements:\nSome civil servants are authors.\nAll authors are researchers.\nConclusions:\nI. Some researchers are civil servants.\nII. All civil servants are researchers.\nWhich of the conclusions logically follows?',
    options: {
      A: 'Only Conclusion I follows',
      B: 'Only Conclusion II follows',
      C: 'Both I and II follow',
      D: 'Neither I nor II follows',
    },
    correct: 'A',
    mistakeExp: 'Since some civil servants overlap with authors, and the entire author set lies inside researchers, those overlapping civil servants must be researchers (Conclusion I). Conclusion II overgeneralizes.',
    improvement: 'Draw minimal Venn overlap diagrams before locking syllogism responses.',
  },
  {
    subject: 'Data Interpretation',
    topic: 'Average & Weighted Distribution',
    stem: 'In a mock series of 5 papers, an aspirant scores an average of 108 marks across the first 4 papers. What minimum score must the aspirant achieve in the 5th paper to raise the overall 5-paper average to 112 marks?',
    options: { A: '120', B: '124', C: '128', D: '132' },
    correct: 'C',
    mistakeExp: 'Total needed for 5 papers = 5 * 112 = 560. Existing sum of 4 papers = 4 * 108 = 432. Missing 5th score = 560 - 432 = 128.',
    improvement: 'Compute deficit/surplus directly: 112 + 4 * (112 - 108) = 128 to save seconds.',
  },
];

export function generatePracticeQuestions(examType: PracticeExamType): PracticeQuestion[] {
  const cfg = PRACTICE_EXAM_CONFIG[examType];
  const seeds = examType === 'gs' ? GS_SUBJECT_SEEDS : CSAT_QUESTION_SEEDS;
  const sectionTitles =
    examType === 'gs'
      ? ['Section 1 (Q.1–25)', 'Section 2 (Q.26–50)', 'Section 3 (Q.51–75)', 'Section 4 (Q.76–100)']
      : ['Section 1 (Q.1–20)', 'Section 2 (Q.21–40)', 'Section 3 (Q.41–60)', 'Section 4 (Q.61–80)'];

  const list: PracticeQuestion[] = [];
  for (let i = 0; i < cfg.totalQuestions; i++) {
    const qNum = i + 1;
    const secIdx = Math.min(3, Math.floor(i / cfg.sectionSize)) as 0 | 1 | 2 | 3;
    const seed = seeds[i % seeds.length];
    const variantCycle = Math.floor(i / seeds.length) + 1;

    list.push({
      id: `${examType}-q-${qNum}`,
      questionNumber: qNum,
      sectionNumber: (secIdx + 1) as 1 | 2 | 3 | 4,
      sectionTitle: sectionTitles[secIdx],
      subject: seed.subject,
      topic: seed.topic,
      questionText:
        variantCycle === 1
          ? seed.stem
          : `[Practice Set ${variantCycle} · Q.${qNum}] ${seed.stem}`,
      options: { ...seed.options },
      correctOption: seed.correct,
      explanationOfMistake: seed.mistakeExp,
      recommendedImprovement: seed.improvement,
    });
  }
  return list;
}

export function evaluatePracticeAttempt(params: {
  examType: PracticeExamType;
  candidateInfo: CandidateInfo;
  questions: PracticeQuestion[];
  lockedAnswers: Record<number, OptionLetter>;
  timeTakenMinutes: number;
  overrideConfig?: {
    title?: string;
    totalQuestions?: number;
    totalMarks?: number;
    marksPerCorrect?: number;
    negativePerWrong?: number;
  };
}): PracticeAttemptRecord {
  const { examType, candidateInfo, questions, lockedAnswers, timeTakenMinutes, overrideConfig } = params;
  const baseCfg = PRACTICE_EXAM_CONFIG[examType];
  const cfg = {
    ...baseCfg,
    ...(overrideConfig?.title ? { title: overrideConfig.title } : {}),
    ...(overrideConfig?.totalQuestions ? { totalQuestions: overrideConfig.totalQuestions } : {}),
    ...(overrideConfig?.totalMarks ? { totalMarks: overrideConfig.totalMarks } : {}),
    ...(overrideConfig?.marksPerCorrect ? { marksPerCorrect: overrideConfig.marksPerCorrect } : {}),
    ...(overrideConfig?.negativePerWrong !== undefined ? { negativePerWrong: overrideConfig.negativePerWrong } : {}),
  };

  let attempted = 0;
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;

  const subjectMap = new Map<string, { total: number; attempted: number; correct: number; incorrect: number }>();
  const topicPerf = new Map<string, { subject: string; topic: string; correct: number; incorrect: number; total: number }>();

  const questionRecords: AttemptQuestionRecord[] = questions.map((q) => {
    const chosen = lockedAnswers[q.questionNumber] || null;
    const subBucket = subjectMap.get(q.subject) || { total: 0, attempted: 0, correct: 0, incorrect: 0 };
    subBucket.total += 1;

    const topicKey = `${q.subject}::${q.topic}`;
    const topBucket = topicPerf.get(topicKey) || { subject: q.subject, topic: q.topic, correct: 0, incorrect: 0, total: 0 };
    topBucket.total += 1;

    let result: 'Correct' | 'Incorrect' | 'Unanswered' = 'Unanswered';
    if (chosen) {
      attempted += 1;
      subBucket.attempted += 1;
      if (chosen === q.correctOption) {
        correct += 1;
        subBucket.correct += 1;
        topBucket.correct += 1;
        result = 'Correct';
      } else {
        incorrect += 1;
        subBucket.incorrect += 1;
        topBucket.incorrect += 1;
        result = 'Incorrect';
      }
    } else {
      unanswered += 1;
    }

    subjectMap.set(q.subject, subBucket);
    topicPerf.set(topicKey, topBucket);

    return {
      questionNumber: q.questionNumber,
      subject: q.subject,
      topic: q.topic,
      studentAnswer: chosen,
      correctAnswer: q.correctOption,
      result,
      explanationOfMistake: q.explanationOfMistake,
      recommendedImprovement: q.recommendedImprovement,
    };
  });

  const negativeMarks = Number((incorrect * cfg.negativePerWrong).toFixed(2));
  const rawPositive = correct * cfg.marksPerCorrect;
  const finalScore = Number((rawPositive - negativeMarks).toFixed(2));
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

  const subjectAnalysis: SubjectBreakdownItem[] = Array.from(subjectMap.entries()).map(([subject, stats]) => ({
    subject,
    total: stats.total,
    attempted: stats.attempted,
    correct: stats.correct,
    incorrect: stats.incorrect,
    accuracy: stats.attempted > 0 ? Math.round((stats.correct / stats.attempted) * 100) : 0,
  }));

  const sortedTopics = Array.from(topicPerf.values());
  const strengths = sortedTopics
    .filter((t) => t.correct > 0 && t.incorrect === 0)
    .slice(0, 4)
    .map((t) => ({
      subject: t.subject,
      topic: t.topic,
      note: `${t.correct}/${t.total} answered accurately without negative marking.`,
    }));

  if (strengths.length === 0) {
    const bestSub = [...subjectAnalysis].sort((a, b) => b.accuracy - a.accuracy)[0];
    if (bestSub) {
      strengths.push({
        subject: bestSub.subject,
        topic: 'Core Concepts',
        note: `Highest subject accuracy at ${bestSub.accuracy}% (${bestSub.correct} correct).`,
      });
    }
  }

  const weaknesses = sortedTopics
    .filter((t) => t.incorrect > 0 || (t.correct === 0 && t.total > 0))
    .sort((a, b) => b.incorrect - a.incorrect)
    .slice(0, 4)
    .map((t) => ({
      subject: t.subject,
      topic: t.topic,
      note: t.incorrect > 0
        ? `${t.incorrect} wrong response(s) resulting in penalty marks.`
        : `0 correct attempts in this area; needs targeted revision.`,
    }));

  const revisionStrategy: string[] = [
    ...weaknesses.map((w) => `Revise ${w.subject} (${w.topic}) and solve 15 concept-elimination MCQs.`),
    unanswered > 15
      ? `Improve attempt pacing: ${unanswered} questions left unattempted; target section checkpoints every 30 minutes.`
      : `Maintain disciplined elimination before locking OMR bubbles to minimize 1/3rd negative penalty.`,
    `Log incorrect concepts into Notutorr Notebook for 48-hour spaced repetition.`,
  ];

  const now = new Date();
  const attemptId = `NTR-${examType.toUpperCase()}-${String(now.getFullYear()).slice(-2)}${String(
    now.getMonth() + 1
  ).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

  return {
    id: attemptId,
    examType,
    examinationName: `${cfg.title} (Simulation)`,
    candidateName: candidateInfo.candidateName || 'UPSC Aspirant',
    state: candidateInfo.state,
    district: candidateInfo.district,
    dateISO: now.toISOString(),
    dateFormatted: now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    timeTakenMinutes: Math.max(1, timeTakenMinutes),
    totalQuestions: cfg.totalQuestions,
    attempted,
    correct,
    incorrect,
    unanswered,
    marksPerCorrect: cfg.marksPerCorrect,
    negativePerWrong: cfg.negativePerWrong,
    negativeMarks,
    maxMarks: cfg.totalMarks,
    finalScore,
    accuracy,
    isSamplePrototype: false,
    subjectAnalysis,
    strengths,
    weaknesses,
    revisionStrategy,
    questionRecords,
  };
}

const HISTORY_STORAGE_KEY = 'notutorr_practice_history_v1';

function buildInitialSampleAttempts(candidateName = 'UPSC Aspirant'): PracticeAttemptRecord[] {
  const gsQuestions = generatePracticeQuestions('gs');
  const csatQuestions = generatePracticeQuestions('csat');

  const createMockAnswers = (qs: PracticeQuestion[], accuracyRate: number, attemptRate: number) => {
    const locked: Record<number, OptionLetter> = {};
    const letters: OptionLetter[] = ['A', 'B', 'C', 'D'];
    qs.forEach((q, idx) => {
      if ((idx % 10) / 10 < attemptRate) {
        if ((idx % 10) / 10 < accuracyRate) {
          locked[q.questionNumber] = q.correctOption;
        } else {
          const wrong = letters.find((l) => l !== q.correctOption) || 'A';
          locked[q.questionNumber] = wrong;
        }
      }
    });
    return locked;
  };

  const sample1 = evaluatePracticeAttempt({
    examType: 'gs',
    candidateInfo: {
      candidateName,
      paperTitle: 'General Studies Paper I',
      state: 'Telangana',
      district: 'Hyderabad',
      pinCode: '500001',
    },
    questions: gsQuestions,
    lockedAnswers: createMockAnswers(gsQuestions, 0.68, 0.88),
    timeTakenMinutes: 112,
  });
  sample1.id = 'SAMPLE-GS-2026-01';
  sample1.examinationName = 'General Studies Paper I · Mock Cycle #1';
  sample1.dateFormatted = '04 Dec 2026';
  sample1.dateISO = '2026-12-04T09:30:00Z';
  sample1.isSamplePrototype = true;

  const sample2 = evaluatePracticeAttempt({
    examType: 'csat',
    candidateInfo: {
      candidateName,
      paperTitle: 'CSAT Paper II',
      state: 'Telangana',
      district: 'Hyderabad',
      pinCode: '500001',
    },
    questions: csatQuestions,
    lockedAnswers: createMockAnswers(csatQuestions, 0.72, 0.75),
    timeTakenMinutes: 105,
  });
  sample2.id = 'SAMPLE-CSAT-2026-01';
  sample2.examinationName = 'CSAT Paper II · Aptitude Benchmark #1';
  sample2.dateFormatted = '07 Dec 2026';
  sample2.dateISO = '2026-12-07T14:00:00Z';
  sample2.isSamplePrototype = true;

  const sample3 = evaluatePracticeAttempt({
    examType: 'gs',
    candidateInfo: {
      candidateName,
      paperTitle: 'General Studies Paper I',
      state: 'Telangana',
      district: 'Hyderabad',
      pinCode: '500001',
    },
    questions: gsQuestions,
    lockedAnswers: createMockAnswers(gsQuestions, 0.76, 0.90),
    timeTakenMinutes: 109,
  });
  sample3.id = 'SAMPLE-GS-2026-02';
  sample3.examinationName = 'General Studies Paper I · Mock Cycle #2';
  sample3.dateFormatted = '10 Dec 2026';
  sample3.dateISO = '2026-12-10T10:15:00Z';
  sample3.isSamplePrototype = true;

  return [sample3, sample2, sample1];
}

export function loadPracticeHistory(candidateName?: string): PracticeAttemptRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  const initial = buildInitialSampleAttempts(candidateName);
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(initial));
  } catch {}
  return initial;
}

export function savePracticeAttempt(record: PracticeAttemptRecord): PracticeAttemptRecord[] {
  const current = loadPracticeHistory(record.candidateName);
  const next = [record, ...current];
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {}
  return next;
}
