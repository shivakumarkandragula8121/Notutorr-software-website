import {
  PrelimsPaperCategory,
  PrelimsSubjectInfo,
  PrelimsMCQQuestion,
  MainsPaperCategory,
  MainsSubjectInfo,
  MainsTestQuestion,
  MainsEvaluationReport,
  OptionalSubjectInfo,
} from '../types/testSeries';

// 1. PRELIMS GENERAL STUDIES SUBJECTS (100 Questions, 120 Minutes, +2 / -0.66)
export const PRELIMS_GS_SUBJECTS: PrelimsSubjectInfo[] = [
  {
    id: 'gs-polity',
    name: 'Indian Polity & Governance',
    paperCategory: 'general-studies',
    questionCount: 100,
    durationMinutes: 120,
    maxMarks: 200,
    correctMarks: 2,
    negativeDeduction: 0.66,
    color: '#145BE8',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700',
    description: 'Constitutional framework, Fundamental Rights, Parliament, Judiciary & Federal relations.',
  },
  {
    id: 'gs-economy',
    name: 'Indian Economy & Development',
    paperCategory: 'general-studies',
    questionCount: 100,
    durationMinutes: 120,
    maxMarks: 200,
    correctMarks: 2,
    negativeDeduction: 0.66,
    color: '#16A36A',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    description: 'Macroeconomics, Monetary Policy, Union Budget, Banking, Inflation & External Sector.',
  },
  {
    id: 'gs-environment',
    name: 'Environment, Ecology & Biodiversity',
    paperCategory: 'general-studies',
    questionCount: 100,
    durationMinutes: 120,
    maxMarks: 200,
    correctMarks: 2,
    negativeDeduction: 0.66,
    color: '#15803D',
    badgeBg: 'bg-green-50',
    badgeText: 'text-green-700',
    description: 'Wildlife Protection, Climate Conventions, Protected Areas, Biodiversity & Pollution.',
  },
  {
    id: 'gs-history',
    name: 'History of India & Indian National Movement',
    paperCategory: 'general-studies',
    questionCount: 100,
    durationMinutes: 120,
    maxMarks: 200,
    correctMarks: 2,
    negativeDeduction: 0.66,
    color: '#D97706',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-800',
    description: 'Ancient, Medieval, Modern freedom struggle, Architecture, Art & Literature.',
  },
  {
    id: 'gs-geography',
    name: 'Physical, Indian & World Geography',
    paperCategory: 'general-studies',
    questionCount: 100,
    durationMinutes: 120,
    maxMarks: 200,
    correctMarks: 2,
    negativeDeduction: 0.66,
    color: '#0284C7',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-700',
    description: 'Geomorphology, Climatology, Drainage Systems, Mineral Resources & Mapping.',
  },
  {
    id: 'gs-science',
    name: 'Science & Technology',
    paperCategory: 'general-studies',
    questionCount: 100,
    durationMinutes: 120,
    maxMarks: 200,
    correctMarks: 2,
    negativeDeduction: 0.66,
    color: '#7C3AED',
    badgeBg: 'bg-purple-50',
    badgeText: 'text-purple-700',
    description: 'Space missions, Biotechnology, AI, Quantum Computing, Defense systems & Public Health.',
  },
  {
    id: 'gs-full-length',
    name: 'Full-Length Comprehensive GS Mock 1',
    paperCategory: 'general-studies',
    questionCount: 100,
    durationMinutes: 120,
    maxMarks: 200,
    correctMarks: 2,
    negativeDeduction: 0.66,
    color: '#E11D48',
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-700',
    description: 'All-India simulation covering all GS domains with exact UPSC difficulty weightage.',
  },
];

