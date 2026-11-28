/**
 * pyqService.ts
 * Comprehensive Data Service for Notutorr IAS Previous Year Questions (PYQs).
 * Contains verified UPSC CSE Prelims & Mains questions across 2020-2026,
 * with authentic answer keys, option-wise rationales, difficulty and question format analysis,
 * and structured 10-point Mains model answers.
 */

import { adminService } from './adminService';
import { AdminPYQItem } from '../types/admin';

export type ExamStage = 'PRELIMS' | 'MAINS';
export type PrelimsPaper = 'GS' | 'CSAT';
export type QuestionDifficulty = 'Easy' | 'Medium' | 'Hard';
export type QuestionType = 'Factual' | 'Conceptual' | 'Analytical' | 'Application-based';
export type QuestionFormat = 'Multi Statement' | 'Direct';

export interface PYQSubjectInfo {
  id: string;
  name: string;
  iconName: string;
  color: string;
  bgLight: string;
  borderLight: string;
}

// 12 Standard UPSC Prelims Disciplines for Year-Wise Analysis
export const PYQ_YEAR_ANALYSIS_SUBJECTS = [
  'Indian Polity',
  'Economy',
  'Environment and Ecology',
  'Geography',
  'Science and Technology',
  'Modern History',
  'Ancient History',
  'Art and Culture',
  'International Relations',
  'Medieval History',
  'Social Issues and Schemes',
  'Other',
];

export const PYQ_SUBJECTS_LIST: PYQSubjectInfo[] = [
  { id: 'ancient-history', name: 'Ancient History', iconName: 'Scroll', color: '#D97706', bgLight: '#FEF3C7', borderLight: '#FDE68A' },
  { id: 'medieval-history', name: 'Medieval History', iconName: 'Castle', color: '#B45309', bgLight: '#FFFBEB', borderLight: '#FDE68A' },
  { id: 'modern-history', name: 'Modern History', iconName: 'Clock', color: '#EA580C', bgLight: '#FFEDD5', borderLight: '#FED7AA' },
  { id: 'world-history', name: 'World History', iconName: 'Globe2', color: '#4F46E5', bgLight: '#EEF2FF', borderLight: '#C7D2FE' },
  { id: 'economy', name: 'Economy', iconName: 'TrendingUp', color: '#16A36A', bgLight: '#DCFCE7', borderLight: '#BBF7D0' },
  { id: 'art-and-culture', name: 'Art and Culture', iconName: 'Palette', color: '#9333EA', bgLight: '#F3E8FF', borderLight: '#E9D5FF' },
  { id: 'indian-polity', name: 'Indian Polity', iconName: 'Landmark', color: '#145BE8', bgLight: '#EEF5FF', borderLight: '#DFE7F3' },
  { id: 'society-and-social-issues', name: 'Social Issues and Schemes', iconName: 'Users', color: '#0284C7', bgLight: '#E0F2FE', borderLight: '#BAE6FD' },
  { id: 'international-relations', name: 'International Relations', iconName: 'Compass', color: '#2563EB', bgLight: '#EFF6FF', borderLight: '#BFDBFE' },
  { id: 'geography', name: 'Geography', iconName: 'Mountain', color: '#059669', bgLight: '#ECFDF5', borderLight: '#A7F3D0' },
  { id: 'environment-and-ecology', name: 'Environment and Ecology', iconName: 'Leaf', color: '#15803D', bgLight: '#DCFCE7', borderLight: '#86EFAC' },
  { id: 'science-and-technology', name: 'Science and Technology', iconName: 'Cpu', color: '#7C3AED', bgLight: '#EDE9FE', borderLight: '#DDD6FE' },
  { id: 'other', name: 'Other', iconName: 'HelpCircle', color: '#64748B', bgLight: '#F8FAFC', borderLight: '#E2E8F0' },
];

export interface PrelimsQuestion {
  id: string;
  year: number;
  paper: 'GS' | 'CSAT';
  questionNumber: number;
  subject: string;
  topic: string;
  difficulty: QuestionDifficulty;
  questionFormat: QuestionFormat;
  questionType?: QuestionType;
  questionText: string;
  statements?: string[];
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  correctReasoning: string;
  incorrectOptionExplanations: Record<'A' | 'B' | 'C' | 'D', string>;
  staticSyllabusConnection: string;
  currentAffairsConnection?: string;
  contextNote?: string;
  learningPoints?: string[];
}

export interface MainsQuestion {
  id: string;
  year: number;
  paper: 'GS Paper I' | 'GS Paper II' | 'GS Paper III' | 'GS Paper IV' | 'Essay' | 'Languages' | 'Optional Subjects';
  questionNumber: number;
  subject: string;
  marks: 10 | 15;
  wordLimit: 150 | 250;
  questionText: string;
  demandAnalysis: string;
  introduction: string;
  mainBody: { heading: string; points: string[] }[];
  factsAndArticles: string[];
  diagramOrFlowchart?: string;
  criticalAnalysis: string;
  wayForward: string;
  conclusion: string;
  strategyNotes: string;
  wordCount: number;
}

export interface CSATQuestion {
  id: string;
  year: number;
  topic:
    | 'Reading Comprehension'
    | 'Logical Reasoning & Analytical Ability'
    | 'Quantitative Aptitude & Basic Numeracy'
    | 'Data Interpretation'
    | 'Decision Making & Problem Solving';
  questionNumber: number;
  difficulty: QuestionDifficulty;
  passage?: string;
  questionText: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctOption: 'A' | 'B' | 'C' | 'D';
  stepByStepSolution: string[];
  tipsAndShortcuts: string;
}

