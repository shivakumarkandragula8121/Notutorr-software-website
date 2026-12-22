import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';
import { getOptionalStudentId, isSafeMediaUrl, requireStudentAuth } from './studentAuthRouter';
import { requireAdminAuth } from '../middleware/adminAuth';

export const fiveAmClubRouter = Router();

// Enforce authenticated student token across all non-admin 5 AM Club routes
fiveAmClubRouter.use((req: Request, res: Response, next) => {
  if (req.path.startsWith('/admin')) {
    return requireAdminAuth(req, res, next);
  }
  return requireStudentAuth(req, res, next);
});

function genId(prefix: string): string {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
}

function getStudentId(req: Request): string {
  return (req as any).resolvedStudentId || (req as any).studentId || getOptionalStudentId(req);
}

// Resolve canonical aspirants.id (and ensure row exists) so FKs never fail for profile/admin/legacy IDs
fiveAmClubRouter.use(async (req: Request, _res: Response, next) => {
  if (req.path.startsWith('/admin') || !isPostgresEnabled()) return next();
  try {
    const rawId = (req as any).studentId || getOptionalStudentId(req);
    const email = String((req as any).studentEmail || '').trim();
    const p = getPool();
    const byId = await p.query(`SELECT id FROM public.aspirants WHERE id = $1 LIMIT 1`, [rawId]);
    if (byId.rows[0]) {
      (req as any).resolvedStudentId = byId.rows[0].id;
      return next();
    }
    if (email) {
      const byEmail = await p.query(`SELECT id FROM public.aspirants WHERE LOWER(email) = LOWER($1) LIMIT 1`, [email]);
      if (byEmail.rows[0]) {
        (req as any).resolvedStudentId = byEmail.rows[0].id;
        return next();
      }
    }
    const fallbackEmail = email || `${rawId}@notutorr.local`;
    const fallbackName = email ? email.split('@')[0] : 'Aspirant';
    await p.query(
      `INSERT INTO public.aspirants (id, name, phone, email) VALUES ($1, $2, '', $3) ON CONFLICT DO NOTHING`,
      [rawId, fallbackName, fallbackEmail]
    );
    (req as any).resolvedStudentId = rawId;
  } catch {
    // Non-blocking fallback
  }
  next();
});

function mapSettings(row: any) {
  if (!row) {
    return {
      id: 'default',
      moduleEnabled: true,
      pageVisibility: { dashboard: true, routine: true, revisionStudio: true, leaderboard: true, heroProject: true },
      navOrder: ['dashboard', 'routine', 'revision-studio', 'leaderboard', 'hero-project'],
      dashboardSections: { heroBanner: true, progressSummary: true, morningLeague: true, todaysMission: true, quickRevision: true, heroProjectBanner: true, wellnessPopup: true },
      heroRotationMode: 'active',
      wellnessEnabled: true,
      defaultRevisionIntervalMin: 40,
      defaultBreakDurationMin: 5,
      postRevisionReminderEnabled: true,
      spacedIntervalsDays: [1, 3, 7, 15, 30],
      missedRevisionPolicy: 'reschedule_next_day',
    };
  }
  return {
    id: row.id,
    moduleEnabled: Boolean(row.module_enabled),
    pageVisibility: row.page_visibility || {},
    navOrder: row.nav_order || ['dashboard', 'routine', 'revision-studio', 'leaderboard', 'hero-project'],
    dashboardSections: row.dashboard_sections || {},
    heroRotationMode: row.hero_rotation_mode || 'active',
    wellnessEnabled: Boolean(row.wellness_enabled),
    defaultRevisionIntervalMin: Number(row.default_revision_interval_min || 40),
    defaultBreakDurationMin: Number(row.default_break_duration_min || 5),
    postRevisionReminderEnabled: Boolean(row.post_revision_reminder_enabled),
    spacedIntervalsDays: Array.isArray(row.spaced_intervals_days) ? row.spaced_intervals_days : [1, 3, 7, 15, 30],
    missedRevisionPolicy: row.missed_revision_policy || 'reschedule_next_day',
  };
}

async function expireStaleCheckins() {
  const p = getPool();
  await p.query(`UPDATE public.club_checkins SET is_active = FALSE WHERE is_active = TRUE AND expires_at < NOW()`);
}

async function ensureStudentRecords(studentId: string) {
  const p = getPool();
  await p.query(
    `INSERT INTO public.club_hero_progress (student_id) VALUES ($1) ON CONFLICT (student_id) DO NOTHING`,
    [studentId]
  );
  await p.query(
    `INSERT INTO public.wellness_preferences (student_id) VALUES ($1) ON CONFLICT (student_id) DO NOTHING`,
    [studentId]
  );
}

async function markMissionCompleted(studentId: string, missionType: string, progressInc = 1) {
  const p = getPool();
  const missionsRes = await p.query(
    `SELECT id, target_count FROM public.club_daily_missions WHERE mission_type = $1 AND is_published = TRUE`,
    [missionType]
  );
  for (const m of missionsRes.rows) {
    const existing = await p.query(
      `SELECT id, progress_count, completed_at FROM public.club_mission_completions
       WHERE student_id = $1 AND mission_id = $2 AND completion_date = CURRENT_DATE`,
      [studentId, m.id]
    );
    const nextCount = (existing.rows[0]?.progress_count || 0) + progressInc;
    const isDone = nextCount >= Math.max(1, Number(m.target_count || 1));
    await p.query(
      `INSERT INTO public.club_mission_completions (id, student_id, mission_id, completion_date, progress_count, completed_at)
       VALUES ($1, $2, $3, CURRENT_DATE, $4, $5)
       ON CONFLICT (student_id, mission_id, completion_date)
       DO UPDATE SET progress_count = $4, completed_at = COALESCE(public.club_mission_completions.completed_at, $5)`,
      [genId('mc'), studentId, m.id, nextCount, isDone ? new Date().toISOString() : null]
    );
  }
}