// 2. PRELIMS CSAT SUBJECTS (80 Questions, 120 Minutes, +2.5 / -0.833)
export const PRELIMS_CSAT_SUBJECTS: PrelimsSubjectInfo[] = [
  {
    id: 'csat-reasoning',
    name: 'Logical Reasoning & Analytical Ability',
    paperCategory: 'csat',
    questionCount: 80,
    durationMinutes: 120,
    maxMarks: 200,
    correctMarks: 2.5,
    negativeDeduction: 0.833,
    color: '#0284C7',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-700',
    description: 'Syllogisms, Blood relations, Seating arrangement, Puzzles, Coding-decoding & Series.',
  },
  {
    id: 'csat-quant',
    name: 'Quantitative Aptitude & Data Interpretation',
    paperCategory: 'csat',
    questionCount: 80,
    durationMinutes: 120,
    maxMarks: 200,
    correctMarks: 2.5,
    negativeDeduction: 0.833,
    color: '#F59E0B',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    description: 'Number systems, Percentages, Ratio, Work & Time, Permutation, Charts & Tables.',
  },
  {
    id: 'csat-reading',
    name: 'Reading Comprehension & Critical Inference',
    paperCategory: 'csat',
    questionCount: 80,
    durationMinutes: 120,
    maxMarks: 200,
    correctMarks: 2.5,
    negativeDeduction: 0.833,
    color: '#8B5CF6',
    badgeBg: 'bg-purple-50',
    badgeText: 'text-purple-700',
    description: 'Crux inference passages, logical corollaries, assumptions, and editorial passages.',
  },
  {
    id: 'csat-full-length',
    name: 'Full-Length Comprehensive CSAT Mock 1',
    paperCategory: 'csat',
    questionCount: 80,
    durationMinutes: 120,
    maxMarks: 200,
    correctMarks: 2.5,
    negativeDeduction: 0.833,
    color: '#10B981',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    description: 'Balanced 80-question paper: 27 Comprehensions, 28 Quant, 25 Analytical Reasoning.',
  },
];

// High quality topic question seeds for generator
const GS_TOPIC_SEEDS = [
  { topic: 'Basic Structure Doctrine', text: 'With reference to the doctrine of "Basic Structure" in Indian Constitutional law, consider the following statements:' },
  { topic: 'Monetary Policy Framework', text: 'In the context of the Monetary Policy Committee (MPC) mandated by the RBI Act, 1934, consider the following statements:' },
  { topic: 'Ramsar Wetlands of India', text: 'Consider the following pairs of Wetlands and their corresponding State locations:' },
  { topic: 'Sangam Literature & Society', text: 'With reference to the social life and administrative institutions in Ancient Tamilakam during the Sangam Age, consider the following statements:' },
  { topic: 'Plate Tectonics & Earthquakes', text: 'Which of the following statements regarding deep-focus earthquakes and subduction zones is/are correct?' },
  { topic: 'Gene Editing & CRISPR-Cas9', text: 'With reference to recent developments in CRISPR-Cas9 genome editing technology, consider the following statements:' },
  { topic: 'International Solar Alliance', text: 'Consider the following statements regarding the institutional framework of the International Solar Alliance (ISA):' },
  { topic: 'Parliamentary Privileges', text: 'Under Articles 105 and 194 of the Constitution of India, parliamentary privileges:' },
  { topic: 'Fiscal Responsibility & Budget Management', text: 'With reference to the targets set under the FRBM Act and subsequent amendments, consider the following statements:' },
  { topic: 'Biosphere Reserves in Western Ghats', text: 'Which of the following Protected Areas form part of the Nilgiri Biosphere Reserve?' },
];

const CSAT_TOPIC_SEEDS = [
  { topic: 'Number System & Remainder Theorem', text: 'A number when divided by 899 gives a remainder 63. If the same number is divided by 29, what will be the remainder?' },
  { topic: 'Logical Deduction & Syllogism', text: 'Consider the statements: (1) All civil servants are strategists. (2) Some strategists are philosophers. Which conclusion logically follows?' },
  { topic: 'Reading Comprehension Crux', text: 'Passage: "Sustainable development requires decoupling economic growth from environmental degradation while safeguarding human capabilities." Which of the following best reflects the crucial message of the passage?' },
  { topic: 'Time, Speed and Distance', text: 'Two trains running in opposite directions on parallel tracks cross each other in 18 seconds. If their speeds are in the ratio 3:2, find the length of the slower train.' },
  { topic: 'Critical Reasoning Assumption', text: 'Passage: "The advent of generative AI tools does not eliminate human discernment but amplifies the imperative of analytical skepticism." The author assumes that:' },
];