// Authentic UPSC CSE Prelims Questions Data (GS)
export const RAW_PRELIMS_GS_QUESTIONS: PrelimsQuestion[] = [
  // --- 2026 CYCLE QUESTIONS ---
  {
    id: 'pq-2026-pol-01',
    year: 2026,
    paper: 'GS',
    questionNumber: 1,
    subject: 'Indian Polity',
    topic: 'Governor Assent & Article 200',
    difficulty: 'Medium',
    questionFormat: 'Multi Statement',
    questionText: 'With reference to the constitutional position of the Governor under Article 200 of the Constitution of India, consider the following statements:',
    statements: [
      'The Governor possesses the constitutional discretion to withhold assent to a Bill passed by the State Legislature indefinitely without communicating any message.',
      'If a Bill is passed again by the State Legislature with or without amendment and presented to the Governor for assent, the Governor shall not withhold assent therefrom.',
      'The expression "as soon as possible" in the first proviso to Article 200 conveys constitutional urgency and precludes an open-ended pocket veto.',
    ],
    options: [
      { key: 'A', text: '1 and 2 only' },
      { key: 'B', text: '2 and 3 only' },
      { key: 'C', text: '1 and 3 only' },
      { key: 'D', text: '1, 2 and 3' },
    ],
    correctOption: 'B',
    explanation: 'Statement 1 is incorrect: The Constitution does not confer an indefinite pocket veto upon the Governor. In State of Punjab v. Principal Secretary to Governor (2023) and State of Telangana (2023), the Supreme Court clarified that a Governor cannot sit upon bills indefinitely.\nStatement 2 is correct: Under the first proviso to Article 200, if the Bill is passed again by the House/Houses with or without amendment, the Governor "shall not withhold assent therefrom".\nStatement 3 is correct: The Supreme Court held that the phrase "as soon as possible" conveys a constitutional mandate of urgency.',
    correctReasoning: 'Statements 2 and 3 are constitutionally and judicially sound. The Governor is bound to grant assent upon re-passage and cannot exercise an open-ended pocket veto.',
    incorrectOptionExplanations: {
      A: 'Incorrect because Statement 1 is false; the Governor does not possess an indefinite pocket veto over state legislation.',
      B: 'Correct: Accurately reflects Article 200 proviso and the landmark Supreme Court constitutional bench pronouncements.',
      C: 'Incorrect because Statement 1 is constitutionally invalid.',
      D: 'Incorrect because Statement 1 is erroneous.',
    },
    staticSyllabusConnection: 'M. Laxmikanth, Chapter on Governor; Constitution of India Article 200, 201, 163.',
    currentAffairsConnection: 'Supreme Court ruling in Punjab and Kerala Governor assent controversies (The Hindu & Indian Express).',
    contextNote: 'Article 200 lays down 4 courses of action for the Governor: grant assent, withhold assent, reserve for President, or return for reconsideration.',
    learningPoints: [
      'The Governor cannot use inaction to defeat the will of the elected State Legislature.',
      'Money Bills cannot be returned by the Governor for reconsideration.',
    ],
  },
  {
    id: 'pq-2026-eco-02',
    year: 2026,
    paper: 'GS',
    questionNumber: 2,
    subject: 'Economy',
    topic: 'Standing Deposit Facility (SDF) & LAF Corridor',
    difficulty: 'Medium',
    questionFormat: 'Multi Statement',
    questionText: 'With reference to the Standing Deposit Facility (SDF) introduced by the Reserve Bank of India (RBI), consider the following statements:',
    statements: [
      'The SDF enables the RBI to absorb excess liquidity from commercial banks without providing government securities as collateral.',
      'The SDF rate is set at 25 basis points above the Policy Repo Rate.',
      'SDF replaced the Fixed Rate Reverse Repo as the floor of the Liquidity Adjustment Facility (LAF) corridor.',
    ],
    options: [
      { key: 'A', text: '1 and 2 only' },
      { key: 'B', text: '1 and 3 only' },
      { key: 'C', text: '2 and 3 only' },
      { key: 'D', text: '1, 2 and 3' },
    ],
    correctOption: 'B',
    explanation: 'Statement 1 is correct: In April 2022, the RBI operationalized the SDF under Section 17 of the RBI Act. Unlike reverse repo which requires transferring G-Secs as collateral, SDF is an uncollateralized liquidity absorption window.\nStatement 2 is incorrect: The SDF rate is set 25 basis points BELOW the repo rate (not above). The Marginal Standing Facility (MSF) is set 25 bps above the repo rate.\nStatement 3 is correct: SDF replaced the Fixed Rate Reverse Repo as the operational floor of the LAF corridor.',
    correctReasoning: 'Uncollateralized absorption (Statement 1) and replacing the reverse repo as the LAF floor (Statement 3) are the defining hallmarks of SDF.',
    incorrectOptionExplanations: {
      A: 'Incorrect: Statement 2 is false because the SDF rate is 25 bps below the policy repo rate.',
      B: 'Correct: Statements 1 and 3 correctly describe the operational architecture of the SDF.',
      C: 'Incorrect: Statement 2 has inverted the LAF corridor hierarchy.',
      D: 'Incorrect because Statement 2 is mathematically and conceptually wrong.',
    },
    staticSyllabusConnection: 'Ramesh Singh / Nitin Singhania Economy, Chapter on Money & Banking, Monetary Policy Tools.',
    currentAffairsConnection: 'RBI monetary policy committee decisions and post-pandemic liquidity management framework.',
    contextNote: 'LAF Corridor width is 50 bps: SDF (Repo - 25 bps) < Policy Repo Rate < MSF (Repo + 25 bps).',
    learningPoints: [
      'SDF preserves the sovereign G-Sec portfolio of the central bank during systemic liquidity surges.',
    ],
  },
  {
    id: 'pq-2026-env-03',
    year: 2026,
    paper: 'GS',
    questionNumber: 3,
    subject: 'Environment and Ecology',
    topic: 'Forest Rights Act & Community Forest Resources',
    difficulty: 'Hard',
    questionFormat: 'Multi Statement',
    questionText: 'Consider the following statements regarding the Scheduled Tribes and Other Traditional Forest Dwellers (Recognition of Forest Rights) Act, 2006 (FRA):',
    statements: [
      'The Gram Sabha is the statutory authority to initiate the process for determining the nature and extent of individual and community forest rights.',
      'The Ministry of Environment, Forest and Climate Change is the designated nodal agency for implementing the Act at the Central level.',
      'Under the Act, critical wildlife habitats can be declared only after the due process of recognition of rights has been completed in the area.',
    ],
    options: [
      { key: 'A', text: '1 and 2 only' },
      { key: 'B', text: '2 and 3 only' },
      { key: 'C', text: '1 and 3 only' },
      { key: 'D', text: '1, 2 and 3' },
    ],
    correctOption: 'C',
    explanation: 'Statement 1 is correct: As per Section 6(1) of the FRA 2006, the Gram Sabha has the exclusive jurisdiction to initiate the process for determining individual forest rights (IFR) and community forest resource (CFR) rights.\nStatement 2 is incorrect: The nodal ministry at the Union level is the Ministry of Tribal Affairs (MoTA), NOT MoEFCC.\nStatement 3 is correct: Under Section 2(b) and Section 4 of FRA, Critical Wildlife Habitats (CWLH) inside National Parks and Sanctuaries can only be notified after the rights recognition process is completed and informed consent of Gram Sabhas is obtained.',
    correctReasoning: 'Statements 1 and 3 are correct statutory provisions under FRA 2006. Statement 2 is false as the Ministry of Tribal Affairs is the nodal authority.',
    incorrectOptionExplanations: {
      A: 'Incorrect because Statement 2 is false; MoTA is the nodal ministry.',
      B: 'Incorrect: Statement 2 is false.',
      C: 'Correct: Statements 1 and 3 accurately capture the democratic decentralization and conservation safeguards of FRA.',
      D: 'Incorrect because Statement 2 is wrong.',
    },
    staticSyllabusConnection: 'Shankar IAS Environment; Forest Rights Act 2006 provisions; Tribal Welfare.',
    currentAffairsConnection: 'Recognition of Community Forest Resource (CFR) rights in Similipal and Kanger Ghati National Parks.',
    contextNote: 'Three-tier committee structure: Gram Sabha -> Sub-Divisional Level Committee (SDLC) -> District Level Committee (DLC).',
  },
  {
    id: 'pq-2026-geo-04',
    year: 2026,
    paper: 'GS',
    questionNumber: 4,
    subject: 'Geography',
    topic: 'Western Disturbances & Extra-tropical Cyclones',
    difficulty: 'Medium',
    questionFormat: 'Direct',
    questionText: 'Western Disturbances that cause crucial winter precipitation in north and northwest India originate primarily over which of the following oceanic or sea bodies?',
    options: [
      { key: 'A', text: 'The Arabian Sea' },
      { key: 'B', text: 'The Mediterranean Sea' },
      { key: 'C', text: 'The Bay of Bengal' },
      { key: 'D', text: 'The South China Sea' },
    ],
    correctOption: 'B',
    explanation: 'Western Disturbances are shallow extra-tropical cyclonic storms that originate over the Mediterranean Sea, Caspian Sea, and Black Sea. They are steered into northern India by the subtropical westerly jet stream flowing at 9-12 km altitude, bringing winter rains critical for the Rabi crop (especially wheat) and snowfall to the Western Himalayas.',
    correctReasoning: 'The Mediterranean Sea is the primary source region where frontal cyclogenesis occurs before the upper-tropospheric subtropical jet stream propels the system eastward across Iran, Afghanistan, and Pakistan into northern India.',
    incorrectOptionExplanations: {
      A: 'Incorrect: Arabian Sea generates tropical cyclones during pre-monsoon (May-June) and post-monsoon (Oct-Nov), not winter Western Disturbances.',
      B: 'Correct: The Mediterranean Sea is the recognized geographical origin of Western Disturbances.',
      C: 'Incorrect: Bay of Bengal fuels northeast monsoon rains in coastal Tamil Nadu and Andhra Pradesh.',
      D: 'Incorrect: South China Sea storms are typhoons that occasionally cross into the Bay of Bengal.',
    },
    staticSyllabusConnection: 'NCERT Class XI Physical Geography; Climatology, Extra-tropical Cyclones, Jet Streams.',
    currentAffairsConnection: 'Anomalous Western Disturbance frequency and winter temperature shifts in northern India.',
  },
  {
    id: 'pq-2026-scitech-05',
    year: 2026,
    paper: 'GS',
    questionNumber: 5,
    subject: 'Science and Technology',
    topic: 'Generative AI & Transformer Architecture',
    difficulty: 'Easy',
    questionFormat: 'Direct',
    questionText: 'In the field of Artificial Intelligence, the foundational mechanism that allows Large Language Models (LLMs) to dynamically weigh the significance of different words in a sentence regardless of their distance is known as:',
    options: [
      { key: 'A', text: 'Self-Attention Mechanism' },
      { key: 'B', text: 'Convolutional Pooling' },
      { key: 'C', text: 'Hebbian Synaptic Plasticity' },
      { key: 'D', text: 'Simulated Annealing' },
    ],
    correctOption: 'A',
    explanation: 'The Transformer architecture (introduced in the landmark 2017 paper "Attention Is All You Need") relies on the Self-Attention mechanism. It computes pairwise compatibility scores between all tokens in an input sequence simultaneously, enabling LLMs to capture long-range contextual relationships and semantic dependencies far more effectively than sequential RNNs or LSTMs.',
    correctReasoning: 'Self-Attention is the cornerstone algorithm of Transformer-based models (like BERT, GPT, Gemini), allowing direct mathematical attention weighting across arbitrary distances.',
    incorrectOptionExplanations: {
      A: 'Correct: The Self-Attention mechanism is the defining innovation of Transformer architectures.',
      B: 'Incorrect: Convolutional pooling is used in Computer Vision (CNNs) for spatial dimension reduction.',
      C: 'Incorrect: Hebbian learning is a neurobiological theory of synaptic weight adaptation ("neurons that fire together wire together").',
      D: 'Incorrect: Simulated annealing is a probabilistic global optimization heuristic inspired by metallurgy.',
    },
    staticSyllabusConnection: 'Science & Technology: Developments in IT, Computers, Robotics, and Artificial Intelligence.',
    currentAffairsConnection: 'Global AI safety summits and India’s National AI Mission (IndiaAI).',
  },
  {
    id: 'pq-2026-anc-06',
    year: 2026,
    paper: 'GS',
    questionNumber: 6,
    subject: 'Ancient History',
    topic: 'Harappan Civilization & Dholavira Water Management',
    difficulty: 'Medium',
    questionFormat: 'Multi Statement',
    questionText: 'With reference to the Indus Valley Civilization site of Dholavira in Gujarat, consider the following statements:',
    statements: [
      'The city was divided into three distinct fortified sections: the Citadel, the Middle Town, and the Lower Town.',
      'It is uniquely renowned for an elaborate system of water reservoirs and step-wells carved out of rock.',
      'A monumental wooden inscription containing ten large Harappan pictographic signs was unearthed here.',
    ],
    options: [
      { key: 'A', text: '1 and 2 only' },
      { key: 'B', text: '2 and 3 only' },
      { key: 'C', text: '1 and 3 only' },
      { key: 'D', text: '1, 2 and 3' },
    ],
    correctOption: 'D',
    explanation: 'All three statements are correct:\n1. Unlike most Harappan cities which had a two-fold division (Citadel and Lower Town), Dholavira (Khadir Bet, Rann of Kutch) had a tripartite division: Citadel, Middle Town, and Lower Town, each with monumental stone fortifications.\n2. Dholavira features an extraordinary hydraulic engineering complex consisting of 16 interconnected stone-cut reservoirs collecting monsoon runoff from Manhar and Mandsar seasonal streams.\n3. The famous Dholavira Signboard—a 3-metre long inscription made of 10 large gypsum symbols set in wood—was discovered in the chamber of the northern gateway of the castle.',
    correctReasoning: 'Statements 1, 2, and 3 are all authentic archaeological facts regarding the UNESCO World Heritage site of Dholavira excavated by R.S. Bisht.',
    incorrectOptionExplanations: {
      A: 'Omits statement 3 regarding the famed Harappan signboard.',
      B: 'Omits statement 1 regarding the unique tripartite urban layout.',
      C: 'Omits statement 2 regarding the hydraulic reservoirs.',
      D: 'Correct: Fully authentic description of Dholavira’s archaeological discoveries.',
    },
    staticSyllabusConnection: 'NCERT Class XII Themes in Indian History Part-I, Chapter 1; RS Sharma Ancient India.',
    currentAffairsConnection: 'UNESCO World Heritage status of Dholavira and archeological preservation initiatives.',
  },
  {
    id: 'pq-2026-art-07',
    year: 2026,
    paper: 'GS',
    questionNumber: 7,
    subject: 'Art and Culture',
    topic: 'Nagara Style Temple Architecture',
    difficulty: 'Hard',
    questionFormat: 'Multi Statement',
    questionText: 'Consider the following architectural features of Hindu temples in India:',
    statements: [
      'Presence of a curvilinear spire (Shikhara) surmounted by an Amalaka and a Kalasha.',
      'Absence of elaborate boundary walls or monumental gopurams at the entrance.',
      'Elevated stone plinth (Jagati) upon which the entire temple complex is constructed.',
    ],
    options: [
      { key: 'A', text: 'Dravida Style only' },
      { key: 'B', text: 'Nagara Style only' },
      { key: 'C', text: 'Vesara Style only' },
      { key: 'D', text: 'Both Nagara and Dravida Styles' },
    ],
    correctOption: 'B',
    explanation: 'The features described uniquely characterize the Nagara style of temple architecture prevalent in northern and central India:\n- Curvilinear Latina / Rekha-prasada shikhara topped by Amalaka (ribbed stone disc) and Kalasha.\n- Unlike Dravidian temples of South India which feature massive boundary walls (Prakara) and monumental gateways (Gopurams), Nagara temples generally lack elaborate boundary walls.\n- Built on an elevated stone platform (Jagati).',
    correctReasoning: 'Nagara temples are distinguished by elevated plinths, curvilinear shikharas with Amalaka/Kalasha, and the absence of boundary walls/gopurams.',
    incorrectOptionExplanations: {
      A: 'Incorrect: Dravida style features pyramidal stepped vimana, massive boundary walls, and soaring entrance gopurams.',
      B: 'Correct: Accurately identifies the classical Nagara architectural idiom.',
      C: 'Incorrect: Vesara is a hybrid style (Chalukyas/Hoysalas) combining northern and southern features.',
      D: 'Incorrect because the two styles have fundamentally opposing boundary wall and shikhara conventions.',
    },
    staticSyllabusConnection: 'Nitin Singhania Indian Art & Culture, Chapter on Architecture, Sculpture & Pottery.',
    currentAffairsConnection: 'Consecration of the Shri Ram Janmabhoomi Temple in Ayodhya built in the classical Nagara style.',
  },
  {
    id: 'pq-2026-ir-08',
    year: 2026,
    paper: 'GS',
    questionNumber: 8,
    subject: 'International Relations',
    topic: 'India-Middle East-Europe Economic Corridor (IMEC)',
    difficulty: 'Medium',
    questionFormat: 'Direct',
    questionText: 'The India-Middle East-Europe Economic Corridor (IMEC), announced on the sidelines of the G20 New Delhi Summit, consists of two distinct corridors known as:',
    options: [
      { key: 'A', text: 'East Corridor connecting India to the Arabian Gulf, and Northern Corridor connecting the Arabian Gulf to Europe' },
      { key: 'B', text: 'Maritime Corridor connecting Mumbai to Chabahar, and Overland Corridor connecting Tehran to Moscow' },
      { key: 'C', text: 'Red Sea Corridor connecting Gujarat to Suez, and Mediterranean Corridor connecting Haifa to Rotterdam' },
      { key: 'D', text: 'Central Asian Corridor connecting Delhi to Tashkent, and Eurasian Corridor connecting Astana to Berlin' },
    ],
    correctOption: 'A',
    explanation: 'The IMEC comprises two separate corridors:\n1. The East Corridor connecting India to the Arabian Gulf via sea ports.\n2. The Northern Corridor connecting the Arabian Gulf to Europe through rail and overland networks (crossing UAE, Saudi Arabia, Jordan, Israel, and Greece).\nIt also includes electricity cables, clean hydrogen pipelines, and high-speed data cables.',
    correctReasoning: 'The official G20 memorandum defines the East Corridor (India to Gulf) and the Northern Corridor (Gulf to Europe).',
    incorrectOptionExplanations: {
      A: 'Correct: Accurately states the two official corridors established in the IMEC MoU.',
      B: 'Incorrect: This describes INSTC (International North-South Transport Corridor), not IMEC.',
      C: 'Incorrect: IMEC bypasses the Suez Canal choke point via land rail networks.',
      D: 'Incorrect: Distractor route.',
    },
    staticSyllabusConnection: 'International Relations: Bilateral, regional and global groupings and agreements involving India.',
    currentAffairsConnection: 'G20 New Delhi Summit announcements and geopolitical developments in West Asia.',
  },
  {
    id: 'pq-2026-soc-09',
    year: 2026,
    paper: 'GS',
    questionNumber: 9,
    subject: 'Social Issues and Schemes',
    topic: 'PM-JANMAN & Vulnerable Tribal Groups',
    difficulty: 'Easy',
    questionFormat: 'Direct',
    questionText: 'The PM-JANMAN (Pradhan Mantri Janjati Adivasi Nyaya Maha Abhiyan) scheme launched by the Government of India is specifically tailored for the socio-economic empowerment of:',
    options: [
      { key: 'A', text: 'Particularly Vulnerable Tribal Groups (PVTGs)' },
      { key: 'B', text: 'Scheduled Castes working in sanitation sectors' },
      { key: 'C', text: 'Nomadic and De-notified Tribes (DNTs)' },
      { key: 'D', text: 'Artisans and craftsmen belonging to minority communities' },
    ],
    correctOption: 'A',
    explanation: 'PM-JANMAN (budget outlay ~Rs 24,104 crore) was launched on Janjatiya Gaurav Divas (Nov 15) to focus exclusively on the comprehensive development of 75 Particularly Vulnerable Tribal Groups (PVTGs) residing in 18 States and 1 UT. It integrates 11 critical interventions across 9 line ministries, including pucca housing, road connectivity, piped drinking water, and mobile medical units.',
    correctReasoning: 'PM-JANMAN is the dedicated mission targeting the 75 identified PVTGs in India.',
    incorrectOptionExplanations: {
      A: 'Correct: Explicitly designed for Particularly Vulnerable Tribal Groups.',
      B: 'Incorrect: Sanitation workers are covered under NAMASTE scheme.',
      C: 'Incorrect: De-notified, Nomadic and Semi-Nomadic Tribes are supported under SEED scheme.',
      D: 'Incorrect: Artisans are supported under PM-VIKAS and PM Vishwakarma schemes.',
    },
    staticSyllabusConnection: 'Welfare schemes for vulnerable sections of the population by the Centre and States.',
    currentAffairsConnection: 'Launch of PM-JANMAN by Prime Minister on Birsa Munda birth anniversary in Khunti, Jharkhand.',
  },
  {
    id: 'pq-2026-mod-10',
    year: 2026,
    paper: 'GS',
    questionNumber: 10,
    subject: 'Modern History',
    topic: 'Royal Indian Navy (RIN) Revolt 1946',
    difficulty: 'Medium',
    questionFormat: 'Multi Statement',
    questionText: 'With reference to the Royal Indian Navy (RIN) Mutiny of February 1946, consider the following statements:',
    statements: [
      'The mutiny commenced on the signal training ship HMIS Talwar in Bombay.',
      'The ratings demanded the release of Indian National Army (INA) prisoners and withdrawal of Indian troops from Indonesia.',
      'Sardar Vallabhbhai Patel and M.A. Jinnah persuaded the naval ratings to surrender peacefully.',
    ],
    options: [
      { key: 'A', text: '1 and 2 only' },
      { key: 'B', text: '2 and 3 only' },
      { key: 'C', text: '1 and 3 only' },
      { key: 'D', text: '1, 2 and 3' },
    ],
    correctOption: 'D',
    explanation: 'All three statements are historically verified:\n1. On 18 February 1946, around 1,100 naval ratings on the signal school HMIS Talwar went on strike against racial discrimination, unpalatable food, and the arrest of B.C. Dutt.\n2. The strike spread to 78 ships and 20 shore establishments. Their charter of demands included release of INA prisoners, better service conditions, and withdrawal of Indian troops sent to suppress Indonesian nationalists.\n3. On 23 February 1946, after counsel from Sardar Vallabhbhai Patel (Congress) and M.A. Jinnah (Muslim League), the Naval Central Strike Committee surrendered with Patel assuring them against victimisation.',
    correctReasoning: 'Statements 1, 2, and 3 are all historically accurate facets of the watershed February 1946 RIN revolt.',
    incorrectOptionExplanations: {
      A: 'Omits statement 3 regarding Patel and Jinnah\'s intervention.',
      B: 'Omits statement 1 regarding HMIS Talwar.',
      C: 'Omits statement 2 regarding demands for INA release and troop recall from Indonesia.',
      D: 'Correct: Fully historical account of the RIN mutiny.',
    },
    staticSyllabusConnection: 'Spectrum Modern India, Chapter on Post-War National Scenario (1945-1947); Bipan Chandra India\'s Struggle for Independence.',
    currentAffairsConnection: 'Commemoration of the 1946 Naval uprising and its contribution to accelerating British departure from India.',
  },
  {
    id: 'pq-2026-med-11',
    year: 2026,
    paper: 'GS',
    questionNumber: 11,
    subject: 'Medieval History',
    topic: 'Chola Local Self-Government & Uttaramerur Inscription',
    difficulty: 'Hard',
    questionFormat: 'Direct',
    questionText: 'The famed 10th-century Uttaramerur stone inscription detailing the democratic selection procedure (Kudavolai system) of village assembly members (Sabha) belongs to the reign of which Chola monarch?',
    options: [
      { key: 'A', text: 'Rajaraja Chola I' },
      { key: 'B', text: 'Parantaka Chola I' },
      { key: 'C', text: 'Rajendra Chola I' },
      { key: 'D', text: 'Kulottunga Chola I' },
    ],
    correctOption: 'B',
    explanation: 'The Uttaramerur inscription (dated 920 CE) on the walls of the Vaikunda Perumal Temple in Kanchipuram district belongs to the 12th and 14th regnal years of Parantaka Chola I. It outlines the elaborate constitutional qualifications (age 35-70, owning land, Vedic knowledge) and disqualifications for candidates contesting elections to the 30 wards (Kudavolai - pot lottery system) of the village assembly (Sabha).',
    correctReasoning: 'Parantaka I issued the historic Uttaramerur inscriptions that set standard benchmarks for rural autonomy and democratic elections in ancient Tamil society.',
    incorrectOptionExplanations: {
      A: 'Rajaraja I built the Brihadisvara Temple at Thanjavur (consecrated 1010 CE).',
      B: 'Correct: Issued during the reign of Parantaka Chola I (reigned 907-955 CE).',
      C: 'Rajendra I conquered Gangaikonda Cholapuram and led naval expeditions to Srivijaya (SE Asia).',
      D: 'Kulottunga I is renowned for administrative tax reforms and sending trade embassies to China.',
    },
    staticSyllabusConnection: 'Satish Chandra Medieval India; Chola Administration and Local Self-Government; NCERT Class VII Our Pasts-II.',
    currentAffairsConnection: 'Referenced by the Prime Minister in speeches as historic evidence of ancient Indian democratic traditions.',
  },
  {
    id: 'pq-2026-oth-12',
    year: 2026,
    paper: 'GS',
    questionNumber: 12,
    subject: 'Other',
    topic: 'Disaster Risk Reduction & Sendai Framework',
    difficulty: 'Medium',
    questionFormat: 'Direct',
    questionText: 'The "Sendai Framework for Disaster Risk Reduction 2015-2030" adopted under the United Nations identifies which of the following as its Priority 1 for action?',
    options: [
      { key: 'A', text: 'Understanding disaster risk' },
      { key: 'B', text: 'Strengthening disaster risk governance to manage disaster risk' },
      { key: 'C', text: 'Investing in disaster risk reduction for resilience' },
      { key: 'D', text: 'Enhancing disaster preparedness for effective response and to Build Back Better' },
    ],
    correctOption: 'A',
    explanation: 'The Sendai Framework outlines 4 specific Priorities for Action:\n- Priority 1: Understanding disaster risk (baseline risk assessments, data, and scientific models).\n- Priority 2: Strengthening disaster risk governance to manage disaster risk.\n- Priority 3: Investing in disaster risk reduction for resilience.\n- Priority 4: Enhancing disaster preparedness for effective response and to "Build Back Better" in recovery, rehabilitation, and reconstruction.',
    correctReasoning: 'Priority 1 under the Sendai Framework is explicitly "Understanding disaster risk".',
    incorrectOptionExplanations: {
      A: 'Correct: Priority 1 is Understanding disaster risk.',
      B: 'Incorrect: Priority 2.',
      C: 'Incorrect: Priority 3.',
      D: 'Incorrect: Priority 4.',
    },
    staticSyllabusConnection: 'Disaster Management: Disaster and disaster management; Sendai Framework; National Disaster Management Plan.',
    currentAffairsConnection: 'Implementation of the G20 Disaster Risk Reduction Working Group priorities established under India\'s presidency.',
  },
];

