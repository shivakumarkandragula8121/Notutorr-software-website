/**
 * testSeriesService.ts
 * Comprehensive Dynamic Data Store & Service for the Notutorr UPSC Test Series module.
 * Provides complete data models, structured topics, expandable chapters, MCQs,
 * 7 Mains Categories, Essay Themes, PDF/OCR state management, AI Evaluation engine,
 * and Admin Configurations with persistent localStorage.
 */

export interface TestSubject {
  id: string;
  category: 'GS' | 'CSAT';
  title: string;
  code: string;
  description: string;
  iconName: string;
  topicsCount: number;
  chaptersCount: number;
  totalPrelimsTests: number;
  totalMainsTests?: number;
  completionPercentage: number;
}

export interface TestTopic {
  id: string;
  subjectId: string;
  title: string;
  description: string;
  chaptersCount: number;
}

export interface TestChapter {
  id: string;
  subjectId: string;
  topicId: string;
  chapterNumber: number;
  title: string;
  prelimsQuestionsCount: number;
  mainsQuestionsCount?: number;
  completionPercentage: number;
}

export interface PrelimsQuestion {
  id: string;
  chapterId: string;
  subjectId: string;
  questionNumber: number;
  questionText: string;
  options: {
    key: 'A' | 'B' | 'C' | 'D';
    text: string;
  }[];
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  marks: number;
  negativeMarks: number;
}

export interface PrelimsAttemptResult {
  id: string;
  chapterId: string;
  subjectId: string;
  subjectTitle: string;
  isCSAT: boolean;
  timestamp: string;
  totalQuestions: number;
  attempted: number;
  notAttempted: number;
  correctAnswers: number;
  wrongAnswers: number;
  positiveMarks: number;
  negativeMarks: number;
  finalScore: number;
  maxMarks: number;
  accuracy: number;
  percentage: number;
  timeSpentSeconds: number;
  responses: Record<string, 'A' | 'B' | 'C' | 'D' | null>;
}

export interface MainsCategory {
  id: string;
  title: string;
  code: string;
  description: string;
  iconName: string;
  questionsCount: number;
}

export interface MainsTopic {
  id: string;
  categoryId: string;
  title: string;
  description?: string;
  subtopics?: string[];
  questionsCount: number;
}

export interface MainsQuestion {
  id: string;
  categoryId: string;
  topicId?: string;
  chapterId?: string;
  questionNumber: number;
  questionText: string;
  marks: number;
  wordLimit: number;
  suggestedTimeMinutes: number;
  syllabusCategory: string;
  modelStructureHints: string[];
  modelAnswer: string;
}