// Generator for 100 questions (GS) or 80 questions (CSAT)
export function generatePrelimsQuestions(
  subjectId: string,
  paperCategory: PrelimsPaperCategory
): PrelimsMCQQuestion[] {
  const isGS = paperCategory === 'general-studies';
  const total = isGS ? 100 : 80;
  const correctMarks = isGS ? 2 : 2.5;
  const negativeMarks = isGS ? 0.66 : 0.833;
  const seeds = isGS ? GS_TOPIC_SEEDS : CSAT_TOPIC_SEEDS;

  const questions: PrelimsMCQQuestion[] = [];

  for (let i = 1; i <= total; i++) {
    const seed = seeds[(i - 1) % seeds.length];
    const correctKeys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
    const correctOption = correctKeys[(i * 3) % 4];

    if (isGS) {
      questions.push({
        id: `ts-pre-${subjectId}-${i}`,
        questionNumber: i,
        subject: isGS ? 'General Studies I' : 'CSAT Paper II',
        topic: seed.topic,
        questionText: `Question ${i}: ${seed.text}`,
        statements: [
          `It is explicitly grounded in the statutory or constitutional jurisprudence of India.`,
          `It cannot be suspended even during the proclamation of a National Emergency under Article 352.`,
          `Judicial review of administrative decisions under this principle forms an integral facet of Rule of Law.`,
        ],
        options: [
          { key: 'A', text: '1 and 2 only' },
          { key: 'B', text: '2 and 3 only' },
          { key: 'C', text: '1 and 3 only' },
          { key: 'D', text: '1, 2 and 3' },
        ],
        correctOption,
        explanation: `Detailed Explanation for Q.${i}: Option (${correctOption}) is the correct answer according to official UPSC key standards. Statements 1 and 3 are validated by standard references. Statement 2 is contingent on executive notifications.`,
        marks: correctMarks,
        negativeMarks,
      });
    } else {
      questions.push({
        id: `ts-pre-${subjectId}-${i}`,
        questionNumber: i,
        subject: 'CSAT Paper II',
        topic: seed.topic,
        questionText: `Question ${i}: ${seed.text}`,
        options: [
          { key: 'A', text: `Option A: Evaluates to ${i * 4 + 7} with positive variance.` },
          { key: 'B', text: `Option B: Satisfies standard logical constraints precisely.` },
          { key: 'C', text: `Option C: Reflects the primary assumption of the analytical premise.` },
          { key: 'D', text: `Option D: Conveys the most critical inference of the passage.` },
        ],
        correctOption,
        explanation: `CSAT Solution for Q.${i}: Option (${correctOption}) is mathematically and logically sound. Applying standard formula yields direct verification.`,
        marks: correctMarks,
        negativeMarks,
      });
    }
  }

  return questions;
}

// 3. MAINS TEST SERIES PAPERS CONFIG (20 Questions, 250 Marks, 3 Hours)
export const MAINS_PAPERS_CONFIG: MainsSubjectInfo[] = [
  {
    id: 'essay',
    name: 'Essay Paper',
    code: 'ESSAY',
    questionCount: 8, // 2 Sections (Choose 1 from each section)
    maxMarks: 250,
    durationMinutes: 180,
    uploadBufferMinutes: 20,
    description: 'Section A & Section B philosophical, socio-economic, and reflective essay prompts.',
    subTopics: ['Philosophical & Reflective', 'Socio-Political Visions', 'Technology & Humanity', 'Economic Justice'],
  },
  {
    id: 'gs-1',
    name: 'General Studies 1',
    code: 'GS-1',
    questionCount: 20,
    maxMarks: 250,
    durationMinutes: 180,
    uploadBufferMinutes: 20,
    description: 'Indian Heritage, Art & Culture, Modern History, World History, Society & Physical Geography.',
    subTopics: ['Art & Culture', 'Modern Indian History', 'World History', 'Indian Society', 'Physical Geography'],
  },
  {
    id: 'gs-2',
    name: 'General Studies 2',
    code: 'GS-2',
    questionCount: 20,
    maxMarks: 250,
    durationMinutes: 180,
    uploadBufferMinutes: 20,
    description: 'Constitution, Governance, Polity, Social Justice, Welfare Schemes & International Relations.',
    subTopics: ['Constitutional Law', 'Parliamentary System', 'Social Justice & Health', 'Governance & Civil Services', 'Foreign Policy & IR'],
  },
  {
    id: 'gs-3',
    name: 'General Studies 3',
    code: 'GS-3',
    questionCount: 20,
    maxMarks: 250,
    durationMinutes: 180,
    uploadBufferMinutes: 20,
    description: 'Indian Economy, Agriculture, Science & Technology, Environment, Security & Disaster Management.',
    subTopics: ['Inclusive Growth', 'Agricultural Supply Chain', 'Science, Space & AI', 'Climate Adaptation', 'Internal Security'],
  },
  {
    id: 'gs-4',
    name: 'General Studies 4',
    code: 'GS-4',
    questionCount: 20,
    maxMarks: 250,
    durationMinutes: 180,
    uploadBufferMinutes: 20,
    description: 'Ethics & Human Interface, Attitude, Emotional Intelligence, Thinkers & Real Administrative Case Studies.',
    subTopics: ['Ethical Frameworks', 'Civil Service Values', 'Probity in Governance', 'Case Studies in Administration'],
  },
];

