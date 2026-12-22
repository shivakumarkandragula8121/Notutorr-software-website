export interface NavItem {
  label: string;
  href: string;
  description?: string;
  badge?: string;
  iconName?: string;
}

export interface MegaMenuCategory {
  title: string;
  items: NavItem[];
}

export const WEBSITE_NAV = {
  products: [
    {
      title: 'Core Applications',
      items: [
        {
          label: 'Notutorr Dashboard',
          href: '/product',
          description: 'Unified standalone desktop workspace for Windows & macOS.',
          badge: 'v2.5.0',
          iconName: 'Laptop',
        },
        {
          label: 'Smart Notebook',
          href: '/features#notebook',
          description: 'Block editor and GS 1–4 syllabus-mapped binders.',
          badge: 'Popular',
          iconName: 'BookOpen',
        },
        {
          label: '19 Subject Classrooms',
          href: '/features#learning',
          description: 'Curated curriculum, topic dossiers, and structured classes.',
          iconName: 'GraduationCap',
        },
        {
          label: 'Daily Current Affairs',
          href: '/features#current-affairs',
          description: 'Bilingual news capsules, GS tags, and watermark export.',
          badge: 'Daily',
          iconName: 'Newspaper',
        },
      ],
    },
    {
      title: 'Intelligence & Assessment',
      items: [
        {
          label: "15 Year PYQ's",
          href: '/features#pyqs',
          description: 'Prelims & Mains past paper bank with multilingual model answers.',
          iconName: 'Database',
        },
        {
          label: 'Test Series',
          href: '/features#test-series',
          description: 'Timed mock tests, real-time rank simulation, and diagnostic scorecards.',
          iconName: 'CheckSquare',
        },
        {
          label: '24/7 Notutorr Professor',
          href: '/features#ai-tutor',
          description: 'Contextual mentor for doubt breakdown and model answer structuring.',
          badge: 'AI',
          iconName: 'Sparkles',
        },
        {
          label: 'Officers Space Community',
          href: '/features#officers-space',
          description: 'Exclusive peer debate chambers under the Officer Charter.',
          badge: 'Premium',
          iconName: 'Shield',
        },
      ],
    },
  ] as MegaMenuCategory[],
  features: [
    {
      label: 'All Capabilities',
      href: '/features',
      description: 'Comprehensive directory of all Notutorr preparation modules.',
      iconName: 'Layers',
    },
    {
      label: 'Offline-First Engine',
      href: '/features#offline',
      description: 'Zero cloud reliance. Local database operates 100% offline.',
      iconName: 'WifiOff',
    },
    {
      label: 'Distraction-Free Desktop',
      href: '/features#desktop',
      description: 'No tabs, no notifications, no algorithmic social feeds.',
      iconName: 'Focus',
    },
    {
      label: 'Aspirants Directory & Admin Control',
      href: '/features#admin',
      description: 'Central operations portal for mentors and institutional academies.',
      iconName: 'Sliders',
    },
  ] as NavItem[],
  forAspirants: [
    {
      label: 'Working Professionals',
      href: '/for-aspirants#working-professionals',
      description: 'High-yield 2-hour daily study sprints and weekend consolidation.',
      iconName: 'Briefcase',
    },
    {
      label: 'Full-Time Aspirants',
      href: '/for-aspirants#full-time',
      description: 'Full 8-hour structured routine with Pomodoro & habit tracking.',
      iconName: 'Clock',
    },
    {
      label: 'College Beginners (CSE 2027/28)',
      href: '/for-aspirants#beginners',
      description: 'Foundational NCERT mapping and gradual optional subject building.',
      iconName: 'Compass',
    },
    {
      label: 'Optional Subject Specialists',
      href: '/for-aspirants#optionals',
      description: 'In-depth coverage for PSIR, Sociology, Geography, History & PubAd.',
      iconName: 'Bookmark',
    },
  ] as NavItem[],
  company: [
    { label: 'About Notutorr', href: '/about', iconName: 'Info' },
    { label: 'Notutorr Leadership', href: '/company', iconName: 'Users' },
    { label: 'Contact & Enquiry', href: '/contact', iconName: 'Mail' },
  ] as NavItem[],
};