async function recordAdminAudit(req: Request, action: string, targetType: string, targetId: string, details: any = {}) {
  try {
    const p = getPool();
    const actor = String((req as any).adminUser || 'admin');
    const role = String(req.headers['x-admin-role'] || 'Super Admin');
    await p.query(
      `INSERT INTO public.club_admin_audit_logs (id, admin_actor, admin_role, action, target_type, target_id, details_json)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
      [genId('caud'), actor, role, action, targetType, targetId, JSON.stringify(details)]
    );
  } catch {
    // Non-blocking audit log
  }
}

// ============================================================
// 1. STUDENT DASHBOARD
// ============================================================
fiveAmClubRouter.get('/dashboard', async (req: Request, res: Response) => {
  if (!isPostgresEnabled()) return res.status(503).json({ success: false, error: 'Database unavailable' });
  try {
    const studentId = getStudentId(req);
    const p = getPool();
    await expireStaleCheckins();
    await ensureStudentRecords(studentId);

    const [
      settingsRes,
      bannersRes,
      announcementsRes,
      squadsRes,
      liveCountsRes,
      memberCountsRes,
      membershipRes,
      checkinRes,
      missionsRes,
      completionsRes,
      heroProgRes,
      milestonesRes,
      wellnessActRes,
      wellnessCompRes,
      wellnessPrefRes,
      revStatsRes,
      dueSchedulesRes,
    ] = await Promise.all([
      p.query(`SELECT * FROM public.club_settings WHERE id = 'default' LIMIT 1`),
      p.query(`SELECT * FROM public.club_hero_banners WHERE is_active = TRUE ORDER BY display_order ASC, created_at DESC`),
      p.query(`SELECT id, title, message, priority FROM public.club_announcements WHERE is_active = TRUE AND (ends_at IS NULL OR ends_at > NOW()) ORDER BY created_at DESC LIMIT 5`),
      p.query(`SELECT * FROM public.club_squads WHERE is_active = TRUE ORDER BY display_order ASC`),
      p.query(`SELECT squad_id, COUNT(*)::int AS cnt FROM public.club_checkins WHERE checkin_date = CURRENT_DATE AND is_active = TRUE GROUP BY squad_id`),
      p.query(`SELECT squad_id, COUNT(*)::int AS cnt FROM public.club_memberships WHERE squad_id IS NOT NULL GROUP BY squad_id`),
      p.query(`SELECT * FROM public.club_memberships WHERE student_id = $1 LIMIT 1`, [studentId]),
      p.query(`SELECT * FROM public.club_checkins WHERE student_id = $1 AND checkin_date = CURRENT_DATE LIMIT 1`, [studentId]),
      p.query(`SELECT * FROM public.club_daily_missions WHERE is_published = TRUE ORDER BY display_order ASC`),
      p.query(`SELECT * FROM public.club_mission_completions WHERE student_id = $1 AND completion_date = CURRENT_DATE`, [studentId]),
      p.query(`SELECT * FROM public.club_hero_progress WHERE student_id = $1 LIMIT 1`, [studentId]),
      p.query(`SELECT * FROM public.club_hero_milestones ORDER BY days_required ASC`),
      p.query(`SELECT * FROM public.wellness_activities WHERE is_published = TRUE ORDER BY display_order ASC`),
      p.query(`SELECT * FROM public.wellness_daily_completions WHERE student_id = $1 AND completion_date = CURRENT_DATE`, [studentId]),
      p.query(`SELECT * FROM public.wellness_preferences WHERE student_id = $1 LIMIT 1`, [studentId]),
      p.query(`SELECT COALESCE(SUM(total_active_seconds),0)::int AS secs, COALESCE(SUM(revision_count),0)::int AS sessions, COUNT(*) FILTER (WHERE revision_count > 0)::int AS topics_revised FROM public.revision_topic_progress WHERE student_id = $1`, [studentId]),
      p.query(`SELECT COUNT(*)::int AS due FROM public.revision_schedules WHERE student_id = $1 AND scheduled_date <= CURRENT_DATE AND status IN ('upcoming', 'missed')`, [studentId]),
    ]);

    const settings = mapSettings(settingsRes.rows[0]);
    const banners = bannersRes.rows;
    let activeBanner = banners[0] || null;
    if (banners.length > 0 && settings.heroRotationMode === 'daily') {
      const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
      activeBanner = banners[dayOfYear % banners.length];
    } else if (banners.length > 0 && settings.heroRotationMode === 'date') {
      const todayStr = new Date().toISOString().slice(0, 10);
      activeBanner = banners.find((b: any) => b.scheduled_date && String(b.scheduled_date).slice(0, 10) === todayStr) || banners[0];
    }

    const liveMap = new Map<string, number>(liveCountsRes.rows.map((r: any) => [r.squad_id, r.cnt]));
    const memMap = new Map<string, number>(memberCountsRes.rows.map((r: any) => [r.squad_id, r.cnt]));
    const squads = squadsRes.rows.map((s: any) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      timeSlot: s.time_slot,
      startHour: s.start_hour,
      startMinute: s.start_minute,
      endHour: s.end_hour,
      endMinute: s.end_minute,
      iconName: s.icon_name,
      accentColor: s.accent_color,
      capacity: s.capacity,
      leaderName: s.leader_name || '',
      checkinWindowMinutes: s.checkin_window_minutes,
      isActive: s.is_active,
      displayOrder: s.display_order,
      liveActiveCount: liveMap.get(s.id) || 0,
      totalMembersCount: memMap.get(s.id) || 0,
    }));

    const compMap = new Map<string, any>(completionsRes.rows.map((c: any) => [c.mission_id, c]));
    const missions = missionsRes.rows.map((m: any) => {
      const c = compMap.get(m.id);
      return {
        id: m.id,
        title: m.title,
        description: m.description,
        missionType: m.mission_type,
        targetMinutes: m.target_minutes,
        targetCount: m.target_count,
        frequency: m.frequency,
        scheduledDate: m.scheduled_date,
        isPublished: m.is_published,
        displayOrder: m.display_order,
        completedToday: Boolean(c?.completed_at),
        progressCount: Number(c?.progress_count || 0),
        completedAt: c?.completed_at || null,
      };
    });

    const wCompMap = new Map<string, any>(wellnessCompRes.rows.map((w: any) => [w.activity_key, w]));
    const wellnessActivities = wellnessActRes.rows.map((a: any) => {
      const c = wCompMap.get(a.activity_key);
      return {
        id: a.id,
        activityKey: a.activity_key,
        title: a.title,
        description: a.description,
        suggestedMinutes: a.suggested_minutes,
        iconName: a.icon_name,
        isPublished: a.is_published,
        displayOrder: a.display_order,
        completedToday: Boolean(c),
        completedAt: c?.completed_at || null,
      };
    });

    const hp = heroProgRes.rows[0] || {};
    const wp = wellnessPrefRes.rows[0] || {};
    const mRow = membershipRes.rows[0];

    res.json({
      success: true,
      data: {
        settings,
        activeBanner: activeBanner
          ? {
              id: activeBanner.id,
              title: activeBanner.title,
              imageUrl: activeBanner.image_url,
              quote: activeBanner.quote,
              isActive: activeBanner.is_active,
              scheduledDate: activeBanner.scheduled_date,
              displayOrder: activeBanner.display_order,
            }
          : null,
        announcements: announcementsRes.rows,
        squads,
        membership: mRow
          ? {
              studentId: mRow.student_id,
              squadId: mRow.squad_id,
              wakeUpTime: mRow.wake_up_time,
              revisionDurationMin: mRow.revision_duration_min,
              dailyRoutine: mRow.daily_routine_json || [],
              weeklyRoutine: mRow.weekly_routine_json || {},
              privacyPublicLeaderboard: Boolean(mRow.privacy_public_leaderboard),
              displayAlias: mRow.display_alias || '',
              stateName: mRow.state_name || '',
            }
          : null,
        todayCheckin: checkinRes.rows[0]
          ? {
              id: checkinRes.rows[0].id,
              squadId: checkinRes.rows[0].squad_id,
              checkedInAt: checkinRes.rows[0].checked_in_at,
              expiresAt: checkinRes.rows[0].expires_at,
              streakDay: checkinRes.rows[0].streak_day,
            }
          : null,
        missions,
        heroProgress: {
          studentId,
          currentStreakDays: Number(hp.current_streak_days || 0),
          longestStreakDays: Number(hp.longest_streak_days || 0),
          totalValidDays: Number(hp.total_valid_days || 0),
          currentStageNumber: Number(hp.current_stage_number || 0),
          lastValidDate: hp.last_valid_date || null,
          unlockedBadges: hp.unlocked_badges_json || [],
        },
        milestones: milestonesRes.rows.map((ml: any) => ({
          id: ml.id,
          daysRequired: ml.days_required,
          stageNumber: ml.stage_number,
          stageTitle: ml.stage_title,
          badgeName: ml.badge_name,
          badgeColor: ml.badge_color,
          description: ml.description,
          rewardType: ml.reward_type,
          unlocked: Number(hp.total_valid_days || 0) >= ml.days_required || Number(hp.longest_streak_days || 0) >= ml.days_required,
        })),
        wellnessActivities,
        wellnessPreferences: {
          studentId,
          enabled: wp.enabled ?? true,
          morningReminders: wp.morning_reminders ?? true,
          meditationReadingReminders: wp.meditation_reading_reminders ?? true,
          revisionIntervalMinutes: Number(wp.revision_interval_minutes || settings.defaultRevisionIntervalMin || 40),
          breakDurationMinutes: Number(wp.break_duration_minutes || settings.defaultBreakDurationMin || 5),
          postRevisionReminders: wp.post_revision_reminders ?? true,
          weekendMode: wp.weekend_mode ?? true,
          browserNotifications: wp.browser_notifications ?? false,
          dismissedDate: wp.dismissed_date ? String(wp.dismissed_date).slice(0, 10) : null,
        },
        quickStats: {
          totalActiveSeconds: Number(revStatsRes.rows[0]?.secs || 0),
          totalSessions: Number(revStatsRes.rows[0]?.sessions || 0),
          topicsRevised: Number(revStatsRes.rows[0]?.topics_revised || 0),
          dueRevisionsCount: Number(dueSchedulesRes.rows[0]?.due || 0),
        },
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load 5 AM Club dashboard' });
  }
});

// Join / Switch Squad
fiveAmClubRouter.post('/squads/join', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { squadId } = req.body || {};
    const p = getPool();
    const squadRes = await p.query(`SELECT * FROM public.club_squads WHERE id = $1 AND is_active = TRUE LIMIT 1`, [squadId]);
    if (!squadRes.rows[0]) {
      return res.status(404).json({ success: false, error: 'Selected squad is invalid or inactive' });
    }
    const countRes = await p.query(`SELECT COUNT(*)::int AS cnt FROM public.club_memberships WHERE squad_id = $1`, [squadId]);
    if (countRes.rows[0].cnt >= squadRes.rows[0].capacity) {
      return res.status(400).json({ success: false, error: 'Squad capacity reached' });
    }

    const aspirantRes = await p.query(`SELECT name, profile_json FROM public.aspirants WHERE id = $1 LIMIT 1`, [studentId]);
    const asp = aspirantRes.rows[0];
    const stateName = asp?.profile_json?.state || '';

    await p.query(
      `INSERT INTO public.club_memberships (student_id, squad_id, state_name, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (student_id)
       DO UPDATE SET squad_id = $2, updated_at = NOW()`,
      [studentId, squadId, stateName]
    );
    res.json({ success: true, squadId });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to join squad' });
  }
});

// Live Morning Check-in (server-side timestamp + duplicate protection + Hero streak update)
fiveAmClubRouter.post('/squads/checkin', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const p = getPool();
    await expireStaleCheckins();
    await ensureStudentRecords(studentId);

    const memRes = await p.query(`SELECT squad_id FROM public.club_memberships WHERE student_id = $1 LIMIT 1`, [studentId]);
    const squadId = req.body?.squadId || memRes.rows[0]?.squad_id;
    if (!squadId) {
      return res.status(400).json({ success: false, error: 'Please join a Morning League squad before checking in.' });
    }
    const squadRes = await p.query(`SELECT * FROM public.club_squads WHERE id = $1 AND is_active = TRUE LIMIT 1`, [squadId]);
    if (!squadRes.rows[0]) {
      return res.status(400).json({ success: false, error: 'Invalid or inactive squad.' });
    }

    // Prevent duplicate check-ins for today
    const dupRes = await p.query(
      `SELECT id FROM public.club_checkins WHERE student_id = $1 AND checkin_date = CURRENT_DATE LIMIT 1`,
      [studentId]
    );
    if (dupRes.rows[0]) {
      return res.status(409).json({ success: false, error: 'You have already checked in today.' });
    }

    // Compute fair streak based on yesterday's valid check-in
    const hpRes = await p.query(`SELECT * FROM public.club_hero_progress WHERE student_id = $1 LIMIT 1`, [studentId]);
    const hp = hpRes.rows[0] || {};
    const yesterdayRes = await p.query(
      `SELECT 1 FROM public.club_checkins WHERE student_id = $1 AND checkin_date = CURRENT_DATE - INTERVAL '1 day' LIMIT 1`,
      [studentId]
    );
    const nextStreak = yesterdayRes.rows[0] ? Number(hp.current_streak_days || 0) + 1 : 1;
    const nextLongest = Math.max(Number(hp.longest_streak_days || 0), nextStreak);
    const nextTotal = Number(hp.total_valid_days || 0) + 1;

    const milestonesRes = await p.query(`SELECT * FROM public.club_hero_milestones ORDER BY days_required ASC`);
    let stageNum = 0;
    const unlockedBadges: string[] = Array.isArray(hp.unlocked_badges_json) ? [...hp.unlocked_badges_json] : [];
    for (const ml of milestonesRes.rows) {
      if (nextTotal >= ml.days_required || nextLongest >= ml.days_required) {
        stageNum = ml.stage_number;
        if (!unlockedBadges.includes(ml.id)) unlockedBadges.push(ml.id);
      }
    }

    const checkinId = genId('chk');
    const windowMin = Number(squadRes.rows[0].checkin_window_minutes || 90);
    await p.query(
      `INSERT INTO public.club_checkins (id, student_id, squad_id, checkin_date, checked_in_at, expires_at, is_active, streak_day)
       VALUES ($1, $2, $3, CURRENT_DATE, NOW(), NOW() + ($4 || ' minutes')::interval, TRUE, $5)`,
      [checkinId, studentId, squadId, String(windowMin), nextStreak]
    );

    await p.query(
      `UPDATE public.club_hero_progress
       SET current_streak_days = $2, longest_streak_days = $3, total_valid_days = $4,
           current_stage_number = $5, last_valid_date = CURRENT_DATE, unlocked_badges_json = $6::jsonb, updated_at = NOW()
       WHERE student_id = $1`,
      [studentId, nextStreak, nextLongest, nextTotal, stageNum, JSON.stringify(unlockedBadges)]
    );

    await markMissionCompleted(studentId, 'checkin', 1);
    res.json({ success: true, checkinId, streakDay: nextStreak, totalValidDays: nextTotal, currentStageNumber: stageNum });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Check-in failed' });
  }
});

// Complete / Toggle Mission
fiveAmClubRouter.post('/missions/:id/complete', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const missionId = req.params.id;
    const p = getPool();
    const existing = await p.query(
      `SELECT id, completed_at FROM public.club_mission_completions
       WHERE student_id = $1 AND mission_id = $2 AND completion_date = CURRENT_DATE LIMIT 1`,
      [studentId, missionId]
    );
    if (existing.rows[0]?.completed_at) {
      await p.query(`DELETE FROM public.club_mission_completions WHERE id = $1`, [existing.rows[0].id]);
      return res.json({ success: true, completedToday: false });
    }
    await p.query(
      `INSERT INTO public.club_mission_completions (id, student_id, mission_id, completion_date, progress_count, completed_at)
       VALUES ($1, $2, $3, CURRENT_DATE, 1, NOW())
       ON CONFLICT (student_id, mission_id, completion_date)
       DO UPDATE SET progress_count = 1, completed_at = NOW()`,
      [genId('mc'), studentId, missionId]
    );
    res.json({ success: true, completedToday: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Mission update failed' });
  }
});

// ============================================================
// 2. MY ROUTINE
// ============================================================
fiveAmClubRouter.get('/routine', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const p = getPool();
    const [memRes, checkinsRes] = await Promise.all([
      p.query(`SELECT * FROM public.club_memberships WHERE student_id = $1 LIMIT 1`, [studentId]),
      p.query(`SELECT checkin_date, squad_id, checked_in_at FROM public.club_checkins WHERE student_id = $1 ORDER BY checkin_date DESC LIMIT 30`, [studentId]),
    ]);
    res.json({
      success: true,
      data: {
        membership: memRes.rows[0] || null,
        recentCheckins: checkinsRes.rows,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load routine' });
  }
});

fiveAmClubRouter.put('/routine', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { squadId, wakeUpTime, revisionDurationMin, dailyRoutine, weeklyRoutine, privacyPublicLeaderboard, displayAlias, stateName } = req.body || {};
    const p = getPool();
    await p.query(
      `INSERT INTO public.club_memberships (student_id, squad_id, wake_up_time, revision_duration_min, daily_routine_json, weekly_routine_json, privacy_public_leaderboard, display_alias, state_name, updated_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8, $9, NOW())
       ON CONFLICT (student_id)
       DO UPDATE SET
         squad_id = COALESCE($2, public.club_memberships.squad_id),
         wake_up_time = COALESCE($3, public.club_memberships.wake_up_time),
         revision_duration_min = COALESCE($4, public.club_memberships.revision_duration_min),
         daily_routine_json = COALESCE($5::jsonb, public.club_memberships.daily_routine_json),
         weekly_routine_json = COALESCE($6::jsonb, public.club_memberships.weekly_routine_json),
         privacy_public_leaderboard = COALESCE($7, public.club_memberships.privacy_public_leaderboard),
         display_alias = COALESCE($8, public.club_memberships.display_alias),
         state_name = COALESCE($9, public.club_memberships.state_name),
         updated_at = NOW()`,
      [
        studentId,
        squadId || null,
        wakeUpTime || '05:00',
        Number(revisionDurationMin || 40),
        JSON.stringify(Array.isArray(dailyRoutine) ? dailyRoutine : []),
        JSON.stringify(weeklyRoutine && typeof weeklyRoutine === 'object' ? weeklyRoutine : {}),
        privacyPublicLeaderboard !== false,
        String(displayAlias || '').slice(0, 60),
        String(stateName || '').slice(0, 60),
      ]
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to save routine' });
  }
});

// ============================================================
// 3. WELLNESS COMPANION
// ============================================================
fiveAmClubRouter.put('/wellness/preferences', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const b = req.body || {};
    const p = getPool();
    await ensureStudentRecords(studentId);
    await p.query(
      `UPDATE public.wellness_preferences SET
        enabled = COALESCE($2, enabled),
        morning_reminders = COALESCE($3, morning_reminders),
        meditation_reading_reminders = COALESCE($4, meditation_reading_reminders),
        revision_interval_minutes = COALESCE($5, revision_interval_minutes),
        break_duration_minutes = COALESCE($6, break_duration_minutes),
        post_revision_reminders = COALESCE($7, post_revision_reminders),
        weekend_mode = COALESCE($8, weekend_mode),
        browser_notifications = COALESCE($9, browser_notifications),
        updated_at = NOW()
       WHERE student_id = $1`,
      [
        studentId,
        typeof b.enabled === 'boolean' ? b.enabled : null,
        typeof b.morningReminders === 'boolean' ? b.morningReminders : null,
        typeof b.meditationReadingReminders === 'boolean' ? b.meditationReadingReminders : null,
        b.revisionIntervalMinutes ? Number(b.revisionIntervalMinutes) : null,
        b.breakDurationMinutes ? Number(b.breakDurationMinutes) : null,
        typeof b.postRevisionReminders === 'boolean' ? b.postRevisionReminders : null,
        typeof b.weekendMode === 'boolean' ? b.weekendMode : null,
        typeof b.browserNotifications === 'boolean' ? b.browserNotifications : null,
      ]
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to update wellness preferences' });
  }
});

fiveAmClubRouter.post('/wellness/complete', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { activityKey, durationMinutes } = req.body || {};
    if (!activityKey) return res.status(400).json({ success: false, error: 'activityKey required' });
    const p = getPool();
    const existing = await p.query(
      `SELECT id FROM public.wellness_daily_completions WHERE student_id = $1 AND activity_key = $2 AND completion_date = CURRENT_DATE LIMIT 1`,
      [studentId, activityKey]
    );
    if (existing.rows[0]) {
      await p.query(`DELETE FROM public.wellness_daily_completions WHERE id = $1`, [existing.rows[0].id]);
      return res.json({ success: true, completedToday: false });
    }
    await p.query(
      `INSERT INTO public.wellness_daily_completions (id, student_id, activity_key, completion_date, duration_minutes)
       VALUES ($1, $2, $3, CURRENT_DATE, $4)`,
      [genId('wdc'), studentId, activityKey, Number(durationMinutes || 0)]
    );
    res.json({ success: true, completedToday: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to toggle wellness item' });
  }
});

fiveAmClubRouter.post('/wellness/dismiss', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const p = getPool();
    await ensureStudentRecords(studentId);
    await p.query(`UPDATE public.wellness_preferences SET dismissed_date = CURRENT_DATE, updated_at = NOW() WHERE student_id = $1`, [studentId]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to dismiss popup' });
  }
});

fiveAmClubRouter.post('/wellness/reminder-event', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { reminderType, actionTaken } = req.body || {};
    const p = getPool();
    await p.query(
      `INSERT INTO public.wellness_reminder_history (id, student_id, reminder_type, action_taken) VALUES ($1, $2, $3, $4)`,
      [genId('wre'), studentId, String(reminderType || 'break'), String(actionTaken || 'shown')]
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to log reminder event' });
  }
});

// ============================================================
// 4. UNIFIED REVISION STUDIO
// ============================================================
fiveAmClubRouter.get('/revision/subjects', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const rawExam = String(req.query.examId || 'UPSC').toUpperCase();
    const examId = rawExam.startsWith('APPSC') ? 'APPSC' : rawExam.startsWith('TGPSC') ? 'TGPSC' : 'UPSC';
    const p = getPool();
    const [subjRes, statsRes, topicCountsRes] = await Promise.all([
      p.query(`SELECT * FROM public.revision_subjects WHERE is_published = TRUE AND exam_id = $1 ORDER BY display_order ASC, name ASC`, [examId]),
      p.query(
        `SELECT subject_id, COUNT(*) FILTER (WHERE revision_count > 0)::int AS revised_count,
                COALESCE(SUM(revision_count),0)::int AS total_sessions,
                COALESCE(SUM(total_active_seconds),0)::int AS total_active_seconds,
                COALESCE(AVG(mastery_percent),0)::int AS avg_mastery
         FROM public.revision_topic_progress WHERE student_id = $1 GROUP BY subject_id`,
        [studentId]
      ),
      p.query(`SELECT subject_id, COUNT(*)::int AS topic_count FROM public.revision_topics WHERE is_published = TRUE GROUP BY subject_id`),
    ]);

    const statMap = new Map<string, any>(statsRes.rows.map((r: any) => [r.subject_id, r]));
    const cntMap = new Map<string, number>(topicCountsRes.rows.map((r: any) => [r.subject_id, r.topic_count]));

    res.json({
      success: true,
      data: subjRes.rows.map((s: any) => {
        const st = statMap.get(s.id);
        return {
          id: s.id,
          examId: s.exam_id,
          name: s.name,
          slug: s.slug,
          description: s.description,
          iconName: s.icon_name,
          accentColor: s.accent_color,
          displayOrder: s.display_order,
          isPublished: s.is_published,
          topicCount: cntMap.get(s.id) || 0,
          revisedCount: st?.revised_count || 0,
          totalSessions: st?.total_sessions || 0,
          totalActiveSeconds: st?.total_active_seconds || 0,
          masteryPercent: st?.avg_mastery || 0,
        };
      }),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load subjects' });
  }
});

fiveAmClubRouter.get('/revision/topics', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const subjectId = String(req.query.subjectId || '');
    const p = getPool();
    const [topicsRes, progRes] = await Promise.all([
      subjectId
        ? p.query(`SELECT * FROM public.revision_topics WHERE subject_id = $1 AND is_published = TRUE ORDER BY display_order ASC, title ASC`, [subjectId])
        : p.query(`SELECT * FROM public.revision_topics WHERE is_published = TRUE ORDER BY display_order ASC, title ASC`),
      p.query(`SELECT * FROM public.revision_topic_progress WHERE student_id = $1`, [studentId]),
    ]);
    const progMap = new Map<string, any>(progRes.rows.map((r: any) => [r.topic_id, r]));
    res.json({
      success: true,
      data: topicsRes.rows.map((t: any) => {
        const pr = progMap.get(t.id);
        return {
          id: t.id,
          subjectId: t.subject_id,
          parentTopicId: t.parent_topic_id,
          title: t.title,
          subtopicGroup: t.subtopic_group,
          difficulty: t.difficulty,
          estimatedMinutes: t.estimated_minutes,
          displayOrder: t.display_order,
          isPublished: t.is_published,
          revisionCount: Number(pr?.revision_count || 0),
          totalActiveSeconds: Number(pr?.total_active_seconds || 0),
          masteryPercent: Number(pr?.mastery_percent || 0),
          isMarkedRevised: Boolean(pr?.is_marked_revised),
          inRevisionPlan: Boolean(pr?.in_revision_plan),
          lastRevisedAt: pr?.last_revised_at || null,
        };
      }),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load topics' });
  }
});

fiveAmClubRouter.get('/revision/topic/:topicId', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const topicId = req.params.topicId;
    const p = getPool();
    const [topicRes, contentRes, cardsRes, reviewsRes, progRes, techRes, histRes, schedRes] = await Promise.all([
      p.query(`SELECT t.*, s.name AS subject_name, s.exam_id FROM public.revision_topics t JOIN public.revision_subjects s ON s.id = t.subject_id WHERE t.id = $1 LIMIT 1`, [topicId]),
      p.query(`SELECT * FROM public.revision_content WHERE topic_id = $1 AND status = 'published' ORDER BY updated_at DESC LIMIT 1`, [topicId]),
      p.query(`SELECT * FROM public.revision_flashcards WHERE topic_id = $1 AND status = 'published' ORDER BY display_order ASC`, [topicId]),
      p.query(`SELECT * FROM public.revision_card_reviews WHERE student_id = $1 AND topic_id = $2`, [studentId, topicId]),
      p.query(`SELECT * FROM public.revision_topic_progress WHERE student_id = $1 AND topic_id = $2 LIMIT 1`, [studentId, topicId]),
      p.query(`SELECT * FROM public.revision_techniques WHERE is_visible = TRUE ORDER BY display_order ASC`),
      p.query(`SELECT * FROM public.revision_history WHERE student_id = $1 AND topic_id = $2 ORDER BY revised_at DESC LIMIT 20`, [studentId, topicId]),
      p.query(`SELECT * FROM public.revision_schedules WHERE student_id = $1 AND topic_id = $2 ORDER BY scheduled_date ASC`, [studentId, topicId]),
    ]);

    if (!topicRes.rows[0]) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }

    const revMap = new Map<string, any>(reviewsRes.rows.map((r: any) => [r.flashcard_id, r]));
    const cRow = contentRes.rows[0];
    const pr = progRes.rows[0];

    res.json({
      success: true,
      data: {
        topic: {
          ...topicRes.rows[0],
          revisionCount: Number(pr?.revision_count || 0),
          totalActiveSeconds: Number(pr?.total_active_seconds || 0),
          masteryPercent: Number(pr?.mastery_percent || 0),
          isMarkedRevised: Boolean(pr?.is_marked_revised),
          inRevisionPlan: Boolean(pr?.in_revision_plan),
          lastRevisedAt: pr?.last_revised_at || null,
        },
        content: cRow
          ? {
              id: cRow.id,
              topicId: cRow.topic_id,
              status: cRow.status,
              overview: cRow.overview,
              notesMd: cRow.notes_md,
              keyPoints: cRow.key_points_json || [],
              mindMap: cRow.mind_map_json || { center: topicRes.rows[0].title, branches: [] },
              pyqs: cRow.pyqs_json || [],
              mcqs: cRow.mcqs_json || [],
              oneMinSummary: cRow.one_min_summary || '',
              memoryTriggers: cRow.memory_triggers_json || [],
              sourceReferences: cRow.source_references_json || [],
              aiGenerated: Boolean(cRow.ai_generated),
              reviewedBy: cRow.reviewed_by || '',
              publishedAt: cRow.published_at,
            }
          : null,
        flashcards: cardsRes.rows.map((f: any) => {
          const r = revMap.get(f.id);
          return {
            id: f.id,
            topicId: f.topic_id,
            frontText: f.front_text,
            backText: f.back_text,
            hint: f.hint || '',
            difficulty: f.difficulty,
            status: f.status,
            displayOrder: f.display_order,
            rating: r?.rating || null,
            bookmarked: Boolean(r?.bookmarked),
            reviewCount: Number(r?.review_count || 0),
          };
        }),
        techniques: techRes.rows.map((t: any) => ({
          id: t.id,
          slug: t.slug,
          name: t.name,
          description: t.description,
          instructions: t.instructions_json || [],
          exampleText: t.example_text || '',
          recommendedFor: t.recommended_for || 'All Subjects',
          isVisible: t.is_visible,
          displayOrder: t.display_order,
        })),
        history: histRes.rows.map((h: any) => ({
          id: h.id,
          subjectId: h.subject_id,
          topicId: h.topic_id,
          activeSeconds: h.active_seconds,
          techniqueSlug: h.technique_slug,
          revisedAt: h.revised_at,
        })),
        schedules: schedRes.rows.map((s: any) => ({
          id: s.id,
          topicId: s.topic_id,
          intervalDay: s.interval_day,
          scheduledDate: String(s.scheduled_date).slice(0, 10),
          status: s.status,
          performanceScore: s.performance_score,
        })),
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load topic workspace' });
  }
});

// AI Smart Revision Generator (uses @google/genai, saves draft for admin review & returns structured notes)
fiveAmClubRouter.post('/revision/ai-generate', async (req: Request, res: Response) => {
  try {
    const { topicId } = req.body || {};
    if (!topicId) return res.status(400).json({ success: false, error: 'topicId is required' });
    const p = getPool();
    const topicRes = await p.query(
      `SELECT t.*, s.name AS subject_name, s.exam_id FROM public.revision_topics t JOIN public.revision_subjects s ON s.id = t.subject_id WHERE t.id = $1 LIMIT 1`,
      [topicId]
    );
    const topic = topicRes.rows[0];
    if (!topic) return res.status(404).json({ success: false, error: 'Topic not found' });

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
    if (!apiKey) {
      return res.status(503).json({ success: false, error: 'AI service key not configured on server.' });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are a senior ${topic.exam_id} Civil Services professor. Generate concise, high-accuracy, exam-focused revision material for the topic "${topic.title}" under subject "${topic.subject_name}".
Rules:
- Never invent fake PYQs or fake statutory citations. Only cite real constitutional articles, acts, or standard textbooks.
- Keep notes crisp, bulleted, and scannable (no long paragraphs).
- Use subject-specific formatting (e.g., Polity: Articles & cases; Economy: mechanisms & indices; Geography: processes; History: timeline; Environment: species/conventions).
Return STRICT valid JSON with keys:
{
  "overview": "2-sentence crisp overview",
  "notesMd": "Markdown bulleted revision notes with ### subheadings",
  "keyPoints": ["5-7 crisp bullet points"],
  "mindMap": { "center": "${topic.title}", "branches": [{ "title": "Branch 1", "items": ["a", "b"] }] },
  "oneMinSummary": "30-word rapid recall summary",
  "memoryTriggers": ["3 mnemonics or memory hooks"],
  "sourceReferences": ["Standard source 1", "Standard source 2"],
  "mcqs": [{ "id": "ai-mcq-1", "question": "...", "options": ["A","B","C","D"], "correctIndex": 0, "explanation": "..." }],
  "flashcards": [{ "frontText": "...", "backText": "...", "hint": "..." }]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const rawText = response.text || '{}';
    const parsed = JSON.parse(rawText);

    // Save as draft for Admin Review before publishing to all students
    const draftId = genId('rc');
    await p.query(
      `INSERT INTO public.revision_content (id, topic_id, status, overview, notes_md, key_points_json, mind_map_json, mcqs_json, one_min_summary, memory_triggers_json, source_references_json, ai_generated)
       VALUES ($1, $2, 'draft', $3, $4, $5::jsonb, $6::jsonb, $7::jsonb, $8, $9::jsonb, $10::jsonb, TRUE)`,
      [
        draftId,
        topicId,
        parsed.overview || '',
        parsed.notesMd || '',
        JSON.stringify(parsed.keyPoints || []),
        JSON.stringify(parsed.mindMap || { center: topic.title, branches: [] }),
        JSON.stringify(parsed.mcqs || []),
        parsed.oneMinSummary || '',
        JSON.stringify(parsed.memoryTriggers || []),
        JSON.stringify(parsed.sourceReferences || []),
      ]
    );

    res.json({ success: true, data: parsed, draftId, note: 'Generated for personal revision and queued as draft for Admin review.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'AI Smart Revision failed' });
  }
});

// In-topic Flashcard Review
fiveAmClubRouter.post('/revision/flashcards/review', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { flashcardId, topicId, rating, bookmarked } = req.body || {};
    if (!flashcardId || !topicId) return res.status(400).json({ success: false, error: 'flashcardId and topicId required' });
    const p = getPool();
    const intervalDays = rating === 'known' ? 7 : rating === 'difficult' ? 2 : 1;

    await p.query(
      `INSERT INTO public.revision_card_reviews (id, student_id, flashcard_id, topic_id, rating, bookmarked, review_count, last_reviewed_at, next_review_at)
       VALUES ($1, $2, $3, $4, $5, $6, 1, NOW(), NOW() + ($7 || ' days')::interval)
       ON CONFLICT (student_id, flashcard_id)
       DO UPDATE SET
         rating = COALESCE($5, public.revision_card_reviews.rating),
         bookmarked = COALESCE($6, public.revision_card_reviews.bookmarked),
         review_count = public.revision_card_reviews.review_count + 1,
         last_reviewed_at = NOW(),
         next_review_at = NOW() + ($7 || ' days')::interval`,
      [genId('rcr'), studentId, flashcardId, topicId, rating || 'again', typeof bookmarked === 'boolean' ? bookmarked : false, String(intervalDays)]
    );

    if (rating) {
      await markMissionCompleted(studentId, 'flashcards', 1);
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to save flashcard review' });
  }
});

// Start Revision Session
fiveAmClubRouter.post('/revision/sessions/start', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { subjectId, topicId, techniqueSlug } = req.body || {};
    if (!subjectId || !topicId) return res.status(400).json({ success: false, error: 'subjectId and topicId required' });
    const p = getPool();
    const cntRes = await p.query(
      `SELECT COUNT(*)::int AS cnt FROM public.revision_sessions WHERE student_id = $1 AND topic_id = $2`,
      [studentId, topicId]
    );
    const sessionNumber = Number(cntRes.rows[0]?.cnt || 0) + 1;
    const sessionId = genId('rs');
    await p.query(
      `INSERT INTO public.revision_sessions (id, student_id, subject_id, topic_id, technique_slug, session_number, started_at, status)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), 'active')`,
      [sessionId, studentId, subjectId, topicId, techniqueSlug || 'active-recall', sessionNumber]
    );
    await p.query(
      `INSERT INTO public.revision_session_events (id, session_id, event_type) VALUES ($1, $2, 'start')`,
      [genId('rse'), sessionId]
    );
    res.json({ success: true, sessionId, sessionNumber, startedAt: new Date().toISOString() });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to start session' });
  }
});

fiveAmClubRouter.post('/revision/sessions/event', async (req: Request, res: Response) => {
  try {
    const { sessionId, eventType } = req.body || {};
    if (!sessionId || !eventType) return res.status(400).json({ success: false, error: 'sessionId and eventType required' });
    const p = getPool();
    await p.query(
      `INSERT INTO public.revision_session_events (id, session_id, event_type) VALUES ($1, $2, $3)`,
      [genId('rse'), sessionId, eventType]
    );
    if (eventType === 'pause') {
      await p.query(`UPDATE public.revision_sessions SET status = 'paused' WHERE id = $1`, [sessionId]);
    } else if (eventType === 'resume') {
      await p.query(`UPDATE public.revision_sessions SET status = 'active' WHERE id = $1`, [sessionId]);
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to log session event' });
  }
});

// Finish & Save Revision Session (updates progress, history, spaced schedule, and missions)
fiveAmClubRouter.post('/revision/sessions/finish', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { sessionId, subjectId, topicId, activeSeconds, pausedSeconds, techniqueSlug, markAsRevised, mcqScore, mcqTotal } = req.body || {};
    if (!subjectId || !topicId) return res.status(400).json({ success: false, error: 'subjectId and topicId required' });
    const p = getPool();
    const safeActive = Math.max(0, Math.min(86400, Number(activeSeconds || 0)));
    const safePaused = Math.max(0, Math.min(86400, Number(pausedSeconds || 0)));

    if (sessionId) {
      await p.query(
        `UPDATE public.revision_sessions
         SET ended_at = NOW(), active_seconds = $2, paused_seconds = $3, status = 'completed', mcq_score = $4, mcq_total = $5
         WHERE id = $1 AND student_id = $6`,
        [sessionId, safeActive, safePaused, mcqScore ?? null, mcqTotal ?? null, studentId]
      );
      await p.query(`INSERT INTO public.revision_session_events (id, session_id, event_type) VALUES ($1, $2, 'finish')`, [genId('rse'), sessionId]);
    }

    await p.query(
      `INSERT INTO public.revision_history (id, student_id, subject_id, topic_id, session_id, active_seconds, technique_slug, revised_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
      [genId('rh'), studentId, subjectId, topicId, sessionId || null, safeActive, techniqueSlug || 'active-recall']
    );

    // Calculate genuine mastery from flashcards known, MCQ score, and revision count (never time alone!)
    const [cardsRes, knownRes] = await Promise.all([
      p.query(`SELECT COUNT(*)::int AS total FROM public.revision_flashcards WHERE topic_id = $1 AND status = 'published'`, [topicId]),
      p.query(`SELECT COUNT(*)::int AS known FROM public.revision_card_reviews WHERE student_id = $1 AND topic_id = $2 AND rating = 'known'`, [studentId, topicId]),
    ]);
    const totalCards = Number(cardsRes.rows[0]?.total || 0);
    const knownCards = Number(knownRes.rows[0]?.known || 0);
    const cardMastery = totalCards > 0 ? Math.round((knownCards / totalCards) * 45) : 20;
    const mcqMastery = mcqTotal && mcqTotal > 0 ? Math.round((Number(mcqScore || 0) / Number(mcqTotal)) * 35) : 15;

    const prevProg = await p.query(`SELECT revision_count, mastery_percent FROM public.revision_topic_progress WHERE student_id = $1 AND topic_id = $2`, [studentId, topicId]);
    const nextRevCount = Number(prevProg.rows[0]?.revision_count || 0) + 1;
    const consistencyBonus = Math.min(20, nextRevCount * 5);
    const computedMastery = Math.min(100, Math.max(Number(prevProg.rows[0]?.mastery_percent || 0), cardMastery + mcqMastery + consistencyBonus));

    await p.query(
      `INSERT INTO public.revision_topic_progress (id, student_id, subject_id, topic_id, revision_count, total_active_seconds, mastery_percent, is_marked_revised, last_revised_at, updated_at)
       VALUES ($1, $2, $3, $4, 1, $5, $6, $7, NOW(), NOW())
       ON CONFLICT (student_id, topic_id)
       DO UPDATE SET
         revision_count = public.revision_topic_progress.revision_count + 1,
         total_active_seconds = public.revision_topic_progress.total_active_seconds + $5,
         mastery_percent = GREATEST(public.revision_topic_progress.mastery_percent, $6),
         is_marked_revised = CASE WHEN $7 THEN TRUE ELSE public.revision_topic_progress.is_marked_revised END,
         last_revised_at = NOW(),
         updated_at = NOW()`,
      [genId('rtp'), studentId, subjectId, topicId, safeActive, computedMastery, Boolean(markAsRevised ?? true)]
    );

    // Mark any due spaced schedule completed & create next spaced intervals (1, 3, 7, 15, 30) if none scheduled
    await p.query(
      `UPDATE public.revision_schedules SET status = 'completed', completed_session_id = $3, performance_score = $4
       WHERE student_id = $1 AND topic_id = $2 AND scheduled_date <= CURRENT_DATE AND status IN ('upcoming', 'missed')`,
      [studentId, topicId, sessionId || null, computedMastery]
    );

    const settingsRes = await p.query(`SELECT spaced_intervals_days FROM public.club_settings WHERE id = 'default' LIMIT 1`);
    const intervals: number[] = settingsRes.rows[0]?.spaced_intervals_days || [1, 3, 7, 15, 30];
    for (const day of intervals) {
      await p.query(
        `INSERT INTO public.revision_schedules (id, student_id, topic_id, interval_day, scheduled_date, status)
         VALUES ($1, $2, $3, $4, CURRENT_DATE + ($4 || ' days')::interval, 'upcoming')
         ON CONFLICT (student_id, topic_id, interval_day, scheduled_date) DO NOTHING`,
        [genId('rsch'), studentId, topicId, day]
      );
    }

    if (safeActive >= 60) {
      await markMissionCompleted(studentId, 'revision', 1);
    }
    res.json({ success: true, masteryPercent: computedMastery, revisionCount: nextRevCount });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to finish session' });
  }
});