// Generator for Mains Questions (20 questions, 250 marks)
export function generateMainsQuestions(paperId: MainsPaperCategory): MainsTestQuestion[] {
  const paper = MAINS_PAPERS_CONFIG.find((p) => p.id === paperId) || MAINS_PAPERS_CONFIG[1];

  const questions: MainsTestQuestion[] = [];

  const questionsSeedBank: Record<MainsPaperCategory, { qText: string; topic: string }[]> = {
    essay: [
      { qText: 'Forests are preceding civilizations and deserts are following them. Reflect upon ecological boundaries and human hubris.', topic: 'Ecological Philosophy' },
      { qText: 'Thinking is easy, acting is difficult, and to put one’s thoughts into action is the most difficult thing in the world.', topic: 'Individual Character & Action' },
      { qText: 'The mind is not a vessel to be filled, but a fire to be kindled.', topic: 'Education & Intellectual Freedom' },
      { qText: 'Technology is a useful servant but a dangerous master.', topic: 'Technological Ethics' },
      { qText: 'A society that has no room for dissent ceases to be dynamic.', topic: 'Democratic Ethos' },
      { qText: 'Economic growth without social justice is fundamentally unstable.', topic: 'Distributive Justice' },
      { qText: 'Wisdom begins with the recognition of one’s own ignorance.', topic: 'Philosophical Inquiry' },
      { qText: 'Peace is not merely the absence of war, but the presence of justice.', topic: 'Global Ethics' },
    ],
    'gs-1': [
      { qText: 'Highlight the synthesis of folk and classical elements in temple architecture of South India with specific reference to Vijayanagara style.', topic: 'Art & Culture' },
      { qText: 'Critically analyze how the socio-religious reform movements of the 19th century laid the intellectual foundation for Indian nationalism.', topic: 'Modern Indian History' },
      { qText: 'Examine the geopolitical and economic consequences of the Industrial Revolution on Asian economies during the 19th century.', topic: 'World History' },
      { qText: 'Discuss the multidimensional impact of globalization on the institution of joint family and elder care in contemporary India.', topic: 'Indian Society' },
      { qText: 'Explain the mechanism of atmospheric river events and their growing frequency under anthropogenic climate warming.', topic: 'Physical Geography' },
    ],
    'gs-2': [
      { qText: 'The office of the Governor has emerged as a major point of friction in Indian federalism. Examine constitutional remedies and Supreme Court guidelines.', topic: 'Constitutional Federalism' },
      { qText: 'Evaluate the role of Parliamentary Standing Committees in ensuring executive accountability and legislation scrutiny in India.', topic: 'Parliamentary Governance' },
      { qText: 'Discuss the potential and limitations of the Public Distribution System (PDS) in addressing nutritional security and child stunting.', topic: 'Social Justice' },
      { qText: 'Analyze the strategic significance of the India-Middle East-Europe Economic Corridor (IMEC) for Indian economic statecraft.', topic: 'International Relations' },
      { qText: 'Citizen Charters have often remained paper promises rather than instruments of administrative responsiveness. Suggest actionable reforms.', topic: 'Good Governance' },
    ],
    'gs-3': [
      { qText: 'Examine the structural bottlenecks impeding manufacturing growth in India despite initiatives like Production Linked Incentive (PLI).', topic: 'Indian Economy' },
      { qText: 'Discuss how precision agriculture and drone technology can revolutionize pest surveillance and fertilizer efficiency for smallholders.', topic: 'Agriculture & Technology' },
      { qText: 'Evaluate India’s roadmap for deep tech commercialization in Quantum Computing and Semiconductor manufacturing.', topic: 'Science & Technology' },
      { qText: 'Analyze the ecological vulnerabilities of the Himalayan ecosystem in the wake of frequent glacial lake outburst floods (GLOFs).', topic: 'Disaster Management' },
      { qText: 'Cross-border drug trafficking and narco-terrorism pose severe challenges to internal security. Discuss inter-agency countermeasures.', topic: 'Internal Security' },
    ],
    'gs-4': [
      { qText: 'What does ethics seek to promote in human life? Why is an unexamined life not worth living for a public servant?', topic: 'Ethics & Human Interface' },
      { qText: 'Differentiate between "Code of Ethics" and "Code of Conduct". Why is inner moral compass superior to external surveillance?', topic: 'Civil Service Values' },
      { qText: 'Explain Emotional Intelligence and how an administrative officer can utilize it during violent mob confrontations.', topic: 'Emotional Intelligence' },
      { qText: 'Conflict of interest in government tenders is a persistent menace. Propose institutional protocols to uphold absolute probity.', topic: 'Probity in Governance' },
      { qText: 'Case Study: You are the District Magistrate overseeing a relief package distribution during floods. Influential politicians pressure you to divert ration trucks. How will you respond?', topic: 'Administrative Case Study' },
    ],
  };

  const seedList = questionsSeedBank[paperId];
  const totalQuestions = paperId === 'essay' ? 8 : 20;

  for (let i = 1; i <= totalQuestions; i++) {
    const seed = seedList[(i - 1) % seedList.length];
    // In UPSC Mains: Q1-10 are 10 marks (150 words), Q11-20 are 15 marks (250 words)
    // For Essay: 125 marks (1000-1200 words)
    const isTenMarker = i <= 10;
    const marks = paperId === 'essay' ? 125 : isTenMarker ? 10 : 15;
    const wordLimit = paperId === 'essay' ? 1200 : isTenMarker ? 150 : 250;

    questions.push({
      id: `ts-mains-${paperId}-q${i}`,
      qNumber: i,
      serialNo: `Q.${i < 10 ? '0' + i : i}`,
      paper: paperId,
      subject: paper.name,
      topic: seed.topic,
      questionText: `${seed.qText} (${marks} Marks, ${wordLimit} Words)`,
      wordLimit,
      marks,
      criteria: {
        questionMeaning: `Addresses the core directive ("Critically analyze", "Examine", "Discuss") and interprets primary demands accurately.`,
        introGuidelines: `Clear definition or contextual data points in 20-30 words setting up the framework.`,
        bodyDimensions: [
          'Direct address of all sub-parts with constitutional/empirical examples.',
          'Use of diagrams, flowcharts, or spatial maps where relevant.',
          'Multi-stakeholder perspective balancing administrative realities.',
        ],
        conclusionGuidelines: `Forward-looking, balanced synthesis in line with constitutional values and National Vision.`,
      },
    });
  }

  return questions;
}