export const PRICING_TIERS = [
  {
    id: 'free',
    name: 'Free Plan',
    tier: 'FREE – Start',
    price: 0,
    period: 'forever',
    annualPrice: 0,
    tagline: 'Start your UPSC journey with the right strategy, structure, and core resources.',
    includesPrefix: '',
    highlight: false,
    badge: 'Free Forever',
    features: [
      'Free software access for Web, Windows & macOS',
      'Personalised UPSC study plan & daily schedule',
      '15 years of Prelims & Mains Previous Year Questions (2011–2026)',
      'Daily Current Affairs & editorial digests',
      'Complete 10-Month UPSC Strategy Roadmap',
      'Core Notutorr learning workspace',
    ],
    ctaText: 'Start Free',
    ctaLink: '/app',
  },
  {
    id: 'essential',
    name: 'Essential Plan',
    tier: 'ESSENTIAL – Organise',
    price: 149,
    period: 'month',
    annualPrice: 1428,
    tagline: 'Go beyond passive reading. Build daily discipline, smart notes, and study habits.',
    includesPrefix: 'Everything in Free, plus:',
    highlight: false,
    badge: 'Self-Study',
    features: [
      'Smart Notebook – GS 1–4 syllabus binders & slash-block editor',
      'Aspirant Performance – Syllabus coverage & accuracy analytics',
      'Habit Tracker – Daily consistency streaks & Pomodoro sprints',
      'Skills Development – Structured personal & analytical skill logs',
      'Daily Planner & Personal Reflection Journal',
    ],
    ctaText: 'Choose Essential',
    ctaLink: '/download',
  },
  {
    id: 'pro',
    name: 'Pro Scholar',
    tier: 'PRO SCHOLAR – Learn & Practise',
    price: 499,
    period: 'month',
    annualPrice: 4788,
    tagline: 'The complete UPSC learning and testing suite—systematic study meets rigorous practice.',
    includesPrefix: 'Everything in Free & Essential, plus:',
    highlight: true,
    badge: 'Most Popular',
    features: [
      '19 Subject Classrooms – Comprehensive GS & Optional study materials',
      'Topic-Wise PYQ Practice – Micro-topic trends & bilingual explanations',
      '45,000+ MCQ Practice Bank – Adaptive drills by difficulty tier',
      'Comprehensive Test Series – Subject, topic & full-paper Prelims mocks',
      'Weekly Live Prelims Mock Tests – Real-time national percentile simulation',
    ],
    ctaText: 'Get Pro Scholar',
    ctaLink: '/download',
  },
  {
    id: 'premium',
    name: 'Premium Officer',
    tier: 'PREMIUM OFFICER – Master & Excel',
    price: 999,
    period: 'month',
    annualPrice: 9588,
    tagline: 'Mentorship, instant AI Mains evaluation, and peer discourse built for top ranks.',
    includesPrefix: 'Everything in Pro Scholar, plus:',
    highlight: false,
    badge: 'Officer Standing',
    features: [
      '24/7 AI Professor (Professor Hoot) – Instant syllabus doubt resolution',
      'Mains Answer Writing Evaluation – Constitutional & 2nd ARC rubric feedback',
      'Weekly Essay Mock Tests – Philosophical & contemporary essay reviews',
      'Officers Space – Exclusive peer debate chambers across India',
      'Focused Preparation Network – High-signal academic community',
    ],
    ctaText: 'Go Premium Officer',
    ctaLink: '/download',
  },
];

export const PRICING_PLANS = PRICING_TIERS;