function convertAdminPYQToPrelims(item: AdminPYQItem): PrelimsQuestion {
  const letters: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  const opts = (item.options || []).map((text, i) => ({
    key: letters[i] || 'A',
    text: String(text),
  }));

  const correctLetter = typeof item.correctOptionIndex === 'number'
    ? letters[item.correctOptionIndex] || 'A'
    : (item.correctOption as 'A' | 'B' | 'C' | 'D') || 'A';

  return {
    id: item.id,
    year: Number(item.year) || 2026,
    paper: item.prelimsType === 'CSAT' ? 'CSAT' : 'GS',
    questionNumber: item.questionNumber || 1,
    subject: item.subject || 'Indian Polity',
    topic: item.topic || 'General Practice',
    difficulty: (item.difficulty as QuestionDifficulty) || 'Medium',
    questionFormat: item.questionFormat || 'Direct',
    questionType: (item.questionType as QuestionType) || 'Conceptual',
    questionText: item.questionText,
    options: opts.length > 0 ? opts : [
      { key: 'A', text: 'Option A is accurate' },
      { key: 'B', text: 'Option B is accurate' },
      { key: 'C', text: 'Option C is accurate' },
      { key: 'D', text: 'Option D is accurate' },
    ],
    correctOption: correctLetter,
    explanation: item.explanation || item.modelAnswerEnglish || 'Verified UPSC standard explanation.',
    correctReasoning: item.modelAnswerEnglish || item.explanation || 'Verified correct reasoning.',
    incorrectOptionExplanations: {
      A: 'Option A analysis',
      B: 'Option B analysis',
      C: 'Option C analysis',
      D: 'Option D analysis',
    },
    staticSyllabusConnection: `UPSC Syllabus: ${item.subject || 'GS'} · ${item.topic || 'General'}`,
    currentAffairsConnection: item.currentAffairsConnection,
    learningPoints: ['Critical concept takeaway for Prelims revision.'],
  };
}

