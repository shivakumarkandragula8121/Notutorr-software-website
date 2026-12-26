import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Sparkles,
  History,
  Timer,
} from 'lucide-react';
import type { PomodoroMode, PomodoroSessionRecord } from '../../types/studyverse';
import {
  getModeDefaultMinutes,
  loadPersistedPomodoroState,
  PersistedPomodoroState,
  savePersistedPomodoroState,
  studyverseService,
} from '../../services/studyverseService';

interface PomodoroFocusPanelProps {
  activeRoomId?: string | null;
  history: PomodoroSessionRecord[];
  enabled?: boolean;
  onSessionCompleted?: (rec: PomodoroSessionRecord) => void;
  compact?: boolean;
}

function playSoftBellChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.95);
  } catch {
    // ignore audio block
  }
}

export const PomodoroFocusPanel: React.FC<PomodoroFocusPanelProps> = ({
  activeRoomId = null,
  history,
  enabled = true,
  onSessionCompleted,
  compact = false,
}) => {
  const [state, setState] = useState<PersistedPomodoroState>(() => loadPersistedPomodoroState());
  const [showHistory, setShowHistory] = useState(false);
  const completedGuardRef = useRef<number | null>(null);

  // Sync persisted state
  useEffect(() => {
    savePersistedPomodoroState(state);
  }, [state]);

  // Listen to storage events if multiple tabs or view switches happen
  useEffect(() => {
    const tick = () => {
      setState((prev) => {
        if (prev.status !== 'running' || !prev.endTimeMs) return prev;
        const left = Math.max(0, Math.ceil((prev.endTimeMs - Date.now()) / 1000));
        if (left === prev.remainingSeconds) return prev;
        return { ...prev, remainingSeconds: left };
      });
    };
    const interval = setInterval(tick, 500);
    return () => clearInterval(interval);
  }, []);

  // Handle timer reaching zero once
  useEffect(() => {
    if (state.status !== 'running' || state.remainingSeconds > 0 || !state.endTimeMs) return;
    if (completedGuardRef.current === state.endTimeMs) return;
    completedGuardRef.current = state.endTimeMs;

    if (state.audioEnabled) {
      playSoftBellChime();
    }

    const finishedMode = state.mode;
    const finishedMinutes = state.plannedMinutes;
    const finishedCycle = state.cycleNumber;
    const roomLink = activeRoomId ?? state.linkedRoomId;

    studyverseService
      .completePomodoro({
        roomId: roomLink,
        mode: finishedMode,
        plannedMinutes: finishedMinutes,
        completedMinutes: finishedMinutes,
        cycleNumber: finishedCycle,
      })
      .then((rec) => onSessionCompleted?.(rec))
      .catch(() => {});

    // Auto transition between focus and break modes across 4-cycle sequence
    if (state.autoTransition) {
      let nextMode: PomodoroMode = 'short_break';
      let nextCycle = state.cycleNumber;
      if (finishedMode === 'pomodoro' || finishedMode === 'custom') {
        nextMode = state.cycleNumber >= 4 ? 'long_break' : 'short_break';
      } else {
        nextMode = 'pomodoro';
        nextCycle = state.cycleNumber >= 4 ? 1 : state.cycleNumber + 1;
      }
      const nextMin = getModeDefaultMinutes(nextMode, state.customMinutes);
      setState((prev) => ({
        ...prev,
        mode: nextMode,
        plannedMinutes: nextMin,
        remainingSeconds: nextMin * 60,
        status: 'idle',
        endTimeMs: null,
        cycleNumber: nextCycle,
      }));
    } else {
      setState((prev) => ({
        ...prev,
        status: 'idle',
        endTimeMs: null,
        remainingSeconds: prev.plannedMinutes * 60,
      }));
    }
  }, [state.status, state.remainingSeconds, state.endTimeMs]);

  const selectMode = (mode: PomodoroMode, customMin?: number) => {
    const cm = customMin ?? state.customMinutes;
    const mins = getModeDefaultMinutes(mode, cm);
    setState((prev) => ({
      ...prev,
      mode,
      customMinutes: cm,
      plannedMinutes: mins,
      remainingSeconds: mins * 60,
      status: 'idle',
      endTimeMs: null,
    }));
  };

  const handleStartOrResume = () => {
    if (!enabled) return;
    const endTimeMs = Date.now() + state.remainingSeconds * 1000;
    setState((prev) => ({
      ...prev,
      status: 'running',
      endTimeMs,
      linkedRoomId: activeRoomId ?? prev.linkedRoomId,
    }));
  };

  const handlePause = () => {
    setState((prev) => ({
      ...prev,
      status: 'paused',
      endTimeMs: null,
    }));
  };

  const handleReset = () => {
    const mins = getModeDefaultMinutes(state.mode, state.customMinutes);
    setState((prev) => ({
      ...prev,
      plannedMinutes: mins,
      remainingSeconds: mins * 60,
      status: 'idle',
      endTimeMs: null,
    }));
  };

  const totalSec = Math.max(60, state.plannedMinutes * 60);
  const progress = Math.max(0, Math.min(1, 1 - state.remainingSeconds / totalSec));
  const radius = compact ? 44 : 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const mm = Math.floor(state.remainingSeconds / 60);
  const ss = state.remainingSeconds % 60;
  const timeDisplay = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-3.5 sm:p-4 lg:flex-1 lg:min-h-0 flex flex-col justify-between gap-2.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-teal-500 to-sky-600 flex items-center justify-center text-white shadow-sm">
            <Timer className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-[#14234D] leading-tight">Pomodoro Focus Timer</h3>
            <p className="text-[10px] text-slate-500">Cycle {state.cycleNumber} of 4 • Persisted</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setState((p) => ({ ...p, audioEnabled: !p.audioEnabled }))}
            title={state.audioEnabled ? 'Mute sound notification' : 'Enable sound notification'}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#14234D] transition-colors"
          >
            {state.audioEnabled ? <Volume2 className="w-3.5 h-3.5 text-teal-600" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            title="Session completion history"
            className={`p-1.5 rounded-lg border transition-colors ${
              showHistory
                ? 'border-sky-300 bg-sky-50 text-sky-700'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#14234D]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {showHistory ? (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
          <div className="space-y-1.5 overflow-y-auto pr-1 flex-1 min-h-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Completed Pomodoros ({history.length})
            </p>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No Pomodoro blocks finished yet today.</p>
            ) : (
              history.slice(0, 8).map((h) => (
                <div key={h.id} className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#14234D]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                    {h.mode === 'pomodoro' ? 'Focus' : h.mode.replace('_', ' ')} ({h.completedMinutes}m)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {new Date(h.completedAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      timeZone: 'Asia/Kolkata',
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowHistory(false)}
            className="w-full py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#14234D] shrink-0"
          >
            Back to Timer
          </button>
        </div>
      ) : (
        <>
          {/* Mode Pills */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100/90 border border-slate-200/60 shrink-0">
            {(
              [
                { id: 'pomodoro', label: '25m' },
                { id: 'short_break', label: '5m' },
                { id: 'long_break', label: '15m' },
                { id: 'custom', label: 'Custom' },
              ] as { id: PomodoroMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => selectMode(m.id)}
                className={`py-1 px-1 rounded-lg text-[11px] font-semibold transition-all ${
                  state.mode === m.id
                    ? 'bg-white text-[#14234D] shadow-sm border border-slate-200/70'
                    : 'text-slate-600 hover:text-[#14234D]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {state.mode === 'custom' && state.status === 'idle' && (
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-sky-50/70 border border-sky-100 text-xs shrink-0">
              <span className="font-medium text-[#14234D]">Custom min:</span>
              <input
                type="number"
                min={1}
                max={180}
                value={state.customMinutes}
                onChange={(e) => selectMode('custom', Math.max(1, Math.min(180, Number(e.target.value) || 30)))}
                className="w-16 px-2 py-0.5 rounded-lg border border-sky-200 bg-white text-[#14234D] font-bold text-center focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>
          )}

          {/* Circular SVG Ring */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative flex items-center justify-center">
              <svg
                width={compact ? 108 : 140}
                height={compact ? 108 : 140}
                viewBox={compact ? '0 0 108 108' : '0 0 140 140'}
                className="-rotate-90"
              >
                <circle
                  cx={compact ? 54 : 70}
                  cy={compact ? 54 : 70}
                  r={radius}
                  stroke="#E2E8F0"
                  strokeWidth={compact ? 7 : 8}
                  fill="none"
                />
                <circle
                  cx={compact ? 54 : 70}
                  cy={compact ? 54 : 70}
                  r={radius}
                  stroke={state.mode === 'short_break' || state.mode === 'long_break' ? '#0D9488' : '#0284C7'}
                  strokeWidth={compact ? 7 : 8}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  fill="none"
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`${compact ? 'text-xl' : 'text-2xl'} font-extrabold tracking-tight text-[#14234D] tabular-nums`}>
                  {timeDisplay}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-700">
                  {state.mode === 'pomodoro'
                    ? 'Deep Focus'
                    : state.mode === 'short_break'
                    ? 'Short Break'
                    : state.mode === 'long_break'
                    ? 'Long Break'
                    : 'Custom Focus'}
                </span>
              </div>
            </div>

            {/* 4-cycle progress dots */}
            <div className="flex items-center gap-1.5 mt-1.5">
              {[1, 2, 3, 4].map((idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx < state.cycleNumber
                      ? 'w-4 bg-teal-500'
                      : idx === state.cycleNumber
                      ? 'w-5 bg-sky-600'
                      : 'w-1.5 bg-slate-200'
                  }`}
                  title={`Cycle ${idx}`}
                />
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {state.status === 'running' ? (
              <button
                type="button"
                onClick={handlePause}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all"
              >
                <Pause className="w-4 h-4" /> Pause
              </button>
            ) : (
              <button
                type="button"
                disabled={!enabled}
                onClick={handleStartOrResume}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0D9488] hover:brightness-105 text-white text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-50 transition-all"
              >
                <Play className="w-4 h-4" /> {state.status === 'paused' ? 'Resume' : 'Start Focus'}
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              title="Reset Timer"
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Auto-switch toggle */}
          <label className="flex items-center justify-between text-[11px] text-slate-600 pt-1.5 border-t border-slate-100 cursor-pointer shrink-0">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3 h-3 text-teal-600" /> Auto-switch focus & break
            </span>
            <input
              type="checkbox"
              checked={state.autoTransition}
              onChange={(e) => setState((p) => ({ ...p, autoTransition: e.target.checked }))}
              className="rounded accent-teal-600 w-3.5 h-3.5"
            />
          </label>
        </>
      )}
    </div>
  );
};
