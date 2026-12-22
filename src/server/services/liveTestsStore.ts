import crypto from 'crypto';
import { getPool, isPostgresEnabled, setPostgresReachable } from '../database/pgAdapter';
import { db } from '../database/db';
import type {
  LiveTestAttempt,
  LiveTestDisplayStatus,
  LiveTestEvent,
  LiveTestLeaderboardEntry,
  LiveTestQuestionItem,
  LiveTestRegistration,
  LiveTestResult,
  LiveTestSeriesProgramConfig,
  LiveTestsDashboardBundle,
  LiveTestSubjectBreakdown,
} from '../../types/allIndiaLiveTests';

let liveTestsSchemaEnsured = false;

function isPgConnError(err: any): boolean {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === 'ECONNREFUSED' ||
    code === 'ETIMEDOUT' ||
    code === 'ENOTFOUND' ||
    msg.includes('econnrefused') ||
    msg.includes('timeout') ||
    msg.includes('connect')
  );
}

function getDefaultProgramConfig(): LiveTestSeriesProgramConfig {
  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 86400_000);
  return {
    weeklyDefaultFeeInr: 49,
    scholarshipTitle: 'All India Monthly UPSC Merit Scholarship Exam',
    scholarshipMonthlySchedule: 'Last Sunday of Every Month · 09:30 AM IST',
    scholarshipEligibility: 'Open to all verified UPSC CSE aspirants registered before deadline.',
    scholarshipDefaultPrizes: [
      { rankRange: 'Rank 1', rewardLabel: '100% Premium Officer Scholarship + ₹10,000 Merit Grant', amountInr: 10000 },
      { rankRange: 'Rank 2 – 5', rewardLabel: '100% Pro Scholar Access + ₹2,500 Study Grant', amountInr: 2500 },
      { rankRange: 'Rank 6 – 25', rewardLabel: '50% Test Series Scholarship Voucher', amountInr: 500 },
    ],
    dailySeriesTitle: '30 Days Prelims Intensive Daily Examination Series',
    dailySeriesActiveFrom: now.toISOString().slice(0, 10),
    dailySeriesActiveTo: in30Days.toISOString().slice(0, 10),
    dailySeriesDurationDays: 30,
    dailySeriesBundleFeeInr: 299,
    dailySeriesPerTestFeeInr: 49,
    dailySeriesEnabled: true,
    grandSeriesTitle: 'All India Pre-Final UPSC Grand Mock Series',
    grandSeriesDescription: 'Full-length national exam simulations ahead of UPSC Prelims & Mains.',
    updatedAt: now.toISOString(),
  };
}

