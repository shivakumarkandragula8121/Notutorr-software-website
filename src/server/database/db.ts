import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  isPostgresConfigured,
  isPostgresReachable,
  setPostgresReachable,
  loadDatabaseFromPostgres,
  schedulePostgresSync,
} from './pgAdapter';
import {
  AdminAspirantUser,
  AdminNewsCapsule,
  AdminMockTest,
  AdminPYQItem,
  AdminUPSCNotification,
  SoftwareUpdateConfig,
  SoftwareFeedbackItem,
} from '../../types/admin';

// Persistent Data Directory: on Hostinger hbuilds, store outside versioned hbuilds dir so deploys never wipe runtime data
const BUNDLED_DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds')
    ? path.join(os.tmpdir(), 'notutorr-data')
    : BUNDLED_DATA_DIR);
const DB_FILE = path.join(DATA_DIR, 'notutorr_database.json');
const BUNDLED_DB_FILE = path.join(BUNDLED_DATA_DIR, 'notutorr_database.json');

export interface DatabaseSchema {
  aspirants: AdminAspirantUser[];
  activeCandidateName: string;
  homeConfig: {
    heroBannerUrl: string;
    quoteOfTheDay: {
      quote: string;
      author: string;
      source: string;
    };
    announcements: Array<{
      id: string;
      title: string;
      date: string;
      isUrgent: boolean;
    }>;
    pageBanners: Record<string, string>;
  };
  currentAffairs: AdminNewsCapsule[];
  pyqs: AdminPYQItem[];
  pyqTaxonomy: {
    years: number[];
    prelimsGsPapers: string[];
    prelimsCsatPapers: string[];
    prelimsGsSubjects: string[];
    prelimsCsatSubjects: string[];
    mainsPapers: string[];
    mainsSubjects: string[];
    optionalPapers: string[];
    optionalSubjects: string[];
    languagePapers: string[];
    languageSubjects: string[];
    topicsBySubject: Record<string, string[]>;
  };
  testSeries: AdminMockTest[];
  testTaxonomy: {
    years: number[];
    prelimsGsPapers: string[];
    prelimsCsatPapers: string[];
    prelimsGsSubjects: string[];
    prelimsCsatSubjects: string[];
    mainsPapers: string[];
    mainsSubjects: string[];
    optionalPapers: string[];
    optionalSubjects: string[];
    languagePapers: string[];
    languageSubjects: string[];
    topicsBySubject: Record<string, string[]>;
  };
  notifications: AdminUPSCNotification[];
  softwareUpdateConfig: SoftwareUpdateConfig;
  softwareFeedback: SoftwareFeedbackItem[];
  adminPlatformConfig?: Record<string, any>;
}

const DEFAULT_BANNER = 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1920&q=80';

