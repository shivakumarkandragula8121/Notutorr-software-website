import crypto from 'crypto';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { db } from '../database/db';
import type {
  FocusSessionPhase,
  FocusSessionRecord,
  FocusTimerAdminConfig,
  FocusTimerDailySummary,
  FocusTimerDurationLimits,
  FocusTimerPreset,
  FocusTimerSettings,
} from '../../types/focusTimer';

export const DEFAULT_TIMER_PRESETS: FocusTimerPreset[] = [
  {
    id: 'preset-25-5',
    label: '25 min Study / 5 min Break',
    studyMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    sessionsBeforeLongBreak: 4,
    isPublished: true,
    isSystemDefault: true,
  },
  {
    id: 'preset-50-10',
    label: '50 min Study / 10 min Break',
    studyMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
    sessionsBeforeLongBreak: 4,
    isPublished: true,
    isSystemDefault: true,
  },
  {
    id: 'preset-90-15',
    label: '90 min Study / 15 min Break',
    studyMinutes: 90,
    shortBreakMinutes: 15,
    longBreakMinutes: 30,
    sessionsBeforeLongBreak: 3,
    isPublished: true,
    isSystemDefault: true,
  },
];

export const DEFAULT_FOCUS_SETTINGS: FocusTimerSettings = {
  studyHours: 0,
  studyMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
  totalSessions: 4,
  isIndefinite: false,
  autoTransition: true,
  soundEnabled: true,
  browserNotificationsEnabled: false,
  activePresetId: 'preset-25-5',
};

export const DEFAULT_DURATION_LIMITS: FocusTimerDurationLimits = {
  minStudyMinutes: 1,
  maxStudyMinutes: 359, // up to 5 hours 59 minutes
  minShortBreakMinutes: 1,
  maxShortBreakMinutes: 30,
  minLongBreakMinutes: 1,
  maxLongBreakMinutes: 60,
};

export const DEFAULT_FOCUS_ADMIN_CONFIG: FocusTimerAdminConfig = {
  id: 'default',
  isEnabled: true,
  allowStudentCustomization: true,
  defaultSettings: DEFAULT_FOCUS_SETTINGS,
  durationLimits: DEFAULT_DURATION_LIMITS,
  presets: DEFAULT_TIMER_PRESETS,
  updatedAt: new Date().toISOString(),
};

let focusSchemaEnsured = false;
let focusSchemaPromise: Promise<void> | null = null;

