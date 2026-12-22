import {
  AdminPlatformConfig,
  HomePageConfig,
  StudyPlanConfig,
  PageBannersConfig,
  AdminUPSCNotification,
  AdminCourse,
  AdminNewsCapsule,
  AdminMockTest,
  AdminPYQItem,
  AdminPlanTier,
  AdminSupportTicket,
  AdminDiscussionRoom,
  AdminBroadcast,
  AdminAspirantUser,
  AspirantCustomNotification,
  AspirantMentorship,
  AspirantAdminControls,
  PlatformSettingsConfig,
  PlatformPushNotification,
  SoftwareVersionRelease,
  SoftwareUpdateConfig,
  SoftwareFeedbackReport,
  NotutorrWeekPlanItem,
  NotutorrMasterPlanConfig,
} from '../types/admin';
import { UPSC_COMPLETE_SYLLABUS } from '../data/upscCompleteSyllabus';
import { UPSC_COMPLETE_STRATEGY } from '../data/upscCompleteStrategy';
import {
  HOME_BANNER_1920X800,
  STUDY_PLAN_BANNER,
  LEARNING_SPACE_BANNER,
  MY_NOTES_BANNER,
  UPSC_LIBRARY_BANNER,
} from '../assets';
import { INITIAL_ADMIN_ASPIRANTS } from '../data/adminAspirantsData';
import { initialStatusUpdates } from '../data/mockData';
import { StatusUpdate } from '../types';
import { apiClient, getApiBase } from './apiClient';

const ADMIN_STORAGE_KEY = 'notutorr_admin_platform_config_v1';
const ADMIN_BROADCAST_CHANNEL = 'notutorr_admin_platform_sync';
export const ADMIN_UPDATE_EVENT = 'notutorr:admin_updated';
export const ADMIN_SAVE_STATE_EVENT = 'notutorr:admin_save_state';

export function triggerAdminSaveToast(state: 'saving' | 'saved' | 'error', message?: string): void {
  try {
    window.dispatchEvent(new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state, message } }));
  } catch {
    // ignore dispatch failure
  }
}

export const DEFAULT_PAGE_BANNERS: PageBannersConfig = {
  home: HOME_BANNER_1920X800,
  studyPlan: STUDY_PLAN_BANNER,
  courses: LEARNING_SPACE_BANNER,
  currentAffairs: HOME_BANNER_1920X800,
  pyqs: UPSC_LIBRARY_BANNER,
  testSeries: HOME_BANNER_1920X800,
  performance: STUDY_PLAN_BANNER,
  officersSpace: UPSC_LIBRARY_BANNER,
};

export function buildDefault300DayMasterPlan(): NotutorrMasterPlanConfig {
  const topicCycle = [
    'NCERT Polity & Constitutional Framework + Current Affairs',
    'Indian Polity (Parliament, Executive, Judiciary) + Daily Answer Writing',
    'Ancient & Medieval History + Art & Culture Foundations',
    'Modern Indian History (1857–1947) & National Movement',
    'Physical Geography & Geomorphology + Mapping',
    'Indian Geography, Monsoon, Agriculture & Resources',
    'Indian Economy (Macroeconomics, Banking, Fiscal Policy)',
    'Union Budget, Economic Survey, Inclusive Growth & Infrastructure',
    'Environment, Ecology, Biodiversity & Climate Change',
    'Science & Technology, Space, Biotech & Defence',
    'Governance, Social Justice & International Relations (GS-2)',
    'Ethics, Integrity & Aptitude (GS-4) + Case Studies',
    'Internal Security, Disaster Management & Essay Frameworks',
    'Optional Subject Paper I Core + PYQ Integration',
    'Optional Subject Paper II Core + Full Revision',
  ];

  const weeks: NotutorrWeekPlanItem[] = [];
  for (let w = 1; w <= 43; w++) {
    const startDay = (w - 1) * 7 + 1;
    const endDay = Math.min(w * 7, 300);
    const phase: NotutorrWeekPlanItem['phase'] =
      startDay <= 100
        ? 'Phase 1 (Days 1-100)'
        : startDay <= 200
        ? 'Phase 2 (Days 101-200)'
        : 'Phase 3 (Days 201-300)';

    let milestoneType: NotutorrWeekPlanItem['milestoneType'] = 'none';
    let milestoneLabel = '';

    if (w === 13) {
      milestoneType = 'grand_1';
      milestoneLabel = 'Grand Test 1 (3 Months Cumulative Syllabus — Prelims + Mains Real Exam Pattern)';
    } else if (w === 15) {
      milestoneType = 'full_test_series';
      milestoneLabel = 'After 100 Days: Full-Fledged Full-Syllabus Test Series Unlocked';
    } else if (w === 26) {
      milestoneType = 'grand_2';
      milestoneLabel = 'Grand Test 2 (6 Months Cumulative Syllabus — Prelims + Mains Real Exam Pattern)';
    } else if (w === 39) {
      milestoneType = 'grand_3';
      milestoneLabel = 'Grand Test 3 (9 Months Cumulative Syllabus — Prelims + Mains Real Exam Pattern)';
    } else if (w % 4 === 0) {
      milestoneType = 'monthly';
      milestoneLabel = `Monthly Test (Month ${w / 4} Completed Syllabus — Real Exam Pattern)`;
    }

    const weekTopics =
      startDay > 100 && w % 5 === 0
        ? 'Full Syllabus Revision + Full-Length Prelims & Mains Test Series Practice'
        : topicCycle[(w - 1) % topicCycle.length];

    const dailyReadings = [];
    for (let d = startDay; d <= endDay; d++) {
      const dayInWeek = d - startDay + 1;
      const isTestDay = dayInWeek === 7 || d === endDay;
      dailyReadings.push({
        dayNumber: d,
        title: isTestDay ? `Weekly Assessment & Revision (Day ${d})` : `Core Study & Notes (Day ${d})`,
        readingTask: isTestDay
          ? `Revise Days ${startDay}–${endDay} notes + Attempt Week ${w} Test (200 Marks: Prelims + Mains)`
          : `${weekTopics} — Part ${dayInWeek} + Daily Current Affairs & PYQ Practice`,
        hours: 7,
      });
    }

    weeks.push({
      id: `week-${w}`,
      weekNumber: w,
      dayRange: `Days ${startDay} - ${endDay}`,
      phase,
      subjectsAndTopics: weekTopics,
      weeklyTestTitle: `Week ${w} Test (Completed Syllabus)`,
      weeklyTestMarks: 200,
      weeklyTestPattern: '200 Marks · Prelims (MCQs with -1/3 negative) + Mains (Descriptive) Real Exam Pattern',
      milestoneType,
      milestoneLabel: milestoneLabel || undefined,
      dailyReadings,
    });
  }

  return {
    totalDays: 300,
    fullTestSeriesUnlockDay: 100,
    weeklyTestMarks: 200,
    prelimsPatternSummary: 'Prelims: 100 Qs · 200 Marks · 2 Hours · -1/3 Negative Marking (CSAT: 80 Qs · 200 Marks · 2 Hours · 33% Qualifying)',
    mainsPatternSummary: 'Mains: 250 Marks per Paper · 3 Hours · Real UPSC Descriptive Exam Pattern',
    weeklyTestRuleSummary: 'Every Week: 200 Marks Test (Prelims + Mains combined on completed syllabus) | Every Month: Monthly Test | Months 3, 6 & 9: Grand Tests 1, 2 & 3 | Day 101+: Full-Fledged Test Series',
    weeks,
  };
}

