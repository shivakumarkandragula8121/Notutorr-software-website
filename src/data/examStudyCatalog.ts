import { ExamId } from '../types/examination';
import { CustomPlanDraft } from '../types/myPlan';

export interface OfficialSyllabusPaper {
  id: string;
  paperCode: string;
  title: string;
  stage: 'Prelims' | 'Mains' | 'Qualifying';
  marks: string;
  duration: string;
  topics: string[];
}

export interface OfficialExamSyllabusCatalog {
  examId: ExamId;
  examTitle: string;
  verifiedStatus: 'Verified Reference Blueprint' | 'Admin Verified Official Syllabus';
  subjects: string[];
  chaptersBySubject: Record<string, string[]>;
  prelimsPapers: OfficialSyllabusPaper[];
  mainsPapers: OfficialSyllabusPaper[];
  strategyPillars: Array<{
    title: string;
    subtitle: string;
    bullets: string[];
  }>;
  notificationsSeed: Array<{
    id: string;
    title: string;
    date: string;
    stage: string;
    summary: string;
  }>;
}

export const APPSC_SYLLABUS_CATALOG: OfficialExamSyllabusCatalog = {
  examId: 'APPSC_GROUP_1',
  examTitle: 'APPSC Group I Services',
  verifiedStatus: 'Verified Reference Blueprint',
  subjects: [
    'General Studies & Mental Ability',
    'Andhra Pradesh History & Culture',
    'Andhra Pradesh Geography',
    'Andhra Pradesh Economy & Budget',
    'Andhra Pradesh Polity & Administration',
    'Indian Polity & Constitution',
    'Indian History & National Movement',
    'Indian Economy & Planning',
    'Science, Technology & Environment',
    'General Essay',
    'Qualifying Papers (Telugu & English)',
    'Current Affairs (National, International & AP)',
  ],
  chaptersBySubject: {
    'General Studies & Mental Ability': [
      'Logical Reasoning & Analytical Ability',
      'Data Interpretation & Quantitative Aptitude',
      'General Mental Ability & Administrative Reasoning',
      'Space, Defence & Emerging Technology',
    ],
    'Andhra Pradesh History & Culture': [
      'Pre-Historic Cultures, Satavahanas & Ikshvakus',
      'Vishnukundins, Eastern Chalukyas & Kakatiyas',
      'Vijayanagara Empire & Reddi Kingdoms in Coastal Andhra',
      'British Conquest, Freedom Struggle in Andhra & Library Movement',
      'Andhra Movement, Potti Sriramulu & Formation of Andhra Pradesh',
      'AP Bifurcation Act 2014 & Socio-Cultural Heritage',
    ],
    'Andhra Pradesh Geography': [
      'Physiographic Divisions: Coastal Plains, Eastern Ghats & Rayalaseema',
      'Drainage Systems: Godavari, Krishna, Pennar & Inter-linking Projects',
      'Soils, Forests, Agro-Climatic Zones & Mineral Wealth of AP',
      'Ports, Industrial Corridors, Urbanization & Disaster Resilience',
    ],
    'Andhra Pradesh Economy & Budget': [
      'GSDP Composition, Growth Trends & NITI Aayog Indicators',
      'AP State Budget & Socio-Economic Survey Highlights',
      'Agriculture, Irrigation Projects (Polavaram) & Allied Sectors',
      'Industrial Policy, Visakhapatnam-Chennai Corridor & MSMEs',
      'State Welfare Schemes, Rural Development & Fiscal Federalism',
    ],
    'Andhra Pradesh Polity & Administration': [
      'State Executive, Governor, Council of Ministers & Secretariat',
      'AP Legislative Assembly & Legislative Council Functioning',
      'District Administration, Grama/Ward Sachivalayam & Local Bodies',
      'Panchayati Raj, PESA in Scheduled Areas & Urban Governance',
    ],
    'Indian Polity & Constitution': [
      'Constitutional Framework, Fundamental Rights & DPSPs',
      'Parliament, Union Executive & Judiciary',
      'Centre-State Relations, Finance Commission & Constitutional Bodies',
    ],
    'Indian History & National Movement': [
      'Ancient & Medieval Indian Heritage Highlights',
      '1857 Revolt & Social-Religious Reform Movements',
      'Indian National Movement & Gandhian Era (1905–1947)',
    ],
    'Indian Economy & Planning': [
      'National Income, Monetary & Fiscal Policy, Union Budget',
      'Inclusive Growth, Poverty Alleviation & Banking Reforms',
      'Balance of Payments, WTO & Infrastructure Financing',
    ],
    'Science, Technology & Environment': [
      'ISRO Space Missions, Biotechnology, AI & Cybersecurity',
      'Biodiversity Conservation, Eastern Ghats Ecology & Climate Change',
      'Disaster Management: Cyclones & Coastal Flood Preparedness in AP',
    ],
    'General Essay': [
      'Socio-Economic & AP Development Essays',
      'Governance, Ethics, Federalism & Contemporary Policy Essays',
    ],
    'Qualifying Papers (Telugu & English)': [
      'General Telugu: Precis, Comprehension, Grammar & Essay',
      'General English: Reading, Letter Writing, Précis & Grammar',
    ],
    'Current Affairs (National, International & AP)': [
      'Andhra Pradesh Government Policies, Flagship Schemes & Reports',
      'National Policy, Union Schemes & International Relations',
    ],
  },
  prelimsPapers: [
    {
      id: 'appsc-prelims-p1',
      paperCode: 'Screening Paper I',
      title: 'History, Constitution, Economy & Geography',
      stage: 'Prelims',
      marks: '120 Marks · 120 Questions',
      duration: '120 Minutes',
      topics: [
        'Indian History & Culture with focus on Andhra Pradesh Heritage',
        'Constitution, Indian Polity, Governance & AP Administration',
        'Indian & Andhra Pradesh Economy, State Budget & Planning',
        'Physical, Social & Economic Geography of India & Andhra Pradesh',
      ],
    },
    {
      id: 'appsc-prelims-p2',
      paperCode: 'Screening Paper II',
      title: 'General Aptitude, Science & Technology & Current Affairs',
      stage: 'Prelims',
      marks: '120 Marks · 120 Questions',
      duration: '120 Minutes',
      topics: [
        'General Mental Ability, Administrative & Psychological Aptitude, Quantitative & Data Interpretation',
        'Science & Technology, ICT, Space & Environment / Disaster Management',
        'Current Events of Regional (AP), National & International Importance',
      ],
    },
  ],
  mainsPapers: [
    {
      id: 'appsc-mains-qual-telugu',
      paperCode: 'Qualifying Paper',
      title: 'Paper in Telugu (Qualifying)',
      stage: 'Qualifying',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: ['Essay Writing, Précis, Reading Comprehension, Official Correspondence & Grammar'],
    },
    {
      id: 'appsc-mains-qual-english',
      paperCode: 'Qualifying Paper',
      title: 'Paper in English (Qualifying)',
      stage: 'Qualifying',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: ['Essay Writing, Comprehension, Précis, Functional Grammar & Vocabulary'],
    },
    {
      id: 'appsc-mains-p1',
      paperCode: 'Mains Paper I',
      title: 'General Essay',
      stage: 'Mains',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: [
        'Current Affairs, Socio-Political, Socio-Economic, Environmental & Cultural Essays',
        'Andhra Pradesh Regional Development & Governance Themes',
      ],
    },
    {
      id: 'appsc-mains-p2',
      paperCode: 'Mains Paper II',
      title: 'History, Culture & Geography of India and Andhra Pradesh',
      stage: 'Mains',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: [
        'History & Culture of India & Ancient-Medieval-Modern Andhra Pradesh',
        'Geography of India and Andhra Pradesh: Resources, Climate, Rivers & Population',
      ],
    },
    {
      id: 'appsc-mains-p3',
      paperCode: 'Mains Paper III',
      title: 'Polity, Constitution, Governance, Law & Ethics',
      stage: 'Mains',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: [
        'Indian Polity & Constitution, Governance & Public Administration',
        'AP Bifurcation Act Issues, Welfare Legislations, Ethics & Public Service Values',
      ],
    },
    {
      id: 'appsc-mains-p4',
      paperCode: 'Mains Paper IV',
      title: 'Economy & Development of India and Andhra Pradesh',
      stage: 'Mains',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: [
        'Indian Economy Challenges, Planning, Budget & Financial Reforms',
        'Andhra Pradesh Economy, Agriculture, Industrialisation, Ports & Fiscal Policy',
      ],
    },
    {
      id: 'appsc-mains-p5',
      paperCode: 'Mains Paper V',
      title: 'Science & Technology and Environmental Issues',
      stage: 'Mains',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: [
        'Integration of Science & Technology, Energy, Space & Biotechnology',
        'Environmental Pollution, Biodiversity, Sustainable Development & AP Disaster Preparedness',
      ],
    },
  ],
  strategyPillars: [
    {
      title: '1. AP-Specific Integration (35–40% Differentiator)',
      subtitle: 'Pair national GS static texts with AP Socio-Economic Survey, Budget & AP History.',
      bullets: [
        'Prioritize AP History (Satavahanas to 1956 & 2014 Reorganization) alongside Telugu Academy sources.',
        'Compile river projects (Polavaram, Pattiseema), ports, industrial corridors & district data notes.',
      ],
    },
    {
      title: '2. Screening Test Speed & Negative Marking Control',
      subtitle: 'Paper II Aptitude + Current Affairs decides Screening cut-off consistency.',
      bullets: [
        'Practice 45 minutes daily mental ability and data interpretation sets to preserve accuracy under 1/3 penalty.',
        'Maintain separate revision sheets for AP Government schemes and national flagship initiatives.',
      ],
    },
    {
      title: '3. Answer Writing for 150-Mark Descriptive Mains',
      subtitle: 'Structured 15-mark descriptive responses with AP case examples boost Paper I–V.',
      bullets: [
        'Practice Telugu & English qualifying papers early so qualifying cut-offs remain stress-free.',
        'Embed AP socio-economic indicators and Supreme Court/Constitutional benchmarks cleanly in Paper III & IV.',
      ],
    },
  ],
  notificationsSeed: [
    {
      id: 'appsc-notif-1',
      title: 'APPSC Group I Reference Blueprint Activated',
      date: '2026-12-01',
      stage: 'Workspace Ready',
      summary: 'Official APPSC Group I Screening (Papers I & II) and Mains (Qualifying + Papers I–V) planner and practice bank ready.',
    },
  ],
};