export interface EvaluationRubricCriteria {
  criteria: string;
  weightage: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface AIEvaluationResult {
  marksAwarded: number;
  maxMarks: number;
  percentage: number;
  overallBand: 'Outstanding' | 'Very Good' | 'Good' | 'Average' | 'Needs Improvement';
  breakdown: EvaluationRubricCriteria[];
  strengths: string[];
  weaknesses: string[];
  improvementSuggestions: string[];
  suggestedStructure: { section: string; points: string[] }[];
  modelAnswer: string;
  examinerRemarks: string;
}

export interface MainsSubmission {
  id: string;
  questionId: string;
  questionText: string;
  categoryId: string;
  chapterId?: string;
  marks: number;
  wordLimit: number;
  studentName: string;
  studentEmail: string;
  submittedAt: string;
  pdfFileName: string;
  pdfFileSize: string;
  pdfUrl: string;
  extractedOcrText: string;
  verifiedStudentText: string;
  status: 'Uploading' | 'Processing' | 'Text Extracted' | 'Ready for Review' | 'Evaluated' | 'Under Review';
  evaluatorRemarks?: string;
  evaluation?: AIEvaluationResult;
}

// Storage Keys
const STORAGE_KEY_SUBJECTS = 'notutorr_ts_subjects_v3';
const STORAGE_KEY_TOPICS = 'notutorr_ts_topics_v3';
const STORAGE_KEY_CHAPTERS = 'notutorr_ts_chapters_v3';
const STORAGE_KEY_PRELIMS_QUESTIONS = 'notutorr_ts_prelims_q_v3';
const STORAGE_KEY_PRELIMS_RESULTS = 'notutorr_ts_results_v3';
const STORAGE_KEY_MAINS_QUESTIONS = 'notutorr_ts_mains_q_v3';
const STORAGE_KEY_MAINS_SUBS = 'notutorr_ts_mains_subs_v3';
const STORAGE_KEY_BANNER = 'notutorr_ts_banner_image_v3';

export const DEFAULT_TEST_SERIES_BANNER =
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1600&auto=format&fit=crop';

export const CURATED_TEST_SERIES_BANNERS = [
  {
    id: 'exam-writing',
    name: 'Examination & Evaluation Desk',
    description: 'Clean exam desk with student writing test papers',
    url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1600&auto=format&fit=crop',
  },
  {
    id: 'academic-library',
    name: 'Serene Academic Library',
    description: 'Deep navy and blue tones with classical study bookshelves',
    url: 'https://images.unsplash.com/photo-1507842229451-7f01be7fe7ab?q=80&w=1600&auto=format&fit=crop',
  },
  {
    id: 'study-workspace',
    name: 'Civil Services Study Workspace',
    description: 'Fountain pen, notebooks, study materials and soft natural lighting',
    url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1600&auto=format&fit=crop',
  },
  {
    id: 'standard-books',
    name: 'Standard Reference Books Stack',
    description: 'Hardbound reference volumes, clean minimalist background',
    url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=1600&auto=format&fit=crop',
  },
  {
    id: 'modern-hall',
    name: 'Modern Assessment & Reading Hall',
    description: 'Bright modern university study environment',
    url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1600&auto=format&fit=crop',
  },
  {
    id: 'aspirant-desk',
    name: 'Aspirant Answer Writing Setup',
    description: 'Minimalist clean aesthetic desk with notes and stationery',
    url: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?q=80&w=1600&auto=format&fit=crop',
  },
];

// 1. THE 15 OFFICIAL GS SUBJECTS (Per Prompt Specification) + 5 CSAT CATEGORIES
const INITIAL_SUBJECTS: TestSubject[] = [
  // GS Subjects (1 to 15)
  {
    id: 'art-culture',
    category: 'GS',
    title: 'Art & Culture',
    code: 'GS-01',
    description: 'Visual arts, performing arts, architecture, literature and heritage sites from ancient to modern India.',
    iconName: 'Landmark',
    topicsCount: 4,
    chaptersCount: 8,
    totalPrelimsTests: 12,
    completionPercentage: 70,
  },
  {
    id: 'world-history',
    category: 'GS',
    title: 'World History',
    code: 'GS-02',
    description: 'Industrial revolution, world wars, colonisation, decolonisation and political philosophies.',
    iconName: 'Globe',
    topicsCount: 3,
    chaptersCount: 6,
    totalPrelimsTests: 8,
    completionPercentage: 55,
  },
  {
    id: 'indian-history',
    category: 'GS',
    title: 'Indian History',
    code: 'GS-03',
    description: 'Ancient, medieval and modern Indian freedom struggle, Gandhian era and socio-religious reforms.',
    iconName: 'Scroll',
    topicsCount: 5,
    chaptersCount: 12,
    totalPrelimsTests: 18,
    completionPercentage: 80,
  },
  {
    id: 'society',
    category: 'GS',
    title: 'Society & Social Issues',
    code: 'GS-04',
    description: 'Salient features of Indian society, diversity, women organisations, poverty and secularism.',
    iconName: 'Users',
    topicsCount: 3,
    chaptersCount: 6,
    totalPrelimsTests: 8,
    completionPercentage: 65,
  },
  {
    id: 'social-justice',
    category: 'GS',
    title: 'Social Justice',
    code: 'GS-05',
    description: 'Welfare schemes for vulnerable sections, health, education, human resources and poverty eradication.',
    iconName: 'Scale',
    topicsCount: 3,
    chaptersCount: 6,
    totalPrelimsTests: 10,
    completionPercentage: 60,
  },
  {
    id: 'physical-geography',
    category: 'GS',
    title: 'Physical Geography',
    code: 'GS-06',
    description: 'Geomorphology, climatology, oceanography, biogeography and major geological phenomena.',
    iconName: 'Compass',
    topicsCount: 4,
    chaptersCount: 8,
    totalPrelimsTests: 14,
    completionPercentage: 75,
  },
  {
    id: 'indian-geography',
    category: 'GS',
    title: 'Indian Geography',
    code: 'GS-07',
    description: 'Physiography, drainage systems, monsoon dynamics, soils, minerals, agriculture and industrial clusters.',
    iconName: 'Map',
    topicsCount: 4,
    chaptersCount: 8,
    totalPrelimsTests: 14,
    completionPercentage: 82,
  },
  {
    id: 'polity',
    category: 'GS',
    title: 'Polity & Governance',
    code: 'GS-08',
    description: 'Indian Constitution, historical underpinning, federalism, Parliament, judiciary and statutory bodies.',
    iconName: 'Shield',
    topicsCount: 5,
    chaptersCount: 12,
    totalPrelimsTests: 22,
    completionPercentage: 88,
  },
  {
    id: 'international-relations',
    category: 'GS',
    title: 'International Relations',
    code: 'GS-09',
    description: 'India and its neighbourhood, bilateral, regional, global groupings and multilateral institutions.',
    iconName: 'Globe2',
    topicsCount: 3,
    chaptersCount: 6,
    totalPrelimsTests: 10,
    completionPercentage: 62,
  },
  {
    id: 'economy',
    category: 'GS',
    title: 'Economy',
    code: 'GS-10',
    description: 'Macroeconomics, planning, resource mobilisation, growth, fiscal policy, banking, agriculture and trade.',
    iconName: 'TrendingUp',
    topicsCount: 5,
    chaptersCount: 10,
    totalPrelimsTests: 20,
    completionPercentage: 72,
  },
  {
    id: 'environment',
    category: 'GS',
    title: 'Environment & Ecology',
    code: 'GS-11',
    description: 'Ecosystem dynamics, biodiversity conservation, climate change accords, pollution and national parks.',
    iconName: 'Trees',
    topicsCount: 4,
    chaptersCount: 8,
    totalPrelimsTests: 16,
    completionPercentage: 68,
  },
  {
    id: 'disaster-management',
    category: 'GS',
    title: 'Disaster Management',
    code: 'GS-12',
    description: 'NDMA framework, Sendai framework, vulnerability mapping, risk reduction and disaster response.',
    iconName: 'AlertTriangle',
    topicsCount: 2,
    chaptersCount: 4,
    totalPrelimsTests: 6,
    completionPercentage: 50,
  },
  {
    id: 'science-tech',
    category: 'GS',
    title: 'Science & Technology',
    code: 'GS-13',
    description: 'Space missions (ISRO), biotechnology, nanotechnology, AI, nuclear tech and scientific developments.',
    iconName: 'Cpu',
    topicsCount: 4,
    chaptersCount: 8,
    totalPrelimsTests: 12,
    completionPercentage: 58,
  },
  {
    id: 'defence-security',
    category: 'GS',
    title: 'Defence & Security',
    code: 'GS-14',
    description: 'Internal security challenges, border management, cyber warfare, terrorism and intelligence agencies.',
    iconName: 'ShieldAlert',
    topicsCount: 3,
    chaptersCount: 6,
    totalPrelimsTests: 8,
    completionPercentage: 64,
  },
  {
    id: 'current-affairs',
    category: 'GS',
    title: 'Current Affairs',
    code: 'GS-15',
    description: 'National and international contemporary events, PIB releases, government reports and supreme court verdicts.',
    iconName: 'Newspaper',
    topicsCount: 4,
    chaptersCount: 8,
    totalPrelimsTests: 24,
    completionPercentage: 85,
  },

  // CSAT Categories
  {
    id: 'csat-rc',
    category: 'CSAT',
    title: 'Reading Comprehension',
    code: 'CSAT-01',
    description: 'Complex editorial passages, critical inferences, implied assumptions and core arguments.',
    iconName: 'BookOpen',
    topicsCount: 3,
    chaptersCount: 6,
    totalPrelimsTests: 16,
    completionPercentage: 74,
  },
  {
    id: 'csat-lr',
    category: 'CSAT',
    title: 'Logical Reasoning & Analytical Ability',
    code: 'CSAT-02',
    description: 'Syllogisms, seating arrangements, blood relations, directions, coding-decoding and puzzle solving.',
    iconName: 'BrainCircuit',
    topicsCount: 4,
    chaptersCount: 8,
    totalPrelimsTests: 14,
    completionPercentage: 80,
  },
  {
    id: 'csat-qa',
    category: 'CSAT',
    title: 'Quantitative Aptitude & Basic Numeracy',
    code: 'CSAT-03',
    description: 'Number systems, percentages, ratios, time-speed-distance, permutations, combinations and probability.',
    iconName: 'Calculator',
    topicsCount: 5,
    chaptersCount: 10,
    totalPrelimsTests: 18,
    completionPercentage: 66,
  },
  {
    id: 'csat-di',
    category: 'CSAT',
    title: 'Data Interpretation',
    code: 'CSAT-04',
    description: 'Tables, bar graphs, pie charts, line graphs, histograms and multi-source data sufficiency.',
    iconName: 'BarChart2',
    topicsCount: 3,
    chaptersCount: 6,
    totalPrelimsTests: 10,
    completionPercentage: 72,
  },
  {
    id: 'csat-dm',
    category: 'CSAT',
    title: 'Decision Making & Problem Solving',
    code: 'CSAT-05',
    description: 'Administrative decision cases, civil servant dilemma resolution and ethical governance choices.',
    iconName: 'HelpCircle',
    topicsCount: 2,
    chaptersCount: 4,
    totalPrelimsTests: 8,
    completionPercentage: 85,
  },
];

// Pre-seeded Topics for Subjects
const INITIAL_TOPICS: TestTopic[] = [
  // Polity Topics
  {
    id: 'polity_top1',
    subjectId: 'polity',
    title: 'Constitutional Framework & Historical Background',
    description: 'Company rule acts, Crown rule acts, Constituent Assembly, drafting, and Preamble philosophy.',
    chaptersCount: 3,
  },
  {
    id: 'polity_top2',
    subjectId: 'polity',
    title: 'Fundamental Rights, DPSP & Fundamental Duties',
    description: 'Articles 12-35, basic structure evolution, directive principles, and civic constitutional duties.',
    chaptersCount: 3,
  },
  {
    id: 'polity_top3',
    subjectId: 'polity',
    title: 'Union Executive, Prime Minister & Parliament',
    description: 'Presidential discretion, cabinet system, legislative procedures, bills, and parliamentary committees.',
    chaptersCount: 3,
  },
  {
    id: 'polity_top4',
    subjectId: 'polity',
    title: 'Judiciary: Supreme Court, High Courts & Subordinate Courts',
    description: 'Judicial independence, collegium system, judicial review, public interest litigation (PIL).',
    chaptersCount: 2,
  },
  {
    id: 'polity_top5',
    subjectId: 'polity',
    title: 'Federal Dynamics, Local Bodies & Constitutional Bodies',
    description: 'Inter-state councils, emergency provisions, 73rd/74th amendments, ECI, CAG and Finance Commission.',
    chaptersCount: 3,
  },

  // Indian History Topics
  {
    id: 'hist_top1',
    subjectId: 'indian-history',
    title: 'Ancient India: Harappan to Post-Gupta Period',
    description: 'Indus Valley civilization, Vedic society, Buddhism, Jainism, Mauryan polity and Sangam age.',
    chaptersCount: 3,
  },
  {
    id: 'hist_top2',
    subjectId: 'indian-history',
    title: 'Medieval India: Delhi Sultanate to Mughal Administration',
    description: 'Sultanate institutions, Bhakti & Sufi traditions, Vijayanagara empire, Akbar to Aurangzeb.',
    chaptersCount: 3,
  },
  {
    id: 'hist_top3',
    subjectId: 'indian-history',
    title: 'British Conquest & Socio-Religious Reforms',
    description: 'Plassy to 1857, colonial economic impact, drain of wealth, 19th-century awakening movements.',
    chaptersCount: 3,
  },
  {
    id: 'hist_top4',
    subjectId: 'indian-history',
    title: 'Indian National Movement: Moderate to Gandhian Phases',
    description: 'Early congress, Swadeshi, Non-Cooperation, Civil Disobedience, 1942 Quit India and Independence.',
    chaptersCount: 3,
  },

  // Economy Topics
  {
    id: 'econ_top1',
    subjectId: 'economy',
    title: 'National Income, Inflation & Monetary Policy',
    description: 'GDP, GVA, monetary policy committee (MPC), inflation targeting, liquidity tools (Repo, CRR).',
    chaptersCount: 2,
  },
  {
    id: 'econ_top2',
    subjectId: 'economy',
    title: 'Banking System, NPAs & Financial Markets',
    description: 'Commercial banks, IBC code, capital markets, SEBI regulations, fintech and digital currency.',
    chaptersCount: 2,
  },
  {
    id: 'econ_top3',
    subjectId: 'economy',
    title: 'Fiscal Policy, Government Budgeting & Taxation',
    description: 'Revenue vs capital budget, fiscal deficit, FRBM act, GST council and direct tax reforms.',
    chaptersCount: 2,
  },

  // Environment Topics
  {
    id: 'env_top1',
    subjectId: 'environment',
    title: 'Ecology Principles, Biomes & Biodiversity',
    description: 'Trophic dynamics, ecological succession, biodiversity hotspots, IUCN categories in India.',
    chaptersCount: 2,
  },
  {
    id: 'env_top2',
    subjectId: 'environment',
    title: 'Environmental Legislation, Protected Areas & Climate Change',
    description: 'Wildlife Protection Act 1972, Environmental Protection Act 1986, UNFCCC, COP accords and Ramsar sites.',
    chaptersCount: 2,
  },

  // CSAT Reading Comprehension
  {
    id: 'csat_rc_top1',
    subjectId: 'csat-rc',
    title: 'Philosophical, Sociological & Economic Passages',
    description: 'Deriving logical inferences, rational corollaries and identifying central themes in complex texts.',
    chaptersCount: 3,
  },

  // CSAT Quantitative
  {
    id: 'csat_qa_top1',
    subjectId: 'csat-qa',
    title: 'Number Systems, Divisibility & Remainders',
    description: 'Core arithmetic foundations, prime factorisation, LCM-HCF, unit digit patterns.',
    chaptersCount: 3,
  },
];

// Pre-seeded Chapters for Topics
const INITIAL_CHAPTERS: TestChapter[] = [
  // Polity Top 1
  {
    id: 'pol_ch1',
    subjectId: 'polity',
    topicId: 'polity_top1',
    chapterNumber: 1,
    title: 'Constitutional Framework & Historical Underpinnings',
    prelimsQuestionsCount: 10,
    completionPercentage: 80,
  },
  {
    id: 'pol_ch2',
    subjectId: 'polity',
    topicId: 'polity_top1',
    chapterNumber: 2,
    title: 'Constituent Assembly & Framing of the Constitution',
    prelimsQuestionsCount: 10,
    completionPercentage: 90,
  },
  {
    id: 'pol_ch3',
    subjectId: 'polity',
    topicId: 'polity_top1',
    chapterNumber: 3,
    title: 'Preamble Philosophy & Key Constitutional Principles',
    prelimsQuestionsCount: 10,
    completionPercentage: 75,
  },

  // Polity Top 2
  {
    id: 'pol_ch4',
    subjectId: 'polity',
    topicId: 'polity_top2',
    chapterNumber: 4,
    title: 'Fundamental Rights (Articles 14 to 24): Equality & Freedoms',
    prelimsQuestionsCount: 10,
    completionPercentage: 95,
  },
  {
    id: 'pol_ch5',
    subjectId: 'polity',
    topicId: 'polity_top2',
    chapterNumber: 5,
    title: 'Religious Rights, Remedies (Article 32) & Basic Structure Doctrine',
    prelimsQuestionsCount: 10,
    completionPercentage: 85,
  },
  {
    id: 'pol_ch6',
    subjectId: 'polity',
    topicId: 'polity_top2',
    chapterNumber: 6,
    title: 'Directive Principles (DPSP) & Fundamental Duties (Article 51A)',
    prelimsQuestionsCount: 10,
    completionPercentage: 70,
  },

  // Polity Top 3
  {
    id: 'pol_ch7',
    subjectId: 'polity',
    topicId: 'polity_top3',
    chapterNumber: 7,
    title: 'Union Executive: President, Vice-President & Council of Ministers',
    prelimsQuestionsCount: 10,
    completionPercentage: 60,
  },
  {
    id: 'pol_ch8',
    subjectId: 'polity',
    topicId: 'polity_top3',
    chapterNumber: 8,
    title: 'Parliament of India: Organization, Powers & Legislative Procedures',
    prelimsQuestionsCount: 10,
    completionPercentage: 65,
  },

  // History Top 4
  {
    id: 'hist_ch1',
    subjectId: 'indian-history',
    topicId: 'hist_top4',
    chapterNumber: 1,
    title: 'Gandhian Mass Movements: Non-Cooperation & Civil Disobedience',
    prelimsQuestionsCount: 10,
    completionPercentage: 85,
  },
  {
    id: 'hist_ch2',
    subjectId: 'indian-history',
    topicId: 'hist_top4',
    chapterNumber: 2,
    title: 'Quit India Movement (1942), INA Trials & Cabinet Mission Plan',
    prelimsQuestionsCount: 10,
    completionPercentage: 90,
  },

  // Economy Top 1
  {
    id: 'econ_ch1',
    subjectId: 'economy',
    topicId: 'econ_top1',
    chapterNumber: 1,
    title: 'Macroeconomics, Monetary Policy & Reserve Bank of India (RBI)',
    prelimsQuestionsCount: 10,
    completionPercentage: 70,
  },

  // Environment Top 2
  {
    id: 'env_ch1',
    subjectId: 'environment',
    topicId: 'env_top2',
    chapterNumber: 1,
    title: 'Environmental Legislation, Wildlife Protection & National Parks',
    prelimsQuestionsCount: 10,
    completionPercentage: 60,
  },

  // CSAT Reading Comprehension
  {
    id: 'csat_rc_ch1',
    subjectId: 'csat-rc',
    topicId: 'csat_rc_top1',
    chapterNumber: 1,
    title: 'Critical Inferences & Rational Assumptions in Editorial Passages',
    prelimsQuestionsCount: 8,
    completionPercentage: 75,
  },

  // CSAT Quantitative
  {
    id: 'csat_qa_ch1',
    subjectId: 'csat-qa',
    topicId: 'csat_qa_top1',
    chapterNumber: 1,
    title: 'Number Systems, Divisibility Rules & Prime Factors',
    prelimsQuestionsCount: 8,
    completionPercentage: 70,
  },
];

// Pre-seeded Prelims Questions (UPSC Standard)
const INITIAL_PRELIMS_QUESTIONS: PrelimsQuestion[] = [
  // Chapter pol_ch5: Fundamental Rights & Basic Structure
  {
    id: 'pq_01',
    chapterId: 'pol_ch5',
    subjectId: 'polity',
    questionNumber: 1,
    questionText: 'Which one of the following statements is correct regarding the "Basic Structure Doctrine" of the Indian Constitution?',
    options: [
      { key: 'A', text: 'It is explicitly defined in Article 368 of the Constitution of India.' },
      { key: 'B', text: 'It was first propounded by the Supreme Court in the Golaknath case (1967).' },
      { key: 'C', text: 'It was established in Kesavananda Bharati case (1973) and limits the amending power of Parliament.' },
      { key: 'D', text: 'It permits Parliament to amend fundamental rights without judicial review under any circumstances.' },
    ],
    correctOption: 'C',
    explanation: 'The Basic Structure Doctrine was established by a 13-judge constitutional bench in Kesavananda Bharati v. State of Kerala (1973). The Supreme Court held that while Parliament has wide powers under Article 368 to amend any part of the Constitution, it cannot alter or damage its "basic structure" or essential features.',
    marks: 2,
    negativeMarks: 0.66,
  },
  {
    id: 'pq_02',
    chapterId: 'pol_ch5',
    subjectId: 'polity',
    questionNumber: 2,
    questionText: 'Under Article 21 of the Indian Constitution, the "Right to Privacy" was unanimously declared a Fundamental Right in which landmark judgment?',
    options: [
      { key: 'A', text: 'Maneka Gandhi v. Union of India (1978)' },
      { key: 'B', text: 'Justice K.S. Puttaswamy (Retd.) v. Union of India (2017)' },
      { key: 'C', text: 'A.K. Gopalan v. State of Madras (1950)' },
      { key: 'D', text: 'Shreya Singhal v. Union of India (2015)' },
    ],
    correctOption: 'B',
    explanation: 'In Justice K.S. Puttaswamy (Retd.) v. Union of India (2017), a nine-judge Constitution Bench unanimously affirmed that the Right to Privacy is a fundamental right protected under Article 21 and the freedoms guaranteed by Part III of the Constitution.',
    marks: 2,
    negativeMarks: 0.66,
  },
  {
    id: 'pq_03',
    chapterId: 'pol_ch5',
    subjectId: 'polity',
    questionNumber: 3,
    questionText: 'With reference to the Writs issued by the Courts in India, consider the following statements:\n1. Mandamus will not lie against a private individual or body.\n2. Quo-Warranto can be sought by any interested person, not necessarily by the aggrieved person.\nWhich of the statements given above is/are correct?',
    options: [
      { key: 'A', text: '1 only' },
      { key: 'B', text: '2 only' },
      { key: 'C', text: 'Both 1 and 2' },
      { key: 'D', text: 'Neither 1 nor 2' },
    ],
    correctOption: 'C',
    explanation: 'Both statements are correct. Mandamus is a judicial remedy in the form of an order from a court to any government, subordinate court, corporation, or public authority to do some specific act which that body is obliged under law to do. It cannot be issued against a purely private body. Quo-Warranto can be invoked by any member of the public acting bonafide to challenge the substantive illegal holding of a public office.',
    marks: 2,
    negativeMarks: 0.66,
  },
  {
    id: 'pq_04',
    chapterId: 'pol_ch5',
    subjectId: 'polity',
    questionNumber: 4,
    questionText: 'Which of the following constitutional provisions embodies the doctrine of "Due Process of Law" in Indian jurisprudence as interpreted after the Maneka Gandhi case?',
    options: [
      { key: 'A', text: 'Article 14' },
      { key: 'B', text: 'Article 19' },
      { key: 'C', text: 'Article 21' },
      { key: 'D', text: 'Article 32' },
    ],
    correctOption: 'C',
    explanation: 'In Maneka Gandhi v. Union of India (1978), the Supreme Court ruled that "procedure established by law" under Article 21 must be "just, fair, and reasonable", effectively introducing the American concept of Substantive Due Process into Indian constitutional jurisprudence.',
    marks: 2,
    negativeMarks: 0.66,
  },
  {
    id: 'pq_05',
    chapterId: 'pol_ch5',
    subjectId: 'polity',
    questionNumber: 5,
    questionText: 'Consider the following statements regarding the Right to Property in India:\n1. It was removed from the list of Fundamental Rights by the 44th Constitutional Amendment Act, 1978.\n2. It is currently a legal and constitutional right under Article 300A of the Constitution.\nWhich of the statements given above is/are correct?',
    options: [
      { key: 'A', text: '1 only' },
      { key: 'B', text: '2 only' },
      { key: 'C', text: 'Both 1 and 2' },
      { key: 'D', text: 'Neither 1 nor 2' },
    ],
    correctOption: 'C',
    explanation: 'Both statements are correct. The 44th Constitutional Amendment (1978) omitted Article 19(1)(f) and Article 31 from Part III and inserted Article 300A in Part XII, making the right to property a constitutional legal right but not a fundamental right.',
    marks: 2,
    negativeMarks: 0.66,
  },

  // Chapter pol_ch1: Constitutional Framework
  {
    id: 'pq_06',
    chapterId: 'pol_ch1',
    subjectId: 'polity',
    questionNumber: 1,
    questionText: 'The concept of "Separation of Powers" in the Indian constitutional system is guided by which Article among Directive Principles of State Policy?',
    options: [
      { key: 'A', text: 'Article 45' },
      { key: 'B', text: 'Article 50' },
      { key: 'C', text: 'Article 48A' },
      { key: 'D', text: 'Article 51' },
    ],
    correctOption: 'B',
    explanation: 'Article 50 of the Indian Constitution states that "The State shall take steps to separate the judiciary from the executive in the public services of the State".',
    marks: 2,
    negativeMarks: 0.66,
  },

  // CSAT Reading Comprehension
  {
    id: 'pq_07',
    chapterId: 'csat_rc_ch1',
    subjectId: 'csat-rc',
    questionNumber: 1,
    questionText: 'Read the passage: "A democratic polity cannot thrive purely on formal electoral procedures if the institutional mechanisms of checks and balances are systematically undermined. The vitality of constitutionalism lies in substantive deliberative accountability."\n\nWhich of the following is the most crucial inference from the passage?',
    options: [
      { key: 'A', text: 'Elections are unnecessary in a constitutional democracy.' },
      { key: 'B', text: 'Substantive accountability and institutional checks are vital for democratic survival beyond mere voting.' },
      { key: 'C', text: 'Executive authority must be supreme over all institutions to ensure efficiency.' },
      { key: 'D', text: 'Deliberative assemblies should replace regular franchise exercises.' },
    ],
    correctOption: 'B',
    explanation: 'The passage argues that procedural voting alone is insufficient ("cannot thrive purely on formal electoral procedures") and highlights institutional checks and deliberative accountability as the true core of constitutional democracy.',
    marks: 2.5,
    negativeMarks: 0.83,
  },
  {
    id: 'pq_08',
    chapterId: 'csat_rc_ch1',
    subjectId: 'csat-rc',
    questionNumber: 2,
    questionText: 'Read the passage: "Technological disruptions often outpace statutory regulatory architectures. When innovation precedes legislative consensus, algorithmic bias and surveillance risks threaten civil liberties without clear accountability mechanisms."\n\nWhich of the following assumptions is inherently made by the author?',
    options: [
      { key: 'A', text: 'Technology should be completely halted until legislation is enacted.' },
      { key: 'B', text: 'Regulatory lag creates vulnerability for individual freedoms against unmonitored algorithmic risks.' },
      { key: 'C', text: 'Judicial bodies are incapable of addressing digital infractions.' },
      { key: 'D', text: 'Private enterprise must self-regulate without governmental oversight.' },
    ],
    correctOption: 'B',
    explanation: 'The author directly connects the gap between rapid technological innovation and slow legislative regulation to rising risks for civil liberties and lack of accountability.',
    marks: 2.5,
    negativeMarks: 0.83,
  },
];

// 2. THE 7 MAINS CATEGORIES (Per Prompt Specification)
export const MAINS_CATEGORIES: MainsCategory[] = [
  {
    id: 'gs1',
    title: 'GS Paper 1',
    code: 'GS-1',
    description: 'Indian Heritage & Culture, History & Geography of the World and Society.',
    iconName: 'Landmark',
    questionsCount: 16,
  },
  {
    id: 'gs2',
    title: 'GS Paper 2',
    code: 'GS-2',
    description: 'Governance, Constitution, Polity, Social Justice and International Relations.',
    iconName: 'Scale',
    questionsCount: 22,
  },
  {
    id: 'gs3',
    title: 'GS Paper 3',
    code: 'GS-3',
    description: 'Technology, Economic Development, Bio-diversity, Environment, Security & Disaster Management.',
    iconName: 'TrendingUp',
    questionsCount: 20,
  },
  {
    id: 'gs4',
    title: 'GS Paper 4',
    code: 'GS-4',
    description: 'Ethics, Integrity and Aptitude, Emotional Intelligence and Administrative Case Studies.',
    iconName: 'HeartHandshake',
    questionsCount: 14,
  },
  {
    id: 'essay',
    title: 'Essay Paper',
    code: 'ESSAY',
    description: 'Philosophical, socioeconomic, scientific, and civilizational essay themes.',
    iconName: 'FileText',
    questionsCount: 12,
  },
  {
    id: 'languages',
    title: 'Languages',
    code: 'LANG',
    description: 'Qualifying language papers: English Compulsory & Indian Regional Languages.',
    iconName: 'Languages',
    questionsCount: 8,
  },
  {
    id: 'optional',
    title: 'Optional',
    code: 'OPT',
    description: 'Subject-wise specialized Optional Papers 1 & 2 (PSIR, Public Admin, Sociology, Geography, etc.).',
    iconName: 'GraduationCap',
    questionsCount: 24,
  },
];

// Mains Topics breakdown per paper
export const MAINS_TOPICS: MainsTopic[] = [
  // GS Paper 1
  {
    id: 'gs1_art',
    categoryId: 'gs1',
    title: 'Art & Culture',
    description: 'Indian art forms, literature and architecture from ancient to modern times.',
    questionsCount: 3,
  },
  {
    id: 'gs1_world',
    categoryId: 'gs1',
    title: 'World History',
    description: 'Events from 18th century such as industrial revolution, world wars, boundaries redrawal.',
    questionsCount: 2,
  },
  {
    id: 'gs1_history',
    categoryId: 'gs1',
    title: 'Indian History',
    subtopics: ['Ancient History', 'Medieval History', 'Modern History', 'India Since Independence'],
    questionsCount: 4,
  },
  {
    id: 'gs1_society',
    categoryId: 'gs1',
    title: 'Society & Social Issues',
    description: 'Effects of globalisation, role of women, population dynamics, poverty and communalism.',
    questionsCount: 3,
  },
  {
    id: 'gs1_phys_geo',
    categoryId: 'gs1',
    title: 'Physical Geography',
    description: 'Salient features of world physical geography, geophysical phenomena (earthquakes, cyclones).',
    questionsCount: 2,
  },
  {
    id: 'gs1_ind_geo',
    categoryId: 'gs1',
    title: 'Indian Geography',
    description: 'Distribution of key natural resources, locational factors of primary, secondary industries.',
    questionsCount: 2,
  },

  // GS Paper 2
  {
    id: 'gs2_polity',
    categoryId: 'gs2',
    title: 'Polity & Governance',
    description: 'Indian constitutional scheme, comparison with other countries, federal structures, separation of powers.',
    questionsCount: 10,
  },
  {
    id: 'gs2_ir',
    categoryId: 'gs2',
    title: 'International Relations',
    description: 'India and bilateral, regional groupings, effect of policies of developed nations on Indian interests.',
    questionsCount: 6,
  },
  {
    id: 'gs2_justice',
    categoryId: 'gs2',
    title: 'Social Justice',
    description: 'Welfare schemes, functioning of quasi-judicial bodies, issues relating to poverty and hunger.',
    questionsCount: 6,
  },

  // GS Paper 3
  {
    id: 'gs3_economy',
    categoryId: 'gs3',
    title: 'Economy',
    description: 'Inclusive growth, government budgeting, cropping patterns, food processing and subsidies.',
    questionsCount: 6,
  },
  {
    id: 'gs3_env',
    categoryId: 'gs3',
    title: 'Environment & Ecology',
    description: 'Conservation, environmental pollution, degradation, environmental impact assessment (EIA).',
    questionsCount: 4,
  },
  {
    id: 'gs3_disaster',
    categoryId: 'gs3',
    title: 'Disaster Management',
    description: 'Disaster preparedness, mitigation strategies, community-based disaster management.',
    questionsCount: 3,
  },
  {
    id: 'gs3_scitech',
    categoryId: 'gs3',
    title: 'Science & Technology',
    description: 'Indigenization of technology, awareness in fields of IT, Space, Computers, Robotics, Nanotechnology.',
    questionsCount: 4,
  },
  {
    id: 'gs3_security',
    categoryId: 'gs3',
    title: 'Defence & Security',
    description: 'Linkages between development and spread of extremism, role of external state/non-state actors.',
    questionsCount: 3,
  },

  // GS Paper 4
  {
    id: 'gs4_ethics',
    categoryId: 'gs4',
    title: 'Ethics & Integrity',
    description: 'Human interface, attitude, emotional intelligence, moral thinkers, probity in governance.',
    questionsCount: 8,
  },
  {
    id: 'gs4_cases',
    categoryId: 'gs4',
    title: 'Case Studies',
    description: 'Complex administrative dilemmas, conflict of interest, public vs private ethics scenarios.',
    questionsCount: 6,
  },

  // Essay Themes (10 Specific Themes)
  {
    id: 'essay_phil',
    categoryId: 'essay',
    title: 'Philosophy & Wisdom',
    description: 'Abstract philosophical reflections on human condition, truth, consciousness, and moral virtues.',
    questionsCount: 2,
  },
  {
    id: 'essay_edu',
    categoryId: 'essay',
    title: 'Education',
    description: 'Pedagogy, critical inquiry, digital divide, vocational learning and higher education governance.',
    questionsCount: 1,
  },
  {
    id: 'essay_scitech',
    categoryId: 'essay',
    title: 'Science & Technology',
    description: 'AI frontiers, human dignity in the digital era, ethics of biotechnology and green innovation.',
    questionsCount: 1,
  },
  {
    id: 'essay_women',
    categoryId: 'essay',
    title: 'Women Empowerment',
    description: 'Gender parity, financial independence, glass ceilings, Care economy and political representation.',
    questionsCount: 1,
  },
  {
    id: 'essay_society',
    categoryId: 'essay',
    title: 'Society',
    description: 'Social cohesion, diversity, secularism, caste dynamics and youth aspirations in contemporary India.',
    questionsCount: 1,
  },
  {
    id: 'essay_demo',
    categoryId: 'essay',
    title: 'Democracy & Governance',
    description: 'Electoral integrity, separation of powers, cooperative federalism and participatory citizen action.',
    questionsCount: 1,
  },
  {
    id: 'essay_econ',
    categoryId: 'essay',
    title: 'Economy & Development',
    description: 'Growth vs distribution, jobless growth, rural revitalisation, infrastructure and sustainable livelihood.',
    questionsCount: 1,
  },
  {
    id: 'essay_env',
    categoryId: 'essay',
    title: 'Environment',
    description: 'Anthropocene challenges, climate justice, carbon neutrality, circular economy and indigenous wisdom.',
    questionsCount: 1,
  },
  {
    id: 'essay_values',
    categoryId: 'essay',
    title: 'Ethics & Human Values',
    description: 'Constitutional morality, public probity, empathy in civil administration and ethical stewardship.',
    questionsCount: 1,
  },
  {
    id: 'essay_ir',
    categoryId: 'essay',
    title: 'International Relations',
    description: 'Multipolarity, strategic autonomy, Global South leadership, reform of multilateral bodies.',
    questionsCount: 2,
  },

  // Languages
  {
    id: 'lang_eng',
    categoryId: 'languages',
    title: 'Compulsory English',
    description: 'Comprehension passages, précis writing, vocabulary and short essay format.',
    questionsCount: 4,
  },
  {
    id: 'lang_ind',
    categoryId: 'languages',
    title: 'Indian Regional Languages',
    description: 'Eighth Schedule languages (Hindi, Telugu, Tamil, Kannada, Marathi, Bengali, etc.).',
    questionsCount: 4,
  },

  // Optional
  {
    id: 'opt_psir',
    categoryId: 'optional',
    title: 'Political Science & IR (PSIR)',
    description: 'Political theory, Indian government & politics, comparative politics and international relations.',
    questionsCount: 6,
  },
  {
    id: 'opt_pubad',
    categoryId: 'optional',
    title: 'Public Administration',
    description: 'Administrative thought, organization theory, development administration and financial governance.',
    questionsCount: 6,
  },
  {
    id: 'opt_socio',
    categoryId: 'optional',
    title: 'Sociology',
    description: 'Sociological thinkers, social stratification, family, religion and politics in Indian society.',
    questionsCount: 6,
  },
  {
    id: 'opt_geo',
    categoryId: 'optional',
    title: 'Geography Optional',
    description: 'Geomorphology, climatology, oceanography, economic geography and regional development of India.',
    questionsCount: 6,
  },
];

// Curated Mains Questions with Model Answers
const INITIAL_MAINS_QUESTIONS: MainsQuestion[] = [
  {
    id: 'mq_pol_01',
    categoryId: 'gs2',
    topicId: 'gs2_polity',
    questionNumber: 1,
    questionText: '"Constitutional morality is not a natural sentiment; it has to be cultivated in an electorate that is deeply stratified." Examine the significance of constitutional morality in contemporary Indian governance in the light of recent judicial pronouncements.',
    marks: 15,
    wordLimit: 250,
    suggestedTimeMinutes: 11,
    syllabusCategory: 'GS Paper II: Indian Constitution & Judicial Review',
    modelStructureHints: [
      'Introduction: Define Constitutional Morality with reference to Dr. B.R. Ambedkar and George Grote.',
      'Dimensions: Examine substantive equality, non-discrimination, institutional autonomy, and upholding secular ideals over majoritarian morality.',
      'Judicial Pronouncements: Cite Navtej Singh Johar (Section 377), Sabarimala Temple entry, Joseph Shine (Adultery), and Puttaswamy judgments.',
      'Challenges: Majoritarian populism, executive overreach, and erosion of parliamentary debate.',
      'Way Forward: Cultivating constitutional culture, civic education, judicial restraint, and institutional integrity.',
    ],
    modelAnswer: `1. INTRODUCTION:
Dr. B.R. Ambedkar famously remarked in the Constituent Assembly that "Constitutional morality is not a natural sentiment. It has to be cultivated." Quoting historian George Grote, Ambedkar highlighted that adherence to constitutional norms, democratic conventions, and pluralistic tolerance is essential for an infant democracy founded on a deeply stratified social order.

2. SUBSTANTIVE DIMENSIONS OF CONSTITUTIONAL MORALITY:
• Primacy of Constitutional Principles over Popular Morality: Upholding fundamental human dignity (Article 21) and non-discrimination (Article 15) even when contrary to conventional social orthodoxies.
• Institutional Checks and Balances: Respecting separation of powers, institutional autonomy (ECI, Judiciary, CAG), and transparent legislative scrutiny.
• Inclusive Pluralism: Protecting minority rights, dissent, and federal diversity.

3. RECENT JUDICIAL MILESTONES:
• Navtej Singh Johar v. UOI (2018): The Supreme Court struck down Section 377 IPC, affirming that constitutional morality requires defending minority sexual orientation against majoritarian prejudice.
• Sabarimala Case (Indian Young Lawyers Assn, 2018): Upheld gender justice and Article 25 against discriminatory custom, declaring constitutional values superior to religious orthodoxy.
• Joseph Shine v. UOI (2018): Decriminalized adultery, emphasizing personal autonomy and dignity.
• Government of NCT of Delhi v. UOI (2018): Emphasized collaborative federalism and constitutional trust between elected executives and titular governors.

4. CONTEMPORARY CHALLENGES:
• Bypassing parliamentary committee scrutiny for crucial legislative bills.
• Partisan posturing by constitutional functionaries including Governors and Speakers.
• Majoritarian pressure on judicial independence.

5. CONCLUSION:
Constitutional morality serves as the moral compass of the Republic. It ensures that the Constitution remains a transformative covenant capable of uplifting marginalized citizens, safeguarding civil liberties, and securing justice, liberty, equality, and fraternity for all.`,
  },
  {
    id: 'mq_pol_02',
    categoryId: 'gs2',
    topicId: 'gs2_polity',
    questionNumber: 2,
    questionText: 'Discuss the concept of "Cooperative Federalism" in India. How far have institutions like NITI Aayog and the GST Council succeeded in fostering genuine inter-governmental collaboration?',
    marks: 15,
    wordLimit: 250,
    suggestedTimeMinutes: 11,
    syllabusCategory: 'GS Paper II: Federalism & Institutional Dynamics',
    modelStructureHints: [
      'Define Cooperative Federalism and constitutional context (Article 1, 263, 279A).',
      'Examine the role of NITI Aayog (Team India Hub, State Rankings, Aspirational Districts).',
      'Assess GST Council as a constitutional joint decision-making body.',
      'Critique friction points: Cess vs devolution, revenue shortfalls, discretionary grants.',
      'Conclusion: Towards asymmetric and fiscal federal equilibrium.',
    ],
    modelAnswer: `1. INTRODUCTION:
Granville Austin characterized the Indian Constitution as a prime example of "Cooperative Federalism," designed to produce a strong national union without destroying the autonomy of the States. Unlike competitive or conflictual federalism, cooperative federalism prioritizes consultation, shared governance, and negotiated problem-solving.

2. ROLE OF NITI AAYOG:
• Team India Hub: Acts as an interface between Central Ministries and State Governments.
• Competitive-cum-Cooperative Framework: State indices (SDG India Index, Health Index, Export Preparedness Index) incentivize performance benchmarking while sharing best practices.
• Aspirational Districts Programme: Collaborative model involving Central Prabhari Officers and State District Magistrates to eliminate regional backwardness.
• Limitations: Unlike the erstwhile Planning Commission, NITI Aayog lacks fund allocation powers, reducing its leverage to redress horizontal regional fiscal disparities.

3. GST COUNCIL (ARTICLE 279A):
• Unique Pooled Sovereignty: The GST Council represents the first constitutional forum where the Union (1/3rd vote) and States (2/3rd vote) jointly determine tax rates with a 75% weighted consensus threshold.
• Historic Harmonization: Eliminated cascading indirect taxes, created a common national market, and achieved consensus across political spectrums on 99% of decisions.
• Emerging Strains: Delays in GST compensation cess compensation, unilateral central cesses/surcharges outside the divisible pool, and states' limited fiscal flexibility during economic shocks (Mohit Minerals judgment affirmed advisory nature of Council).

4. WAY FORWARD:
• Revitalize the Inter-State Council (Article 263) for broad political dialogue.
• Institutionalize consultations before passing legislation on Concurrent List subjects.
• Maintain equitable fiscal devolution as recommended by the Finance Commission.`,
  },
  {
    id: 'mq_hist_01',
    categoryId: 'gs1',
    topicId: 'gs1_history',
    questionNumber: 1,
    questionText: 'Highlight the ideological and tactical differences between the Moderate and Extremist phases of the Indian National Congress. How did the synthesis of both streams shape the mass mobilisation under Mahatma Gandhi?',
    marks: 15,
    wordLimit: 250,
    suggestedTimeMinutes: 11,
    syllabusCategory: 'GS Paper I: Modern Indian Freedom Movement',
    modelStructureHints: [
      'Intro: Time period (Moderates 1885-1905, Extremists 1905-1919).',
      'Ideological differences: Belief in British justice vs Swaraj as birthright.',
      'Tactical differences: Petitions & constitutional prayer vs Boycott, Swadeshi & passive resistance.',
      'Gandhian Synthesis: Blended Moderate constitutional discipline with Extremist mass mobilisation.',
      'Conclusion: Organic evolution leading to popular independence.',
    ],
    modelAnswer: `1. INTRODUCTION:
The early Indian National Movement unfolded through two distinct yet complementary ideological currents: the Moderate phase (1885–1905) led by Dadabhai Naoroji, Gopal Krishna Gokhale, and Pherozeshah Mehta; and the Extremist or Militant Nationalist phase (1905–1919) led by the Lal-Bal-Pal triumvirate and Aurobindo Ghosh.

2. IDEOLOGICAL COMPARISON:
• Faith in British Rule: Moderates viewed British rule as providential and believed in the British sense of fair play. Extremists recognized British imperialism as inherently exploitative and antithetical to Indian prosperity.
• Objective: Moderates sought administrative reforms, legislative council expansion, and Indianisation of civil services under the British umbrella. Extremists declared "Swaraj is my birthright" (Tilak), demanding complete self-rule.
• Social Base: Moderates represented the urban intellectual elite, lawyers, and journalists. Extremists drew inspiration from vernacular traditions, religious symbols (Ganesh Utsav), youth, students, and lower middle-class citizenry.

3. TACTICAL COMPARISON:
• Moderate Methods: The "3Ps" — Petitions, Prayers, and Protests through legislative councils, memorandums, and economic critique (Dadabhai's 'Drain of Wealth' theory).
• Extremist Methods: Active Swadeshi, boycott of British manufactured goods, national education, and passive resistance.

4. GANDHIAN SYNTHESIS:
Mahatma Gandhi seamlessly synthesized the strengths of both phases:
• Absorbed the Moderate commitment to institutional organization, constitutional ethics, secular legal argumentation, and non-violence (learning directly from Gokhale, his political mentor).
• Adopted the Extremist fervor for Swaraj, indigenous civilizational pride, mass mobilization, boycott of foreign cloth, and direct mass action.
• Transcended both by including peasants, industrial laborers, artisans, and women, transforming the freedom struggle into a true people's revolution.

5. CONCLUSION:
The Moderates laid the intellectual foundations of Indian nationalism, while the Extremists infused it with emotional dynamism. Together, they paved the path for the Gandhian mass movements that eventually dismantled the British Empire.`,
  },
  {
    id: 'mq_essay_01',
    categoryId: 'essay',
    topicId: 'essay_phil',
    questionNumber: 1,
    questionText: '"Wisdom finds its purest expression in empathy, not merely in intellect." In the context of contemporary public administration and societal challenges, discuss.',
    marks: 125,
    wordLimit: 1100,
    suggestedTimeMinutes: 90,
    syllabusCategory: 'Essay: Philosophical & Human Values Theme',
    modelStructureHints: [
      'Anecdote / Quote: Contrast raw cognitive intellect with compassionate wisdom.',
      'Historical & Civilizational Anchor: Ashoka after Kalinga, Mahatma Gandhi\'s talisman.',
      'Public Administration: Emotional intelligence in service delivery and conflict resolution.',
      'Science, AI & Modernity: Danger of cold algorithmic intellect without empathetic oversight.',
      'Conclusion: Harmonizing intellect and empathy for human dignity.',
    ],
    modelAnswer: `ESSAY OUTLINE & MODEL THESIS:

1. PROLOGUE: THE TALISMAN OF COMPASSION
Mahatma Gandhi offered a profound talisman to any decision-maker grappling with doubt: "Recall the face of the poorest and the weakest person you have seen, and ask yourself if the step you contemplate is going to be of any use to him." In this singular maxim lies the essential truth of human existence: intellect without empathy produces calculated detachment; intellect imbued with empathy becomes transcendent wisdom.

2. INTELLECT VERSUS WISDOM:
Intellect is the capacity to compute, calculate, categorize, and execute. Wisdom, however, is the discerning ability to apply intellect toward the preservation of human dignity, justice, and collective flourishing. A brilliant algorithm can maximize corporate profit by cutting essential medical supplies, yet genuine wisdom considers the human suffering of those denied healthcare.

3. CIVILIZATIONAL ANCHORS:
Throughout history, civilizational summits were marked not by technical conquest, but by ethical awakening. Emperor Ashoka's transition from Digvijaya (military victory) to Dhammavijaya (moral victory) after the Kalinga war was fundamentally an triumph of empathetic wisdom over destructive martial intellect.

4. EMPATHY IN 21ST-CENTURY PUBLIC ADMINISTRATION:
In civil services, intellectual brilliance enables an administrator to draft elaborate policy frameworks. However, without empathy, rules become rigid bureaucratic cages. When an elderly citizen lacking biometric fingerprint recognition is denied subsidized food grains due to technical non-compliance, technical intellect has failed. It requires empathetic wisdom to devise alternative manual verification protocols so no citizen goes hungry.

5. THE DIGITAL ERA: ALGORITHMS AND HUMANITY:
As Artificial Intelligence and autonomous decision systems permeate governance, the divide between raw computational intellect and empathetic wisdom becomes stark. Machines possess immense data processing speed, yet they lack moral conscience, sorrow, and compassion. Governance must ensure that human empathy remains the ultimate arbiter in judicial sentencing, social welfare allocation, and healthcare triage.

6. CONCLUSION:
Intellect builds bridges, crafts satellites, and writes constitutions. But only empathy decides where the bridge should lead, who the satellite should protect, and how the constitution will uplift the vulnerable. As India strides toward Viksit Bharat, its leaders and citizens must remember that true wisdom is measured not by how high our intellect soars, but by how deeply our empathy reaches.`,
  },
];

// Sample Handwritten Student Answer for Instant Demo Verification
export const SAMPLE_STUDENT_ANSWER_OCR = `Q. Constitutional morality is not a natural sentiment; it has to be cultivated in an electorate that is deeply stratified. Examine in light of recent judgments.

Answer:
Constitutional morality refers to the adherence to the core values, ethics, and principles enshrined in the Constitution rather than popular prejudices or social orthodoxy. As Dr. B.R. Ambedkar stated in the Constituent Assembly, quoting George Grote, constitutional morality is not a natural sentiment and must be cultivated in an electorate fragmented by caste, religion, and gender hierarchies.

Key Dimensions of Constitutional Morality:
1. Supremacy of Constitutional Values: Popular sentiment cannot override fundamental human dignity and non-discrimination guaranteed under Part III.
2. Institutional Integrity: Preserving the separation of powers and mutual respect among the Legislature, Executive, and Judiciary.
3. Pluralistic Coexistence: Protecting individual autonomy against majoritarian coercion.

Recent Judicial Pronouncements:
1. Navtej Singh Johar v. Union of India (2018): The Supreme Court struck down Section 377 IPC, affirming that constitutional morality, not majoritarian social morality, must govern fundamental rights of LGBTQ+ citizens.
2. Indian Young Lawyers Association (Sabarimala Case, 2018): The Court held that freedom of religion under Article 25 cannot violate women's equality (Article 14) and dignity (Article 21).
3. Joseph Shine v. Union of India (2018): Decriminalized adultery, emphasizing women's individual bodily autonomy.
4. Justice K.S. Puttaswamy Case (2017): Unanimously recognized Right to Privacy as a fundamental right under Article 21.

Challenges in Cultivating Constitutional Morality:
- Persistent caste-based discrimination and gender violence in rural heartlands.
- Growth of identity politics and polarising digital hate speech.
- Bypassing parliamentary deliberation on critical legislation through executive ordinances.

Conclusion:
Constitutional morality is the bedrock of India's vibrant democracy. As Justice Dipak Misra observed, it acts as a guiding compass to prevent democracy from degenerating into majoritarianism. Active civic education and steadfast judicial stewardship are vital to nurture this sentiment.`;

// 3. PERSISTENT TEST SERIES SERVICE CLASS
export class TestSeriesService {
  /**
   * Get Banner Image URL
   */
  static getBannerImage(): string {
    const raw = localStorage.getItem(STORAGE_KEY_BANNER);
    return raw && raw.trim() ? raw : DEFAULT_TEST_SERIES_BANNER;
  }

