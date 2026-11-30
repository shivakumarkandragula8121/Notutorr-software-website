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
    { label: 'About Notutorr', href: '/about', description: 'Our founding manifesto, pedagogy, and engineering philosophy.', iconName: 'Info' },
    { label: 'Company & Leadership', href: '/company', description: 'The software team reimagining civil services education.', iconName: 'Users' },
    { label: 'Contact & Institutional Demos', href: '/contact', description: 'Get in touch for student inquiries or academy enterprise setups.', iconName: 'Mail' },
  ],
};

export const PRICING_TIERS = [
  {
    id: 'free',
    name: 'Free Plan',
    tier: 'Free Tier',
    price: 0,
    period: 'month',
    annualPrice: 0,
    tagline: 'Start your structured UPSC preparation with essential daily tools.',
    highlight: false,
    badge: 'Free Forever',
    features: [
      'Notutorr Desktop Software (Windows & macOS)',
      'Study Plan & Daily Planner',
      'Daily Current Affairs',
      'Previous Year Questions (PYQs)',
      'Habit Tracker & Skills Tracker',
      'Private Reflective Journal',
    ],
    ctaText: 'Download Free',
    ctaLink: '/download',
  },
  {
    id: 'essential',
    name: 'Essential Plan',
    tier: 'Basic Tier',
    price: 149,
    period: 'month',
    annualPrice: 1430,
    tagline: 'Foundational study tools for self-directed civil service scholars.',
    highlight: false,
    badge: 'Self-Study',
    features: [
      'Notutorr Smart Notebook with GS-1 to GS-4 binders',
      'Daily Current Affairs capsules with GS tags & editorial summaries',
      'Full 15-Year Prelims & Mains PYQ searchable database',
      'Today’s study plan scheduler and habit streak tracker',
      '100% offline-first local database on Windows & Mac',
      'Standard community support & automatic software updates',
    ],
    ctaText: 'Get Essential Plan',
    ctaLink: '/download',
  },
  {
    id: 'pro',
    name: 'Pro Scholar',
    tier: 'Pro Tier',
    price: 499,
    period: 'month',
    annualPrice: 4790,
    tagline: 'Complete intelligence, rigorous mock tests, and 24/7 AI mentorship.',
    highlight: true,
    badge: 'Most Popular',
    features: [
      'Everything in Essential Plan',
      '24/7 AI Professor — Instant doubt solving & answer structuring',
      'Full Prelims & Mains Mock Test Series with diagnostic report cards',
      'Bilingual Hindi & Telugu model answers with UPSC evaluation keys',
      'Advanced performance analytics & syllabus completion heatmap',
      'Pomodoro focus session timer and private reflective journal',
      'Priority ticket resolution & academic grievance redressal',
    ],
    ctaText: 'Get Pro Scholar',
    ctaLink: '/download',
  },
  {
    id: 'premium',
    name: 'Premium Officer',
    tier: 'Officer Tier',
    price: 999,
    period: 'month',
    annualPrice: 9590,
    tagline: 'Elite civil services preparation suite with full lecture classrooms and debate chambers.',
    highlight: false,
    badge: 'Officer Standing',
    features: [
      'Everything in Pro Scholar Plan',
      'Officers Space — India’s premier peer debate & discussion community',
      'Full Course Video Classes across all 19 civil services subjects',
      'Exclusive Live Debate Rooms with real-time participation & stars',
      'Direct Mentor Allocation & personalized preparation audit',
      'Candidate Dossier synchronization with institutional academies',
      'Officer Charter standing & VIP early access to all beta modules',
    ],
    ctaText: 'Get Premium Officer',
    ctaLink: '/download',
  },
];

export const PRICING_PLANS = PRICING_TIERS;

export const STUDENT_TESTIMONIALS = [
  {
    name: 'Shivakumar Kandragula',
    attempt: 'UPSC CSE 2027 Aspirant',
    optional: 'Geography Optional',
    location: 'Hyderabad, Telangana',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    quote: 'Before Notutorr, my preparation was scattered across 18 browser tabs, disorganized Telegram PDFs, and distracting video apps. Having a single, dark, borderless desktop app where my GS binders, daily editorials, and 15-year past papers live together offline has doubled my daily retention.',
    verifiedBadge: 'Verified Candidate (ASP-2027-10492)',
  },
  {
    name: 'Ananya Roy',
    attempt: 'UPSC CSE 2026 Candidate',
    optional: 'Sociology Optional',
    location: 'Kolkata, West Bengal',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
    quote: 'The 24/7 AI Professor in Notutorr is unlike general chatbots. It understands the exact GS Paper-2 and Paper-4 marking rubric, quotes relevant Supreme Court rulings and 2nd ARC recommendations, and teaches you how to structure crisp introductions and balanced conclusions.',
    verifiedBadge: 'Verified Candidate (ASP-2026-08311)',
  },
  {
    name: 'Rohan Varma',
    attempt: 'UPSC CSE 2027 Aspirant',
    optional: 'PSIR Optional',
    location: 'Bengaluru, Karnataka',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    quote: 'As a working software engineer preparing for civil services, time is my scarcest asset. Notutorr’s offline desktop installer loads in less than a second, saves everything to my local drive, and lets me do 45-minute timed PYQ sprints during lunch without any internet lag.',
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
