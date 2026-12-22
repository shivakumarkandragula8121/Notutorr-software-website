// NOTUTORR IAS - Course & Learning Platform Storage & Service
import {
  CoursePaper,
  CourseSubject,
  CourseTopic,
  CourseLesson,
  CourseStudyMaterial,
  CourseRevisionNotes,
  CourseQuestion,
  StudentCourseProgress,
  AnswerSubmission,
} from '../types/courses';
import { apiClient } from './apiClient';

const STORAGE_KEY_PAPERS = 'notutorr_courses_papers';
const STORAGE_KEY_SUBJECTS = 'notutorr_courses_subjects';
const STORAGE_KEY_TOPICS = 'notutorr_courses_topics';
const STORAGE_KEY_LESSONS = 'notutorr_courses_lessons';
const STORAGE_KEY_MATERIALS = 'notutorr_courses_study_materials';
const STORAGE_KEY_REVISION_NOTES = 'notutorr_courses_revision_notes';
const STORAGE_KEY_QUESTIONS = 'notutorr_courses_questions';
const STORAGE_KEY_PROGRESS = 'notutorr_courses_student_progress';

// ==========================================
// SEED DATA: 7 CATEGORY PAPERS
// ==========================================
export const SEED_PAPERS: CoursePaper[] = [
  {
    id: 'paper-essay',
    paperNumber: '01',
    code: 'ESSAY',
    title: '01. ESSAY',
    subtitle: 'Two sections with philosophical, reflective and socioeconomic themes',
    description: 'Master the art of philosophical, multidimensional essay writing with thematic frameworks, quotes, and case studies.',
    coverImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80',
    iconName: 'PenTool',
    status: 'published',
    order: 1,
    subjectsCount: 4,
    totalLessons: 32,
    completedLessons: 12,
    enrolledStudentsCount: 3840,
  },
  {
    id: 'paper-gs1',
    paperNumber: '02',
    code: 'GS-1',
    title: '02. GENERAL STUDIES I',
    subtitle: 'Indian Heritage, Culture, History and Geography of the World and Society',
    description: 'Comprehensive coverage of Art & Culture, Ancient, Medieval, Modern & Post-Independence History, Indian Society, and Physical/Human Geography.',
    coverImage: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80',
    iconName: 'Landmark',
    status: 'published',
    order: 2,
    subjectsCount: 7,
    totalLessons: 148,
    completedLessons: 42,
    enrolledStudentsCount: 6120,
  },
  {
    id: 'paper-gs2',
    paperNumber: '03',
    code: 'GS-2',
    title: '03. GENERAL STUDIES II',
    subtitle: 'Governance, Constitution, Polity, Social Justice and International Relations',
    description: 'Constitutional articles, landmark Supreme Court judgements, governance mechanisms, executive accountability, and India\'s foreign policy.',
    coverImage: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80',
    iconName: 'Scale',
    status: 'published',
    order: 3,
    subjectsCount: 5,
    totalLessons: 136,
    completedLessons: 68,
    enrolledStudentsCount: 7850,
  },
  {
    id: 'paper-gs3',
    paperNumber: '04',
    code: 'GS-3',
    title: '04. GENERAL STUDIES III',
    subtitle: 'Technology, Economic Development, Bio-diversity, Environment, Security & Disaster Management',
    description: 'Macroeconomics, inclusive growth, budgeting, agriculture supply chains, frontier technologies, ecological conservation, and internal security.',
    coverImage: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&q=80',
    iconName: 'TrendingUp',
    status: 'published',
    order: 4,
    subjectsCount: 6,
    totalLessons: 124,
    completedLessons: 30,
    enrolledStudentsCount: 5410,
  },
  {
    id: 'paper-gs4',
    paperNumber: '05',
    code: 'GS-4',
    title: '05. GENERAL STUDIES IV',
    subtitle: 'Ethics, Integrity and Aptitude & Case Studies in Public Administration',
    description: 'Moral philosophy, emotional intelligence, ethical dilemmas in civil service, public probity, codes of conduct, and 120+ authentic case study analyses.',
    coverImage: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    iconName: 'Compass',
    status: 'published',
    order: 5,
    subjectsCount: 4,
    totalLessons: 88,
    completedLessons: 24,
    enrolledStudentsCount: 4980,
  },
  {
    id: 'paper-languages',
    paperNumber: '06',
    code: 'LANGUAGES',
    title: '06. LANGUAGES',
    subtitle: 'Qualifying Papers: Paper A (Indian Language) & Paper B (English)',
    description: 'Reading comprehension, precis writing, grammar usage, and translation exercises designed specifically for UPSC qualifying thresholds.',
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80',
    iconName: 'Languages',
    status: 'published',
    order: 6,
    subjectsCount: 3,
    totalLessons: 42,
    completedLessons: 15,
    enrolledStudentsCount: 3120,
  },
  {
    id: 'paper-optional',
    paperNumber: '07',
    code: 'OPTIONAL SUBJECTS',
    title: '07. OPTIONAL SUBJECTS',
    subtitle: 'Paper I & Paper II (500 Marks Core Specialisation)',
    description: 'In-depth university-level lectures for Geography, PSIR, Sociology, Public Administration, History, and Anthropology optionals.',
    coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80',
    iconName: 'GraduationCap',
    status: 'published',
    order: 7,
    subjectsCount: 6,
    totalLessons: 210,
    completedLessons: 55,
    enrolledStudentsCount: 4620,
  },
];

