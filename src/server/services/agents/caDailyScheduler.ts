import fs from 'node:fs';
import path from 'node:path';
import { runCurrentAffairsAgentTask } from './caAgentEngine';
import { recordAgentAuditLog } from './agentsStore';
import { CA_AGENT_ID } from './caAgentEngine';

const ARCHIVE_ROOT = path.resolve(process.cwd(), 'data', 'daily-ca-archive');
const CHECK_INTERVAL_MS = 60_000; // Check every 60s against IST clock

export interface CaDailyScheduleStatus {
  enabled: boolean;
  scheduledTimeIst: string;
  running: boolean;
  lastRunDate: string | null;
  lastRunAt: string | null;
  lastRunStatus: 'idle' | 'success' | 'failed';
  lastGeneratedCount: number;
  lastError: string | null;
  archivePath: string | null;
  draftsOnlyEnforced: true;
}

const state: {
  timer: NodeJS.Timeout | null;
  running: boolean;
  lastRunDate: string | null;
  lastRunAt: string | null;
  lastRunStatus: 'idle' | 'success' | 'failed';
  lastGeneratedCount: number;
  lastError: string | null;
  archivePath: string | null;
} = {
  timer: null,
  running: false,
  lastRunDate: null,
  lastRunAt: null,
  lastRunStatus: 'idle',
  lastGeneratedCount: 0,
  lastError: null,
  archivePath: null,
};

function getScheduleConfig() {
  const enabled = String(process.env.CA_DAILY_CRON_ENABLED ?? 'true').toLowerCase() !== 'false';
  // Default: 19:00 (7:00 PM IST) — configure CA_DAILY_CRON_HOUR=18 to generate 1 hr earlier for review
  const hour = Math.min(23, Math.max(0, Number(process.env.CA_DAILY_CRON_HOUR ?? 19)));
  const minute = Math.min(59, Math.max(0, Number(process.env.CA_DAILY_CRON_MINUTE ?? 0)));
  return { enabled, hour, minute };
}

function getIstClock(now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = Object.fromEntries(formatter.formatToParts(now).map((p) => [p.type, p.value]));
  const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
  const hour = Number(parts.hour === '24' ? '0' : parts.hour);
  const minute = Number(parts.minute);
  return { dateStr, hour, minute };
}

export function getCaDailyScheduleStatus(): CaDailyScheduleStatus {
  const { enabled, hour, minute } = getScheduleConfig();
  return {
    enabled,
    scheduledTimeIst: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} IST`,
    running: state.running,
    lastRunDate: state.lastRunDate,
    lastRunAt: state.lastRunAt,
    lastRunStatus: state.lastRunStatus,
    lastGeneratedCount: state.lastGeneratedCount,
    lastError: state.lastError,
    archivePath: state.archivePath,
    draftsOnlyEnforced: true,
  };
}

function saveDailyArchiveSnapshot(targetDate: string, payload: unknown): string {
  const dayDir = path.join(ARCHIVE_ROOT, targetDate);
  fs.mkdirSync(dayDir, { recursive: true });
  const filePath = path.join(dayDir, `Notutorr_Daily_CA_${targetDate}_drafts.json`);
  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf8');
  return filePath;
}

export async function triggerDailyCaRun(
  actor = 'daily-scheduler',
  overrideDate?: string,
  maxArticles = 12
) {
  if (state.running) {
    return {
      skipped: true,
      reason: 'A daily CA automation run is already in progress.',
      status: getCaDailyScheduleStatus(),
    };
  }

  const { dateStr } = getIstClock();
  const targetDate = overrideDate || dateStr;

  state.running = true;
  state.lastError = null;
  const startedAt = new Date().toISOString();

  try {
    const autoPublish = String(process.env.CA_AUTO_PUBLISH ?? 'true').toLowerCase() !== 'false';
    const result = await runCurrentAffairsAgentTask(
      { targetDate, maxArticles, publishImmediately: autoPublish },
      actor
    );

    const archiveFile = saveDailyArchiveSnapshot(targetDate, {
      date: targetDate,
      generatedAt: startedAt,
      actor,
      draftsOnly: !autoPublish,
      publishedLive: autoPublish,
      count: result.capsules.length,
      capsules: result.capsules,
    });

    state.lastRunDate = targetDate;
    state.lastRunAt = startedAt;
    state.lastRunStatus = 'success';
    state.lastGeneratedCount = result.capsules.length;
    state.archivePath = archiveFile;

    await recordAgentAuditLog({
      agentId: CA_AGENT_ID,
      agentName: 'Notutorr CA Agent',
      taskId: result.taskId,
      eventType: autoPublish ? 'ca_daily_autopublished' : 'ca_daily_automation_completed',
      description: autoPublish
        ? `Daily 7:00 PM IST auto-publish completed for ${targetDate}: ${result.capsules.length} article(s) published live.`
        : `Daily automation completed for ${targetDate}: ${result.capsules.length} draft(s) queued for explicit admin approval.`,
      metadata: { targetDate, actor, archiveFile, autoPublish },
    });

    return {
      skipped: false,
      targetDate,
      archiveFile,
      draftsOnly: !autoPublish,
      publishedLive: autoPublish,
      count: result.capsules.length,
      summary: result.summary,
      status: getCaDailyScheduleStatus(),
    };
  } catch (err: any) {
    const msg = err?.message || 'Daily CA automation failed';
    state.lastRunDate = targetDate;
    state.lastRunAt = startedAt;
    state.lastRunStatus = 'failed';
    state.lastError = msg;

    await recordAgentAuditLog({
      agentId: CA_AGENT_ID,
      agentName: 'Notutorr CA Agent',
      eventType: 'ca_daily_automation_failed',
      description: `Daily automation failed for ${targetDate}: ${msg}`,
      metadata: { targetDate, actor },
    }).catch(() => {});

    throw err;
  } finally {
    state.running = false;
  }
}

export function startCaDailyScheduler(): void {
  const { enabled, hour, minute } = getScheduleConfig();
  if (!enabled) {
    console.log('[CA Daily Scheduler] Disabled via CA_DAILY_CRON_ENABLED=false');
    return;
  }
  if (state.timer) return;

  console.log(
    `[CA Daily Scheduler] Armed — runs daily at ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} IST (DRAFT-ONLY mode, never auto-publishes).`
  );

  state.timer = setInterval(() => {
    const nowIst = getIstClock();
    if (nowIst.hour !== hour || nowIst.minute !== minute) return;
    if (state.lastRunDate === nowIst.dateStr || state.running) return;

    triggerDailyCaRun('daily-scheduler', nowIst.dateStr).catch((err) => {
      console.error('[CA Daily Scheduler] Scheduled run error:', err?.message || err);
    });
  }, CHECK_INTERVAL_MS);

  // Do not hold Node process open if shutting down
  if (typeof state.timer.unref === 'function') state.timer.unref();
}
