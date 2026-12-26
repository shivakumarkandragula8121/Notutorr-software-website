import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import type {
  AchievementBadge,
  ActiveStudySession,
  ChatModerationReport,
  DailyMotivationItem,
  LeaderboardResponse,
  LiveCommunityStats,
  PomodoroMode,
  PomodoroSessionRecord,
  RoomAnalyticsData,
  RoomChatMessage,
  RoomParticipantSummary,
  StudentJourneySummary,
  StudyActivityMode,
  StudyRoom,
  StudyRoomStatus,
  StudySessionRecord,
  StudyVerseAnnouncement,
  StudyVerseEntitlements,
  StudyVerseOverviewPayload,
  StudyVersePlanTier,
  StudyVerseSettings,
} from '../../types/studyverse';

const BUNDLED_DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds')
    ? path.join(os.tmpdir(), 'notutorr-data')
    : BUNDLED_DATA_DIR);
const LOCAL_FILE = path.join(DATA_DIR, 'studyverse_local.json');

export function genSvId(prefix: string): string {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
}

export function getIstNow(): { dateIst: string; minutesOfDay: number; timeLabel: string; hour: number } {
  const now = new Date();
  const istStr = now.toLocaleString('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  // en-CA yields "YYYY-MM-DD, HH:mm" (or "24:xx" at midnight edge in some ICU builds)
  const [datePart, timePart = '00:00'] = istStr.split(',').map((s) => s.trim());
  const [rawH, rawM] = timePart.split(':').map((n) => Number.parseInt(n, 10) || 0);
  const h = rawH === 24 ? 0 : rawH;
  const timeLabel = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return {
    dateIst: datePart,
    minutesOfDay: h * 60 + rawM,
    timeLabel: `${timeLabel.toUpperCase()} IST`,
    hour: h,
  };
}

function parseHm(hm: string): number {
  const [hStr, mStr] = String(hm || '00:00').split(':');
  const h = Math.max(0, Math.min(23, Number.parseInt(hStr, 10) || 0));
  const m = Math.max(0, Math.min(59, Number.parseInt(mStr, 10) || 0));
  return h * 60 + m;
}

export function formatHm12(hm: string): string {
  const total = parseHm(hm);
  const h24 = Math.floor(total / 60);
  const mins = total % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

export function computeRoomIstStatus(startTimeIst: string, endTimeIst: string, nowMinutes?: number): StudyRoomStatus {
  const s = parseHm(startTimeIst);
  const e = parseHm(endTimeIst);
  const cur = typeof nowMinutes === 'number' ? nowMinutes : getIstNow().minutesOfDay;
  if (s <= e) {
    if (cur >= s && cur < e) return 'Live';
    if (cur < s) return 'Upcoming';
    return 'Completed';
  }
  // Midnight crossing (e.g. Night Owls Room 22:00 -> 02:00 IST)
  if (cur >= s || cur < e) return 'Live';
  // Between end time (02:00) and early dawn (04:00) consider it Completed for the night cycle
  if (cur >= e && cur < 240) return 'Completed';
  return 'Upcoming';
}

export const DEFAULT_STUDYVERSE_ROOMS: Omit<StudyRoom, 'status' | 'liveParticipantCount'>[] = [
  {
    id: 'sv-room-captain-studyforce',
    slug: 'captain-studyforce',
    roomOrder: 1,
    name: 'Captain StudyForce Room',
    tagline: 'Dawn Discipline & Revision Cohort',
    description: 'Early warriors for a strong start.',
    startTimeIst: '04:00',
    endTimeIst: '06:00',
    scheduleLabel: '04:00 AM – 06:00 AM IST',
    artworkUrl: '/assets/studyverse/room-captain-studyforce.svg',
    accentGradient: 'from-sky-50 to-cyan-50',
    themeColor: '#0284C7',
    iconName: 'Shield',
    crossesMidnight: false,
    isDefault: true,
    isEnabled: true,
    maxCapacity: 500,
    totalCompletedHours: 0,
  },
  {
    id: 'sv-room-arjuna-focus',
    slug: 'arjuna-focus',
    roomOrder: 2,
    name: 'Arjuna Focus Room',
    tagline: 'Unbroken Precision Reading Block',
    description: 'Deep study and concept building.',
    startTimeIst: '06:00',
    endTimeIst: '08:00',
    scheduleLabel: '06:00 AM – 08:00 AM IST',
    artworkUrl: '/assets/studyverse/room-arjuna-focus.svg',
    accentGradient: 'from-teal-50 to-emerald-50',
    themeColor: '#0D9488',
    iconName: 'Target',
    crossesMidnight: false,
    isDefault: true,
    isEnabled: true,
    maxCapacity: 500,
    totalCompletedHours: 0,
  },
  {
    id: 'sv-room-ironfocus-lab',
    slug: 'ironfocus-lab',
    roomOrder: 3,
    name: 'IronFocus Lab',
    tagline: 'Structured NCERT & Core Notes Lab',
    description: 'Focused reading and note-making.',
    startTimeIst: '08:00',
    endTimeIst: '10:00',
    scheduleLabel: '08:00 AM – 10:00 AM IST',
    artworkUrl: '/assets/studyverse/room-ironfocus-lab.svg',
    accentGradient: 'from-blue-50 to-sky-50',
    themeColor: '#2563EB',
    iconName: 'Cpu',
    crossesMidnight: false,
    isDefault: true,
    isEnabled: true,
    maxCapacity: 500,
    totalCompletedHours: 0,
  },
  {
    id: 'sv-room-thunderprep',
    slug: 'thunderprep-room',
    roomOrder: 4,
    name: 'ThunderPrep Room',
    tagline: 'GS Deep Dive & Answer Structuring',
    description: 'Core study and answer writing.',
    startTimeIst: '10:00',
    endTimeIst: '13:00',
    scheduleLabel: '10:00 AM – 01:00 PM IST',
    artworkUrl: '/assets/studyverse/room-thunderprep.svg',
    accentGradient: 'from-amber-50 to-sky-50',
    themeColor: '#0369A1',
    iconName: 'Zap',
    crossesMidnight: false,
    isDefault: true,
    isEnabled: true,
    maxCapacity: 500,
    totalCompletedHours: 0,
  },
  {
    id: 'sv-room-wakanda-arena',
    slug: 'wakanda-study-arena',
    roomOrder: 5,
    name: 'Wakanda Study Arena',
    tagline: 'Afternoon Practice & Consolidation',
    description: 'Revision and practice sessions.',
    startTimeIst: '15:00',
    endTimeIst: '17:00',
    scheduleLabel: '03:00 PM – 05:00 PM IST',
    artworkUrl: '/assets/studyverse/room-wakanda-arena.svg',
    accentGradient: 'from-indigo-50 to-blue-50',
    themeColor: '#4F46E5',
    iconName: 'Compass',
    crossesMidnight: false,
    isDefault: true,
    isEnabled: true,
    maxCapacity: 500,
    totalCompletedHours: 0,
  },
  {
    id: 'sv-room-falcon-flight',
    slug: 'falcon-flight-room',
    roomOrder: 6,
    name: 'Falcon Flight Room',
    tagline: 'Prelims Drill & Conceptual Clarity',
    description: 'Concepts, MCQs and application.',
    startTimeIst: '17:00',
    endTimeIst: '19:00',
    scheduleLabel: '05:00 PM – 07:00 PM IST',
    artworkUrl: '/assets/studyverse/room-falcon-flight.svg',
    accentGradient: 'from-cyan-50 to-sky-50',
    themeColor: '#0891B2',
    iconName: 'Feather',
    crossesMidnight: false,
    isDefault: true,
    isEnabled: true,
    maxCapacity: 500,
    totalCompletedHours: 0,
  },
  {
    id: 'sv-room-strange-revision',
    slug: 'strange-revision-room',
    roomOrder: 7,
    name: 'Strange Revision Room',
    tagline: 'Spaced Recall & Test Synthesis',
    description: 'Revision, recall and test practice.',
    startTimeIst: '19:00',
    endTimeIst: '22:00',
    scheduleLabel: '07:00 PM – 10:00 PM IST',
    artworkUrl: '/assets/studyverse/room-strange-revision.svg',
    accentGradient: 'from-violet-50 to-indigo-50',
    themeColor: '#7C3AED',
    iconName: 'Sparkles',
    crossesMidnight: false,
    isDefault: true,
    isEnabled: true,
    maxCapacity: 500,
    totalCompletedHours: 0,
  },
  {
    id: 'sv-room-night-owls',
    slug: 'night-owls-room',
    roomOrder: 8,
    name: 'Night Owls Room',
    tagline: 'Silent Midnight Focus Sanctuary',
    description: 'For dedicated night learners.',
    startTimeIst: '22:00',
    endTimeIst: '02:00',
    scheduleLabel: '10:00 PM – 02:00 AM IST',
    artworkUrl: '/assets/studyverse/room-night-owls.svg',
    accentGradient: 'from-slate-900 to-indigo-950',
    themeColor: '#0F172A',
    iconName: 'Moon',
    crossesMidnight: true,
    isDefault: true,
    isEnabled: true,
    maxCapacity: 500,
    totalCompletedHours: 0,
  },
];

export const DEFAULT_STUDYVERSE_MOTIVATIONS: DailyMotivationItem[] = [
  {
    id: 'sv-mot-1',
    title: 'Dawn Consistency',
    quote: 'Civil services are not conquered in one heroic weekend, but in quiet, unbreakable daily blocks.',
    author: 'Notutorr Editorial Desk',
    theme: 'Discipline',
    imageUrl: '/assets/studyverse/motivation-1.svg',
    scheduledDateIst: null,
    isActive: true,
  },
  {
    id: 'sv-mot-2',
    title: 'Depth Over Noise',
    quote: 'Master one standard text five times rather than five summaries once.',
    author: 'UPSC Preparation Principle',
    theme: 'UPSC Preparation',
    imageUrl: '/assets/studyverse/motivation-2.svg',
    scheduledDateIst: null,
    isActive: true,
  },
  {
    id: 'sv-mot-3',
    title: 'Steadfast Compass',
    quote: 'Motivation gets you to the desk; a fixed routine carries you past syllabus fatigue.',
    author: 'Notutorr StudyVerse',
    theme: 'Consistency',
    imageUrl: '/assets/studyverse/motivation-3.svg',
    scheduledDateIst: null,
    isActive: true,
  },
  {
    id: 'sv-mot-4',
    title: 'Purpose in Public Service',
    quote: 'Every Constitutional article you understand today prepares you to serve millions with fairness tomorrow.',
    author: 'Ethics & Governance Note',
    theme: 'Public Service',
    imageUrl: '/assets/studyverse/motivation-4.svg',
    scheduledDateIst: null,
    isActive: true,
  },
  {
    id: 'sv-mot-5',
    title: 'Calm Leadership Under Pressure',
    quote: 'Clarity in the examination hall begins with calm, distraction-free reading hours.',
    author: 'Notutorr Mentor Guild',
    theme: 'Leadership',
    imageUrl: '/assets/studyverse/motivation-5.svg',
    scheduledDateIst: null,
    isActive: true,
  },
  {
    id: 'sv-mot-6',
    title: 'Resilience Through Revisions',
    quote: 'A missed target yesterday never invalidates the hour you complete right now.',
    author: 'Spaced Recall Manifesto',
    theme: 'Resilience',
    imageUrl: '/assets/studyverse/motivation-6.svg',
    scheduledDateIst: null,
    isActive: true,
  },
  {
    id: 'sv-mot-7',
    title: 'Guardian of Every Hour',
    quote: 'Twenty-five honest minutes with active recall beats three hours of passive page-turning.',
    author: 'Pomodoro Research Principle',
    theme: 'Time Management',
    imageUrl: '/assets/studyverse/motivation-7.svg',
    scheduledDateIst: null,
    isActive: true,
  },
];

export const DEFAULT_STUDYVERSE_BADGES: Omit<AchievementBadge, 'currentProgress' | 'unlocked' | 'unlockedAt'>[] = [
  {
    id: 'badge-first-session',
    slug: 'first-study-session',
    title: 'First Study Session',
    description: 'Complete your very first verified study block inside StudyVerse.',
    category: 'milestone',
    iconName: 'Award',
    targetValue: 1,
    unit: 'sessions',
    accentColor: '#0284C7',
  },
  {
    id: 'badge-7-day-consistency',
    slug: '7-day-consistency',
    title: '7-Day Consistency',
    description: 'Maintain an unbroken study streak across 7 consecutive IST days.',
    category: 'consistency',
    iconName: 'Flame',
    targetValue: 7,
    unit: 'days',
    accentColor: '#0D9488',
  },
  {
    id: 'badge-30-day-discipline',
    slug: '30-day-discipline',
    title: '30-Day Discipline',
    description: 'Complete verified sessions across 30 consecutive IST days.',
    category: 'consistency',
    iconName: 'ShieldCheck',
    targetValue: 30,
    unit: 'days',
    accentColor: '#2563EB',
  },
  {
    id: 'badge-100-hours',
    slug: '100-study-hours',
    title: '100 Study Hours',
    description: 'Accumulate 100 validated study hours across StudyVerse rooms.',
    category: 'hours',
    iconName: 'Clock',
    targetValue: 100,
    unit: 'hours',
    accentColor: '#4F46E5',
  },
  {
    id: 'badge-365-hours',
    slug: '365-study-hours',
    title: '365 Study Hours',
    description: 'Reach 365 cumulative hours — one hour for every day of discipline.',
    category: 'hours',
    iconName: 'Trophy',
    targetValue: 365,
    unit: 'hours',
    accentColor: '#D97706',
  },
  {
    id: 'badge-focus-champion',
    slug: 'focus-champion',
    title: 'Focus Champion',
    description: 'Finish 25 complete Pomodoro focus cycles cleanly.',
    category: 'focus',
    iconName: 'Timer',
    targetValue: 25,
    unit: 'cycles',
    accentColor: '#0891B2',
  },
  {
    id: 'badge-reading-champion',
    slug: 'reading-champion',
    title: 'Reading Champion',
    description: 'Complete 20 dedicated Reading-mode sessions across books or notes.',
    category: 'milestone',
    iconName: 'BookOpen',
    targetValue: 20,
    unit: 'sessions',
    accentColor: '#059669',
  },
];

export const DEFAULT_STUDYVERSE_SETTINGS: StudyVerseSettings = {
  id: 'default',
  moduleEnabled: true,
  maintenanceMessage: 'StudyVerse is currently undergoing scheduled maintenance.',
  inactivityTimeoutMinutes: 10,
  maxSessionHoursPerEntry: 6,
  leaderboardEnabled: true,
  publicChatEnabled: true,
  chatRateLimitSeconds: 2,
  planPermissions: {
    Free: {
      canViewDashboard: true,
      canJoinRooms: true,
      canUseGroupChat: true,
      canUsePomodoro: true,
      canViewAnalytics: true,
      canViewLeaderboard: true,
      maxDailyRoomSessions: 3,
    },
    Basic: {
      canViewDashboard: true,
      canJoinRooms: true,
      canUseGroupChat: true,
      canUsePomodoro: true,
      canViewAnalytics: true,
      canViewLeaderboard: true,
      maxDailyRoomSessions: 6,
    },
    Pro: {
      canViewDashboard: true,
      canJoinRooms: true,
      canUseGroupChat: true,
      canUsePomodoro: true,
      canViewAnalytics: true,
      canViewLeaderboard: true,
      maxDailyRoomSessions: 99,
    },
    Premium: {
      canViewDashboard: true,
      canJoinRooms: true,
      canUseGroupChat: true,
      canUsePomodoro: true,
      canViewAnalytics: true,
      canViewLeaderboard: true,
      maxDailyRoomSessions: 99,
    },
  },
};

interface LocalStoreShape {
  settings: StudyVerseSettings;
  rooms: Omit<StudyRoom, 'status' | 'liveParticipantCount'>[];
  memberships: Array<{ id: string; roomId: string; studentId: string; joinedAt: string }>;
  activeSessions: Array<ActiveStudySession & { displayName: string; avatarUrl?: string; stateName?: string }>;
  sessionHistory: StudySessionRecord[];
  chatMessages: RoomChatMessage[];
  reports: ChatModerationReport[];
  chatMutes: Array<{ studentId: string; targetStudentId?: string; blockType: 'mute' | 'block'; roomId?: string }>;
  pomodoroSessions: PomodoroSessionRecord[];
  motivations: DailyMotivationItem[];
  favoriteMotivationIds: Array<{ studentId: string; motivationId: string }>;
  badges: Omit<AchievementBadge, 'currentProgress' | 'unlocked' | 'unlockedAt'>[];
  privacy: Record<string, { showOnLeaderboard: boolean; displayAlias: string; stateName: string }>;
  announcements: StudyVerseAnnouncement[];
}

function defaultLocalStore(): LocalStoreShape {
  return {
    settings: JSON.parse(JSON.stringify(DEFAULT_STUDYVERSE_SETTINGS)),
    rooms: JSON.parse(JSON.stringify(DEFAULT_STUDYVERSE_ROOMS)),
    memberships: [],
    activeSessions: [],
    sessionHistory: [],
    chatMessages: [],
    reports: [],
    chatMutes: [],
    pomodoroSessions: [],
    motivations: JSON.parse(JSON.stringify(DEFAULT_STUDYVERSE_MOTIVATIONS)),
    favoriteMotivationIds: [],
    badges: JSON.parse(JSON.stringify(DEFAULT_STUDYVERSE_BADGES)),
    privacy: {},
    announcements: [
      {
        id: 'sv-ann-welcome',
        title: 'India’s Virtual Reading Community',
        message: 'Choose any live or upcoming IST study room below to read, revise, and stay consistent together.',
        badgeText: 'STUDYVERSE LIVE',
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

let cachedLocal: LocalStoreShape | null = null;

function loadLocal(): LocalStoreShape {
  if (cachedLocal) return cachedLocal;
  try {
    if (fs.existsSync(LOCAL_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8'));
      const def = defaultLocalStore();
      cachedLocal = {
        ...def,
        ...parsed,
        settings: {
          ...def.settings,
          ...(parsed.settings || {}),
          planPermissions: { ...def.settings.planPermissions, ...(parsed.settings?.planPermissions || {}) },
        },
        rooms: Array.isArray(parsed.rooms) && parsed.rooms.length > 0 ? parsed.rooms : def.rooms,
        motivations: Array.isArray(parsed.motivations) && parsed.motivations.length > 0 ? parsed.motivations : def.motivations,
        badges: Array.isArray(parsed.badges) && parsed.badges.length > 0 ? parsed.badges : def.badges,
      };
      return cachedLocal!;
    }
  } catch {
    // ignore corrupt fallback
  }
  cachedLocal = defaultLocalStore();
  saveLocal();
  return cachedLocal;
}

function saveLocal(): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(LOCAL_FILE, JSON.stringify(cachedLocal || defaultLocalStore(), null, 2), 'utf8');
  } catch {
    // non-fatal
  }
}

let pgSchemaReady = false;
let pgSchemaPromise: Promise<void> | null = null;

export async function ensureStudyVerseSchema(): Promise<void> {
  if (!isPostgresEnabled() || pgSchemaReady) return;
  if (pgSchemaPromise) return pgSchemaPromise;
  pgSchemaPromise = (async () => {
    const p = getPool();
    await p.query(`
      CREATE TABLE IF NOT EXISTS public.studyverse_settings (
        id TEXT PRIMARY KEY DEFAULT 'default',
        module_enabled BOOLEAN NOT NULL DEFAULT true,
        maintenance_message TEXT NOT NULL DEFAULT 'StudyVerse is currently undergoing scheduled maintenance.',
        inactivity_timeout_minutes INT NOT NULL DEFAULT 10,
        max_session_hours_per_entry INT NOT NULL DEFAULT 6,
        leaderboard_enabled BOOLEAN NOT NULL DEFAULT true,
        public_chat_enabled BOOLEAN NOT NULL DEFAULT true,
        chat_rate_limit_seconds INT NOT NULL DEFAULT 2,
        plan_permissions_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_rooms (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        room_order INT NOT NULL DEFAULT 1,
        name TEXT NOT NULL,
        tagline TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        start_time_ist TEXT NOT NULL,
        end_time_ist TEXT NOT NULL,
        schedule_label TEXT NOT NULL,
        artwork_url TEXT NOT NULL DEFAULT '',
        accent_gradient TEXT NOT NULL DEFAULT 'from-sky-50 to-cyan-50',
        theme_color TEXT NOT NULL DEFAULT '#0284C7',
        icon_name TEXT NOT NULL DEFAULT 'BookOpen',
        crosses_midnight BOOLEAN NOT NULL DEFAULT false,
        is_default BOOLEAN NOT NULL DEFAULT true,
        is_enabled BOOLEAN NOT NULL DEFAULT true,
        max_capacity INT NOT NULL DEFAULT 500,
        total_completed_hours NUMERIC(10,2) NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_memberships (
        id TEXT PRIMARY KEY,
        room_id TEXT NOT NULL REFERENCES public.studyverse_rooms(id) ON DELETE CASCADE,
        student_id TEXT NOT NULL,
        joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        UNIQUE (room_id, student_id)
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_active_sessions (
        id TEXT PRIMARY KEY,
        room_id TEXT NOT NULL REFERENCES public.studyverse_rooms(id) ON DELETE CASCADE,
        student_id TEXT NOT NULL UNIQUE,
        display_name TEXT NOT NULL DEFAULT 'Aspirant',
        avatar_url TEXT NOT NULL DEFAULT '',
        state_name TEXT NOT NULL DEFAULT '',
        subject TEXT NOT NULL DEFAULT 'Polity',
        book_name TEXT NOT NULL DEFAULT '',
        activity_mode TEXT NOT NULL DEFAULT 'reading',
        status TEXT NOT NULL DEFAULT 'active',
        started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        last_heartbeat_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        validated_seconds INT NOT NULL DEFAULT 0,
        is_inactive_paused BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_session_history (
        id TEXT PRIMARY KEY,
        room_id TEXT NOT NULL,
        room_name TEXT NOT NULL,
        student_id TEXT NOT NULL,
        subject TEXT NOT NULL,
        book_name TEXT NOT NULL DEFAULT '',
        activity_mode TEXT NOT NULL DEFAULT 'reading',
        started_at TIMESTAMPTZ NOT NULL,
        ended_at TIMESTAMPTZ NOT NULL,
        duration_seconds INT NOT NULL DEFAULT 0,
        pomodoro_cycles INT NOT NULL DEFAULT 0,
        validation_status TEXT NOT NULL DEFAULT 'validated',
        session_date_ist TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_chat_messages (
        id TEXT PRIMARY KEY,
        room_id TEXT NOT NULL REFERENCES public.studyverse_rooms(id) ON DELETE CASCADE,
        sender_id TEXT NOT NULL,
        sender_name TEXT NOT NULL,
        sender_avatar TEXT NOT NULL DEFAULT '',
        sender_role TEXT NOT NULL DEFAULT 'student',
        message_type TEXT NOT NULL DEFAULT 'text',
        content TEXT NOT NULL,
        reply_to_id TEXT,
        reactions_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        is_pinned BOOLEAN NOT NULL DEFAULT false,
        is_deleted BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_chat_moderation (
        id TEXT PRIMARY KEY,
        room_id TEXT NOT NULL,
        message_id TEXT,
        reporter_id TEXT,
        reporter_name TEXT,
        reason TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'open',
        admin_note TEXT DEFAULT '',
        muted_by_student_id TEXT,
        target_student_id TEXT,
        block_type TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_pomodoro_sessions (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        room_id TEXT,
        mode TEXT NOT NULL DEFAULT 'pomodoro',
        planned_minutes INT NOT NULL DEFAULT 25,
        completed_minutes INT NOT NULL DEFAULT 25,
        cycle_number INT NOT NULL DEFAULT 1,
        completed_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_daily_motivations (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        quote TEXT NOT NULL,
        author TEXT NOT NULL DEFAULT '',
        theme TEXT NOT NULL DEFAULT 'Discipline',
        image_url TEXT NOT NULL DEFAULT '',
        scheduled_date_ist TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_motivation_favorites (
        student_id TEXT NOT NULL,
        motivation_id TEXT NOT NULL REFERENCES public.studyverse_daily_motivations(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        PRIMARY KEY (student_id, motivation_id)
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_badges (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'milestone',
        icon_name TEXT NOT NULL DEFAULT 'Award',
        target_value INT NOT NULL DEFAULT 1,
        unit TEXT NOT NULL DEFAULT 'sessions',
        accent_color TEXT NOT NULL DEFAULT '#0284C7',
        is_active BOOLEAN NOT NULL DEFAULT true
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_student_privacy (
        student_id TEXT PRIMARY KEY,
        show_on_leaderboard BOOLEAN NOT NULL DEFAULT true,
        display_alias TEXT NOT NULL DEFAULT '',
        state_name TEXT NOT NULL DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.studyverse_announcements (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        badge_text TEXT NOT NULL DEFAULT 'ANNOUNCEMENT',
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE INDEX IF NOT EXISTS idx_sv_active_room ON public.studyverse_active_sessions(room_id);
      CREATE INDEX IF NOT EXISTS idx_sv_history_student_date ON public.studyverse_session_history(student_id, session_date_ist);
      CREATE INDEX IF NOT EXISTS idx_sv_history_room ON public.studyverse_session_history(room_id, ended_at DESC);
      CREATE INDEX IF NOT EXISTS idx_sv_chat_room_created ON public.studyverse_chat_messages(room_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_sv_pomodoro_student ON public.studyverse_pomodoro_sessions(student_id, completed_at DESC);
    `);

    // Enable RLS cleanly across all StudyVerse tables
    const rlsTables = [
      'studyverse_settings',
      'studyverse_rooms',
      'studyverse_memberships',
      'studyverse_active_sessions',
      'studyverse_session_history',
      'studyverse_chat_messages',
      'studyverse_chat_moderation',
      'studyverse_pomodoro_sessions',
      'studyverse_daily_motivations',
      'studyverse_motivation_favorites',
      'studyverse_badges',
      'studyverse_student_privacy',
      'studyverse_announcements',
    ];
    for (const tbl of rlsTables) {
      await p.query(`ALTER TABLE public.${tbl} ENABLE ROW LEVEL SECURITY`).catch(() => {});
      await p.query(
        `DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='${tbl}' AND policyname='service_all_${tbl}') THEN
            CREATE POLICY service_all_${tbl} ON public.${tbl} FOR ALL USING (true) WITH CHECK (true);
          END IF;
        END $$;`
      ).catch(() => {});
    }

    // Seed default settings, 8 rooms, 7 motivations, 7 badges idempotently
    await p.query(
      `INSERT INTO public.studyverse_settings (
         id, module_enabled, maintenance_message, inactivity_timeout_minutes,
         max_session_hours_per_entry, leaderboard_enabled, public_chat_enabled,
         chat_rate_limit_seconds, plan_permissions_json
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb)
       ON CONFLICT (id) DO NOTHING`,
      [
        'default',
        true,
        DEFAULT_STUDYVERSE_SETTINGS.maintenanceMessage,
        DEFAULT_STUDYVERSE_SETTINGS.inactivityTimeoutMinutes,
        DEFAULT_STUDYVERSE_SETTINGS.maxSessionHoursPerEntry,
        DEFAULT_STUDYVERSE_SETTINGS.leaderboardEnabled,
        DEFAULT_STUDYVERSE_SETTINGS.publicChatEnabled,
        DEFAULT_STUDYVERSE_SETTINGS.chatRateLimitSeconds,
        JSON.stringify(DEFAULT_STUDYVERSE_SETTINGS.planPermissions),
      ]
    );

    for (const r of DEFAULT_STUDYVERSE_ROOMS) {
      await p.query(
        `INSERT INTO public.studyverse_rooms (
           id, slug, room_order, name, tagline, description, start_time_ist, end_time_ist,
           schedule_label, artwork_url, accent_gradient, theme_color, icon_name,
           crosses_midnight, is_default, is_enabled, max_capacity, total_completed_hours
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
         ON CONFLICT (id) DO NOTHING`,
        [
          r.id,
          r.slug,
          r.roomOrder,
          r.name,
          r.tagline,
          r.description,
          r.startTimeIst,
          r.endTimeIst,
          r.scheduleLabel,
          r.artworkUrl,
          r.accentGradient,
          r.themeColor,
          r.iconName,
          r.crossesMidnight,
          r.isDefault,
          r.isEnabled,
          r.maxCapacity,
          0,
        ]
      );
    }

    for (const m of DEFAULT_STUDYVERSE_MOTIVATIONS) {
      await p.query(
        `INSERT INTO public.studyverse_daily_motivations (id, title, quote, author, theme, image_url, scheduled_date_ist, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
        [m.id, m.title, m.quote, m.author, m.theme, m.imageUrl, m.scheduledDateIst || null, m.isActive]
      );
    }

    for (const b of DEFAULT_STUDYVERSE_BADGES) {
      await p.query(
        `INSERT INTO public.studyverse_badges (id, slug, title, description, category, icon_name, target_value, unit, accent_color, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true) ON CONFLICT (id) DO NOTHING`,
        [b.id, b.slug, b.title, b.description, b.category, b.iconName, b.targetValue, b.unit, b.accentColor]
      );
    }

    await p.query(
      `INSERT INTO public.studyverse_announcements (id, title, message, badge_text, is_active)
       VALUES ($1,$2,$3,$4,true) ON CONFLICT (id) DO NOTHING`,
      [
        'sv-ann-welcome',
        'India’s Virtual Reading Community',
        'Choose any live or upcoming IST study room below to read, revise, and stay consistent together.',
        'STUDYVERSE LIVE',
      ]
    );

    pgSchemaReady = true;
  })().catch((err) => {
    pgSchemaPromise = null;
    console.error('[StudyVerse] Schema init error:', err?.message || err);
  });
  return pgSchemaPromise;
}

// Reap stale active sessions (e.g., closed browser tab without hitting Exit) safely & preserve validated seconds
async function reapStaleSessions(timeoutMinutes: number): Promise<void> {
  const cutoffMs = Math.max(180, (timeoutMinutes + 2) * 60) * 1000;
  const nowMs = Date.now();

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const keep: typeof store.activeSessions = [];
    for (const s of store.activeSessions) {
      const hbMs = new Date(s.lastHeartbeatAt).getTime();
      if (nowMs - hbMs > cutoffMs) {
        if (s.validatedSeconds >= 60) {
          const room = store.rooms.find((r) => r.id === s.roomId);
          store.sessionHistory.unshift({
            id: genSvId('sv-hist'),
            roomId: s.roomId,
            roomName: room?.name || s.roomName,
            studentId: s.studentId,
            subject: s.subject,
            bookName: s.bookName,
            activityMode: s.activityMode,
            startedAt: s.startedAt,
            endedAt: s.lastHeartbeatAt,
            durationSeconds: s.validatedSeconds,
            pomodoroCycles: Math.floor(s.validatedSeconds / 1500),
            validationStatus: 'partial',
            sessionDateIst: getIstNow().dateIst,
          });
        }
      } else {
        keep.push(s);
      }
    }
    if (keep.length !== store.activeSessions.length) {
      store.activeSessions = keep;
      saveLocal();
    }
    return;
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  const stale = await p.query(
    `DELETE FROM public.studyverse_active_sessions
     WHERE last_heartbeat_at < now() - ($1::int * interval '1 second')
     RETURNING *`,
    [Math.floor(cutoffMs / 1000)]
  );
  for (const row of stale.rows) {
    const sec = Number(row.validated_seconds || 0);
    if (sec >= 60) {
      const roomRes = await p.query(`SELECT name FROM public.studyverse_rooms WHERE id = $1`, [row.room_id]);
      const rName = roomRes.rows[0]?.name || 'Study Room';
      await p.query(
        `INSERT INTO public.studyverse_session_history
         (id, room_id, room_name, student_id, subject, book_name, activity_mode, started_at, ended_at, duration_seconds, pomodoro_cycles, validation_status, session_date_ist)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'partial',$12)`,
        [
          genSvId('sv-hist'),
          row.room_id,
          rName,
          row.student_id,
          row.subject || 'Polity',
          row.book_name || '',
          row.activity_mode || 'reading',
          row.started_at,
          row.last_heartbeat_at,
          sec,
          Math.floor(sec / 1500),
          getIstNow().dateIst,
        ]
      );
      await p.query(
        `UPDATE public.studyverse_rooms SET total_completed_hours = total_completed_hours + $1 WHERE id = $2`,
        [Number((sec / 3600).toFixed(2)), row.room_id]
      );
    }
  }
}

export async function getSettings(): Promise<StudyVerseSettings> {
  if (!isPostgresEnabled()) return loadLocal().settings;
  await ensureStudyVerseSchema();
  const res = await getPool().query(`SELECT * FROM public.studyverse_settings WHERE id = 'default' LIMIT 1`);
  const row = res.rows[0];
  if (!row) return DEFAULT_STUDYVERSE_SETTINGS;
  return {
    id: row.id,
    moduleEnabled: Boolean(row.module_enabled),
    maintenanceMessage: row.maintenance_message || DEFAULT_STUDYVERSE_SETTINGS.maintenanceMessage,
    inactivityTimeoutMinutes: Number(row.inactivity_timeout_minutes || 10),
    maxSessionHoursPerEntry: Number(row.max_session_hours_per_entry || 6),
    leaderboardEnabled: Boolean(row.leaderboard_enabled),
    publicChatEnabled: Boolean(row.public_chat_enabled),
    chatRateLimitSeconds: Number(row.chat_rate_limit_seconds || 2),
    planPermissions: {
      ...DEFAULT_STUDYVERSE_SETTINGS.planPermissions,
      ...(row.plan_permissions_json || {}),
    },
  };
}

export function resolveEntitlements(settings: StudyVerseSettings, planTier: StudyVersePlanTier): StudyVerseEntitlements {
  const perms = settings.planPermissions[planTier] || settings.planPermissions.Free;
  return {
    planTier,
    ...perms,
  };
}

export async function listRoomsWithStats(includeDisabled = false): Promise<{
  rooms: StudyRoom[];
  communityStats: LiveCommunityStats;
}> {
  const settings = await getSettings();
  await reapStaleSessions(settings.inactivityTimeoutMinutes);
  const istNow = getIstNow();

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const countsByRoom = new Map<string, number>();
    let readingCount = 0;
    let writingCount = 0;
    let revisingCount = 0;
    const statesSet = new Set<string>();

    for (const sess of store.activeSessions) {
      countsByRoom.set(sess.roomId, (countsByRoom.get(sess.roomId) || 0) + 1);
      if (sess.activityMode === 'reading') readingCount++;
      else if (sess.activityMode === 'writing') writingCount++;
      else if (sess.activityMode === 'revising') revisingCount++;
      if (sess.stateName && sess.stateName.trim()) statesSet.add(sess.stateName.trim());
    }

    const mapped: StudyRoom[] = store.rooms
      .filter((r) => includeDisabled || r.isEnabled)
      .sort((a, b) => a.roomOrder - b.roomOrder)
      .map((r) => ({
        ...r,
        status: computeRoomIstStatus(r.startTimeIst, r.endTimeIst, istNow.minutesOfDay),
        liveParticipantCount: countsByRoom.get(r.id) || 0,
      }));

    return {
      rooms: mapped,
      communityStats: {
        totalStudying: store.activeSessions.length,
        readingCount,
        writingCount,
        revisingCount,
        statesCount: statesSet.size,
        activeStates: Array.from(statesSet),
        istTimeLabel: istNow.timeLabel,
        istDate: istNow.dateIst,
      },
    };
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  const [roomsRes, activeRes] = await Promise.all([
    p.query(
      `SELECT * FROM public.studyverse_rooms ${includeDisabled ? '' : 'WHERE is_enabled = true'} ORDER BY room_order ASC, name ASC`
    ),
    p.query(`SELECT room_id, activity_mode, state_name FROM public.studyverse_active_sessions`),
  ]);

  const countsByRoom = new Map<string, number>();
  let readingCount = 0;
  let writingCount = 0;
  let revisingCount = 0;
  const statesSet = new Set<string>();

  for (const row of activeRes.rows) {
    countsByRoom.set(row.room_id, (countsByRoom.get(row.room_id) || 0) + 1);
    if (row.activity_mode === 'reading') readingCount++;
    else if (row.activity_mode === 'writing') writingCount++;
    else if (row.activity_mode === 'revising') revisingCount++;
    if (row.state_name && String(row.state_name).trim()) statesSet.add(String(row.state_name).trim());
  }

  const rooms: StudyRoom[] = roomsRes.rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    roomOrder: Number(r.room_order || 1),
    name: r.name,
    tagline: r.tagline || '',
    description: r.description || '',
    startTimeIst: r.start_time_ist,
    endTimeIst: r.end_time_ist,
    scheduleLabel: r.schedule_label,
    artworkUrl: r.artwork_url || '',
    accentGradient: r.accent_gradient || 'from-sky-50 to-cyan-50',
    themeColor: r.theme_color || '#0284C7',
    iconName: r.icon_name || 'BookOpen',
    crossesMidnight: Boolean(r.crosses_midnight),
    isDefault: Boolean(r.is_default),
    isEnabled: Boolean(r.is_enabled),
    maxCapacity: Number(r.max_capacity || 500),
    totalCompletedHours: Number(r.total_completed_hours || 0),
    status: computeRoomIstStatus(r.start_time_ist, r.end_time_ist, istNow.minutesOfDay),
    liveParticipantCount: countsByRoom.get(r.id) || 0,
  }));

  return {
    rooms,
    communityStats: {
      totalStudying: activeRes.rows.length,
      readingCount,
      writingCount,
      revisingCount,
      statesCount: statesSet.size,
      activeStates: Array.from(statesSet),
      istTimeLabel: istNow.timeLabel,
      istDate: istNow.dateIst,
    },
  };
}

export function pickSuggestedRoomId(rooms: StudyRoom[]): string {
  const live = rooms.find((r) => r.status === 'Live');
  if (live) return live.id;
  const upcoming = rooms.find((r) => r.status === 'Upcoming');
  if (upcoming) return upcoming.id;
  return rooms[0]?.id || 'sv-room-captain-studyforce';
}

export async function getOverviewForStudent(
  studentId: string,
  planTier: StudyVersePlanTier
): Promise<StudyVerseOverviewPayload> {
  const settings = await getSettings();
  const entitlements = resolveEntitlements(settings, planTier);
  const { rooms, communityStats } = await listRoomsWithStats(false);
  const istNow = getIstNow();

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const favSet = new Set(
      store.favoriteMotivationIds.filter((f) => f.studentId === studentId).map((f) => f.motivationId)
    );
    const activeMotivations = store.motivations
      .filter((m) => m.isActive)
      .map((m) => ({ ...m, isFavorite: favSet.has(m.id) }));
    const todayIdx = computeTodayMotivationIndex(activeMotivations, istNow.dateIst);
    const activeSess = store.activeSessions.find((s) => s.studentId === studentId) || null;
    const myPrivacy = store.privacy[studentId] || {
      showOnLeaderboard: true,
      displayAlias: '',
      stateName: '',
    };
    const mutes = store.chatMutes.filter((m) => m.studentId === studentId && m.targetStudentId);
    return {
      settings,
      entitlements,
      communityStats,
      rooms,
      suggestedRoomId: activeSess?.roomId || pickSuggestedRoomId(rooms),
      activeSession: activeSess,
      motivations: activeMotivations,
      todayMotivationIndex: todayIdx,
      announcements: store.announcements.filter((a) => a.isActive),
      pomodoroHistory: store.pomodoroSessions.filter((p) => p.studentId === studentId).slice(0, 20),
      recentSessions: store.sessionHistory.filter((h) => h.studentId === studentId).slice(0, 10),
      privacy: myPrivacy,
      mutedUserIds: mutes.filter((m) => m.blockType === 'mute').map((m) => m.targetStudentId!),
      blockedUserIds: mutes.filter((m) => m.blockType === 'block').map((m) => m.targetStudentId!),
    };
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  const [activeRes, motRes, favRes, annRes, pomRes, histRes, privRes, modRes] = await Promise.all([
    p.query(
      `SELECT a.*, r.name AS room_name
       FROM public.studyverse_active_sessions a
       LEFT JOIN public.studyverse_rooms r ON r.id = a.room_id
       WHERE a.student_id = $1 LIMIT 1`,
      [studentId]
    ),
    p.query(`SELECT * FROM public.studyverse_daily_motivations WHERE is_active = true ORDER BY created_at ASC, id ASC`),
    p.query(`SELECT motivation_id FROM public.studyverse_motivation_favorites WHERE student_id = $1`, [studentId]),
    p.query(`SELECT * FROM public.studyverse_announcements WHERE is_active = true ORDER BY created_at DESC LIMIT 5`),
    p.query(
      `SELECT * FROM public.studyverse_pomodoro_sessions WHERE student_id = $1 ORDER BY completed_at DESC LIMIT 20`,
      [studentId]
    ),
    p.query(
      `SELECT * FROM public.studyverse_session_history WHERE student_id = $1 ORDER BY ended_at DESC LIMIT 10`,
      [studentId]
    ),
    p.query(`SELECT * FROM public.studyverse_student_privacy WHERE student_id = $1 LIMIT 1`, [studentId]),
    p.query(
      `SELECT target_student_id, block_type FROM public.studyverse_chat_moderation
       WHERE muted_by_student_id = $1 AND target_student_id IS NOT NULL`,
      [studentId]
    ),
  ]);

  const favSet = new Set(favRes.rows.map((r) => r.motivation_id));
  const motivations: DailyMotivationItem[] = motRes.rows.map((m) => ({
    id: m.id,
    title: m.title,
    quote: m.quote,
    author: m.author || '',
    theme: m.theme || 'Discipline',
    imageUrl: m.image_url || '/assets/studyverse/motivation-1.svg',
    scheduledDateIst: m.scheduled_date_ist || null,
    isActive: Boolean(m.is_active),
    isFavorite: favSet.has(m.id),
  }));

  const aRow = activeRes.rows[0];
  const activeSession: ActiveStudySession | null = aRow
    ? {
        id: aRow.id,
        roomId: aRow.room_id,
        roomName: aRow.room_name || 'Study Room',
        studentId: aRow.student_id,
        subject: aRow.subject,
        bookName: aRow.book_name || '',
        activityMode: aRow.activity_mode,
        status: aRow.status,
        startedAt: new Date(aRow.started_at).toISOString(),
        lastHeartbeatAt: new Date(aRow.last_heartbeat_at).toISOString(),
        validatedSeconds: Number(aRow.validated_seconds || 0),
        isInactivePaused: Boolean(aRow.is_inactive_paused),
      }
    : null;

  const pRow = privRes.rows[0];
  return {
    settings,
    entitlements,
    communityStats,
    rooms,
    suggestedRoomId: activeSession?.roomId || pickSuggestedRoomId(rooms),
    activeSession,
    motivations,
    todayMotivationIndex: computeTodayMotivationIndex(motivations, istNow.dateIst),
    announcements: annRes.rows.map((a) => ({
      id: a.id,
      title: a.title,
      message: a.message,
      badgeText: a.badge_text || 'STUDYVERSE',
      isActive: Boolean(a.is_active),
      createdAt: new Date(a.created_at).toISOString(),
    })),
    pomodoroHistory: pomRes.rows.map((r) => ({
      id: r.id,
      studentId: r.student_id,
      roomId: r.room_id,
      mode: r.mode,
      plannedMinutes: Number(r.planned_minutes || 25),
      completedMinutes: Number(r.completed_minutes || 25),
      cycleNumber: Number(r.cycle_number || 1),
      completedAt: new Date(r.completed_at).toISOString(),
    })),
    recentSessions: histRes.rows.map(mapSessionHistoryRow),
    privacy: pRow
      ? {
          showOnLeaderboard: Boolean(pRow.show_on_leaderboard),
          displayAlias: pRow.display_alias || '',
          stateName: pRow.state_name || '',
        }
      : { showOnLeaderboard: true, displayAlias: '', stateName: '' },
    mutedUserIds: modRes.rows.filter((r) => r.block_type === 'mute').map((r) => r.target_student_id),
    blockedUserIds: modRes.rows.filter((r) => r.block_type === 'block').map((r) => r.target_student_id),
  };
}

function computeTodayMotivationIndex(items: DailyMotivationItem[], dateIst: string): number {
  if (items.length === 0) return 0;
  const exactIdx = items.findIndex((m) => m.scheduledDateIst === dateIst);
  if (exactIdx >= 0) return exactIdx;
  const dayNum = Math.floor(new Date(`${dateIst}T00:00:00+05:30`).getTime() / 86400000);
  return Math.abs(dayNum) % items.length;
}

function mapSessionHistoryRow(r: any): StudySessionRecord {
  return {
    id: r.id,
    roomId: r.room_id,
    roomName: r.room_name,
    studentId: r.student_id,
    subject: r.subject,
    bookName: r.book_name || '',
    activityMode: r.activity_mode || 'reading',
    startedAt: new Date(r.started_at).toISOString(),
    endedAt: new Date(r.ended_at).toISOString(),
    durationSeconds: Number(r.duration_seconds || 0),
    pomodoroCycles: Number(r.pomodoro_cycles || 0),
    validationStatus: r.validation_status || 'validated',
    sessionDateIst: r.session_date_ist,
  };
}

export async function ensureMembership(roomId: string, studentId: string): Promise<void> {
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    if (!store.memberships.some((m) => m.roomId === roomId && m.studentId === studentId)) {
      store.memberships.push({ id: genSvId('sv-mem'), roomId, studentId, joinedAt: new Date().toISOString() });
      saveLocal();
    }
    return;
  }
  await ensureStudyVerseSchema();
  await getPool().query(
    `INSERT INTO public.studyverse_memberships (id, room_id, student_id)
     VALUES ($1,$2,$3) ON CONFLICT (room_id, student_id) DO NOTHING`,
    [genSvId('sv-mem'), roomId, studentId]
  );
}

export async function isRoomMember(roomId: string, studentId: string): Promise<boolean> {
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    return (
      store.memberships.some((m) => m.roomId === roomId && m.studentId === studentId) ||
      store.activeSessions.some((s) => s.roomId === roomId && s.studentId === studentId)
    );
  }
  await ensureStudyVerseSchema();
  const res = await getPool().query(
    `SELECT 1 FROM public.studyverse_memberships WHERE room_id = $1 AND student_id = $2
     UNION ALL
     SELECT 1 FROM public.studyverse_active_sessions WHERE room_id = $1 AND student_id = $2
     LIMIT 1`,
    [roomId, studentId]
  );
  return res.rows.length > 0;
}

export async function getStudentProfileInfo(studentId: string): Promise<{
  displayName: string;
  avatarUrl: string;
  stateName: string;
}> {
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const priv = store.privacy[studentId];
    return {
      displayName: priv?.displayAlias?.trim() || 'UPSC Aspirant',
      avatarUrl: '',
      stateName: priv?.stateName?.trim() || '',
    };
  }
  await ensureStudyVerseSchema();
  const p = getPool();
  const [aspRes, privRes] = await Promise.all([
    p.query(`SELECT name, state, avatar_url FROM public.aspirants WHERE id = $1 LIMIT 1`, [studentId]).catch(() => ({ rows: [] as any[] })),
    p.query(`SELECT display_alias, state_name FROM public.studyverse_student_privacy WHERE student_id = $1 LIMIT 1`, [studentId]),
  ]);
  const asp = aspRes.rows[0];
  const priv = privRes.rows[0];
  return {
    displayName: priv?.display_alias?.trim() || asp?.name || 'Aspirant',
    avatarUrl: asp?.avatar_url || '',
    stateName: priv?.state_name?.trim() || asp?.state || '',
  };
}

export async function countTodayRoomSessions(studentId: string): Promise<number> {
  const dateIst = getIstNow().dateIst;
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    return store.sessionHistory.filter((h) => h.studentId === studentId && h.sessionDateIst === dateIst).length;
  }
  await ensureStudyVerseSchema();
  const res = await getPool().query(
    `SELECT COUNT(*)::int AS cnt FROM public.studyverse_session_history WHERE student_id = $1 AND session_date_ist = $2`,
    [studentId, dateIst]
  );
  return Number(res.rows[0]?.cnt || 0);
}

export async function enterRoomSession(params: {
  roomId: string;
  studentId: string;
  displayName?: string;
  stateName?: string;
  subject: string;
  bookName: string;
  activityMode: StudyActivityMode;
}): Promise<{ session: ActiveStudySession; joinMessage: RoomChatMessage | null }> {
  const settings = await getSettings();
  const profileInfo = await getStudentProfileInfo(params.studentId);
  const displayName = params.displayName?.trim() || profileInfo.displayName;
  const stateName = params.stateName?.trim() || profileInfo.stateName;
  const nowIso = new Date().toISOString();

  await ensureMembership(params.roomId, params.studentId);

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const targetRoom = store.rooms.find((r) => r.id === params.roomId);
    if (!targetRoom || !targetRoom.isEnabled) throw new Error('Study room not found or disabled');

    const existing = store.activeSessions.find((s) => s.studentId === params.studentId);
    if (existing) {
      if (existing.roomId === params.roomId) {
        existing.subject = params.subject || existing.subject;
        existing.bookName = params.bookName ?? existing.bookName;
        existing.activityMode = params.activityMode || existing.activityMode;
        existing.lastHeartbeatAt = nowIso;
        existing.status = 'active';
        existing.isInactivePaused = false;
        saveLocal();
        return { session: existing, joinMessage: null };
      }
      // Close prior different-room active session cleanly (duplicate prevention)
      await exitRoomSession(existing.id, params.studentId, 0);
    }

    const newSess = {
      id: genSvId('sv-sess'),
      roomId: params.roomId,
      roomName: targetRoom.name,
      studentId: params.studentId,
      displayName,
      avatarUrl: profileInfo.avatarUrl,
      stateName,
      subject: params.subject || 'Polity',
      bookName: params.bookName || '',
      activityMode: params.activityMode || 'reading',
      status: 'active' as const,
      startedAt: nowIso,
      lastHeartbeatAt: nowIso,
      validatedSeconds: 0,
      isInactivePaused: false,
    };
    store.activeSessions.push(newSess);

    const joinMsg: RoomChatMessage = {
      id: genSvId('sv-msg'),
      roomId: params.roomId,
      senderId: 'system',
      senderName: 'StudyVerse',
      senderRole: 'system',
      messageType: 'join',
      content: `${displayName} joined ${targetRoom.name} (${newSess.subject})`,
      reactions: [],
      createdAt: nowIso,
    };
    store.chatMessages.push(joinMsg);
    saveLocal();
    return { session: newSess, joinMessage: joinMsg };
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  const roomRes = await p.query(`SELECT id, name, is_enabled FROM public.studyverse_rooms WHERE id = $1 LIMIT 1`, [params.roomId]);
  const targetRoom = roomRes.rows[0];
  if (!targetRoom || !targetRoom.is_enabled) throw new Error('Study room not found or disabled');

  const existingRes = await p.query(`SELECT * FROM public.studyverse_active_sessions WHERE student_id = $1 LIMIT 1`, [params.studentId]);
  const existing = existingRes.rows[0];

  if (existing && existing.room_id === params.roomId) {
    const upd = await p.query(
      `UPDATE public.studyverse_active_sessions
       SET subject = $2, book_name = $3, activity_mode = $4, last_heartbeat_at = now(), status = 'active', is_inactive_paused = false
       WHERE id = $1 RETURNING *`,
      [existing.id, params.subject || existing.subject, params.bookName ?? existing.book_name, params.activityMode || existing.activity_mode]
    );
    const r = upd.rows[0];
    return {
      session: {
        id: r.id,
        roomId: r.room_id,
        roomName: targetRoom.name,
        studentId: r.student_id,
        subject: r.subject,
        bookName: r.book_name || '',
        activityMode: r.activity_mode,
        status: r.status,
        startedAt: new Date(r.started_at).toISOString(),
        lastHeartbeatAt: new Date(r.last_heartbeat_at).toISOString(),
        validatedSeconds: Number(r.validated_seconds || 0),
        isInactivePaused: Boolean(r.is_inactive_paused),
      },
      joinMessage: null,
    };
  }

  if (existing) {
    await exitRoomSession(existing.id, params.studentId, 0);
  }

  const sessId = genSvId('sv-sess');
  const ins = await p.query(
    `INSERT INTO public.studyverse_active_sessions
     (id, room_id, student_id, display_name, avatar_url, state_name, subject, book_name, activity_mode, status, started_at, last_heartbeat_at, validated_seconds, is_inactive_paused)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'active',now(),now(),0,false)
     RETURNING *`,
    [sessId, params.roomId, params.studentId, displayName, profileInfo.avatarUrl, stateName, params.subject || 'Polity', params.bookName || '', params.activityMode || 'reading']
  );

  const joinMsgId = genSvId('sv-msg');
  const joinContent = `${displayName} joined ${targetRoom.name} (${params.subject || 'Polity'})`;
  await p.query(
    `INSERT INTO public.studyverse_chat_messages (id, room_id, sender_id, sender_name, sender_role, message_type, content)
     VALUES ($1,$2,'system','StudyVerse','system','join',$3)`,
    [joinMsgId, params.roomId, joinContent]
  );

  const r = ins.rows[0];
  return {
    session: {
      id: r.id,
      roomId: r.room_id,
      roomName: targetRoom.name,
      studentId: r.student_id,
      subject: r.subject,
      bookName: r.book_name || '',
      activityMode: r.activity_mode,
      status: r.status,
      startedAt: new Date(r.started_at).toISOString(),
      lastHeartbeatAt: new Date(r.last_heartbeat_at).toISOString(),
      validatedSeconds: Number(r.validated_seconds || 0),
      isInactivePaused: Boolean(r.is_inactive_paused),
    },
    joinMessage: {
      id: joinMsgId,
      roomId: params.roomId,
      senderId: 'system',
      senderName: 'StudyVerse',
      senderRole: 'system',
      messageType: 'join',
      content: joinContent,
      reactions: [],
      createdAt: new Date().toISOString(),
    },
  };
}

export async function heartbeatRoomSession(params: {
  sessionId: string;
  studentId: string;
  isInactive?: boolean;
  subject?: string;
  bookName?: string;
  activityMode?: StudyActivityMode;
}): Promise<ActiveStudySession | null> {
  const settings = await getSettings();
  const maxSeconds = settings.maxSessionHoursPerEntry * 3600;
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const sess = store.activeSessions.find((s) => s.id === params.sessionId && s.studentId === params.studentId);
    if (!sess) return null;
    const prevMs = new Date(sess.lastHeartbeatAt).getTime();
    const rawDelta = Math.max(0, Math.min(120, Math.floor((nowMs - prevMs) / 1000)));
    const delta = params.isInactive ? 0 : rawDelta;
    sess.validatedSeconds = Math.min(maxSeconds, sess.validatedSeconds + delta);
    sess.lastHeartbeatAt = nowIso;
    sess.isInactivePaused = Boolean(params.isInactive);
    sess.status = params.isInactive ? 'paused' : 'active';
    if (params.subject) sess.subject = params.subject;
    if (typeof params.bookName === 'string') sess.bookName = params.bookName;
    if (params.activityMode) sess.activityMode = params.activityMode;
    saveLocal();
    return sess;
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  const curRes = await p.query(
    `SELECT a.*, r.name AS room_name FROM public.studyverse_active_sessions a
     LEFT JOIN public.studyverse_rooms r ON r.id = a.room_id
     WHERE a.id = $1 AND a.student_id = $2 LIMIT 1`,
    [params.sessionId, params.studentId]
  );
  const cur = curRes.rows[0];
  if (!cur) return null;

  const prevMs = new Date(cur.last_heartbeat_at).getTime();
  const rawDelta = Math.max(0, Math.min(120, Math.floor((nowMs - prevMs) / 1000)));
  const delta = params.isInactive ? 0 : rawDelta;
  const nextSec = Math.min(maxSeconds, Number(cur.validated_seconds || 0) + delta);

  const upd = await p.query(
    `UPDATE public.studyverse_active_sessions
     SET validated_seconds = $2,
         last_heartbeat_at = now(),
         is_inactive_paused = $3,
         status = $4,
         subject = COALESCE($5, subject),
         book_name = COALESCE($6, book_name),
         activity_mode = COALESCE($7, activity_mode)
     WHERE id = $1
     RETURNING *`,
    [
      cur.id,
      nextSec,
      Boolean(params.isInactive),
      params.isInactive ? 'paused' : 'active',
      params.subject || null,
      typeof params.bookName === 'string' ? params.bookName : null,
      params.activityMode || null,
    ]
  );
  const r = upd.rows[0];
  return {
    id: r.id,
    roomId: r.room_id,
    roomName: cur.room_name || 'Study Room',
    studentId: r.student_id,
    subject: r.subject,
    bookName: r.book_name || '',
    activityMode: r.activity_mode,
    status: r.status,
    startedAt: new Date(r.started_at).toISOString(),
    lastHeartbeatAt: new Date(r.last_heartbeat_at).toISOString(),
    validatedSeconds: Number(r.validated_seconds || 0),
    isInactivePaused: Boolean(r.is_inactive_paused),
  };
}

export async function exitRoomSession(
  sessionId: string,
  studentId: string,
  pomodoroCycles = 0
): Promise<{ savedRecord: StudySessionRecord | null; roomId: string | null; leaveMessage: RoomChatMessage | null }> {
  const settings = await getSettings();
  const maxSeconds = settings.maxSessionHoursPerEntry * 3600;
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const dateIst = getIstNow().dateIst;

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const idx = store.activeSessions.findIndex((s) => s.id === sessionId && s.studentId === studentId);
    if (idx < 0) return { savedRecord: null, roomId: null, leaveMessage: null };
    const sess = store.activeSessions[idx];
    store.activeSessions.splice(idx, 1);

    const prevMs = new Date(sess.lastHeartbeatAt).getTime();
    const tailDelta = sess.isInactivePaused ? 0 : Math.max(0, Math.min(90, Math.floor((nowMs - prevMs) / 1000)));
    const totalWallSec = Math.max(0, Math.floor((nowMs - new Date(sess.startedAt).getTime()) / 1000));
    const computedSec = Math.min(maxSeconds, Math.max(sess.validatedSeconds + tailDelta, Math.min(120, totalWallSec)));

    let savedRecord: StudySessionRecord | null = null;
    if (computedSec >= 5 || pomodoroCycles > 0) {
      const effectiveSec = Math.max(computedSec, pomodoroCycles > 0 ? 1 : 0);
      savedRecord = {
        id: genSvId('sv-hist'),
        roomId: sess.roomId,
        roomName: sess.roomName,
        studentId,
        subject: sess.subject,
        bookName: sess.bookName,
        activityMode: sess.activityMode,
        startedAt: sess.startedAt,
        endedAt: nowIso,
        durationSeconds: effectiveSec,
        pomodoroCycles: Math.max(0, pomodoroCycles),
        validationStatus: effectiveSec >= maxSeconds ? 'capped' : 'validated',
        sessionDateIst: dateIst,
      };
      store.sessionHistory.unshift(savedRecord);
      const room = store.rooms.find((r) => r.id === sess.roomId);
      if (room) {
        room.totalCompletedHours = Number((room.totalCompletedHours + effectiveSec / 3600).toFixed(2));
      }
    }

    const leaveMsg: RoomChatMessage = {
      id: genSvId('sv-msg'),
      roomId: sess.roomId,
      senderId: 'system',
      senderName: 'StudyVerse',
      senderRole: 'system',
      messageType: 'leave',
      content: `${sess.displayName} completed ${Math.max(1, Math.round(computedSec / 60))} min in ${sess.roomName}`,
      reactions: [],
      createdAt: nowIso,
    };
    store.chatMessages.push(leaveMsg);
    saveLocal();
    return { savedRecord, roomId: sess.roomId, leaveMessage: leaveMsg };
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  const delRes = await p.query(
    `DELETE FROM public.studyverse_active_sessions WHERE id = $1 AND student_id = $2 RETURNING *`,
    [sessionId, studentId]
  );
  const sess = delRes.rows[0];
  if (!sess) return { savedRecord: null, roomId: null, leaveMessage: null };

  const roomRes = await p.query(`SELECT name FROM public.studyverse_rooms WHERE id = $1`, [sess.room_id]);
  const roomName = roomRes.rows[0]?.name || 'Study Room';
  const prevMs = new Date(sess.last_heartbeat_at).getTime();
  const tailDelta = sess.is_inactive_paused ? 0 : Math.max(0, Math.min(90, Math.floor((nowMs - prevMs) / 1000)));
  const wallSec = Math.max(0, Math.floor((nowMs - new Date(sess.started_at).getTime()) / 1000));
  const computedSec = Math.min(maxSeconds, Math.max(Number(sess.validated_seconds || 0) + tailDelta, Math.min(120, wallSec)));

  let savedRecord: StudySessionRecord | null = null;
  if (computedSec >= 5 || pomodoroCycles > 0) {
    const effectiveSec = Math.max(computedSec, pomodoroCycles > 0 ? 1 : 0);
    const histId = genSvId('sv-hist');
    const validationStatus = effectiveSec >= maxSeconds ? 'capped' : 'validated';
    const ins = await p.query(
      `INSERT INTO public.studyverse_session_history
       (id, room_id, room_name, student_id, subject, book_name, activity_mode, started_at, ended_at, duration_seconds, pomodoro_cycles, validation_status, session_date_ist)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,now(),$9,$10,$11,$12) RETURNING *`,
      [
        histId,
        sess.room_id,
        roomName,
        studentId,
        sess.subject || 'Polity',
        sess.book_name || '',
        sess.activity_mode || 'reading',
        sess.started_at,
        effectiveSec,
        Math.max(0, pomodoroCycles),
        validationStatus,
        dateIst,
      ]
    );
    savedRecord = mapSessionHistoryRow(ins.rows[0]);
    await p.query(
      `UPDATE public.studyverse_rooms SET total_completed_hours = total_completed_hours + $1 WHERE id = $2`,
      [Number((effectiveSec / 3600).toFixed(2)), sess.room_id]
    );
  }

  const leaveMsgId = genSvId('sv-msg');
  const leaveContent = `${sess.display_name || 'Aspirant'} completed ${Math.max(1, Math.round(computedSec / 60))} min in ${roomName}`;
  await p.query(
    `INSERT INTO public.studyverse_chat_messages (id, room_id, sender_id, sender_name, sender_role, message_type, content)
     VALUES ($1,$2,'system','StudyVerse','system','leave',$3)`,
    [leaveMsgId, sess.room_id, leaveContent]
  );

  return {
    savedRecord,
    roomId: sess.room_id,
    leaveMessage: {
      id: leaveMsgId,
      roomId: sess.room_id,
      senderId: 'system',
      senderName: 'StudyVerse',
      senderRole: 'system',
      messageType: 'leave',
      content: leaveContent,
      reactions: [],
      createdAt: new Date().toISOString(),
    },
  };
}

export async function getRoomParticipants(roomId: string): Promise<RoomParticipantSummary[]> {
  const nowMs = Date.now();
  if (!isPostgresEnabled()) {
    return loadLocal()
      .activeSessions.filter((s) => s.roomId === roomId)
      .map((s) => ({
        studentId: s.studentId,
        displayName: s.displayName,
        avatarUrl: s.avatarUrl,
        stateName: s.stateName,
        subject: s.subject,
        bookName: s.bookName,
        activityMode: s.activityMode,
        startedAt: s.startedAt,
        elapsedMinutes: Math.max(0, Math.floor((nowMs - new Date(s.startedAt).getTime()) / 60000)),
        isInactivePaused: s.isInactivePaused,
      }));
  }
  await ensureStudyVerseSchema();
  const res = await getPool().query(
    `SELECT * FROM public.studyverse_active_sessions WHERE room_id = $1 ORDER BY started_at ASC LIMIT 200`,
    [roomId]
  );
  return res.rows.map((r) => ({
    studentId: r.student_id,
    displayName: r.display_name || 'Aspirant',
    avatarUrl: r.avatar_url || '',
    stateName: r.state_name || '',
    subject: r.subject || 'Polity',
    bookName: r.book_name || '',
    activityMode: r.activity_mode || 'reading',
    startedAt: new Date(r.started_at).toISOString(),
    elapsedMinutes: Math.max(0, Math.floor((nowMs - new Date(r.started_at).getTime()) / 60000)),
    isInactivePaused: Boolean(r.is_inactive_paused),
  }));
}

function formatReactionsMap(rawJson: any, viewerId: string) {
  if (!rawJson || typeof rawJson !== 'object') return [];
  return Object.entries(rawJson)
    .map(([emoji, users]) => {
      const list = Array.isArray(users) ? users : [];
      return {
        emoji,
        count: list.length,
        reactedByMe: list.includes(viewerId),
      };
    })
    .filter((r) => r.count > 0);
}

export async function listRoomChatMessages(
  roomId: string,
  viewerStudentId: string,
  limit = 40,
  beforeIso?: string
): Promise<{ messages: RoomChatMessage[]; hasMore: boolean }> {
  const safeLimit = Math.max(10, Math.min(100, limit));
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const blocked = new Set(
      store.chatMutes
        .filter((m) => m.studentId === viewerStudentId && m.blockType === 'block' && m.targetStudentId)
        .map((m) => m.targetStudentId!)
    );
    const filtered = store.chatMessages
      .filter((m) => m.roomId === roomId && !m.isDeleted && !blocked.has(m.senderId))
      .filter((m) => !beforeIso || m.createdAt < beforeIso)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    const hasMore = filtered.length > safeLimit;
    const sliced = filtered.slice(-safeLimit);
    return { messages: sliced, hasMore };
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  const blockedRes = await p.query(
    `SELECT target_student_id FROM public.studyverse_chat_moderation
     WHERE muted_by_student_id = $1 AND block_type = 'block' AND target_student_id IS NOT NULL`,
    [viewerStudentId]
  );
  const blocked = blockedRes.rows.map((r) => r.target_student_id);

  const params: any[] = [roomId, safeLimit + 1];
  let whereExtra = '';
  if (beforeIso) {
    params.push(beforeIso);
    whereExtra += ` AND c.created_at < $${params.length}`;
  }
  if (blocked.length > 0) {
    params.push(blocked);
    whereExtra += ` AND NOT (c.sender_id = ANY($${params.length}))`;
  }

  const res = await p.query(
    `SELECT c.*, pmsg.sender_name AS reply_sender_name, pmsg.content AS reply_content
     FROM public.studyverse_chat_messages c
     LEFT JOIN public.studyverse_chat_messages pmsg ON pmsg.id = c.reply_to_id
     WHERE c.room_id = $1 AND c.is_deleted = false ${whereExtra}
     ORDER BY c.created_at DESC
     LIMIT $2`,
    params
  );

  const hasMore = res.rows.length > safeLimit;
  const rows = res.rows.slice(0, safeLimit).reverse();
  return {
    hasMore,
    messages: rows.map((r) => ({
      id: r.id,
      roomId: r.room_id,
      senderId: r.sender_id,
      senderName: r.sender_name,
      senderAvatar: r.sender_avatar || '',
      senderRole: r.sender_role || 'student',
      messageType: r.message_type || 'text',
      content: r.content,
      replyToId: r.reply_to_id || null,
      replyPreview: r.reply_to_id && r.reply_sender_name
        ? { senderName: r.reply_sender_name, content: String(r.reply_content || '').slice(0, 80) }
        : null,
      reactions: formatReactionsMap(r.reactions_json, viewerStudentId),
      isPinned: Boolean(r.is_pinned),
      isDeleted: Boolean(r.is_deleted),
      createdAt: new Date(r.created_at).toISOString(),
    })),
  };
}

const chatRateMap = new Map<string, number>();

export async function postRoomChatMessage(params: {
  roomId: string;
  senderId: string;
  senderRole?: 'student' | 'admin';
  content: string;
  replyToId?: string | null;
}): Promise<RoomChatMessage> {
  const settings = await getSettings();
  if (!settings.publicChatEnabled && params.senderRole !== 'admin') {
    throw new Error('Room group chat is currently paused by administration.');
  }
  const clean = String(params.content || '').trim();
  if (!clean) throw new Error('Message cannot be empty.');
  if (clean.length > 600) throw new Error('Message exceeds 600 characters.');

  // Rate-limit & basic spam guard
  if (params.senderRole !== 'admin') {
    const lastTs = chatRateMap.get(params.senderId) || 0;
    const minWaitMs = Math.max(1, settings.chatRateLimitSeconds) * 1000;
    if (Date.now() - lastTs < minWaitMs) {
      throw new Error(`Please wait ${settings.chatRateLimitSeconds}s between messages.`);
    }
    chatRateMap.set(params.senderId, Date.now());
  }

  const profileInfo = await getStudentProfileInfo(params.senderId);
  const senderName = params.senderRole === 'admin' ? 'Notutorr Admin' : profileInfo.displayName;
  const msgId = genSvId('sv-msg');
  const nowIso = new Date().toISOString();

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const replyTarget = params.replyToId ? store.chatMessages.find((m) => m.id === params.replyToId) : null;
    const msg: RoomChatMessage = {
      id: msgId,
      roomId: params.roomId,
      senderId: params.senderId,
      senderName,
      senderAvatar: profileInfo.avatarUrl,
      senderRole: params.senderRole || 'student',
      messageType: 'text',
      content: clean,
      replyToId: params.replyToId || null,
      replyPreview: replyTarget ? { senderName: replyTarget.senderName, content: replyTarget.content.slice(0, 80) } : null,
      reactions: [],
      createdAt: nowIso,
    };
    store.chatMessages.push(msg);
    saveLocal();
    return msg;
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  await p.query(
    `INSERT INTO public.studyverse_chat_messages
     (id, room_id, sender_id, sender_name, sender_avatar, sender_role, message_type, content, reply_to_id)
     VALUES ($1,$2,$3,$4,$5,$6,'text',$7,$8)`,
    [msgId, params.roomId, params.senderId, senderName, profileInfo.avatarUrl, params.senderRole || 'student', clean, params.replyToId || null]
  );

  let replyPreview: { senderName: string; content: string } | null = null;
  if (params.replyToId) {
    const rp = await p.query(`SELECT sender_name, content FROM public.studyverse_chat_messages WHERE id = $1 LIMIT 1`, [params.replyToId]);
    if (rp.rows[0]) {
      replyPreview = { senderName: rp.rows[0].sender_name, content: String(rp.rows[0].content || '').slice(0, 80) };
    }
  }

  return {
    id: msgId,
    roomId: params.roomId,
    senderId: params.senderId,
    senderName,
    senderAvatar: profileInfo.avatarUrl,
    senderRole: params.senderRole || 'student',
    messageType: 'text',
    content: clean,
    replyToId: params.replyToId || null,
    replyPreview,
    reactions: [],
    createdAt: nowIso,
  };
}

export async function toggleMessageReaction(messageId: string, studentId: string, emoji: string): Promise<{ roomId: string; reactions: RoomChatMessage['reactions'] } | null> {
  const allowedEmojis = ['👍', '🔥', '👏', '🎯', '💡', '🙏'];
  if (!allowedEmojis.includes(emoji)) throw new Error('Unsupported reaction emoji.');

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const msg = store.chatMessages.find((m) => m.id === messageId && !m.isDeleted);
    if (!msg) return null;
    const existing = msg.reactions.find((r) => r.emoji === emoji);
    if (existing) {
      if (existing.reactedByMe) {
        existing.count = Math.max(0, existing.count - 1);
        existing.reactedByMe = false;
      } else {
        existing.count += 1;
        existing.reactedByMe = true;
      }
      msg.reactions = msg.reactions.filter((r) => r.count > 0);
    } else {
      msg.reactions.push({ emoji, count: 1, reactedByMe: true });
    }
    saveLocal();
    return { roomId: msg.roomId, reactions: msg.reactions };
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  const cur = await p.query(`SELECT room_id, reactions_json FROM public.studyverse_chat_messages WHERE id = $1 AND is_deleted = false LIMIT 1`, [messageId]);
  if (!cur.rows[0]) return null;
  const map: Record<string, string[]> = cur.rows[0].reactions_json || {};
  const arr = Array.isArray(map[emoji]) ? [...map[emoji]] : [];
  const idx = arr.indexOf(studentId);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(studentId);
  if (arr.length > 0) map[emoji] = arr;
  else delete map[emoji];

  await p.query(`UPDATE public.studyverse_chat_messages SET reactions_json = $2::jsonb WHERE id = $1`, [messageId, JSON.stringify(map)]);
  return { roomId: cur.rows[0].room_id, reactions: formatReactionsMap(map, studentId) };
}

export async function reportChatMessage(params: {
  roomId: string;
  messageId: string;
  reporterId: string;
  reason: string;
}): Promise<ChatModerationReport> {
  const profileInfo = await getStudentProfileInfo(params.reporterId);
  const reportId = genSvId('sv-rep');
  const nowIso = new Date().toISOString();

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const msg = store.chatMessages.find((m) => m.id === params.messageId);
    const report: ChatModerationReport = {
      id: reportId,
      roomId: params.roomId,
      roomName: store.rooms.find((r) => r.id === params.roomId)?.name || 'Room',
      messageId: params.messageId,
      messageContent: msg?.content || '',
      messageSenderId: msg?.senderId,
      messageSenderName: msg?.senderName,
      reporterId: params.reporterId,
      reporterName: profileInfo.displayName,
      reason: params.reason.slice(0, 300),
      status: 'open',
      createdAt: nowIso,
    };
    store.reports.unshift(report);
    saveLocal();
    return report;
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  await p.query(
    `INSERT INTO public.studyverse_chat_moderation (id, room_id, message_id, reporter_id, reporter_name, reason, status)
     VALUES ($1,$2,$3,$4,$5,$6,'open')`,
    [reportId, params.roomId, params.messageId, params.reporterId, profileInfo.displayName, params.reason.slice(0, 300)]
  );
  return {
    id: reportId,
    roomId: params.roomId,
    messageId: params.messageId,
    reporterId: params.reporterId,
    reporterName: profileInfo.displayName,
    reason: params.reason.slice(0, 300),
    status: 'open',
    createdAt: nowIso,
  };
}

export async function toggleMuteOrBlock(params: {
  studentId: string;
  targetStudentId: string;
  roomId: string;
  blockType: 'mute' | 'block';
  enable: boolean;
}): Promise<void> {
  if (!params.targetStudentId || params.targetStudentId === params.studentId) return;
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    store.chatMutes = store.chatMutes.filter(
      (m) => !(m.studentId === params.studentId && m.targetStudentId === params.targetStudentId && m.blockType === params.blockType)
    );
    if (params.enable) {
      store.chatMutes.push({ studentId: params.studentId, targetStudentId: params.targetStudentId, roomId: params.roomId, blockType: params.blockType });
    }
    saveLocal();
    return;
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  await p.query(
    `DELETE FROM public.studyverse_chat_moderation
     WHERE muted_by_student_id = $1 AND target_student_id = $2 AND block_type = $3`,
    [params.studentId, params.targetStudentId, params.blockType]
  );
  if (params.enable) {
    await p.query(
      `INSERT INTO public.studyverse_chat_moderation (id, room_id, muted_by_student_id, target_student_id, block_type, status)
       VALUES ($1,$2,$3,$4,$5,'resolved')`,
      [genSvId('sv-mod'), params.roomId, params.studentId, params.targetStudentId, params.blockType]
    );
  }
}

export async function recordPomodoroCompletion(params: {
  studentId: string;
  roomId?: string | null;
  mode: PomodoroMode;
  plannedMinutes: number;
  completedMinutes: number;
  cycleNumber: number;
}): Promise<PomodoroSessionRecord> {
  const rec: PomodoroSessionRecord = {
    id: genSvId('sv-pom'),
    studentId: params.studentId,
    roomId: params.roomId || null,
    mode: params.mode,
    plannedMinutes: Math.max(1, Math.min(180, params.plannedMinutes)),
    completedMinutes: Math.max(1, Math.min(180, params.completedMinutes)),
    cycleNumber: Math.max(1, Math.min(20, params.cycleNumber)),
    completedAt: new Date().toISOString(),
  };

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    store.pomodoroSessions.unshift(rec);
    saveLocal();
    return rec;
  }

  await ensureStudyVerseSchema();
  await getPool().query(
    `INSERT INTO public.studyverse_pomodoro_sessions (id, student_id, room_id, mode, planned_minutes, completed_minutes, cycle_number)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [rec.id, rec.studentId, rec.roomId, rec.mode, rec.plannedMinutes, rec.completedMinutes, rec.cycleNumber]
  );
  return rec;
}

export async function toggleMotivationFavorite(studentId: string, motivationId: string): Promise<boolean> {
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const idx = store.favoriteMotivationIds.findIndex((f) => f.studentId === studentId && f.motivationId === motivationId);
    if (idx >= 0) {
      store.favoriteMotivationIds.splice(idx, 1);
      saveLocal();
      return false;
    }
    store.favoriteMotivationIds.push({ studentId, motivationId });
    saveLocal();
    return true;
  }
  await ensureStudyVerseSchema();
  const p = getPool();
  const del = await p.query(
    `DELETE FROM public.studyverse_motivation_favorites WHERE student_id = $1 AND motivation_id = $2 RETURNING motivation_id`,
    [studentId, motivationId]
  );
  if (del.rows.length > 0) return false;
  await p.query(
    `INSERT INTO public.studyverse_motivation_favorites (student_id, motivation_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
    [studentId, motivationId]
  );
  return true;
}

function buildStudentJourneyFromArrays(
  history: StudySessionRecord[],
  pomodoros: PomodoroSessionRecord[]
): StudentJourneySummary {
  const istNow = getIstNow();
  const todayDate = new Date(`${istNow.dateIst}T00:00:00+05:30`);
  const weekAgoMs = todayDate.getTime() - 6 * 86400000;
  const monthAgoMs = todayDate.getTime() - 29 * 86400000;

  let todaySec = 0;
  let weeklySec = 0;
  let monthlySec = 0;
  let totalSec = 0;
  const dateMinutesMap = new Map<string, number>();
  const subjectMinutesMap = new Map<string, number>();
  const roomStatsMap = new Map<string, { roomId: string; roomName: string; sessions: number; seconds: number; lastStudiedAt: string }>();

  for (const s of history) {
    const dMs = new Date(`${s.sessionDateIst}T00:00:00+05:30`).getTime();
    totalSec += s.durationSeconds;
    if (s.sessionDateIst === istNow.dateIst) todaySec += s.durationSeconds;
    if (dMs >= weekAgoMs) weeklySec += s.durationSeconds;
    if (dMs >= monthAgoMs) monthlySec += s.durationSeconds;

    const mins = Math.round(s.durationSeconds / 60);
    dateMinutesMap.set(s.sessionDateIst, (dateMinutesMap.get(s.sessionDateIst) || 0) + mins);
    subjectMinutesMap.set(s.subject, (subjectMinutesMap.get(s.subject) || 0) + mins);

    const existingRoom = roomStatsMap.get(s.roomId);
    if (existingRoom) {
      existingRoom.sessions += 1;
      existingRoom.seconds += s.durationSeconds;
      if (s.endedAt > existingRoom.lastStudiedAt) existingRoom.lastStudiedAt = s.endedAt;
    } else {
      roomStatsMap.set(s.roomId, {
        roomId: s.roomId,
        roomName: s.roomName,
        sessions: 1,
        seconds: s.durationSeconds,
        lastStudiedAt: s.endedAt,
      });
    }
  }

  // Compute current & longest streak across distinct IST dates
  const activeDates = Array.from(dateMinutesMap.keys()).sort();
  let currentStreakDays = 0;
  for (let offset = 0; offset < 400; offset++) {
    const d = new Date(todayDate.getTime() - offset * 86400000);
    const iso = d.toISOString().slice(0, 10);
    if (dateMinutesMap.has(iso)) {
      currentStreakDays += 1;
    } else if (offset === 0) {
      continue; // Today hasn't finished yet
    } else {
      break;
    }
  }

  let longestStreakDays = currentStreakDays;
  let run = 0;
  let prevMs: number | null = null;
  for (const iso of activeDates) {
    const ms = new Date(`${iso}T00:00:00+05:30`).getTime();
    if (prevMs !== null && ms - prevMs === 86400000) run += 1;
    else run = 1;
    if (run > longestStreakDays) longestStreakDays = run;
    prevMs = ms;
  }

  const totalSubjectMin = Array.from(subjectMinutesMap.values()).reduce((a, b) => a + b, 0) || 1;
  const subjectBreakdown = Array.from(subjectMinutesMap.entries())
    .map(([subject, minutes]) => ({
      subject,
      minutes,
      percentage: Math.round((minutes / totalSubjectMin) * 100),
    }))
    .sort((a, b) => b.minutes - a.minutes);

  const weeklyDailyHours: StudentJourneySummary['weeklyDailyHours'] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(todayDate.getTime() - i * 86400000);
    const dateIst = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' });
    weeklyDailyHours.push({ dateIst, label, minutes: dateMinutesMap.get(dateIst) || 0 });
  }

  const heatmapDays: StudentJourneySummary['heatmapDays'] = [];
  for (let i = 83; i >= 0; i--) {
    const d = new Date(todayDate.getTime() - i * 86400000);
    const dateIst = d.toISOString().slice(0, 10);
    const minutes = dateMinutesMap.get(dateIst) || 0;
    const level: 0 | 1 | 2 | 3 | 4 =
      minutes === 0 ? 0 : minutes < 45 ? 1 : minutes < 120 ? 2 : minutes < 240 ? 3 : 4;
    heatmapDays.push({ dateIst, minutes, level });
  }

  return {
    todayHours: Number((todaySec / 3600).toFixed(2)),
    weeklyHours: Number((weeklySec / 3600).toFixed(2)),
    monthlyHours: Number((monthlySec / 3600).toFixed(2)),
    totalHours: Number((totalSec / 3600).toFixed(2)),
    currentStreakDays,
    longestStreakDays,
    totalCompletedSessions: history.length,
    totalPomodoroCycles: pomodoros.filter((p) => p.mode === 'pomodoro').length,
    subjectBreakdown,
    roomParticipationHistory: Array.from(roomStatsMap.values())
      .map((r) => ({
        roomId: r.roomId,
        roomName: r.roomName,
        sessions: r.sessions,
        totalMinutes: Math.round(r.seconds / 60),
        lastStudiedAt: r.lastStudiedAt,
      }))
      .sort((a, b) => b.totalMinutes - a.totalMinutes),
    weeklyDailyHours,
    heatmapDays,
    recentSessions: history.slice(0, 15),
  };
}

export async function getStudentJourney(studentId: string): Promise<StudentJourneySummary> {
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const hist = store.sessionHistory.filter((h) => h.studentId === studentId);
    const pom = store.pomodoroSessions.filter((p) => p.studentId === studentId);
    return buildStudentJourneyFromArrays(hist, pom);
  }
  await ensureStudyVerseSchema();
  const p = getPool();
  const [hRes, pRes] = await Promise.all([
    p.query(`SELECT * FROM public.studyverse_session_history WHERE student_id = $1 ORDER BY ended_at DESC LIMIT 1000`, [studentId]),
    p.query(`SELECT * FROM public.studyverse_pomodoro_sessions WHERE student_id = $1 ORDER BY completed_at DESC LIMIT 1000`, [studentId]),
  ]);
  return buildStudentJourneyFromArrays(
    hRes.rows.map(mapSessionHistoryRow),
    pRes.rows.map((r) => ({
      id: r.id,
      studentId: r.student_id,
      roomId: r.room_id,
      mode: r.mode,
      plannedMinutes: Number(r.planned_minutes || 25),
      completedMinutes: Number(r.completed_minutes || 25),
      cycleNumber: Number(r.cycle_number || 1),
      completedAt: new Date(r.completed_at).toISOString(),
    }))
  );
}

export async function getStudentBadges(studentId: string): Promise<AchievementBadge[]> {
  const journey = await getStudentJourney(studentId);
  let badgesList = DEFAULT_STUDYVERSE_BADGES;
  let readingSessions = 0;

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    badgesList = store.badges;
    readingSessions = store.sessionHistory.filter(
      (h) => h.studentId === studentId && h.activityMode === 'reading'
    ).length;
  } else {
    await ensureStudyVerseSchema();
    const p = getPool();
    const [bRes, rRes] = await Promise.all([
      p.query(`SELECT * FROM public.studyverse_badges WHERE is_active = true ORDER BY target_value ASC`),
      p.query(
        `SELECT COUNT(*)::int AS cnt FROM public.studyverse_session_history WHERE student_id = $1 AND activity_mode = 'reading'`,
        [studentId]
      ),
    ]);
    if (bRes.rows.length > 0) {
      badgesList = bRes.rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        description: r.description,
        category: r.category,
        iconName: r.icon_name,
        targetValue: Number(r.target_value || 1),
        unit: r.unit,
        accentColor: r.accent_color,
      }));
    }
    readingSessions = Number(rRes.rows[0]?.cnt || 0);
  }

  return badgesList.map((b) => {
    let progress = 0;
    if (b.slug === 'first-study-session') progress = journey.totalCompletedSessions;
    else if (b.slug === '7-day-consistency' || b.slug === '30-day-discipline') progress = journey.longestStreakDays;
    else if (b.slug === '100-study-hours' || b.slug === '365-study-hours') progress = Math.floor(journey.totalHours);
    else if (b.slug === 'focus-champion') progress = journey.totalPomodoroCycles;
    else if (b.slug === 'reading-champion') progress = readingSessions;
    else if (b.category === 'hours') progress = Math.floor(journey.totalHours);
    else if (b.category === 'consistency') progress = journey.longestStreakDays;
    else if (b.category === 'focus') progress = journey.totalPomodoroCycles;
    else progress = journey.totalCompletedSessions;

    return {
      ...b,
      currentProgress: progress,
      unlocked: progress >= b.targetValue,
    };
  });
}

export async function getLeaderboard(
  viewerStudentId: string,
  period: 'daily' | 'weekly' | 'monthly'
): Promise<LeaderboardResponse> {
  const istNow = getIstNow();
  const todayMs = new Date(`${istNow.dateIst}T00:00:00+05:30`).getTime();
  const cutoffIso =
    period === 'daily'
      ? istNow.dateIst
      : new Date(todayMs - (period === 'weekly' ? 6 : 29) * 86400000).toISOString().slice(0, 10);

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const myPriv = store.privacy[viewerStudentId] || { showOnLeaderboard: true, displayAlias: '', stateName: '' };
    const byStudent = new Map<string, { seconds: number; sessions: number; dates: Set<string> }>();

    for (const h of store.sessionHistory) {
      if (h.sessionDateIst < cutoffIso) continue;
      const cur = byStudent.get(h.studentId) || { seconds: 0, sessions: 0, dates: new Set<string>() };
      cur.seconds += h.durationSeconds;
      cur.sessions += 1;
      cur.dates.add(h.sessionDateIst);
      byStudent.set(h.studentId, cur);
    }

    const stateMap = new Map<string, { aspirants: Set<string>; seconds: number }>();
    const entries = Array.from(byStudent.entries())
      .filter(([sid]) => store.privacy[sid]?.showOnLeaderboard !== false)
      .map(([sid, agg]) => {
        const priv = store.privacy[sid];
        const st = priv?.stateName?.trim() || 'India';
        const stCur = stateMap.get(st) || { aspirants: new Set(), seconds: 0 };
        stCur.aspirants.add(sid);
        stCur.seconds += agg.seconds;
        stateMap.set(st, stCur);
        const studyHours = Number((agg.seconds / 3600).toFixed(2));
        return {
          rank: 0,
          studentId: sid,
          displayName: priv?.displayAlias?.trim() || `Aspirant ${sid.slice(-4)}`,
          stateName: st,
          studyHours,
          sessionsCount: agg.sessions,
          streakDays: agg.dates.size,
          consistencyScore: Math.round(agg.dates.size * 15 + studyHours * 10),
          isCurrentUser: sid === viewerStudentId,
        };
      })
      .sort((a, b) => b.studyHours - a.studyHours || b.consistencyScore - a.consistencyScore)
      .slice(0, 50)
      .map((e, i) => ({ ...e, rank: i + 1 }));

    const stateParticipation = Array.from(stateMap.entries())
      .map(([stateName, d]) => ({
        stateName,
        aspirantsCount: d.aspirants.size,
        totalHours: Number((d.seconds / 3600).toFixed(2)),
      }))
      .sort((a, b) => b.aspirantsCount - a.aspirantsCount);

    return { period, entries, stateParticipation, myPrivacy: myPriv };
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  const [aggRes, myPrivRes] = await Promise.all([
    p.query(
      `SELECT
         h.student_id,
         SUM(h.duration_seconds)::bigint AS total_seconds,
         COUNT(*)::int AS sessions_count,
         COUNT(DISTINCT h.session_date_ist)::int AS active_days,
         COALESCE(NULLIF(priv.display_alias, ''), asp.name, 'Aspirant') AS display_name,
         COALESCE(NULLIF(priv.state_name, ''), NULLIF(asp.state, ''), 'India') AS state_name,
         COALESCE(priv.show_on_leaderboard, true) AS show_on_leaderboard
       FROM public.studyverse_session_history h
       LEFT JOIN public.studyverse_student_privacy priv ON priv.student_id = h.student_id
       LEFT JOIN public.aspirants asp ON asp.id = h.student_id
       WHERE h.session_date_ist >= $1
       GROUP BY h.student_id, priv.display_alias, asp.name, priv.state_name, asp.state, priv.show_on_leaderboard
       ORDER BY SUM(h.duration_seconds) DESC
       LIMIT 100`,
      [cutoffIso]
    ),
    p.query(`SELECT * FROM public.studyverse_student_privacy WHERE student_id = $1 LIMIT 1`, [viewerStudentId]),
  ]);

  const stateMap = new Map<string, { count: number; seconds: number }>();
  const visibleRows = aggRes.rows.filter((r) => Boolean(r.show_on_leaderboard));
  for (const r of visibleRows) {
    const st = r.state_name || 'India';
    const cur = stateMap.get(st) || { count: 0, seconds: 0 };
    cur.count += 1;
    cur.seconds += Number(r.total_seconds || 0);
    stateMap.set(st, cur);
  }

  const entries = visibleRows.slice(0, 50).map((r, idx) => {
    const studyHours = Number((Number(r.total_seconds || 0) / 3600).toFixed(2));
    const days = Number(r.active_days || 0);
    return {
      rank: idx + 1,
      studentId: r.student_id,
      displayName: r.display_name,
      stateName: r.state_name || 'India',
      studyHours,
      sessionsCount: Number(r.sessions_count || 0),
      streakDays: days,
      consistencyScore: Math.round(days * 15 + studyHours * 10),
      isCurrentUser: r.student_id === viewerStudentId,
    };
  });

  const pRow = myPrivRes.rows[0];
  return {
    period,
    entries,
    stateParticipation: Array.from(stateMap.entries())
      .map(([stateName, d]) => ({ stateName, aspirantsCount: d.count, totalHours: Number((d.seconds / 3600).toFixed(2)) }))
      .sort((a, b) => b.aspirantsCount - a.aspirantsCount),
    myPrivacy: pRow
      ? { showOnLeaderboard: Boolean(pRow.show_on_leaderboard), displayAlias: pRow.display_alias || '', stateName: pRow.state_name || '' }
      : { showOnLeaderboard: true, displayAlias: '', stateName: '' },
  };
}

export async function updateStudentPrivacy(
  studentId: string,
  payload: { showOnLeaderboard: boolean; displayAlias: string; stateName: string }
): Promise<void> {
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    store.privacy[studentId] = {
      showOnLeaderboard: Boolean(payload.showOnLeaderboard),
      displayAlias: String(payload.displayAlias || '').slice(0, 60),
      stateName: String(payload.stateName || '').slice(0, 60),
    };
    saveLocal();
    return;
  }
  await ensureStudyVerseSchema();
  await getPool().query(
    `INSERT INTO public.studyverse_student_privacy (student_id, show_on_leaderboard, display_alias, state_name, updated_at)
     VALUES ($1,$2,$3,$4,now())
     ON CONFLICT (student_id) DO UPDATE SET
       show_on_leaderboard = EXCLUDED.show_on_leaderboard,
       display_alias = EXCLUDED.display_alias,
       state_name = EXCLUDED.state_name,
       updated_at = now()`,
    [studentId, Boolean(payload.showOnLeaderboard), String(payload.displayAlias || '').slice(0, 60), String(payload.stateName || '').slice(0, 60)]
  );
}

export async function getRoomAnalytics(roomId: string): Promise<RoomAnalyticsData | null> {
  const { rooms } = await listRoomsWithStats(true);
  const room = rooms.find((r) => r.id === roomId);
  if (!room) return null;
  const liveParticipants = await getRoomParticipants(roomId);
  const istNow = getIstNow();
  const todayDate = new Date(`${istNow.dateIst}T00:00:00+05:30`);

  let history: StudySessionRecord[] = [];
  let nameMap = new Map<string, string>();

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    history = store.sessionHistory.filter((h) => h.roomId === roomId);
    for (const h of history) {
      const alias = store.privacy[h.studentId]?.displayAlias?.trim();
      nameMap.set(h.studentId, alias || `Aspirant ${h.studentId.slice(-4)}`);
    }
  } else {
    await ensureStudyVerseSchema();
    const res = await getPool().query(
      `SELECT h.*, COALESCE(NULLIF(priv.display_alias, ''), asp.name, 'Aspirant') AS display_name
       FROM public.studyverse_session_history h
       LEFT JOIN public.studyverse_student_privacy priv ON priv.student_id = h.student_id
       LEFT JOIN public.aspirants asp ON asp.id = h.student_id
       WHERE h.room_id = $1 ORDER BY h.ended_at DESC LIMIT 1000`,
      [roomId]
    );
    history = res.rows.map(mapSessionHistoryRow);
    for (const r of res.rows) nameMap.set(r.student_id, r.display_name || 'Aspirant');
  }

  const distinctStudents = new Set(history.map((h) => h.studentId));
  for (const lp of liveParticipants) distinctStudents.add(lp.studentId);

  const totalSec = history.reduce((acc, h) => acc + h.durationSeconds, 0);
  const avgMin = history.length > 0 ? Math.round(totalSec / history.length / 60) : 0;

  const dayMap = new Map<string, { students: Set<string>; seconds: number }>();
  const subjectMap = new Map<string, number>();
  for (const h of history) {
    const d = dayMap.get(h.sessionDateIst) || { students: new Set(), seconds: 0 };
    d.students.add(h.studentId);
    d.seconds += h.durationSeconds;
    dayMap.set(h.sessionDateIst, d);
    subjectMap.set(h.subject, (subjectMap.get(h.subject) || 0) + Math.round(h.durationSeconds / 60));
  }

  const dailyParticipation: RoomAnalyticsData['dailyParticipation'] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(todayDate.getTime() - i * 86400000);
    const dateIst = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' });
    const entry = dayMap.get(dateIst);
    dailyParticipation.push({
      dateIst,
      label,
      participants: entry ? entry.students.size : 0,
      minutes: entry ? Math.round(entry.seconds / 60) : 0,
    });
  }

  const weeklyParticipation: RoomAnalyticsData['weeklyParticipation'] = [];
  for (let w = 3; w >= 0; w--) {
    const startMs = todayDate.getTime() - (w * 7 + 6) * 86400000;
    const endMs = todayDate.getTime() - w * 7 * 86400000;
    const wStudents = new Set<string>();
    let wSec = 0;
    for (const h of history) {
      const ms = new Date(`${h.sessionDateIst}T00:00:00+05:30`).getTime();
      if (ms >= startMs && ms <= endMs) {
        wStudents.add(h.studentId);
        wSec += h.durationSeconds;
      }
    }
    weeklyParticipation.push({
      weekLabel: w === 0 ? 'This Week' : `${w}w ago`,
      participants: wStudents.size,
      hours: Number((wSec / 3600).toFixed(2)),
    });
  }

  const subTotal = Array.from(subjectMap.values()).reduce((a, b) => a + b, 0) || 1;
  const subjectDistribution = Array.from(subjectMap.entries())
    .map(([subject, minutes]) => ({
      subject,
      minutes,
      percentage: Math.round((minutes / subTotal) * 100),
    }))
    .sort((a, b) => b.minutes - a.minutes);

  return {
    room,
    totalParticipantsAllTime: distinctStudents.size,
    currentActiveParticipants: liveParticipants.length,
    totalStudyHours: Number((totalSec / 3600).toFixed(2)),
    averageSessionMinutes: avgMin,
    dailyParticipation,
    weeklyParticipation,
    subjectDistribution,
    recentActivity: history.slice(0, 15).map((h) => ({
      id: h.id,
      displayName: nameMap.get(h.studentId) || 'Aspirant',
      subject: h.subject,
      durationMinutes: Math.max(1, Math.round(h.durationSeconds / 60)),
      endedAt: h.endedAt,
    })),
    liveParticipants,
  };
}

// =========================================================================
// ADMIN MANAGEMENT OPERATIONS
// =========================================================================

export async function getAdminStudyVerseBundle() {
  const settings = await getSettings();
  const { rooms, communityStats } = await listRoomsWithStats(true);

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    return {
      settings,
      rooms,
      communityStats,
      activeParticipants: store.activeSessions.map((s) => ({
        sessionId: s.id,
        roomId: s.roomId,
        roomName: s.roomName,
        studentId: s.studentId,
        displayName: s.displayName,
        subject: s.subject,
        activityMode: s.activityMode,
        startedAt: s.startedAt,
      })),
      motivations: store.motivations,
      badges: store.badges,
      announcements: store.announcements,
      reports: store.reports,
      recentMessages: store.chatMessages.filter((m) => !m.isDeleted && m.messageType === 'text').slice(-50).reverse(),
      totalHistoricalHours: Number(
        (store.sessionHistory.reduce((acc, h) => acc + h.durationSeconds, 0) / 3600).toFixed(2)
      ),
      totalSessionsCompleted: store.sessionHistory.length,
    };
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  const [actRes, motRes, badRes, annRes, repRes, msgRes, totRes] = await Promise.all([
    p.query(
      `SELECT a.*, r.name AS room_name FROM public.studyverse_active_sessions a
       LEFT JOIN public.studyverse_rooms r ON r.id = a.room_id ORDER BY a.started_at DESC`
    ),
    p.query(`SELECT * FROM public.studyverse_daily_motivations ORDER BY created_at DESC`),
    p.query(`SELECT * FROM public.studyverse_badges ORDER BY target_value ASC`),
    p.query(`SELECT * FROM public.studyverse_announcements ORDER BY created_at DESC`),
    p.query(
      `SELECT rep.*, r.name AS room_name, msg.content AS message_content, msg.sender_id AS message_sender_id, msg.sender_name AS message_sender_name
       FROM public.studyverse_chat_moderation rep
       LEFT JOIN public.studyverse_rooms r ON r.id = rep.room_id
       LEFT JOIN public.studyverse_chat_messages msg ON msg.id = rep.message_id
       WHERE rep.message_id IS NOT NULL
       ORDER BY rep.created_at DESC LIMIT 100`
    ),
    p.query(
      `SELECT * FROM public.studyverse_chat_messages WHERE is_deleted = false AND message_type = 'text' ORDER BY created_at DESC LIMIT 50`
    ),
    p.query(`SELECT COUNT(*)::int AS cnt, COALESCE(SUM(duration_seconds), 0)::bigint AS sec FROM public.studyverse_session_history`),
  ]);

  return {
    settings,
    rooms,
    communityStats,
    activeParticipants: actRes.rows.map((r) => ({
      sessionId: r.id,
      roomId: r.room_id,
      roomName: r.room_name || 'Room',
      studentId: r.student_id,
      displayName: r.display_name || 'Aspirant',
      subject: r.subject || 'Polity',
      activityMode: r.activity_mode || 'reading',
      startedAt: new Date(r.started_at).toISOString(),
    })),
    motivations: motRes.rows.map((m) => ({
      id: m.id,
      title: m.title,
      quote: m.quote,
      author: m.author || '',
      theme: m.theme || 'Discipline',
      imageUrl: m.image_url || '/assets/studyverse/motivation-1.svg',
      scheduledDateIst: m.scheduled_date_ist || null,
      isActive: Boolean(m.is_active),
    })),
    badges: badRes.rows.map((b) => ({
      id: b.id,
      slug: b.slug,
      title: b.title,
      description: b.description,
      category: b.category,
      iconName: b.icon_name,
      targetValue: Number(b.target_value || 1),
      unit: b.unit,
      accentColor: b.accent_color,
      isActive: Boolean(b.is_active),
    })),
    announcements: annRes.rows.map((a) => ({
      id: a.id,
      title: a.title,
      message: a.message,
      badgeText: a.badge_text || 'STUDYVERSE',
      isActive: Boolean(a.is_active),
      createdAt: new Date(a.created_at).toISOString(),
    })),
    reports: repRes.rows.map((r) => ({
      id: r.id,
      roomId: r.room_id,
      roomName: r.room_name || 'Room',
      messageId: r.message_id,
      messageContent: r.message_content || '',
      messageSenderId: r.message_sender_id || '',
      messageSenderName: r.message_sender_name || '',
      reporterId: r.reporter_id || '',
      reporterName: r.reporter_name || '',
      reason: r.reason || '',
      status: r.status || 'open',
      adminNote: r.admin_note || '',
      createdAt: new Date(r.created_at).toISOString(),
    })),
    recentMessages: msgRes.rows.map((m) => ({
      id: m.id,
      roomId: m.room_id,
      senderId: m.sender_id,
      senderName: m.sender_name,
      senderRole: m.sender_role,
      messageType: m.message_type,
      content: m.content,
      reactions: [],
      createdAt: new Date(m.created_at).toISOString(),
    })),
    totalHistoricalHours: Number((Number(totRes.rows[0]?.sec || 0) / 3600).toFixed(2)),
    totalSessionsCompleted: Number(totRes.rows[0]?.cnt || 0),
  };
}

export async function adminUpdateSettings(patch: Partial<StudyVerseSettings>): Promise<StudyVerseSettings> {
  const current = await getSettings();
  const merged: StudyVerseSettings = {
    ...current,
    ...patch,
    planPermissions: {
      ...current.planPermissions,
      ...(patch.planPermissions || {}),
    },
  };
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    store.settings = merged;
    saveLocal();
    return merged;
  }
  await ensureStudyVerseSchema();
  await getPool().query(
    `UPDATE public.studyverse_settings
     SET module_enabled = $1,
         maintenance_message = $2,
         inactivity_timeout_minutes = $3,
         max_session_hours_per_entry = $4,
         leaderboard_enabled = $5,
         public_chat_enabled = $6,
         chat_rate_limit_seconds = $7,
         plan_permissions_json = $8::jsonb,
         updated_at = now()
     WHERE id = 'default'`,
    [
      merged.moduleEnabled,
      merged.maintenanceMessage,
      merged.inactivityTimeoutMinutes,
      merged.maxSessionHoursPerEntry,
      merged.leaderboardEnabled,
      merged.publicChatEnabled,
      merged.chatRateLimitSeconds,
      JSON.stringify(merged.planPermissions),
    ]
  );
  return merged;
}

export async function adminSaveRoom(input: Partial<StudyRoom> & { id?: string }): Promise<StudyRoom> {
  const startHm = input.startTimeIst || '06:00';
  const endHm = input.endTimeIst || '08:00';
  const crossesMidnight = parseHm(startHm) > parseHm(endHm);
  const scheduleLabel = `${formatHm12(startHm)} – ${formatHm12(endHm)} IST`;
  const id = input.id || genSvId('sv-room');
  const slug =
    input.slug ||
    String(input.name || 'study-room')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || id;

  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const idx = store.rooms.findIndex((r) => r.id === id);
    const nextRow = {
      id,
      slug,
      roomOrder: Number(input.roomOrder ?? (idx >= 0 ? store.rooms[idx].roomOrder : store.rooms.length + 1)),
      name: String(input.name || 'Study Room'),
      tagline: String(input.tagline || ''),
      description: String(input.description || ''),
      startTimeIst: startHm,
      endTimeIst: endHm,
      scheduleLabel,
      artworkUrl: String(input.artworkUrl || '/assets/studyverse/room-captain-studyforce.svg'),
      accentGradient: String(input.accentGradient || 'from-sky-50 to-cyan-50'),
      themeColor: String(input.themeColor || '#0284C7'),
      iconName: String(input.iconName || 'BookOpen'),
      crossesMidnight,
      isDefault: idx >= 0 ? store.rooms[idx].isDefault : false,
      isEnabled: input.isEnabled !== undefined ? Boolean(input.isEnabled) : true,
      maxCapacity: Number(input.maxCapacity || 500),
      totalCompletedHours: idx >= 0 ? store.rooms[idx].totalCompletedHours : 0,
    };
    if (idx >= 0) store.rooms[idx] = nextRow;
    else store.rooms.push(nextRow);
    saveLocal();
    return {
      ...nextRow,
      status: computeRoomIstStatus(nextRow.startTimeIst, nextRow.endTimeIst),
      liveParticipantCount: store.activeSessions.filter((s) => s.roomId === id).length,
    };
  }

  await ensureStudyVerseSchema();
  const p = getPool();
  await p.query(
    `INSERT INTO public.studyverse_rooms
     (id, slug, room_order, name, tagline, description, start_time_ist, end_time_ist, schedule_label, artwork_url, accent_gradient, theme_color, icon_name, crosses_midnight, is_default, is_enabled, max_capacity)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,false,$15,$16)
     ON CONFLICT (id) DO UPDATE SET
       room_order = EXCLUDED.room_order,
       name = EXCLUDED.name,
       tagline = EXCLUDED.tagline,
       description = EXCLUDED.description,
       start_time_ist = EXCLUDED.start_time_ist,
       end_time_ist = EXCLUDED.end_time_ist,
       schedule_label = EXCLUDED.schedule_label,
       artwork_url = EXCLUDED.artwork_url,
       accent_gradient = EXCLUDED.accent_gradient,
       theme_color = EXCLUDED.theme_color,
       icon_name = EXCLUDED.icon_name,
       crosses_midnight = EXCLUDED.crosses_midnight,
       is_enabled = EXCLUDED.is_enabled,
       max_capacity = EXCLUDED.max_capacity,
       updated_at = now()`,
    [
      id,
      slug,
      Number(input.roomOrder || 9),
      String(input.name || 'Study Room'),
      String(input.tagline || ''),
      String(input.description || ''),
      startHm,
      endHm,
      scheduleLabel,
      String(input.artworkUrl || '/assets/studyverse/room-captain-studyforce.svg'),
      String(input.accentGradient || 'from-sky-50 to-cyan-50'),
      String(input.themeColor || '#0284C7'),
      String(input.iconName || 'BookOpen'),
      crossesMidnight,
      input.isEnabled !== undefined ? Boolean(input.isEnabled) : true,
      Number(input.maxCapacity || 500),
    ]
  );
  const { rooms } = await listRoomsWithStats(true);
  return rooms.find((r) => r.id === id)!;
}

export async function adminDeleteRoom(roomId: string): Promise<void> {
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    store.rooms = store.rooms.filter((r) => r.id !== roomId);
    saveLocal();
    return;
  }
  await ensureStudyVerseSchema();
  await getPool().query(`DELETE FROM public.studyverse_rooms WHERE id = $1`, [roomId]);
}

export async function adminSaveMotivation(input: Partial<DailyMotivationItem>): Promise<DailyMotivationItem> {
  const item: DailyMotivationItem = {
    id: input.id || genSvId('sv-mot'),
    title: String(input.title || 'Daily Focus'),
    quote: String(input.quote || '').trim(),
    author: String(input.author || 'Notutorr StudyVerse'),
    theme: (input.theme as DailyMotivationItem['theme']) || 'Discipline',
    imageUrl: String(input.imageUrl || '/assets/studyverse/motivation-1.svg'),
    scheduledDateIst: input.scheduledDateIst || null,
    isActive: input.isActive !== undefined ? Boolean(input.isActive) : true,
  };
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const idx = store.motivations.findIndex((m) => m.id === item.id);
    if (idx >= 0) store.motivations[idx] = item;
    else store.motivations.unshift(item);
    saveLocal();
    return item;
  }
  await ensureStudyVerseSchema();
  await getPool().query(
    `INSERT INTO public.studyverse_daily_motivations (id, title, quote, author, theme, image_url, scheduled_date_ist, is_active)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     ON CONFLICT (id) DO UPDATE SET
       title = EXCLUDED.title,
       quote = EXCLUDED.quote,
       author = EXCLUDED.author,
       theme = EXCLUDED.theme,
       image_url = EXCLUDED.image_url,
       scheduled_date_ist = EXCLUDED.scheduled_date_ist,
       is_active = EXCLUDED.is_active`,
    [item.id, item.title, item.quote, item.author, item.theme, item.imageUrl, item.scheduledDateIst, item.isActive]
  );
  return item;
}

export async function adminDeleteMotivation(id: string): Promise<void> {
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    store.motivations = store.motivations.filter((m) => m.id !== id);
    saveLocal();
    return;
  }
  await ensureStudyVerseSchema();
  await getPool().query(`DELETE FROM public.studyverse_daily_motivations WHERE id = $1`, [id]);
}

export async function adminSaveBadge(input: {
  id?: string;
  slug?: string;
  title: string;
  description: string;
  category: AchievementBadge['category'];
  iconName: string;
  targetValue: number;
  unit: string;
  accentColor: string;
}): Promise<void> {
  const id = input.id || genSvId('sv-badge');
  const slug =
    input.slug ||
    input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const idx = store.badges.findIndex((b) => b.id === id);
    const next = {
      id,
      slug,
      title: input.title,
      description: input.description,
      category: input.category,
      iconName: input.iconName,
      targetValue: Number(input.targetValue || 1),
      unit: input.unit || 'hours',
      accentColor: input.accentColor || '#0284C7',
    };
    if (idx >= 0) store.badges[idx] = next;
    else store.badges.push(next);
    saveLocal();
    return;
  }
  await ensureStudyVerseSchema();
  await getPool().query(
    `INSERT INTO public.studyverse_badges (id, slug, title, description, category, icon_name, target_value, unit, accent_color, is_active)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true)
     ON CONFLICT (id) DO UPDATE SET
       title = EXCLUDED.title,
       description = EXCLUDED.description,
       category = EXCLUDED.category,
       icon_name = EXCLUDED.icon_name,
       target_value = EXCLUDED.target_value,
       unit = EXCLUDED.unit,
       accent_color = EXCLUDED.accent_color`,
    [id, slug, input.title, input.description, input.category, input.iconName, Number(input.targetValue || 1), input.unit || 'hours', input.accentColor || '#0284C7']
  );
}

export async function adminModerateMessage(messageId: string, action: 'delete' | 'pin' | 'unpin'): Promise<string | null> {
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const msg = store.chatMessages.find((m) => m.id === messageId);
    if (!msg) return null;
    if (action === 'delete') msg.isDeleted = true;
    else if (action === 'pin') msg.isPinned = true;
    else msg.isPinned = false;
    saveLocal();
    return msg.roomId;
  }
  await ensureStudyVerseSchema();
  const p = getPool();
  const colSql = action === 'delete' ? `is_deleted = true` : action === 'pin' ? `is_pinned = true` : `is_pinned = false`;
  const res = await p.query(`UPDATE public.studyverse_chat_messages SET ${colSql} WHERE id = $1 RETURNING room_id`, [messageId]);
  return res.rows[0]?.room_id || null;
}

export async function adminResolveReport(reportId: string, status: 'resolved' | 'dismissed', adminNote = '', deleteMessage = false): Promise<string | null> {
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const rep = store.reports.find((r) => r.id === reportId);
    if (!rep) return null;
    rep.status = status;
    rep.adminNote = adminNote;
    if (deleteMessage) {
      const msg = store.chatMessages.find((m) => m.id === rep.messageId);
      if (msg) msg.isDeleted = true;
    }
    saveLocal();
    return rep.roomId;
  }
  await ensureStudyVerseSchema();
  const p = getPool();
  const res = await p.query(
    `UPDATE public.studyverse_chat_moderation SET status = $2, admin_note = $3 WHERE id = $1 RETURNING room_id, message_id`,
    [reportId, status, adminNote]
  );
  const row = res.rows[0];
  if (deleteMessage && row?.message_id) {
    await p.query(`UPDATE public.studyverse_chat_messages SET is_deleted = true WHERE id = $1`, [row.message_id]);
  }
  return row?.room_id || null;
}

export async function adminSaveAnnouncement(input: Partial<StudyVerseAnnouncement>): Promise<StudyVerseAnnouncement> {
  const ann: StudyVerseAnnouncement = {
    id: input.id || genSvId('sv-ann'),
    title: String(input.title || 'Announcement'),
    message: String(input.message || '').trim(),
    badgeText: String(input.badgeText || 'STUDYVERSE'),
    isActive: input.isActive !== undefined ? Boolean(input.isActive) : true,
    createdAt: new Date().toISOString(),
  };
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const idx = store.announcements.findIndex((a) => a.id === ann.id);
    if (idx >= 0) store.announcements[idx] = ann;
    else store.announcements.unshift(ann);
    saveLocal();
    return ann;
  }
  await ensureStudyVerseSchema();
  await getPool().query(
    `INSERT INTO public.studyverse_announcements (id, title, message, badge_text, is_active)
     VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, message = EXCLUDED.message, badge_text = EXCLUDED.badge_text, is_active = EXCLUDED.is_active`,
    [ann.id, ann.title, ann.message, ann.badgeText, ann.isActive]
  );
  return ann;
}

export async function adminKickParticipant(sessionId: string): Promise<string | null> {
  if (!isPostgresEnabled()) {
    const store = loadLocal();
    const idx = store.activeSessions.findIndex((s) => s.id === sessionId);
    if (idx < 0) return null;
    const roomId = store.activeSessions[idx].roomId;
    store.activeSessions.splice(idx, 1);
    saveLocal();
    return roomId;
  }
  await ensureStudyVerseSchema();
  const res = await getPool().query(`DELETE FROM public.studyverse_active_sessions WHERE id = $1 RETURNING room_id`, [sessionId]);
  return res.rows[0]?.room_id || null;
}