export const STUDENT_TESTIMONIALS = [
  {
    name: 'Anisha Rao',
    attempt: 'Working Professional · CSE 2026',
    optional: 'Geography Optional',
    location: 'Visakhapatnam, AP',
    avatar: '/assets/website/opt/avatar-anisha.webp',
    quote:
      'I get barely two hours before work. Opening the desktop app without browser tabs or YouTube recommendations lets me finish a 45-minute PYQ set and revise my Geography maps before logging into office.',
    verifiedBadge: 'Early Cohort',
  },
  {
    name: 'Raj Singuri',
    attempt: 'Final-Year B.A. · Early Prep',
    optional: 'Sociology Optional',
    location: 'Kolkata, WB',
    avatar: '/assets/website/opt/avatar-raj.webp',
    quote:
      'Having daily current affairs, my Sociology notes, and the Prelims question bank in one place stopped me from hoarding random PDFs on Telegram.',
    verifiedBadge: 'Early Cohort',
  },
  {
    name: 'Roshan Verma',
    attempt: 'Full-Time Aspirant · ORN',
    optional: 'Anthropology Optional',
    location: 'New Delhi',
    avatar: '/assets/website/opt/avatar-roshan.webp',
    quote:
      'Most apps either push video ads or bury you in cluttered feeds. Notutorr feels like a clean desk—my Anthropology binders stay offline on my laptop and Professor Hoot helps me structure 10-markers fast.',
    verifiedBadge: 'Early Cohort',
  },
];

export const SYSTEM_SPECS = {
  windows: {
    os: 'Windows 10 / Windows 11 (64-bit)',
    installerType: 'Standard Windows Installer (NSIS .exe)',
    downloadSize: '147.1 MB',
    installedSize: '~380 MB',
    sha256: 'AC00B5AC8270019CE5B4E939092B0EF6ECD4A8F8748A184AA8D03CFDB431ECB5',
    ram: '4 GB RAM minimum (8 GB recommended)',
    processor: 'Intel Core i3 / AMD Ryzen 3 or higher',
  },
  macos: {
    os: 'macOS 12 Monterey, 13 Ventura, 14 Sonoma & 15 Sequoia',
    installerType: 'Universal App Bundle (.zip with native launcher & DMG builder)',
    downloadSize: '15.7 MB',
    installedSize: '~350 MB',
    sha256: '5737748BDCE86DAF6F423993CCAE1A22A8ADCD0B1DA9CE5A21DFE17836416B5D',
    architecture: 'Universal (Apple Silicon M1–M4 & Intel x64)',
    ram: '4 GB unified memory minimum (8 GB recommended)',
    processor: 'Apple Silicon or 64-bit Intel processor',
  },
};

export const INVESTOR_METRICS = [
  {
    value: '19',
    label: 'Subject Classrooms',
    detail: 'NCERTs to GS 1–4 and Optionals in one syllabus tree',
    accent: 'text-[#007F88]',
  },
  {
    value: '45,000+',
    label: 'Practice & PYQs',
    detail: '15 years of UPSC past papers plus timed OMR mocks',
    accent: 'text-[#1677F8]',
  },
  {
    value: '<1.2s',
    label: 'Offline Startup',
    detail: 'Notes live on your device and open even without Wi-Fi',
    accent: 'text-[#0B1728]',
  },
  {
    value: '3 Exams',
    label: 'Unified Prep',
    detail: 'Built for UPSC CSE alongside APPSC and TGPSC',
    accent: 'text-[#D97706]',
  },
];

