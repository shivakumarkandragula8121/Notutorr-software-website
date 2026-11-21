// NOTUTORR IAS - Study Plan Service & Persistent Store
import {
  UPSCServiceInfo,
  EligibilityCategory,
  SyllabusItem,
  RoadmapMonth,
  PersonalizedProfile,
  BacklogItem,
  CustomTarget,
  PyqQuestion,
  DirectiveWordGuide,
  TimetableSession,
  StudyPlanMetrics,
} from '../types/studyPlan';

const STORAGE_KEY_ROADMAP = 'notutorr_study_roadmap_completed_topics';
const STORAGE_KEY_PERSONALIZED = 'notutorr_study_personalized_profile';
const STORAGE_KEY_BACKLOGS = 'notutorr_study_backlogs';
const STORAGE_KEY_CUSTOM_TARGETS = 'notutorr_study_custom_targets';
const STORAGE_KEY_PYQ_STATE = 'notutorr_study_pyq_state';
const STORAGE_KEY_TIMETABLE = 'notutorr_study_timetable_sessions';

// 1. OFFICIAL UPSC SERVICES
export const UPSC_SERVICES: UPSCServiceInfo[] = [
  {
    category: 'All India Services',
    services: [
      { code: 'IAS', name: 'Indian Administrative Service', cadre: 'State / Joint Cadres' },
      { code: 'IPS', name: 'Indian Police Service', cadre: 'State / Joint Cadres' },
      { code: 'IFS', name: 'Indian Forest Service', cadre: 'State / Joint Cadres (Recruited via CSE Prelims)' },
    ],
  },
  {
    category: 'Group A Central Services',
    services: [
      { code: 'IFS', name: 'Indian Foreign Service', cadre: 'Ministry of External Affairs' },
      { code: 'IRS (IT)', name: 'Indian Revenue Service (Income Tax)', cadre: 'CBDT, Ministry of Finance' },
      { code: 'IRS (C&CE)', name: 'Indian Revenue Service (Customs & Indirect Taxes)', cadre: 'CBIC, Ministry of Finance' },
      { code: 'IA&AS', name: 'Indian Audit and Accounts Service', cadre: 'CAG of India' },
      { code: 'ICAS', name: 'Indian Civil Accounts Service', cadre: 'Ministry of Finance' },
      { code: 'IDAS', name: 'Indian Defence Accounts Service', cadre: 'Ministry of Defence' },
      { code: 'IDES', name: 'Indian Defence Estates Service', cadre: 'Ministry of Defence' },
      { code: 'IIS', name: 'Indian Information Service', cadre: 'Ministry of Information & Broadcasting' },
      { code: 'IPoS', name: 'Indian Postal Service', cadre: 'Department of Posts' },
      { code: 'RPF', name: 'Railway Protection Force', cadre: 'Ministry of Railways' },
    ],
  },
  {
    category: 'Group B Services',
    services: [
      { code: 'DANICS', name: 'Delhi, Andaman and Nicobar Islands Civil Service', cadre: 'UTs Administration' },
      { code: 'DANIPS', name: 'Delhi, Andaman and Nicobar Islands Police Service', cadre: 'UTs Administration' },
      { code: 'AFHCS', name: 'Armed Forces Headquarters Civil Service', cadre: 'Ministry of Defence' },
      { code: 'PONDICS', name: 'Pondicherry Civil Service', cadre: 'Puducherry Administration' },
    ],
  },
];

// 2. ELIGIBILITY & ATTEMPT LIMITS
export const ELIGIBILITY_RULES: EligibilityCategory[] = [
  {
    category: 'General (UR)',
    minAge: 21,
    maxAge: 32,
    maxAttempts: '6 Attempts',
    relaxations: 'None (Standard benchmark as per UPSC notification)',
  },
  {
    category: 'Economically Weaker Section (EWS)',
    minAge: 21,
    maxAge: 32,
    maxAttempts: '6 Attempts',
    relaxations: 'Income & asset criteria verification required; age/attempt same as General',
  },
  {
    category: 'Other Backward Classes (OBC-NCL)',
    minAge: 21,
    maxAge: 35,
    maxAttempts: '9 Attempts',
    relaxations: '+3 Years Age Relaxation (Non-Creamy Layer certificate required)',
  },
  {
    category: 'Scheduled Caste / Scheduled Tribe (SC/ST)',
    minAge: 21,
    maxAge: 37,
    maxAttempts: 'Unlimited',
    relaxations: '+5 Years Age Relaxation, unlimited attempts till upper age limit',
  },
  {
    category: 'Persons with Benchmark Disabilities (PwBD)',
    minAge: 21,
    maxAge: 42,
    maxAttempts: '9 (UR/OBC) / Unlimited (SC/ST)',
    relaxations: '+10 Years Age Relaxation across relevant categories',
  },
  {
    category: 'Ex-Servicemen (Defence Personnel)',
    minAge: 21,
    maxAge: 37,
    maxAttempts: 'Standard by category',
    relaxations: '+5 Years Age Relaxation for eligible military service',
  },
];