// ==========================================
// SEED DATA: SUBJECTS
// ==========================================
export const SEED_SUBJECTS: CourseSubject[] = [
  // GS-2 Subjects
  {
    id: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    code: 'POLITY',
    title: 'Indian Polity & Constitutional Framework',
    faculty: 'Dr. M. S. Venkatesh (Ex-IAS, Constitutional Jurist)',
    facultyRole: 'Senior Faculty & Constitutional Law Mentor',
    facultyAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    coverImage: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80',
    description: 'Master the articles, amendments, institutional checks, and landmark Supreme Court jurisprudence for UPSC Prelims & Mains.',
    syllabusCoverage: '100% UPSC GS-2 Syllabus covered with 10-year PYQ integration and recent judgements up to 2024.',
    estimatedHours: 65,
    totalTopics: 8,
    totalLessons: 36,
    completedLessons: 18,
    status: 'published',
    order: 1,
  },
  {
    id: 'subj-gs2-governance',
    paperId: 'paper-gs2',
    code: 'GOV',
    title: 'Governance & Public Accountability',
    faculty: 'Smt. Ananya Sen (AIR 24, Former Joint Secretary)',
    facultyRole: 'Governance Specialist & Ethics Evaluator',
    facultyAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    description: 'Citizens charters, e-governance applications, RTI Act, regulatory bodies, and civil services role in a democracy.',
    syllabusCoverage: 'Full analytical framework for 15-marker Mains questions with NITI Aayog policy reviews.',
    estimatedHours: 32,
    totalTopics: 5,
    totalLessons: 24,
    completedLessons: 10,
    status: 'published',
    order: 2,
  },
  {
    id: 'subj-gs2-ir',
    paperId: 'paper-gs2',
    code: 'IR',
    title: 'International Relations & Global Geopolitics',
    faculty: 'Ambassador K. R. Nambiar (IFS Retd.)',
    facultyRole: 'Distinguished Diplomatic Fellow',
    facultyAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    coverImage: 'https://images.unsplash.com/photo-1529400971008-f566de0e6dfc?auto=format&fit=crop&w=1200&q=80',
    description: 'India\'s bilateral relations, neighbourhood first, Indo-Pacific dynamics, multilateral forums (UN, G20, BRICS, Quad, SCO).',
    syllabusCoverage: 'Dynamic geopolitical shifts, bilateral agreements, diaspora impact, and key treaties.',
    estimatedHours: 38,
    totalTopics: 6,
    totalLessons: 28,
    completedLessons: 12,
    status: 'published',
    order: 3,
  },

  // GS-1 Subjects
  {
    id: 'subj-gs1-history',
    paperId: 'paper-gs1',
    code: 'HIST',
    title: 'Modern Indian History & Freedom Struggle',
    faculty: 'Prof. Ramesh Chandra (Former Professor, Delhi University)',
    facultyRole: 'Historian & Archival Researcher',
    facultyAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    coverImage: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80',
    description: 'From the decline of the Mughals and British conquest to 1947 partition, tribal/peasant movements, and socio-religious reforms.',
    syllabusCoverage: 'Chronological timeline analysis, personalities, treaties, and socio-economic consequences.',
    estimatedHours: 55,
    totalTopics: 7,
    totalLessons: 34,
    completedLessons: 14,
    status: 'published',
    order: 1,
  },
  {
    id: 'subj-gs1-geography',
    paperId: 'paper-gs1',
    code: 'GEOG',
    title: 'Physical, Human & Economic Geography',
    faculty: 'Dr. Neha Srivastava (Ph.D. Earth Sciences, Gold Medalist)',
    facultyRole: 'Physical Geographer & Cartography Specialist',
    facultyAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    coverImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
    description: 'Geomorphology, climatology, oceanography, biogeography, Indian drainage systems, monsoons, and industrial distribution.',
    syllabusCoverage: 'Concept-first approach with hand-drawn map techniques for scoring 110+ in GS Paper 1.',
    estimatedHours: 50,
    totalTopics: 6,
    totalLessons: 32,
    completedLessons: 16,
    status: 'published',
    order: 2,
  },

  // GS-3 Subjects
  {
    id: 'subj-gs3-economy',
    paperId: 'paper-gs3',
    code: 'ECON',
    title: 'Indian Economy & Macro Development',
    faculty: 'Prof. Arvind Raghavan (Ex-RBI Consultant)',
    facultyRole: 'Chief Economic Advisor & UPSC Mentor',
    facultyAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    coverImage: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&q=80',
    description: 'National income accounting, monetary & fiscal policy, inflation targeting, banking reforms, external sector & WTO.',
    syllabusCoverage: 'Full Union Budget & Economic Survey integration with real-time policy analysis.',
    estimatedHours: 60,
    totalTopics: 8,
    totalLessons: 38,
    completedLessons: 14,
    status: 'published',
    order: 1,
  },

  // GS-4 Subjects
  {
    id: 'subj-gs4-ethics',
    paperId: 'paper-gs4',
    code: 'ETHICS',
    title: 'Ethics, Integrity & Case Studies',
    faculty: 'Dr. Rajeshwar Rao (Ex-Civil Servant & Author)',
    facultyRole: 'Ethics Committee Member & Author',
    facultyAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
    coverImage: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    description: 'Theoretical foundations, western & Indian moral thinkers, emotional intelligence, attitude, civil service values, and authentic case studies.',
    syllabusCoverage: 'ARC II 4th Report, Nolan principles, real dilemma solving templates.',
    estimatedHours: 45,
    totalTopics: 5,
    totalLessons: 26,
    completedLessons: 8,
    status: 'published',
    order: 1,
  },

  // Essay Subjects
  {
    id: 'subj-essay-frameworks',
    paperId: 'paper-essay',
    code: 'ESSAY-F',
    title: 'Philosophical & Thematic Essay Architecture',
    faculty: 'Vikramaditya Sharma (AIR 35, Essay Score 146)',
    facultyRole: 'Essay Specialist & Senior Answer Evaluator',
    facultyAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
    coverImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80',
    description: 'SPECTRUM / PESTLE dimensional expansions, philosophical interpretation, opening anecdotes, transitions, and conclusions.',
    syllabusCoverage: 'Techniques to cross 140+ marks in UPSC Essay Paper with 12 structured full essay blueprints.',
    estimatedHours: 30,
    totalTopics: 4,
    totalLessons: 18,
    completedLessons: 6,
    status: 'published',
    order: 1,
  },
];

// ==========================================
// SEED DATA: TOPICS
// ==========================================
export const SEED_TOPICS: CourseTopic[] = [
  // Topics for Polity (subj-gs2-polity)
  {
    id: 'topic-pol-1',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    title: 'Topic 1: Constitutional Framework & Evolution',
    order: 1,
    description: 'Historical underpinnings, Constituent Assembly debates, and the philosophical bedrock of the Indian Constitution.',
    status: 'published',
  },
  {
    id: 'topic-pol-2',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    title: 'Topic 2: Fundamental Rights & Judicial Doctrines',
    order: 2,
    description: 'Articles 12 through 35 with landmark cases: Kesavananda Bharati, Maneka Gandhi, Puttaswamy.',
    status: 'published',
  },
  {
    id: 'topic-pol-3',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    title: 'Topic 3: Union & State Executive (President, Governor, PM, CM)',
    order: 3,
    description: 'Constitutional powers, discretionary roles, ordinance making, and federal friction points.',
    status: 'published',
  },
  {
    id: 'topic-pol-4',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    title: 'Topic 4: Parliament & State Legislatures',
    order: 4,
    description: 'Legislative procedures, committees, parliamentary privileges, anti-defection law, and declining sittings.',
    status: 'published',
  },

  // Topics for Modern History (subj-gs1-history)
  {
    id: 'topic-hist-1',
    subjectId: 'subj-gs1-history',
    paperId: 'paper-gs1',
    title: 'Topic 1: British Expansion & Administrative Policies',
    order: 1,
    description: 'Subsidiary Alliance, Doctrine of Lapse, Drain of Wealth theory, and agrarian revenue settlements.',
    status: 'published',
  },
  {
    id: 'topic-hist-2',
    subjectId: 'subj-gs1-history',
    paperId: 'paper-gs1',
    title: 'Topic 2: The Revolt of 1857 & Early Resistance',
    order: 2,
    description: 'Causes, nature, character, tribal and peasant uprisings, and the Government of India Act 1858.',
    status: 'published',
  },

  // Topics for Geography (subj-gs1-geography)
  {
    id: 'topic-geog-1',
    subjectId: 'subj-gs1-geography',
    paperId: 'paper-gs1',
    title: 'Topic 1: Geomorphology & Earth\'s Interior',
    order: 1,
    description: 'Plate tectonics, continental drift, earthquake waves, volcanism, and major landforms.',
    status: 'published',
  },

  // Topics for Economy (subj-gs3-economy)
  {
    id: 'topic-econ-1',
    subjectId: 'subj-gs3-economy',
    paperId: 'paper-gs3',
    title: 'Topic 1: Monetary Policy & Inflation Management',
    order: 1,
    description: 'RBI Monetary Policy Framework, repo rates, liquidity management, CPI vs WPI.',
    status: 'published',
  },

  // Topics for Ethics (subj-gs4-ethics)
  {
    id: 'topic-ethics-1',
    subjectId: 'subj-gs4-ethics',
    paperId: 'paper-gs4',
    title: 'Topic 1: Ethics and Human Interface',
    order: 1,
    description: 'Essence, determinants and consequences of ethics in human actions; dimensions of ethics; ethics in private and public relationships.',
    status: 'published',
  },
];