export const PLAYGROUND_AI_PROMPTS = [
  {
    id: 'art72',
    chip: 'Article 72 vs 161 (GS-2)',
    subject: 'GS-2 · Indian Polity · 10 Marks',
    question:
      'Compare the pardoning power of the President (Article 72) with that of the Governor (Article 161) with judicial safeguards.',
    score: '7.5 / 10',
    scoreLabel: 'Strong Constitutional Structure',
    intro:
      'Executive clemency under Articles 72 and 161 is not an act of private grace, but a constitutional safeguard against judicial error (Kehar Singh v. Union of India).',
    points: [
      'Court-Martial Jurisdiction: Only the President can grant pardon or relief for sentences by a military Court Martial; the Governor has no parallel power.',
      'Death Sentence Scope: Both may suspend, remit, or commute death penalties, yet only the President can grant a complete pardon in death-row cases.',
      'Territorial Mandate: Union list matters fall under Art. 72; State executive competence governs Art. 161.',
    ],
    trap: 'Common Trap: Writing that Governors have zero authority over death sentences—they can still commute or remit under Art. 161 / CrPC.',
    conclusion:
      'Per Epuru Sudhakar (2006), clemency remains subject to limited judicial review against arbitrariness or mala fide intent, exercised strictly on ministerial aid and advice.',
  },
  {
    id: 'smog',
    chip: 'Photochemical Smog (GS-3)',
    subject: 'GS-3 · Environment · 10 Marks',
    question:
      'Discuss the formation mechanism and ecological impacts of photochemical smog in Indian metropolitan basins.',
    score: '8.0 / 10',
    scoreLabel: 'High-Yield Analytical Rubric',
    intro:
      'Unlike classical London sulphurous smog, photochemical (Los Angeles) smog forms in warm, sunny urban basins through sunlight-driven reactions.',
    points: [
      'Precursors & Reaction: Vehicular NOx and Volatile Organic Compounds (VOCs) react under intense UV radiation to form tropospheric Ozone (O3) and PAN.',
      'Indian Basin Vulnerability: Indo-Gangetic Plain winter temperature inversions trap primary pollutants over NCR and Tier-1 corridors.',
      'Impacts: Respiratory oxidative stress, crop leaf necrosis (yield loss), and accelerated elastomer/rubber degradation.',
    ],
    trap: 'Common Trap: Confusing stratospheric protective ozone with harmful ground-level tropospheric ozone (secondary pollutant).',
    conclusion:
      'Integrating BS-VI fuel transitions, NCAP airshed governance, and electric mass transit directly targets NOx–VOC precursors.',
  },
  {
    id: 'basic',
    chip: 'Basic Structure Doctrine (GS-2)',
    subject: 'GS-2 · Constitutional Law · 15 Marks',
    question:
      'Trace the evolution of the Basic Structure doctrine and evaluate its role in balancing parliamentary sovereignty and judicial review.',
    score: '8.5 / 10',
    scoreLabel: 'Topper Benchmark Outline',
    intro:
      'Propounded by a 13-judge bench in Kesavananda Bharati (1973), the doctrine holds that Article 368 permits constitutional amendment, not constitutional destruction.',
    points: [
      'Evolution: Shankari Prasad (1951) → Golaknath (1967) → Kesavananda (1973) → Minerva Mills (1980, harmony of FRs & DPSPs) → I.R. Coelho (2007, 9th Schedule review).',
      'Core Pillars: Supremacy of the Constitution, Secularism, Federalism, Separation of Powers, and Free & Fair Elections.',
      'Democratic Balance: Prevents majoritarian erosion of minority rights while leaving policy legislation firmly with Parliament.',
    ],
    trap: 'Common Trap: Assuming the Constitution defines an exhaustive list of Basic Structure features—it evolves case-by-case via judicial interpretation.',
    conclusion:
      'The doctrine acts as India’s constitutional anchor—preserving institutional continuity across changing electoral mandates.',
  },
];

export const PLAYGROUND_MCQ = {
  tag: 'UPSC Prelims PYQ · Indian Polity',
  question:
    'With reference to the Constitution of India, the Right to Privacy is protected as an intrinsic part of which fundamental right?',
  options: [
    { id: 'A', label: 'Article 14 — Equality before Law', pct: 3 },
    { id: 'B', label: 'Article 19(1)(a) — Freedom of Speech', pct: 5 },
    { id: 'C', label: 'Article 20 — Protection in Conviction', pct: 2 },
    { id: 'D', label: 'Article 21 — Life and Personal Liberty', pct: 90, isCorrect: true },
  ],
  explanation:
    'In Justice K.S. Puttaswamy (Retd.) vs Union of India (2017), a 9-judge Constitution Bench unanimously affirmed that Privacy is a fundamental right intrinsic to Article 21 (Life and Personal Liberty) and Part III.',
  trap: 'Common Trap: Students sometimes pick Article 19 due to informational expression, forgetting Puttaswamy anchored privacy directly inside Article 21.',
  hook: 'Memory Hook: "21 = Personal Space & Dignity" — Maneka Gandhi expanded Art. 21 due process, and Puttaswamy placed Privacy inside its core.',
};
