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
        { label: 'Notutorr Dashboard', href: '/product', description: 'Unified standalone desktop workspace for Windows & macOS.', badge: 'v2.5.0', iconName: 'Laptop' },
        { label: 'Smart Notebook', href: '/features#notebook', description: 'Notutorr block editor and GS syllabus-mapped binders.', badge: 'Popular', iconName: 'BookOpen' },
        { label: '19 Subject Classrooms', href: '/features#learning', description: 'Curated curriculum, topic dossiers, and structured classes.', iconName: 'GraduationCap' },
        { label: 'Daily Current Affairs', href: '/features#current-affairs', description: 'Bilingual news capsules, GS tags, and watermark export.', badge: 'Daily', iconName: 'Newspaper' },
      ],
    },
    {
      title: 'Intelligence & Assessment',
      items: [
        { label: "15 Year PYQ's", href: '/features#pyqs', description: 'Prelims & Mains past paper bank with multilingual model answers.', iconName: 'Database' },
        { label: 'Test Series', href: '/features#test-series', description: 'Timed mock tests, real-time rank simulation, and diagnostic report cards.', iconName: 'CheckSquare' },
        { label: '24/7 Notutorr Professor', href: '/features#ai-tutor', description: 'Contextual mentor for doubt breakdown and model answer structuring.', badge: 'AI', iconName: 'Sparkles' },
        { label: 'Officers Space Community', href: '/features#officers-space', description: 'Exclusive peer debate chambers under the Officer Charter.', badge: 'Premium', iconName: 'Shield' },
      ],
    },
  ],
  features: [
    { label: 'All Capabilities', href: '/features', description: 'Comprehensive directory of all 12 preparation engines.', iconName: 'Layers' },
    { label: 'Offline-First Engine', href: '/features#offline', description: 'Zero cloud reliance. Local JSON database operates 100% offline.', iconName: 'WifiOff' },
    { label: 'Distraction-Free Desktop', href: '/features#desktop', description: 'No tabs, no notifications, no algorithmic social feeds.', iconName: 'Focus' },
    { label: 'Aspirants Directory & Admin Control', href: '/features#admin', description: 'Central operations portal for mentors and institutional academies.', iconName: 'Sliders' },
  ],
  forAspirants: [
    { label: 'Working Professionals', href: '/for-aspirants#working-professionals', description: 'High-yield 2-hour daily study sprints and weekend consolidation.', iconName: 'Briefcase' },
    { label: 'Full-Time Aspirants', href: '/for-aspirants#full-time', description: 'Full 8-hour structured routine with Pomodoro & habit tracking.', iconName: 'Clock' },
    { label: 'College Beginners (CSE 2027/28)', href: '/for-aspirants#beginners', description: 'Foundational NCERT mapping and gradual optional subject building.', iconName: 'Compass' },
    { label: 'Optional Subject Specialists', href: '/for-aspirants#optionals', description: 'In-depth coverage for PSIR, Sociology, Geography, History & PubAd.', iconName: 'Bookmark' },
  ],
  company: [
    { label: 'About Notutorr', href: '/about', iconName: 'Info' },
    { label: 'Notutorr Leadership', href: '/company', iconName: 'Users' },
    { label: 'Contact & Enquiry', href: '/contact', iconName: 'Mail' },
  ],
};