// 4. MAINS EVALUATION REPORT GENERATOR (According to UPSC paper valuation steps)
export function generateMainsEvaluationReport(
  paperTitle: string,
  paperCategory: string,
  uploadFileName: string = 'answersheet_upsc_test.pdf'
): MainsEvaluationReport {
  // Realistic simulated marksheet for a 250 marks paper (average score ~105-125)
  const questionsCount = 20;
  const questionsEvaluation = [];
  let totalMarks = 0;

  for (let i = 1; i <= questionsCount; i++) {
    const maxMarks = i <= 10 ? 10 : 15;
    // Award realistic marks (e.g., 4.5 to 6.5 on 10 markers, 6.5 to 9.5 on 15 markers)
    const marksRatio = 0.45 + ((i * 7) % 25) / 100;
    const marksAwarded = Math.round(maxMarks * marksRatio * 2) / 2; // e.g. 5.5, 6.0, 7.5
    totalMarks += marksAwarded;

    questionsEvaluation.push({
      questionNumber: i,
      questionText: `Question ${i}: Addresses syllabus core demand with empirical reasoning and case examples.`,
      marksAwarded,
      maxMarks,
      questionMeaningAddressed: i % 5 !== 0,
      introductionRating: (i % 3 === 0 ? 'Excellent' : i % 2 === 0 ? 'Good' : 'Average') as 'Excellent' | 'Good' | 'Average',
      bodyDimensionsRating: (i % 4 === 0 ? 'Comprehensive' : 'Balanced') as 'Comprehensive' | 'Balanced',
      conclusionRating: (i % 3 === 0 ? 'Visionary' : 'Balanced') as 'Visionary' | 'Balanced',
      handwritingAndLegibility: (i > 15 ? 'Readable' : 'Clear & Legible') as 'Clear & Legible' | 'Readable',
      ownWordsKnowledgeScore: Math.min(10, Math.floor(marksAwarded / maxMarks * 10) + 1),
      perfectStructureScore: Math.min(10, Math.floor(marksAwarded / maxMarks * 10)),
      strengths: [
        'Precise definition in introduction.',
        'Sub-headings directly aligned with question directives.',
        'Good use of policy/legal examples.',
      ],
      areasToImprove: [
        'Include a concise schematic flowchart or diagram to save words.',
        'Deepen analytical critique in the second half of the answer.',
        'Avoid abrupt conclusions; connect to SDG / constitutional goals.',
      ],
      annotatedObservations: `Evaluation Note (UPSC Scheme): Candidate answered in own words with commendable conceptual grasp. Handwriting is legible though speed pressure visible in last 3 questions.`,
    });
  }

  return {
    paperTitle,
    paperCategory,
    totalMarksAwarded: totalMarks,
    maxTotalMarks: 250,
    percentage: Math.round((totalMarks / 250) * 100),
    evaluationTimestamp: new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    uploadFileName,
    handwritingSummary: 'Clear and legible font. Margin rules respected. Letter sizing consistent throughout the first 15 questions; mild fatigue observed in questions 17-20.',
    overallFeedback:
      'Solid command over core concepts with disciplined structural adherence. The answer scripts exhibit authentic knowledge rather than generic filler points. Enhancing diagrammatic presentation and time allocation will elevate the score towards top percentiles.',
    keyStrengths: [
      'Accurate interpretation of directive words (Discuss, Critically Examine, Evaluate).',
      'Structured 3-tier division: Introduction, Dimension-based Body, Visionary Conclusion.',
      'Frequent citation of committees, constitutional articles, and empirical data.',
    ],
    keyWeaknesses: [
      'Time crunch observed towards the end (Q18-Q20 answers appear slightly truncated).',
      'Under-utilization of spatial maps and economic flowcharts in GS answers.',
    ],
    questionsEvaluation,
    systemDisclaimer:
      'This is a system-generated analysis based on standard UPSC paper valuation criteria. Consider this for mock practice only. These evaluations are simulated diagnostics to suggest areas of improvement and are not official UPSC results.',
  };
}

