import type { FocusSessionPhase, FocusTimerSettings } from '../types/focusTimer';

export const FOCUS_SETTINGS_STORAGE_KEY = 'notutorr_focus_timer_settings_v2';
export const FOCUS_RUNTIME_STORAGE_KEY = 'notutorr_focus_timer_runtime_v2';

export interface FocusRuntimeSnapshot {
  phase: FocusSessionPhase;
  isRunning: boolean;
  hasStartedCurrentPhase: boolean;
  startedAtIso: string | null;
  targetEndAtMs: number | null;
  remainingMs: number;
  sessionDurationMs: number;
  currentSessionNumber: number; // 1-based study session counter
  sessionsSinceLongBreak: number; // 0..sessionsBeforeLongBreak-1
  completedStudyInRun: number;
}

export function getPhaseDurationSeconds(phase: FocusSessionPhase, settings: FocusTimerSettings): number {
  if (phase === 'short_break') {
    return Math.max(1, settings.shortBreakMinutes) * 60;
  }
  if (phase === 'long_break') {
    return Math.max(1, settings.longBreakMinutes) * 60;
  }
  const studyMin = Math.max(1, settings.studyHours * 60 + settings.studyMinutes);
  return studyMin * 60;
}

export function createInitialRuntimeSnapshot(settings: FocusTimerSettings): FocusRuntimeSnapshot {
  const durationMs = getPhaseDurationSeconds('study', settings) * 1000;
  return {
    phase: 'study',
    isRunning: false,
    hasStartedCurrentPhase: false,
    startedAtIso: null,
    targetEndAtMs: null,
    remainingMs: durationMs,
    sessionDurationMs: durationMs,
    currentSessionNumber: 1,
    sessionsSinceLongBreak: 0,
    completedStudyInRun: 0,
  };
}

export function loadPersistedRuntime(settings: FocusTimerSettings): FocusRuntimeSnapshot {
  try {
    const raw = localStorage.getItem(FOCUS_RUNTIME_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FocusRuntimeSnapshot;
      if (parsed && typeof parsed.remainingMs === 'number' && typeof parsed.sessionDurationMs === 'number') {
        if (parsed.isRunning && parsed.targetEndAtMs) {
          const left = Math.max(0, parsed.targetEndAtMs - Date.now());
          return { ...parsed, remainingMs: left };
        }
        return parsed;
      }
    }
  } catch {
    // fallback cleanly
  }
  return createInitialRuntimeSnapshot(settings);
}

export function savePersistedRuntime(snapshot: FocusRuntimeSnapshot): void {
  try {
    localStorage.setItem(FOCUS_RUNTIME_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore storage quota errors
  }
}

export function computeSecondsLeft(snapshot: FocusRuntimeSnapshot, nowMs = Date.now()): number {
  const ms = snapshot.isRunning && snapshot.targetEndAtMs
    ? Math.max(0, snapshot.targetEndAtMs - nowMs)
    : Math.max(0, snapshot.remainingMs);
  return Math.ceil(ms / 1000);
}

export function formatFocusClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatDurationCompact(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m`;
  return `${safe}s`;
}

export function computeNextTransition(
  current: FocusRuntimeSnapshot,
  settings: FocusTimerSettings,
  options: { autoStart: boolean; wasCompletedNaturally: boolean }
): { next: FocusRuntimeSnapshot; cycleSeriesFinished: boolean } {
  const now = Date.now();

  if (current.phase === 'study') {
    const newCompletedInRun = options.wasCompletedNaturally
      ? current.completedStudyInRun + 1
      : current.completedStudyInRun;
    const nextSinceLong = current.sessionsSinceLongBreak + 1;
    const shouldTakeLongBreak = nextSinceLong >= Math.max(2, settings.sessionsBeforeLongBreak);
    const nextPhase: FocusSessionPhase = shouldTakeLongBreak ? 'long_break' : 'short_break';
    const nextDurationMs = getPhaseDurationSeconds(nextPhase, settings) * 1000;

    const autoRun = options.autoStart;
    return {
      cycleSeriesFinished: false,
      next: {
        phase: nextPhase,
        isRunning: autoRun,
        hasStartedCurrentPhase: autoRun,
        startedAtIso: autoRun ? new Date(now).toISOString() : null,
        targetEndAtMs: autoRun ? now + nextDurationMs : null,
        remainingMs: nextDurationMs,
        sessionDurationMs: nextDurationMs,
        currentSessionNumber: current.currentSessionNumber,
        sessionsSinceLongBreak: shouldTakeLongBreak ? 0 : nextSinceLong,
        completedStudyInRun: newCompletedInRun,
      },
    };
  }

  // Exiting short_break or long_break -> next study session (or wrap up finished fixed run)
  const hitMaxCycles =
    !settings.isIndefinite && current.completedStudyInRun >= Math.max(1, settings.totalSessions);

  const nextDurationMs = getPhaseDurationSeconds('study', settings) * 1000;
  if (hitMaxCycles) {
    return {
      cycleSeriesFinished: true,
      next: {
        phase: 'study',
        isRunning: false,
        hasStartedCurrentPhase: false,
        startedAtIso: null,
        targetEndAtMs: null,
        remainingMs: nextDurationMs,
        sessionDurationMs: nextDurationMs,
        currentSessionNumber: 1,
        sessionsSinceLongBreak: 0,
        completedStudyInRun: 0,
      },
    };
  }

  const autoRun = options.autoStart;
  return {
    cycleSeriesFinished: false,
    next: {
      phase: 'study',
      isRunning: autoRun,
      hasStartedCurrentPhase: autoRun,
      startedAtIso: autoRun ? new Date(now).toISOString() : null,
      targetEndAtMs: autoRun ? now + nextDurationMs : null,
      remainingMs: nextDurationMs,
      sessionDurationMs: nextDurationMs,
      currentSessionNumber: current.currentSessionNumber + 1,
      sessionsSinceLongBreak: current.sessionsSinceLongBreak,
      completedStudyInRun: current.completedStudyInRun,
    },
  };
}

export function playFocusChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [528, 660, 792];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.5);
    });
  } catch {
    // ignore Web Audio blocks
  }
}

export function triggerDesktopFocusNotification(title: string, body: string): void {
  try {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  } catch {
    // ignore Notification API restrictions
  }
}