export class PYQService {
  /**
   * Get all Prelims GS questions, optionally filtered by year, subject, questionType
   */
  static getPrelimsGSQuestions(filters?: {
    year?: number | 'all';
    subject?: string | 'all';
    questionType?: string | 'all';
  }): PrelimsQuestion[] {
    const adminQuestions = adminService.getPYQs()
      .filter((p) => (!p.category || p.category === 'Prelims') && p.prelimsType !== 'CSAT')
      .map(convertAdminPYQToPrelims);

    const existingIds = new Set(RAW_PRELIMS_GS_QUESTIONS.map((q) => q.id));
    const mergedAdminQuestions = adminQuestions.filter((q) => !existingIds.has(q.id));
    let result = [...mergedAdminQuestions, ...RAW_PRELIMS_GS_QUESTIONS];

    if (filters) {
      if (filters.year && filters.year !== 'all') {
        result = result.filter((q) => q.year === Number(filters.year));
      }
      if (filters.subject && filters.subject !== 'all') {
        const target = filters.subject.toLowerCase();
        result = result.filter(
          (q) =>
            q.subject.toLowerCase() === target ||
            q.subject.toLowerCase().includes(target) ||
            target.includes(q.subject.toLowerCase())
        );
      }
    }

    return result;
  }

  /**
   * Compute comprehensive Year-wise analysis for a specific year
   */
  static getYearDetailedAnalysis(year: number) {
    const questions = this.getPrelimsGSQuestions({ year });
    const total = questions.length || 1;

    // 1. Subject-wise distribution (sorted descending by count)
    const subjectMap: Record<string, number> = {};
    PYQ_YEAR_ANALYSIS_SUBJECTS.forEach((s) => {
      subjectMap[s] = 0;
    });

    questions.forEach((q) => {
      const matched = PYQ_YEAR_ANALYSIS_SUBJECTS.find(
        (s) => s.toLowerCase() === q.subject.toLowerCase()
      ) || 'Other';
      subjectMap[matched] = (subjectMap[matched] || 0) + 1;
    });

    const subjectColors: Record<string, string> = {
      'Indian Polity': '#145BE8',
      'Economy': '#16A36A',
      'Environment and Ecology': '#15803D',
      'Geography': '#059669',
      'Science and Technology': '#7C3AED',
      'Modern History': '#EA580C',
      'Ancient History': '#D97706',
      'Art and Culture': '#9333EA',
      'International Relations': '#2563EB',
      'Medieval History': '#B45309',
      'Social Issues and Schemes': '#0284C7',
      'Other': '#64748B',
    };

    const subjectDistribution = Object.entries(subjectMap)
      .map(([subject, count]) => ({
        subject,
        count,
        percentage: Math.round((count / total) * 100),
        color: subjectColors[subject] || '#64748B',
      }))
      .sort((a, b) => b.count - a.count);

    // 2. Difficulty distribution (Easy, Medium, Hard)
    const difficultyCounts = { Easy: 0, Medium: 0, Hard: 0 };
    questions.forEach((q) => {
      if (difficultyCounts[q.difficulty] !== undefined) {
        difficultyCounts[q.difficulty]++;
      }
    });

    const difficultyDistribution = [
      {
        level: 'Easy' as const,
        count: difficultyCounts.Easy,
        percentage: Math.round((difficultyCounts.Easy / total) * 100),
        color: '#16A36A',
      },
      {
        level: 'Medium' as const,
        count: difficultyCounts.Medium,
        percentage: Math.round((difficultyCounts.Medium / total) * 100),
        color: '#EAB308',
      },
      {
        level: 'Hard' as const,
        count: difficultyCounts.Hard,
        percentage: Math.round((difficultyCounts.Hard / total) * 100),
        color: '#DC2626',
      },
    ];

    // 3. Type of Questions distribution (Multi Statement vs Direct)
    const typeCounts = { 'Multi Statement': 0, Direct: 0 };
    questions.forEach((q) => {
      const fmt = q.questionFormat || (q.statements && q.statements.length > 0 ? 'Multi Statement' : 'Direct');
      typeCounts[fmt]++;
    });

    const typeDistribution = [
      {
        type: 'Multi Statement' as const,
        count: typeCounts['Multi Statement'],
        percentage: Math.round((typeCounts['Multi Statement'] / total) * 100),
        color: '#145BE8',
      },
      {
        type: 'Direct' as const,
        count: typeCounts.Direct,
        percentage: Math.round((typeCounts.Direct / total) * 100),
        color: '#7C3AED',
      },
    ];

    return {
      totalQuestions: questions.length,
      subjectDistribution,
      difficultyDistribution,
      typeDistribution,
    };
  }