// ==========================================
// SEED DATA: LESSONS
// ==========================================
export const SEED_LESSONS: CourseLesson[] = [
  // Lessons under Topic 1: Constitutional Framework & Evolution (topic-pol-1)
  {
    id: 'lesson-pol-101',
    topicId: 'topic-pol-1',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    title: '01. Regulating Act 1773 to 1947: Crown Governance & Historical Underpinnings',
    lessonNumber: 1,
    durationMinutes: 54,
    durationFormatted: '54 mins',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
    faculty: 'Dr. M. S. Venkatesh',
    facultyRole: 'Constitutional Jurist & Senior Mentor',
    keyHighlights: [
      'Dual control introduced by Pitt\'s India Act 1784 vs 1858 Crown proclamation',
      'Evolution of portfolio system and Ordinance power under Indian Councils Act 1861',
      'Dyarchy in Provinces (1919) vs Provincial Autonomy (1935)',
      'Direct mapping to UPSC Prelims 2012, 2015, 2021 questions',
    ],
    order: 1,
    status: 'published',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-03-15T12:00:00Z',
  },
  {
    id: 'lesson-pol-102',
    topicId: 'topic-pol-1',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    title: '02. Making of the Constitution: Drafting Committee, Objective Resolution & Debates',
    lessonNumber: 2,
    durationMinutes: 62,
    durationFormatted: '1 hr 02 mins',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80',
    faculty: 'Dr. M. S. Venkatesh',
    facultyRole: 'Constitutional Jurist & Senior Mentor',
    keyHighlights: [
      'Cabinet Mission Plan recommendations and composition of Constituent Assembly',
      'Jawaharlal Nehru\'s historic Objective Resolution and philosophical genesis of Preamble',
      'Key debates on Uniform Civil Code (Art 44), National Language, and Preventive Detention',
      'B.R. Ambedkar\'s closing address: "Grammar of Anarchy" analysis for Mains',
    ],
    order: 2,
    status: 'published',
    createdAt: '2024-01-12T10:00:00Z',
    updatedAt: '2024-03-15T12:00:00Z',
  },
  {
    id: 'lesson-pol-103',
    topicId: 'topic-pol-1',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    title: '03. Salient Features of the Indian Constitution & The Preamble',
    lessonNumber: 3,
    durationMinutes: 70,
    durationFormatted: '1 hr 10 mins',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    faculty: 'Dr. M. S. Venkatesh',
    facultyRole: 'Constitutional Jurist & Senior Mentor',
    keyHighlights: [
      'Sovereign, Socialist, Secular, Democratic, Republic: verbatim interpretative shifts',
      'Is Preamble a part of the Constitution? Berubari (1960) vs Kesavananda (1973) vs LIC (1995)',
      'Synthesised blend of Parliamentary Sovereignty and Judicial Supremacy',
      'Federal system with Unitary bias: K.C. Wheare\'s quasi-federal critique',
    ],
    order: 3,
    status: 'published',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-03-15T12:00:00Z',
  },

  // Lessons under Topic 2: Fundamental Rights & Judicial Doctrines (topic-pol-2)
  {
    id: 'lesson-pol-201',
    topicId: 'topic-pol-2',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    title: '04. Fundamental Rights (Articles 14 to 18): Equality & Reasonable Classifications',
    lessonNumber: 4,
    durationMinutes: 78,
    durationFormatted: '1 hr 18 mins',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
    faculty: 'Dr. M. S. Venkatesh',
    facultyRole: 'Constitutional Jurist & Senior Mentor',
    keyHighlights: [
      'Article 14: "Equality before law" (British) vs "Equal protection of laws" (American)',
      'Old Doctrine of Classification vs New Doctrine of Non-Arbitrariness (E.P. Royappa 1974)',
      'Article 15 & 16: Reservation jurisprudence, creamy layer, and 103rd Amendment (EWS) validity',
      'Article 17 & 18: Abolition of untouchability and titles with relevant statutes',
    ],
    order: 1,
    status: 'published',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-03-15T12:00:00Z',
  },
  {
    id: 'lesson-pol-202',
    topicId: 'topic-pol-2',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    title: '05. Article 21: Right to Life, Personal Liberty & The Privacy Jurisprudence',
    lessonNumber: 5,
    durationMinutes: 85,
    durationFormatted: '1 hr 25 mins',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1529400971008-f566de0e6dfc?auto=format&fit=crop&w=800&q=80',
    faculty: 'Dr. M. S. Venkatesh',
    facultyRole: 'Constitutional Jurist & Senior Mentor',
    keyHighlights: [
      'A.K. Gopalan (1950) literal interpretation overturned in Maneka Gandhi (1978)',
      'Procedure Established by Law vs Due Process of Law in Indian Constitutional law',
      'The Golden Triangle doctrine: Interplay of Articles 14, 19, and 21',
      'Justice K.S. Puttaswamy (2017) judgment: Privacy as a Fundamental Right and proportionality test',
    ],
    order: 2,
    status: 'published',
    createdAt: '2024-01-25T10:00:00Z',
    updatedAt: '2024-03-15T12:00:00Z',
  },
  {
    id: 'lesson-pol-203',
    topicId: 'topic-pol-2',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    title: '06. Directive Principles of State Policy (DPSPs) vs Fundamental Rights',
    lessonNumber: 6,
    durationMinutes: 65,
    durationFormatted: '1 hr 05 mins',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    faculty: 'Dr. M. S. Venkatesh',
    facultyRole: 'Constitutional Jurist & Senior Mentor',
    keyHighlights: [
      'Socialist, Gandhian, and Liberal-Intellectual classification of Part IV',
      'Conflict timeline: Champakam Dorairajan (1951) to Kesavananda (1973) to Minerva Mills (1980)',
      'Minerva Mills doctrine: "The Indian Constitution is founded on the bedrock of balance between Part III and Part IV"',
      'Uniform Civil Code (Art 44) judicial observations in Shah Bano, Sarla Mudgal, and Shayara Bano',
    ],
    order: 3,
    status: 'published',
    createdAt: '2024-01-28T10:00:00Z',
    updatedAt: '2024-03-15T12:00:00Z',
  },
];