const INITIAL_DB: DatabaseSchema = {
  aspirants: [],
  activeCandidateName: 'Shivakumar Kandragula',
  homeConfig: {
    heroBannerUrl: DEFAULT_BANNER,
    quoteOfTheDay: {
      quote: 'Success is not final, failure is not fatal: it is the courage to continue that counts.',
      author: 'Winston Churchill',
      source: 'Daily Inspiration for UPSC Aspirants',
    },
    announcements: [
      {
        id: 'ann-1',
        title: 'UPSC CSE 2027 Comprehensive Strategy Session this Sunday at 11:00 AM IST',
        date: '2026-11-29',
        isUrgent: true,
      },
      {
        id: 'ann-2',
        title: 'Prelims 15-Year Question Bank updated with bilingual Hindi & Telugu model keys',
        date: '2026-11-25',
        isUrgent: false,
      },
    ],
    pageBanners: {
      home: DEFAULT_BANNER,
      pyqs: 'https://images.unsplash.com/photo-1507842229452-7a7018c15668?auto=format&fit=crop&w=1920&q=80',
      testSeries: DEFAULT_BANNER,
      currentAffairs: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1920&q=80',
    },
  },
  currentAffairs: [
    {
      id: 'ca-2026-11-25-01',
      serialNumber: 1,
      date: '2026-11-25',
      title: 'India-ASEAN Comprehensive Strategic Partnership & Indo-Pacific Maritime Security',
      gsPaper: 'GS-2',
      subject: 'International Relations',
      source: 'The Hindu',
      tags: ['GS-2', 'International Relations', 'ASEAN', 'Act East Policy'],
      summary: 'High-level diplomatic deliberations on expanding maritime domain awareness, digital trade corridors, and supply chain resilience.',
      editorialAnalysis: 'The engagement underscores India’s Act East Policy with maritime security as a pivotal pillar in counterbalancing regional aggression.',
      keyFacts: [
        'India-ASEAN bilateral trade crossed $131 Billion in FY26.',
        'Joint maritime surveillance exercises conducted off the Andaman Sea.',
      ],
      prelimsMcq: {
        question: 'With reference to ASEAN-India maritime cooperation, consider the following statements:\n1. India is a founding member of ASEAN.\n2. The ASEAN-India Trade in Goods Agreement (AITIGA) entered into force in 2010.\nWhich of the statements given above is/are correct?',
        options: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
        correctAnswer: 'B',
        explanation: 'Statement 1 is incorrect: India is not a member of ASEAN; it is a Dialogue Partner. Statement 2 is correct: AITIGA was signed in 2009 and came into effect on 1 January 2010.',
      },
      mainsPracticeQuestion: {
        question: 'Critically analyze the strategic significance of the ASEAN-India Maritime Exercise in ensuring a rules-based order in the Indo-Pacific region.',
        marks: 15,
        wordLimit: 250,
        modelFramework: '1. Introduction: Context of India-ASEAN relations.\n2. Strategic Dimensions: Freedom of navigation, SLOC security.\n3. Challenges: South China Sea disputes, ASEAN centrality.\n4. Way Forward: SAGAR initiative alignment.',
      },
      sourceWatermark: {
        newspaperName: 'The Hindu',
        attributionText: 'Official Attribution · The Hindu National Bureau · 25 November 2026',
        sourceUrl: 'https://www.thehindu.com',
      },
      isPublished: true,
      createdAt: '2026-11-25T08:00:00Z',
    },
  ],
  pyqs: [],
  pyqTaxonomy: {
    years: [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015],
    prelimsGsPapers: [
      'General Studies Paper 1 (Full Syllabus)',
      'Polity & Governance Special Paper',
      'Economy & Sustainable Growth Paper',
      'History, Culture & Modern India',
      'Geography & Disaster Management',
      'Environment, Ecology & Biodiversity',
      'Science & Technology Deep-Dive',
    ],
    prelimsCsatPapers: [
      'CSAT Paper 2 (Complete 80 Questions)',
      'Reading Comprehension & Critical Reasoning',
      'Quantitative Aptitude & Data Interpretation',
      'Logical & Analytical Reasoning Sprint',
    ],
    prelimsGsSubjects: [
      'Indian Polity & Governance',
      'Economic Development & Budgeting',
      'Modern Indian History & Freedom Struggle',
      'Indian & World Geography',
      'Environment, Ecology & Climate Change',
      'Science & Emerging Technology',
      'Art, Culture & Ancient India',
      'National & International Current Affairs',
    ],
    prelimsCsatSubjects: [
      'Reading Comprehension (English)',
      'Quantitative Aptitude',
      'Logical & Analytical Reasoning',
      'Data Interpretation & Sufficiency',
      'Decision Making & Problem Solving',
    ],
    mainsPapers: [
      'Essay Paper (Paper-I)',
      'General Studies Paper 1 (Paper-II)',
      'General Studies Paper 2 (Paper-III)',
      'General Studies Paper 3 (Paper-IV)',
      'General Studies Paper 4 Ethics (Paper-V)',
    ],
    mainsSubjects: [
      'Indian Heritage, Culture & History (GS-1)',
      'Governance, Constitution & Polity (GS-2)',
      'International Relations & Security (GS-2/3)',
      'Economic Development & Agriculture (GS-3)',
      'Environment, Disaster & Security (GS-3)',
      'Ethics, Integrity & Aptitude (GS-4)',
      'Essay Structure & Philosophical Writing',
    ],
    optionalPapers: [
      'Paper 1 (Theoretical Foundations)',
      'Paper 2 (Indian Context & Applications)',
    ],
    optionalSubjects: [
      'Political Science & International Relations (PSIR)',
      'Sociology Optional',
      'Public Administration Optional',
      'Geography Optional',
      'History Optional',
      'Anthropology Optional',
      'Economics Optional',
      'Philosophy Optional',
      'Law Optional',
    ],
    languagePapers: [
      'Paper-A: Compulsory Indian Language',
      'Paper-B: Compulsory English',
      'Literature Optional Paper 1',
      'Literature Optional Paper 2',
    ],
    languageSubjects: [
      'Compulsory English (Précis, Grammar, Essay)',
      'Hindi Literature',
      'Telugu Literature',
      'Tamil Literature',
      'Kannada Literature',
      'Marathi Literature',
      'Sanskrit Literature',
    ],
    topicsBySubject: {
      'Indian Polity & Governance': [
        'Constitutional Framework & Preamble',
        'Fundamental Rights, DPSPs & Duties',
        'Parliament & Union Executive',
        'Judiciary & Judicial Review',
        'Constitutional Bodies & Election Commission',
        'Federal Structure & Center-State Relations',
        'Emergency Provisions',
      ],
      'Economic Development & Budgeting': [
        'National Income & GDP Calculation',
        'Fiscal Policy, Taxation & Union Budget',
        'Monetary Policy & RBI Operations',
        'Banking Sector & Non-Performing Assets',
        'Inflation & Price Indices (CPI/WPI)',
        'Balance of Payments & Forex Reserves',
        'Agriculture Schemes & MSP Framework',
      ],
    },
  },
  testSeries: [
    {
      id: 'mock-2027-prelims-gs-01',
      title: 'All-India UPSC Prelims 2027 National Simulation Mock 1 (Full Syllabus GS-1)',
      category: 'Prelims',
      prelimsType: 'GS',
      paperType: 'Prelims GS-1 Full Paper',
      subject: 'Indian Polity & Governance',
      topic: 'Full Syllabus Comprehensive Test',
      year: 2027,
      totalQuestions: 100,
      durationMinutes: 120,
      totalMarks: 200,
      negativeMarksPerWrong: 0.66,
      requiredPlan: 'Pro',
      scheduledDate: '2026-11-29',
      isLive: true,
      questions: [],
      createdAt: '2026-11-25T09:00:00Z',
    },
  ],
  testTaxonomy: {
    years: [2027, 2028, 2029],
    prelimsGsPapers: [
      'Prelims GS Paper 1 Full Mock',
      'Sectional Mock: Polity & Economy',
      'Sectional Mock: History & Geography',
      'Sectional Mock: Environment & Science',
    ],
    prelimsCsatPapers: [
      'CSAT Full Length Paper 2 Mock',
      'CSAT Comprehension Focus Mock',
      'CSAT Quant & Reasoning Sprint',
    ],
    prelimsGsSubjects: [
      'Indian Polity & Governance',
      'Economy & Sustainable Development',
      'History of India & Art/Culture',
      'Physical & Human Geography',
      'Environment & Biodiversity',
      'Science & Technology Frontiers',
    ],
    prelimsCsatSubjects: [
      'Comprehension Passages',
      'Basic Numeracy & Data Interpretation',
      'Logical Reasoning & Analytical Ability',
    ],
    mainsPapers: [
      'Mains Essay Mock Paper',
      'Mains GS-1 Full Paper',
      'Mains GS-2 Full Paper',
      'Mains GS-3 Full Paper',
      'Mains GS-4 Ethics Paper',
    ],
    mainsSubjects: [
      'GS-1: Heritage, Society & Geography',
      'GS-2: Governance, Constitution & IR',
      'GS-3: Economy, Environment & Security',
      'GS-4: Ethics & Case Studies',
    ],
    optionalPapers: [
      'Optional Paper 1 Mock',
      'Optional Paper 2 Mock',
    ],
    optionalSubjects: [
      'PSIR Optional Mock',
      'Sociology Optional Mock',
      'Public Administration Mock',
      'History Optional Mock',
      'Anthropology Optional Mock',
    ],
    languagePapers: [
      'Compulsory English Paper',
      'Indian Language Qualifying Paper',
    ],
    languageSubjects: [
      'Compulsory English (Précis & Composition)',
      'Hindi Literature Mock',
      'Telugu Literature Mock',
      'Tamil Literature Mock',
    ],
    topicsBySubject: {
      'Indian Polity & Governance': [
        'Full Syllabus Comprehensive Test',
        'Constitutional Framework & Amendments',
        'Federalism, Center-State Relations & Finance Commission',
      ],
      'Economy & Sustainable Development': [
        'Full Syllabus Economy Test',
        'Fiscal Policy, Taxation & Inflation',
        'External Sector, Forex & WTO',
      ],
    },
  },
  notifications: [
    {
      id: 'notif-upsc-01',
      title: 'UPSC Civil Services (Preliminary) Examination 2027 Official Notification',
      circularNo: 'Notice No. 05/2027-CSP',
      date: '2026-11-20',
      category: 'Prelims',
      pdfUrl: 'https://upsc.gov.in/sites/default/files/ExamNotification-CSP-2027-Engl.pdf',
      isActive: true,
      isImportant: true,
    },
  ],
  softwareUpdateConfig: {
    currentVersion: 'v2.5.0',
    currentBuildNumber: 'Build 2510',
    currentReleaseDate: '2026-11-25T10:00:00Z',
    forceUpdateEnabled: false,
    forceUpdateMessage: 'A critical update is required to access UPSC 2027 study modules and AI tutor reasoning improvements. Please update your software to continue.',
    minRequiredVersion: 'v2.4.0',
    releases: [
      {
        id: 'rel-v2-5-0',
        version: 'v2.5.0',
        buildNumber: 'Build 2510',
        releaseDate: '2026-11-25T10:00:00Z',
        releaseType: 'Feature Release',
        title: 'Unified Admin Panel, Aspirants Directory & 16-Module Management',
        changelog: [
          'Unified Admin Dashboard with 16 dedicated management modules',
          'Complete Aspirants Directory with paper-wise marks & avatar controls',
          'Curved-box Current Affairs editor with official watermark attribution',
          '15-Year PYQ and simulated Test Series engine with multilingual keys',
        ],
        packageFileName: 'Notutorr-Setup-v2.5.0.exe',
        packageFileSize: '138.4 MB',
        downloadUrl: 'https://downloads.notutorr.in/releases/Notutorr-Setup-v2.5.0.exe',
        sha256Checksum: 'abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
        minOsVersion: 'Windows 10/11, macOS 11+, Linux x64',
        isCurrentLive: true,
        downloadCount: 4820,
        installCount: 4510,
        activeUsersCount: 1240,
        adoptionPercentage: 93.5,
      },
    ],
  },
  softwareFeedback: [
    {
      id: 'fb-2026-001',
      candidateName: 'Aditya Vardhan',
      candidateEmail: 'aditya.vardhan@gmail.com',
      candidateId: 'ASP-2027-10492',
      appVersion: 'v2.5.0',
      osPlatform: 'Windows 11 (64-bit)',
      category: 'Bug / Crash Report',
      severity: 'High',
      title: 'Mock test timer freezes after minimizing window for 5 minutes',
      description: 'During Prelims Mock Test 1, when I minimized the desktop app to review reference notes for 5 minutes, the countdown timer remained stuck at 42:15 until refreshed.',
      status: 'Investigating',
      adminResponse: 'Tech team verified timer backgrounding throttling. WebWorker clock tick fix scheduled for next release.',
      submittedAt: '2026-11-25T08:15:00Z',
    },
  ],
};

