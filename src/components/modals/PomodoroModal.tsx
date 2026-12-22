import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Settings,
  X,
  Coffee,
  Clock,
  CheckCircle2,
  History,
  Bell,
  Volume2,
  Lock,
  Sparkles,
} from 'lucide-react';
import type {
  FocusSessionRecord,
  FocusTimerAdminConfig,
  FocusTimerDailySummary,
  FocusTimerPreset,
  FocusTimerSettings,
} from '../../types/focusTimer';
import {
  FocusRuntimeSnapshot,
  formatDurationCompact,
  formatFocusClock,
} from '../../services/focusTimerEngine';

interface PomodoroModalProps {
  isOpen: boolean;
  onClose: () => void;
  runtime: FocusRuntimeSnapshot;
  secondsLeft: number;
  settings: FocusTimerSettings;
  adminConfig: FocusTimerAdminConfig;
  summary: FocusTimerDailySummary;
  recentHistory: FocusSessionRecord[];
  completionBanner: string | null;
  onStartOrResume: () => void;
  onPause: () => void;
  onResetCurrent: () => void;
  onSkipSession: () => void;
  onApplyPreset: (preset: FocusTimerPreset) => void;
  onSaveSettings: (nextSettings: FocusTimerSettings) => Promise<void>;
}

export const PomodoroModal: React.FC<PomodoroModalProps> = ({
  isOpen,
  onClose,
  runtime,
  secondsLeft,
  settings,
  adminConfig,
  summary,
  recentHistory,
  completionBanner,
  onStartOrResume,
  onPause,
  onResetCurrent,
  onSkipSession,
  onApplyPreset,
  onSaveSettings,
}) => {
  const [viewMode, setViewMode] = useState<'timer' | 'settings' | 'history'>('timer');
  const [draft, setDraft] = useState<FocusTimerSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(settings);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  if (!adminConfig.isEnabled) {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md bg-[#172235] rounded-[16px] border border-[#293A52] p-6 text-center text-[#F4F7FC] space-y-3"
          onClick={(e) => e.stopPropagation()}
        >
          <Clock className="w-8 h-8 text-[#3294FF] mx-auto" />
          <h3 className="text-base font-bold">Focus Timer Unavailable</h3>
          <p className="text-xs text-[#A6B1C2]">
            The Deep Focus Study Timer is currently disabled by the administrator.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#1677F8] text-xs font-semibold text-white cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const totalSec = Math.max(1, Math.round(runtime.sessionDurationMs / 1000));
  const progressPct = Math.min(100, Math.max(0, Math.round(((totalSec - secondsLeft) / totalSec) * 100)));
  const formattedTime = formatFocusClock(secondsLeft);

  const phaseMeta =
    runtime.phase === 'short_break'
      ? { label: 'Short Break', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30', bar: 'bg-emerald-500' }
      : runtime.phase === 'long_break'
        ? { label: 'Long Break', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30', bar: 'bg-amber-500' }
        : { label: 'Deep Focus', color: 'text-[#3294FF]', bg: 'bg-[#1677F8]/15 border-[#1677F8]/30', bar: 'bg-[#1677F8]' };

  const publishedPresets = (adminConfig.presets || []).filter((p) => p.isPublished);
  const canCustomize = adminConfig.allowStudentCustomization;
  const limits = adminConfig.durationLimits;

  const sessionCountLabel = settings.isIndefinite
    ? `Session ${runtime.currentSessionNumber} · Indefinite`
    : `Session ${runtime.currentSessionNumber} of ${settings.totalSessions}`;

  const primaryButtonLabel = runtime.isRunning
    ? 'Pause'
    : runtime.hasStartedCurrentPhase && secondsLeft < totalSec
      ? 'Resume'
      : 'Start Focus';

  const handleSaveDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError(null);
    setSavingSettings(true);
    try {
      await onSaveSettings({ ...draft, activePresetId: 'custom' });
      setViewMode('timer');
    } catch (err: any) {
      setSettingsError(err?.message || 'Unable to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleBrowserNotif = async (checked: boolean) => {
    if (checked && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        try {
          await Notification.requestPermission();
        } catch {
          // ignore
        }
      }
    }
    setDraft((prev) => ({ ...prev, browserNotificationsEnabled: checked }));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#172235] rounded-[16px] border border-[#293A52] shadow-2xl overflow-hidden text-[#F4F7FC] flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-5 py-4 bg-[#141B26] border-b border-[#293A52] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${phaseMeta.bg} ${phaseMeta.color}`}>
              {phaseMeta.label}
            </span>
            <span className="text-xs font-medium text-[#A6B1C2] truncate">
              {sessionCountLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'history' ? 'timer' : 'history')}
              className={`p-2 rounded-lg text-xs transition-colors cursor-pointer ${
                viewMode === 'history'
                  ? 'bg-[#1677F8] text-white'
                  : 'text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D]'
              }`}
              title="Study Session History"
            >
              <History className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'settings' ? 'timer' : 'settings')}
              className={`p-2 rounded-lg text-xs transition-colors cursor-pointer ${
                viewMode === 'settings'
                  ? 'bg-[#1677F8] text-white'
                  : 'text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D]'
              }`}
              title="Timer Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D] cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Completion Notification Strip */}
        {completionBanner && (
          <div className="px-5 py-2.5 bg-emerald-500/15 border-b border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{completionBanner}</span>
          </div>
        )}

        {/* VIEW 1: PRIMARY TIMER INTERFACE */}
        {viewMode === 'timer' && (
          <div className="p-5 sm:p-6 space-y-6 overflow-y-auto">
            {/* Presets Strip */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 p-1.5 bg-[#141B26] rounded-[12px] border border-[#293A52]">
              {publishedPresets.map((preset) => {
                const isSelected = settings.activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={!canCustomize || runtime.isRunning}
                    onClick={() => onApplyPreset(preset)}
                    title={runtime.isRunning ? 'Pause or reset to switch preset' : preset.label}
                    className={`px-2.5 py-1.5 rounded-[8px] text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'bg-[#1677F8] text-white shadow-xs'
                        : 'text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D]'
                    }`}
                  >
                    {preset.studyMinutes}m / {preset.shortBreakMinutes}m
                  </button>
                );
              })}
              {canCustomize && (
                <button
                  type="button"
                  onClick={() => setViewMode('settings')}
                  className={`px-2.5 py-1.5 rounded-[8px] text-[11px] font-semibold transition-colors cursor-pointer ${
                    settings.activePresetId === 'custom'
                      ? 'bg-[#1677F8] text-white shadow-xs'
                      : 'text-[#3294FF] hover:bg-[#1B293D]'
                  }`}
                >
                  Custom Mode
                </button>
              )}
            </div>

            {/* Countdown Focus Block */}
            <div className="text-center space-y-4 py-2">
              <div className="text-6xl sm:text-7xl font-mono font-bold tracking-tight text-[#F4F7FC] tabular-nums">
                {formattedTime}
              </div>

              {/* Clean Progress Bar */}
              <div className="max-w-xs mx-auto space-y-1.5">
                <div className="h-2 w-full bg-[#141B26] rounded-full overflow-hidden border border-[#293A52]">
                  <div
                    style={{ width: `${progressPct}%` }}
                    className={`h-full transition-all duration-300 ${phaseMeta.bar}`}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#A6B1C2]">
                  <span>
                    Completed: <strong className="text-[#F4F7FC]">{summary.todayCompletedSessions}</strong>
                  </span>
                  <span>
                    Long break after{' '}
                    <strong className="text-[#F4F7FC]">
                      {Math.max(1, settings.sessionsBeforeLongBreak - runtime.sessionsSinceLongBreak)}
                    </strong>{' '}
                    more
                  </span>
                </div>
              </div>
            </div>

            {/* Controls Row: Reset | Start/Pause/Resume | Skip */}
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onResetCurrent}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-[#293A52] bg-[#141B26] text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D] text-xs font-semibold transition-colors cursor-pointer"
                title="Reset current session"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>

              <button
                type="button"
                onClick={runtime.isRunning ? onPause : onStartOrResume}
                className={`px-7 py-3 rounded-full font-semibold text-sm flex items-center gap-2 shadow-md transition-all cursor-pointer ${
                  runtime.isRunning
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'bg-[#1677F8] hover:bg-[#3294FF] text-white shadow-blue-500/25'
                }`}
              >
                {runtime.isRunning ? (
                  <>
                    <Pause className="w-4 h-4 fill-white" />
                    {primaryButtonLabel}
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    {primaryButtonLabel}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onSkipSession}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-[#293A52] bg-[#141B26] text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D] text-xs font-semibold transition-colors cursor-pointer"
                title="Skip to next session"
              >
                <SkipForward className="w-4 h-4" />
                Skip
              </button>
            </div>

            {/* Compact Daily Performance Summary */}
            <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[#293A52]">
              <div className="bg-[#141B26] rounded-[12px] border border-[#293A52] p-3 text-center">
                <p className="text-[10px] uppercase tracking-wider text-[#A6B1C2] font-semibold">
                  Today&apos;s Focus
                </p>
                <p className="text-sm font-bold text-[#F4F7FC] mt-0.5 tabular-nums">
                  {formatDurationCompact(summary.todayFocusedSeconds)}
                </p>
              </div>
              <div className="bg-[#141B26] rounded-[12px] border border-[#293A52] p-3 text-center">
                <p className="text-[10px] uppercase tracking-wider text-[#A6B1C2] font-semibold">
                  Sessions Done
                </p>
                <p className="text-sm font-bold text-[#F4F7FC] mt-0.5 tabular-nums">
                  {summary.todayCompletedSessions}
                </p>
              </div>
              <div className="bg-[#141B26] rounded-[12px] border border-[#293A52] p-3 text-center">
                <p className="text-[10px] uppercase tracking-wider text-[#A6B1C2] font-semibold">
                  Breaks Taken
                </p>
                <p className="text-sm font-bold text-[#F4F7FC] mt-0.5 tabular-nums">
                  {summary.todayBreaksTaken}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: CUSTOMIZABLE SETTINGS PANEL */}
        {viewMode === 'settings' && (
          <form onSubmit={handleSaveDraft} className="p-5 sm:p-6 space-y-5 overflow-y-auto">
            {!canCustomize && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
                <Lock className="w-4 h-4 shrink-0" />
                <span>Timer customization is locked by your academy administrator.</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                  Study Hours (0–5)
                </label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  disabled={!canCustomize}
                  value={draft.studyHours}
                  onChange={(e) =>
                    setDraft({ ...draft, studyHours: Math.max(0, Math.min(5, Number(e.target.value))) })
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC] disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                  Study Minutes ({draft.studyHours === 0 ? '1–59' : '0–59'})
                </label>
                <input
                  type="number"
                  min={draft.studyHours === 0 ? 1 : 0}
                  max={59}
                  disabled={!canCustomize}
                  value={draft.studyMinutes}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      studyMinutes: Math.max(
                        draft.studyHours === 0 ? 1 : 0,
                        Math.min(59, Number(e.target.value))
                      ),
                    })
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC] disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                  Short Break ({limits.minShortBreakMinutes}–{limits.maxShortBreakMinutes}m)
                </label>
                <input
                  type="number"
                  min={limits.minShortBreakMinutes}
                  max={limits.maxShortBreakMinutes}
                  disabled={!canCustomize}
                  value={draft.shortBreakMinutes}
                  onChange={(e) =>
                    setDraft({ ...draft, shortBreakMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC] disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                  Long Break ({limits.minLongBreakMinutes}–{limits.maxLongBreakMinutes}m)
                </label>
                <input
                  type="number"
                  min={limits.minLongBreakMinutes}
                  max={limits.maxLongBreakMinutes}
                  disabled={!canCustomize}
                  value={draft.longBreakMinutes}
                  onChange={(e) =>
                    setDraft({ ...draft, longBreakMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC] disabled:opacity-50"
                />
              </div>
            </div>

            {/* Long Break Frequency */}
            <div>
              <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1.5">
                Sessions Before Long Break
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {[2, 3, 4, 5, 6].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    disabled={!canCustomize}
                    onClick={() => setDraft({ ...draft, sessionsBeforeLongBreak: cnt })}
                    className={`py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                      draft.sessionsBeforeLongBreak === cnt
                        ? 'bg-[#1677F8] border-[#1677F8] text-white'
                        : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2] hover:text-white'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            {/* Study Cycles */}
            <div className="grid grid-cols-2 gap-3.5 items-end">
              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                  Number of Study Cycles
                </label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  disabled={!canCustomize || draft.isIndefinite}
                  value={draft.totalSessions}
                  onChange={(e) =>
                    setDraft({ ...draft, totalSessions: Math.max(1, Math.min(24, Number(e.target.value))) })
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC] disabled:opacity-50"
                />
              </div>

              <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-xs font-medium text-[#F4F7FC] cursor-pointer">
                <span>Continue Indefinitely</span>
                <input
                  type="checkbox"
                  disabled={!canCustomize}
                  checked={draft.isIndefinite}
                  onChange={(e) => setDraft({ ...draft, isIndefinite: e.target.checked })}
                  className="w-4 h-4 accent-[#1677F8]"
                />
              </label>
            </div>

            {/* Auto Transition & Notification Preferences */}
            <div className="space-y-2.5 pt-2 border-t border-[#293A52]">
              <label className="flex items-center justify-between gap-3 text-xs text-[#F4F7FC] cursor-pointer">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#3294FF]" />
                  Automatic Break &amp; Study Transitions
                </span>
                <input
                  type="checkbox"
                  disabled={!canCustomize}
                  checked={draft.autoTransition}
                  onChange={(e) => setDraft({ ...draft, autoTransition: e.target.checked })}
                  className="w-4 h-4 accent-[#1677F8]"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-xs text-[#F4F7FC] cursor-pointer">
                <span className="flex items-center gap-2">
                  <Volume2 className="w-3.5 h-3.5 text-[#3294FF]" />
                  Sound Notification Chime
                </span>
                <input
                  type="checkbox"
                  disabled={!canCustomize}
                  checked={draft.soundEnabled}
                  onChange={(e) => setDraft({ ...draft, soundEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#1677F8]"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-xs text-[#F4F7FC] cursor-pointer">
                <span className="flex items-center gap-2">
                  <Bell className="w-3.5 h-3.5 text-[#3294FF]" />
                  Browser Desktop Notifications
                </span>
                <input
                  type="checkbox"
                  disabled={!canCustomize}
                  checked={draft.browserNotificationsEnabled}
                  onChange={(e) => handleToggleBrowserNotif(e.target.checked)}
                  className="w-4 h-4 accent-[#1677F8]"
                />
              </label>
            </div>

            {settingsError && (
              <p className="text-xs text-rose-400 font-medium">{settingsError}</p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#293A52]">
              <button
                type="button"
                onClick={() => setViewMode('timer')}
                className="px-4 py-2 rounded-lg border border-[#293A52] bg-[#141B26] text-xs font-semibold text-[#A6B1C2] hover:text-white cursor-pointer"
              >
                Back
              </button>
              {canCustomize && (
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-2 rounded-lg bg-[#1677F8] hover:bg-[#3294FF] text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  {savingSettings ? 'Saving...' : 'Save Settings'}
                </button>
              )}
            </div>
          </form>
        )}

        {/* VIEW 3: STUDY SESSION HISTORY */}
        {viewMode === 'history' && (
          <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#141B26] rounded-[12px] border border-[#293A52] p-3">
                <p className="text-[10px] uppercase tracking-wider text-[#A6B1C2]">All-Time Focus</p>
                <p className="text-base font-bold text-[#F4F7FC] mt-0.5">
                  {formatDurationCompact(summary.totalFocusedSeconds)}
                </p>
              </div>
              <div className="bg-[#141B26] rounded-[12px] border border-[#293A52] p-3">
                <p className="text-[10px] uppercase tracking-wider text-[#A6B1C2]">Total Completed</p>
                <p className="text-base font-bold text-[#F4F7FC] mt-0.5">
                  {summary.totalCompletedSessions} sessions
                </p>
              </div>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {recentHistory.length === 0 ? (
                <p className="text-xs text-[#A6B1C2] text-center py-6">
                  Complete your first focus session to view session history.
                </p>
              ) : (
                recentHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#141B26] border border-[#293A52] text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {item.sessionType === 'study' ? (
                        <Clock className="w-3.5 h-3.5 text-[#3294FF] shrink-0" />
                      ) : (
                        <Coffee className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-[#F4F7FC] capitalize truncate">
                          {item.sessionType.replace('_', ' ')}
                        </p>
                        <p className="text-[10px] text-[#A6B1C2]">
                          {new Date(item.endedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono font-bold text-[#F4F7FC]">
                        {formatDurationCompact(item.actualFocusedSeconds)}
                      </p>
                      <span
                        className={`text-[10px] font-semibold ${
                          item.completionStatus === 'completed'
                            ? 'text-emerald-400'
                            : 'text-[#A6B1C2]'
                        }`}
                      >
                        {item.completionStatus}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setViewMode('timer')}
                className="px-4 py-2 rounded-lg bg-[#1677F8] text-xs font-semibold text-white cursor-pointer"
              >
                Back to Timer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