// ==========================================
// SEED DATA: STUDY MATERIAL
// ==========================================
export const SEED_STUDY_MATERIALS: Record<string, CourseStudyMaterial> = {
  'lesson-pol-101': {
    lessonId: 'lesson-pol-101',
    title: 'Regulating Act 1773 to Government of India Act 1947: Constitutional Underpinnings',
    readingTimeMinutes: 22,
    overview:
      'The administrative framework of modern democratic India traces its roots directly to the colonial constitutional statutes passed by the British Parliament between 1773 and 1947. Understanding this statutory evolution reveals how centralisation, representative institutions, civil service architecture, and bicameralism emerged in Indian polity.',
    sections: [
      {
        id: 'sec-1',
        title: '1. Introduction & Historical Context',
        content:
          'Following the Battle of Buxar (1764) and the subsequent Treaty of Allahabad (1765), the British East India Company acquired the Diwani (revenue collecting rights) over Bengal, Bihar, and Orissa. However, financial insolvency combined with rampant corruption among company servants compelled the British Parliament to intervene and regulate the company\'s administrative machinery, commencing with Lord North\'s Regulating Act of 1773.',
        keyPoints: [
          'Shift from purely mercantile company to commercial-cum-administrative corporation.',
          'Bengal Governor elevated to Governor-General of Bengal with a 4-member council.',
          'Establishment of the Supreme Court of Judicature at Fort William, Calcutta (1774).',
        ],
        upscRelevance: 'Prelims 2012, 2015 directly examined the distinction between Court of Directors and Board of Control.',
      },
      {
        id: 'sec-2',
        title: '2. Comparative Evolution of Statutory Acts (1773 - 1853)',
        content:
          'The Crown gradually tightened oversight over commercial and political affairs, introducing clear institutional demarcations between commercial transactions and civil administration.',
        tableData: {
          headers: ['Statutory Act', 'Key Constitutional Feature', 'Administrative Impact'],
          rows: [
            ['Regulating Act 1773', 'Governor of Bengal named Governor-General of Bengal', 'Warren Hastings became 1st GG; Subordinated Madras and Bombay Presidencies'],
            ['Pitt\'s India Act 1784', 'Established Board of Control (6 commissioners)', 'Introduced System of Dual Government (Political vs Commercial control)'],
            ['Charter Act 1813', 'Ended Company\'s trade monopoly except tea and China', 'Allotted ₹1 Lakh per year for promotion of education in India'],
            ['Charter Act 1833', 'Governor-General of Bengal became Governor-General of India', 'Lord William Bentinck was 1st GG of India; Final step of legislative centralization'],
            ['Charter Act 1853', 'Separated legislative and executive functions of GG Council', 'Introduced open competition system for selection of Indian Civil Servants'],
          ],
        },
      },
      {
        id: 'sec-3',
        title: '3. The Crown Rule Era: 1858 to 1947',
        content:
          'The mutiny and popular uprising of 1857 provoked the liquidation of the East India Company. Queen Victoria\'s 1858 Proclamation heralded the direct governance of India under the Crown through a Cabinet Minister titled the Secretary of State for India, aided by a 15-member Council of India.',
        keyPoints: [
          'Government of India Act 1858 created Secretary of State for India with absolute control.',
          'Indian Councils Act 1861 introduced Portfolio System (Lord Canning) and Ordinance power.',
          'Indian Councils Act 1909 (Morley-Minto Reforms) institutionalised separate electorates for Muslims.',
          'Government of India Act 1919 introduced Dyarchy in Provinces and direct elections.',
          'Government of India Act 1935 established Provincial Autonomy and Federal Court of India (1937).',
        ],
        diagramCaption: 'Figure: Trajectory from Unitary Imperial Command to 1935 Federal Devolution',
      },
    ],
    importantFacts: [
      'Lord William Bentinck was the first Governor-General of India (Charter Act 1833).',
      'Lord Canning was the first Viceroy of India under the Government of India Act 1858.',
      'Satyendra Prasad Sinha was the first Indian appointed to the Viceroy\'s Executive Council (1909).',
      'Nearly 60% of the administrative provisions in the Constitution of India 1950 are derived from the GOI Act 1935.',
      'Dyarchy at the Centre was envisaged by the 1935 Act, although the federal part was never implemented.',
    ],
    upscRelevanceVerdict:
      'High Prelims yield (averages 1 question every 2 years in History/Polity sections) and foundational for GS-2 Mains questions on the structural continuity of bureaucratic machinery.',
    conclusion:
      'The journey from the Regulating Act of 1773 to the Independence Act of 1947 represents an evolutionary compromise between imperial sovereignty and Indian nationalist aspirations. While these instruments were enacted to consolidate colonial dominion, they inadvertently fostered the procedural conventions, parliamentary forms, and administrative cadring that India transformed into a sovereign socialist secular democratic republic.',
    pdfDownloadUrl: '/downloads/notutorr_gs2_polity_lesson_101.pdf',
    fileSizeBytes: 2450000,
  },
};

// ==========================================
// SEED DATA: REVISION NOTES (11 SECTIONS)
// ==========================================
export const SEED_REVISION_NOTES: Record<string, CourseRevisionNotes> = {
  'lesson-pol-101': {
    lessonId: 'lesson-pol-101',
    quickSummary:
      'Historical underpinnings of the Indian Constitution spans two phases: Company Rule (1773-1858) characterised by commercial oversight and legislative centralisation, and Crown Rule (1858-1947) featuring decentralisation, communal representation, provincial autonomy, and the structural precursor of the 1950 Constitution.',
    importantFacts: [
      { label: 'First Governor-General of Bengal', value: 'Lord Warren Hastings (Regulating Act 1773)' },
      { label: 'First Supreme Court at Calcutta', value: '1774 with Sir Elijah Impey as First Chief Justice' },
      { label: 'System of Dual Government', value: 'Pitt\'s India Act 1784 (Court of Directors + Board of Control)' },
      { label: 'First Governor-General of India', value: 'Lord William Bentinck (Charter Act 1833)' },
      { label: 'First Law Member in Council', value: 'Lord Macaulay (Charter Act 1833)' },
      { label: 'Civil Service Open Competition', value: 'Charter Act 1853 (Macaulay Committee formed in 1854)' },
      { label: 'Portfolio System Introduced', value: 'Lord Canning under Indian Councils Act 1861' },
      { label: 'Father of Communal Electorate', value: 'Lord Minto (Indian Councils Act 1909)' },
    ],
    keyDefinitions: [
      { term: 'Dyarchy', definition: 'System of dual governance introduced in Provinces by the 1919 Act where provincial subjects were bifurcated into "Transferred" (responsible ministers) and "Reserved" (Governor in council).' },
      { term: 'Separate Electorate', definition: 'An electoral mechanism where candidates belonging to a designated religious community are elected solely by voters of that same community, introduced for Muslims in 1909.' },
      { term: 'Provincial Autonomy', definition: 'Replacement of dyarchy in the provinces with responsible autonomous governance under the GOI Act 1935, effective from 1937 to 1939.' },
      { term: 'Portfolio System', definition: 'Administrative protocol whereby individual members of the Viceroy Council were assigned charge of one or more government departments to issue final orders.' },
    ],
    timelineDates: [
      { year: '1773', event: 'Regulating Act Passed', significance: 'First legislative step by British Crown to control and regulate affairs of EIC.' },
      { year: '1784', event: 'Pitt\'s India Act', significance: 'Separated Company\'s commercial affairs from political governance via Board of Control.' },
      { year: '1833', event: 'Charter Act 1833', significance: 'Subjugated Bombay and Madras law-making powers; single legislative authority for India.' },
      { year: '1853', event: 'Charter Act 1853', significance: 'Mini-parliament established via Indian Central Legislative Council; open exam for ICS.' },
      { year: '1858', event: 'Government of India Act', significance: 'Act for Better Government of India; abolished Company and Board of Control.' },
      { year: '1909', event: 'Morley-Minto Reforms', significance: 'Introduced communal representation; Satyendra Prasad Sinha joined Council.' },
      { year: '1919', event: 'Montagu-Chelmsford Reforms', significance: 'Dyarchy in provinces; bicameral Central Legislature; Public Service Commission.' },
      { year: '1935', event: 'GOI Act 1935', significance: 'All-India Federation proposed; 3 legislative lists; Federal Court established (1937).' },
    ],
    personalities: [
      { name: 'Lord Warren Hastings', role: 'First Governor-General of Bengal', contribution: 'Laid down the early civil administrative machinery and founded the Supreme Court of Calcutta.' },
      { name: 'Lord William Bentinck', role: 'First Governor-General of India', contribution: 'Championed social reforms (Sati abolition 1829) and instituted English as medium of administration.' },
      { name: 'Lord Macaulay', role: 'First Law Member of GG Council', contribution: 'Drafted the Indian Penal Code 1860 and headed the 1854 Committee on Civil Services.' },
      { name: 'Satyendra Prasad Sinha', role: 'First Indian Member in Viceroy\'s Council', contribution: 'Appointed as Law Member in 1909, opening high executive office to Indians.' },
    ],
    comparisonTable: {
      title: 'Comparison: Government of India Act 1919 vs Government of India Act 1935',
      col1Header: 'GOI Act 1919 (Mont-Ford)',
      col2Header: 'GOI Act 1935',
      rows: [
        { feature: 'Provincial Governance', col1Val: 'Dyarchy (Transferred & Reserved subjects)', col2Val: 'Provincial Autonomy (Abolished provincial dyarchy)' },
        { feature: 'Central Governance', col1Val: 'No Dyarchy; Unitary control with bicameral legislature', col2Val: 'Envisaged Dyarchy at the Centre (Never implemented)' },
        { feature: 'Franchise Coverage', col1Val: 'Extremely limited (~10% based on property, tax, education)', col2Val: 'Extended to ~14% of the population; women and workers included' },
        { feature: 'Judicial Organ', col1Val: 'No Federal Court at Apex', col2Val: 'Established Federal Court of India (1937)' },
        { feature: 'Division of Subjects', col1Val: 'Central and Provincial Subjects list', col2Val: 'Threefold distribution: Federal, Provincial, and Concurrent lists' },
      ],
    },
    mindMapNodes: [
      { id: 'm1', title: 'Phase I: Company Rule (1773-1858)', subitems: ['Regulating Act 1773', 'Pitt\'s India Act 1784', 'Charter Act 1813', 'Charter Act 1833', 'Charter Act 1853'] },
      { id: 'm2', title: 'Phase II: Crown Rule (1858-1947)', subitems: ['Act for Good Governance 1858', 'Indian Councils Acts 1861, 1892, 1909', 'GOI Act 1919', 'GOI Act 1935', 'Indian Independence Act 1947'] },
      { id: 'm3', title: 'Constitutional Legacy Adopted in 1950', subitems: ['Federal Scheme & Governor Office (1935)', 'Bicameralism & Cabinet System (UK/1919)', 'Emergency Provisions & Public Service Commissions (1935)'] },
    ],
    prelimsHighYield: [
      'Which Act introduced open competition for civil services? -> Charter Act 1853 (Macaulay Committee 1854).',
      'Which Act provided for the establishment of a Federal Court? -> GOI Act 1935 (set up in 1937).',
      'Under which Act did the Governor General become the Viceroy? -> Government of India Act 1858.',
      'Which Act introduced bicameralism at the Central Legislature? -> Government of India Act 1919.',
      'Which Act abolished the commercial monopoly of the East India Company completely? -> Charter Act 1833.',
    ],
    mainsAnalyticalPoints: [
      'Colonial Continuities: The structural continuity of the District Collectorate, CrPC, IPC, Police Act 1861, and All-India Services in post-independent India.',
      'Instrument of Instructions: The Directive Principles of State Policy (DPSPs) in Part IV are conceptually identical to the "Instrument of Instructions" issued to the Governors under the GOI Act 1935.',
      'Federal Distortion: The strong unitary tilt of Indian federalism (Governor\'s discretionary powers, Article 356) owes its institutional blueprint to the colonial center-heavy architecture.',
    ],
    keyArticlesAndCases: [
      { reference: 'Article 372 of Constitution', summary: 'Continuance in force of existing pre-constitutional laws until altered or repealed by competent legislature.' },
      { reference: 'Article 395 of Constitution', summary: 'Repealed the Indian Independence Act 1947 and the Government of India Act 1935, marking constitutional sovereignty.' },
    ],
    lastMinuteChecklist: [
      'Review table comparing 1919 vs 1935 Acts before Prelims examination.',
      'Memorise Macaulay Committee (1854), Lee Commission (1923), and Simon Commission (1927).',
      'Understand how Residuary powers were allocated to the Viceroy under the 1935 Act versus Parliament under Article 248 today.',
    ],
  },
};