class DatabaseManager {
  private data: DatabaseSchema;
  private lastLoadedMtimeMs = 0;

  constructor() {
    this.data = this.loadDatabase();
  }

  private mergeWithInitial(parsed: any): DatabaseSchema {
    return {
      ...INITIAL_DB,
      ...parsed,
      homeConfig: {
        ...INITIAL_DB.homeConfig,
        ...(parsed?.homeConfig || {}),
      },
    };
  }

  private loadDatabase(): DatabaseSchema {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      // First-run migration on Hostinger: seed persistent DB_FILE from bundled data/notutorr_database.json if present
      if (!fs.existsSync(DB_FILE) && BUNDLED_DB_FILE !== DB_FILE && fs.existsSync(BUNDLED_DB_FILE)) {
        try {
          fs.copyFileSync(BUNDLED_DB_FILE, DB_FILE);
        } catch (copyErr) {
          console.warn('⚠️ Failed to seed persistent DB from bundled snapshot:', copyErr);
        }
      }

      if (fs.existsSync(DB_FILE)) {
        const stat = fs.statSync(DB_FILE);
        const raw = fs.readFileSync(DB_FILE, 'utf-8').replace(/^\uFEFF/, '');
        const parsed = JSON.parse(raw);
        this.lastLoadedMtimeMs = stat.mtimeMs;
        return this.mergeWithInitial(parsed);
      }
    } catch (err) {
      console.warn('⚠️ Warning: Failed to load existing database file, falling back to initial data.', err);
    }