// 3. COMPLETE SYLLABUS DATA
export const UPSC_SYLLABUS_DATA: SyllabusItem[] = [
  {
    id: 'syl-pre-gs1',
    paper: 'Prelims GS-1',
    title: 'General Studies Paper I (200 Marks / 100 MCQs)',
    subtopics: [
      'Current events of national and international importance',
      'History of India and Indian National Movement',
      'Indian and World Geography - Physical, Social, Economic Geography of India and the World',
      'Indian Polity and Governance - Constitution, Political System, Panchayati Raj, Public Policy, Rights Issues',
      'Economic and Social Development - Sustainable Development, Poverty, Inclusion, Demographics, Social Sector Initiatives',
      'General issues on Environmental Ecology, Bio-diversity and Climate Change',
      'General Science (Physics, Chemistry, Biology & Space/Defense/Biotech)',
    ],
    recommendedBooks: ['NCERTs (Class 6-12)', 'M. Laxmikanth (Polity)', 'Spectrum (Modern India)', 'Ramesh Singh / Nitin Singhania (Economy)', 'PMF IAS / Shankar IAS (Environment)'],
    pyqFrequency: 'High',
  },
  {
    id: 'syl-pre-csat',
    paper: 'Prelims CSAT',
    title: 'Paper II - Civil Services Aptitude Test (200 Marks / 80 MCQs / 33% Qualifying)',
    subtopics: [
      'Comprehension (Reading passages, inference, central theme, assumption)',
      'Interpersonal skills including communication skills',
      'Logical reasoning and analytical ability',
      'Decision making and problem-solving',
      'General mental ability',
      'Basic numeracy (numbers and their relations, orders of magnitude - Class X level)',
      'Data interpretation (charts, graphs, tables, data sufficiency - Class X level)',
    ],
    recommendedBooks: ['RS Aggarwal (Quantitative Aptitude & Reasoning)', 'Notutorr CSAT Topic-wise PYQ Book', 'Previous 10 Years UPSC CSAT Papers'],
    pyqFrequency: 'High',
  },
  {
    id: 'syl-mains-gs1',
    paper: 'Mains GS-1',
    title: 'General Studies I: Heritage & Culture, History & Geography of the World and Society',
    subtopics: [
      'Indian Culture: Salient aspects of Art Forms, Literature and Architecture from ancient to modern times',
      'Modern Indian History: Middle of the 18th century until the present- significant events, personalities, issues',
      'The Freedom Struggle: Various stages and important contributors/contributions from different parts of the country',
      'Post-independence consolidation and reorganization within the country',
      'History of the World: Events from 18th century such as Industrial Revolution, World Wars, redrawal of national boundaries, Colonization, Decolonization, political philosophies like Communism, Capitalism, Socialism',
      'Salient features of Indian Society, Diversity of India, Role of women and women’s organizations, Population and associated issues, Poverty and developmental issues, Urbanization',
      'Effects of Globalization on Indian society, Social empowerment, Communalism, Regionalism & Secularism',
      'Salient features of World’s Physical Geography, Distribution of key natural resources across the world, Factors responsible for location of primary, secondary, and tertiary sector industries',
      'Important Geophysical phenomena such as earthquakes, Tsunami, Volcanic activity, cyclone etc., geographical features and their location- changes in critical geographical features',
    ],
    recommendedBooks: ['Nitin Singhania (Art & Culture)', 'Bipin Chandra / Spectrum', 'NCERT Class 11 & 12 Geography', 'Indian Society (NCERT & Ram Ahuja)'],
    pyqFrequency: 'High',
  },
  {
    id: 'syl-mains-gs2',
    paper: 'Mains GS-2',
    title: 'General Studies II: Governance, Constitution, Polity, Social Justice and International Relations',
    subtopics: [
      'Indian Constitution- Historical underpinnings, evolution, features, amendments, significant provisions and basic structure',
      'Functions and responsibilities of the Union and the States, issues and challenges pertaining to the federal structure, devolution of powers and finances up to local levels and challenges therein',
      'Separation of powers between various organs dispute redressal mechanisms and institutions',
      'Comparison of the Indian constitutional scheme with that of other countries',
      'Parliament and State Legislatures—structure, functioning, conduct of business, powers & privileges and issues arising out of these',
      'Structure, organization and functioning of the Executive and the Judiciary—Ministries and Departments of the Government; pressure groups and formal/informal associations and their role in the Polity',
      'Salient features of the Representation of People’s Act',
      'Appointment to various Constitutional posts, powers, functions and responsibilities of various Constitutional Bodies',
      'Statutory, regulatory and various quasi-judicial bodies',
      'Government policies and interventions for development in various sectors and issues arising out of their design and implementation',
      'Development processes and the development industry — the role of NGOs, SHGs, various groups and associations, donors, charities, institutional and other stakeholders',
      'Welfare schemes for vulnerable sections of the population by the Centre and States and the performance of these schemes',
      'Issues relating to development and management of Social Sector/Services relating to Health, Education, Human Resources',
      'Issues relating to poverty and hunger',
      'Important aspects of governance, transparency and accountability, e-governance- applications, models, successes, limitations, and potential; citizens charters, transparency & accountability and institutional and other measures',
      'Role of civil services in a democracy',
      'India and its neighborhood- relations; Bilateral, regional and global groupings and agreements involving India and/or affecting India’s interests',
      'Effect of policies and politics of developed and developing countries on India’s interests, Indian diaspora',
      'Important International institutions, agencies and fora- their structure, mandate',
    ],
    recommendedBooks: ['M. Laxmikanth (Governance in India)', 'D.D. Basu (Introduction to the Constitution)', 'The Hindu / Indian Express editorials', 'Observer Research Foundation (ORF) briefs'],
    pyqFrequency: 'High',
  },
  {
    id: 'syl-mains-gs3',
    paper: 'Mains GS-3',
    title: 'General Studies III: Technology, Economic Development, Bio-diversity, Environment, Security & Disaster Management',
    subtopics: [
      'Indian Economy and issues relating to planning, mobilization, of resources, growth, development and employment',
      'Inclusive growth and issues arising from it; Government Budgeting',
      'Major crops-cropping patterns in various parts of the country, - different types of irrigation and irrigation systems storage, transport and marketing of agricultural produce and issues and related constraints; e-technology in the aid of farmers',
      'Issues related to direct and indirect farm subsidies and minimum support prices; Public Distribution System- objectives, functioning, limitations, revamping; issues of buffer stocks and food security; Technology missions; economics of animal-rearing',
      'Food processing and related industries in India- scope’ and significance, location, upstream and downstream requirements, supply chain management',
      'Land reforms in India',
      'Effects of liberalization on the economy, changes in industrial policy and their effects on industrial growth',
      'Infrastructure: Energy, Ports, Roads, Airports, Railways etc.; Investment models',
      'Science and Technology- developments and their applications and effects in everyday life; Achievements of Indians in science & technology; indigenization of technology and developing new technology',
      'Awareness in the fields of IT, Space, Computers, robotics, nano-technology, bio-technology and issues relating to intellectual property rights',
      'Conservation, environmental pollution and degradation, environmental impact assessment',
      'Disaster and disaster management',
      'Linkages between development and spread of extremism',
      'Role of external state and non-state actors in creating challenges to internal security',
      'Challenges to internal security through communication networks, role of media and social networking sites in internal security challenges, basics of cyber security; money-laundering and its prevention',
      'Security challenges and their management in border areas - linkages of organized crime with terrorism; Various Security forces and agencies and their mandate',
    ],
    recommendedBooks: ['Economic Survey & Union Budget', 'Uma Kapila / Nitin Singhania (Economy)', 'Shankar IAS / PMF IAS (Environment)', 'Ashok Kumar IPS (Internal Security)'],
    pyqFrequency: 'High',
  },
  {
    id: 'syl-mains-gs4',
    paper: 'Mains GS-4',
    title: 'General Studies IV: Ethics, Integrity and Aptitude',
    subtopics: [
      'Ethics and Human Interface: Essence, determinants and consequences of Ethics in-human actions; dimensions of ethics; ethics - in private and public relationships',
      'Human Values - lessons from the lives and teachings of great leaders, reformers and administrators; role of family society and educational institutions in inculcating values',
      'Attitude: content, structure, function; its influence and relation with thought and behaviour; moral and political attitudes; social influence and persuasion',
      'Aptitude and foundational values for Civil Service, integrity, impartiality and non-partisanship, objectivity, dedication to public service, empathy, tolerance and compassion towards the weaker-sections',
      'Emotional intelligence-concepts, and their utilities and application in administration and governance',
      'Contributions of moral thinkers and philosophers from India and world',
      'Public/Civil service values and Ethics in Public administration: Status and problems; ethical concerns and dilemmas in government and private institutions; laws, rules, regulations and conscience as sources of ethical guidance; accountability and ethical governance; strengthening of ethical and moral values in governance; ethical issues in international relations and funding; corporate governance',
      'Probity in Governance: Concept of public service; Philosophical basis of governance and probity; Information sharing and transparency in government, Right to Information, Codes of Ethics, Codes of Conduct, Citizen’s Charters, Work culture, Quality of service delivery, Utilization of public funds, challenges of corruption',
      'Case Studies on above issues (Section B - 125 Marks)',
    ],
    recommendedBooks: ['Lexicon for Ethics, Integrity & Aptitude', 'Subba Rao & P.N. Roy Chowdhury', 'ARC 2nd Report (Ethics in Governance)', 'Previous 10 Years Solved Case Studies'],
    pyqFrequency: 'High',
  },
];