fiveAmClubRouter.post('/revision/mcq-attempt', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { topicId, subjectId, score, total } = req.body || {};
    if (!topicId || !subjectId) return res.status(400).json({ success: false, error: 'topicId and subjectId required' });
    const p = getPool();
    const pct = total > 0 ? Math.round((Number(score || 0) / Number(total)) * 100) : 0;
    await p.query(
      `INSERT INTO public.revision_topic_progress (id, student_id, subject_id, topic_id, mastery_percent, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (student_id, topic_id)
       DO UPDATE SET mastery_percent = GREATEST(public.revision_topic_progress.mastery_percent, $5), updated_at = NOW()`,
      [genId('rtp'), studentId, subjectId, topicId, Math.min(100, Math.round(pct * 0.4 + 20))]
    );
    await markMissionCompleted(studentId, 'mcq', Number(total || 1));
    res.json({ success: true, score, total });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to record MCQ attempt' });
  }
});

fiveAmClubRouter.post('/revision/technique-session', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { topicId, techniqueId, notesText } = req.body || {};
    if (!topicId || !techniqueId) return res.status(400).json({ success: false, error: 'topicId and techniqueId required' });
    const p = getPool();
    await p.query(
      `INSERT INTO public.revision_technique_sessions (id, student_id, topic_id, technique_id, notes_text) VALUES ($1, $2, $3, $4, $5)`,
      [genId('rts'), studentId, topicId, techniqueId, String(notesText || '')]
    );
    await markMissionCompleted(studentId, 'reflection', 1);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to save technique session' });
  }
});