export const TGPSC_SYLLABUS_CATALOG: OfficialExamSyllabusCatalog = {
  examId: 'TGPSC_GROUP_1',
  examTitle: 'TGPSC Group I Services',
  verifiedStatus: 'Verified Reference Blueprint',
  subjects: [
    'Telangana History and Movement',
    'Telangana Economy & Development',
    'Telangana Geography',
    'Telangana Society, Culture & Heritage',
    'Telangana Polity, Governance & Schemes',
    'General Studies & Mental Ability',
    'Indian Polity, Constitution & Governance',
    'Indian History & National Movement',
    'Indian Economy & Planning',
    'Science, Technology & Data Interpretation',
    'Environment & Disaster Management',
    'General Essay',
    'Qualifying General English',
    'Current Affairs (National, International & Telangana)',
  ],
  chaptersBySubject: {
    'Telangana History and Movement': [
      'Ancient & Medieval Telangana: Satavahanas, Kakatiyas & Qutb Shahis',
      'Asaf Jahis, Hyderabad State Freedom Struggle & Armed Peasant Movement',
      'Phase I (1948–1970): Mulki Rules, Gentlemen’s Agreement & 1969 Agitation',
      'Phase II (1971–1990): Six-Point Formula, Presidential Order & Regional Disparities',
      'Phase III (1991–2014): Mobilisational Politics, JACs, Srikrishna Committee & State Formation',
    ],
    'Telangana Economy & Development': [
      'Hyderabad State Economy Pre-1956 & Disparities in United AP',
      'Telangana Socio-Economic Outlook & State Budget Analysis',
      'Irrigation Projects (Kaleshwaram, Palamuru-Rangareddy, Mission Kakatiya)',
      'Industrial Policy (TS-iPASS), IT Hub, Pharma & Service Sector Growth',
      'State Welfare Schemes, Land Reforms & Rural Transformation',
    ],
    'Telangana Geography': [
      'Physiography, Deccan Plateau, Soils & Mineral Resources (Singareni)',
      'River Basins: Godavari, Krishna, Musi, Manjeera & Minor Basins',
      'Climate, Rainfall Distribution, Forests & 33 District Profile',
    ],
    'Telangana Society, Culture & Heritage': [
      'Telangana Tribal Communities, Castes, Kinship & Social Structure',
      'Art, Architecture (Ramappa, Thousand Pillar Temple), Festivals (Bathukamma, Bonalu)',
      'Telangana Literature, Poets, Folk Arts & Composite Culture (Ganga-Jamuni Tehzeeb)',
    ],
    'Telangana Polity, Governance & Schemes': [
      'Telangana State Executive, Legislature & District Reorganization (33 Districts)',
      'Panchayati Raj Act 2018, Municipal Administration & Citizen Governance',
      'Key State Policies, Public Service Delivery & Social Empowerment Programs',
    ],
    'General Studies & Mental Ability': [
      'Analytical Ability, Logical Reasoning & Mental Ability',
      'Quantitative Reasoning & Problem Solving',
      'National & International Events and Relations',
    ],
    'Indian Polity, Constitution & Governance': [
      'Indian Constitution, Fundamental Rights, Parliament & Judiciary',
      'Federalism, Constitutional Amendments & Statutory Commissions',
    ],
    'Indian History & National Movement': [
      'Ancient & Medieval India Heritage & Cultural Continuity',
      'Modern Indian History, Social Reforms & Freedom Struggle',
    ],
    'Indian Economy & Planning': [
      'National Income, Growth, Inflation, RBI & Fiscal Policy',
      'Union Budget, NITI Aayog, Agriculture & Infrastructure',
    ],
    'Science, Technology & Data Interpretation': [
      'Modern S&T Applications in Health, Space, IT, AI & Agriculture',
      'Quantitative Data Interpretation: Tables, Graphs, Charts & Decision Making',
    ],
    'Environment & Disaster Management': [
      'Ecology, Biodiversity & Protected Sanctuaries of Telangana',
      'Climate Action, Pollution Control & Urban/Rural Disaster Mitigation',
    ],
    'General Essay': [
      'Telangana Socio-Economic & Governance Essay Themes',
      'National, International & Philosophical Essay Writing',
    ],
    'Qualifying General English': [
      'Reading Comprehension, Précis, Expansion, Official Letters & Grammar',
    ],
    'Current Affairs (National, International & Telangana)': [
      'Telangana Current Affairs, Socio-Economic Outlook & Budget',
      'National & International Current Events & Policy Debates',
    ],
  },
  prelimsPapers: [
    {
      id: 'tgpsc-prelims-gs',
      paperCode: 'Prelims Test',
      title: 'General Studies & Mental Ability (Objective)',
      stage: 'Prelims',
      marks: '150 Marks · 150 Questions',
      duration: '150 Minutes',
      topics: [
        'Current Affairs (Regional Telangana, National & International) + International Relations',
        'General Science, Environment, Biodiversity & Disaster Management',
        'Economic & Social Development of India and Telangana',
        'Physical, Social & Economic Geography of India, World & Telangana',
        'History, Cultural Heritage & Society of India & Telangana',
        'Telangana State Policies, Logical Reasoning, Analytical Ability & Data Interpretation',
      ],
    },
  ],
  mainsPapers: [
    {
      id: 'tgpsc-mains-qual-english',
      paperCode: 'Qualifying Paper',
      title: 'General English (Qualifying)',
      stage: 'Qualifying',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: ['Comprehension, Précis Writing, Letter/Report Writing, Idioms & Grammar'],
    },
    {
      id: 'tgpsc-mains-p1',
      paperCode: 'Mains Paper I',
      title: 'General Essay',
      stage: 'Mains',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: [
        'Section I: Contemporary Social Issues & Economic Growth',
        'Section II: Dynamic Indian Polity, Historical & Cultural Heritage',
        'Section III: Science, Technology, Environment & Education',
      ],
    },
    {
      id: 'tgpsc-mains-p2',
      paperCode: 'Mains Paper II',
      title: 'History, Culture and Geography',
      stage: 'Mains',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: [
        'History and Culture of India (with special reference to Modern India)',
        'History and Cultural Heritage of Telangana (Ancient to Asaf Jahi)',
        'Geography of India and Telangana',
      ],
    },
    {
      id: 'tgpsc-mains-p3',
      paperCode: 'Mains Paper III',
      title: 'Indian Society, Constitution and Governance',
      stage: 'Mains',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: [
        'Indian Society, Structure, Issues & Social Movements (Telangana & India)',
        'Constitution of India: Fundamental Rights, Judiciary & Federalism',
        'Governance, Ethics, Transparency & Public Policy in Telangana',
      ],
    },
    {
      id: 'tgpsc-mains-p4',
      paperCode: 'Mains Paper IV',
      title: 'Economy and Development',
      stage: 'Mains',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: [
        'Indian Economy: Growth, Banking, Fiscal Policy & Sectoral Reforms',
        'Economy of Telangana: Agriculture, Irrigation, Industries & IT',
        'Development and Environmental Problems & Displacement/Rehabilitation',
      ],
    },
    {
      id: 'tgpsc-mains-p5',
      paperCode: 'Mains Paper V',
      title: 'Science & Technology and Data Interpretation',
      stage: 'Mains',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: [
        'Role & Impact of Science & Technology, Energy, Space & Biotechnology',
        'Data Analysis & Interpretation, Logical Reasoning & Problem Solving',
      ],
    },
    {
      id: 'tgpsc-mains-p6',
      paperCode: 'Mains Paper VI',
      title: 'Telangana Movement and State Formation',
      stage: 'Mains',
      marks: '150 Marks',
      duration: '180 Minutes',
      topics: [
        'The Idea of Telangana (1948–1970): Mulki Rules, Gentlemen’s Agreement & 1969 Agitation',
        'Mobilisational Phase (1971–1990): Presidential Order, Naxalbari, Cultural Awakening',
        'Towards Formation of Telangana State (1991–2014): Liberalisation Impact, JACs & AP Reorganisation Act',
      ],
    },
  ],
  strategyPillars: [
    {
      title: '1. Paper VI & Telangana Triad Mastery',
      subtitle: 'Telangana Movement (Paper VI), Telangana Economy & History/Culture drive rank.',
      bullets: [
        'Chronologize 1948–2014 documents, commissions (Girglani, Fazl Ali, Srikrishna) & cultural movements with dates.',
        'Cross-link Telangana Socio-Economic Outlook tables into Paper IV answers.',
      ],
    },
    {
      title: '2. Paper V Data Interpretation + S&T Edge',
      subtitle: 'High-scoring quantitative accuracy separates Top 100 rankers.',
      bullets: [
        'Dedicate 30 mins 4x/week to Data Interpretation tables, ratios, percentage growth & chart inference.',
        'Pair static S&T fundamentals with ISRO/DRDO/biotech missions and Telangana life-sciences ecosystem.',
      ],
    },
    {
      title: '3. Mains Answer Discipline (All 6 Merit Papers)',
      subtitle: 'No Optional Paper means uniform mastery across Papers I–VI.',
      bullets: [
        'Balance static constitutional/economic concepts with grounded 33-district Telangana case examples.',
        'Practice full 3-hour simulations on Essay and Mains Papers I–VI alongside Qualifying English.',
      ],
    },
  ],
  notificationsSeed: [
    {
      id: 'tgpsc-notif-1',
      title: 'TGPSC Group I Reference Blueprint Activated',
      date: '2026-12-01',
      stage: 'Workspace Ready',
      summary: 'Complete TGPSC Group I Prelims and Mains Papers I–VI (including Paper VI Telangana Movement) workspace ready.',
    },
  ],
};