// ==========================================
// SEED DATA: QUESTIONS (PYQs & MCQs)
// ==========================================
export const SEED_QUESTIONS: CourseQuestion[] = [
  // Prelims PYQs
  {
    id: 'q-pre-2021-1',
    lessonId: 'lesson-pol-101',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    type: 'prelims_pyq',
    year: 2021,
    examStage: 'Prelims',
    subtopicTag: 'Historical Underpinnings',
    question:
      'In the context of Indian history, the principle of "Dyarchy (diarchy)" refers to which of the following?',
    options: [
      'Division of the central legislature into two houses.',
      'Introduction of double government i.e., Central and State governments.',
      'Having two sets of rulers; one in London and another in Delhi.',
      'Division of the subjects delegated to the provinces into two categories.',
    ],
    correctOptionIndex: 3,
    explanation:
      'Dyarchy (derived from Greek "di-arche" meaning double rule) was introduced by the Government of India Act 1919 in the provincial executive. The provincial subjects of administration were divided into two categories: "Transferred" subjects (administered by the Governor with the advice of elected ministers responsible to the Legislative Council) and "Reserved" subjects (administered by the Governor and his Executive Council without being responsible to the legislature). Therefore, Option (d) is correct.',
  },
  {
    id: 'q-pre-2015-1',
    lessonId: 'lesson-pol-101',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    type: 'prelims_pyq',
    year: 2015,
    examStage: 'Prelims',
    subtopicTag: 'Historical Underpinnings',
    question:
      'The Government of India Act of 1919 clearly defined which of the following?',
    options: [
      'The separation of power between the judiciary and the legislature.',
      'The jurisdiction of the central and provincial governments.',
      'The powers of the Secretary of State for India and the Viceroy.',
      'None of the above.',
    ],
    correctOptionIndex: 1,
    explanation:
      'The Government of India Act of 1919 demarcated and separated the central and provincial subjects by relaxing the central control over the provinces. The central and provincial legislatures were authorised to make laws on their respective list of subjects. Hence, Option (b) is the correct answer.',
  },
  {
    id: 'q-pre-2012-1',
    lessonId: 'lesson-pol-101',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    type: 'prelims_pyq',
    year: 2012,
    examStage: 'Prelims',
    subtopicTag: 'Charter Acts',
    question:
      'Consider the following statements regarding the Charter Act of 1833:\n1. It ended the activities of the East India Company as a commercial body, which became a purely administrative body.\n2. It deprived the Governor of Bombay and Madras of their legislative powers.\nWhich of the statements given above is/are correct?',
    options: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
    correctOptionIndex: 2,
    explanation:
      'Statement 1 is correct: The Charter Act of 1833 ended the activities of the East India Company as a commercial body, transforming it into an exclusively administrative body. Statement 2 is also correct: It deprived the Governor of Bombay and Madras of their legislative powers, conferring exclusive legislative powers for entire British India on the Governor-General of India. Thus, Both 1 and 2 are correct.',
  },

  // Mains PYQs
  {
    id: 'q-mains-2022-1',
    lessonId: 'lesson-pol-101',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    type: 'mains_pyq',
    year: 2022,
    examStage: 'Mains',
    marks: 10,
    wordLimit: 150,
    directiveWord: 'Critically Analyse',
    suggestedTimeMinutes: 7,
    subtopicTag: 'Constitutional Architecture',
    question:
      '"While the Government of India Act 1935 formed the structural blueprint of the Indian Constitution, the ideological spirit was decidedly homegrown." Critically analyse.',
    explanation:
      'A complete answer requires contrasting the administrative institutional skeleton borrowed from the 1935 Act (Federal Scheme, Office of Governor, Emergency, Judiciary) against the transformative, egalitarian, and rights-based ethos derived from the Indian National Movement (Fundamental Rights, Universal Adult Suffrage, Abolition of Untouchability, DPSPs).',
    modelAnswer: {
      introduction:
        'Dr. B.R. Ambedkar famously remarked in the Constituent Assembly that there is nothing to be ashamed of in borrowing from the Government of India Act 1935 to frame the administrative machinery of the Indian Republic. However, while the structural scaffolding was borrowed, the philosophical soul of the Constitution was an organic outcome of India\'s anti-colonial struggle.',
      bodyDimensions: [
        {
          heading: '1. The 1935 Act as the Structural Blueprint',
          points: [
            'Administrative continuity: Threefold distribution of powers into Union, State, and Concurrent lists (Articles 245-248).',
            'Institutional design: Office of the Governor, Federal Court transition to Supreme Court (Art 124), Public Service Commissions (UPSC/SPSC).',
            'Emergency provisions: Articles 352, 356, and 360 directly replicate Sections 93 and 102 of the 1935 Act.',
          ],
        },
        {
          heading: '2. Homegrown Ideological Departures & Democratic Ethos',
          points: [
            'Universal Adult Suffrage (Art 326): In stark contrast to the restricted property-based franchise (~14%) under colonial rule, independent India enfranchised every adult citizen immediately.',
            'Fundamental Rights & Justice: Part III created justiciable fundamental rights against the State (Art 12-35), explicitly absent in the colonial statute.',
            'Socio-Economic Democracy (Part IV): Transformative mandate through DPSPs to dismantle caste barriers, alleviate poverty, and ensure welfare statehood.',
            'Sovereignty vs Imperial Subjugation: The 1935 Act drew legitimacy from the British Parliament; the 1950 Constitution is rooted in popular sovereignty: "We, the People".',
          ],
        },
      ],
      diagramRepresentation: 'Flowchart: Structural Conduit (1935 Act) + Transformative Ideology (National Movement) -> Living Democratic Constitution 1950',
      conclusion:
        'To conclude, the Indian Constitution is not a mere cut-and-paste replica of colonial administrative statutes. By infusing liberal constitutionalism, civic republicanism, and egalitarian social engineering into an established administrative vessel, the framers created a transformative charter for independent India.',
      evaluationRubric: [
        { criteria: 'Contextual Intro & Direct Address', weightage: '2 Marks', checklist: 'Acknowledged Dr. Ambedkar\'s perspective and framed both structural vs ideological tension.' },
        { criteria: 'Structural Continuity (1935 Blueprint)', weightage: '3 Marks', checklist: 'Cited federal lists, governor office, emergency powers, and administrative mechanisms.' },
        { criteria: 'Ideological Divergence (Homegrown Ethos)', weightage: '3 Marks', checklist: 'Demonstrated Universal franchise, Part III, Part IV, sovereignty, and caste annihilation.' },
        { criteria: 'Balanced Analytical Conclusion', weightage: '2 Marks', checklist: 'Synthesised how borrowed structure served transformative social justice goals.' },
      ],
    },
  },

  // Topic-Wise MCQs
  {
    id: 'q-mcq-1',
    lessonId: 'lesson-pol-101',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    type: 'topic_mcq',
    examStage: 'Prelims',
    subtopicTag: 'Morley-Minto Reforms',
    question:
      'Which among the following was the FIRST statute to associate Indians with the executive councils of the Viceroy and Governors?',
    options: [
      'Indian Councils Act 1861',
      'Indian Councils Act 1892',
      'Indian Councils Act 1909',
      'Government of India Act 1919',
    ],
    correctOptionIndex: 2,
    explanation:
      'The Indian Councils Act 1909 provided for the first time for the association of Indians with the executive councils of the Viceroy and Governors. Satyendra Prasad Sinha became the first Indian to join the Viceroy\'s Executive Council as the Law Member.',
  },
  {
    id: 'q-mcq-2',
    lessonId: 'lesson-pol-101',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    type: 'topic_mcq',
    examStage: 'Prelims',
    subtopicTag: '1935 Federal Scheme',
    question:
      'Under the Government of India Act 1935, the Residuary Powers of legislation were vested in which authority?',
    options: [
      'Federal Legislature',
      'Provincial Legislature',
      'Governor-General / Viceroy',
      'Secretary of State for India',
    ],
    correctOptionIndex: 2,
    explanation:
      'Under the Government of India Act 1935, legislative powers were distributed among Federal, Provincial, and Concurrent Lists. The Residuary legislative powers were vested in the Governor-General, who could in his discretion allocate them to either the Federal or Provincial legislature. Contrast this with Article 248 of the modern Indian Constitution, where residuary powers vest in Parliament.',
  },

  // Practice Test Items
  {
    id: 'q-test-1',
    lessonId: 'lesson-pol-101',
    subjectId: 'subj-gs2-polity',
    paperId: 'paper-gs2',
    type: 'practice_test',
    examStage: 'Prelims',
    subtopicTag: 'Consolidated Evaluation',
    question:
      'With reference to the Indian Councils Act of 1861, consider the following statements:\n1. It initiated the process of decentralisation by restoring legislative powers to the Bombay and Madras Presidencies.\n2. It empowered the Viceroy to issue ordinances during an emergency without the concurrence of the legislative council.\n3. It introduced separate electorates for Muslims in the Central Legislature.\nWhich of the statements given above are correct?',
    options: ['1 and 2 only', '2 and 3 only', '1 and 3 only', '1, 2 and 3'],
    correctOptionIndex: 0,
    explanation:
      'Statement 1 is correct: The 1861 Act initiated the process of decentralisation by restoring the legislative powers to Bombay and Madras Presidencies. Statement 2 is correct: It empowered the Viceroy to issue ordinances during an emergency without the concurrence of the legislative council, with a life of six months. Statement 3 is incorrect: Separate electorates for Muslims were introduced by the Indian Councils Act 1909 (Morley-Minto Reforms), not 1861. Hence, 1 and 2 only is the correct answer.',
  },
];