// 4. OFFICIAL NOTUTORR 10 MONTHS INTEGRATED ROADMAP
export const NOTUTORR_10_MONTHS_PLAN: RoadmapMonth[] = [
  {
    monthNumber: 1,
    phaseNumber: 1,
    phaseName: 'Phase 1: Foundation & NCERT Core',
    monthTitle: 'Month 1: Constitutional Pillars & Modern Indian History',
    theme: 'Polity & Freedom Struggle Essentials',
    description: 'Establish rock-solid foundational concepts. Read Class 11 Political Science NCERT and Laxmikanth Part I to III, alongside Spectrum Modern India (1857 to 1919).',
    estimatedHours: 180,
    weeks: [
      {
        weekNumber: 1,
        title: 'Week 1: Historical Underpinnings & Preamble',
        focus: 'Regulating Acts, Constituent Assembly, Salient Features, Preamble & Citizenship',
        milestone: 'Complete Laxmikanth Chapters 1-6 & NCERT Indian Constitution at Work',
        topics: [
          { id: 'm1-w1-t1', dayIndex: 1, title: 'Constitutional History: 1773 to 1947 Acts & Drafting', subject: 'Polity', paper: 'GS-2', durationMinutes: 180, completed: true, priority: 'high', resources: 'Laxmikanth Ch 1-2' },
          { id: 'm1-w1-t2', dayIndex: 2, title: 'Preamble: Sovereign, Socialist, Secular, Democratic, Republic', subject: 'Polity', paper: 'GS-2', durationMinutes: 150, completed: true, priority: 'high', resources: 'Laxmikanth Ch 4' },
          { id: 'm1-w1-t3', dayIndex: 3, title: 'Union & Its Territory + Citizenship (Art 1-11 & CAA)', subject: 'Polity', paper: 'GS-2', durationMinutes: 150, completed: true, priority: 'medium', resources: 'Laxmikanth Ch 5-6' },
          { id: 'm1-w1-t4', dayIndex: 4, title: 'Decline of Mughals & Advent of Europeans in India', subject: 'Modern History', paper: 'GS-1', durationMinutes: 180, completed: true, priority: 'high', resources: 'Spectrum Ch 1-3' },
          { id: 'm1-w1-t5', dayIndex: 5, title: 'British Expansion: Plassey, Buxar & Subsidiary Alliance', subject: 'Modern History', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Spectrum Ch 4-5' },
          { id: 'm1-w1-t6', dayIndex: 6, title: 'Weekly Revision & 30 MCQ Diagnostic Test (Polity + History)', subject: 'Mock Practice', paper: 'Prelims GS-1', durationMinutes: 120, completed: false, priority: 'high', resources: 'Notutorr Test Series' },
        ],
      },
      {
        weekNumber: 2,
        title: 'Week 2: Fundamental Rights & Directive Principles (DPSP)',
        focus: 'Articles 12-35, Basic Structure Doctrine, Article 32 Writs, DPSPs & Fundamental Duties',
        milestone: 'Master Fundamental Rights with Supreme Court landmark judgments',
        topics: [
          { id: 'm1-w2-t1', dayIndex: 1, title: 'Art 14-18: Equality, Non-discrimination & Abolition of Untouchability', subject: 'Polity', paper: 'GS-2', durationMinutes: 180, completed: false, priority: 'high', resources: 'Laxmikanth Ch 7' },
          { id: 'm1-w2-t2', dayIndex: 2, title: 'Art 19-22: Freedoms, Personal Liberty (Puttaswamy case) & Preventive Detention', subject: 'Polity', paper: 'GS-2', durationMinutes: 180, completed: false, priority: 'high', resources: 'Laxmikanth Ch 7' },
          { id: 'm1-w2-t3', dayIndex: 3, title: 'Art 25-30: Religious Freedoms, Minority Rights & Art 32 Writs', subject: 'Polity', paper: 'GS-2', durationMinutes: 150, completed: false, priority: 'high', resources: 'Laxmikanth Ch 7' },
          { id: 'm1-w2-t4', dayIndex: 4, title: 'DPSPs (Art 36-51) & Fundamental Duties (Art 51A): Conflict & Synthesis', subject: 'Polity', paper: 'GS-2', durationMinutes: 150, completed: false, priority: 'medium', resources: 'Laxmikanth Ch 8-9' },
          { id: 'm1-w2-t5', dayIndex: 5, title: 'Revolt of 1857: Causes, Leaders, Impact & Act of 1858', subject: 'Modern History', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Spectrum Ch 6-7' },
          { id: 'm1-w2-t6', dayIndex: 6, title: 'Weekly PYQ Deep Dive: 2014-2024 Fundamental Rights Questions', subject: 'PYQ Drill', paper: 'Prelims GS-1', durationMinutes: 120, completed: false, priority: 'high', resources: 'Notutorr PYQ Engine' },
        ],
      },
      {
        weekNumber: 3,
        title: 'Week 3: Union Executive & Indian Parliament',
        focus: 'President, Governor, Prime Minister, Parliamentary Committees & Legislative Process',
        milestone: 'Complete Union Executive and Parliament comparative modules',
        topics: [
          { id: 'm1-w3-t1', dayIndex: 1, title: 'President of India vs Governor: Powers, Ordinances & Pardoning', subject: 'Polity', paper: 'GS-2', durationMinutes: 180, completed: false, priority: 'high', resources: 'Laxmikanth Ch 17, 30' },
          { id: 'm1-w3-t2', dayIndex: 2, title: 'Parliament: Lok Sabha, Rajya Sabha, Money Bill, Ordinary Bill', subject: 'Polity', paper: 'GS-2', durationMinutes: 180, completed: false, priority: 'high', resources: 'Laxmikanth Ch 22' },
          { id: 'm1-w3-t3', dayIndex: 3, title: 'Parliamentary Committees (PAC, Estimates, Departmental)', subject: 'Polity', paper: 'GS-2', durationMinutes: 150, completed: false, priority: 'medium', resources: 'Laxmikanth Ch 23' },
          { id: 'm1-w3-t4', dayIndex: 4, title: 'Socio-Religious Reform Movements (Brahmo, Arya, Ramakrishna)', subject: 'Modern History', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Spectrum Ch 8-9' },
          { id: 'm1-w3-t5', dayIndex: 5, title: 'Moderate Phase (1885-1905) & Swadeshi Movement (1905)', subject: 'Modern History', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Spectrum Ch 10-12' },
          { id: 'm1-w3-t6', dayIndex: 6, title: 'Weekly Assessment & Mains Answer Writing (2 Questions)', subject: 'Mains Practice', paper: 'GS-2', durationMinutes: 120, completed: false, priority: 'high', resources: 'Daily Answer Writing' },
        ],
      },
      {
        weekNumber: 4,
        title: 'Week 4: Judiciary & Federal Architecture',
        focus: 'Supreme Court, High Courts, Judicial Review, Collegium System & Centre-State Relations',
        milestone: 'Finish Month 1 Core Targets with full syllabus consolidation',
        topics: [
          { id: 'm1-w4-t1', dayIndex: 1, title: 'Supreme Court & High Courts: Jurisdiction, Collegium & NJAC', subject: 'Polity', paper: 'GS-2', durationMinutes: 180, completed: false, priority: 'high', resources: 'Laxmikanth Ch 26, 34' },
          { id: 'm1-w4-t2', dayIndex: 2, title: 'Centre-State Legislative, Administrative & Financial Relations', subject: 'Polity', paper: 'GS-2', durationMinutes: 180, completed: false, priority: 'high', resources: 'Laxmikanth Ch 14-16' },
          { id: 'm1-w4-t3', dayIndex: 3, title: 'Emergency Provisions (Art 352, 356, 360) & Local Self Government (73rd/74th)', subject: 'Polity', paper: 'GS-2', durationMinutes: 180, completed: false, priority: 'high', resources: 'Laxmikanth Ch 16, 38' },
          { id: 'm1-w4-t4', dayIndex: 4, title: 'Gandhian Era Begins: Champaran, Kheda, Ahmedabad & Non-Cooperation', subject: 'Modern History', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Spectrum Ch 14-16' },
          { id: 'm1-w4-t5', dayIndex: 5, title: 'Civil Disobedience Movement, Round Table Conferences & Poona Pact', subject: 'Modern History', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Spectrum Ch 17-20' },
          { id: 'm1-w4-t6', dayIndex: 6, title: 'Month 1 Full-Length Mock Test (100 Questions)', subject: 'Monthly Mock', paper: 'Prelims GS-1', durationMinutes: 150, completed: false, priority: 'high', resources: 'Full Mock Test 1' },
        ],
      },
    ],
  },
  {
    monthNumber: 2,
    phaseNumber: 1,
    phaseName: 'Phase 1: Foundation & NCERT Core',
    monthTitle: 'Month 2: Physical Geography, Indian Geography & Basic Macroeconomics',
    theme: 'Geomorphology, Climatology & Macroeconomic Framework',
    description: 'NCERT Class 11 Fundamentals of Physical Geography + Class 12 India People and Economy + Macroeconomic basics (National Income, Inflation, Monetary Policy).',
    estimatedHours: 190,
    weeks: [
      {
        weekNumber: 5,
        title: 'Week 5: Geomorphology & Earth Dynamics',
        focus: 'Earth Interior, Continental Drift, Plate Tectonics, Earthquakes, Volcanoes & Landforms',
        milestone: 'Master physical geography concepts with diagrams and map plotting',
        topics: [
          { id: 'm2-w5-t1', dayIndex: 1, title: 'Interior of Earth, Seafloor Spreading & Plate Tectonics', subject: 'Physical Geography', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'NCERT Class 11 Ch 2-4' },
          { id: 'm2-w5-t2', dayIndex: 2, title: 'Geomorphic Processes: Weathering, Mass Movements & Erosion', subject: 'Physical Geography', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'medium', resources: 'NCERT Class 11 Ch 5-6' },
          { id: 'm2-w5-t3', dayIndex: 3, title: 'Fluvial, Aeolian, Glacial & Karst Topographies', subject: 'Physical Geography', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'GC Leong Part 1' },
          { id: 'm2-w5-t4', dayIndex: 4, title: 'National Income Accounting: GDP, GNP, NNP, Real vs Nominal', subject: 'Macroeconomics', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'NCERT Class 12 Macro Ch 2' },
          { id: 'm2-w5-t5', dayIndex: 5, title: 'Inflation: CPI, WPI, Headline vs Core, Philips Curve', subject: 'Macroeconomics', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'Economic Survey Chapter' },
          { id: 'm2-w5-t6', dayIndex: 6, title: 'Weekly CSAT Session: Reading Comprehension & Syllogism', subject: 'CSAT', paper: 'CSAT', durationMinutes: 120, completed: false, priority: 'medium', resources: 'CSAT Module 1' },
        ],
      },
      {
        weekNumber: 6,
        title: 'Week 6: Climatology & Oceanography',
        focus: 'Atmosphere layers, Insolation, Jet Streams, Monsoons, Ocean Currents & Coral Reefs',
        milestone: 'Understand Indian Monsoon mechanisms and ocean circulation patterns',
        topics: [
          { id: 'm2-w6-t1', dayIndex: 1, title: 'Atmosphere: Heat Budget, Pressure Belts & Planetary Winds', subject: 'Physical Geography', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'NCERT Class 11 Ch 8-10' },
          { id: 'm2-w6-t2', dayIndex: 2, title: 'Indian Monsoon: Tibetan Plateau, Somali Jet, El Niño & IOD', subject: 'Physical Geography', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'NCERT India Physical Ch 4' },
          { id: 'm2-w6-t3', dayIndex: 3, title: 'Ocean Relief, Salinity, Tides, Currents & Coral Bleaching', subject: 'Physical Geography', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'NCERT Class 11 Ch 13-14' },
          { id: 'm2-w6-t4', dayIndex: 4, title: 'Monetary Policy & RBI: Repo, Reverse Repo, CRR, SLR & MPC', subject: 'Economy', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'NCERT Class 12 Ch 3' },
          { id: 'm2-w6-t5', dayIndex: 5, title: 'Banking Structure: NPAs, IBC 2016, PCA Framework & NBFCs', subject: 'Economy', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'Mrunal / Singhania' },
          { id: 'm2-w6-t6', dayIndex: 6, title: 'Map Practice: Major Rivers of India & Peninsular Drainage', subject: 'Geography Maps', paper: 'GS-1', durationMinutes: 120, completed: false, priority: 'high', resources: 'Oxford School Atlas' },
        ],
      },
    ],
  },
  {
    monthNumber: 3,
    phaseNumber: 2,
    phaseName: 'Phase 2: Core GS & Mains-Prelims Integration',
    monthTitle: 'Month 3: Indian Economy, Agriculture & Environmental Ecology',
    theme: 'Fiscal Policy, Agri-supply chains & Shankar IAS Environment',
    description: 'Deep dive into Government Budgeting, Taxation (GST), Subsidies, Food Security, Ecosystems, Biodiversity Acts & Wildlife Sanctuaries.',
    estimatedHours: 195,
    weeks: [
      {
        weekNumber: 9,
        title: 'Week 9: Fiscal Policy & Budgeting',
        focus: 'Revenue/Capital accounts, Fiscal Deficit, FRBM Act, 16th Finance Commission',
        milestone: 'Deconstruct latest Union Budget and Economic Survey highlights',
        topics: [
          { id: 'm3-w9-t1', dayIndex: 1, title: 'Government Budgeting: Capital vs Revenue Receipts & Deficit types', subject: 'Economy', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'Budget Primer' },
          { id: 'm3-w9-t2', dayIndex: 2, title: 'Tax Reforms & GST Council: Federal tensions & compensation cess', subject: 'Economy', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'Economic Survey' },
          { id: 'm3-w9-t3', dayIndex: 3, title: 'Ecology Fundamentals: Trophic levels, Ecological pyramids, Biomes', subject: 'Environment', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'Shankar IAS Ch 1-3' },
          { id: 'm3-w9-t4', dayIndex: 4, title: 'Biodiversity: Protected Areas, National Parks, Biosphere Reserves', subject: 'Environment', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'Shankar IAS Ch 5-7' },
          { id: 'm3-w9-t5', dayIndex: 5, title: 'Agriculture: Cropping patterns, MSP formula, PM KISAN & PDS reforms', subject: 'Agriculture', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'NITI Aayog Agri Report' },
          { id: 'm3-w9-t6', dayIndex: 6, title: 'Mains GS-3 Answer Writing: 2 questions on MSP & Green Transition', subject: 'Answer Writing', paper: 'GS-3', durationMinutes: 120, completed: false, priority: 'high', resources: 'Notutorr Evaluation' },
        ],
      },
    ],
  },
  {
    monthNumber: 4,
    phaseNumber: 2,
    phaseName: 'Phase 2: Core GS & Mains-Prelims Integration',
    monthTitle: 'Month 4: Ancient & Medieval India, Art & Culture, Science & Tech',
    theme: 'Indus Valley to Mughal Period & S&T Innovations',
    description: 'Nitin Singhania Art & Culture, Temple Architecture, Classical Dances, Space Tech (ISRO), Biotechnology & Defence.',
    estimatedHours: 190,
    weeks: [
      {
        weekNumber: 13,
        title: 'Week 13: Temple Architecture & Ancient India',
        focus: 'Nagara, Dravida, Vesara styles, Buddhism, Jainism & Ashokan Edicts',
        milestone: 'Complete NCERT Class 11 Fine Arts and Ancient History milestones',
        topics: [
          { id: 'm4-w13-t1', dayIndex: 1, title: 'Indus Valley Civilization & Vedic Society comparison', subject: 'Ancient History', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'RS Sharma Ancient India' },
          { id: 'm4-w13-t2', dayIndex: 2, title: 'Buddhism & Jainism: Philosophy, Sects, Councils & Art', subject: 'Art & Culture', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Nitin Singhania Ch 1' },
          { id: 'm4-w13-t3', dayIndex: 3, title: 'Temple Architecture: Nagara, Dravida & Vesara features', subject: 'Art & Culture', paper: 'GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'NCERT Fine Arts Ch 6' },
          { id: 'm4-w13-t4', dayIndex: 4, title: 'ISRO Missions: Gaganyaan, Chandrayaan-3, Aditya-L1 & SSLV', subject: 'Science & Tech', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'ISRO Official & The Hindu' },
          { id: 'm4-w13-t5', dayIndex: 5, title: 'Biotechnology: CRISPR-Cas9, Gene Editing & mRNA vaccines', subject: 'Science & Tech', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'Monthly Current Affairs' },
          { id: 'm4-w13-t6', dayIndex: 6, title: 'Weekly Prelims Test: 50 Questions (Art & Culture + S&T)', subject: 'Prelims Mock', paper: 'Prelims GS-1', durationMinutes: 120, completed: false, priority: 'high', resources: 'Notutorr Portal' },
        ],
      },
    ],
  },
  {
    monthNumber: 5,
    phaseNumber: 2,
    phaseName: 'Phase 2: Core GS & Mains-Prelims Integration',
    monthTitle: 'Month 5: International Relations, Internal Security & Governance',
    theme: 'India Neighborhood, Great Power Relations & Border Management',
    description: 'Master GS-2 International Relations, Multilateral groupings (Quad, BRICS, SCO, G20) and GS-3 Internal Security challenges.',
    estimatedHours: 185,
    weeks: [
      {
        weekNumber: 17,
        title: 'Week 17: India and Neighborhood Policy',
        focus: 'India-China border disputes, India-Pakistan, Bangladesh, Sri Lanka, Act East',
        milestone: 'Draft 5 comprehensive IR analytical frameworks for Mains',
        topics: [
          { id: 'm5-w17-t1', dayIndex: 1, title: 'India-China Relations: LAC, String of Pearls & Trade imbalances', subject: 'International Relations', paper: 'GS-2', durationMinutes: 180, completed: false, priority: 'high', resources: 'MEA Annual Report' },
          { id: 'm5-w17-t2', dayIndex: 2, title: 'India-USA & Indo-Pacific: Quad, IPEF & Defence Pacts (COMCASA, BECA)', subject: 'International Relations', paper: 'GS-2', durationMinutes: 180, completed: false, priority: 'high', resources: 'ORF Strategic Briefs' },
          { id: 'm5-w17-t3', dayIndex: 3, title: 'Cyber Security & Data Protection (DPDP Act 2023)', subject: 'Internal Security', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'CERT-In guidelines' },
          { id: 'm5-w17-t4', dayIndex: 4, title: 'Left Wing Extremism (LWE) & North-East Insurgency accords', subject: 'Internal Security', paper: 'GS-3', durationMinutes: 180, completed: false, priority: 'high', resources: 'MHA Annual Report' },
          { id: 'm5-w17-t5', dayIndex: 5, title: 'Bilateral & Multilateral groupings: BRICS expansion, SCO, G20 Delhi Declaration', subject: 'International Relations', paper: 'GS-2', durationMinutes: 180, completed: false, priority: 'high', resources: 'Current Affairs Digest' },
          { id: 'm5-w17-t6', dayIndex: 6, title: 'Mains Answer Writing: 2 Questions on Border Management & Quad', subject: 'Answer Writing', paper: 'GS-2 & GS-3', durationMinutes: 120, completed: false, priority: 'high', resources: 'Daily Answer Writing' },
        ],
      },
    ],
  },
  {
    monthNumber: 6,
    phaseNumber: 3,
    phaseName: 'Phase 3: Optional Deep Dive & Ethics GS 4',
    monthTitle: 'Month 6: Ethics, Integrity & Aptitude (GS-4) + Optional Subject Paper 1',
    theme: 'Moral Philosophers, Case Studies & Optional Foundations',
    description: 'Dedicate 50% study time to Optional Subject Paper 1 and master Ethics theory, thinkers, emotional intelligence and Section B Case Studies.',
    estimatedHours: 210,
    weeks: [
      {
        weekNumber: 21,
        title: 'Week 21: Ethics Foundations & Case Study Frameworks',
        focus: 'Deontology vs Utilitarianism, Virtue Ethics, ARC 2nd Report & 6-Step Case Study Method',
        milestone: 'Solve 15 diverse case studies with structured stakeholder matrices',
        topics: [
          { id: 'm6-w21-t1', dayIndex: 1, title: 'Western & Indian Moral Thinkers: Kant, Bentham, Mill, Gandhi, Kautilya', subject: 'Ethics', paper: 'GS-4', durationMinutes: 180, completed: false, priority: 'high', resources: 'Lexicon Ch 5' },
          { id: 'm6-w21-t2', dayIndex: 2, title: 'Emotional Intelligence: Daniel Goleman Model & Application in Civil Services', subject: 'Ethics', paper: 'GS-4', durationMinutes: 150, completed: false, priority: 'medium', resources: 'Lexicon Ch 4' },
          { id: 'm6-w21-t3', dayIndex: 3, title: 'Probity in Governance, Citizen Charters, RTI Act & Whistleblower Protection', subject: 'Ethics', paper: 'GS-4', durationMinutes: 180, completed: false, priority: 'high', resources: 'ARC 2nd Report Ch 2' },
          { id: 'm6-w21-t4', dayIndex: 4, title: 'Case Study Blueprint: Stakeholders, Ethical Dilemmas, Course of Actions & Justification', subject: 'Ethics', paper: 'GS-4', durationMinutes: 180, completed: false, priority: 'high', resources: 'Notutorr Case Study Vault' },
          { id: 'm6-w21-t5', dayIndex: 5, title: 'Optional Subject Unit 1 & 2 Core Thematic Preparation', subject: 'Optional', paper: 'Optional', durationMinutes: 240, completed: false, priority: 'high', resources: 'Optional Standard Texts' },
          { id: 'm6-w21-t6', dayIndex: 6, title: 'Ethics Section B Mock: 6 Case Studies in 90 Minutes', subject: 'Ethics Mock', paper: 'GS-4', durationMinutes: 120, completed: false, priority: 'high', resources: 'Notutorr Ethics Test' },
        ],
      },
    ],
  },
  {
    monthNumber: 7,
    phaseNumber: 3,
    phaseName: 'Phase 3: Optional Deep Dive & Ethics GS 4',
    monthTitle: 'Month 7: Optional Subject Paper 2 & Essay Writing Mastery',
    theme: 'Optional Subject Completion & Philosophical Essay Structures',
    description: 'Finish Optional Subject Paper 2 syllabus. Practice 4 full-length philosophical and socio-economic essays under timed exam conditions.',
    estimatedHours: 210,
    weeks: [
      {
        weekNumber: 25,
        title: 'Week 25: Optional Paper 2 & Essay Construction',
        focus: 'Optional syllabus completion, Essay introductions, thesis statements, multi-dimensional analysis',
        milestone: 'Complete full Optional Subject notes and 2 essays with mentor evaluation',
        topics: [
          { id: 'm7-w25-t1', dayIndex: 1, title: 'Optional Subject Paper 2: Core Units 1-4 Indian Applications', subject: 'Optional', paper: 'Optional', durationMinutes: 240, completed: false, priority: 'high', resources: 'Optional Syllabus' },
          { id: 'm7-w25-t2', dayIndex: 2, title: 'Optional Subject Paper 2: Applied Case Studies & Interlinkages', subject: 'Optional', paper: 'Optional', durationMinutes: 240, completed: false, priority: 'high', resources: 'Optional PYQs' },
          { id: 'm7-w25-t3', dayIndex: 3, title: 'Essay Writing Workshop: Brainstorming (PESTLE + Temporal approaches)', subject: 'Essay', paper: 'Essay', durationMinutes: 180, completed: false, priority: 'high', resources: 'Notutorr Essay Guide' },
          { id: 'm7-w25-t4', dayIndex: 4, title: 'Philosophical Essays: Deciphering quote-based prompts with real administration anecdotes', subject: 'Essay', paper: 'Essay', durationMinutes: 180, completed: false, priority: 'high', resources: 'Past 5 Year Essay Papers' },
          { id: 'm7-w25-t5', dayIndex: 5, title: 'Optional Subject Full Syllabus Revision & Formula/Diagram Sheets', subject: 'Optional', paper: 'Optional', durationMinutes: 240, completed: false, priority: 'high', resources: 'Self Notes' },
          { id: 'm7-w25-t6', dayIndex: 6, title: 'Full Length Essay Test (2 Essays in 3 Hours)', subject: 'Essay Mock', paper: 'Essay', durationMinutes: 180, completed: false, priority: 'high', resources: 'Notutorr Test 1' },
        ],
      },
    ],
  },
  {
    monthNumber: 8,
    phaseNumber: 4,
    phaseName: 'Phase 4: Prelims Intensive Mode',
    monthTitle: 'Month 8: Prelims High-Yield Drills & Sectional Test Series',
    theme: 'Prelims Switch: Daily 50 MCQs + Elimination Logic & CSAT Daily',
    description: 'Full transition to Prelims mode. Solve 10 sectional tests (Polity, History, Geography, Economy, Environment). Daily 1 hour CSAT aptitude practice.',
    estimatedHours: 220,
    weeks: [
      {
        weekNumber: 29,
        title: 'Week 29: Sectional Testing & Elimination Strategies',
        focus: 'Solving 100-question sectional tests, analyzing silly mistakes, error diary maintenance',
        milestone: 'Complete 3 Sectional Mocks with >100 marks benchmark in each',
        topics: [
          { id: 'm8-w29-t1', dayIndex: 1, title: 'Prelims Drill: Indian Polity 100 MCQs (Constitutional Bodies & Amendments)', subject: 'Polity Drill', paper: 'Prelims GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Sectional Test 1' },
          { id: 'm8-w29-t2', dayIndex: 2, title: 'CSAT Focus: Number Systems, Permutations & Combinations, Probability', subject: 'CSAT', paper: 'CSAT', durationMinutes: 120, completed: false, priority: 'high', resources: 'CSAT Quantitative' },
          { id: 'm8-w29-t3', dayIndex: 3, title: 'Prelims Drill: Environment & Ecology 100 MCQs (Species in News & Ramsar Sites)', subject: 'Environment Drill', paper: 'Prelims GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Sectional Test 2' },
          { id: 'm8-w29-t4', dayIndex: 4, title: 'Modern History & Art & Culture 100 MCQs (Chronology & Terminology)', subject: 'History Drill', paper: 'Prelims GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Sectional Test 3' },
          { id: 'm8-w29-t5', dayIndex: 5, title: 'Current Affairs 365: Government Schemes, Reports, Indices & Portals', subject: 'Current Affairs', paper: 'Prelims GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Annual Compilation' },
          { id: 'm8-w29-t6', dayIndex: 6, title: 'Full Prelims Simulation Test: GS Paper 1 (09:30-11:30) & CSAT Paper 2 (14:30-16:30)', subject: 'Full Mock Test', paper: 'Prelims Both', durationMinutes: 300, completed: false, priority: 'high', resources: 'All India Open Mock 1' },
        ],
      },
    ],
  },
  {
    monthNumber: 9,
    phaseNumber: 4,
    phaseName: 'Phase 4: Prelims Intensive Mode',
    monthTitle: 'Month 9: Full Length Prelims Mocks & CSAT Speed Drills',
    theme: 'Exam Hall Temperament, Negative Marking Minimization & 20 Full Mocks',
    description: 'Solve 2 Full-length tests every week under strict UPSC exam timings (9:30 AM to 11:30 AM GS, 2:30 PM to 4:30 PM CSAT). Targeted revision of maps and high-yield data.',
    estimatedHours: 220,
    weeks: [
      {
        weekNumber: 33,
        title: 'Week 33: Full Length Simulation & Error Matrix',
        focus: 'Calibrate risk appetite (attempting 85-92 questions in GS-1), CSAT speed mastery',
        milestone: 'Consistent 110+ in GS Paper 1 and 90+ in CSAT across 4 full mocks',
        topics: [
          { id: 'm9-w33-t1', dayIndex: 1, title: 'Full Mock 5 Revision & Error Analysis: Categorize Conceptual vs Silly Mistakes', subject: 'Test Analysis', paper: 'Prelims GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Error Log Notebook' },
          { id: 'm9-w33-t2', dayIndex: 2, title: 'World Geography Map Drills: West Asia, Red Sea, Mediterranean, Black Sea & Straits', subject: 'Geography Maps', paper: 'Prelims GS-1', durationMinutes: 150, completed: false, priority: 'high', resources: 'Map Workbook' },
          { id: 'm9-w33-t3', dayIndex: 3, title: 'CSAT Speed Test: 40 Questions in 60 Minutes (Reading Comprehension & Data Sufficiency)', subject: 'CSAT Drill', paper: 'CSAT', durationMinutes: 120, completed: false, priority: 'high', resources: 'CSAT Speed Series' },
          { id: 'm9-w33-t4', dayIndex: 4, title: 'Economy Static + Survey Quick Revision: Balance of Payments, Forex, Inflation Indices', subject: 'Economy Revision', paper: 'Prelims GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Economy Flashcards' },
          { id: 'm9-w33-t5', dayIndex: 5, title: 'Polity Revision: Emergency Provisions, Schedules, Writs, Major Supreme Court Cases', subject: 'Polity Revision', paper: 'Prelims GS-1', durationMinutes: 180, completed: false, priority: 'high', resources: 'Laxmikanth Tables' },
          { id: 'm9-w33-t6', dayIndex: 6, title: 'All India UPSC Prelims Simulator: 200 Questions (GS + CSAT Same Day)', subject: 'Prelims Simulator', paper: 'Prelims Both', durationMinutes: 300, completed: false, priority: 'high', resources: 'All India Test 2' },
        ],
      },
    ],
  },
  {
    monthNumber: 10,
    phaseNumber: 5,
    phaseName: 'Phase 5: Final Lap & Peak Performance',
    monthTitle: 'Month 10: Final Revision, Official PYQs Reverification & Mental Readiness',
    theme: 'Consolidation, Sleep Hygiene & Confidence Peak',
    description: 'Zero new resources. Review personal micro-notes, bookmarked PYQs from 2014-2024, CSAT qualifying strategies and enter the exam hall with supreme clarity.',
    estimatedHours: 160,
    weeks: [
      {
        weekNumber: 37,
        title: 'Week 37: Official 10-Year PYQ Reverification',
        focus: 'Solve past 5 years official UPSC papers (2020-2024) to lock in official examiner mindset',
        milestone: 'Complete 2024 Prelims GS-1 & CSAT paper with >95% accuracy on repeats',
        topics: [
          { id: 'm10-w37-t1', dayIndex: 1, title: 'Solve 2024 UPSC Prelims GS Paper 1 under real 9:30-11:30 AM slot', subject: 'Official PYQ', paper: 'Prelims GS-1', durationMinutes: 150, completed: false, priority: 'high', resources: 'UPSC 2024 Official Paper' },
          { id: 'm10-w37-t2', dayIndex: 2, title: 'Solve 2024 UPSC CSAT Paper 2 under real 2:30-4:30 PM slot', subject: 'Official PYQ', paper: 'CSAT', durationMinutes: 150, completed: false, priority: 'high', resources: 'UPSC 2024 Official CSAT' },
          { id: 'm10-w37-t3', dayIndex: 3, title: 'High-Yield Quick Revision: Ramsar Sites, Biosphere Reserves, National Parks & Rivers', subject: 'Environment & Map', paper: 'Prelims GS-1', durationMinutes: 150, completed: false, priority: 'high', resources: 'Notutorr Map Sheets' },
          { id: 'm10-w37-t4', dayIndex: 4, title: 'Constitutional & Non-Constitutional Bodies Summary Sheet (Appointments, Removals, Tenure)', subject: 'Polity Revision', paper: 'GS-2', durationMinutes: 120, completed: false, priority: 'high', resources: 'Polity Cheat Sheet' },
          { id: 'm10-w37-t5', dayIndex: 5, title: 'Final CSAT Formulae Sheet & 20 Golden Rules for Logical Reasoning', subject: 'CSAT Formulae', paper: 'CSAT', durationMinutes: 120, completed: false, priority: 'medium', resources: 'CSAT Formula Bank' },
          { id: 'm10-w37-t6', dayIndex: 6, title: 'Exam Hall Preparation: Admit Card, Stationery, Bioclock Adjustment & Meditation', subject: 'Exam Readiness', paper: 'General', durationMinutes: 90, completed: false, priority: 'high', resources: 'Notutorr Advisory' },
        ],
      },
    ],
  },
];

// 5. AUTHENTIC 10 YEARS PYQ QUESTION BANK (2014 - 2024)
export const PYQ_DATABASE: PyqQuestion[] = [
  {
    id: 'pyq-2024-pol-1',
    year: 2024,
    stage: 'Prelims',
    paper: 'GS-1',
    subject: 'Indian Polity & Governance',
    topic: 'Writ Jurisdiction & Constitutional Remedies',
    questionText: 'With reference to the Constitution of India, consider the following statements regarding the Writ of Mandamus:\n1. Mandamus will not lie against a private individual or body.\n2. Mandamus will not lie against the President of India or the State Governors for the exercise and performance of their powers and duties.\nWhich of the statements given above is/are correct?',
    options: [
      { key: 'A', text: '1 only' },
      { key: 'B', text: '2 only' },
      { key: 'C', text: 'Both 1 and 2' },
      { key: 'D', text: 'Neither 1 nor 2' },
    ],
    officialAnswer: 'C',
    difficulty: 'Moderate',
    syllabusRef: 'Indian Polity - Fundamental Rights (Article 32 & 226)',
    solved: true,
    bookmarked: true,
  },
  {
    id: 'pyq-2024-env-2',
    year: 2024,
    stage: 'Prelims',
    paper: 'GS-1',
    subject: 'Environment & Ecology',
    topic: 'Biodiversity & Species in News',
    questionText: 'Consider the following species:\n1. Cheetah\n2. Sloth Bear\n3. Lion-tailed Macaque\nHow many of the above naturally occur in India in the wild?',
    options: [
      { key: 'A', text: 'Only one' },
      { key: 'B', text: 'Only two' },
      { key: 'C', text: 'All three' },
      { key: 'D', text: 'None' },
    ],
    officialAnswer: 'B',
    difficulty: 'Hard',
    syllabusRef: 'Environment - Wildlife Protection Act & Endemic Species',
    solved: false,
    bookmarked: true,
  },
  {
    id: 'pyq-2023-eco-1',
    year: 2023,
    stage: 'Prelims',
    paper: 'GS-1',
    subject: 'Indian Economy',
    topic: 'Central Bank Digital Currency & Monetary Base',
    questionText: 'With reference to Central Bank Digital Currencies (CBDCs), consider the following statements:\n1. It is possible to make payments in a digital currency without using the US dollar or SWIFT system.\n2. A digital currency can be distributed with conditionality programmed into it such as a time-frame for spending it.\nWhich of the statements given above is/are correct?',
    options: [
      { key: 'A', text: '1 only' },
      { key: 'B', text: '2 only' },
      { key: 'C', text: 'Both 1 and 2' },
      { key: 'D', text: 'Neither 1 nor 2' },
    ],
    officialAnswer: 'C',
    difficulty: 'Moderate',
    syllabusRef: 'Economy - Banking & Digital Financial Architecture',
    solved: true,
    bookmarked: false,
  },
  {
    id: 'pyq-2023-csat-1',
    year: 2023,
    stage: 'Prelims',
    paper: 'CSAT',
    subject: 'CSAT Aptitude',
    topic: 'Number Systems & Divisibility',
    questionText: 'What is the remainder when 85 × 87 × 89 × 91 × 95 × 96 is divided by 100?',
    options: [
      { key: 'A', text: '0' },
      { key: 'B', text: '1' },
      { key: 'C', text: '2' },
      { key: 'D', text: '4' },
    ],
    officialAnswer: 'A',
    difficulty: 'Easy',
    syllabusRef: 'CSAT - Basic Numeracy & Divisibility Rules',
    solved: true,
    bookmarked: false,
  },
  {
    id: 'pyq-2022-his-1',
    year: 2022,
    stage: 'Prelims',
    paper: 'GS-1',
    subject: 'Ancient History & Culture',
    topic: 'Ashokan Inscriptions & Major Rock Edicts',
    questionText: 'Consider the following pairs (Site of Ashoka’s major rock edicts : Location in the State of):\n1. Dhauli : Odisha\n2. Erragudi : Andhra Pradesh\n3. Jaugada : Madhya Pradesh\n4. Kalsi : Karnataka\nHow many pairs given above are correctly matched?',
    options: [
      { key: 'A', text: 'Only one pair' },
      { key: 'B', text: 'Only two pairs' },
      { key: 'C', text: 'Only three pairs' },
      { key: 'D', text: 'All four pairs' },
    ],
    officialAnswer: 'B',
    difficulty: 'Hard',
    syllabusRef: 'Art & Culture - Mauryan Architecture & Inscriptions',
    solved: false,
    bookmarked: true,
  },
  {
    id: 'pyq-2021-geo-1',
    year: 2021,
    stage: 'Prelims',
    paper: 'GS-1',
    subject: 'Geography',
    topic: 'Ocean Currents & Atmospheric Circulation',
    questionText: 'Consider the following statements:\n1. In the tropical zone, the western sections of the oceans are warmer than the eastern sections owing to the influence of trade winds.\n2. In the temperate zone, westerlies make the eastern sections of oceans warmer than the western sections.\nWhich of the statements given above is/are correct?',
    options: [
      { key: 'A', text: '1 only' },
      { key: 'B', text: '2 only' },
      { key: 'C', text: 'Both 1 and 2' },
      { key: 'D', text: 'Neither 1 nor 2' },
    ],
    officialAnswer: 'C',
    difficulty: 'Moderate',
    syllabusRef: 'Physical Geography - Oceanography & Climatology',
    solved: true,
    bookmarked: false,
  },
  {
    id: 'pyq-2024-mains-gs2-1',
    year: 2024,
    stage: 'Mains',
    paper: 'GS-2',
    subject: 'Indian Polity & Governance',
    topic: 'Federalism & Governor Office',
    marks: 15,
    directiveWord: 'Critically Analyze',
    questionText: 'The office of the Governor in India has often been caught in constitutional friction with elected State Governments. Critically analyze the discretionary powers of the Governor under the Indian Constitution and suggest institutional reforms to restore cooperative federalism.',
    modelAnswerFramework: '1. Introduction: Constitutional position under Art 153-163; Shamsher Singh v. State of Punjab dictum that Governor is a constitutional head acting on aid & advice.\n2. Areas of Friction: Discretion in reserving bills (Art 200), recommendation of President Rule (Art 356), hung assembly government invitation.\n3. Landmark Judgments: SR Bommai (1994), Nabam Rebia (2016), Rameshwar Prasad (2006).\n4. Recommendations: Sarkaria Commission (consultation with CM before appointment), Punchhi Commission (amendment of Art 356 & clear guidelines on bill assent timelines).\n5. Conclusion: Way forward emphasizing constitutional morality over political expediency.',
    difficulty: 'Hard',
    syllabusRef: 'GS-2 - Functions & Responsibilities of Union & States, Federal Issues',
    solved: false,
    bookmarked: true,
  },
  {
    id: 'pyq-2023-mains-gs3-1',
    year: 2023,
    stage: 'Mains',
    paper: 'GS-3',
    subject: 'Indian Economy & Agriculture',
    topic: 'Direct Farm Subsidies & WTO Compliance',
    marks: 15,
    directiveWord: 'Discuss',
    questionText: 'What are the direct and indirect subsidies provided to farm sector in India? Discuss the issues raised by the World Trade Organization (WTO) in relation to these subsidies.',
    modelAnswerFramework: '1. Introduction: Define farm subsidies in India (~2% of GDP); differentiate input subsidies (indirect: power, fertilizer, canal water) and output support (direct: PM-KISAN, PMFBY).\n2. Indirect vs Direct Mechanisms: Fertilizer subsidy (Urea NBS), subsidized credit (KCC interest subvention), power subsidies.\n3. WTO Concerns: Agreement on Agriculture (AoA) traffic-light boxes - Green Box (allowed), Blue Box (production limiting), Amber Box (trade distorting). The 10% de minimis limit for developing countries and controversy over MSP procurement for food security.\n4. India Stand: Peace Clause invocation (Bali Ministerial), demanding permanent solution for Public Stockholding for Food Security.\n5. Conclusion: Need to shift from input price distortion to income support (Direct Benefit Transfer).',
    difficulty: 'Moderate',
    syllabusRef: 'GS-3 - Issues related to direct and indirect farm subsidies and MSP',
    solved: true,
    bookmarked: true,
  },
  {
    id: 'pyq-2022-mains-gs4-1',
    year: 2022,
    stage: 'Mains',
    paper: 'GS-4',
    subject: 'Ethics, Integrity & Aptitude',
    topic: 'Foundational Values & Public Interest',
    marks: 10,
    directiveWord: 'Elucidate',
    questionText: '“Integrity is a value that empowers the human being.” Justify with suitable illustrations what you understand by integrity in the context of public administration.',
    modelAnswerFramework: '1. Definition: Integrity as wholeness, consistency between moral conviction, word, and deed, even when unobserved.\n2. Nolan Committee 7 Principles of Public Life: Selflessness, Integrity, Objectivity, Accountability, Openness, Honesty, Leadership.\n3. Public Administration Dimensions: Financial probity, non-partisan decision making, moral courage to give objective advice to ministers.\n4. Real Examples: T.N. Seshan (Election Commission reforms), Armstrong Pame (The Miracle Road built without government funds), Dr. APJ Abdul Kalam.\n5. Conclusion: Integrity as the bedrock that converts bureaucratic authority into public trust.',
    difficulty: 'Moderate',
    syllabusRef: 'GS-4 - Aptitude and foundational values for Civil Service, Integrity',
    solved: false,
    bookmarked: false,
  },
];

// 6. MAINS DIRECTIVE WORDS GUIDE
export const DIRECTIVE_WORDS_GUIDE: DirectiveWordGuide[] = [
  {
    word: 'Discuss',
    meaning: 'Explore various facets of the topic by presenting logical arguments, evidence, and multiple viewpoints.',
    approach: 'Write a balanced narrative covering both affirmative and opposing sides, supported by facts, reports, and examples.',
    recommendedStructure: 'Introduction (Definitions/Context) → 3-4 arguments in favor → 3-4 counter-arguments or caveats → Way Forward → Balanced Conclusion.',
    exampleQuestion: 'Discuss the potential of the Blue Economy in India with special focus on coastal livelihoods and environmental sustainability.',
  },
  {
    word: 'Critically Analyze / Critically Examine',
    meaning: 'Do not just describe. Dissect the issue down to its foundational elements, identify flaws, limitations, and underlying assumptions.',
    approach: 'Take an objective stance. Highlight why an initiative succeeded or failed, what the systemic bottlenecks are, and back claims with committee recommendations.',
    recommendedStructure: 'Context & Mandate → Strengths/Achievements (30%) → Critical Gaps & Vulnerabilities (50%) → Institutional Solutions (20%).',
    exampleQuestion: 'Critically analyze the performance of the Insolvency and Bankruptcy Code (IBC) in resolving stressed banking assets in India.',
  },
  {
    word: 'Elucidate / Explain',
    meaning: 'Make something clear and transparent; unfold complex concepts with lucid language, examples, and causal relationships.',
    approach: 'Assume the examiner seeks conceptual clarity. Connect causes with their visible effects step-by-step.',
    recommendedStructure: 'Clear definition/origin → Core mechanism breakdown with diagram/flowchart → Practical application/examples → Brief concluding remark.',
    exampleQuestion: 'Elucidate the geophysical factors responsible for the formation and trajectory of tropical cyclones in the Bay of Bengal.',
  },
  {
    word: 'Evaluate / Assess',
    meaning: 'Pass an informed judgment on the worth, effectiveness, or impact of a policy, scheme, or event based on predefined metrics.',
    approach: 'Weigh outcomes against stated goals. Contrast targets vs actual achievements (e.g. NITI Aayog indices, CAG findings).',
    recommendedStructure: 'Stated Objectives & Benchmarks → Tangible positive outcomes achieved → Shortfalls & missed targets → Prescriptive verdict & Way Forward.',
    exampleQuestion: 'Evaluate the role of the National Green Tribunal (NGT) in upholding the Polluter Pays Principle and environmental jurisprudence in India.',
  },
  {
    word: 'Substantiate / Justify',
    meaning: 'Provide concrete proof, authentic data, judicial precedents, constitutional provisions, or case studies to substantiate a given statement.',
    approach: 'You must validate the premise given in the question using undeniable empirical evidence.',
    recommendedStructure: 'Affirm the premise → Evidence point 1 (Data/Survey) → Evidence point 2 (Constitutional/Legal provisions) → Evidence point 3 (Case Study) → Concluding summary.',
    exampleQuestion: '“Digital public infrastructure has revolutionized financial inclusion in India.” Substantiate with relevant data and case studies.',
  },
];

// 7. DEFAULT TIMETABLE SESSIONS
export const DEFAULT_TIMETABLE_SESSIONS: TimetableSession[] = [
  {
    id: 'tt-1',
    dayOfWeek: 'Monday',
    timeSlot: '06:00 - 08:00',
    subject: 'Indian Polity & Governance',
    paper: 'GS-2',
    topic: 'Fundamental Rights (Art 19-22) & Judicial Precedents',
    durationMinutes: 120,
    completed: true,
    blockType: 'Core GS',
  },
  {
    id: 'tt-2',
    dayOfWeek: 'Monday',
    timeSlot: '08:30 - 10:00',
    subject: 'Daily Current Affairs & Editorials',
    paper: 'GS-1 & GS-2',
    topic: 'The Hindu & Indian Express editorial deconstruction + Note making',
    durationMinutes: 90,
    completed: true,
    blockType: 'Current Affairs',
  },
  {
    id: 'tt-3',
    dayOfWeek: 'Monday',
    timeSlot: '11:00 - 13:30',
    subject: 'Optional Subject (Paper 1)',
    paper: 'Optional',
    topic: 'Thinkers & Ideological Foundations (Notes revision)',
    durationMinutes: 150,
    completed: false,
    blockType: 'Optional',
  },
  {
    id: 'tt-4',
    dayOfWeek: 'Monday',
    timeSlot: '15:00 - 16:30',
    subject: 'CSAT Aptitude & Mental Ability',
    paper: 'CSAT',
    topic: 'Reading Comprehension Speed Drills & Syllogisms',
    durationMinutes: 90,
    completed: false,
    blockType: 'CSAT',
  },
  {
    id: 'tt-5',
    dayOfWeek: 'Monday',
    timeSlot: '17:00 - 18:30',
    subject: 'Mains Daily Answer Writing (2 Questions)',
    paper: 'GS-2',
    topic: 'Governor Discretionary Powers & Cooperative Federalism',
    durationMinutes: 90,
    completed: false,
    blockType: 'Answer Writing',
  },
  {
    id: 'tt-6',
    dayOfWeek: 'Monday',
    timeSlot: '20:30 - 22:00',
    subject: 'Daily Recap & Micro-Flashcards',
    paper: 'GS-1',
    topic: 'Active recall of day’s notes + 20 Prelims MCQs test',
    durationMinutes: 90,
    completed: false,
    blockType: 'Revision',
  },
];

// Helper functions for local storage persistence
export const studyPlanStorage = {
  getCompletedTopicIds: (): string[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_ROADMAP);
      return stored ? JSON.parse(stored) : ['m1-w1-t1', 'm1-w1-t2', 'm1-w1-t3', 'm1-w1-t4'];
    } catch {
      return ['m1-w1-t1', 'm1-w1-t2', 'm1-w1-t3', 'm1-w1-t4'];
    }
  },

  setTopicCompleted: (topicId: string, completed: boolean): string[] => {
    try {
      const current = studyPlanStorage.getCompletedTopicIds();
      let updated: string[];
      if (completed) {
        updated = Array.from(new Set([...current, topicId]));
      } else {
        updated = current.filter((id) => id !== topicId);
      }
      localStorage.setItem(STORAGE_KEY_ROADMAP, JSON.stringify(updated));
      return updated;
    } catch {
      return [];
    }
  },

  getPersonalizedProfile: (): PersonalizedProfile => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_PERSONALIZED);
      return stored
        ? JSON.parse(stored)
        : {
            targetYear: '2027',
            aspirantType: 'full-time',
            dailyHours: 8,
            optionalSubject: 'Political Science & International Relations (PSIR)',
            stage: 'intermediate',
            weakAreas: ['CSAT Permutations', 'Ancient History Chronology', 'Mains Case Studies Timing'],
            startDate: '2025-01-01',
          };
    } catch {
      return {
        targetYear: '2027',
        aspirantType: 'full-time',
        dailyHours: 8,
        optionalSubject: 'Political Science & International Relations (PSIR)',
        stage: 'intermediate',
        weakAreas: ['CSAT Permutations', 'Ancient History Chronology'],
        startDate: '2025-01-01',
      };
    }
  },

  savePersonalizedProfile: (profile: PersonalizedProfile): void => {
    try {
      localStorage.setItem(STORAGE_KEY_PERSONALIZED, JSON.stringify(profile));
    } catch (e) {
      console.error(e);
    }
  },

  getBacklogs: (): BacklogItem[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_BACKLOGS);
      return stored
        ? JSON.parse(stored)
        : [
            {
              id: 'bl-1',
              title: 'British Expansion: Plassey & Buxar Treaties',
              subject: 'Modern History',
              paper: 'GS-1',
              estimatedMinutes: 90,
              originalDate: 'Yesterday',
              resolved: false,
            },
            {
              id: 'bl-2',
              title: 'Weekly 30 MCQ Diagnostic Test (Polity + History)',
              subject: 'Mock Practice',
              paper: 'Prelims GS-1',
              estimatedMinutes: 120,
              originalDate: '2 days ago',
              resolved: false,
            },
          ];
    } catch {
      return [];
    }
  },

  saveBacklogs: (backlogs: BacklogItem[]): void => {
    try {
      localStorage.setItem(STORAGE_KEY_BACKLOGS, JSON.stringify(backlogs));
    } catch (e) {
      console.error(e);
    }
  },

  getCustomTargets: (): CustomTarget[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CUSTOM_TARGETS);
      return stored
        ? JSON.parse(stored)
        : [
            {
              id: 'ct-1',
              title: 'Read 2nd ARC Report Summary (Ethics in Governance Chapter 2)',
              paper: 'GS-4',
              dueDate: 'This Friday',
              durationMinutes: 90,
              completed: false,
            },
            {
              id: 'ct-2',
              title: 'Plot all National Parks of Northeast India in Atlas',
              paper: 'GS-1',
              dueDate: 'Sunday',
              durationMinutes: 60,
              completed: false,
            },
          ];
    } catch {
      return [];
    }
  },

  saveCustomTargets: (targets: CustomTarget[]): void => {
    try {
      localStorage.setItem(STORAGE_KEY_CUSTOM_TARGETS, JSON.stringify(targets));
    } catch (e) {
      console.error(e);
    }
  },

  getPyqState: (): { solvedIds: string[]; bookmarkedIds: string[] } => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_PYQ_STATE);
      return stored
        ? JSON.parse(stored)
        : {
            solvedIds: ['pyq-2024-pol-1', 'pyq-2023-eco-1', 'pyq-2023-csat-1', 'pyq-2021-geo-1', 'pyq-2023-mains-gs3-1'],
            bookmarkedIds: ['pyq-2024-pol-1', 'pyq-2024-env-2', 'pyq-2022-his-1', 'pyq-2024-mains-gs2-1', 'pyq-2023-mains-gs3-1'],
          };
    } catch {
      return { solvedIds: [], bookmarkedIds: [] };
    }
  },

  savePyqState: (state: { solvedIds: string[]; bookmarkedIds: string[] }): void => {
    try {
      localStorage.setItem(STORAGE_KEY_PYQ_STATE, JSON.stringify(state));
    } catch (e) {
      console.error(e);
    }
  },

  getTimetableSessions: (): TimetableSession[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_TIMETABLE);
      return stored ? JSON.parse(stored) : DEFAULT_TIMETABLE_SESSIONS;
    } catch {
      return DEFAULT_TIMETABLE_SESSIONS;
    }
  },

  saveTimetableSessions: (sessions: TimetableSession[]): void => {
    try {
      localStorage.setItem(STORAGE_KEY_TIMETABLE, JSON.stringify(sessions));
    } catch (e) {
      console.error(e);
    }
  },
};