function buildStarterEvents(): LiveTestEvent[] {
  const now = new Date();
  const plusDays = (d: number, hour = 9, min = 30) => {
    const dt = new Date(now.getTime() + d * 86400_000);
    dt.setHours(hour, min, 0, 0);
    return dt;
  };

  const w1Start = plusDays(3, 9, 30);
  const w1End = new Date(w1Start.getTime() + 4 * 3600_000);
  const w1Reg = new Date(w1Start.getTime() - 2 * 3600_000);

  const w2Start = plusDays(5, 14, 0);
  const w2End = new Date(w2Start.getTime() + 5 * 3600_000);
  const w2Reg = new Date(w2Start.getTime() - 2 * 3600_000);

  const schStart = plusDays(10, 9, 30);
  const schEnd = new Date(schStart.getTime() + 4 * 3600_000);
  const schReg = new Date(schStart.getTime() - 3 * 3600_000);

  const dailyStart = plusDays(0, 0, 1);
  const dailyEnd = plusDays(1, 23, 59);
  const dailyReg = plusDays(1, 22, 0);

  const grandStart = plusDays(18, 9, 30);
  const grandEnd = new Date(grandStart.getTime() + 6 * 3600_000);
  const grandReg = new Date(grandStart.getTime() - 4 * 3600_000);

  const isoNow = now.toISOString();

  return [
    {
      id: 'ailt-weekly-gs-1',
      title: 'All India Weekly Prelims GS Test — Polity & Economy',
      description: 'Nationwide weekly simulation strictly calibrated to UPSC CSE 2027 Prelims GS standards.',
      sectionType: 'weekly',
      mode: 'prelims',
      category: 'Prelims GS',
      examDate: w1Start.toISOString().slice(0, 10),
      startTime: '09:30',
      windowStartIso: w1Start.toISOString(),
      windowEndIso: w1End.toISOString(),
      registrationDeadlineIso: w1Reg.toISOString(),
      durationMinutes: 120,
      totalQuestions: 100,
      maxMarks: 200,
      marksPerCorrect: 2,
      negativeMarks: 0.66,
      language: 'English / Hindi',
      feeInr: 49,
      instructionsHtml:
        '<p>1. All 100 questions carry 2 marks each with 1/3rd negative marking (-0.66).<br/>2. Attempt window opens at scheduled start time; once started you receive full 120 minutes.<br/>3. Do not refresh or exit fullscreen during the active test.</p>',
      eligibilityCriteria: 'Open to all UPSC CSE aspirants across India.',
      isPublished: true,
      resultsPublished: false,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: 'ailt-weekly-mains-gs2',
      title: 'All India Weekly Mains GS Paper II Simulation',
      description: 'Structured 20-question Governance, Polity & International Relations national answer-writing test.',
      sectionType: 'weekly',
      mode: 'mains',
      category: 'Mains GS',
      examDate: w2Start.toISOString().slice(0, 10),
      startTime: '14:00',
      windowStartIso: w2Start.toISOString(),
      windowEndIso: w2End.toISOString(),
      registrationDeadlineIso: w2Reg.toISOString(),
      durationMinutes: 180,
      totalQuestions: 20,
      maxMarks: 250,
      marksPerCorrect: 12.5,
      negativeMarks: 0,
      language: 'English',
      feeInr: 49,
      instructionsHtml:
        '<p>1. Write handwritten answers within prescribed 150/250 word limits.<br/>2. Upload legible PDF/image sheets against each question before timer expiry.</p>',
      eligibilityCriteria: 'Open to all Mains 2027 aspirants.',
      isPublished: true,
      resultsPublished: false,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: 'ailt-scholarship-monthly',
      title: 'All India Monthly UPSC Merit Scholarship Exam',
      description: 'Compete nationwide for merit scholarships, study grants, and National Top-25 recognition.',
      sectionType: 'scholarship',
      mode: 'prelims',
      category: 'Prelims GS',
      examDate: schStart.toISOString().slice(0, 10),
      startTime: '09:30',
      windowStartIso: schStart.toISOString(),
      windowEndIso: schEnd.toISOString(),
      registrationDeadlineIso: schReg.toISOString(),
      durationMinutes: 120,
      totalQuestions: 100,
      maxMarks: 200,
      marksPerCorrect: 2,
      negativeMarks: 0.66,
      language: 'English',
      feeInr: 49,
      instructionsHtml:
        '<p>1. Single-sitting national scholarship assessment.<br/>2. Tie-breaker: higher accuracy %, followed by lower completion time.<br/>3. Topper scholarships are awarded strictly on verified completed attempts.</p>',
      eligibilityCriteria: 'All verified Notutorr student accounts.',
      scholarshipTiers: getDefaultProgramConfig().scholarshipDefaultPrizes,
      isPublished: true,
      resultsPublished: false,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: 'ailt-daily-prelims-day1',
      title: 'Daily Exam Series — GS Rapid Revision Sprint',
      description: 'High-frequency timed daily Prelims examination for final pre-exam sharpening.',
      sectionType: 'daily_series',
      mode: 'prelims',
      category: 'Subject-Specific',
      examDate: dailyStart.toISOString().slice(0, 10),
      startTime: '00:01',
      windowStartIso: dailyStart.toISOString(),
      windowEndIso: dailyEnd.toISOString(),
      registrationDeadlineIso: dailyReg.toISOString(),
      durationMinutes: 60,
      totalQuestions: 50,
      maxMarks: 100,
      marksPerCorrect: 2,
      negativeMarks: 0.66,
      language: 'English',
      feeInr: 49,
      seriesLabel: '30 Days Prelims Daily Test Series',
      instructionsHtml:
        '<p>1. 50 high-yield daily MCQs under 60-minute timed examination mode.<br/>2. Same fixed question paper for every participant nationwide.</p>',
      eligibilityCriteria: 'Enrolled daily series participants.',
      isPublished: true,
      resultsPublished: true,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: 'ailt-grand-prefinal-gs1',
      examId: 'UPSC_CSE',
      title: 'All India Pre-Final Grand Test — Prelims GS + CSAT',
      description: 'Final full-length dress-rehearsal examination simulating UPSC Civil Services Examination conditions.',
      sectionType: 'pre_final_grand',
      mode: 'prelims',
      category: 'Prelims GS',
      examDate: grandStart.toISOString().slice(0, 10),
      startTime: '09:30',
      windowStartIso: grandStart.toISOString(),
      windowEndIso: grandEnd.toISOString(),
      registrationDeadlineIso: grandReg.toISOString(),
      durationMinutes: 120,
      totalQuestions: 100,
      maxMarks: 200,
      marksPerCorrect: 2,
      negativeMarks: 0.66,
      language: 'English / Hindi',
      feeInr: 49,
      instructionsHtml:
        '<p>1. Full-length 100-question national dress rehearsal.<br/>2. Auto-submits at 120:00. Subject-wise percentile and national rank calculated after completion.</p>',
      eligibilityCriteria: 'Open nationwide.',
      isPublished: true,
      resultsPublished: false,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: 'appsc-live-weekly-1',
      examId: 'APPSC_GROUP_1',
      title: 'APPSC Group I Weekly Live Screening Test',
      description: 'Scheduled Andhra Pradesh Group I Screening Test covering AP History, Economy, Polity & Mental Ability.',
      sectionType: 'weekly',
      mode: 'prelims',
      category: 'Prelims GS',
      examDate: w1Start.toISOString().slice(0, 10),
      startTime: '09:30',
      windowStartIso: w1Start.toISOString(),
      windowEndIso: w1End.toISOString(),
      registrationDeadlineIso: w1Reg.toISOString(),
      durationMinutes: 120,
      totalQuestions: 120,
      maxMarks: 120,
      marksPerCorrect: 1,
      negativeMarks: 0.33,
      language: 'English / Telugu',
      feeInr: 49,
      instructionsHtml:
        '<p>1. APPSC Group I Screening simulation (120 Questions · 120 Marks).<br/>2. Rank list and key published after window closes.</p>',
      eligibilityCriteria: 'APPSC Group I aspirants.',
      isPublished: true,
      resultsPublished: false,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: 'appsc-live-mains-1',
      examId: 'APPSC_GROUP_1',
      title: 'APPSC Group I Mains Paper IV (AP & Indian Economy) Live Mock',
      description: 'Full-length scheduled APPSC Group I Mains evaluation test with Andhra Pradesh Budget & Survey case problems.',
      sectionType: 'pre_final_grand',
      mode: 'mains',
      category: 'Mains GS',
      examDate: w2Start.toISOString().slice(0, 10),
      startTime: '14:00',
      windowStartIso: w2Start.toISOString(),
      windowEndIso: w2End.toISOString(),
      registrationDeadlineIso: w2Reg.toISOString(),
      durationMinutes: 180,
      totalQuestions: 15,
      maxMarks: 150,
      marksPerCorrect: 10,
      negativeMarks: 0,
      language: 'English / Telugu',
      feeInr: 49,
      instructionsHtml:
        '<p>1. Timed 3-hour APPSC Group I Mains paper.<br/>2. Upload handwritten answer script for detailed scoring & rank card.</p>',
      eligibilityCriteria: 'APPSC Group I aspirants.',
      isPublished: true,
      resultsPublished: false,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: 'tgpsc-live-weekly-1',
      examId: 'TGPSC_GROUP_1',
      title: 'TGPSC Group I Weekly Live Preliminary Test',
      description: 'Scheduled Telangana Group I Prelims live exam covering Telangana Movement, Economy, Geography & General Studies.',
      sectionType: 'weekly',
      mode: 'prelims',
      category: 'Prelims GS',
      examDate: w1Start.toISOString().slice(0, 10),
      startTime: '09:30',
      windowStartIso: w1Start.toISOString(),
      windowEndIso: w1End.toISOString(),
      registrationDeadlineIso: w1Reg.toISOString(),
      durationMinutes: 150,
      totalQuestions: 150,
      maxMarks: 150,
      marksPerCorrect: 1,
      negativeMarks: 0,
      language: 'English / Telugu / Urdu',
      feeInr: 49,
      instructionsHtml:
        '<p>1. Official TGPSC Group I Prelims pattern (150 MCQs · 150 Marks · 150 Minutes).<br/>2. State rank & detailed scorecard released after window closure.</p>',
      eligibilityCriteria: 'TGPSC Group I aspirants.',
      isPublished: true,
      resultsPublished: false,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: 'tgpsc-live-mains-6',
      examId: 'TGPSC_GROUP_1',
      title: 'TGPSC Group I Mains Paper VI (Telangana Movement) Live Test',
      description: 'Scheduled Telangana Group I Mains simulation focused on Telangana Movement & State Formation (1948–2014).',
      sectionType: 'pre_final_grand',
      mode: 'mains',
      category: 'Mains GS',
      examDate: grandStart.toISOString().slice(0, 10),
      startTime: '09:30',
      windowStartIso: grandStart.toISOString(),
      windowEndIso: grandEnd.toISOString(),
      registrationDeadlineIso: grandReg.toISOString(),
      durationMinutes: 180,
      totalQuestions: 15,
      maxMarks: 150,
      marksPerCorrect: 10,
      negativeMarks: 0,
      language: 'English / Telugu',
      feeInr: 49,
      instructionsHtml:
        '<p>1. Timed 3-hour TGPSC Group I Mains Paper VI examination.<br/>2. Handwritten answer sheet upload & AI-evaluated marksheet.</p>',
      eligibilityCriteria: 'TGPSC Group I aspirants.',
      isPublished: true,
      resultsPublished: false,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
  ];
}

export function computeLiveTestStatus(test: LiveTestEvent): LiveTestDisplayStatus {
  const now = Date.now();
  const winStart = new Date(test.windowStartIso).getTime();
  const winEnd = new Date(test.windowEndIso).getTime();
  const regDeadline = new Date(test.registrationDeadlineIso).getTime();

  if (now > winEnd) return 'Completed';
  if (now >= winStart && now <= winEnd) return 'Live';
  if (now <= regDeadline) {
    const hoursLeft = (regDeadline - now) / 3600_000;
    if (hoursLeft <= 12) return 'Registration Closing Soon';
    return 'Registration Open';
  }
  return 'Upcoming';
}

function getLocalBucket(): {
  events: LiveTestEvent[];
  questionsByTest: Record<string, LiveTestQuestionItem[]>;
  programConfig: LiveTestSeriesProgramConfig;
  payments: any[];
  registrations: LiveTestRegistration[];
  attempts: LiveTestAttempt[];
  results: LiveTestResult[];
} {
  const raw = db.get() as any;
  if (!raw.allIndiaLiveTests) {
    db.update((draft: any) => {
      draft.allIndiaLiveTests = {
        events: buildStarterEvents(),
        questionsByTest: {},
        programConfig: getDefaultProgramConfig(),
        payments: [],
        registrations: [],
        attempts: [],
        results: [],
      };
    });
  }
  const bucket = (db.get() as any).allIndiaLiveTests;
  const starterStateIds = ['appsc-live-weekly-1', 'tgpsc-live-weekly-1'];
  const missingStateSeed = starterStateIds.some(
    (sid) => !bucket.events.some((ev: LiveTestEvent) => ev.id === sid)
  );
  if (missingStateSeed) {
    const seeds = buildStarterEvents().filter(
      (ev) => !bucket.events.some((cur: LiveTestEvent) => cur.id === ev.id)
    );
    if (seeds.length > 0) {
      db.update((draft: any) => {
        draft.allIndiaLiveTests.events = [...draft.allIndiaLiveTests.events, ...seeds];
      });
    }
  }
  return (db.get() as any).allIndiaLiveTests;
}

export async function ensureLiveTestsSchema(): Promise<void> {
  if (!isPostgresEnabled() || liveTestsSchemaEnsured) return;
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS live_test_events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      section_type TEXT NOT NULL,
      mode TEXT NOT NULL,
      category TEXT NOT NULL,
      optional_subject_name TEXT DEFAULT '',
      exam_date TEXT NOT NULL,
      start_time TEXT NOT NULL DEFAULT '09:30',
      window_start_iso TIMESTAMPTZ NOT NULL,
      window_end_iso TIMESTAMPTZ NOT NULL,
      registration_deadline_iso TIMESTAMPTZ NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 120,
      total_questions INTEGER NOT NULL DEFAULT 100,
      max_marks NUMERIC(8,2) NOT NULL DEFAULT 200,
      marks_per_correct NUMERIC(6,2) NOT NULL DEFAULT 2,
      negative_marks NUMERIC(6,3) NOT NULL DEFAULT 0.66,
      language TEXT NOT NULL DEFAULT 'English',
      fee_inr NUMERIC(10,2) NOT NULL DEFAULT 49,
      instructions_html TEXT NOT NULL DEFAULT '',
      eligibility_criteria TEXT NOT NULL DEFAULT 'Open to all UPSC CSE aspirants',
      scholarship_tiers JSONB NOT NULL DEFAULT '[]'::jsonb,
      series_label TEXT DEFAULT '',
      is_published BOOLEAN NOT NULL DEFAULT FALSE,
      results_published BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE live_test_events ADD COLUMN IF NOT EXISTS exam_id TEXT NOT NULL DEFAULT 'UPSC_CSE';
    CREATE TABLE IF NOT EXISTS live_test_questions (
      id TEXT PRIMARY KEY,
      test_id TEXT NOT NULL REFERENCES live_test_events(id) ON DELETE CASCADE,
      question_number INTEGER NOT NULL,
      subject TEXT NOT NULL DEFAULT 'General Studies',
      topic TEXT NOT NULL DEFAULT 'General',
      question_text TEXT NOT NULL,
      options JSONB DEFAULT '[]'::jsonb,
      correct_option TEXT DEFAULT 'A',
      explanation TEXT DEFAULT '',
      marks NUMERIC(6,2) NOT NULL DEFAULT 2,
      negative_marks NUMERIC(6,3) NOT NULL DEFAULT 0.66,
      word_limit INTEGER DEFAULT 250,
      model_answer TEXT DEFAULT '',
      UNIQUE (test_id, question_number)
    );
    CREATE TABLE IF NOT EXISTS live_test_program_config (
      id TEXT PRIMARY KEY,
      config JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS live_test_payments (
      id TEXT PRIMARY KEY,
      test_id TEXT NOT NULL REFERENCES live_test_events(id) ON DELETE CASCADE,
      aspirant_id TEXT NOT NULL,
      amount_inr NUMERIC(10,2) NOT NULL,
      provider TEXT NOT NULL DEFAULT 'razorpay',
      provider_order_id TEXT NOT NULL,
      provider_payment_id TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'created',
      payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE live_test_events ADD COLUMN IF NOT EXISTS exam_id TEXT NOT NULL DEFAULT 'UPSC_CSE';
    CREATE TABLE IF NOT EXISTS live_test_registrations (
      id TEXT PRIMARY KEY,
      test_id TEXT NOT NULL REFERENCES live_test_events(id) ON DELETE CASCADE,
      aspirant_id TEXT NOT NULL,
      candidate_name TEXT NOT NULL,
      candidate_email TEXT DEFAULT '',
      state TEXT DEFAULT '',
      district TEXT DEFAULT '',
      pin_code TEXT DEFAULT '',
      payment_id TEXT NOT NULL,
      order_id TEXT NOT NULL,
      provider_payment_id TEXT DEFAULT '',
      amount_paid_inr NUMERIC(10,2) NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'paid',
      receipt_number TEXT NOT NULL,
      registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (test_id, aspirant_id)
    );
    CREATE TABLE IF NOT EXISTS live_test_attempts (
      id TEXT PRIMARY KEY,
      test_id TEXT NOT NULL REFERENCES live_test_events(id) ON DELETE CASCADE,
      registration_id TEXT NOT NULL REFERENCES live_test_registrations(id) ON DELETE CASCADE,
      aspirant_id TEXT NOT NULL,
      candidate_name TEXT NOT NULL,
      started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      expires_at TIMESTAMPTZ NOT NULL,
      submitted_at TIMESTAMPTZ,
      status TEXT NOT NULL DEFAULT 'in_progress',
      time_taken_seconds INTEGER NOT NULL DEFAULT 0,
      prelims_responses JSONB DEFAULT '{}'::jsonb,
      mains_answers JSONB DEFAULT '{}'::jsonb,
      UNIQUE (test_id, aspirant_id)
    );
    CREATE TABLE IF NOT EXISTS live_test_results (
      id TEXT PRIMARY KEY,
      attempt_id TEXT NOT NULL UNIQUE REFERENCES live_test_attempts(id) ON DELETE CASCADE,
      test_id TEXT NOT NULL REFERENCES live_test_events(id) ON DELETE CASCADE,
      aspirant_id TEXT NOT NULL,
      candidate_name TEXT NOT NULL,
      score NUMERIC(8,2) NOT NULL DEFAULT 0,
      max_marks NUMERIC(8,2) NOT NULL DEFAULT 200,
      correct_count INTEGER NOT NULL DEFAULT 0,
      incorrect_count INTEGER NOT NULL DEFAULT 0,
      unattempted_count INTEGER NOT NULL DEFAULT 0,
      accuracy_percent NUMERIC(6,2) NOT NULL DEFAULT 0,
      percentage NUMERIC(6,2) NOT NULL DEFAULT 0,
      time_taken_seconds INTEGER NOT NULL DEFAULT 0,
      subject_analysis JSONB NOT NULL DEFAULT '[]'::jsonb,
      scholarship_awarded TEXT DEFAULT '',
      evaluated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const cnt = await getPool().query('SELECT COUNT(*)::int AS c FROM live_test_events');
  if (Number(cnt.rows[0]?.c || 0) === 0) {
    for (const ev of buildStarterEvents()) {
      await getPool().query(
        `INSERT INTO live_test_events
         (id, title, description, section_type, mode, category, optional_subject_name, exam_date, start_time,
          window_start_iso, window_end_iso, registration_deadline_iso, duration_minutes, total_questions, max_marks,
          marks_per_correct, negative_marks, language, fee_inr, instructions_html, eligibility_criteria,
          scholarship_tiers, series_label, is_published, results_published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22::jsonb,$23,$24,$25)
         ON CONFLICT (id) DO NOTHING`,
        [
          ev.id,
          ev.title,
          ev.description,
          ev.sectionType,
          ev.mode,
          ev.category,
          ev.optionalSubjectName || '',
          ev.examDate,
          ev.startTime,
          ev.windowStartIso,
          ev.windowEndIso,
          ev.registrationDeadlineIso,
          ev.durationMinutes,
          ev.totalQuestions,
          ev.maxMarks,
          ev.marksPerCorrect,
          ev.negativeMarks,
          ev.language,
          ev.feeInr,
          ev.instructionsHtml,
          ev.eligibilityCriteria,
          JSON.stringify(ev.scholarshipTiers || []),
          ev.seriesLabel || '',
          ev.isPublished,
          ev.resultsPublished,
        ]
      );
    }
  }
  liveTestsSchemaEnsured = true;
}

function mapPgEvent(r: any, regCount = 0): LiveTestEvent {
  return {
    id: r.id,
    examId: r.exam_id || 'UPSC_CSE',
    title: r.title,
    description: r.description || '',
    sectionType: r.section_type,
    mode: r.mode,
    category: r.category,
    optionalSubjectName: r.optional_subject_name || undefined,
    examDate: r.exam_date,
    startTime: r.start_time,
    windowStartIso: new Date(r.window_start_iso).toISOString(),
    windowEndIso: new Date(r.window_end_iso).toISOString(),
    registrationDeadlineIso: new Date(r.registration_deadline_iso).toISOString(),
    durationMinutes: Number(r.duration_minutes),
    totalQuestions: Number(r.total_questions),
    maxMarks: Number(r.max_marks),
    marksPerCorrect: Number(r.marks_per_correct),
    negativeMarks: Number(r.negative_marks),
    language: r.language || 'English',
    feeInr: Number(r.fee_inr),
    instructionsHtml: r.instructions_html || '',
    eligibilityCriteria: r.eligibility_criteria || '',
    scholarshipTiers: Array.isArray(r.scholarship_tiers) ? r.scholarship_tiers : [],
    seriesLabel: r.series_label || undefined,
    isPublished: Boolean(r.is_published),
    resultsPublished: Boolean(r.results_published),
    registeredCount: regCount,
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

function buildFallbackQuestionsForTest(test: LiveTestEvent): LiveTestQuestionItem[] {
  // Deterministic fallback ONLY if Admin hasn't attached custom questions to this live test yet
  const count = Math.min(test.totalQuestions, test.mode === 'prelims' ? 20 : 10);
  const items: LiveTestQuestionItem[] = [];
  for (let i = 1; i <= count; i++) {
    if (test.mode === 'prelims') {
      const subjects = ['Polity', 'Economy', 'Geography', 'Environment', 'History', 'Science & Tech'];
      const subject = subjects[(i - 1) % subjects.length];
      items.push({
        id: `${test.id}-fq-${i}`,
        questionNumber: i,
        subject,
        topic: `${test.category} Standard Set`,
        questionText: `[${test.title}] Question ${i}: With reference to ${subject} in the context of UPSC Civil Services, consider the constitutional/institutional principles governing this area. Which of the statements below is accurate?`,
        options: [
          { key: 'A', text: 'Statement 1 only aligns with statutory provisions' },
          { key: 'B', text: 'Statement 2 only holds under judicial interpretation' },
          { key: 'C', text: 'Both 1 and 2 reflect established UPSC syllabus concepts' },
          { key: 'D', text: 'Neither 1 nor 2 applies here' },
        ],
        correctOption: 'C',
        explanation: `Official key explanation for Question ${i} (${subject}).`,
        marks: test.marksPerCorrect,
        negativeMarks: test.negativeMarks,
      });
    } else {
      items.push({
        id: `${test.id}-mq-${i}`,
        questionNumber: i,
        subject: test.category,
        topic: test.optionalSubjectName || test.category,
        questionText: `[${test.title}] Question ${i}: Critically examine the key constitutional, institutional, and contemporary dimensions of topic ${i} with suitable Indian examples.`,
        marks: i <= 5 ? 10 : 15,
        negativeMarks: 0,
        wordLimit: i <= 5 ? 150 : 250,
      });
    }
  }
  return items;
}

export const liveTestsStore = {
  async getProgramConfig(): Promise<LiveTestSeriesProgramConfig> {
    const def = getDefaultProgramConfig();
    if (!isPostgresEnabled()) {
      return { ...def, ...getLocalBucket().programConfig };
    }
    try {
      await ensureLiveTestsSchema();
      const res = await getPool().query('SELECT config FROM live_test_program_config WHERE id = $1 LIMIT 1', ['default']);
      if (res.rows[0]?.config) return { ...def, ...res.rows[0].config };
      return def;
    } catch (err) {
      if (isPgConnError(err)) setPostgresReachable(false);
      return { ...def, ...getLocalBucket().programConfig };
    }
  },

  async saveProgramConfig(patch: Partial<LiveTestSeriesProgramConfig>): Promise<LiveTestSeriesProgramConfig> {
    const existing = await this.getProgramConfig();
    const next: LiveTestSeriesProgramConfig = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    db.update((draft: any) => {
      if (!draft.allIndiaLiveTests) getLocalBucket();
      draft.allIndiaLiveTests.programConfig = next;
    });
    if (isPostgresEnabled()) {
      try {
        await ensureLiveTestsSchema();
        await getPool().query(
          `INSERT INTO live_test_program_config (id, config, updated_at)
           VALUES ('default', $1::jsonb, NOW())
           ON CONFLICT (id) DO UPDATE SET config = EXCLUDED.config, updated_at = NOW()`,
          [JSON.stringify(next)]
        );
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
      }
    }
    return next;
  },

  async listTests(includeUnpublished = false): Promise<Array<LiveTestEvent & { computedStatus: LiveTestDisplayStatus }>> {
    if (!isPostgresEnabled()) {
      const bucket = getLocalBucket();
      return bucket.events
        .filter((e) => includeUnpublished || e.isPublished)
        .map((e) => {
          const registeredCount = bucket.registrations.filter((r) => r.testId === e.id && r.status === 'paid').length;
          return { ...e, registeredCount, computedStatus: computeLiveTestStatus(e) };
        })
        .sort((a, b) => new Date(a.windowStartIso).getTime() - new Date(b.windowStartIso).getTime());
    }
    try {
      await ensureLiveTestsSchema();
      const res = await getPool().query(
        `SELECT e.*, COALESCE(rc.cnt, 0)::int AS reg_count
         FROM live_test_events e
         LEFT JOIN (
           SELECT test_id, COUNT(*)::int AS cnt FROM live_test_registrations WHERE status = 'paid' GROUP BY test_id
         ) rc ON rc.test_id = e.id
         ${includeUnpublished ? '' : 'WHERE e.is_published = TRUE'}
         ORDER BY e.window_start_iso ASC`
      );
      return res.rows.map((r) => {
        const ev = mapPgEvent(r, Number(r.reg_count || 0));
        return { ...ev, computedStatus: computeLiveTestStatus(ev) };
      });
    } catch (err) {
      if (isPgConnError(err)) setPostgresReachable(false);
      const bucket = getLocalBucket();
      return bucket.events
        .filter((e) => includeUnpublished || e.isPublished)
        .map((e) => ({
          ...e,
          registeredCount: bucket.registrations.filter((r) => r.testId === e.id && r.status === 'paid').length,
          computedStatus: computeLiveTestStatus(e),
        }));
    }
  },

  async getTestById(id: string): Promise<(LiveTestEvent & { computedStatus: LiveTestDisplayStatus }) | null> {
    const all = await this.listTests(true);
    return all.find((t) => t.id === id) || null;
  },

  async getTestQuestions(testId: string, stripAnswers = true): Promise<LiveTestQuestionItem[]> {
    let rows: LiveTestQuestionItem[] = [];
    if (!isPostgresEnabled()) {
      rows = getLocalBucket().questionsByTest[testId] || [];
    } else {
      try {
        await ensureLiveTestsSchema();
        const res = await getPool().query(
          `SELECT * FROM live_test_questions WHERE test_id = $1 ORDER BY question_number ASC`,
          [testId]
        );
        rows = res.rows.map((r) => ({
          id: r.id,
          questionNumber: Number(r.question_number),
          subject: r.subject,
          topic: r.topic,
          questionText: r.question_text,
          options: Array.isArray(r.options) ? r.options : [],
          correctOption: r.correct_option || 'A',
          explanation: r.explanation || '',
          marks: Number(r.marks),
          negativeMarks: Number(r.negative_marks),
          wordLimit: Number(r.word_limit || 250),
          modelAnswer: r.model_answer || '',
        }));
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
        rows = getLocalBucket().questionsByTest[testId] || [];
      }
    }

    if (rows.length === 0) {
      const ev = await this.getTestById(testId);
      if (ev) rows = buildFallbackQuestionsForTest(ev);
    }

    if (!stripAnswers) return rows;
    return rows.map(({ correctOption: _c, explanation: _e, modelAnswer: _m, ...safe }) => safe);
  },

  async getStudentDashboard(aspirantId: string, examId?: string): Promise<LiveTestsDashboardBundle> {
    const [allTests, programConfig] = await Promise.all([
      this.listTests(false),
      this.getProgramConfig(),
    ]);
    const targetExam = examId ? String(examId).toUpperCase() : null;
    const tests = targetExam
      ? allTests.filter((t) => String(t.examId || 'UPSC_CSE').toUpperCase() === targetExam)
      : allTests;

    if (!isPostgresEnabled()) {
      const bucket = getLocalBucket();
      const myRegistrations = bucket.registrations.filter((r) => r.aspirantId === aspirantId);
      const myAttempts = bucket.attempts.filter((a) => a.aspirantId === aspirantId);
      const myResults = bucket.results
        .filter((res) => res.aspirantId === aspirantId)
        .filter((res) => {
          const ev = tests.find((t) => t.id === res.testId);
          return ev?.resultsPublished;
        });
      return { tests, programConfig, myRegistrations, myAttempts, myResults };
    }

    try {
      await ensureLiveTestsSchema();
      const [regRes, attRes, resRes] = await Promise.all([
        getPool().query('SELECT * FROM live_test_registrations WHERE aspirant_id = $1 ORDER BY registered_at DESC', [aspirantId]),
        getPool().query('SELECT * FROM live_test_attempts WHERE aspirant_id = $1 ORDER BY started_at DESC', [aspirantId]),
        getPool().query(
          `SELECT r.*, e.results_published
           FROM live_test_results r
           JOIN live_test_events e ON e.id = r.test_id
           WHERE r.aspirant_id = $1 AND e.results_published = TRUE
           ORDER BY r.evaluated_at DESC`,
          [aspirantId]
        ),
      ]);

      const myRegistrations: LiveTestRegistration[] = regRes.rows.map((r) => ({
        id: r.id,
        testId: r.test_id,
        aspirantId: r.aspirant_id,
        candidateName: r.candidate_name,
        candidateEmail: r.candidate_email || '',
        state: r.state || '',
        district: r.district || '',
        pinCode: r.pin_code || '',
        paymentId: r.payment_id,
        orderId: r.order_id,
        providerPaymentId: r.provider_payment_id || '',
        amountPaidInr: Number(r.amount_paid_inr),
        status: r.status,
        receiptNumber: r.receipt_number,
        registeredAt: new Date(r.registered_at).toISOString(),
      }));

      const myAttempts: LiveTestAttempt[] = attRes.rows.map((a) => ({
        id: a.id,
        testId: a.test_id,
        registrationId: a.registration_id,
        aspirantId: a.aspirant_id,
        candidateName: a.candidate_name,
        startedAt: new Date(a.started_at).toISOString(),
        expiresAt: new Date(a.expires_at).toISOString(),
        submittedAt: a.submitted_at ? new Date(a.submitted_at).toISOString() : undefined,
        status: a.status,
        timeTakenSeconds: Number(a.time_taken_seconds || 0),
        prelimsResponses: a.prelims_responses || {},
        mainsAnswers: a.mains_answers || {},
      }));

      const myResults: LiveTestResult[] = [];
      for (const r of resRes.rows) {
        const board = await this.getLeaderboard(r.test_id, aspirantId, true);
        const meRank = board.find((b) => b.aspirantId === aspirantId);
        myResults.push({
          id: r.id,
          attemptId: r.attempt_id,
          testId: r.test_id,
          aspirantId: r.aspirant_id,
          candidateName: r.candidate_name,
          score: Number(r.score),
          maxMarks: Number(r.max_marks),
          correctCount: Number(r.correct_count),
          incorrectCount: Number(r.incorrect_count),
          unattemptedCount: Number(r.unattempted_count),
          accuracyPercent: Number(r.accuracy_percent),
          percentage: Number(r.percentage),
          timeTakenSeconds: Number(r.time_taken_seconds),
          subjectAnalysis: Array.isArray(r.subject_analysis) ? r.subject_analysis : [],
          nationalRank: meRank?.rank,
          totalParticipants: board.length,
          percentile: board.length > 0 && meRank ? Math.round(((board.length - meRank.rank) / Math.max(1, board.length)) * 100) : 100,
          scholarshipAwarded: r.scholarship_awarded || undefined,
          published: Boolean(r.results_published),
          evaluatedAt: new Date(r.evaluated_at).toISOString(),
        });
      }

      return { tests, programConfig, myRegistrations, myAttempts, myResults };
    } catch (err) {
      if (isPgConnError(err)) setPostgresReachable(false);
      const bucket = getLocalBucket();
      return {
        tests,
        programConfig,
        myRegistrations: bucket.registrations.filter((r) => r.aspirantId === aspirantId),
        myAttempts: bucket.attempts.filter((a) => a.aspirantId === aspirantId),
        myResults: bucket.results.filter((r) => r.aspirantId === aspirantId && r.published),
      };
    }
  },

  async findRegistration(testId: string, aspirantId: string): Promise<LiveTestRegistration | null> {
    if (!isPostgresEnabled()) {
      return getLocalBucket().registrations.find((r) => r.testId === testId && r.aspirantId === aspirantId) || null;
    }
    try {
      await ensureLiveTestsSchema();
      const res = await getPool().query(
        'SELECT * FROM live_test_registrations WHERE test_id = $1 AND aspirant_id = $2 LIMIT 1',
        [testId, aspirantId]
      );
      const r = res.rows[0];
      if (!r) return null;
      return {
        id: r.id,
        testId: r.test_id,
        aspirantId: r.aspirant_id,
        candidateName: r.candidate_name,
        candidateEmail: r.candidate_email || '',
        state: r.state || '',
        district: r.district || '',
        pinCode: r.pin_code || '',
        paymentId: r.payment_id,
        orderId: r.order_id,
        providerPaymentId: r.provider_payment_id || '',
        amountPaidInr: Number(r.amount_paid_inr),
        status: r.status,
        receiptNumber: r.receipt_number,
        registeredAt: new Date(r.registered_at).toISOString(),
      };
    } catch (err) {
      if (isPgConnError(err)) setPostgresReachable(false);
      return getLocalBucket().registrations.find((r) => r.testId === testId && r.aspirantId === aspirantId) || null;
    }
  },

  async recordPaymentOrder(order: {
    id: string;
    testId: string;
    aspirantId: string;
    amountInr: number;
    providerOrderId: string;
    payload: Record<string, any>;
  }): Promise<void> {
    db.update((draft: any) => {
      if (!draft.allIndiaLiveTests) getLocalBucket();
      draft.allIndiaLiveTests.payments.unshift({
        ...order,
        status: 'created',
        createdAt: new Date().toISOString(),
      });
    });
    if (isPostgresEnabled()) {
      try {
        await ensureLiveTestsSchema();
        await getPool().query(
          `INSERT INTO live_test_payments (id, test_id, aspirant_id, amount_inr, provider, provider_order_id, status, payload)
           VALUES ($1,$2,$3,$4,'razorpay',$5,'created',$6::jsonb)`,
          [order.id, order.testId, order.aspirantId, order.amountInr, order.providerOrderId, JSON.stringify(order.payload)]
        );
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
      }
    }
  },

  async getPaymentOrder(orderId: string): Promise<any | null> {
    if (!isPostgresEnabled()) {
      return getLocalBucket().payments.find((p) => p.id === orderId) || null;
    }
    try {
      await ensureLiveTestsSchema();
      const res = await getPool().query('SELECT * FROM live_test_payments WHERE id = $1 LIMIT 1', [orderId]);
      return res.rows[0] || null;
    } catch (err) {
      if (isPgConnError(err)) setPostgresReachable(false);
      return getLocalBucket().payments.find((p) => p.id === orderId) || null;
    }
  },

  async markPaymentFailed(orderId: string, reason: string): Promise<void> {
    db.update((draft: any) => {
      if (!draft.allIndiaLiveTests) return;
      const p = draft.allIndiaLiveTests.payments.find((x: any) => x.id === orderId);
      if (p) {
        p.status = 'failed';
        p.failureReason = reason;
      }
    });
    if (isPostgresEnabled()) {
      try {
        await ensureLiveTestsSchema();
        await getPool().query(
          `UPDATE live_test_payments SET status = 'failed', payload = jsonb_set(payload, '{failureReason}', to_jsonb($2::text), true), updated_at = NOW() WHERE id = $1`,
          [orderId, reason]
        );
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
      }
    }
  },

  async confirmPaidRegistration(params: {
    testId: string;
    aspirantId: string;
    candidateName: string;
    candidateEmail: string;
    state: string;
    district: string;
    pinCode: string;
    orderId: string;
    providerPaymentId: string;
    amountPaidInr: number;
  }): Promise<LiveTestRegistration> {
    const existing = await this.findRegistration(params.testId, params.aspirantId);
    if (existing && existing.status === 'paid') return existing;

    const reg: LiveTestRegistration = {
      id: `lreg-${crypto.randomUUID().slice(0, 10)}`,
      testId: params.testId,
      aspirantId: params.aspirantId,
      candidateName: params.candidateName,
      candidateEmail: params.candidateEmail,
      state: params.state,
      district: params.district,
      pinCode: params.pinCode,
      paymentId: params.providerPaymentId,
      orderId: params.orderId,
      providerPaymentId: params.providerPaymentId,
      amountPaidInr: params.amountPaidInr,
      status: 'paid',
      receiptNumber: `NTR-AILT-${Date.now().toString().slice(-6)}`,
      registeredAt: new Date().toISOString(),
    };

    db.update((draft: any) => {
      if (!draft.allIndiaLiveTests) getLocalBucket();
      const pay = draft.allIndiaLiveTests.payments.find((p: any) => p.id === params.orderId);
      if (pay) {
        pay.status = 'paid';
        pay.providerPaymentId = params.providerPaymentId;
      }
      draft.allIndiaLiveTests.registrations = [
        reg,
        ...draft.allIndiaLiveTests.registrations.filter(
          (r: LiveTestRegistration) => !(r.testId === params.testId && r.aspirantId === params.aspirantId)
        ),
      ];
    });

    if (isPostgresEnabled()) {
      try {
        await ensureLiveTestsSchema();
        await getPool().query(
          `UPDATE live_test_payments SET status = 'paid', provider_payment_id = $2, updated_at = NOW() WHERE id = $1`,
          [params.orderId, params.providerPaymentId]
        );
        await getPool().query(
          `INSERT INTO live_test_registrations
           (id, test_id, aspirant_id, candidate_name, candidate_email, state, district, pin_code,
            payment_id, order_id, provider_payment_id, amount_paid_inr, status, receipt_number)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'paid',$13)
           ON CONFLICT (test_id, aspirant_id) DO UPDATE SET
             status = 'paid', payment_id = EXCLUDED.payment_id, provider_payment_id = EXCLUDED.provider_payment_id,
             amount_paid_inr = EXCLUDED.amount_paid_inr`,
          [
            reg.id,
            reg.testId,
            reg.aspirantId,
            reg.candidateName,
            reg.candidateEmail,
            reg.state,
            reg.district,
            reg.pinCode,
            reg.paymentId,
            reg.orderId,
            reg.providerPaymentId || '',
            reg.amountPaidInr,
            reg.receiptNumber,
          ]
        );
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
      }
    }

    return reg;
  },

  async startAttempt(test: LiveTestEvent, reg: LiveTestRegistration): Promise<{ attempt: LiveTestAttempt; questions: LiveTestQuestionItem[] }> {
    const questions = await this.getTestQuestions(test.id, true);
    let existing: LiveTestAttempt | null = null;

    if (!isPostgresEnabled()) {
      existing =
        getLocalBucket().attempts.find((a) => a.testId === test.id && a.aspirantId === reg.aspirantId) || null;
    } else {
      try {
        await ensureLiveTestsSchema();
        const res = await getPool().query(
          'SELECT * FROM live_test_attempts WHERE test_id = $1 AND aspirant_id = $2 LIMIT 1',
          [test.id, reg.aspirantId]
        );
        if (res.rows[0]) {
          const a = res.rows[0];
          existing = {
            id: a.id,
            testId: a.test_id,
            registrationId: a.registration_id,
            aspirantId: a.aspirant_id,
            candidateName: a.candidate_name,
            startedAt: new Date(a.started_at).toISOString(),
            expiresAt: new Date(a.expires_at).toISOString(),
            submittedAt: a.submitted_at ? new Date(a.submitted_at).toISOString() : undefined,
            status: a.status,
            timeTakenSeconds: Number(a.time_taken_seconds || 0),
            prelimsResponses: a.prelims_responses || {},
            mainsAnswers: a.mains_answers || {},
          };
        }
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
        existing =
          getLocalBucket().attempts.find((a) => a.testId === test.id && a.aspirantId === reg.aspirantId) || null;
      }
    }

    if (existing) {
      return { attempt: existing, questions };
    }

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + test.durationMinutes * 60_000);
    const attempt: LiveTestAttempt = {
      id: `latt-${crypto.randomUUID().slice(0, 10)}`,
      testId: test.id,
      registrationId: reg.id,
      aspirantId: reg.aspirantId,
      candidateName: reg.candidateName,
      startedAt: startedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      status: 'in_progress',
      timeTakenSeconds: 0,
      prelimsResponses: {},
      mainsAnswers: {},
    };

    db.update((draft: any) => {
      if (!draft.allIndiaLiveTests) getLocalBucket();
      draft.allIndiaLiveTests.attempts.unshift(attempt);
    });

    if (isPostgresEnabled()) {
      try {
        await ensureLiveTestsSchema();
        await getPool().query(
          `INSERT INTO live_test_attempts
           (id, test_id, registration_id, aspirant_id, candidate_name, started_at, expires_at, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,'in_progress')`,
          [attempt.id, attempt.testId, attempt.registrationId, attempt.aspirantId, attempt.candidateName, attempt.startedAt, attempt.expiresAt]
        );
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
      }
    }

    return { attempt, questions };
  },

  async submitAttempt(params: {
    attemptId: string;
    aspirantId: string;
    autoSubmitted?: boolean;
    timeTakenSeconds?: number;
    prelimsResponses?: Record<number, 'A' | 'B' | 'C' | 'D'>;
    mainsAnswers?: Record<number, any>;
  }): Promise<{ attempt: LiveTestAttempt; result: LiveTestResult; test: LiveTestEvent }> {
    let attempt: LiveTestAttempt | null = null;
    if (!isPostgresEnabled()) {
      attempt =
        getLocalBucket().attempts.find(
          (a) => a.id === params.attemptId && a.aspirantId === params.aspirantId
        ) || null;
    } else {
      try {
        await ensureLiveTestsSchema();
        const res = await getPool().query(
          'SELECT * FROM live_test_attempts WHERE id = $1 AND aspirant_id = $2 LIMIT 1',
          [params.attemptId, params.aspirantId]
        );
        if (res.rows[0]) {
          const a = res.rows[0];
          attempt = {
            id: a.id,
            testId: a.test_id,
            registrationId: a.registration_id,
            aspirantId: a.aspirant_id,
            candidateName: a.candidate_name,
            startedAt: new Date(a.started_at).toISOString(),
            expiresAt: new Date(a.expires_at).toISOString(),
            submittedAt: a.submitted_at ? new Date(a.submitted_at).toISOString() : undefined,
            status: a.status,
            timeTakenSeconds: Number(a.time_taken_seconds || 0),
            prelimsResponses: a.prelims_responses || {},
            mainsAnswers: a.mains_answers || {},
          };
        }
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
        attempt =
          getLocalBucket().attempts.find(
            (a) => a.id === params.attemptId && a.aspirantId === params.aspirantId
          ) || null;
      }
    }

    if (!attempt) {
      throw new Error('Active examination attempt not found.');
    }

    const test = await this.getTestById(attempt.testId);
    if (!test) {
      throw new Error('Associated live test not found.');
    }

    const fullQuestions = await this.getTestQuestions(test.id, false);
    const submittedAtIso = new Date().toISOString();
    const durationCap = test.durationMinutes * 60;
    const computedElapsed = Math.min(
      durationCap,
      Math.max(1, Number(params.timeTakenSeconds || Math.floor((Date.now() - new Date(attempt.startedAt).getTime()) / 1000)))
    );

    const status: LiveTestAttempt['status'] = params.autoSubmitted ? 'auto_submitted' : 'submitted';
    const nextAttempt: LiveTestAttempt = {
      ...attempt,
      status,
      submittedAt: submittedAtIso,
      timeTakenSeconds: computedElapsed,
      prelimsResponses: params.prelimsResponses || attempt.prelimsResponses || {},
      mainsAnswers: params.mainsAnswers || attempt.mainsAnswers || {},
    };

    // Grade server-side cleanly
    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;
    let score = 0;
    const subjectStatsMap = new Map<string, LiveTestSubjectBreakdown>();

    if (test.mode === 'prelims') {
      const respMap = nextAttempt.prelimsResponses || {};
      for (const q of fullQuestions) {
        const chosen = respMap[q.questionNumber];
        const bucket = subjectStatsMap.get(q.subject) || {
          subject: q.subject,
          total: 0,
          correct: 0,
          incorrect: 0,
          unattempted: 0,
          accuracyPercent: 0,
          marksScored: 0,
        };
        bucket.total++;
        if (!chosen) {
          unattemptedCount++;
          bucket.unattempted++;
        } else if (chosen === q.correctOption) {
          correctCount++;
          bucket.correct++;
          const m = Number(q.marks || test.marksPerCorrect);
          score += m;
          bucket.marksScored += m;
        } else {
          incorrectCount++;
          bucket.incorrect++;
          const neg = Number(q.negativeMarks ?? test.negativeMarks);
          score -= neg;
          bucket.marksScored -= neg;
        }
        const attemptedSub = bucket.correct + bucket.incorrect;
        bucket.accuracyPercent = attemptedSub > 0 ? Number(((bucket.correct / attemptedSub) * 100).toFixed(1)) : 0;
        bucket.marksScored = Number(bucket.marksScored.toFixed(2));
        subjectStatsMap.set(q.subject, bucket);
      }
    } else {
      const mAns = nextAttempt.mainsAnswers || {};
      for (const q of fullQuestions) {
        const ans = mAns[q.questionNumber];
        if (ans && (ans.fileDataUrl || ans.fileName)) {
          correctCount++;
        } else {
          unattemptedCount++;
        }
      }
      score = 0; // Descriptive sheets await evaluator scoring or self-check
    }

    const totalAttempted = correctCount + incorrectCount;
    const accuracyPercent = totalAttempted > 0 ? Number(((correctCount / totalAttempted) * 100).toFixed(2)) : 0;
    const finalScore = Number(score.toFixed(2));
    const percentage = test.maxMarks > 0 ? Number(((finalScore / test.maxMarks) * 100).toFixed(2)) : 0;

    const resultRecord: LiveTestResult = {
      id: `lres-${crypto.randomUUID().slice(0, 10)}`,
      attemptId: nextAttempt.id,
      testId: test.id,
      aspirantId: attempt.aspirantId,
      candidateName: attempt.candidateName,
      score: finalScore,
      maxMarks: test.maxMarks,
      correctCount,
      incorrectCount,
      unattemptedCount,
      accuracyPercent,
      percentage,
      timeTakenSeconds: computedElapsed,
      subjectAnalysis: Array.from(subjectStatsMap.values()),
      published: test.resultsPublished,
      evaluatedAt: submittedAtIso,
    };

    db.update((draft: any) => {
      if (!draft.allIndiaLiveTests) getLocalBucket();
      const idx = draft.allIndiaLiveTests.attempts.findIndex((x: LiveTestAttempt) => x.id === nextAttempt.id);
      if (idx !== -1) draft.allIndiaLiveTests.attempts[idx] = nextAttempt;
      draft.allIndiaLiveTests.results = [
        resultRecord,
        ...draft.allIndiaLiveTests.results.filter((r: LiveTestResult) => r.attemptId !== nextAttempt.id),
      ];
    });

    if (isPostgresEnabled()) {
      try {
        await ensureLiveTestsSchema();
        await getPool().query(
          `UPDATE live_test_attempts
           SET status = $2, submitted_at = $3, time_taken_seconds = $4,
               prelims_responses = $5::jsonb, mains_answers = $6::jsonb
           WHERE id = $1`,
          [
            nextAttempt.id,
            nextAttempt.status,
            submittedAtIso,
            computedElapsed,
            JSON.stringify(nextAttempt.prelimsResponses || {}),
            JSON.stringify(nextAttempt.mainsAnswers || {}),
          ]
        );
        await getPool().query(
          `INSERT INTO live_test_results
           (id, attempt_id, test_id, aspirant_id, candidate_name, score, max_marks,
            correct_count, incorrect_count, unattempted_count, accuracy_percent, percentage,
            time_taken_seconds, subject_analysis, evaluated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15)
           ON CONFLICT (attempt_id) DO UPDATE SET
             score = EXCLUDED.score, correct_count = EXCLUDED.correct_count,
             incorrect_count = EXCLUDED.incorrect_count, unattempted_count = EXCLUDED.unattempted_count,
             accuracy_percent = EXCLUDED.accuracy_percent, percentage = EXCLUDED.percentage,
             time_taken_seconds = EXCLUDED.time_taken_seconds, subject_analysis = EXCLUDED.subject_analysis,
             evaluated_at = EXCLUDED.evaluated_at`,
          [
            resultRecord.id,
            resultRecord.attemptId,
            resultRecord.testId,
            resultRecord.aspirantId,
            resultRecord.candidateName,
            resultRecord.score,
            resultRecord.maxMarks,
            resultRecord.correctCount,
            resultRecord.incorrectCount,
            resultRecord.unattemptedCount,
            resultRecord.accuracyPercent,
            resultRecord.percentage,
            resultRecord.timeTakenSeconds,
            JSON.stringify(resultRecord.subjectAnalysis),
            resultRecord.evaluatedAt,
          ]
        );
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
      }
    }

    return { attempt: nextAttempt, result: resultRecord, test };
  },

  async getLeaderboard(
    testId: string,
    currentAspirantId?: string,
    bypassPublishCheck = false
  ): Promise<LiveTestLeaderboardEntry[]> {
    const test = await this.getTestById(testId);
    if (!test) return [];
    if (!test.resultsPublished && !bypassPublishCheck) return [];

    let rows: any[] = [];
    if (!isPostgresEnabled()) {
      rows = getLocalBucket()
        .results.filter((r) => r.testId === testId)
        .sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          if (b.accuracyPercent !== a.accuracyPercent) return b.accuracyPercent - a.accuracyPercent;
          if (a.timeTakenSeconds !== b.timeTakenSeconds) return a.timeTakenSeconds - b.timeTakenSeconds;
          return new Date(a.evaluatedAt).getTime() - new Date(b.evaluatedAt).getTime();
        });
    } else {
      try {
        await ensureLiveTestsSchema();
        const res = await getPool().query(
          `SELECT * FROM live_test_results
           WHERE test_id = $1
           ORDER BY score DESC, accuracy_percent DESC, time_taken_seconds ASC, evaluated_at ASC`,
          [testId]
        );
        rows = res.rows.map((r) => ({
          aspirantId: r.aspirant_id,
          candidateName: r.candidate_name,
          score: Number(r.score),
          maxMarks: Number(r.max_marks),
          accuracyPercent: Number(r.accuracy_percent),
          timeTakenSeconds: Number(r.time_taken_seconds),
          percentage: Number(r.percentage),
          scholarshipAwarded: r.scholarship_awarded || undefined,
          evaluatedAt: new Date(r.evaluated_at).toISOString(),
        }));
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
        rows = getLocalBucket().results.filter((r) => r.testId === testId);
      }
    }

    return rows.map((r, idx) => ({
      rank: idx + 1,
      aspirantId: r.aspirantId,
      candidateName: r.candidateName,
      score: r.score,
      maxMarks: r.maxMarks,
      accuracyPercent: r.accuracyPercent,
      timeTakenSeconds: r.timeTakenSeconds,
      percentage: r.percentage,
      scholarshipAwarded: r.scholarshipAwarded,
      submittedAt: r.evaluatedAt,
      isCurrentUser: Boolean(currentAspirantId && r.aspirantId === currentAspirantId),
    }));
  },

  // ---------------- ADMIN CRUD & OPERATIONS ----------------

  async adminUpsertTest(payload: Partial<LiveTestEvent>): Promise<LiveTestEvent> {
    const existing = payload.id ? await this.getTestById(payload.id) : null;
    const nowIso = new Date().toISOString();
    const id = existing?.id || payload.id || `ailt-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const examDate = payload.examDate || existing?.examDate || nowIso.slice(0, 10);
    const startTime = payload.startTime || existing?.startTime || '09:30';
    const baseStart = new Date(`${examDate}T${startTime}:00+05:30`);
    const validStart = Number.isNaN(baseStart.getTime()) ? new Date() : baseStart;
    const durationMinutes = Number(payload.durationMinutes ?? existing?.durationMinutes ?? 120);

    const record: LiveTestEvent = {
      id,
      examId: (payload.examId as any) || existing?.examId || 'UPSC_CSE',
      title: String(payload.title ?? existing?.title ?? 'Untitled Live Examination'),
      description: String(payload.description ?? existing?.description ?? ''),
      sectionType: payload.sectionType ?? existing?.sectionType ?? 'weekly',
      mode: payload.mode ?? existing?.mode ?? 'prelims',
      category: payload.category ?? existing?.category ?? 'Prelims GS',
      optionalSubjectName: payload.optionalSubjectName ?? existing?.optionalSubjectName,
      examDate,
      startTime,
      windowStartIso: payload.windowStartIso || existing?.windowStartIso || validStart.toISOString(),
      windowEndIso:
        payload.windowEndIso ||
        existing?.windowEndIso ||
        new Date(validStart.getTime() + Math.max(durationMinutes, 240) * 60_000).toISOString(),
      registrationDeadlineIso:
        payload.registrationDeadlineIso ||
        existing?.registrationDeadlineIso ||
        new Date(validStart.getTime() - 3600_000).toISOString(),
      durationMinutes,
      totalQuestions: Number(payload.totalQuestions ?? existing?.totalQuestions ?? 100),
      maxMarks: Number(payload.maxMarks ?? existing?.maxMarks ?? 200),
      marksPerCorrect: Number(payload.marksPerCorrect ?? existing?.marksPerCorrect ?? 2),
      negativeMarks: Number(payload.negativeMarks ?? existing?.negativeMarks ?? 0.66),
      language: String(payload.language ?? existing?.language ?? 'English'),
      feeInr: Number(payload.feeInr ?? existing?.feeInr ?? 49),
      instructionsHtml: String(payload.instructionsHtml ?? existing?.instructionsHtml ?? ''),
      eligibilityCriteria: String(payload.eligibilityCriteria ?? existing?.eligibilityCriteria ?? 'Open to all UPSC CSE aspirants.'),
      scholarshipTiers: payload.scholarshipTiers ?? existing?.scholarshipTiers ?? [],
      seriesLabel: payload.seriesLabel ?? existing?.seriesLabel,
      isPublished: Boolean(payload.isPublished ?? existing?.isPublished ?? false),
      resultsPublished: Boolean(payload.resultsPublished ?? existing?.resultsPublished ?? false),
      createdAt: existing?.createdAt || nowIso,
      updatedAt: nowIso,
    };

    db.update((draft: any) => {
      if (!draft.allIndiaLiveTests) getLocalBucket();
      draft.allIndiaLiveTests.events = [
        record,
        ...draft.allIndiaLiveTests.events.filter((x: LiveTestEvent) => x.id !== record.id),
      ];
    });

    if (isPostgresEnabled()) {
      try {
        await ensureLiveTestsSchema();
        await getPool().query(
          `INSERT INTO live_test_events
           (id, exam_id, title, description, section_type, mode, category, optional_subject_name, exam_date, start_time,
            window_start_iso, window_end_iso, registration_deadline_iso, duration_minutes, total_questions, max_marks,
            marks_per_correct, negative_marks, language, fee_inr, instructions_html, eligibility_criteria,
            scholarship_tiers, series_label, is_published, results_published, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23::jsonb,$24,$25,$26,NOW())
           ON CONFLICT (id) DO UPDATE SET
             exam_id = EXCLUDED.exam_id,
             title = EXCLUDED.title, description = EXCLUDED.description, section_type = EXCLUDED.section_type,
             mode = EXCLUDED.mode, category = EXCLUDED.category, optional_subject_name = EXCLUDED.optional_subject_name,
             exam_date = EXCLUDED.exam_date, start_time = EXCLUDED.start_time, window_start_iso = EXCLUDED.window_start_iso,
             window_end_iso = EXCLUDED.window_end_iso, registration_deadline_iso = EXCLUDED.registration_deadline_iso,
             duration_minutes = EXCLUDED.duration_minutes, total_questions = EXCLUDED.total_questions,
             max_marks = EXCLUDED.max_marks, marks_per_correct = EXCLUDED.marks_per_correct,
             negative_marks = EXCLUDED.negative_marks, language = EXCLUDED.language, fee_inr = EXCLUDED.fee_inr,
             instructions_html = EXCLUDED.instructions_html, eligibility_criteria = EXCLUDED.eligibility_criteria,
             scholarship_tiers = EXCLUDED.scholarship_tiers, series_label = EXCLUDED.series_label,
             is_published = EXCLUDED.is_published, results_published = EXCLUDED.results_published, updated_at = NOW()`,
          [
            record.id,
            record.examId || 'UPSC_CSE',
            record.title,
            record.description,
            record.sectionType,
            record.mode,
            record.category,
            record.optionalSubjectName || '',
            record.examDate,
            record.startTime,
            record.windowStartIso,
            record.windowEndIso,
            record.registrationDeadlineIso,
            record.durationMinutes,
            record.totalQuestions,
            record.maxMarks,
            record.marksPerCorrect,
            record.negativeMarks,
            record.language,
            record.feeInr,
            record.instructionsHtml,
            record.eligibilityCriteria,
            JSON.stringify(record.scholarshipTiers || []),
            record.seriesLabel || '',
            record.isPublished,
            record.resultsPublished,
          ]
        );
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
      }
    }

    return record;
  },

  async adminDeleteTest(id: string): Promise<void> {
    db.update((draft: any) => {
      if (!draft.allIndiaLiveTests) return;
      draft.allIndiaLiveTests.events = draft.allIndiaLiveTests.events.filter((x: LiveTestEvent) => x.id !== id);
    });
    if (isPostgresEnabled()) {
      try {
        await ensureLiveTestsSchema();
        await getPool().query('DELETE FROM live_test_events WHERE id = $1', [id]);
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
      }
    }
  },

  async adminReplaceQuestions(testId: string, questions: LiveTestQuestionItem[]): Promise<LiveTestQuestionItem[]> {
    const normalized = questions.map((q, idx) => ({
      id: q.id || `lq-${testId}-${idx + 1}-${crypto.randomUUID().slice(0, 4)}`,
      questionNumber: Number(q.questionNumber || idx + 1),
      subject: String(q.subject || 'General Studies'),
      topic: String(q.topic || 'General'),
      questionText: String(q.questionText || '').trim(),
      options: q.options || [],
      correctOption: q.correctOption || 'A',
      explanation: q.explanation || '',
      marks: Number(q.marks ?? 2),
      negativeMarks: Number(q.negativeMarks ?? 0.66),
      wordLimit: Number(q.wordLimit ?? 250),
      modelAnswer: q.modelAnswer || '',
    }));

    db.update((draft: any) => {
      if (!draft.allIndiaLiveTests) getLocalBucket();
      draft.allIndiaLiveTests.questionsByTest[testId] = normalized;
    });

    if (isPostgresEnabled()) {
      try {
        await ensureLiveTestsSchema();
        await getPool().query('DELETE FROM live_test_questions WHERE test_id = $1', [testId]);
        for (const q of normalized) {
          await getPool().query(
            `INSERT INTO live_test_questions
             (id, test_id, question_number, subject, topic, question_text, options, correct_option, explanation, marks, negative_marks, word_limit, model_answer)
             VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12,$13)`,
            [
              q.id,
              testId,
              q.questionNumber,
              q.subject,
              q.topic,
              q.questionText,
              JSON.stringify(q.options || []),
              q.correctOption || 'A',
              q.explanation || '',
              q.marks,
              q.negativeMarks,
              q.wordLimit || 250,
              q.modelAnswer || '',
            ]
          );
        }
      } catch (err) {
        if (isPgConnError(err)) setPostgresReachable(false);
      }
    }

    return normalized;
  },

  async adminListRegistrationsAndPayments(testId?: string): Promise<{ registrations: LiveTestRegistration[]; payments: any[] }> {
    if (!isPostgresEnabled()) {
      const b = getLocalBucket();
      return {
        registrations: testId ? b.registrations.filter((r) => r.testId === testId) : b.registrations,
        payments: testId ? b.payments.filter((p) => p.testId === testId) : b.payments,
      };
    }
    try {
      await ensureLiveTestsSchema();
      const [regRes, payRes] = await Promise.all([
        testId
          ? getPool().query('SELECT * FROM live_test_registrations WHERE test_id = $1 ORDER BY registered_at DESC LIMIT 200', [testId])
          : getPool().query('SELECT * FROM live_test_registrations ORDER BY registered_at DESC LIMIT 200'),
        testId
          ? getPool().query('SELECT * FROM live_test_payments WHERE test_id = $1 ORDER BY created_at DESC LIMIT 200', [testId])
          : getPool().query('SELECT * FROM live_test_payments ORDER BY created_at DESC LIMIT 200'),
      ]);
      return {
        registrations: regRes.rows.map((r) => ({
          id: r.id,
          testId: r.test_id,
          aspirantId: r.aspirant_id,
          candidateName: r.candidate_name,
          candidateEmail: r.candidate_email || '',
          state: r.state || '',
          district: r.district || '',
          pinCode: r.pin_code || '',
          paymentId: r.payment_id,
          orderId: r.order_id,
          providerPaymentId: r.provider_payment_id || '',
          amountPaidInr: Number(r.amount_paid_inr),
          status: r.status,
          receiptNumber: r.receipt_number,
          registeredAt: new Date(r.registered_at).toISOString(),
        })),
        payments: payRes.rows,
      };
    } catch (err) {
      if (isPgConnError(err)) setPostgresReachable(false);
      const b = getLocalBucket();
      return { registrations: b.registrations, payments: b.payments };
    }
  },
};