// Initial Progress
export const INITIAL_PROGRESS: StudentCourseProgress = {
  completedLessonIds: ['lesson-pol-101'],
  lessonVideoPosition: {
    'lesson-pol-101': 1420, // 23 mins 40 secs
  },
  studyMaterialProgress: {
    'lesson-pol-101': 75,
  },
  bookmarkedQuestionIds: ['q-pre-2021-1', 'q-mains-2022-1'],
  mcqAttempts: {
    'q-mcq-1': {
      selectedIndex: 2,
      isCorrect: true,
      timestamp: new Date().toISOString(),
    },
  },
  submissions: {},
  personalNotes: {
    'lesson-pol-101': `# Aspirant Personal Notes: Regulating Act 1773 to 1947\n\n- Key distinction: Board of Control (political affairs) vs Court of Directors (commercial affairs) introduced in Pitt's India Act 1784.\n- Macaulay Committee 1854 was the catalyst for the competitive civil services open exam.\n- Crucial for GS-2 Mains: Nearly 60% of 1950 Indian Constitution administrative structure stems directly from the Government of India Act 1935.\n- Check Kesavananda Bharati case timeline regarding Preamble amendability.\n- Remember: Provincial autonomy was operationalized between 1937 and 1939.`,
  },
};

// ==========================================
// COURSE SERVICE IMPLEMENTATION
// ==========================================
export class CourseStorageService {
  private static syncTimer: ReturnType<typeof setTimeout> | null = null;
  private static progressTimer: ReturnType<typeof setTimeout> | null = null;