fiveAmClubRouter.post('/revision/schedule/:id/reschedule', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { scheduledDate } = req.body || {};
    const p = getPool();
    await p.query(
      `UPDATE public.revision_schedules SET scheduled_date = $3, status = 'upcoming' WHERE id = $1 AND student_id = $2`,
      [req.params.id, studentId, scheduledDate]
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to reschedule' });
  }
});

fiveAmClubRouter.post('/revision/topic/:topicId/toggle-plan', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const { subjectId } = req.body || {};
    const topicId = req.params.topicId;
    const p = getPool();
    const existing = await p.query(`SELECT in_revision_plan FROM public.revision_topic_progress WHERE student_id = $1 AND topic_id = $2`, [studentId, topicId]);
    const nextVal = !Boolean(existing.rows[0]?.in_revision_plan);
    await p.query(
      `INSERT INTO public.revision_topic_progress (id, student_id, subject_id, topic_id, in_revision_plan, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (student_id, topic_id)
       DO UPDATE SET in_revision_plan = $5, updated_at = NOW()`,
      [genId('rtp'), studentId, subjectId, topicId, nextVal]
    );
    res.json({ success: true, inRevisionPlan: nextVal });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to update revision plan' });
  }
});

fiveAmClubRouter.get('/revision/analytics', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const p = getPool();
    const [totalTopicsRes, progRes, cardsRes, schedRes, historyRes, weeklyRes] = await Promise.all([
      p.query(`SELECT COUNT(*)::int AS total FROM public.revision_topics WHERE is_published = TRUE`),
      p.query(
        `SELECT p.*, t.title AS topic_title, s.name AS subject_name, s.accent_color
         FROM public.revision_topic_progress p
         JOIN public.revision_topics t ON t.id = p.topic_id
         JOIN public.revision_subjects s ON s.id = p.subject_id
         WHERE p.student_id = $1`,
        [studentId]
      ),
      p.query(`SELECT rating, COUNT(*)::int AS cnt FROM public.revision_card_reviews WHERE student_id = $1 GROUP BY rating`, [studentId]),
      p.query(
        `SELECT rs.*, t.title AS topic_title, s.name AS subject_name
         FROM public.revision_schedules rs
         JOIN public.revision_topics t ON t.id = rs.topic_id
         JOIN public.revision_subjects s ON s.id = t.subject_id
         WHERE rs.student_id = $1 ORDER BY rs.scheduled_date ASC LIMIT 30`,
        [studentId]
      ),
      p.query(
        `SELECT rh.*, t.title AS topic_title, s.name AS subject_name
         FROM public.revision_history rh
         JOIN public.revision_topics t ON t.id = rh.topic_id
         JOIN public.revision_subjects s ON s.id = rh.subject_id
         WHERE rh.student_id = $1 ORDER BY rh.revised_at DESC LIMIT 30`,
        [studentId]
      ),
      p.query(
        `SELECT TO_CHAR(revised_at::date, 'Dy') AS day_label, revised_at::date AS rev_date, COALESCE(SUM(active_seconds),0)::int AS secs
         FROM public.revision_history
         WHERE student_id = $1 AND revised_at >= NOW() - INTERVAL '7 days'
         GROUP BY revised_at::date ORDER BY revised_at::date ASC`,
        [studentId]
      ),
    ]);

    const cardStats = { known: 0, difficult: 0, again: 0 };
    for (const r of cardsRes.rows) {
      if (r.rating === 'known') cardStats.known = r.cnt;
      else if (r.rating === 'difficult') cardStats.difficult = r.cnt;
      else cardStats.again += r.cnt;
    }

    const totalSessions = progRes.rows.reduce((a: number, r: any) => a + Number(r.revision_count || 0), 0);
    const totalActiveSeconds = progRes.rows.reduce((a: number, r: any) => a + Number(r.total_active_seconds || 0), 0);
    const topicsRevised = progRes.rows.filter((r: any) => Number(r.revision_count || 0) > 0).length;

    res.json({
      success: true,
      data: {
        totalTopics: Number(totalTopicsRes.rows[0]?.total || 0),
        topicsRevised,
        totalSessions,
        totalActiveSeconds,
        cardStats,
        topicProgress: progRes.rows,
        weakTopics: progRes.rows.filter((r: any) => Number(r.mastery_percent || 0) < 50).slice(0, 8),
        schedules: schedRes.rows,
        history: historyRes.rows,
        weeklyActivity: weeklyRes.rows,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load analytics' });
  }
});

// ============================================================
// 5. HERO PROJECT & LEADERBOARD
// ============================================================
fiveAmClubRouter.get('/hero', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const p = getPool();
    await ensureStudentRecords(studentId);
    const [progRes, milestonesRes, claimsRes] = await Promise.all([
      p.query(`SELECT * FROM public.club_hero_progress WHERE student_id = $1 LIMIT 1`, [studentId]),
      p.query(`SELECT * FROM public.club_hero_milestones ORDER BY days_required ASC`),
      p.query(`SELECT * FROM public.club_gift_claims WHERE student_id = $1 ORDER BY claimed_at DESC`, [studentId]),
    ]);
    const hp = progRes.rows[0] || {};
    res.json({
      success: true,
      data: {
        progress: {
          studentId,
          currentStreakDays: Number(hp.current_streak_days || 0),
          longestStreakDays: Number(hp.longest_streak_days || 0),
          totalValidDays: Number(hp.total_valid_days || 0),
          currentStageNumber: Number(hp.current_stage_number || 0),
          lastValidDate: hp.last_valid_date || null,
          unlockedBadges: hp.unlocked_badges_json || [],
        },
        milestones: milestonesRes.rows.map((m: any) => ({
          id: m.id,
          daysRequired: m.days_required,
          stageNumber: m.stage_number,
          stageTitle: m.stage_title,
          badgeName: m.badge_name,
          badgeColor: m.badge_color,
          description: m.description,
          rewardType: m.reward_type,
          unlocked: Number(hp.total_valid_days || 0) >= m.days_required || Number(hp.longest_streak_days || 0) >= m.days_required,
        })),
        giftClaims: claimsRes.rows,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load Hero Project' });
  }
});

fiveAmClubRouter.post('/hero/claim-gift', async (req: Request, res: Response) => {
  try {
    const studentId = getStudentId(req);
    const p = getPool();
    const hpRes = await p.query(`SELECT total_valid_days, longest_streak_days FROM public.club_hero_progress WHERE student_id = $1 LIMIT 1`, [studentId]);
    const hp = hpRes.rows[0];
    if (!hp || (Number(hp.total_valid_days || 0) < 365 && Number(hp.longest_streak_days || 0) < 365)) {
      return res.status(403).json({ success: false, error: 'You must complete 365 valid days to unlock the Superhero physical gift.' });
    }
    const { fullName, phone, addressLine1, addressLine2, city, state, pincode, tShirtSize } = req.body || {};
    if (!fullName || !phone || !addressLine1 || !city || !state || !pincode) {
      return res.status(400).json({ success: false, error: 'All delivery address fields are required.' });
    }
    const claimId = genId('gift');
    await p.query(
      `INSERT INTO public.club_gift_claims (id, student_id, milestone_days, full_name, phone, address_line1, address_line2, city, state, pincode, t_shirt_size)
       VALUES ($1, $2, 365, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [claimId, studentId, fullName, phone, addressLine1, addressLine2 || '', city, state, pincode, tShirtSize || 'L']
    );
    res.json({ success: true, claimId });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to submit gift claim' });
  }
});

fiveAmClubRouter.get('/leaderboard', async (req: Request, res: Response) => {
  try {
    const scope = String(req.query.scope || 'all-india');
    const stateFilter = String(req.query.state || '');
    const squadFilter = String(req.query.squadId || '');
    const p = getPool();

    const rowsRes = await p.query(`
      SELECT
        a.id AS student_id,
        CASE
          WHEN COALESCE(cm.privacy_public_leaderboard, TRUE) = FALSE THEN 'Anonymous Aspirant'
          WHEN COALESCE(cm.display_alias, '') <> '' THEN cm.display_alias
          ELSE a.name
        END AS display_name,
        COALESCE(NULLIF(cm.state_name, ''), a.profile_json->>'state', 'India') AS state_name,
        cm.squad_id,
        COALESCE(sq.name, 'Unassigned') AS squad_name,
        COALESCE(hp.current_streak_days, 0)::int AS current_streak_days,
        COALESCE(hp.total_valid_days, 0)::int AS total_valid_days,
        COALESCE((SELECT COUNT(*) FROM public.club_mission_completions mc WHERE mc.student_id = a.id AND mc.completed_at IS NOT NULL), 0)::int AS missions_completed,
        COALESCE((SELECT SUM(active_seconds) FROM public.revision_history rh WHERE rh.student_id = a.id), 0)::int AS revision_seconds
      FROM public.club_memberships cm
      JOIN public.aspirants a ON a.id = cm.student_id
      LEFT JOIN public.club_squads sq ON sq.id = cm.squad_id
      LEFT JOIN public.club_hero_progress hp ON hp.student_id = a.id
    `);

    let items = rowsRes.rows.map((r: any) => {
      const revMinutes = Math.round(Number(r.revision_seconds || 0) / 60);
      // Genuine consistency score: valid days * 15 + streak * 10 + missions * 5 + capped revision quality
      const consistencyScore = r.total_valid_days * 15 + r.current_streak_days * 10 + r.missions_completed * 5 + Math.min(200, revMinutes);
      return {
        studentId: r.student_id,
        displayName: r.display_name,
        stateName: r.state_name,
        squadId: r.squad_id,
        squadName: r.squad_name,
        currentStreakDays: r.current_streak_days,
        totalValidDays: r.total_valid_days,
        missionsCompleted: r.missions_completed,
        revisionMinutes: revMinutes,
        consistencyScore,
      };
    });

    if (scope === 'state' && stateFilter) {
      items = items.filter((i: any) => i.stateName.toLowerCase() === stateFilter.toLowerCase());
    } else if (scope === 'squad' && squadFilter) {
      items = items.filter((i: any) => i.squadId === squadFilter);
    }

    items.sort((a: any, b: any) => b.consistencyScore - a.consistencyScore);
    const ranked = items.slice(0, 50).map((item: any, idx: number) => ({ ...item, rank: idx + 1 }));
    res.json({ success: true, data: ranked });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load leaderboard' });
  }
});

// ============================================================
// 6. ADMIN PANEL — COMPLETE 5 AM CLUB MANAGEMENT
// ============================================================
fiveAmClubRouter.get('/admin/overview', async (_req: Request, res: Response) => {
  try {
    const p = getPool();
    await expireStaleCheckins();
    const [membersRes, activeCheckinsRes, missionsDoneRes, revSessionsRes, heroStagesRes, squadsRes, bannersRes, claimsRes, settingsRes] = await Promise.all([
      p.query(`SELECT COUNT(*)::int AS cnt FROM public.club_memberships`),
      p.query(`SELECT squad_id, COUNT(*)::int AS cnt FROM public.club_checkins WHERE checkin_date = CURRENT_DATE AND is_active = TRUE GROUP BY squad_id`),
      p.query(`SELECT COUNT(*)::int AS cnt FROM public.club_mission_completions WHERE completion_date = CURRENT_DATE AND completed_at IS NOT NULL`),
      p.query(`SELECT COUNT(*)::int AS cnt, COALESCE(SUM(active_seconds),0)::int AS secs FROM public.revision_sessions WHERE status = 'completed'`),
      p.query(`SELECT current_stage_number, COUNT(*)::int AS cnt FROM public.club_hero_progress GROUP BY current_stage_number ORDER BY current_stage_number`),
      p.query(`SELECT * FROM public.club_squads ORDER BY display_order ASC`),
      p.query(`SELECT * FROM public.club_hero_banners ORDER BY display_order ASC, created_at DESC`),
      p.query(`SELECT gc.*, a.name AS student_name, a.email AS student_email FROM public.club_gift_claims gc LEFT JOIN public.aspirants a ON a.id = gc.student_id ORDER BY gc.claimed_at DESC`),
      p.query(`SELECT * FROM public.club_settings WHERE id = 'default' LIMIT 1`),
    ]);

    const liveTotal = activeCheckinsRes.rows.reduce((a: number, r: any) => a + r.cnt, 0);
    res.json({
      success: true,
      data: {
        stats: {
          registeredMembers: Number(membersRes.rows[0]?.cnt || 0),
          todayValidCheckins: liveTotal,
          todayMissionsCompleted: Number(missionsDoneRes.rows[0]?.cnt || 0),
          totalRevisionSessions: Number(revSessionsRes.rows[0]?.cnt || 0),
          totalRevisionMinutes: Math.round(Number(revSessionsRes.rows[0]?.secs || 0) / 60),
        },
        squadActivity: activeCheckinsRes.rows,
        heroStages: heroStagesRes.rows,
        squads: squadsRes.rows,
        banners: bannersRes.rows,
        giftClaims: claimsRes.rows,
        settings: mapSettings(settingsRes.rows[0]),
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Admin overview failed' });
  }
});

fiveAmClubRouter.put('/admin/settings', async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    const p = getPool();
    await p.query(
      `UPDATE public.club_settings SET
        module_enabled = COALESCE($1, module_enabled),
        page_visibility = COALESCE($2::jsonb, page_visibility),
        nav_order = COALESCE($3::jsonb, nav_order),
        dashboard_sections = COALESCE($4::jsonb, dashboard_sections),
        hero_rotation_mode = COALESCE($5, hero_rotation_mode),
        wellness_enabled = COALESCE($6, wellness_enabled),
        default_revision_interval_min = COALESCE($7, default_revision_interval_min),
        default_break_duration_min = COALESCE($8, default_break_duration_min),
        post_revision_reminder_enabled = COALESCE($9, post_revision_reminder_enabled),
        spaced_intervals_days = COALESCE($10::jsonb, spaced_intervals_days),
        missed_revision_policy = COALESCE($11, missed_revision_policy),
        updated_at = NOW()
       WHERE id = 'default'`,
      [
        typeof b.moduleEnabled === 'boolean' ? b.moduleEnabled : null,
        b.pageVisibility ? JSON.stringify(b.pageVisibility) : null,
        b.navOrder ? JSON.stringify(b.navOrder) : null,
        b.dashboardSections ? JSON.stringify(b.dashboardSections) : null,
        b.heroRotationMode || null,
        typeof b.wellnessEnabled === 'boolean' ? b.wellnessEnabled : null,
        b.defaultRevisionIntervalMin ? Number(b.defaultRevisionIntervalMin) : null,
        b.defaultBreakDurationMin ? Number(b.defaultBreakDurationMin) : null,
        typeof b.postRevisionReminderEnabled === 'boolean' ? b.postRevisionReminderEnabled : null,
        b.spacedIntervalsDays ? JSON.stringify(b.spacedIntervalsDays) : null,
        b.missedRevisionPolicy || null,
      ]
    );
    await recordAdminAudit(req, 'update_settings', 'club_settings', 'default', b);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to update settings' });
  }
});

// Admin Banners + Upload
fiveAmClubRouter.post('/admin/banners', async (req: Request, res: Response) => {
  try {
    const { title, imageUrl, quote, scheduledDate, isActive } = req.body || {};
    if (!title || !imageUrl || !isSafeMediaUrl(imageUrl)) {
      return res.status(400).json({ success: false, error: 'Valid title and imageUrl required' });
    }
    const id = genId('banner');
    await getPool().query(
      `INSERT INTO public.club_hero_banners (id, title, image_url, quote, scheduled_date, is_active) VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, title, imageUrl, quote || 'Train Like a Hero. Rise Like an Officer.', scheduledDate || null, isActive !== false]
    );
    await recordAdminAudit(req, 'create_banner', 'club_hero_banners', id, { title });
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to create banner' });
  }
});

fiveAmClubRouter.put('/admin/banners/:id', async (req: Request, res: Response) => {
  try {
    const { title, quote, isActive, scheduledDate, displayOrder } = req.body || {};
    await getPool().query(
      `UPDATE public.club_hero_banners SET
        title = COALESCE($2, title),
        quote = COALESCE($3, quote),
        is_active = COALESCE($4, is_active),
        scheduled_date = $5,
        display_order = COALESCE($6, display_order)
       WHERE id = $1`,
      [req.params.id, title || null, quote || null, typeof isActive === 'boolean' ? isActive : null, scheduledDate || null, displayOrder ?? null]
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to update banner' });
  }
});

fiveAmClubRouter.delete('/admin/banners/:id', async (req: Request, res: Response) => {
  try {
    await getPool().query(`DELETE FROM public.club_hero_banners WHERE id = $1`, [req.params.id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to delete banner' });
  }
});

fiveAmClubRouter.post('/admin/upload-image', async (req: Request, res: Response) => {
  try {
    const { dataUrl, filename } = req.body || {};
    const match = String(dataUrl || '').match(/^data:image\/(png|jpeg|jpg|webp);base64,([a-zA-Z0-9+/=\s]+)$/i);
    if (!match) return res.status(400).json({ success: false, error: 'Invalid base64 image' });
    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const dir = path.resolve(process.cwd(), 'data', 'uploads', '5am-club');
    fs.mkdirSync(dir, { recursive: true });
    const safeName = `${Date.now()}-${String(filename || 'banner').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32)}.${ext}`;
    fs.writeFileSync(path.join(dir, safeName), Buffer.from(match[2], 'base64'));
    res.json({ success: true, url: `/uploads/5am-club/${safeName}` });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Upload failed' });
  }
});

// Admin Squads
fiveAmClubRouter.put('/admin/squads/:id', async (req: Request, res: Response) => {
  try {
    const { name, timeSlot, capacity, leaderName, checkinWindowMinutes, isActive } = req.body || {};
    await getPool().query(
      `UPDATE public.club_squads SET
        name = COALESCE($2, name),
        time_slot = COALESCE($3, time_slot),
        capacity = COALESCE($4, capacity),
        leader_name = COALESCE($5, leader_name),
        checkin_window_minutes = COALESCE($6, checkin_window_minutes),
        is_active = COALESCE($7, is_active)
       WHERE id = $1`,
      [req.params.id, name || null, timeSlot || null, capacity ? Number(capacity) : null, leaderName ?? null, checkinWindowMinutes ? Number(checkinWindowMinutes) : null, typeof isActive === 'boolean' ? isActive : null]
    );
    await recordAdminAudit(req, 'update_squad', 'club_squads', req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to update squad' });
  }
});

// Admin Missions
fiveAmClubRouter.get('/admin/missions', async (_req: Request, res: Response) => {
  try {
    const rows = await getPool().query(`SELECT * FROM public.club_daily_missions ORDER BY display_order ASC, created_at DESC`);
    res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load missions' });
  }
});

fiveAmClubRouter.post('/admin/missions', async (req: Request, res: Response) => {
  try {
    const { title, description, missionType, targetMinutes, targetCount, frequency, isPublished } = req.body || {};
    if (!title) return res.status(400).json({ success: false, error: 'Title required' });
    const id = genId('mission');
    await getPool().query(
      `INSERT INTO public.club_daily_missions (id, title, description, mission_type, target_minutes, target_count, frequency, is_published)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, title, description || '', missionType || 'custom', Number(targetMinutes || 0), Number(targetCount || 1), frequency || 'daily', isPublished !== false]
    );
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to create mission' });
  }
});

fiveAmClubRouter.put('/admin/missions/:id', async (req: Request, res: Response) => {
  try {
    const { title, description, isPublished, targetMinutes, targetCount } = req.body || {};
    await getPool().query(
      `UPDATE public.club_daily_missions SET
        title = COALESCE($2, title),
        description = COALESCE($3, description),
        is_published = COALESCE($4, is_published),
        target_minutes = COALESCE($5, target_minutes),
        target_count = COALESCE($6, target_count)
       WHERE id = $1`,
      [req.params.id, title || null, description ?? null, typeof isPublished === 'boolean' ? isPublished : null, targetMinutes ?? null, targetCount ?? null]
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to update mission' });
  }
});

fiveAmClubRouter.delete('/admin/missions/:id', async (req: Request, res: Response) => {
  try {
    await getPool().query(`DELETE FROM public.club_daily_missions WHERE id = $1`, [req.params.id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to delete mission' });
  }
});

// Admin Wellness
fiveAmClubRouter.get('/admin/wellness', async (_req: Request, res: Response) => {
  try {
    const rows = await getPool().query(`SELECT * FROM public.wellness_activities ORDER BY display_order ASC`);
    res.json({ success: true, data: rows.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load wellness' });
  }
});

fiveAmClubRouter.put('/admin/wellness/activity/:id', async (req: Request, res: Response) => {
  try {
    const { title, description, suggestedMinutes, isPublished } = req.body || {};
    await getPool().query(
      `UPDATE public.wellness_activities SET
        title = COALESCE($2, title),
        description = COALESCE($3, description),
        suggested_minutes = COALESCE($4, suggested_minutes),
        is_published = COALESCE($5, is_published)
       WHERE id = $1`,
      [req.params.id, title || null, description || null, suggestedMinutes ? Number(suggestedMinutes) : null, typeof isPublished === 'boolean' ? isPublished : null]
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to update wellness activity' });
  }
});

// Admin Revision Content & Techniques
fiveAmClubRouter.get('/admin/revision/content', async (_req: Request, res: Response) => {
  try {
    const p = getPool();
    const [subjects, topics, content, flashcards, techniques] = await Promise.all([
      p.query(`SELECT * FROM public.revision_subjects ORDER BY exam_id, display_order`),
      p.query(`SELECT * FROM public.revision_topics ORDER BY subject_id, display_order`),
      p.query(`SELECT * FROM public.revision_content ORDER BY updated_at DESC`),
      p.query(`SELECT * FROM public.revision_flashcards ORDER BY topic_id, display_order`),
      p.query(`SELECT * FROM public.revision_techniques ORDER BY display_order ASC`),
    ]);
    res.json({
      success: true,
      data: {
        subjects: subjects.rows,
        topics: topics.rows,
        content: content.rows,
        flashcards: flashcards.rows,
        techniques: techniques.rows,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load admin revision data' });
  }
});

fiveAmClubRouter.post('/admin/revision/subjects', async (req: Request, res: Response) => {
  try {
    const { examId, name, description, accentColor } = req.body || {};
    if (!name) return res.status(400).json({ success: false, error: 'Subject name required' });
    const id = genId('subj');
    const slug = `${String(examId || 'upsc').toLowerCase()}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    await getPool().query(
      `INSERT INTO public.revision_subjects (id, exam_id, name, slug, description, accent_color) VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, examId || 'UPSC', name, slug, description || '', accentColor || '#5736D9']
    );
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to create subject' });
  }
});

fiveAmClubRouter.post('/admin/revision/topics', async (req: Request, res: Response) => {
  try {
    const { subjectId, title, subtopicGroup, difficulty, estimatedMinutes } = req.body || {};
    if (!subjectId || !title) return res.status(400).json({ success: false, error: 'subjectId and title required' });
    const id = genId('topic');
    await getPool().query(
      `INSERT INTO public.revision_topics (id, subject_id, title, subtopic_group, difficulty, estimated_minutes) VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, subjectId, title, subtopicGroup || 'Core Concepts', difficulty || 'medium', Number(estimatedMinutes || 30)]
    );
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to create topic' });
  }
});

fiveAmClubRouter.put('/admin/revision/content/:topicId', async (req: Request, res: Response) => {
  try {
    const topicId = req.params.topicId;
    const { status, overview, notesMd, keyPoints, oneMinSummary, memoryTriggers, sourceReferences } = req.body || {};
    const p = getPool();
    const existing = await p.query(`SELECT id FROM public.revision_content WHERE topic_id = $1 ORDER BY updated_at DESC LIMIT 1`, [topicId]);
    if (existing.rows[0]) {
      await p.query(
        `UPDATE public.revision_content SET
          status = COALESCE($2, status),
          overview = COALESCE($3, overview),
          notes_md = COALESCE($4, notes_md),
          key_points_json = COALESCE($5::jsonb, key_points_json),
          one_min_summary = COALESCE($6, one_min_summary),
          memory_triggers_json = COALESCE($7::jsonb, memory_triggers_json),
          source_references_json = COALESCE($8::jsonb, source_references_json),
          published_at = CASE WHEN $2 = 'published' THEN NOW() ELSE published_at END,
          updated_at = NOW()
         WHERE id = $1`,
        [
          existing.rows[0].id,
          status || null,
          overview ?? null,
          notesMd ?? null,
          keyPoints ? JSON.stringify(keyPoints) : null,
          oneMinSummary ?? null,
          memoryTriggers ? JSON.stringify(memoryTriggers) : null,
          sourceReferences ? JSON.stringify(sourceReferences) : null,
        ]
      );
    } else {
      await p.query(
        `INSERT INTO public.revision_content (id, topic_id, status, overview, notes_md, key_points_json, one_min_summary, memory_triggers_json, source_references_json, published_at)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8::jsonb, $9::jsonb, CASE WHEN $3 = 'published' THEN NOW() ELSE NULL END)`,
        [
          genId('rc'),
          topicId,
          status || 'published',
          overview || '',
          notesMd || '',
          JSON.stringify(keyPoints || []),
          oneMinSummary || '',
          JSON.stringify(memoryTriggers || []),
          JSON.stringify(sourceReferences || []),
        ]
      );
    }
    await recordAdminAudit(req, 'upsert_revision_content', 'revision_content', topicId, { status });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to save content' });
  }
});

fiveAmClubRouter.post('/admin/revision/flashcards', async (req: Request, res: Response) => {
  try {
    const { topicId, frontText, backText, hint, difficulty } = req.body || {};
    if (!topicId || !frontText || !backText) return res.status(400).json({ success: false, error: 'topicId, frontText, backText required' });
    const id = genId('fc');
    await getPool().query(
      `INSERT INTO public.revision_flashcards (id, topic_id, front_text, back_text, hint, difficulty, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'published')`,
      [id, topicId, frontText, backText, hint || '', difficulty || 'medium']
    );
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to create flashcard' });
  }
});

fiveAmClubRouter.delete('/admin/revision/flashcards/:id', async (req: Request, res: Response) => {
  try {
    await getPool().query(`DELETE FROM public.revision_flashcards WHERE id = $1`, [req.params.id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to delete flashcard' });
  }
});

fiveAmClubRouter.put('/admin/revision/techniques/:id', async (req: Request, res: Response) => {
  try {
    const { name, description, recommendedFor, isVisible } = req.body || {};
    await getPool().query(
      `UPDATE public.revision_techniques SET
        name = COALESCE($2, name),
        description = COALESCE($3, description),
        recommended_for = COALESCE($4, recommended_for),
        is_visible = COALESCE($5, is_visible)
       WHERE id = $1`,
      [req.params.id, name || null, description || null, recommendedFor || null, typeof isVisible === 'boolean' ? isVisible : null]
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to update technique' });
  }
});

// Admin Hero Gift Claims & Milestones
fiveAmClubRouter.put('/admin/hero/gift-claims/:id', async (req: Request, res: Response) => {
  try {
    const { status, trackingNumber, adminNotes } = req.body || {};
    await getPool().query(
      `UPDATE public.club_gift_claims SET
        status = COALESCE($2, status),
        tracking_number = COALESCE($3, tracking_number),
        admin_notes = COALESCE($4, admin_notes),
        updated_at = NOW()
       WHERE id = $1`,
      [req.params.id, status || null, trackingNumber ?? null, adminNotes ?? null]
    );
    await recordAdminAudit(req, 'update_gift_claim', 'club_gift_claims', req.params.id, { status, trackingNumber });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to update gift claim' });
  }
});

// Admin RBAC Roles
fiveAmClubRouter.get('/admin/roles', async (_req: Request, res: Response) => {
  try {
    const p = getPool();
    const [roles, logs] = await Promise.all([
      p.query(`SELECT * FROM public.club_admin_roles ORDER BY updated_at DESC`),
      p.query(`SELECT * FROM public.club_admin_audit_logs ORDER BY created_at DESC LIMIT 30`),
    ]);
    res.json({ success: true, data: { roles: roles.rows, auditLogs: logs.rows } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to load roles' });
  }
});

fiveAmClubRouter.put('/admin/roles', async (req: Request, res: Response) => {
  try {
    const { adminUsername, role, permissions } = req.body || {};
    if (!adminUsername || !role) return res.status(400).json({ success: false, error: 'adminUsername and role required' });
    await getPool().query(
      `INSERT INTO public.club_admin_roles (id, admin_username, role, permissions_json, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, NOW())
       ON CONFLICT (admin_username)
       DO UPDATE SET role = $3, permissions_json = $4::jsonb, updated_at = NOW()`,
      [genId('crole'), adminUsername, role, JSON.stringify(permissions || {})]
    );
    await recordAdminAudit(req, 'update_admin_role', 'club_admin_roles', adminUsername, { role });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to save role' });
  }
});

fiveAmClubRouter.get('/admin/analytics/export', async (_req: Request, res: Response) => {
  try {
    const rows = await getPool().query(`
      SELECT a.id, a.name, a.email, cm.squad_id, cm.state_name,
             COALESCE(hp.current_streak_days, 0) AS streak,
             COALESCE(hp.total_valid_days, 0) AS valid_days,
             COALESCE(hp.current_stage_number, 0) AS stage
      FROM public.club_memberships cm
      JOIN public.aspirants a ON a.id = cm.student_id
      LEFT JOIN public.club_hero_progress hp ON hp.student_id = a.id
      ORDER BY valid_days DESC
    `);
    const header = 'Student ID,Name,Email,Squad,State,Current Streak,Total Valid Days,Hero Stage\n';
    const csv = header + rows.rows.map((r: any) =>
      [r.id, r.name, r.email, r.squad_id || '', r.state_name || '', r.streak, r.valid_days, r.stage]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    ).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="notutorr-5am-club-analytics.csv"');
    res.send(csv);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Export failed' });
  }
});