export const DEFAULT_ADMIN_CONFIG: AdminPlatformConfig = {
  homePage: {
    heroBannerUrl: HOME_BANNER_1920X800,
    badgeText: 'UPSC CSE 2027 · ACADEMY MASTER WORKSPACE',
    headline: 'Hi, {userName}',
    subtitle: 'Strategic daily preparation, high-yield revision dossiers, and syllabus mastery.',
    quoteOfTheDay: 'Success is the sum of small efforts, repeated day in and day out.',
    quoteAuthor: 'Robert Collier',
    announcementPillText: 'Prelims 2027 Foundation Batch Modules & Test Series Now Live',
    announcementBadge: 'NEW BATCH',
    isAnnouncementActive: true,
  },
  studyPlan: {
    planTitle: '365-Day UPSC CSE 2027 Comprehensive Master Plan',
    prelimsTargetDate: '2027-05-23',
    mainsTargetDate: '2027-09-17',
    dailyRecommendedHours: 7,
    bannerUrl: STUDY_PLAN_BANNER,
    notifications: [
      {
        id: 'notif-1',
        title: 'Civil Services (Preliminary) Examination 2027 Official Notification & Rules',
        circularNo: 'UPSC/CSE/2027/01',
        date: '2027-02-10',
        category: 'Prelims',
        pdfUrl: 'https://upsc.gov.in/sites/default/files/ExamNotif-CSP-2027-Engl.pdf',
        isActive: true,
        isImportant: true,
      },
      {
        id: 'notif-2',
        title: 'Revised Examination Calendar 2027: Prelims on 23rd May, Mains on 17th Sept',
        circularNo: 'UPSC/CAL/2027/04',
        date: '2026-11-15',
        category: 'General',
        pdfUrl: 'https://upsc.gov.in/calendar/annual-calendar-2027.pdf',
        isActive: true,
        isImportant: true,
      },
      {
        id: 'notif-3',
        title: 'DAF-1 Electronic Submission Schedule & Certificate Format Guidelines',
        circularNo: 'UPSC/CSE/2026/DAF-1',
        date: '2026-10-28',
        category: 'Mains',
        pdfUrl: 'https://upsc.gov.in/daf/daf1_guidelines_2026.pdf',
        isActive: true,
        isImportant: false,
      },
    ],
    syllabus: UPSC_COMPLETE_SYLLABUS,
    strategy: UPSC_COMPLETE_STRATEGY,
    pageHeadings: {
      'upsc-notifications': {
        title: 'UPSC Notifications',
        subtitle: 'Official examination circulars, eligibility updates, and public notices.',
        bgColor: '#FFFFFF',
        textColor: '#0F172A',
        bgImageUrl: '',
      },
      'upsc-syllabus': {
        title: 'UPSC Syllabus',
        subtitle: 'Select Prelims, Mains, or an Optional Subject below to view the complete syllabus.',
        bgColor: '#FFFFFF',
        textColor: '#0F172A',
        bgImageUrl: '',
      },
      'upsc-strategy': {
        title: 'UPSC Strategy',
        subtitle: 'Stage-wise preparation approaches, booklists, and tailored study routines.',
        bgColor: '#FFFFFF',
        textColor: '#0F172A',
        bgImageUrl: '',
      },
      'notutorr-plan': {
        title: '365-Day UPSC CSE 2027 Comprehensive Master Plan',
        subtitle: 'Curated strategic milestones, daily study quotas, and syllabus phases for All-India readiness.',
        bgColor: '#FFFFFF',
        textColor: '#0F172A',
        bgImageUrl: '',
      },
      'my-plan': {
        title: 'Notutorr Plan',
        subtitle: 'Build a custom UPSC strategy or follow our structured 10-month preparation plan.',
        bgColor: '#FFFFFF',
        textColor: '#0F172A',
        bgImageUrl: '',
      },
      'upsc-toppers': {
        title: 'UPSC Toppers',
        subtitle: 'Topper answer copies, time allocation charts, and optional subject insights.',
        bgColor: '#FFFFFF',
        textColor: '#0F172A',
        bgImageUrl: '',
      },
      'upsc-downloads': {
        title: 'Notutorr Digital Library',
        subtitle: 'Your Complete UPSC Knowledge Repository.',
        bgColor: '#080C13',
        textColor: '#F4F7FC',
        bgImageUrl: '',
      },
    },
    downloads: [
      {
        id: 'dl-1',
        title: 'UPSC CSE Official Syllabus & Exam Scheme PDF',
        description: 'Complete Prelims GS + CSAT and Mains GS 1–4 + Optional reference handbook.',
        category: 'Syllabus',
        fileUrl: 'https://upsc.gov.in',
        fileSize: '2.4 MB PDF',
        isActive: true,
      },
      {
        id: 'dl-2',
        title: 'NCERT Class 6–12 Master Booklist & Chapter Tracker',
        description: 'Subject-wise prioritized NCERT reading checklist for History, Geography, Polity & Economy.',
        category: 'NCERT',
        fileUrl: 'https://ncert.nic.in',
        fileSize: '1.8 MB PDF',
        isActive: true,
      },
      {
        id: 'dl-3',
        title: 'UPSC Mains Answer Writing Sheet Template (A4 Ruled)',
        description: 'Printable UPSC-style margin answer sheet for daily 150-word and 250-word practice.',
        category: 'Mains',
        fileUrl: 'https://upsc.gov.in',
        fileSize: '850 KB PDF',
        isActive: true,
      },
    ],
    masterPlan: buildDefault300DayMasterPlan(),
  },
  pageBanners: DEFAULT_PAGE_BANNERS,
  courses: [
    {
      id: 'course-polity-2027',
      title: 'Indian Polity & Constitutional Governance',
      category: 'Foundation',
      instructor: 'Dr. M. S. Rao, Senior Faculty & Former IAS Mentor',
      thumbnail: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80',
      rating: 4.9,
      enrolledStudentsCount: 3840,
      description: 'Complete syllabus coverage from Preamble, Fundamental Rights to Constitutional Bodies with PYQ integration.',
      requiredPlan: 'Premium',
      modules: [
        {
          id: 'mod-1',
          title: 'Module 1: Constitutional Framework & Evolution',
          lectures: [
            {
              id: 'lec-1-1',
              title: 'Historical Underpinnings & Acts (1773-1947)',
              durationMinutes: 65,
              videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              pdfTitle: 'Historical_Evolution_Summary.pdf',
              isFreePreview: true,
            },
            {
              id: 'lec-1-2',
              title: 'Constituent Assembly & Salient Features',
              durationMinutes: 72,
              videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              pdfTitle: 'Salient_Features_CheatSheet.pdf',
            },
          ],
        },
        {
          id: 'mod-2',
          title: 'Module 2: Fundamental Rights & Judicial Doctrines',
          lectures: [
            {
              id: 'lec-2-1',
              title: 'Article 14 to 18: Right to Equality Analysis',
              durationMinutes: 80,
              videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              pdfTitle: 'Fundamental_Rights_Cases.pdf',
            },
          ],
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'course-economy-2027',
      title: 'Indian Economy & Macroeconomic Stability',
      category: 'Foundation',
      instructor: 'Prof. Ramesh Kumar, Eminent Economist',
      thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80',
      rating: 4.85,
      enrolledStudentsCount: 2950,
      description: 'National Income, Inflation, Monetary Policy, Banking Sector Reforms, and Union Budget Analysis.',
      requiredPlan: 'Premium',
      modules: [
        {
          id: 'mod-econ-1',
          title: 'Module 1: National Income & Growth Models',
          lectures: [
            {
              id: 'lec-e-1',
              title: 'GDP, GVA, Real vs Nominal Income',
              durationMinutes: 58,
              videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
              pdfTitle: 'Macroeconomics_Formulas.pdf',
              isFreePreview: true,
            },
          ],
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  currentAffairs: [
    {
      id: 'ca-news-1',
      date: '2026-11-24',
      title: 'India-ASEAN Digital Trade & Supply Chain Resilience Pact',
      gsPaper: 'GS-2',
      tags: ['International Relations', 'Trade Agreements', 'Act East Policy'],
      summary: 'India and ASEAN member states finalized high-level protocols to accelerate digital public infrastructure integration and resilient maritime trade corridors.',
      editorialAnalysis: 'The pact marks a decisive strategic upgrade from traditional tariff reduction toward digital regulatory harmonization. For UPSC Mains (GS-2), this highlights India’s proactive leadership in Indo-Pacific mini-lateralism.',
      keyFacts: [
        'Focuses on cross-border UPI integration with ASEAN national gateways.',
        'Counters vulnerability in semiconductor and clean-energy supply chains.',
        'Aligned with the Act East Policy and Indo-Pacific Oceans Initiative (IPOI).',
      ],
      sourceUrl: 'https://mea.gov.in',
      isPublished: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'ca-news-2',
      date: '2026-11-24',
      title: 'Supreme Court on Environmental Impact Assessment & Precautionary Principle',
      gsPaper: 'GS-3',
      tags: ['Environment & Ecology', 'Judicial Precedents', 'EIA 2020'],
      summary: 'The apex court reiterated that post-facto environmental clearances must remain exceptional and cannot dilute the Precautionary Principle enshrined under Article 21.',
      editorialAnalysis: 'A critical judicial touchpoint for GS-3 Environment. Balances sustainable development with strict statutory deterrence against ecologically fragile zone encroachments.',
      keyFacts: [
        'Reaffirms the Vellore Citizens Welfare Forum landmark precedent.',
        'Mandates cumulative impact assessments in Western Ghats and Himalayan ecologies.',
      ],
      sourceUrl: 'https://sci.gov.in',
      isPublished: true,
      createdAt: new Date().toISOString(),
    },
  ],
  testSeries: [
    {
      id: 'test-prelims-mock-1',
      title: 'All-India Prelims Open Mock 1: Indian Polity & Governance',
      paperType: 'Prelims GS-1',
      totalQuestions: 50,
      durationMinutes: 60,
      totalMarks: 100,
      negativeMarksPerWrong: 0.66,
      requiredPlan: 'Pro',
      scheduledDate: '2026-11-29',
      isLive: true,
      questions: [
        {
          id: 'q-1',
          questionNumber: 1,
          questionText: 'Consider the following statements regarding the Writ Jurisdiction of the Supreme Court and High Courts:\n1. The Supreme Court can issue writs only for the enforcement of Fundamental Rights.\n2. The High Courts can issue writs for the enforcement of Fundamental Rights as well as ordinary legal rights.\nWhich of the statements given above is/are correct?',
          options: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
          correctOptionIndex: 2,
          explanation: 'Statement 1 is correct: Article 32 writ jurisdiction of the Supreme Court is strictly limited to Part III Fundamental Rights. Statement 2 is correct: Article 226 gives High Courts wider jurisdiction covering Fundamental Rights and other legal rights.',
          subject: 'Indian Polity',
          difficulty: 'medium',
        },
        {
          id: 'q-2',
          questionNumber: 2,
          questionText: 'Which of the following bodies is NOT established by the Constitution of India?',
          options: [
            'Inter-State Council',
            'Finance Commission',
            'NITI Aayog',
            'National Commission for Scheduled Tribes',
          ],
          correctOptionIndex: 2,
          explanation: 'NITI Aayog was established via an executive resolution of the Union Cabinet on January 1, 2015, not by a constitutional provision. Inter-State Council is under Art 263, Finance Commission under Art 280, NCST under Art 338A.',
          subject: 'Indian Polity',
          difficulty: 'easy',
        },
      ],
      createdAt: new Date().toISOString(),
    },
  ],
  pyqs: [],
  plans: [
    {
      id: 'free',
      name: 'Free Plan',
      monthlyPrice: 0,
      annualPrice: 0,
      tagline: 'Start your UPSC journey with the right strategy, structure and resources.',
      badge: 'FREE FOREVER',
      features: [
        'Free software download for Windows and macOS',
        'Personalised UPSC study plan',
        'Access to 15 years of UPSC Prelims & Mains Previous Year Questions (PYQs)',
        'Daily Current Affairs updates',
        'Complete UPSC preparation planning and strategy',
        'Notutorr’s 10-Month UPSC Roadmap to Crack UPSC',
        'Free customised study planner tailored to each aspirant’s daily schedule',
        'Access to the core Notutorr learning ecosystem',
      ],
    },
    {
      id: 'basic',
      name: 'Essential Plan',
      monthlyPrice: 149,
      annualPrice: 1428,
      tagline: 'Go beyond preparation. Build discipline, productivity and consistent performance.',
      badge: 'SELF-STUDY',
      features: [
        'Everything included in the Free Plan, plus:',
        'Smart Notebook – Organise and manage your study notes.',
        'Aspirant Performance – Monitor learning progress and performance.',
        'Habit Tracker – Build consistency and track daily habits.',
        'Skills Development – Develop and monitor essential personal and professional skills.',
        'Daily Planner – Organise daily tasks, priorities and activities.',
        'Personal Journal – Record reflections, thoughts and learning experiences.',
      ],
    },
    {
      id: 'pro',
      name: 'Pro Scholar',
      monthlyPrice: 499,
      annualPrice: 4788,
      tagline: 'Complete UPSC Learning & Test Preparation Ecosystem. Prepare systematically. Practise consistently. Perform confidently.',
      badge: 'MOST POPULAR',
      highlighted: true,
      features: [
        'Everything included in the Free and Essential Plans, plus:',
        'Learning Space – Complete UPSC learning space, comprehensive subject-wise study materials, structured revision notes & topic-wise resources.',
        'PYQ Practice – Topic-wise & subject-wise Previous Year Questions with exam-oriented question analysis.',
        'MCQ Practice – Topic-wise & subject-wise MCQ question banks and performance-based practice sessions.',
        'Comprehensive Test Series – Subject-wise, topic-wise, full-paper test series & Prelims mock examinations.',
        'Mock Test Programme – Full-length UPSC Prelims mock tests, exam-simulation practice & performance evaluation.',
        'Weekly Live Prelims Mock Tests – Real-time timed mock examinations & competitive performance assessment.',
      ],
    },
    {
      id: 'premium',
      name: 'Premium Officer',
      monthlyPrice: 999,
      annualPrice: 9588,
      tagline: 'The Complete UPSC Preparation & Mentorship Ecosystem. Prepare Like an Aspirant. Think Like an Officer.',
      badge: 'OFFICER STANDING',
      features: [
        'Everything included in Free, Essential and Pro Scholar plans, plus:',
        '24/7 AI Professor – Round-the-clock AI doubt-solving, instant explanations & personalised UPSC academic assistance.',
        'Answer Writing Excellence – Regular UPSC Mains answer-writing sessions, structured improvement & evaluation feedback.',
        'Weekly Essay Mock Tests – Weekly contemporary & philosophical essay mocks with structuring guidance & feedback.',
        'Officers Space – Exclusive India-wide aspirant community for meaningful academic discussions, current affairs & strategy sharing.',
        'Focused Preparation Network – No endless scrolling or distractions; a dedicated space to connect, discuss, learn and grow together.',
      ],
    },
  ],
  tickets: [
    {
      id: 'tkt-101',
      aspirantId: 'asp-1049',
      aspirantName: 'Ravi Teja',
      aspirantEmail: 'ravi.teja@gmail.com',
      category: 'Course & Subscription',
      subject: 'Inquiry regarding Pro Plan video access',
      message: 'Hello, I subscribed to Pro Plan (₹249), but I see full course video lectures require Premium Plan (₹499). Can I pay the differential amount of ₹250 to upgrade?',
      adminReply: 'Hello Ravi, yes! You can easily upgrade by clicking "Upgrade Plan" in your profile menu and selecting Premium. The system will automatically calculate your prorated differential balance.',
      status: 'Resolved',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'tkt-102',
      aspirantId: 'asp-2091',
      aspirantName: 'Pooja Sharma',
      aspirantEmail: 'pooja.sharma@outlook.com',
      category: 'Study Material',
      subject: 'Unable to open Geography Optional PDF compilation',
      message: 'I am in the Pro plan and trying to download the GS-1 Geography geomorphology notes PDF, but getting a blank preview.',
      status: 'In Progress',
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'tkt-103',
      aspirantId: 'asp-3382',
      aspirantName: 'Anand Verma',
      aspirantEmail: 'anand.verma@gmail.com',
      category: 'Payments & Billing',
      subject: 'GST Invoice request for annual subscription',
      message: 'Please share the GST tax invoice for my annual subscription payment dated 15 Nov 2026.',
      status: 'Open',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  discussionRooms: [
    {
      id: 'room-gs2-polity',
      name: 'GS-2 Constitutional & Policy Debates',
      description: 'Daily analysis of constitutional amendments, judicial pronouncements, and parliamentary bills.',
      icon: '⚖️',
      pinnedNotice: 'Cadre Rule: Cite specific Articles and landmark SC rulings in every analytical response.',
      requiredPlan: 'Premium',
      totalPosts: 412,
      isLocked: false,
    },
    {
      id: 'room-ethics-cases',
      name: 'GS-4 Ethics Dilemmas & Case Studies',
      description: 'Peer evaluation of administrative dilemmas, Nolan principles, and governance scenarios.',
      icon: '🎯',
      pinnedNotice: 'Focus on administrative practicality and ethical integrity.',
      requiredPlan: 'Premium',
      totalPosts: 298,
      isLocked: false,
    },
  ],
  broadcasts: [
    {
      id: 'bcast-1',
      title: 'Prelims 2027 Sprint Mock Test 1 Live This Sunday',
      message: 'All Pro and Premium enrolled aspirants can take the all-India simulated Prelims Mock 1 on 29 Nov 2026 from 9:30 AM to 11:30 AM.',
      type: 'info',
      linkUrl: 'test-series',
      linkLabel: 'Go to Test Series',
      targetPlan: 'all',
      isActive: true,
      createdAt: new Date().toISOString(),
    },
  ],
  aspirants: INITIAL_ADMIN_ASPIRANTS,
  platformSettings: {
    academyName: 'Notutorr IAS Academy',
    tagline: 'Precision Mentorship & Advanced Analytics for UPSC CSE',
    supportEmail: 'support@notutorr.in',
    helplinePhone: '+91 98480 22338',
    academicYear: '2026 - 2027',
    maintenanceMode: false,
    allowRegistrations: true,
    aiTutorActive: true,
    officersSpaceActive: true,
    portalVersion: 'v2.5.0 Enterprise',
  },
  pushNotifications: [
    {
      id: 'push-1',
      title: 'Prelims 2027 Sprint Mock Test 1 is Live',
      message: 'All enrolled aspirants can take the all-India simulated Prelims Mock 1 on Indian Polity.',
      category: 'test',
      priority: 'high',
      targetAudience: 'All Students',
      actionUrl: 'test-series',
      createdAt: new Date().toISOString(),
      isActive: true,
    },
    {
      id: 'push-2',
      title: 'Daily Current Affairs 360 Analysis Published',
      message: 'Deep dive into Supreme Court landmark environmental rulings and multilateral climate summits.',
      category: 'announcement',
      priority: 'normal',
      targetAudience: 'All Students',
      actionUrl: 'current-affairs',
      createdAt: new Date().toISOString(),
      isActive: true,
    },
    {
      id: 'push-3',
      title: 'DAF-1 Electronic Submission Schedule Released',
      message: 'UPSC has published official DAF-1 certificate format guidelines and electronic timeline.',
      category: 'milestone',
      priority: 'urgent',
      targetAudience: 'All Students',
      actionUrl: 'study-plan',
      createdAt: new Date().toISOString(),
      isActive: true,
    },
  ],
  softwareUpdate: {
    currentVersion: 'v2.5.0',
    currentBuild: 'Build 2501',
    forceUpdateEnabled: false,
    minRequiredVersion: 'v2.5.0',
    forceUpdateMessage: 'A critical platform update is required to continue using Notutorr IAS. Please install the latest release to access current test series and study materials.',
    releases: [
      {
        id: 'rel-v2-5-0',
        version: 'v2.5.0',
        buildNumber: 'Build 2501',
        releaseDate: '2026-11-20T09:00:00Z',
        releaseType: 'Major Release',
        title: 'Central Admin Architecture, UPSC 2027 Syllabus & Live Banner Synchronization',
        changelog: [
          'Introduced page-by-page Admin Operations Portal with live reactive sync',
          'Updated UPSC Prelims & Mains 2027 milestone countdown meters',
          'High-resolution 1920x800 banner asset pipeline with image upload support',
          'Aspirants Directory with paper-wise marks sheets and candidate dossiers',
          'Resolved Open Canvas notebook auto-save race condition',
        ],
        packageFileName: 'Notutorr-Setup-v2.5.0.exe',
        packageFileSize: '138.4 MB',
        downloadUrl: 'https://downloads.notutorr.in/releases/Notutorr-Setup-v2.5.0.exe',
        sha256Checksum: 'a7b8c9d0e1f234567890abcdef1234567890abcdef1234567890abcdef123456',
        minOsVersion: 'Windows 10/11 (64-bit), macOS 12+ (Apple Silicon/Intel), Linux x64',
        isCurrentLive: true,
        downloadCount: 1420,
        installCount: 1288,
        activeUsersCount: 842,
        adoptionPercentage: 65.4,
      },
      {
        id: 'rel-v2-4-2',
        version: 'v2.4.2',
        buildNumber: 'Build 2408',
        releaseDate: '2026-10-15T14:30:00Z',
        releaseType: 'Minor Update',
        title: 'Current Affairs 360 Word Document Export & Multilingual PYQ Solutions',
        changelog: [
          'Added Hindi and Telugu model answers to 15-Year UPSC PYQ bank',
          'Optimized offline SQLite indexing for 10,000+ past questions',
          'Enhanced memory footprint during multi-hour Pomodoro study sprints',
        ],
        packageFileName: 'Notutorr-Setup-v2.4.2.exe',
        packageFileSize: '134.1 MB',
        downloadUrl: 'https://downloads.notutorr.in/releases/Notutorr-Setup-v2.4.2.exe',
        sha256Checksum: '9876543210fedcba0987654321fedcba0987654321fedcba0987654321fedcba',
        minOsVersion: 'Windows 10/11, macOS 11+, Linux x64',
        isCurrentLive: false,
        downloadCount: 2150,
        installCount: 1980,
        activeUsersCount: 320,
        adoptionPercentage: 24.8,
      },
      {
        id: 'rel-v2-4-0',
        version: 'v2.4.0',
        buildNumber: 'Build 2400',
        releaseDate: '2026-09-01T11:00:00Z',
        releaseType: 'Major Release',
        title: 'Officers Space Community Forum & AI Tutor 2.0 Integration',
        changelog: [
          'Real-time peer discussion rooms with cadre avatars and reputation scores',
          'Upgraded AI syllabus mentor to reasoning-first evaluation engine',
          'Customizable daily habit tracker and personal reflection journal',
        ],
        packageFileName: 'Notutorr-Setup-v2.4.0.exe',
        packageFileSize: '131.8 MB',
        downloadUrl: 'https://downloads.notutorr.in/releases/Notutorr-Setup-v2.4.0.exe',
        sha256Checksum: 'fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210',
        minOsVersion: 'Windows 10/11, macOS 11+, Linux x64',
        isCurrentLive: false,
        downloadCount: 1890,
        installCount: 1750,
        activeUsersCount: 98,
        adoptionPercentage: 7.6,
      },
      {
        id: 'rel-v2-3-1',
        version: 'v2.3.1',
        buildNumber: 'Build 2304',
        releaseDate: '2026-07-20T16:00:00Z',
        releaseType: 'Security Hotfix',
        title: 'DPDP Act 2023 Encryption Patch & Local Storage Migration',
        changelog: [
          'End-to-end local AES-256 encryption for student private journals',
          'Fixed occasional timer drift in Prelims mock test engine',
        ],
        packageFileName: 'Notutorr-Setup-v2.3.1.exe',
        packageFileSize: '128.5 MB',
        downloadUrl: 'https://downloads.notutorr.in/releases/Notutorr-Setup-v2.3.1.exe',
        sha256Checksum: '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
        minOsVersion: 'Windows 10/11, macOS 11+, Linux x64',
        isCurrentLive: false,
        downloadCount: 3100,
        installCount: 2950,
        activeUsersCount: 28,
        adoptionPercentage: 2.2,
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
      createdAt: '2026-11-23T14:20:00Z',
    },
    {
      id: 'fb-2026-002',
      candidateName: 'Priya Sharma',
      candidateEmail: 'priya.sharma@gmail.com',
      candidateId: 'ASP-2027-10493',
      appVersion: 'v2.4.2',
      osPlatform: 'macOS Sonoma 14.5 (M2)',
      category: 'Update Installation Issue',
      severity: 'Critical Blocker',
      title: 'Auto-update prompt fails with permission error on macOS gatekeeper',
      description: 'When clicking update to v2.5.0, macOS Gatekeeper blocked the helper installer until manually cleared in Security & Privacy settings.',
      status: 'Resolved in Next Build',
      adminResponse: 'Apple Developer ID notarization certificate renewed. Patched in v2.5.0 package.',
      resolvedInVersion: 'v2.5.0',
      createdAt: '2026-11-21T09:15:00Z',
    },
    {
      id: 'fb-2026-003',
      candidateName: 'Rohan Deshmukh',
      candidateEmail: 'rohan.deshmukh@gmail.com',
      candidateId: 'ASP-2027-10494',
      appVersion: 'v2.5.0',
      osPlatform: 'Windows 10',
      category: 'Performance / Lag',
      severity: 'Medium',
      title: 'Current Affairs 360 scrolling stutters on heavy images',
      description: 'The editorial infographics take 2-3 seconds to load on slower Wi-Fi networks causing scroll hitching.',
      status: 'New',
      createdAt: '2026-11-24T18:05:00Z',
    },
    {
      id: 'fb-2026-004',
      candidateName: 'Meera Nambiar',
      candidateEmail: 'meera.nambiar@gmail.com',
      candidateId: 'ASP-2027-10495',
      appVersion: 'v2.5.0',
      osPlatform: 'Windows 11',
      category: 'Feature Request',
      severity: 'Low',
      title: 'Request dark mode shortcut for late night answer writing in Notebook',
      description: 'Would love a single-click Ctrl+Shift+D shortcut to toggle high-contrast night mode while writing GS 15-marker answers.',
      status: 'New',
      createdAt: '2026-11-25T08:30:00Z',
    },
  ],
};

class AdminService {
  private lastServerSavedAt: string | null = null;
  private lastServerSyncRevision: string | null = null;
  private lastHydratedSignature: string | null = null;
  private inflightHydrate: Promise<AdminPlatformConfig> | null = null;
  private liveSyncRefCount = 0;
  private liveSyncCleanup: (() => void) | null = null;
  private syncChannel: BroadcastChannel | null = null;
  private memoryConfig: AdminPlatformConfig | null = null;

  constructor() {
    this.syncFromBackend();
  }

  private computeConfigSignature(cfg: any): string {
    try {
      if (!cfg || typeof cfg !== 'object') return '';
      const clone = { ...cfg };
      delete clone._savedAt;
      return JSON.stringify(clone);
    } catch {
      return String(Date.now());
    }
  }

  private getBroadcastChannel(): BroadcastChannel | null {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return null;
    if (!this.syncChannel) {
      try {
        this.syncChannel = new BroadcastChannel(ADMIN_BROADCAST_CHANNEL);
      } catch {
        return null;
      }
    }
    return this.syncChannel;
  }

  private postCrossTabSync(): void {
    try {
      this.getBroadcastChannel()?.postMessage({ type: 'config_updated', at: Date.now() });
    } catch {
      // ignore cross-tab channel errors
    }
  }

  async syncFromBackend(): Promise<void> {
    try {
      const isOnline = await apiClient.checkHealth();
      if (!isOnline) return;

      const hasAdminToken =
        typeof window !== 'undefined' && Boolean(window.localStorage.getItem('notutorr_admin_token'));

      const [aspirantsRes, homeRes, pyqsRes, pyqTaxRes, caRes, plansRes] = await Promise.all([
        hasAdminToken
          ? apiClient.get<{ data: AdminAspirantUser[] }>('/aspirants').catch(() => null)
          : Promise.resolve(null),
        apiClient.get<{ data: any }>('/home').catch(() => null),
        apiClient.get<{ data: AdminPYQItem[] }>('/pyqs').catch(() => null),
        apiClient.get<{ data: any }>('/pyqs/taxonomy').catch(() => null),
        apiClient.get<{ data: AdminNewsCapsule[] }>('/current-affairs').catch(() => null),
        apiClient.get<{ plans: AdminPlanTier[] | null }>('/home/plans').catch(() => null),
      ]);

      const config = this.getConfig();
      let hasChanges = false;

      if (plansRes?.plans && Array.isArray(plansRes.plans) && plansRes.plans.length > 0) {
        config.plans = plansRes.plans;
        hasChanges = true;
      }

      if (aspirantsRes?.data && Array.isArray(aspirantsRes.data)) {
        config.aspirants = aspirantsRes.data.map((a, idx) => this.normalizeAspirant(a, idx));
        hasChanges = true;
      }
      if (homeRes?.data?.pageBanners) {
        config.pageBanners = { ...config.pageBanners, ...homeRes.data.pageBanners };
        hasChanges = true;
      }
      if (pyqsRes?.data && Array.isArray(pyqsRes.data)) {
        config.pyqs = pyqsRes.data;
        hasChanges = true;
      }
      if (pyqTaxRes?.data && Array.isArray(pyqTaxRes.data.years)) {
        localStorage.setItem('notutorr_pyq_taxonomy', JSON.stringify(pyqTaxRes.data));
        hasChanges = true;
      }
      if (caRes?.data && Array.isArray(caRes.data)) {
        config.currentAffairs = caRes.data;
        hasChanges = true;
      }

      if (hasChanges) {
        this.saveConfig(config, true);
      }
    } catch (e) {
      // Graceful offline fallback
    }
  }

  getConfig(): AdminPlatformConfig {
    if (this.memoryConfig) {
      return this.memoryConfig;
    }
    try {
      const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (!raw) {
        this.saveConfig(DEFAULT_ADMIN_CONFIG, true);
        return this.memoryConfig || DEFAULT_ADMIN_CONFIG;
      }
      const parsed: AdminPlatformConfig = JSON.parse(raw);
      let needsSave = false;
      if (typeof window !== 'undefined' && !localStorage.getItem('notutorr_pyq_reset_20261208')) {
        parsed.pyqs = [];
        localStorage.setItem('notutorr_pyq_reset_20261208', '1');
        needsSave = true;
      }
      if (!parsed.pageBanners) {
        parsed.pageBanners = { ...DEFAULT_ADMIN_CONFIG.pageBanners };
        needsSave = true;
      }
      if (!Array.isArray(parsed.studyPlan.notifications)) {
        parsed.studyPlan.notifications = [...DEFAULT_ADMIN_CONFIG.studyPlan.notifications];
        needsSave = true;
      }
      if (!Array.isArray(parsed.aspirants)) {
        parsed.aspirants = [...INITIAL_ADMIN_ASPIRANTS];
        needsSave = true;
      }
      if (!parsed.platformSettings) {
        parsed.platformSettings = { ...DEFAULT_ADMIN_CONFIG.platformSettings! };
        needsSave = true;
      }
      if (!Array.isArray(parsed.pushNotifications)) {
        parsed.pushNotifications = [...(DEFAULT_ADMIN_CONFIG.pushNotifications || [])];
        needsSave = true;
      }
      if (!Array.isArray((parsed as any).statusUpdates)) {
        (parsed as any).statusUpdates = [...initialStatusUpdates];
        needsSave = true;
      }
      if (!parsed.softwareUpdate) {
        parsed.softwareUpdate = { ...DEFAULT_ADMIN_CONFIG.softwareUpdate! };
        needsSave = true;
      }
      if (!Array.isArray(parsed.softwareFeedback)) {
        parsed.softwareFeedback = [...(DEFAULT_ADMIN_CONFIG.softwareFeedback || [])];
        needsSave = true;
      }
      if (typeof window !== 'undefined' && !localStorage.getItem('notutorr_plans_no_video_20261214') && Array.isArray(parsed.plans)) {
        parsed.plans = parsed.plans.map((pl) => ({
          ...pl,
          features: Array.isArray(pl.features)
            ? pl.features.filter((f) => !/video learning space|video lectures/i.test(f))
            : pl.features,
        }));
        localStorage.setItem('notutorr_plans_no_video_20261214', '1');
        needsSave = true;
      }
      if (!parsed.homePage?.headline || parsed.homePage?.headline === 'Welcome back, Shivakumar') {
        if (!parsed.homePage) parsed.homePage = { ...DEFAULT_ADMIN_CONFIG.homePage };
        parsed.homePage.headline = 'Hi, {userName}';
        needsSave = true;
      }
      if (needsSave) {
        this.saveConfig(parsed, true);
      }
      this.memoryConfig = parsed;
      return parsed;
    } catch (e) {
      console.error('Failed to parse admin config, returning defaults', e);
      return DEFAULT_ADMIN_CONFIG;
    }
  }

  private emitSaveState(state: 'saving' | 'saved' | 'error', message?: string): void {
    try {
      window.dispatchEvent(new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state, message } }));
    } catch {
      // ignore
    }
  }

  async hydrateFromServer(forceDispatch = false): Promise<AdminPlatformConfig> {
    if (this.inflightHydrate) {
      return this.inflightHydrate;
    }

    this.inflightHydrate = (async () => {
      try {
        const res = await apiClient.get<{ success: boolean; data: any }>('/admin/platform-config');
        if (res?.success && res.data && typeof res.data === 'object') {
          if (res.data._savedAt) {
            this.lastServerSavedAt = String(res.data._savedAt);
          }
          const current = this.getConfig();
          const currentSig = this.computeConfigSignature(current);
          const merged: AdminPlatformConfig = {
            ...current,
            ...res.data,
            homePage: { ...current.homePage, ...(res.data.homePage || {}) },
            studyPlan: { ...current.studyPlan, ...(res.data.studyPlan || {}) },
            pageBanners: { ...(current.pageBanners || DEFAULT_PAGE_BANNERS), ...(res.data.pageBanners || {}) },
            platformSettings: {
              ...(current.platformSettings || DEFAULT_ADMIN_CONFIG.platformSettings!),
              ...(res.data.platformSettings || {}),
            },
          };
          const nextSig = this.computeConfigSignature(merged);
          if (forceDispatch || nextSig !== this.lastHydratedSignature || nextSig !== currentSig) {
            this.lastHydratedSignature = nextSig;
            this.saveConfig(merged, true);
          }
          return merged;
        }
      } catch {
        // keep local config if server unreachable
      }
      return this.getConfig();
    })();

    try {
      return await this.inflightHydrate;
    } finally {
      this.inflightHydrate = null;
    }
  }

  async syncIfStale(): Promise<boolean> {
    try {
      const res = await apiClient.get<{
        success: boolean;
        savedAt: string | null;
        syncRevision?: string | null;
      }>('/admin/platform-config/version');
      const savedChanged = Boolean(res?.savedAt && res.savedAt !== this.lastServerSavedAt);
      const syncChanged = Boolean(
        res?.syncRevision &&
          this.lastServerSyncRevision &&
          res.syncRevision !== this.lastServerSyncRevision
      );
      if (res?.syncRevision && !this.lastServerSyncRevision) {
        this.lastServerSyncRevision = String(res.syncRevision);
      }
      if (res?.success && (savedChanged || syncChanged)) {
        if (res.syncRevision) {
          this.lastServerSyncRevision = String(res.syncRevision);
        }
        await this.hydrateFromServer(true);
        window.dispatchEvent(new Event('notutorr:website_updated'));
        if (syncChanged) {
          window.dispatchEvent(
            new CustomEvent('notutorr:sync_pulse', {
              detail: { revision: res.syncRevision, kind: 'sync' },
            })
          );
        }
        return true;
      }
    } catch {
      // keep existing config on transient network failures
    }
    return false;
  }

  startLiveSync(): () => void {
    if (typeof window === 'undefined') return () => {};
    this.liveSyncRefCount += 1;
    if (!this.liveSyncCleanup) {
      let eventSource: EventSource | null = null;
      const channel = this.getBroadcastChannel();

      const handleExternalConfigChange = (
        savedAt?: string | null,
        meta?: { kind?: string; revision?: string; message?: string }
      ) => {
        const isSyncEvent = meta?.kind === 'sync' || meta?.kind === 'force_update';
        if (!isSyncEvent && savedAt && savedAt === this.lastServerSavedAt) {
          return;
        }
        if (meta?.revision && meta.kind === 'sync') {
          this.lastServerSyncRevision = String(meta.revision);
        }
        this.hydrateFromServer(true)
          .then(() => {
            window.dispatchEvent(new Event('notutorr:website_updated'));
            if (meta?.kind === 'sync' || meta?.kind === 'force_update') {
              window.dispatchEvent(
                new CustomEvent('notutorr:sync_pulse', {
                  detail: meta,
                })
              );
            }
          })
          .catch(() => {});
      };

      try {
        if (typeof EventSource !== 'undefined') {
          eventSource = new EventSource(`${getApiBase()}/admin/platform-config/stream`);
          eventSource.addEventListener('connected', (event: MessageEvent) => {
            try {
              const data = JSON.parse(event.data || '{}');
              if (data?.syncRevision && !this.lastServerSyncRevision) {
                this.lastServerSyncRevision = String(data.syncRevision);
              }
              if (data?.savedAt) {
                handleExternalConfigChange(String(data.savedAt));
              }
            } catch {
              // ignore malformed SSE payload
            }
          });
          eventSource.addEventListener('config_updated', (event: MessageEvent) => {
            try {
              const data = JSON.parse(event.data || '{}');
              handleExternalConfigChange(
                data?.savedAt ? String(data.savedAt) : undefined,
                {
                  kind: data?.kind ? String(data.kind) : undefined,
                  revision: data?.revision ? String(data.revision) : undefined,
                  message: data?.message ? String(data.message) : undefined,
                }
              );
            } catch {
              this.hydrateFromServer(true).catch(() => {});
            }
          });
        }
      } catch {
        eventSource = null;
      }

      const handleBroadcastMessage = (event: MessageEvent) => {
        if (event.data?.type === 'config_updated') {
          const latest = this.getConfig();
          this.lastHydratedSignature = this.computeConfigSignature(latest);
          window.dispatchEvent(new CustomEvent(ADMIN_UPDATE_EVENT, { detail: latest }));
        }
      };
      channel?.addEventListener('message', handleBroadcastMessage);

      const handleStorage = (event: StorageEvent) => {
        if (event.key === ADMIN_STORAGE_KEY) {
          const latest = this.getConfig();
          this.lastHydratedSignature = this.computeConfigSignature(latest);
          window.dispatchEvent(new CustomEvent(ADMIN_UPDATE_EVENT, { detail: latest }));
        }
      };
      window.addEventListener('storage', handleStorage);

      const handleWakeup = () => {
        if (document.visibilityState === 'visible') {
          this.syncIfStale().catch(() => {});
        }
      };
      window.addEventListener('focus', handleWakeup);
      document.addEventListener('visibilitychange', handleWakeup);

      // Lightweight fallback check every 15s while tab is visible (for proxies that buffer SSE)
      const fallbackInterval = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          this.syncIfStale().catch(() => {});
        }
      }, 15000);

      this.liveSyncCleanup = () => {
        if (eventSource) {
          eventSource.close();
          eventSource = null;
        }
        channel?.removeEventListener('message', handleBroadcastMessage);
        window.removeEventListener('storage', handleStorage);
        window.removeEventListener('focus', handleWakeup);
        document.removeEventListener('visibilitychange', handleWakeup);
        window.clearInterval(fallbackInterval);
      };
    }

    let cleaned = false;
    return () => {
      if (cleaned) return;
      cleaned = true;
      this.liveSyncRefCount = Math.max(0, this.liveSyncRefCount - 1);
      if (this.liveSyncRefCount === 0 && this.liveSyncCleanup) {
        this.liveSyncCleanup();
        this.liveSyncCleanup = null;
      }
    };
  }

  saveConfig(config: AdminPlatformConfig, skipServerSync = false): void {
    try {
      this.memoryConfig = config;
      try {
        localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(config));
      } catch {
        // Fallback when localStorage 5MB quota is exceeded by 1,200+ PYQs / CA archives:
        // keep full dataset in memoryConfig and store lightweight shell in localStorage
        try {
          const slim = { ...config, pyqs: [], currentAffairs: [] };
          localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(slim));
        } catch {
          // ignore storage quota errors
        }
      }
      this.lastHydratedSignature = this.computeConfigSignature(config);
      window.dispatchEvent(new CustomEvent(ADMIN_UPDATE_EVENT, { detail: config }));
      if (!skipServerSync) {
        this.postCrossTabSync();
        const hasAdminToken = typeof window !== 'undefined' && Boolean(window.localStorage.getItem('notutorr_admin_token'));
        if (hasAdminToken) {
          this.emitSaveState('saving', 'Saving changes to server...');
          apiClient
            .put<{ success: boolean; savedAt?: string }>('/admin/platform-config', config)
            .then((res) => {
              if (res?.savedAt) {
                this.lastServerSavedAt = String(res.savedAt);
              }
              this.emitSaveState('saved', 'Changes saved to server');
            })
            .catch((err) => {
              console.error('Failed to sync admin config to server:', err);
              this.emitSaveState('error', err?.message || 'Saved locally, but server sync failed.');
            });
        } else {
          this.emitSaveState('saved', 'Changes saved');
        }
      }
    } catch (e) {
      console.error('Failed to save admin config', e);
      this.emitSaveState('error', 'Failed to save changes.');
    }
  }

  // --- Page Banners Hub ---
  updatePageBanner(page: keyof PageBannersConfig, url: string): void {
    const config = this.getConfig();
    if (!config.pageBanners) {
      config.pageBanners = { ...DEFAULT_PAGE_BANNERS };
    }
    config.pageBanners[page] = url;
    if (page === 'home') {
      config.homePage.heroBannerUrl = url;
    } else if (page === 'studyPlan') {
      config.studyPlan.bannerUrl = url;
    }
    this.saveConfig(config);
    apiClient.put('/home/banner', { moduleName: page, bannerUrl: url }).catch(() => {});
  }

  getPageBanner(page: keyof PageBannersConfig): string {
    const config = this.getConfig();
    return config.pageBanners?.[page] || DEFAULT_PAGE_BANNERS[page];
  }

  // --- UPSC Notifications ---
  addUPSCNotification(notif: Omit<AdminUPSCNotification, 'id'>): AdminUPSCNotification {
    const config = this.getConfig();
    const newNotif: AdminUPSCNotification = {
      ...notif,
      id: `notif-${Date.now()}`,
    };
    if (!config.studyPlan.notifications) {
      config.studyPlan.notifications = [];
    }
    config.studyPlan.notifications.unshift(newNotif);
    this.saveConfig(config);
    return newNotif;
  }

  updateUPSCNotification(id: string, updated: Partial<AdminUPSCNotification>): AdminUPSCNotification | null {
    const config = this.getConfig();
    if (!config.studyPlan.notifications) return null;
    const idx = config.studyPlan.notifications.findIndex((n) => n.id === id);
    if (idx === -1) return null;
    config.studyPlan.notifications[idx] = { ...config.studyPlan.notifications[idx], ...updated };
    this.saveConfig(config);
    return config.studyPlan.notifications[idx];
  }

  deleteUPSCNotification(id: string): void {
    const config = this.getConfig();
    if (!config.studyPlan.notifications) return;
    config.studyPlan.notifications = config.studyPlan.notifications.filter((n) => n.id !== id);
    this.saveConfig(config);
    apiClient.delete(`/notifications/${id}`).catch(() => {});
  }

  // --- Home Page ---
  updateHomePage(updates: Partial<HomePageConfig>): HomePageConfig {
    const config = this.getConfig();
    config.homePage = { ...config.homePage, ...updates };
    this.saveConfig(config);

    // Also sync legacy keys for backwards compatibility
    if (updates.heroBannerUrl) {
      try {
        localStorage.setItem(
          'notutorr_admin_banner',
          JSON.stringify({ imageUrl: updates.heroBannerUrl, updatedAt: new Date().toISOString() })
        );
      } catch (e) {}
    }
    if (updates.quoteOfTheDay) {
      try {
        localStorage.setItem(
          'notutorr_admin_quote',
          JSON.stringify({ quote: updates.quoteOfTheDay, author: updates.quoteAuthor || '', updatedAt: new Date().toISOString() })
        );
      } catch (e) {}
    }

    return config.homePage;
  }

  // --- Study Plan ---
  updateStudyPlan(updates: Partial<StudyPlanConfig>): StudyPlanConfig {
    const config = this.getConfig();
    config.studyPlan = { ...config.studyPlan, ...updates };
    this.saveConfig(config);
    return config.studyPlan;
  }

  // --- Courses ---
  addCourse(course: Omit<AdminCourse, 'id' | 'createdAt' | 'updatedAt'>): AdminCourse {
    const config = this.getConfig();
    const newCourse: AdminCourse = {
      ...course,
      id: `course-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    config.courses.unshift(newCourse);
    this.saveConfig(config);
    return newCourse;
  }

  updateCourse(id: string, updates: Partial<AdminCourse>): AdminCourse | null {
    const config = this.getConfig();
    const idx = config.courses.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    config.courses[idx] = {
      ...config.courses[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveConfig(config);
    return config.courses[idx];
  }

  deleteCourse(id: string): void {
    const config = this.getConfig();
    config.courses = config.courses.filter((c) => c.id !== id);
    this.saveConfig(config);
  }

  // --- Current Affairs ---
  getNewsCapsules(): AdminNewsCapsule[] {
    const config = this.getConfig();
    return config.currentAffairs || [];
  }

  addNewsCapsule(capsule: Omit<AdminNewsCapsule, 'id' | 'createdAt'>): AdminNewsCapsule {
    const config = this.getConfig();
    if (!config.currentAffairs) {
      config.currentAffairs = [];
    }
    const newCapsule: AdminNewsCapsule = {
      ...capsule,
      id: `ca-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    config.currentAffairs.unshift(newCapsule);
    this.saveConfig(config);
    apiClient.post('/current-affairs', newCapsule).catch(() => {});
    return newCapsule;
  }

  updateNewsCapsule(id: string, updated: Partial<AdminNewsCapsule>): AdminNewsCapsule | null {
    const config = this.getConfig();
    if (!config.currentAffairs) return null;
    const idx = config.currentAffairs.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    config.currentAffairs[idx] = { ...config.currentAffairs[idx], ...updated };
    this.saveConfig(config);
    apiClient.put(`/current-affairs/${id}`, updated).catch(() => {});
    return config.currentAffairs[idx];
  }

  deleteNewsCapsule(id: string): void {
    const config = this.getConfig();
    if (!config.currentAffairs) return;
    config.currentAffairs = config.currentAffairs.filter((c) => c.id !== id);
    this.saveConfig(config);
    apiClient.delete(`/current-affairs/${id}`).catch(() => {});
  }

  // --- Test Series ---
  getMockTests(): AdminMockTest[] {
    const config = this.getConfig();
    return config.testSeries || [];
  }

  addMockTest(test: Omit<AdminMockTest, 'id' | 'createdAt'>): AdminMockTest {
    const config = this.getConfig();
    const newTest: AdminMockTest = {
      ...test,
      id: `test-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    config.testSeries.unshift(newTest);
    this.saveConfig(config);
    apiClient.post('/test-series', newTest).catch(() => {});
    return newTest;
  }

  updateMockTest(id: string, updated: Partial<AdminMockTest>): AdminMockTest | null {
    const config = this.getConfig();
    if (!config.testSeries) return null;
    const idx = config.testSeries.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    config.testSeries[idx] = { ...config.testSeries[idx], ...updated };
    this.saveConfig(config);
    apiClient.put(`/test-series/${id}`, updated).catch(() => {});
    return config.testSeries[idx];
  }

  deleteMockTest(id: string): void {
    const config = this.getConfig();
    config.testSeries = config.testSeries.filter((t) => t.id !== id);
    this.saveConfig(config);
    apiClient.delete(`/test-series/${id}`).catch(() => {});
  }

  // --- PYQs ---
  getPYQs(): AdminPYQItem[] {
    const config = this.getConfig();
    return config.pyqs || [];
  }

  getPYQTaxonomy(): any | null {
    try {
      const raw = localStorage.getItem('notutorr_pyq_taxonomy');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async savePYQTaxonomy(nextTaxonomy: any): Promise<void> {
    localStorage.setItem('notutorr_pyq_taxonomy', JSON.stringify(nextTaxonomy));
    window.dispatchEvent(new CustomEvent(ADMIN_UPDATE_EVENT));
    this.emitSaveState('saving', 'Saving PYQ taxonomy...');
    try {
      await apiClient.put('/pyqs/taxonomy', nextTaxonomy);
      this.emitSaveState('saved', 'PYQ taxonomy synced to server');
    } catch (err: any) {
      this.emitSaveState('error', err?.message || 'Failed to sync PYQ taxonomy');
    }
  }

  addPYQ(pyq: Omit<AdminPYQItem, 'id'>): AdminPYQItem {
    const config = this.getConfig();
    const newPYQ: AdminPYQItem = {
      ...pyq,
      id: `pyq-${Date.now()}`,
    };
    config.pyqs.unshift(newPYQ);
    this.saveConfig(config);
    this.emitSaveState('saving', 'Publishing PYQ question...');
    apiClient
      .post('/pyqs', newPYQ)
      .then(() => this.emitSaveState('saved', 'PYQ published to Study Space & server'))
      .catch((err) => this.emitSaveState('error', err?.message || 'Failed to save PYQ to server'));
    return newPYQ;
  }

  async addPYQAndSync(
    pyq: Omit<AdminPYQItem, 'id'>
  ): Promise<{ item: AdminPYQItem; synced: boolean; error?: string }> {
    const config = this.getConfig();
    const newPYQ: AdminPYQItem = {
      ...pyq,
      id: `pyq-${Date.now()}`,
    };
    this.emitSaveState('saving', 'Publishing PYQ question...');
    try {
      const res = await apiClient.post<{ success: boolean; data?: AdminPYQItem; message?: string }>('/pyqs', newPYQ);
      const savedItem = res?.data || newPYQ;
      config.pyqs = [savedItem, ...(config.pyqs || []).filter((p) => p.id !== savedItem.id)];
      this.saveConfig(config);
      this.emitSaveState('saved', 'PYQ published to Study Space & server');
      return { item: savedItem, synced: true };
    } catch (err: any) {
      const msg = err?.message || 'Failed to publish PYQ to server';
      this.emitSaveState('error', msg);
      return { item: newPYQ, synced: false, error: msg };
    }
  }

  updatePYQ(id: string, updated: Partial<AdminPYQItem>): AdminPYQItem | null {
    const config = this.getConfig();
    if (!config.pyqs) return null;
    const idx = config.pyqs.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    config.pyqs[idx] = { ...config.pyqs[idx], ...updated };
    this.saveConfig(config);
    this.emitSaveState('saving', 'Updating PYQ...');
    apiClient
      .put(`/pyqs/${encodeURIComponent(id)}`, updated)
      .then(() => this.emitSaveState('saved', 'PYQ updated on server'))
      .catch((err) => this.emitSaveState('error', err?.message || 'Failed to update PYQ on server'));
    return config.pyqs[idx];
  }

  async updatePYQAndSync(
    id: string,
    updated: Partial<AdminPYQItem>
  ): Promise<{ item: AdminPYQItem | null; synced: boolean; error?: string }> {
    const config = this.getConfig();
    if (!config.pyqs) return { item: null, synced: false, error: 'PYQ archive unavailable' };
    const idx = config.pyqs.findIndex((p) => p.id === id);
    if (idx === -1) return { item: null, synced: false, error: 'Question not found' };
    this.emitSaveState('saving', 'Updating PYQ...');
    try {
      const res = await apiClient.put<{ success: boolean; data?: AdminPYQItem }>(`/pyqs/${encodeURIComponent(id)}`, updated);
      config.pyqs[idx] = res?.data || { ...config.pyqs[idx], ...updated };
      this.saveConfig(config);
      this.emitSaveState('saved', 'PYQ updated on server');
      return { item: config.pyqs[idx], synced: true };
    } catch (err: any) {
      const msg = err?.message || 'Failed to update PYQ on server';
      this.emitSaveState('error', msg);
      return { item: null, synced: false, error: msg };
    }
  }

  deletePYQ(id: string): void {
    const config = this.getConfig();
    config.pyqs = config.pyqs.filter((p) => p.id !== id);
    this.saveConfig(config);
    this.emitSaveState('saving', 'Deleting PYQ...');
    apiClient
      .delete(`/pyqs/${encodeURIComponent(id)}`)
      .then(() => this.emitSaveState('saved', 'PYQ deleted from server'))
      .catch((err) => this.emitSaveState('error', err?.message || 'Failed to delete PYQ on server'));
  }

  clearAllPYQs(): void {
    const config = this.getConfig();
    config.pyqs = [];
    this.saveConfig(config);
    this.emitSaveState('saving', 'Clearing all PYQs...');
    apiClient
      .delete('/pyqs')
      .then(() => this.emitSaveState('saved', 'All PYQs cleared'))
      .catch((err) => this.emitSaveState('error', err?.message || 'Failed to clear PYQs on server'));
  }

  // --- Subscription Plans ---
  updatePlan(planId: string, updates: Partial<AdminPlanTier>): AdminPlanTier | null {
    const config = this.getConfig();
    const idx = config.plans.findIndex((p) => p.id === planId);
    if (idx === -1) return null;
    config.plans[idx] = { ...config.plans[idx], ...updates };
    this.saveConfig(config, true);
    apiClient
      .put('/subscriptions/plans', {
        plans: config.plans,
        annualDiscountPercent: config.annualDiscountPercent ?? 20,
      })
      .catch(() => {});
    return config.plans[idx];
  }

  // --- Tickets ---
  replyToTicket(ticketId: string, replyText: string, newStatus: AdminSupportTicket['status']): AdminSupportTicket | null {
    const config = this.getConfig();
    const idx = config.tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) return null;
    config.tickets[idx] = {
      ...config.tickets[idx],
      adminReply: replyText,
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };
    this.saveConfig(config);
    return config.tickets[idx];
  }

  // --- Broadcasts ---
  addBroadcast(bcast: Omit<AdminBroadcast, 'id' | 'createdAt'>): AdminBroadcast {
    const config = this.getConfig();
    const newBcast: AdminBroadcast = {
      ...bcast,
      id: `bcast-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    config.broadcasts.unshift(newBcast);
    this.saveConfig(config);
    return newBcast;
  }

  deleteBroadcast(id: string): void {
    const config = this.getConfig();
    config.broadcasts = config.broadcasts.filter((b) => b.id !== id);
    this.saveConfig(config);
  }

  // --- Registered Aspirants Management ---
  normalizeAspirant(raw: any, index = 0): AdminAspirantUser {
    const name = raw?.name || 'Aspirant';
    const handleBase = (raw?.username || name || 'aspirant').toLowerCase().replace(/[^a-z0-9_]/g, '') || 'aspirant';
    return {
      ...raw,
      id: raw?.id || `ASP-${index + 1}`,
      sNo: raw?.sNo ?? index + 1,
      name,
      email: raw?.email || '',
      phone: raw?.phone || '',
      avatarUrl:
        raw?.avatarUrl ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      enrolledDate: raw?.enrolledDate || new Date().toISOString().split('T')[0],
      address: {
        street: raw?.address?.street || '',
        city: raw?.address?.city || '',
        state: raw?.address?.state || '',
        pincode: raw?.address?.pincode || '',
      },
      educationalQualification: {
        degree: raw?.educationalQualification?.degree || 'Graduate',
        collegeOrUniversity: raw?.educationalQualification?.collegeOrUniversity || '',
        passingYear: raw?.educationalQualification?.passingYear || 2024,
        percentageOrCgpa: raw?.educationalQualification?.percentageOrCgpa || '',
      },
      upscCseDetails: {
        yearOfAppearing: raw?.upscCseDetails?.yearOfAppearing || raw?.upscCseDetails?.targetYear || 2027,
        totalAttempts: raw?.upscCseDetails?.totalAttempts || 1,
        optionalSubject: raw?.upscCseDetails?.optionalSubject || 'General Studies',
        postPreferences: Array.isArray(raw?.upscCseDetails?.postPreferences)
          ? raw.upscCseDetails.postPreferences
          : ['IAS'],
        previousAttemptMarks: raw?.upscCseDetails?.previousAttemptMarks || {
          prelimsScore: 0,
          gs1: 0,
          gs2: 0,
          gs3: 0,
          gs4: 0,
          essay: 0,
          optional1: 0,
          optional2: 0,
          interview: 0,
          totalMainsScore: 0,
          finalRank: 'Awaiting Examination',
        },
        paperWiseMarks: raw?.upscCseDetails?.paperWiseMarks || {
          prelims: { gsPaper1: 0, csatPaper2: 0 },
          mains: {
            essay: 0,
            gsPaper1: 0,
            gsPaper2: 0,
            gsPaper3: 0,
            gsPaper4Ethics: 0,
            optionalPaper1: 0,
            optionalPaper2: 0,
            personalityTestInterview: 0,
            totalMarks: 0,
          },
        },
      },
      membership: {
        plan: raw?.membership?.plan || 'Free',
        billingCycle: raw?.membership?.billingCycle || 'Monthly',
        autoSubscription: Boolean(raw?.membership?.autoSubscription),
        status: raw?.membership?.status || 'Active',
      },
      references: raw?.references || {
        source: 'Direct Registration',
        referralCode: `NOTUTORR_${name.slice(0, 4).toUpperCase()}`,
      },
      subscriptionInvoices: Array.isArray(raw?.subscriptionInvoices) ? raw.subscriptionInvoices : [],
      personalMentorship: {
        hasJoined: Boolean(raw?.personalMentorship?.hasJoined),
        assignedMentorName: raw?.personalMentorship?.assignedMentorName,
        cohortBatch: raw?.personalMentorship?.cohortBatch,
        nextOneOnOneSlot: raw?.personalMentorship?.nextOneOnOneSlot,
      },
      officersSpaceAvatar: {
        handle: raw?.officersSpaceAvatar?.handle || `@${handleBase}`,
        cadre: raw?.officersSpaceAvatar?.cadre || 'IAS 2027',
        reputationPoints: raw?.officersSpaceAvatar?.reputationPoints ?? 100,
        totalDebates: raw?.officersSpaceAvatar?.totalDebates ?? 0,
        officerBadgeUrl:
          raw?.officersSpaceAvatar?.officerBadgeUrl ||
          'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=120&h=120&q=80',
        conductStanding: raw?.officersSpaceAvatar?.conductStanding || 'Active candidate.',
      },
      customNotificationsSent: Array.isArray(raw?.customNotificationsSent)
        ? raw.customNotificationsSent
        : [],
      adminControls: {
        accountStatus: raw?.adminControls?.accountStatus || 'Active',
        canAttemptMockTests: raw?.adminControls?.canAttemptMockTests ?? true,
        canAskAiProfessor: raw?.adminControls?.canAskAiProfessor ?? true,
        canParticipateOfficersSpace: raw?.adminControls?.canParticipateOfficersSpace ?? true,
        internalNotes: raw?.adminControls?.internalNotes || '',
      },
    };
  }

  getAspirants(): AdminAspirantUser[] {
    const config = this.getConfig();
    const list = config.aspirants || INITIAL_ADMIN_ASPIRANTS;
    return list.map((a, idx) => this.normalizeAspirant(a, idx));
  }

  updateAspirantPlan(id: string, plan: 'Free' | 'Basic' | 'Pro' | 'Premium'): AdminAspirantUser | null {
    const config = this.getConfig();
    if (!config.aspirants) config.aspirants = [...INITIAL_ADMIN_ASPIRANTS];
    const idx = config.aspirants.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    config.aspirants[idx] = {
      ...config.aspirants[idx],
      membership: {
        ...config.aspirants[idx].membership,
        plan,
      },
    };
    this.saveConfig(config);
    apiClient.patch(`/aspirants/${id}/plan`, { plan }).catch(() => {});
    return config.aspirants[idx];
  }

  toggleAspirantAutoSubscription(id: string, autoSubscription: boolean): AdminAspirantUser | null {
    const config = this.getConfig();
    if (!config.aspirants) config.aspirants = [...INITIAL_ADMIN_ASPIRANTS];
    const idx = config.aspirants.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    config.aspirants[idx] = {
      ...config.aspirants[idx],
      membership: {
        ...config.aspirants[idx].membership,
        autoSubscription,
      },
    };
    this.saveConfig(config);
    apiClient.patch(`/aspirants/${id}/auto-sub`, { autoSubscription }).catch(() => {});
    return config.aspirants[idx];
  }

  sendCustomNotificationToAspirant(
    aspirantId: string,
    notif: Omit<AspirantCustomNotification, 'id' | 'sentAt' | 'status'>
  ): AspirantCustomNotification | null {
    const config = this.getConfig();
    if (!config.aspirants) config.aspirants = [...INITIAL_ADMIN_ASPIRANTS];
    const idx = config.aspirants.findIndex((a) => a.id === aspirantId);
    if (idx === -1) return null;

    const newNotif: AspirantCustomNotification = {
      ...notif,
      id: `notif-${Date.now()}`,
      sentAt: new Date().toISOString(),
      status: 'Delivered',
    };

    if (!config.aspirants[idx].customNotificationsSent) {
      config.aspirants[idx].customNotificationsSent = [];
    }
    config.aspirants[idx].customNotificationsSent.unshift(newNotif);
    this.saveConfig(config);
    apiClient.post(`/aspirants/${aspirantId}/notification`, notif).catch(() => {});
    return newNotif;
  }

  updateAspirantMentorship(id: string, updates: Partial<AspirantMentorship>): AdminAspirantUser | null {
    const config = this.getConfig();
    if (!config.aspirants) config.aspirants = [...INITIAL_ADMIN_ASPIRANTS];
    const idx = config.aspirants.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    config.aspirants[idx] = {
      ...config.aspirants[idx],
      personalMentorship: {
        ...config.aspirants[idx].personalMentorship,
        ...updates,
      },
    };
    this.saveConfig(config);
    apiClient.patch(`/aspirants/${id}/mentorship`, updates).catch(() => {});
    return config.aspirants[idx];
  }

  updateAspirantAdminControls(id: string, updates: Partial<AspirantAdminControls>): AdminAspirantUser | null {
    const config = this.getConfig();
    if (!config.aspirants) config.aspirants = [...INITIAL_ADMIN_ASPIRANTS];
    const idx = config.aspirants.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    config.aspirants[idx] = {
      ...config.aspirants[idx],
      adminControls: {
        ...config.aspirants[idx].adminControls,
        ...updates,
      },
    };
    this.saveConfig(config);
    apiClient.put(`/aspirants/${id}`, { adminControls: config.aspirants[idx].adminControls }).catch(() => {});
    return config.aspirants[idx];
  }

  updateAspirant(id: string, updates: Partial<AdminAspirantUser>): AdminAspirantUser | null {
    const config = this.getConfig();
    if (!config.aspirants) config.aspirants = [...INITIAL_ADMIN_ASPIRANTS];
    const idx = config.aspirants.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    config.aspirants[idx] = {
      ...config.aspirants[idx],
      ...updates,
    };
    this.saveConfig(config);
    apiClient.put(`/aspirants/${id}`, updates).catch(() => {});
    return config.aspirants[idx];
  }

  addAspirant(newAspirant: AdminAspirantUser): AdminAspirantUser {
    const config = this.getConfig();
    if (!config.aspirants) config.aspirants = [...INITIAL_ADMIN_ASPIRANTS];
    config.aspirants.unshift(newAspirant);
    this.saveConfig(config);
    apiClient.post('/aspirants', newAspirant).catch(() => {});
    return newAspirant;
  }

  deleteAspirant(id: string): boolean {
    const config = this.getConfig();
    if (!config.aspirants) return false;
    const initialLen = config.aspirants.length;
    config.aspirants = config.aspirants.filter((a) => a.id !== id);
    if (config.aspirants.length !== initialLen) {
      this.saveConfig(config);
      apiClient.delete(`/aspirants/${id}`).catch(() => {});
      return true;
    }
    return false;
  }

  exportAspirantsCSV(): string {
    const aspirants = this.getAspirants();
    const headers = [
      'S.No',
      'Student ID',
      'Full Name',
      'Email',
      'Phone',
      'Street Address',
      'City',
      'State',
      'Pincode',
      'Degree',
      'College',
      'Graduation Year',
      'CGPA or Percentage',
      'Target Year',
      'Total Attempts',
      'Prelims Cleared',
      'Mains Cleared',
      'Interview Cleared',
      'Optional Subject',
      'Post Preference 1',
      'Membership Plan',
      'Billing Cycle',
      'Auto-Subscription',
      'Mentorship Status',
      'Assigned Mentor',
      'Officers Space Handle',
      'Officers Cadre',
      'Reputation Points',
      'Debates Count',
      'Account Status'
    ];

    const rows = aspirants.map((a, idx) => [
      idx + 1,
      `"${a.id || ''}"`,
      `"${(a.name || '').replace(/"/g, '""')}"`,
      `"${a.email || ''}"`,
      `"${a.phone || ''}"`,
      `"${(a.address?.street || '').replace(/"/g, '""')}"`,
      `"${(a.address?.city || '').replace(/"/g, '""')}"`,
      `"${(a.address?.state || '').replace(/"/g, '""')}"`,
      `"${a.address?.pincode || ''}"`,
      `"${(a.education?.degree || '').replace(/"/g, '""')}"`,
      `"${(a.education?.college || '').replace(/"/g, '""')}"`,
      a.education?.passingYear || a.education?.graduationYear || 2024,
      `"${a.education?.scoreOrCgpa || ''}"`,
      a.upscCseDetails?.yearOfAppearing || a.upscCseDetails?.targetYear || 2027,
      a.upscCseDetails?.totalAttempts || 1,
      a.upscCseDetails?.pastPrelimsQualified || 0,
      a.upscCseDetails?.pastMainsQualified || 0,
      a.upscCseDetails?.pastInterviewAttended || 0,
      `"${(a.upscCseDetails?.optionalSubject || '').replace(/"/g, '""')}"`,
      `"${(a.upscCseDetails?.postPreferences?.[0] || '1. IAS').replace(/"/g, '""')}"`,
      a.membership?.plan || 'Free',
      a.membership?.billingCycle || 'Monthly',
      a.membership?.autoSubscription ? 'ON' : 'OFF',
      a.personalMentorship?.hasJoined || a.personalMentorship?.joined ? 'Joined' : 'Not Joined',
      `"${(a.personalMentorship?.assignedMentorName || a.personalMentorship?.mentorName || '').replace(/"/g, '""')}"`,
      `"${a.officersSpaceAvatar?.handle || ''}"`,
      `"${a.officersSpaceAvatar?.cadre || ''}"`,
      a.officersSpaceAvatar?.reputationPoints || 0,
      a.officersSpaceAvatar?.totalDebates || 0,
      a.adminControls?.accountStatus || 'Active'
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }

  // --- Platform Settings ---
  getPlatformSettings(): PlatformSettingsConfig {
    const config = this.getConfig();
    return config.platformSettings || DEFAULT_ADMIN_CONFIG.platformSettings!;
  }

  updatePlatformSettings(settings: Partial<PlatformSettingsConfig>): PlatformSettingsConfig {
    const config = this.getConfig();
    config.platformSettings = {
      ...(config.platformSettings || DEFAULT_ADMIN_CONFIG.platformSettings!),
      ...settings,
    };
    this.saveConfig(config);
    return config.platformSettings;
  }

  // --- Platform Push Notifications ---
  getPushNotifications(): PlatformPushNotification[] {
    const config = this.getConfig();
    return Array.isArray(config.pushNotifications) ? config.pushNotifications : [];
  }

  addPushNotification(notif: Omit<PlatformPushNotification, 'id' | 'createdAt'>): PlatformPushNotification {
    const config = this.getConfig();
    if (!Array.isArray(config.pushNotifications)) {
      config.pushNotifications = [];
    }
    const newNotif: PlatformPushNotification = {
      ...notif,
      id: `push-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    config.pushNotifications.unshift(newNotif);
    this.saveConfig(config);
    return newNotif;
  }

  deletePushNotification(id: string): void {
    const config = this.getConfig();
    if (!Array.isArray(config.pushNotifications)) return;
    config.pushNotifications = config.pushNotifications.filter((p) => p.id !== id);
    this.saveConfig(config);
  }

  // --- Notutorr WhatsApp-Type Status Stories ---
  getStatusUpdates(): StatusUpdate[] {
    const config = this.getConfig() as any;
    return Array.isArray(config.statusUpdates) ? config.statusUpdates : [];
  }

  addStatusUpdate(
    input: Omit<StatusUpdate, 'id' | 'likesCount' | 'viewed'>
  ): StatusUpdate {
    const config = this.getConfig() as any;
    if (!Array.isArray(config.statusUpdates)) {
      config.statusUpdates = [];
    }
    const created: StatusUpdate = {
      ...input,
      id: `status-${Date.now()}`,
      likesCount: 0,
      viewed: false,
    };
    config.statusUpdates.unshift(created);
    this.saveConfig(config);
    return created;
  }

  deleteStatusUpdate(id: string): void {
    const config = this.getConfig() as any;
    if (!Array.isArray(config.statusUpdates)) return;
    config.statusUpdates = config.statusUpdates.filter((s: StatusUpdate) => s.id !== id);
    this.saveConfig(config);
  }

  togglePushNotificationStatus(id: string): boolean {
    const config = this.getConfig();
    if (!config.pushNotifications) return false;
    const notif = config.pushNotifications.find((p) => p.id === id);
    if (notif) {
      notif.isActive = !notif.isActive;
      this.saveConfig(config);
      return notif.isActive;
    }
    return false;
  }

  // --- Software Versioning & Updates ---
  getSoftwareUpdateConfig(): SoftwareUpdateConfig {
    const config = this.getConfig();
    return config.softwareUpdate || DEFAULT_ADMIN_CONFIG.softwareUpdate!;
  }

  updateSoftwareUpdateConfig(cfg: Partial<SoftwareUpdateConfig>): SoftwareUpdateConfig {
    const config = this.getConfig();
    config.softwareUpdate = {
      ...(config.softwareUpdate || DEFAULT_ADMIN_CONFIG.softwareUpdate!),
      ...cfg,
    };
    this.saveConfig(config);
    return config.softwareUpdate;
  }

  setForceUpdate(enabled: boolean, minRequiredVersion?: string, message?: string): boolean {
    const config = this.getConfig();
    if (!config.softwareUpdate) {
      config.softwareUpdate = { ...DEFAULT_ADMIN_CONFIG.softwareUpdate! };
    }
    config.softwareUpdate.forceUpdateEnabled = enabled;
    if (minRequiredVersion) {
      config.softwareUpdate.minRequiredVersion = minRequiredVersion;
    }
    if (message) {
      config.softwareUpdate.forceUpdateMessage = message;
    }
    this.saveConfig(config);
    apiClient.patch('/software-updates/force', { forceUpdateEnabled: enabled, message }).catch(() => {});
    return config.softwareUpdate.forceUpdateEnabled;
  }

  publishNewRelease(
    release: Omit<
      SoftwareVersionRelease,
      | 'id'
      | 'releaseDate'
      | 'downloadCount'
      | 'installCount'
      | 'activeUsersCount'
      | 'adoptionPercentage'
      | 'isCurrentLive'
    >,
    setAsLive: boolean = true,
    forceUpdate: boolean = false
  ): SoftwareVersionRelease {
    const config = this.getConfig();
    if (!config.softwareUpdate) {
      config.softwareUpdate = { ...DEFAULT_ADMIN_CONFIG.softwareUpdate! };
    }

    if (setAsLive) {
      config.softwareUpdate.releases.forEach((r) => {
        r.isCurrentLive = false;
      });
      config.softwareUpdate.currentVersion = release.version;
      config.softwareUpdate.currentBuild = String(release.buildNumber);
    }

    const newRelease: SoftwareVersionRelease = {
      ...release,
      id: `rel-${release.version.replace(/\./g, '-')}-${Date.now().toString().slice(-4)}`,
      releaseDate: new Date().toISOString(),
      isCurrentLive: setAsLive,
      downloadCount: 0,
      installCount: 0,
      activeUsersCount: 0,
      adoptionPercentage: 0,
    };

    config.softwareUpdate.releases.unshift(newRelease);

    if (forceUpdate) {
      config.softwareUpdate.forceUpdateEnabled = true;
      config.softwareUpdate.minRequiredVersion = release.version;
    }

    this.saveConfig(config);
    apiClient.post('/software-updates/release', newRelease).catch(() => {});
    return newRelease;
  }

  setCurrentLiveRelease(releaseId: string): void {
    const config = this.getConfig();
    if (!config.softwareUpdate) return;

    const target = config.softwareUpdate.releases.find((r) => r.id === releaseId);
    if (!target) return;

    config.softwareUpdate.releases.forEach((r) => {
      r.isCurrentLive = r.id === releaseId;
    });
    config.softwareUpdate.currentVersion = target.version;
    config.softwareUpdate.currentBuild = String(target.buildNumber);
    this.saveConfig(config);
  }

  // --- Software Feedback & Issues ---
  getSoftwareFeedback(): SoftwareFeedbackReport[] {
    const config = this.getConfig();
    return config.softwareFeedback || DEFAULT_ADMIN_CONFIG.softwareFeedback || [];
  }

  addSoftwareFeedback(
    feedback: Omit<SoftwareFeedbackReport, 'id' | 'createdAt' | 'status'>
  ): SoftwareFeedbackReport {
    const config = this.getConfig();
    if (!config.softwareFeedback) {
      config.softwareFeedback = [...(DEFAULT_ADMIN_CONFIG.softwareFeedback || [])];
    }

    const newFeedback: SoftwareFeedbackReport = {
      ...feedback,
      id: `fb-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString(),
      status: 'New',
    };

    config.softwareFeedback.unshift(newFeedback);
    this.saveConfig(config);
    apiClient.post('/software-updates/feedback', newFeedback).catch(() => {});
    return newFeedback;
  }

  updateFeedbackStatus(
    id: string,
    status: SoftwareFeedbackReport['status'],
    adminResponse?: string,
    resolvedInVersion?: string
  ): void {
    const config = this.getConfig();
    if (!config.softwareFeedback) return;

    const item = config.softwareFeedback.find((f) => f.id === id);
    if (item) {
      item.status = status;
      if (adminResponse !== undefined) item.adminResponse = adminResponse;
      if (resolvedInVersion !== undefined) item.resolvedInVersion = resolvedInVersion;
      this.saveConfig(config);
    }
  }

  deleteFeedback(id: string): void {
    const config = this.getConfig();
    if (!config.softwareFeedback) return;
    config.softwareFeedback = config.softwareFeedback.filter((f) => f.id !== id);
    this.saveConfig(config);
  }

  // --- Backup & JSON Export/Import ---
  exportPlatformConfigJSON(): string {
    return JSON.stringify(this.getConfig(), null, 2);
  }

  importPlatformConfigJSON(jsonStr: string): boolean {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || typeof parsed !== 'object') return false;
      this.saveConfig(parsed);
      return true;
    } catch {
      return false;
    }
  }

  resetToDefaults(): AdminPlatformConfig {
    this.saveConfig(DEFAULT_ADMIN_CONFIG);
    return DEFAULT_ADMIN_CONFIG;
  }
}

export const adminService = new AdminService();