export const PRICING_TIERS = [
  {
    id: 'free',
    name: 'Free Plan',
    tier: 'FREE – Start',
    price: 0,
    period: 'forever',
    annualPrice: 0,
    tagline: 'Start your UPSC journey with the right strategy, structure and resources.',
    includesPrefix: '',
    highlight: false,
    badge: 'Free Forever',
    features: [
      'Free software download for Windows and macOS',
      'Personalised UPSC study plan',
      'Access to 15 years of UPSC Prelims & Mains Previous Year Questions (PYQs)',
      'Daily Current Affairs updates',
      'Complete UPSC preparation planning and strategy',
      "Notutorr's 10-Month UPSC Roadmap to Crack UPSC",
      "Free customised study planner tailored to each aspirant's daily schedule",
      'Access to the core Notutorr learning ecosystem',
    ],
    ctaText: 'Download Free',
    ctaLink: '/download',
  },
  {
    id: 'essential',
    name: 'Essential Plan',
    tier: 'ESSENTIAL – Organise',
    price: 149,
    period: 'month',
    annualPrice: 1428,
    tagline: 'Go beyond preparation. Build discipline, productivity and consistent performance.',
    includesPrefix: 'Everything included in the Free Plan, plus:',
    highlight: false,
    badge: 'Self-Study',
    features: [
      'Smart Notebook – Organise and manage your study notes.',
      'Aspirant Performance – Monitor learning progress and performance.',
      'Habit Tracker – Build consistency and track daily habits.',
      'Skills Development – Develop and monitor essential personal and professional skills.',
      'Daily Planner – Organise daily tasks, priorities and activities.',
      'Personal Journal – Record reflections, thoughts and learning experiences.',
    ],
    ctaText: 'Get Essential Plan',
    ctaLink: '/download',
  },
  {
    id: 'pro',
    name: 'Pro Scholar',
    tier: 'PRO SCHOLAR – Learn & Practise',
    price: 499,
    period: 'month',
    annualPrice: 4788,
    tagline: 'Complete UPSC Learning & Test Preparation Ecosystem. Prepare systematically. Practise consistently. Perform confidently.',
    includesPrefix: 'Everything included in the Free and Essential Plans, plus:',
    highlight: true,
    badge: 'Most Popular',
    features: [
      'Learning Space – Complete UPSC learning space, comprehensive subject-wise study materials, structured revision notes & topic-wise resources.',
      'PYQ Practice – Topic-wise & subject-wise Previous Year Questions with exam-oriented question analysis.',
      'MCQ Practice – Topic-wise & subject-wise MCQ question banks and performance-based practice sessions.',
      'Comprehensive Test Series – Subject-wise, topic-wise, full-paper test series & Prelims mock examinations.',
      'Mock Test Programme – Full-length UPSC Prelims mock tests, exam-simulation practice & performance evaluation.',
      'Weekly Live Prelims Mock Tests – Real-time timed mock examinations & competitive performance assessment.',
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
    tagline: 'The Complete UPSC Preparation & Mentorship Ecosystem. Prepare Like an Aspirant. Think Like an Officer.',
    includesPrefix: 'Everything included in Free, Essential and Pro Scholar plans, plus:',
    highlight: false,
    badge: 'Officer Standing',
    features: [
      'Complete Video Learning Space – Topic-wise explanatory video lectures, chapter-wise lessons & structured subject-wise programmes.',
      '24/7 AI Professor – Round-the-clock AI doubt-solving, instant explanations & personalised UPSC academic assistance.',
      'Answer Writing Excellence – Regular UPSC Mains answer-writing sessions, structured improvement & evaluation feedback.',
      'Weekly Essay Mock Tests – Weekly contemporary & philosophical essay mocks with structuring guidance & feedback.',
      'Officers Space – Exclusive India-wide aspirant community for meaningful academic discussions, current affairs & strategy sharing.',
      'Focused Preparation Network – No endless scrolling or distractions; a dedicated space to connect, discuss, learn and grow together.',
    ],
    ctaText: 'Get Premium Officer',
    ctaLink: '/download',
  },
];

export const PRICING_PLANS = PRICING_TIERS;

export const STUDENT_TESTIMONIALS = [
  {
    name: 'Anisha',
    attempt: 'UPSC CSE 2027 Aspirant',
    optional: 'Geography Optional',
    location: 'Visakhapatnam, Andhra Pradesh',
    avatar: '/assets/website/avatar-anisha.jpg',
    quote: 'As a working professional preparing for civil services, time is my scarcest asset. Notutorr’s offline desktop workspace loads in less than a second, keeps my Geography Optional maps and GS binders neatly organized, and lets me do 45-minute timed PYQ sprints before office hours without any distractions.',
    verifiedBadge: 'Verified Candidate (ASP-2027-10492)',
  },
  {
    name: 'Raj Singuri',
    attempt: 'UPSC CSE 2028 Aspirant',
    optional: 'Sociology Optional',
    location: 'Kolkata, West Bengal',
    avatar: '/assets/website/avatar-raj.jpg',
    quote: 'Balancing college graduation with early UPSC CSE 2028 preparation felt overwhelming until I switched to Notutorr. Having daily current affairs, structured Sociology Optional notes, and a calm study planner in one place helps me stay consistent every single day after classes.',
    verifiedBadge: 'Verified Candidate (ASP-2028-04128)',
  },
  {
    name: 'Roshan Verma',
    attempt: 'UPSC CSE 2027 Aspirant',
    optional: 'Anthropology Optional',
    location: 'New Delhi',
    avatar: '/assets/website/avatar-roshan.jpg',
    quote: 'As a full-time aspirant in New Delhi, my preparation used to be scattered across 18 browser tabs and disorganized PDFs. Notutorr gives me a quiet, distraction-free workspace where my Anthropology Optional binders, 15-year past papers, and 24/7 AI Professor live together offline.',
    verifiedBadge: 'Verified Candidate (ASP-2027-11920)',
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
    os: 'macOS 12 Monterey, macOS 13 Ventura, macOS 14 Sonoma, or macOS 15 Sequoia',
    installerType: 'Universal App Bundle (.zip with native launcher & DMG generator)',
    downloadSize: '15.7 MB',
    installedSize: '~350 MB',
    sha256: '5737748BDCE86DAF6F423993CCAE1A22A8ADCD0B1DA9CE5A21DFE17836416B5D',
    architecture: 'Universal (Apple Silicon M1/M2/M3/M4 & Intel x64)',
    ram: '4 GB unified memory minimum (8 GB recommended)',
    processor: 'Apple Silicon or 64-bit Intel processor',
  },
};