export const EXAM_SYLLABUS_CATALOGS: Record<'APPSC_GROUP_1' | 'TGPSC_GROUP_1', OfficialExamSyllabusCatalog> = {
  APPSC_GROUP_1: APPSC_SYLLABUS_CATALOG,
  TGPSC_GROUP_1: TGPSC_SYLLABUS_CATALOG,
};

export function getExamStudySubjects(examId: ExamId): string[] {
  if (examId === 'APPSC_GROUP_1') return APPSC_SYLLABUS_CATALOG.subjects;
  if (examId === 'TGPSC_GROUP_1') return TGPSC_SYLLABUS_CATALOG.subjects;
  return [];
}

export function buildExam10MonthDraft(examId: ExamId, startDate?: string): CustomPlanDraft | null {
  if (examId === 'UPSC_CSE') return null; // Uses protected existing UPSC builder
  const today = startDate || new Date().toISOString().split('T')[0];
  const catalog = examId === 'APPSC_GROUP_1' ? APPSC_SYLLABUS_CATALOG : TGPSC_SYLLABUS_CATALOG;
  return {
    name:
      examId === 'APPSC_GROUP_1'
        ? 'Notutorr 10-Month (300-Day) Structured APPSC Group I Plan'
        : 'Notutorr 10-Month (300-Day) Structured TGPSC Group I Plan',
    totalDays: 300,
    startDate: today,
    subjects: catalog.subjects.slice(0, 10).map((name) => ({
      id: `subj-${examId.toLowerCase()}-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      name,
      chapters: (catalog.chaptersBySubject[name] || ['Foundation Concepts', 'State-Specific Linkage', 'Revision & Tests']).map(
        (title, idx) => ({
          id: `ch-${examId.toLowerCase()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          title,
          priority: idx < 2 ? ('High' as const) : ('Medium' as const),
          difficulty: 'Medium' as const,
        })
      ),
    })),
    examComponents: ['Prelims', 'Mains', 'Essay'],
  };
}