  public static async hydrateFromBackend(): Promise<void> {
    try {
      const res = await apiClient.get<{ success: boolean; data: any }>('/courses/bundle');
      const data = res?.data;
      if (!data) return;
      if (Array.isArray(data.papers) && data.papers.length > 0) {
        localStorage.setItem(STORAGE_KEY_PAPERS, JSON.stringify(data.papers));
      }
      if (Array.isArray(data.subjects) && data.subjects.length > 0) {
        localStorage.setItem(STORAGE_KEY_SUBJECTS, JSON.stringify(data.subjects));
      }
      if (Array.isArray(data.topics) && data.topics.length > 0) {
        localStorage.setItem(STORAGE_KEY_TOPICS, JSON.stringify(data.topics));
      }
      if (Array.isArray(data.lessons) && data.lessons.length > 0) {
        localStorage.setItem(STORAGE_KEY_LESSONS, JSON.stringify(data.lessons));
      }
      if (data.materials && Object.keys(data.materials).length > 0) {
        localStorage.setItem(STORAGE_KEY_MATERIALS, JSON.stringify(data.materials));
      }
      if (data.revisionNotes && Object.keys(data.revisionNotes).length > 0) {
        localStorage.setItem(STORAGE_KEY_REVISION_NOTES, JSON.stringify(data.revisionNotes));
      }
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        localStorage.setItem(STORAGE_KEY_QUESTIONS, JSON.stringify(data.questions));
      }
      if (data.progress) {
        localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(data.progress));
      }
    } catch {
      // Backend optional in offline/local mode
    }
  }

  private static scheduleCourseSync(): void {
    if (this.syncTimer) clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => {
      const readJson = (key: string, fallback: any) => {
        try {
          const raw = localStorage.getItem(key);
          return raw ? JSON.parse(raw) : fallback;
        } catch {
          return fallback;
        }
      };
      apiClient
        .put('/courses/sync', {
          papers: this.getPapers(),
          subjects: this.getSubjects(),
          topics: this.getTopics(),
          lessons: this.getLessons(),
          materials: readJson(STORAGE_KEY_MATERIALS, SEED_STUDY_MATERIALS),
          revisionNotes: readJson(STORAGE_KEY_REVISION_NOTES, SEED_REVISION_NOTES),
          questions: this.getQuestions(),
        })
        .catch(() => {});
    }, 500);
  }

  private static scheduleProgressSync(): void {
    if (this.progressTimer) clearTimeout(this.progressTimer);
    this.progressTimer = setTimeout(() => {
      apiClient
        .put('/courses/progress', {
          progress: this.getStudentProgress(),
        })
        .catch(() => {});
    }, 500);
  }

  // --- PAPERS ---
  public static getPapers(): CoursePaper[] {
    const raw = localStorage.getItem(STORAGE_KEY_PAPERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_PAPERS, JSON.stringify(SEED_PAPERS));
      return SEED_PAPERS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_PAPERS;
    }
  }

  public static savePapers(papers: CoursePaper[]): void {
    localStorage.setItem(STORAGE_KEY_PAPERS, JSON.stringify(papers));
    this.scheduleCourseSync();
  }

  public static getPaperById(id: string): CoursePaper | undefined {
    return this.getPapers().find((p) => p.id === id);
  }

  public static updatePaper(updated: CoursePaper): void {
    const papers = this.getPapers();
    const idx = papers.findIndex((p) => p.id === updated.id);
    if (idx !== -1) {
      papers[idx] = updated;
    } else {
      papers.push(updated);
    }
    this.savePapers(papers);
  }

  // --- SUBJECTS ---
  public static getSubjects(): CourseSubject[] {
    const raw = localStorage.getItem(STORAGE_KEY_SUBJECTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_SUBJECTS, JSON.stringify(SEED_SUBJECTS));
      return SEED_SUBJECTS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_SUBJECTS;
    }
  }

  public static saveSubjects(subjects: CourseSubject[]): void {
    localStorage.setItem(STORAGE_KEY_SUBJECTS, JSON.stringify(subjects));
    this.scheduleCourseSync();
  }

  public static getSubjectsByPaper(paperId: string): CourseSubject[] {
    return this.getSubjects().filter((s) => s.paperId === paperId && s.status !== 'archived');
  }

  public static getSubjectById(id: string): CourseSubject | undefined {
    return this.getSubjects().find((s) => s.id === id);
  }

  public static updateSubject(updated: CourseSubject): void {
    const subjects = this.getSubjects();
    const idx = subjects.findIndex((s) => s.id === updated.id);
    if (idx !== -1) {
      subjects[idx] = updated;
    } else {
      subjects.push(updated);
    }
    this.saveSubjects(subjects);
  }

  // --- TOPICS ---
  public static getTopics(): CourseTopic[] {
    const raw = localStorage.getItem(STORAGE_KEY_TOPICS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_TOPICS, JSON.stringify(SEED_TOPICS));
      return SEED_TOPICS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_TOPICS;
    }
  }

  public static saveTopics(topics: CourseTopic[]): void {
    localStorage.setItem(STORAGE_KEY_TOPICS, JSON.stringify(topics));
    this.scheduleCourseSync();
  }

  public static getTopicsBySubject(subjectId: string): CourseTopic[] {
    return this.getTopics()
      .filter((t) => t.subjectId === subjectId && t.status !== 'archived')
      .sort((a, b) => a.order - b.order);
  }

  public static updateTopic(updated: CourseTopic): void {
    const topics = this.getTopics();
    const idx = topics.findIndex((t) => t.id === updated.id);
    if (idx !== -1) {
      topics[idx] = updated;
    } else {
      topics.push(updated);
    }
    this.saveTopics(topics);
  }

  // --- LESSONS ---
  public static getLessons(): CourseLesson[] {
    const raw = localStorage.getItem(STORAGE_KEY_LESSONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_LESSONS, JSON.stringify(SEED_LESSONS));
      return SEED_LESSONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_LESSONS;
    }
  }

  public static saveLessons(lessons: CourseLesson[]): void {
    localStorage.setItem(STORAGE_KEY_LESSONS, JSON.stringify(lessons));
    this.scheduleCourseSync();
  }

  public static getLessonsByTopic(topicId: string): CourseLesson[] {
    return this.getLessons()
      .filter((l) => l.topicId === topicId && l.status !== 'archived')
      .sort((a, b) => a.order - b.order);
  }

  public static getLessonsBySubject(subjectId: string): CourseLesson[] {
    return this.getLessons()
      .filter((l) => l.subjectId === subjectId && l.status !== 'archived')
      .sort((a, b) => a.order - b.order);
  }

  public static getLessonById(id: string): CourseLesson | undefined {
    return this.getLessons().find((l) => l.id === id);
  }

  public static updateLesson(updated: CourseLesson): void {
    const lessons = this.getLessons();
    const idx = lessons.findIndex((l) => l.id === updated.id);
    if (idx !== -1) {
      lessons[idx] = updated;
    } else {
      lessons.push(updated);
    }
    this.saveLessons(lessons);
  }

  // --- STUDY MATERIAL ---
  public static getStudyMaterial(lessonId: string): CourseStudyMaterial | null {
    const raw = localStorage.getItem(STORAGE_KEY_MATERIALS);
    let map: Record<string, CourseStudyMaterial> = SEED_STUDY_MATERIALS;
    if (raw) {
      try {
        map = { ...SEED_STUDY_MATERIALS, ...JSON.parse(raw) };
      } catch {}
    }
    return map[lessonId] || map['lesson-pol-101'] || null;
  }

  public static saveStudyMaterial(material: CourseStudyMaterial): void {
    const raw = localStorage.getItem(STORAGE_KEY_MATERIALS);
    let map: Record<string, CourseStudyMaterial> = SEED_STUDY_MATERIALS;
    if (raw) {
      try {
        map = JSON.parse(raw);
      } catch {}
    }
    map[material.lessonId] = material;
    localStorage.setItem(STORAGE_KEY_MATERIALS, JSON.stringify(map));
    this.scheduleCourseSync();
  }

  // --- REVISION NOTES ---
  public static getRevisionNotes(lessonId: string): CourseRevisionNotes | null {
    const raw = localStorage.getItem(STORAGE_KEY_REVISION_NOTES);
    let map: Record<string, CourseRevisionNotes> = SEED_REVISION_NOTES;
    if (raw) {
      try {
        map = { ...SEED_REVISION_NOTES, ...JSON.parse(raw) };
      } catch {}
    }
    return map[lessonId] || map['lesson-pol-101'] || null;
  }

  public static saveRevisionNotes(notes: CourseRevisionNotes): void {
    const raw = localStorage.getItem(STORAGE_KEY_REVISION_NOTES);
    let map: Record<string, CourseRevisionNotes> = SEED_REVISION_NOTES;
    if (raw) {
      try {
        map = JSON.parse(raw);
      } catch {}
    }
    map[notes.lessonId] = notes;
    localStorage.setItem(STORAGE_KEY_REVISION_NOTES, JSON.stringify(map));
    this.scheduleCourseSync();
  }

  // --- QUESTIONS (PYQs & MCQs) ---
  public static getQuestions(): CourseQuestion[] {
    const raw = localStorage.getItem(STORAGE_KEY_QUESTIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_QUESTIONS, JSON.stringify(SEED_QUESTIONS));
      return SEED_QUESTIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_QUESTIONS;
    }
  }

  public static getQuestionsByLesson(lessonId: string): CourseQuestion[] {
    return this.getQuestions().filter((q) => q.lessonId === lessonId || q.lessonId === 'lesson-pol-101');
  }

  public static saveQuestions(questions: CourseQuestion[]): void {
    localStorage.setItem(STORAGE_KEY_QUESTIONS, JSON.stringify(questions));
    this.scheduleCourseSync();
  }

  // --- STUDENT PROGRESS & SUBMISSIONS ---
  public static getStudentProgress(): StudentCourseProgress {
    const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(INITIAL_PROGRESS));
      return INITIAL_PROGRESS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_PROGRESS;
    }
  }

  public static saveStudentProgress(progress: StudentCourseProgress): void {
    localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(progress));
    this.scheduleProgressSync();
  }

  public static toggleLessonCompleted(lessonId: string): boolean {
    const prog = this.getStudentProgress();
    const isCompleted = prog.completedLessonIds.includes(lessonId);
    if (isCompleted) {
      prog.completedLessonIds = prog.completedLessonIds.filter((id) => id !== lessonId);
    } else {
      prog.completedLessonIds.push(lessonId);
    }
    this.saveStudentProgress(prog);
    return !isCompleted;
  }

  public static setVideoPosition(lessonId: string, seconds: number): void {
    const prog = this.getStudentProgress();
    prog.lessonVideoPosition[lessonId] = seconds;
    this.saveStudentProgress(prog);
  }

  public static toggleBookmarkQuestion(questionId: string): boolean {
    const prog = this.getStudentProgress();
    const isBookmarked = prog.bookmarkedQuestionIds.includes(questionId);
    if (isBookmarked) {
      prog.bookmarkedQuestionIds = prog.bookmarkedQuestionIds.filter((id) => id !== questionId);
    } else {
      prog.bookmarkedQuestionIds.push(questionId);
    }
    this.saveStudentProgress(prog);
    return !isBookmarked;
  }

  public static recordMcqAttempt(questionId: string, selectedIndex: number, isCorrect: boolean): void {
    const prog = this.getStudentProgress();
    prog.mcqAttempts[questionId] = {
      selectedIndex,
      isCorrect,
      timestamp: new Date().toISOString(),
    };
    this.saveStudentProgress(prog);
  }

  public static saveAnswerSubmission(submission: AnswerSubmission): void {
    const prog = this.getStudentProgress();
    prog.submissions[submission.questionId] = submission;
    this.saveStudentProgress(prog);
  }

  // --- PERSONAL STUDENT NOTES ---
  public static getPersonalNotes(lessonId: string): string {
    const prog = this.getStudentProgress();
    return prog.personalNotes?.[lessonId] || '';
  }

  public static savePersonalNotes(lessonId: string, notes: string): void {
    const prog = this.getStudentProgress();
    if (!prog.personalNotes) {
      prog.personalNotes = {};
    }
    prog.personalNotes[lessonId] = notes;
    this.saveStudentProgress(prog);
  }

  // --- DEPENDENCY CHECK & DELETION SAFETY ---
  public static checkPaperDeletionSafety(paperId: string): {
    canHardDelete: boolean;
    reason?: string;
    subjectsCount: number;
    lessonsCount: number;
  } {
    const subjects = this.getSubjects().filter((s) => s.paperId === paperId && s.status !== 'archived');
    const lessons = this.getLessons().filter((l) => l.paperId === paperId && l.status !== 'archived');
    if (subjects.length > 0 || lessons.length > 0) {
      return {
        canHardDelete: false,
        reason: `Paper contains ${subjects.length} active subject(s) and ${lessons.length} lesson(s). Archiving is recommended to protect student records.`,
        subjectsCount: subjects.length,
        lessonsCount: lessons.length,
      };
    }
    return { canHardDelete: true, subjectsCount: 0, lessonsCount: 0 };
  }

  public static checkSubjectDeletionSafety(subjectId: string): {
    canHardDelete: boolean;
    reason?: string;
    lessonsCount: number;
    topicsCount: number;
  } {
    const topics = this.getTopicsBySubject(subjectId);
    const lessons = this.getLessonsBySubject(subjectId);
    const progress = this.getStudentProgress();
    const hasStudentProgress = lessons.some((l) => progress.completedLessonIds.includes(l.id));

    if (topics.length > 0 || lessons.length > 0 || hasStudentProgress) {
      return {
        canHardDelete: false,
        reason: `Subject contains ${topics.length} topic(s), ${lessons.length} lesson(s), and student completion progress. Use Soft Delete / Archiving to preserve history.`,
        lessonsCount: lessons.length,
        topicsCount: topics.length,
      };
    }
    return { canHardDelete: true, lessonsCount: 0, topicsCount: 0 };
  }

  public static archiveSubject(subjectId: string): void {
    const subjects = this.getSubjects();
    const idx = subjects.findIndex((s) => s.id === subjectId);
    if (idx !== -1) {
      subjects[idx].status = 'archived';
      this.saveSubjects(subjects);
    }
  }

  public static archiveLesson(lessonId: string): void {
    const lessons = this.getLessons();
    const idx = lessons.findIndex((l) => l.id === lessonId);
    if (idx !== -1) {
      lessons[idx].status = 'archived';
      this.saveLessons(lessons);
    }
  }

  public static resetToDefaultSeeds(): void {
    localStorage.removeItem(STORAGE_KEY_PAPERS);
    localStorage.removeItem(STORAGE_KEY_SUBJECTS);
    localStorage.removeItem(STORAGE_KEY_TOPICS);
    localStorage.removeItem(STORAGE_KEY_LESSONS);
    localStorage.removeItem(STORAGE_KEY_MATERIALS);
    localStorage.removeItem(STORAGE_KEY_REVISION_NOTES);
    localStorage.removeItem(STORAGE_KEY_QUESTIONS);
    localStorage.removeItem(STORAGE_KEY_PROGRESS);
  }
}