export async function ensureFocusTimerSchema(): Promise<void> {
  if (focusSchemaEnsured || !isPostgresEnabled()) return;
  if (!focusSchemaPromise) {
    focusSchemaPromise = (async () => {
      try {
        await getPool().query(`
          CREATE TABLE IF NOT EXISTS focus_timer_admin_config (
            id TEXT PRIMARY KEY DEFAULT 'default',
            is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
            allow_student_customization BOOLEAN NOT NULL DEFAULT TRUE,
            default_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
            duration_limits JSONB NOT NULL DEFAULT '{}'::jsonb,
            presets JSONB NOT NULL DEFAULT '[]'::jsonb,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS focus_timer_user_settings (
            user_id TEXT PRIMARY KEY,
            study_duration_minutes INTEGER NOT NULL DEFAULT 25,
            short_break_minutes INTEGER NOT NULL DEFAULT 5,
            long_break_minutes INTEGER NOT NULL DEFAULT 15,
            sessions_before_long_break INTEGER NOT NULL DEFAULT 4,
            total_sessions INTEGER DEFAULT 4,
            is_indefinite BOOLEAN NOT NULL DEFAULT FALSE,
            auto_transition BOOLEAN NOT NULL DEFAULT TRUE,
            sound_enabled BOOLEAN NOT NULL DEFAULT TRUE,
            browser_notifications_enabled BOOLEAN NOT NULL DEFAULT FALSE,
            active_preset_id TEXT DEFAULT 'preset-25-5',
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS focus_timer_sessions (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            session_type TEXT NOT NULL,
            started_at TIMESTAMPTZ NOT NULL,
            ended_at TIMESTAMPTZ NOT NULL,
            actual_focused_seconds INTEGER NOT NULL DEFAULT 0,
            completion_status TEXT NOT NULL DEFAULT 'completed',
            session_date DATE NOT NULL DEFAULT CURRENT_DATE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );

          CREATE INDEX IF NOT EXISTS idx_focus_sessions_user_date
            ON focus_timer_sessions (user_id, session_date DESC, ended_at DESC);
        `);
        focusSchemaEnsured = true;
      } catch (err: any) {
        if (err?.code === '23505') {
          focusSchemaEnsured = true;
          return;
        }
        focusSchemaPromise = null;
        throw err;
      }
    })();
  }
  await focusSchemaPromise;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function sanitizeSettingsAgainstLimits(
  input: Partial<FocusTimerSettings>,
  limits: FocusTimerDurationLimits,
  fallback: FocusTimerSettings = DEFAULT_FOCUS_SETTINGS
): FocusTimerSettings {
  const merged = { ...fallback, ...input };
  const hours = clamp(Math.floor(Number(merged.studyHours ?? fallback.studyHours)), 0, 5);
  const rawMin = Math.floor(Number(merged.studyMinutes ?? fallback.studyMinutes));
  const mins = hours === 0 ? clamp(rawMin, 1, 59) : clamp(rawMin, 0, 59);
  const totalStudyMin = clamp(hours * 60 + mins, limits.minStudyMinutes, limits.maxStudyMinutes);

  const clampedHours = Math.floor(totalStudyMin / 60);
  const clampedMins = totalStudyMin % 60;

  return {
    studyHours: clampedHours,
    studyMinutes: clampedMins,
    shortBreakMinutes: clamp(
      Math.floor(Number(merged.shortBreakMinutes ?? fallback.shortBreakMinutes)),
      limits.minShortBreakMinutes,
      limits.maxShortBreakMinutes
    ),
    longBreakMinutes: clamp(
      Math.floor(Number(merged.longBreakMinutes ?? fallback.longBreakMinutes)),
      limits.minLongBreakMinutes,
      limits.maxLongBreakMinutes
    ),
    sessionsBeforeLongBreak: clamp(
      Math.floor(Number(merged.sessionsBeforeLongBreak ?? fallback.sessionsBeforeLongBreak)),
      2,
      6
    ),
    totalSessions: clamp(Math.floor(Number(merged.totalSessions ?? fallback.totalSessions)), 1, 24),
    isIndefinite: Boolean(merged.isIndefinite),
    autoTransition: merged.autoTransition !== false,
    soundEnabled: merged.soundEnabled !== false,
    browserNotificationsEnabled: Boolean(merged.browserNotificationsEnabled),
    activePresetId: String(merged.activePresetId || 'custom'),
  };
}

function mergeAdminConfig(raw?: Partial<FocusTimerAdminConfig> | null): FocusTimerAdminConfig {
  const limits: FocusTimerDurationLimits = {
    ...DEFAULT_DURATION_LIMITS,
    ...(raw?.durationLimits || {}),
  };
  limits.minStudyMinutes = clamp(Math.floor(Number(limits.minStudyMinutes || 1)), 1, 359);
  limits.maxStudyMinutes = clamp(Math.floor(Number(limits.maxStudyMinutes || 359)), limits.minStudyMinutes, 359);
  limits.minShortBreakMinutes = clamp(Math.floor(Number(limits.minShortBreakMinutes || 1)), 1, 30);
  limits.maxShortBreakMinutes = clamp(
    Math.floor(Number(limits.maxShortBreakMinutes || 30)),
    limits.minShortBreakMinutes,
    30
  );
  limits.minLongBreakMinutes = clamp(Math.floor(Number(limits.minLongBreakMinutes || 1)), 1, 60);
  limits.maxLongBreakMinutes = clamp(
    Math.floor(Number(limits.maxLongBreakMinutes || 60)),
    limits.minLongBreakMinutes,
    60
  );

  const presets = Array.isArray(raw?.presets) && raw.presets.length > 0
    ? raw.presets.map((p) => ({
        id: String(p.id || `preset-${crypto.randomUUID().slice(0, 8)}`),
        label: String(p.label || 'Custom Focus'),
        studyMinutes: clamp(Math.floor(Number(p.studyMinutes || 25)), 1, 359),
        shortBreakMinutes: clamp(Math.floor(Number(p.shortBreakMinutes || 5)), 1, 30),
        longBreakMinutes: clamp(Math.floor(Number(p.longBreakMinutes || 15)), 1, 60),
        sessionsBeforeLongBreak: clamp(Math.floor(Number(p.sessionsBeforeLongBreak || 4)), 2, 6),
        isPublished: p.isPublished !== false,
        isSystemDefault: Boolean(p.isSystemDefault),
      }))
    : DEFAULT_TIMER_PRESETS;

  return {
    id: 'default',
    isEnabled: raw?.isEnabled !== false,
    allowStudentCustomization: raw?.allowStudentCustomization !== false,
    defaultSettings: sanitizeSettingsAgainstLimits(raw?.defaultSettings || {}, limits, DEFAULT_FOCUS_SETTINGS),
    durationLimits: limits,
    presets,
    updatedAt: raw?.updatedAt || new Date().toISOString(),
  };
}

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export const focusTimerStore = {
  async getAdminConfig(): Promise<FocusTimerAdminConfig> {
    if (!isPostgresEnabled()) {
      return mergeAdminConfig((db.get() as any)?.focusTimerAdminConfig);
    }
    await ensureFocusTimerSchema();
    const res = await getPool().query('SELECT * FROM focus_timer_admin_config WHERE id = $1 LIMIT 1', ['default']);
    if (!res.rows[0]) {
      const merged = mergeAdminConfig((db.get() as any)?.focusTimerAdminConfig);
      await this.saveAdminConfig(merged);
      return merged;
    }
    const r = res.rows[0];
    return mergeAdminConfig({
      id: r.id,
      isEnabled: r.is_enabled,
      allowStudentCustomization: r.allow_student_customization,
      defaultSettings: r.default_settings,
      durationLimits: r.duration_limits,
      presets: r.presets,
      updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
    });
  },

  async saveAdminConfig(patch: Partial<FocusTimerAdminConfig>): Promise<FocusTimerAdminConfig> {
    const existing = await this.getAdminConfig();
    const next = mergeAdminConfig({
      ...existing,
      ...patch,
      durationLimits: {
        ...existing.durationLimits,
        ...(patch.durationLimits || {}),
      },
      defaultSettings: {
        ...existing.defaultSettings,
        ...(patch.defaultSettings || {}),
      },
      presets: patch.presets ?? existing.presets,
      updatedAt: new Date().toISOString(),
    });

    db.update((draft: any) => {
      draft.focusTimerAdminConfig = next;
    });

    if (isPostgresEnabled()) {
      await ensureFocusTimerSchema();
      await getPool().query(
        `INSERT INTO focus_timer_admin_config
           (id, is_enabled, allow_student_customization, default_settings, duration_limits, presets, updated_at)
         VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb,NOW())
         ON CONFLICT (id) DO UPDATE SET
           is_enabled = EXCLUDED.is_enabled,
           allow_student_customization = EXCLUDED.allow_student_customization,
           default_settings = EXCLUDED.default_settings,
           duration_limits = EXCLUDED.duration_limits,
           presets = EXCLUDED.presets,
           updated_at = NOW()`,
        [
          'default',
          next.isEnabled,
          next.allowStudentCustomization,
          JSON.stringify(next.defaultSettings),
          JSON.stringify(next.durationLimits),
          JSON.stringify(next.presets),
        ]
      );
    }

    return next;
  },

  async resetAdminConfigToDefaults(): Promise<FocusTimerAdminConfig> {
    return this.saveAdminConfig({
      ...DEFAULT_FOCUS_ADMIN_CONFIG,
      updatedAt: new Date().toISOString(),
    });
  },

  async getUserSettings(userId: string): Promise<FocusTimerSettings> {
    const adminCfg = await this.getAdminConfig();
    if (!adminCfg.allowStudentCustomization) {
      return adminCfg.defaultSettings;
    }

    if (!isPostgresEnabled()) {
      const map = (db.get() as any)?.focusTimerUserSettings || {};
      const saved = map[userId];
      if (!saved) return adminCfg.defaultSettings;
      return sanitizeSettingsAgainstLimits(saved, adminCfg.durationLimits, adminCfg.defaultSettings);
    }

    await ensureFocusTimerSchema();
    const res = await getPool().query(
      'SELECT * FROM focus_timer_user_settings WHERE user_id = $1 LIMIT 1',
      [userId]
    );
    if (!res.rows[0]) {
      return adminCfg.defaultSettings;
    }
    const r = res.rows[0];
    const totalStudyMin = Number(r.study_duration_minutes || 25);
    return sanitizeSettingsAgainstLimits(
      {
        studyHours: Math.floor(totalStudyMin / 60),
        studyMinutes: totalStudyMin % 60,
        shortBreakMinutes: Number(r.short_break_minutes || 5),
        longBreakMinutes: Number(r.long_break_minutes || 15),
        sessionsBeforeLongBreak: Number(r.sessions_before_long_break || 4),
        totalSessions: Number(r.total_sessions || 4),
        isIndefinite: Boolean(r.is_indefinite),
        autoTransition: r.auto_transition !== false,
        soundEnabled: r.sound_enabled !== false,
        browserNotificationsEnabled: Boolean(r.browser_notifications_enabled),
        activePresetId: String(r.active_preset_id || 'custom'),
      },
      adminCfg.durationLimits,
      adminCfg.defaultSettings
    );
  },

  async saveUserSettings(userId: string, input: Partial<FocusTimerSettings>): Promise<FocusTimerSettings> {
    const adminCfg = await this.getAdminConfig();
    if (!adminCfg.allowStudentCustomization) {
      throw new Error('Timer customization is currently disabled by administrator.');
    }

    const existing = await this.getUserSettings(userId);
    const clean = sanitizeSettingsAgainstLimits(input, adminCfg.durationLimits, existing);
    const totalStudyMin = clean.studyHours * 60 + clean.studyMinutes;

    db.update((draft: any) => {
      if (!draft.focusTimerUserSettings) draft.focusTimerUserSettings = {};
      draft.focusTimerUserSettings[userId] = clean;
    });

    if (isPostgresEnabled()) {
      await ensureFocusTimerSchema();
      await getPool().query(
        `INSERT INTO focus_timer_user_settings
           (user_id, study_duration_minutes, short_break_minutes, long_break_minutes,
            sessions_before_long_break, total_sessions, is_indefinite, auto_transition,
            sound_enabled, browser_notifications_enabled, active_preset_id, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW())
         ON CONFLICT (user_id) DO UPDATE SET
           study_duration_minutes = EXCLUDED.study_duration_minutes,
           short_break_minutes = EXCLUDED.short_break_minutes,
           long_break_minutes = EXCLUDED.long_break_minutes,
           sessions_before_long_break = EXCLUDED.sessions_before_long_break,
           total_sessions = EXCLUDED.total_sessions,
           is_indefinite = EXCLUDED.is_indefinite,
           auto_transition = EXCLUDED.auto_transition,
           sound_enabled = EXCLUDED.sound_enabled,
           browser_notifications_enabled = EXCLUDED.browser_notifications_enabled,
           active_preset_id = EXCLUDED.active_preset_id,
           updated_at = NOW()`,
        [
          userId,
          totalStudyMin,
          clean.shortBreakMinutes,
          clean.longBreakMinutes,
          clean.sessionsBeforeLongBreak,
          clean.totalSessions,
          clean.isIndefinite,
          clean.autoTransition,
          clean.soundEnabled,
          clean.browserNotificationsEnabled,
          clean.activePresetId,
        ]
      );
    }

    return clean;
  },

  async recordSession(entry: {
    userId: string;
    sessionType: FocusSessionPhase;
    startedAt: string;
    endedAt: string;
    actualFocusedSeconds: number;
    completionStatus: 'completed' | 'skipped';
  }): Promise<FocusSessionRecord> {
    const id = `fs-${crypto.randomUUID()}`;
    const endedIso = entry.endedAt || new Date().toISOString();
    const sessionDate = endedIso.slice(0, 10);
    const record: FocusSessionRecord = {
      id,
      userId: entry.userId,
      sessionType: entry.sessionType,
      startedAt: entry.startedAt || endedIso,
      endedAt: endedIso,
      actualFocusedSeconds: Math.max(0, Math.round(Number(entry.actualFocusedSeconds || 0))),
      completionStatus: entry.completionStatus === 'skipped' ? 'skipped' : 'completed',
      sessionDate,
    };

    db.update((draft: any) => {
      if (!Array.isArray(draft.focusTimerSessions)) draft.focusTimerSessions = [];
      draft.focusTimerSessions.unshift(record);
      draft.focusTimerSessions = draft.focusTimerSessions.slice(0, 500);
    });

    if (isPostgresEnabled()) {
      await ensureFocusTimerSchema();
      await getPool().query(
        `INSERT INTO focus_timer_sessions
           (id, user_id, session_type, started_at, ended_at, actual_focused_seconds, completion_status, session_date)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          record.id,
          record.userId,
          record.sessionType,
          record.startedAt,
          record.endedAt,
          record.actualFocusedSeconds,
          record.completionStatus,
          record.sessionDate,
        ]
      );
    }

    return record;
  },

  async getUserStatsAndHistory(userId: string): Promise<{
    summary: FocusTimerDailySummary;
    recentHistory: FocusSessionRecord[];
  }> {
    const today = getTodayDateString();
    let rows: FocusSessionRecord[] = [];

    if (!isPostgresEnabled()) {
      rows = ((db.get() as any)?.focusTimerSessions || []).filter(
        (r: FocusSessionRecord) => r.userId === userId
      );
    } else {
      await ensureFocusTimerSchema();
      const res = await getPool().query(
        `SELECT id, user_id, session_type, started_at, ended_at, actual_focused_seconds, completion_status,
                TO_CHAR(session_date, 'YYYY-MM-DD') AS session_date_str
         FROM focus_timer_sessions
         WHERE user_id = $1
         ORDER BY ended_at DESC
         LIMIT 100`,
        [userId]
      );
      rows = res.rows.map((r) => ({
        id: r.id,
        userId: r.user_id,
        sessionType: r.session_type as FocusSessionPhase,
        startedAt: r.started_at ? new Date(r.started_at).toISOString() : '',
        endedAt: r.ended_at ? new Date(r.ended_at).toISOString() : '',
        actualFocusedSeconds: Number(r.actual_focused_seconds || 0),
        completionStatus: r.completion_status === 'skipped' ? 'skipped' : 'completed',
        sessionDate: r.session_date_str || String(r.ended_at || '').slice(0, 10),
      }));
    }

    let todayFocusedSeconds = 0;
    let todayCompletedSessions = 0;
    let todayBreaksTaken = 0;
    let totalFocusedSeconds = 0;
    let totalCompletedSessions = 0;
    let totalBreaksTaken = 0;

    for (const r of rows) {
      const isToday = r.sessionDate === today;
      if (r.sessionType === 'study') {
        totalFocusedSeconds += r.actualFocusedSeconds;
        if (r.completionStatus === 'completed') totalCompletedSessions++;
        if (isToday) {
          todayFocusedSeconds += r.actualFocusedSeconds;
          if (r.completionStatus === 'completed') todayCompletedSessions++;
        }
      } else {
        if (r.completionStatus === 'completed') {
          totalBreaksTaken++;
          if (isToday) todayBreaksTaken++;
        }
      }
    }

    return {
      summary: {
        todayFocusedSeconds,
        todayCompletedSessions,
        todayBreaksTaken,
        totalFocusedSeconds,
        totalCompletedSessions,
        totalBreaksTaken,
      },
      recentHistory: rows.slice(0, 25),
    };
  },
};