  static saveBannerImage(imageUrl: string): void {
    localStorage.setItem(STORAGE_KEY_BANNER, imageUrl);
  }

  static resetBannerImage(): void {
    localStorage.removeItem(STORAGE_KEY_BANNER);
  }

  /**
   * Subjects Management
   */
  static getSubjects(): TestSubject[] {
    const raw = localStorage.getItem(STORAGE_KEY_SUBJECTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_SUBJECTS, JSON.stringify(INITIAL_SUBJECTS));
      return INITIAL_SUBJECTS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_SUBJECTS;
    }
  }

  static saveSubjects(subjects: TestSubject[]): void {
    localStorage.setItem(STORAGE_KEY_SUBJECTS, JSON.stringify(subjects));
  }

  static getSubjectsByCategory(category: 'GS' | 'CSAT'): TestSubject[] {
    return this.getSubjects().filter((s) => s.category === category);
  }

  /**
   * Topics Management
   */
  static getAllTopics(): TestTopic[] {
    const raw = localStorage.getItem(STORAGE_KEY_TOPICS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_TOPICS, JSON.stringify(INITIAL_TOPICS));
      return INITIAL_TOPICS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_TOPICS;
    }
  }

  static getTopicsBySubject(subjectId: string): TestTopic[] {
    const all = this.getAllTopics();
    const matches = all.filter((t) => t.subjectId === subjectId);
    if (matches.length > 0) return matches;

    // Fallback: Generate dynamic topic for subjects with empty seeds
    const sub = this.getSubjects().find((s) => s.id === subjectId);
    return [
      {
        id: `${subjectId}_top1`,
        subjectId,
        title: `${sub?.title || 'Core Syllabus'} - Foundation & Basic Concepts`,
        description: `Comprehensive conceptual fundamentals and high-yield questions for ${sub?.title}.`,
        chaptersCount: 2,
      },
      {
        id: `${subjectId}_top2`,
        subjectId,
        title: `${sub?.title || 'Applied Syllabus'} - Advanced Analysis & Contemporary Linkages`,
        description: `Analytical frameworks and recent UPSC trends for ${sub?.title}.`,
        chaptersCount: 2,
      },
    ];
  }

  static saveTopics(topics: TestTopic[]): void {
    localStorage.setItem(STORAGE_KEY_TOPICS, JSON.stringify(topics));
  }

  /**
   * Chapters Management
   */
  static getAllChapters(): TestChapter[] {
    const raw = localStorage.getItem(STORAGE_KEY_CHAPTERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_CHAPTERS, JSON.stringify(INITIAL_CHAPTERS));
      return INITIAL_CHAPTERS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_CHAPTERS;
    }
  }

  static getChaptersByTopic(topicId: string, subjectId: string): TestChapter[] {
    const all = this.getAllChapters();
    const matches = all.filter((c) => c.topicId === topicId);
    if (matches.length > 0) return matches;

    // Generate fallback chapters for newly expanded topics
    return [
      {
        id: `${topicId}_ch1`,
        subjectId,
        topicId,
        chapterNumber: 1,
        title: 'Fundamental Principles, Constitutional Provisions & Key Terms',
        prelimsQuestionsCount: 10,
        completionPercentage: 0,
      },
      {
        id: `${topicId}_ch2`,
        subjectId,
        topicId,
        chapterNumber: 2,
        title: 'Contemporary Developments, Case Laws & High-Yield Questions',
        prelimsQuestionsCount: 10,
        completionPercentage: 0,
      },
    ];
  }

  static getChapters(subjectId: string): TestChapter[] {
    const all = this.getAllChapters();
    const filtered = all.filter((c) => c.subjectId === subjectId);
    if (filtered.length > 0) return filtered;
    return [
      {
        id: `${subjectId}_ch1`,
        subjectId,
        topicId: `${subjectId}_top1`,
        chapterNumber: 1,
        title: 'Fundamental Principles, Constitutional Provisions & Key Terms',
        prelimsQuestionsCount: 10,
        mainsQuestionsCount: 5,
        completionPercentage: 0,
      },
      {
        id: `${subjectId}_ch2`,
        subjectId,
        topicId: `${subjectId}_top1`,
        chapterNumber: 2,
        title: 'Contemporary Developments, Case Laws & High-Yield Questions',
        prelimsQuestionsCount: 10,
        mainsQuestionsCount: 5,
        completionPercentage: 0,
      },
    ];
  }

  static saveChapters(chapters: TestChapter[]): void {
    const all = this.getAllChapters();
    const map = new Map<string, TestChapter>();
    all.forEach((c) => map.set(c.id, c));
    chapters.forEach((c) => map.set(c.id, c));
    localStorage.setItem(STORAGE_KEY_CHAPTERS, JSON.stringify(Array.from(map.values())));
  }

  /**
   * Prelims Questions Management
   */
  static getAllPrelimsQuestions(): PrelimsQuestion[] {
    const raw = localStorage.getItem(STORAGE_KEY_PRELIMS_QUESTIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_PRELIMS_QUESTIONS, JSON.stringify(INITIAL_PRELIMS_QUESTIONS));
      return INITIAL_PRELIMS_QUESTIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_PRELIMS_QUESTIONS;
    }
  }

  static getPrelimsQuestions(chapterId: string): PrelimsQuestion[] {
    const all = this.getAllPrelimsQuestions();
    const filtered = all.filter((q) => q.chapterId === chapterId);
    if (filtered.length > 0) return filtered;

    // Return seeded questions adapted to chapter if no custom questions yet
    const baseQuestions = all.length > 0 ? all : INITIAL_PRELIMS_QUESTIONS;
    return baseQuestions.map((q, idx) => ({
      ...q,
      id: `${chapterId}_q_${idx + 1}`,
      chapterId,
      questionNumber: idx + 1,
    }));
  }

  static savePrelimsQuestions(chapterId: string, questions: PrelimsQuestion[]): void {
    const all = this.getAllPrelimsQuestions().filter((q) => q.chapterId !== chapterId);
    const updated = [...all, ...questions];
    localStorage.setItem(STORAGE_KEY_PRELIMS_QUESTIONS, JSON.stringify(updated));
  }

  /**
   * Prelims Attempt Results
   */
  static getPrelimsResults(): PrelimsAttemptResult[] {
    const raw = localStorage.getItem(STORAGE_KEY_PRELIMS_RESULTS);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  static savePrelimsResult(result: PrelimsAttemptResult): void {
    const current = this.getPrelimsResults();
    const updated = [result, ...current];
    localStorage.setItem(STORAGE_KEY_PRELIMS_RESULTS, JSON.stringify(updated));
  }

  /**
   * Mains Questions Management
   */
  static getAllMainsQuestions(): MainsQuestion[] {
    const raw = localStorage.getItem(STORAGE_KEY_MAINS_QUESTIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_MAINS_QUESTIONS, JSON.stringify(INITIAL_MAINS_QUESTIONS));
      return INITIAL_MAINS_QUESTIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_MAINS_QUESTIONS;
    }
  }

  static getMainsQuestionsByCategory(categoryId: string): MainsQuestion[] {
    return this.getAllMainsQuestions().filter((q) => q.categoryId === categoryId);
  }

  static getMainsQuestionById(questionId: string): MainsQuestion | undefined {
    return this.getAllMainsQuestions().find((q) => q.id === questionId);
  }

  static getMainsQuestions(chapterOrCategoryId: string): MainsQuestion[] {
    const all = this.getAllMainsQuestions();
    const matched = all.filter(
      (q) => q.categoryId === chapterOrCategoryId || q.chapterId === chapterOrCategoryId
    );
    if (matched.length > 0) return matched;
    return all.slice(0, 5);
  }

  static submitMainsAnswer(submission: MainsSubmission): void {
    this.saveMainsSubmission(submission);
  }

  static saveMainsQuestions(questions: MainsQuestion[]): void {
    localStorage.setItem(STORAGE_KEY_MAINS_QUESTIONS, JSON.stringify(questions));
  }

  /**
   * Mains Submissions & AI Evaluations Management
   */
  static getMainsSubmissions(): MainsSubmission[] {
    const raw = localStorage.getItem(STORAGE_KEY_MAINS_SUBS);
    if (!raw) {
      // Seed initial evaluated submission for testing
      const sampleEvaluation: AIEvaluationResult = {
        marksAwarded: 9.5,
        maxMarks: 15,
        percentage: 63.3,
        overallBand: 'Very Good',
        breakdown: [
          {
            criteria: 'Understanding of the Question & Directives',
            weightage: '15%',
            score: 1.5,
            maxScore: 2.25,
            feedback: 'Accurately captured Ambedkar’s premise on cultivation of constitutional morality versus popular sentiment.',
          },
          {
            criteria: 'Content Depth & Constitutional Articles',
            weightage: '20%',
            score: 2.1,
            maxScore: 3.0,
            feedback: 'Good citation of Articles 14, 21, and 25. Could mention Article 32 and Directive Principles.',
          },
          {
            criteria: 'Factual Accuracy & Case Law Precedents',
            weightage: '15%',
            score: 1.6,
            maxScore: 2.25,
            feedback: 'Excellent integration of Navtej Johar, Sabarimala, and Puttaswamy landmark judgments.',
          },
          {
            criteria: 'Analytical Ability & Multi-dimensional Approach',
            weightage: '15%',
            score: 1.4,
            maxScore: 2.25,
            feedback: 'Highlighted tension between majoritarian morality and constitutional morality well.',
          },
          {
            criteria: 'Structure, Presentation & Handwriting Legibility',
            weightage: '10%',
            score: 1.1,
            maxScore: 1.5,
            feedback: 'Neat headings, bullet points, and legible scan alignment.',
          },
          {
            criteria: 'Introduction and Conclusion Quality',
            weightage: '10%',
            score: 1.0,
            maxScore: 1.5,
            feedback: 'Crisp introduction with Dr. Ambedkar quotation; conclusion successfully links to democratic resilience.',
          },
          {
            criteria: 'Examples, Committees & Contemporary Linkages',
            weightage: '5%',
            score: 0.45,
            maxScore: 0.75,
            feedback: 'Cited recent judicial verdicts; could add Law Commission or ARC recommendations.',
          },
          {
            criteria: 'Relevance & Strict Adherence to Word Limit',
            weightage: '5%',
            score: 0.35,
            maxScore: 0.75,
            feedback: 'Stayed well within the 250 words boundary without redundant filler.',
          },
        ],
        strengths: [
          'Strong opening quoting Dr. B.R. Ambedkar and George Grote accurately.',
          'Precise landmark case laws cited with year (Navtej Johar, Sabarimala, Puttaswamy).',
          'Clear structured headings and crisp presentation suitable for UPSC Mains format.',
        ],
        weaknesses: [
          'Could have enriched the discussion with institutional aspects (e.g. role of Election Commission, Speaker).',
          'Way forward points are slightly brief; could recommend specific civic education mechanisms.',
        ],
        improvementSuggestions: [
          'Add a diagram or flow chart illustrating: Social Morality vs Constitutional Morality.',
          'Reference Supreme Court cases on federal trust such as Govt of NCT of Delhi v. Union of India.',
          'Ensure conclusion leaves a forward-looking quote from former CJIs or the Preamble.',
        ],
        suggestedStructure: [
          { section: '1. Introduction (30 words)', points: ['Ambedkar\'s quote in Constituent Assembly', 'Concept definition'] },
          { section: '2. Core Dimensions (80 words)', points: ['Substantive equality over orthodoxy', 'Institutional checks', 'Rule of law'] },
          { section: '3. Judicial Application (90 words)', points: ['Navtej Johar (Sec 377)', 'Sabarimala (Gender justice)', 'Puttaswamy (Privacy)'] },
          { section: '4. Contemporary Challenges (30 words)', points: ['Majoritarian pressures', 'Erosion of parliamentary debate'] },
          { section: '5. Conclusion (20 words)', points: ['Constitutional morality as democratic compass'] },
        ],
        modelAnswer: INITIAL_MAINS_QUESTIONS[0].modelAnswer,
        examinerRemarks: 'A very well-argued answer demonstrating solid conceptual grounding and appropriate case laws. Adding administrative dimensions will easily take this score above 11/15 in UPSC CSE Mains.',
      };

      const seedSubmissions: MainsSubmission[] = [
        {
          id: 'sub_demo_1',
          questionId: 'mq_pol_01',
          questionText: INITIAL_MAINS_QUESTIONS[0].questionText,
          categoryId: 'gs2',
          marks: 15,
          wordLimit: 250,
          studentName: 'Shivakumar Kandragula',
          studentEmail: 'shivakumar.kandragula@gmail.com',
          submittedAt: 'Today at 08:30 AM',
          pdfFileName: 'UPSC_GS2_Constitutional_Morality_AnswerSheet.pdf',
          pdfFileSize: '1.8 MB',
          pdfUrl: '#',
          extractedOcrText: SAMPLE_STUDENT_ANSWER_OCR,
          verifiedStudentText: SAMPLE_STUDENT_ANSWER_OCR,
          status: 'Evaluated',
          evaluation: sampleEvaluation,
        },
      ];
      localStorage.setItem(STORAGE_KEY_MAINS_SUBS, JSON.stringify(seedSubmissions));
      return seedSubmissions;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  static saveMainsSubmission(sub: MainsSubmission): void {
    const current = this.getMainsSubmissions().filter((s) => s.id !== sub.id);
    const updated = [sub, ...current];
    localStorage.setItem(STORAGE_KEY_MAINS_SUBS, JSON.stringify(updated));
  }

  /**
   * AI Evaluation Engine Simulation
   * Evaluates extracted OCR text against UPSC benchmarks
   */
  static evaluateMainsAnswer(
    question: MainsQuestion,
    studentText: string
  ): AIEvaluationResult {
    const textLower = studentText.toLowerCase();
    const wordCount = studentText.trim().split(/\s+/).length;

    // Intelligent keyword & thematic recognition
    const hasAmbedkar = textLower.includes('ambedkar');
    const hasPuttaswamy = textLower.includes('puttaswamy') || textLower.includes('privacy');
    const hasNavtej = textLower.includes('navtej') || textLower.includes('377');
    const hasSabarimala = textLower.includes('sabarimala') || textLower.includes('young lawyers');
    const hasArticles = textLower.includes('article') || textLower.includes('art.');
    const hasStructure = textLower.includes('conclusion') || textLower.includes('dimension') || textLower.includes('judgment');

    // Score calculation based on genuine content metrics
    let scoreMultiplier = 0.5; // Base 50%
    if (hasAmbedkar) scoreMultiplier += 0.05;
    if (hasPuttaswamy) scoreMultiplier += 0.05;
    if (hasNavtej) scoreMultiplier += 0.05;
    if (hasSabarimala) scoreMultiplier += 0.04;
    if (hasArticles) scoreMultiplier += 0.04;
    if (hasStructure) scoreMultiplier += 0.04;
    if (wordCount >= question.wordLimit * 0.7 && wordCount <= question.wordLimit * 1.25) {
      scoreMultiplier += 0.03;
    }

    scoreMultiplier = Math.min(0.85, Math.max(0.45, scoreMultiplier));
    const marksAwarded = parseFloat((question.marks * scoreMultiplier).toFixed(1));
    const percentage = parseFloat(((marksAwarded / question.marks) * 100).toFixed(1));

    const overallBand =
      percentage >= 70
        ? 'Outstanding'
        : percentage >= 60
        ? 'Very Good'
        : percentage >= 50
        ? 'Good'
        : percentage >= 40
        ? 'Average'
        : 'Needs Improvement';

    const breakdown: EvaluationRubricCriteria[] = [
      {
        criteria: 'Understanding of the Question & Directives',
        weightage: '15%',
        score: parseFloat((question.marks * 0.15 * (hasAmbedkar ? 0.85 : 0.65)).toFixed(2)),
        maxScore: parseFloat((question.marks * 0.15).toFixed(2)),
        feedback: hasAmbedkar
          ? 'Clear grasp of the core question directive and contextual origin.'
          : 'Understood question topic; can improve by explicitly defining the foundational quote.',
      },
      {
        criteria: 'Content Depth & Constitutional Articles',
        weightage: '20%',
        score: parseFloat((question.marks * 0.20 * (hasArticles ? 0.75 : 0.55)).toFixed(2)),
        maxScore: parseFloat((question.marks * 0.20).toFixed(2)),
        feedback: hasArticles
          ? 'Good constitutional referencing and conceptual elaboration.'
          : 'Needs more explicit citations of Constitutional Articles and statutory frameworks.',
      },
      {
        criteria: 'Factual Accuracy & Case Law Precedents',
        weightage: '15%',
        score: parseFloat((question.marks * 0.15 * (hasNavtej || hasPuttaswamy ? 0.8 : 0.5)).toFixed(2)),
        maxScore: parseFloat((question.marks * 0.15).toFixed(2)),
        feedback:
          hasNavtej || hasPuttaswamy
            ? 'Strong supporting citations from recent Supreme Court verdicts.'
            : 'Factual points are adequate; incorporating landmark cases will strengthen credibility.',
      },
      {
        criteria: 'Analytical Ability & Multi-dimensional Approach',
        weightage: '15%',
        score: parseFloat((question.marks * 0.15 * 0.7).toFixed(2)),
        maxScore: parseFloat((question.marks * 0.15).toFixed(2)),
        feedback: 'Demonstrated balanced synthesis between social traditions and modern constitutional rights.',
      },
      {
        criteria: 'Structure, Presentation & Handwriting Legibility',
        weightage: '10%',
        score: parseFloat((question.marks * 0.10 * (hasStructure ? 0.8 : 0.6)).toFixed(2)),
        maxScore: parseFloat((question.marks * 0.10).toFixed(2)),
        feedback: 'Well partitioned paragraphs with subheadings and numbered points.',
      },
      {
        criteria: 'Introduction and Conclusion Quality',
        weightage: '10%',
        score: parseFloat((question.marks * 0.10 * 0.75).toFixed(2)),
        maxScore: parseFloat((question.marks * 0.10).toFixed(2)),
        feedback: 'Engaging introduction and clear, constructive forward-looking conclusion.',
      },
      {
        criteria: 'Examples, Committees & Contemporary Linkages',
        weightage: '5%',
        score: parseFloat((question.marks * 0.05 * 0.65).toFixed(2)),
        maxScore: parseFloat((question.marks * 0.05).toFixed(2)),
        feedback: 'Contemporary context addressed; add committee recommendations (e.g. Sarkaria/Punchhi).',
      },
      {
        criteria: 'Relevance & Strict Adherence to Word Limit',
        weightage: '5%',
        score: parseFloat((question.marks * 0.05 * 0.8).toFixed(2)),
        maxScore: parseFloat((question.marks * 0.05).toFixed(2)),
        feedback: `Written word count (~${wordCount} words) is well aligned with the prescribed ${question.wordLimit} words limit.`,
      },
    ];

    const strengths = [
      hasAmbedkar
        ? 'Strong conceptual clarity invoking Constituent Assembly debates and Dr. Ambedkar.'
        : 'Good conceptual introduction outlining the core premise.',
      hasPuttaswamy || hasNavtej
        ? 'Appropriate application of landmark constitutional bench judgments.'
        : 'Solid analytical argumentation on fundamental rights.',
      'Clear, readable structured answer format meeting UPSC examination presentation norms.',
    ];

    const weaknesses = [
      'Could incorporate international comparative examples (e.g. US or South African constitutional courts).',
      'Elaboration on institutional checks (Governor, Speaker, Commissions) could be more robust.',
    ];

    const improvementSuggestions = [
      'Draw a simple 2-box schematic diagram: "Majoritarian Morality vs. Constitutional Morality".',
      'Mention constitutional scholar Granville Austin or Justice D.Y. Chandrachud quotes to boost score by 1-2 marks.',
      'Ensure the conclusion always emphasizes justice, equality, and fraternity as enshrined in the Preamble.',
    ];

    const suggestedStructure = [
      { section: '1. Introduction (30-40 words)', points: ['Contextual definition of directive', 'Key thinker / constitutional basis'] },
      { section: '2. Substantive Dimensions (80 words)', points: ['Constitutional supremacy', 'Non-discrimination (Art 14/15)', 'Individual dignity (Art 21)'] },
      { section: '3. Landmark Judicial Decisions (80 words)', points: ['Navtej Johar (Sec 377)', 'Sabarimala (Art 25 vs 14)', 'Puttaswamy (Privacy)'] },
      { section: '4. Challenges & Way Forward (40 words)', points: ['Civic education', 'Institutional autonomy', 'Preamble vision'] },
    ];

    return {
      marksAwarded,
      maxMarks: question.marks,
      percentage,
      overallBand,
      breakdown,
      strengths,
      weaknesses,
      improvementSuggestions,
      suggestedStructure,
      modelAnswer: question.modelAnswer || INITIAL_MAINS_QUESTIONS[0].modelAnswer,
      examinerRemarks:
        marksAwarded >= question.marks * 0.6
          ? 'Strong attempt demonstrating commendable clarity, relevant case laws, and disciplined structuring. Recommended for final revision.'
          : 'Good foundation with scope to elevate through explicit case citations and tighter time management.',
    };
  }

  /**
   * Reset all Test Series data to default seeds
   */
  static resetAllData(): void {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('notutorr_ts_')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));

    // Re-seed defaults
    localStorage.setItem(STORAGE_KEY_SUBJECTS, JSON.stringify(INITIAL_SUBJECTS));
    localStorage.setItem(STORAGE_KEY_TOPICS, JSON.stringify(INITIAL_TOPICS));
    localStorage.setItem(STORAGE_KEY_CHAPTERS, JSON.stringify(INITIAL_CHAPTERS));
    localStorage.setItem(STORAGE_KEY_PRELIMS_QUESTIONS, JSON.stringify(INITIAL_PRELIMS_QUESTIONS));
    localStorage.setItem(STORAGE_KEY_MAINS_QUESTIONS, JSON.stringify(INITIAL_MAINS_QUESTIONS));
  }
}