    // Save initial db file
    this.persist(INITIAL_DB);
    return INITIAL_DB;
  }

  private reloadIfChangedOnDisk(): void {
    try {
      if (!fs.existsSync(DB_FILE)) return;
      const stat = fs.statSync(DB_FILE);
      if (stat.mtimeMs > this.lastLoadedMtimeMs) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8').replace(/^\uFEFF/, '');
        const parsed = JSON.parse(raw);
        this.data = this.mergeWithInitial(parsed);
        this.lastLoadedMtimeMs = stat.mtimeMs;
      }
    } catch {
      // keep current in-memory data if concurrent write is in flight
    }
  }

  private persist(data: DatabaseSchema) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
      fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
      fs.renameSync(tmpFile, DB_FILE);
      this.lastLoadedMtimeMs = fs.statSync(DB_FILE).mtimeMs;
    } catch (err) {
      console.error('❌ Failed to persist database to disk:', err);
    }
  }

  public async init(): Promise<void> {
    if (isPostgresConfigured()) {
      try {
        this.data = await loadDatabaseFromPostgres(this.data);
        setPostgresReachable(true);
        this.persist(this.data);
        console.log('🐘 Connected & hydrated from Supabase PostgreSQL.');
      } catch (err) {
        setPostgresReachable(false);
        console.warn('⚠️ Supabase PostgreSQL unreachable (using local JSON database fallback):', (err as any)?.message || err);
      }
    }
  }

  public get(): DatabaseSchema {
    this.reloadIfChangedOnDisk();
    return this.data;
  }

  public update(updater: (draft: DatabaseSchema) => void): DatabaseSchema {
    this.reloadIfChangedOnDisk();
    updater(this.data);
    this.persist(this.data);
    if (isPostgresReachable()) {
      schedulePostgresSync(this.data);
    }
    return this.data;
  }
}

export const db = new DatabaseManager();