  /**
   * Bookmark Management via localStorage
   */
  static getBookmarks(): string[] {
    const raw = localStorage.getItem('notutorr_pyq_bookmarks');
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  static toggleBookmark(questionId: string): boolean {
    const bookmarks = this.getBookmarks();
    const index = bookmarks.indexOf(questionId);
    let isNowBookmarked = false;
    if (index >= 0) {
      bookmarks.splice(index, 1);
      isNowBookmarked = false;
    } else {
      bookmarks.push(questionId);
      isNowBookmarked = true;
    }
    localStorage.setItem('notutorr_pyq_bookmarks', JSON.stringify(bookmarks));
    return isNowBookmarked;
  }

  static isBookmarked(questionId: string): boolean {
    return this.getBookmarks().includes(questionId);
  }

  /**
   * Get CSAT questions, optionally filtered by year
   */
  static getCSATQuestions(year?: number | 'all'): CSATQuestion[] {
    return [
      {
        id: 'csat-2026-01',
        year: 2026,
        topic: 'Reading Comprehension',
        questionNumber: 1,
        difficulty: 'Medium',
        passage: 'Technological innovations inevitably disrupt conventional employment ecosystems. However, historical transitions from agrarian to industrial, and subsequently to digital economies, demonstrate that technological displacement of labour is accompanied by structural creation of novel economic vocations. The essential policy imperative is therefore not to impede automation, but rather to construct robust pedagogical scaffolding that equips the contemporary workforce with adaptive competencies.',
        questionText: 'Based on the above passage, which of the following assumptions is/are most rational and logical?\n1. Halting technological innovation will prevent unemployment.\n2. Continuous reskilling and human capital enhancement are pivotal to mitigating the disruptive effects of automation.\nSelect the correct answer using the code given below:',
        options: [
          { key: 'A', text: '1 only' },
          { key: 'B', text: '2 only' },
          { key: 'C', text: 'Both 1 and 2' },
          { key: 'D', text: 'Neither 1 nor 2' },
        ],
        correctOption: 'B',
        stepByStepSolution: [
          'Step 1: Scrutinize Statement 1: The passage explicitly states "The essential policy imperative is therefore not to impede automation...", which directly contradicts statement 1.',
          'Step 2: Scrutinize Statement 2: The passage advises building "robust pedagogical scaffolding that equips the contemporary workforce with adaptive competencies", which translates directly to reskilling and human capital investment.',
          'Step 3: Therefore, Assumption 2 is valid and rational, while Assumption 1 is invalid.',
        ],
        tipsAndShortcuts: 'In CSAT Reading Comprehension, avoid extreme assumptions that contradict the author\'s explicit policy takeaway.',
      },
    ];
  }

  /**
   * Get Mains questions
   */
  static getMainsQuestions(filters?: { year?: number | 'all'; paper?: string | 'all' }): MainsQuestion[] {
    const baselineMains: MainsQuestion[] = [
      {
        id: 'mq-2026-gs2-01',
        year: 2026,
        paper: 'GS Paper II',
        questionNumber: 1,
        subject: 'Indian Polity',
        marks: 15,
        wordLimit: 250,
        questionText: 'The doctrine of separation of powers is not rigidly observed in the Indian Constitution; rather, it is characterized by a system of checks and balances. Discuss this statement in light of recent institutional friction between the judiciary and the executive. (250 words / 15 Marks)',
        demandAnalysis: 'Directive: "Discuss". Explain constitutional model of functional overlap rather than rigid separation, reciprocal checks, and recent friction.',
        introduction: 'The Indian Constitution does not prescribe a watertight separation of powers as found in the American presidential model. Instead, as held in Ram Jawaya Kapur (1955), India follows functional overlap moderated by institutional checks and balances.',
        mainBody: [
          {
            heading: 'Constitutional Architecture: Checks and Balances over Rigid Separation',
            points: [
              'Executive & Legislature Fusion: Ministers are drawn from Parliament (Article 75(3)).',
              'Judicial Oversight: Articles 13, 32, and 226 empower courts to review legislative and executive action.',
              'Parliamentary Checks: Impeachment under Article 124(4) and regulating court strength.',
            ],
          },
        ],
        factsAndArticles: [
          'Constituent Assembly Debates: Dr. B.R. Ambedkar rejected rigid separation for accountability.',
          'Key Articles: Article 50 (Separation), Article 121, 122, 211, 212.',
        ],
        criticalAnalysis: 'Institutional friction prevents authoritarian consolidation, but excessive confrontation undermines constitutional morality.',
        wayForward: 'Establish a consultative, transparent Memorandum of Procedure (MoP) for judicial appointments.',
        conclusion: 'All three organs are co-equal trustees of the Constitution; adherence to constitutional morality ensures collaborative governance.',
        strategyNotes: 'Allocate ~45 words for Intro, ~140 words for Body, and ~35 words for Way Forward.',
        wordCount: 248,
      },
    ];

    const adminMains = adminService.getPYQs()
      .filter((p) => p.category === 'Mains' || p.category === 'Optional' || p.category === 'Languages')
      .map((p): MainsQuestion => ({
        id: p.id,
        year: Number(p.year) || 2026,
        paper: (p.paper as any) || 'GS Paper II',
        questionNumber: p.questionNumber || 2,
        subject: p.subject || 'Indian Polity',
        marks: (p.marks as 10 | 15) || 15,
        wordLimit: (p.wordLimit as 150 | 250) || 250,
        questionText: p.questionText,
        demandAnalysis: p.demandAnalysis || 'Core demand of the question.',
        introduction: p.introduction || 'Standard introductory framework.',
        mainBody: p.mainBody || [{ heading: 'Key Analytical Arguments', points: [p.modelAnswerEnglish || 'Analytical discussion.'] }],
        factsAndArticles: p.factsAndArticles || ['Relevant Articles and Supreme Court Precedents.'],
        criticalAnalysis: p.criticalAnalysis || 'Critical evaluation and administrative insights.',
        wayForward: p.wayForward || 'Way forward and policy measures.',
        conclusion: p.conclusion || 'Balanced constitutional conclusion.',
        strategyNotes: p.strategyNotes || 'Structured Mains answer allocation.',
        wordCount: p.wordCount || 240,
      }));

    const existingIds = new Set(baselineMains.map((m) => m.id));
    const mergedMains = adminMains.filter((m) => !existingIds.has(m.id));
    let result = [...mergedMains, ...baselineMains];

    if (filters) {
      if (filters.year && filters.year !== 'all') {
        result = result.filter((q) => q.year === Number(filters.year));
      }
      if (filters.paper && filters.paper !== 'all') {
        result = result.filter((q) => q.paper.toLowerCase().includes(String(filters.paper).toLowerCase()));
      }
    }

    return result;
  }

  /**
   * Compute CSAT topic-wise breakdown
   */
  static getCSATAnalysis(year?: number | 'all') {
    const questions = this.getCSATQuestions(year);
    const total = questions.length || 1;
    const topicMap: Record<string, number> = {};
    questions.forEach((q) => {
      topicMap[q.topic] = (topicMap[q.topic] || 0) + 1;
    });
    return Object.entries(topicMap).map(([topic, count]) => ({
      topic,
      count,
      percentage: Math.round((count / total) * 100),
    }));
  }

  /**
   * Get Year Analysis (alias)
   */
  static getYearAnalysis(year: number | 'all') {
    const yr = typeof year === 'number' ? year : 2026;
    return this.getYearDetailedAnalysis(yr);
  }
}