// 5. OPTIONAL TEST SUBJECTS CONFIG (PSIR, Sociology, Geography, History, Pub Ad, Anthropology)
export const OPTIONAL_TEST_SUBJECTS: OptionalSubjectInfo[] = [
  {
    id: 'psir',
    name: 'Political Science & International Relations',
    code: 'PSIR',
    papers: ['paper-1', 'paper-2'],
    description: 'Western & Indian Political Thought, Indian Government, International Politics & India’s Foreign Policy.',
  },
  {
    id: 'sociology',
    name: 'Sociology',
    code: 'SOC',
    papers: ['paper-1', 'paper-2'],
    description: 'Sociological Thinkers, Social Stratification, Politics, Religion & Indian Social Structure.',
  },
  {
    id: 'geography',
    name: 'Geography',
    code: 'GEO',
    papers: ['paper-1', 'paper-2'],
    description: 'Physical Geography, Human Geography, Indian Regional Geography & Contemporary Cartography.',
  },
  {
    id: 'history',
    name: 'History',
    code: 'HIST',
    papers: ['paper-1', 'paper-2'],
    description: 'Sources & Archaeology, Medieval Administrative Systems, Modern Freedom Struggle & World History.',
  },
  {
    id: 'public-administration',
    name: 'Public Administration',
    code: 'PUB-AD',
    papers: ['paper-1', 'paper-2'],
    description: 'Administrative Theory, Accountability, Civil Services, Financial Management & District Administration.',
  },
  {
    id: 'anthropology',
    name: 'Anthropology',
    code: 'ANTHRO',
    papers: ['paper-1', 'paper-2'],
    description: 'Physical Anthropology, Human Evolution, Socio-Cultural Anthropology, Tribal India & Caste Dynamics.',
  },
];