export interface CombinedOverlapGroup {
  coreTopic: string;
  sharedExams: string;
  upscNote: string;
  stateNote: string;
  avoidDuplicateRule: string;
}

export function getCombinedOverlapMap(pair: 'UPSC_APPSC' | 'UPSC_TGPSC'): {
  pairLabel: string;
  partnerExamId: 'APPSC_GROUP_1' | 'TGPSC_GROUP_1';
  overlappingSubjects: CombinedOverlapGroup[];
  upscOnlyFocus: string[];
  stateOnlyFocus: string[];
} {
  if (pair === 'UPSC_APPSC') {
    return {
      pairLabel: 'UPSC Civil Services + APPSC Group I',
      partnerExamId: 'APPSC_GROUP_1',
      overlappingSubjects: [
        {
          coreTopic: 'Indian Polity & Constitution',
          sharedExams: 'UPSC GS-2 & APPSC Screening I / Mains III',
          upscNote: 'Federalism, Parliamentary & SC Judgments',
          stateNote: 'Add State Executive, AP Panchayati Raj & Bifurcation provisions',
          avoidDuplicateRule: 'Study constitutional static core once; log AP Governance as separate APPSC state target',
        },
        {
          coreTopic: 'Modern Indian History & National Movement',
          sharedExams: 'UPSC GS-1 & APPSC Screening I / Mains II',
          upscNote: '1857–1947 National Freedom Movement',
          stateNote: 'Append Andhra Freedom Struggle, Vandemataram & Library Movement',
          avoidDuplicateRule: 'Share National Movement reading slot; tag AP Regional History under APPSC',
        },
        {
          coreTopic: 'Indian Economy & Fiscal Policy',
          sharedExams: 'UPSC GS-3 & APPSC Mains IV',
          upscNote: 'RBI, Union Budget & National Macro Indicators',
          stateNote: 'Add AP State Budget, Socio-Economic Survey, Polavaram & Industrial Corridors',
          avoidDuplicateRule: 'Keep Union Budget shared; track AP State Economy independently',
        },
        {
          coreTopic: 'Indian Geography, Science & Environment',
          sharedExams: 'UPSC GS-1/GS-3 & APPSC Mains II & V',
          upscNote: 'Monsoon, Soil, ISRO Missions & Climate Accords',
          stateNote: 'Add Eastern Ghats, Godavari-Krishna Basins & Cyclone Preparedness',
          avoidDuplicateRule: 'Study Physical Geography/S&T core once; add AP Coastal/District modules separately',
        },
      ],
      upscOnlyFocus: [
        'Geography Optional / Chosen Optional (Paper I & II)',
        'UPSC GS Paper IV Ethics Full Case-Study Framework',
        'World History & International Relations Deep Theory',
      ],
      stateOnlyFocus: [
        'Andhra Pradesh History & Culture (Satavahanas to AP Formation)',
        'AP Economy, Budget & Welfare Schemes',
        'AP Geography, AP Polity & Compulsory Telugu Qualifying Paper',
      ],
    };
  }

  return {
    pairLabel: 'UPSC Civil Services + TGPSC Group I',
    partnerExamId: 'TGPSC_GROUP_1',
    overlappingSubjects: [
      {
        coreTopic: 'Indian Polity, Society & Governance',
        sharedExams: 'UPSC GS-1/GS-2 & TGPSC Mains III',
        upscNote: 'Constitution, Society, Welfare & Constitutional Bodies',
        stateNote: 'Add Telangana Panchayati Raj Act 2018 & 33-District Administration',
        avoidDuplicateRule: 'Study Indian Constitution & Society once; log Telangana Governance separately',
      },
      {
        coreTopic: 'Indian History & Cultural Continuity',
        sharedExams: 'UPSC GS-1 & TGPSC Mains II',
        upscNote: 'Ancient, Medieval & Modern Indian History',
        stateNote: 'Add Satavahanas, Kakatiyas, Qutb Shahis & Asaf Jahi Heritage',
        avoidDuplicateRule: 'Share national history slot; track Telangana regional dynasty studies in TGPSC',
      },
      {
        coreTopic: 'Indian Economy & Development',
        sharedExams: 'UPSC GS-3 & TGPSC Mains IV',
        upscNote: 'Growth, Fiscal Policy & Union Economic Survey',
        stateNote: 'Add Telangana Socio-Economic Outlook, Kaleshwaram, TS-iPASS & Welfare',
        avoidDuplicateRule: 'Complete Union Macro Economy once; track Telangana Budget/Schemes independently',
      },
      {
        coreTopic: 'Science & Technology + Data Interpretation',
        sharedExams: 'UPSC GS-3/CSAT & TGPSC Mains V',
        upscNote: 'ISRO, Biotech, AI, Cybersecurity',
        stateNote: 'Dedicated Quantitative Data Interpretation & Telangana Biotech/IT Ecosystem',
        avoidDuplicateRule: 'Share S&T theory; schedule TGPSC DI descriptive drills separately',
      },
    ],
    upscOnlyFocus: [
      'Geography Optional / Chosen Optional (Paper I & II)',
      'UPSC GS Paper IV Independent Ethics & Case Studies',
      'World History & Deep Geopolitics',
    ],
    stateOnlyFocus: [
      'Paper VI: Telangana Movement & State Formation (1948–2014)',
      'Telangana History, Society, Heritage, Geography & Culture',
      'Telangana Economy, Budget & State Flagship Schemes',
    ],
  };
}
