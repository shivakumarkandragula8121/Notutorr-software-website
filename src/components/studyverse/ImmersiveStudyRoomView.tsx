import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  LogOut,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Users,
  WifiOff,
  PenTool,
  RotateCw,
} from 'lucide-react';
import {
  STUDYVERSE_SUBJECTS,
  type ActiveStudySession,
  type PomodoroSessionRecord,
  type RoomParticipantSummary,
  type StudyActivityMode,
  type StudyRoom,
  type StudyVerseEntitlements,
} from '../../types/studyverse';
import { studyverseService } from '../../services/studyverseService';
import { PomodoroFocusPanel } from './PomodoroFocusPanel';
import { RoomGroupChat } from './RoomGroupChat';
import { StatusBadge } from './StudyVerseDashboard';

interface ImmersiveStudyRoomViewProps {
  room: StudyRoom;
  initialSession: ActiveStudySession;
  currentStudentId: string;
  entitlements: StudyVerseEntitlements;
  mutedUserIds: string[];
  pomodoroHistory: PomodoroSessionRecord[];
  onPomodoroCompleted: (rec: PomodoroSessionRecord) => void;
  onMuteUser: (targetStudentId: string, blockType: 'mute' | 'block') => void;
  onExitCompleted: () => void;
  onMinimizeToDashboard: () => void;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ImmersiveStudyRoomView: React.FC<ImmersiveStudyRoomViewProps> = ({
  room,
  initialSession,
  currentStudentId,
  entitlements,
  mutedUserIds,
  pomodoroHistory,
  onPomodoroCompleted,
  onMuteUser,
  onExitCompleted,
  onMinimizeToDashboard,
}) => {
  const [session, setSession] = useState<ActiveStudySession>(initialSession);
  const [subject, setSubject] = useState(initialSession.subject || 'Polity');
  const [bookName, setBookName] = useState(initialSession.bookName || '');
  const [activityMode, setActivityMode] = useState<StudyActivityMode>(initialSession.activityMode || 'reading');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(initialSession.validatedSeconds || 0);
  const [isPaused, setIsPaused] = useState<boolean>(initialSession.isInactivePaused);
  const [connectionWarning, setConnectionWarning] = useState(false);
  const [participants, setParticipants] = useState<RoomParticipantSummary[]>([]);
  const [exiting, setExiting] = useState(false);
  const [completedPomodorosInRoom, setCompletedPomodorosInRoom] = useState(0);
  const [leftTab, setLeftTab] = useState<'setup' | 'timer' | 'peers'>('setup');
  const lastActivityRef = useRef<number>(Date.now());

  // Track user interaction so long idle tabs automatically pause session accumulation
  useEffect(() => {
    const markActive = () => {
      lastActivityRef.current = Date.now();
    };
    window.addEventListener('pointerdown', markActive, { passive: true });
    window.addEventListener('keydown', markActive, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', markActive);
      window.removeEventListener('keydown', markActive);
    };
  }, []);

  // Load room participants & keep synced via SSE
  const refreshParticipants = async () => {
    try {
      const list = await studyverseService.getRoomParticipants(room.id);
      setParticipants(list);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refreshParticipants();
    const unsub = studyverseService.subscribeStream({
      roomId: room.id,
      onCommunityStats: () => refreshParticipants(),
    });
    return unsub;
  }, [room.id]);

  // 1-second local display ticker (paused when user manually pauses or tab is inactive)
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isPaused) {
        setElapsedSeconds((s) => s + 1);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isPaused]);

  // 25-second server validation heartbeat (prevents duplicate or fake accumulation)
  useEffect(() => {
    const hb = setInterval(async () => {
      const idleMs = Date.now() - lastActivityRef.current;
      const autoInactive = document.hidden || idleMs > 10 * 60 * 1000;
      const effectivePaused = isPaused || autoInactive;
      try {
        const updated = await studyverseService.heartbeatSession(session.id, {
          isInactive: effectivePaused,
          subject,
          bookName,
          activityMode,
        });
        setSession(updated);
        setConnectionWarning(false);
      } catch {
        setConnectionWarning(true);
      }
    }, 25000);
    return () => clearInterval(hb);
  }, [session.id, isPaused, subject, bookName, activityMode]);

  const handleExitRoom = async () => {
    if (exiting) return;
    setExiting(true);
    try {
      await studyverseService.heartbeatSession(session.id, {
        isInactive: isPaused,
        subject,
        bookName,
        activityMode,
      });
      await studyverseService.exitSession(session.id, completedPomodorosInRoom);
    } catch {
      // even if network hiccups, return cleanly
    } finally {
      setExiting(false);
      onExitCompleted();
    }
  };

  return (
    <div className="lg:h-full lg:min-h-0 flex flex-col gap-3">
      {/* Top Bar */}
      <div className="shrink-0 bg-white rounded-2xl border border-slate-200 shadow-2xs px-4 py-2.5 sm:px-5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onMinimizeToDashboard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-[#14234D] truncate">{room.name}</h2>
              <StatusBadge status={room.status} />
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-sky-600" /> {room.scheduleLabel}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 font-semibold text-teal-700">
                <Users className="w-3 h-3" /> {participants.length} studying
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-xl bg-sky-50 border border-sky-200 text-center">
            <p className="text-[9px] font-bold uppercase tracking-wider text-sky-700">Validated Session</p>
            <p className="text-sm font-extrabold text-[#14234D] tabular-nums">{formatDuration(elapsedSeconds)}</p>
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
              isPaused
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-200 text-amber-700'
            }`}
          >
            {isPaused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
            {isPaused ? 'Resume' : 'Pause'}
          </button>

          <button
            type="button"
            disabled={exiting}
            onClick={handleExitRoom}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
          >
            <LogOut className="w-4 h-4" />
            {exiting ? 'Saving...' : 'Exit Session'}
          </button>
        </div>
      </div>

      {connectionWarning && (
        <div className="shrink-0 rounded-xl bg-amber-50 border border-amber-200 px-4 py-1.5 text-xs font-semibold text-amber-800 flex items-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          Connection unstable — heartbeat will retry automatically without losing prior verified minutes.
        </div>
      )}

      {/* Room Study Controls + Live Group Chat */}
      <div className="lg:flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left: Compact Switchable Panel (Setup / Pomodoro / Aspirants) so desktop never scrolls */}
        <div className="lg:col-span-4 flex flex-col gap-2.5 lg:min-h-0">
          <div className="shrink-0 grid grid-cols-3 gap-1 p-1 rounded-xl bg-white border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setLeftTab('setup')}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
                leftTab === 'setup' ? 'bg-[#14234D] text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Study Setup
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('timer')}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
                leftTab === 'timer' ? 'bg-[#14234D] text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Pomodoro
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('peers')}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
                leftTab === 'peers' ? 'bg-[#14234D] text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Peers ({participants.length})
            </button>
          </div>

          {leftTab === 'setup' && (
            <div className="lg:flex-1 lg:min-h-0 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3.5 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#14234D]">Study Setup</h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">
                    <ShieldCheck className="w-3.5 h-3.5" /> Server-tracked
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-600">Select Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold text-[#14234D] focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                  >
                    {STUDYVERSE_SUBJECTS.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-600">Book / Material Name</label>
                  <input
                    type="text"
                    value={bookName}
                    onChange={(e) => setBookName(e.target.value)}
                    maxLength={120}
                    placeholder="e.g., M. Laxmikanth Ch. 12 / Economic Survey"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-[#14234D] focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-600">Study Activity Mode</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'reading', label: 'Reading', Icon: BookOpen },
                        { id: 'writing', label: 'Writing', Icon: PenTool },
                        { id: 'revising', label: 'Revising', Icon: RotateCw },
                      ] as const
                    ).map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActivityMode(id)}
                        className={`py-2 px-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1 transition-all ${
                          activityMode === id
                            ? 'bg-[#14234D] text-white border-[#14234D] shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                Camera &amp; microphone are never required. Sessions pause automatically if inactive for 10 min.
              </p>
            </div>
          )}

          {leftTab === 'timer' && (
            <div className="lg:flex-1 lg:min-h-0 flex flex-col">
              <PomodoroFocusPanel
                activeRoomId={room.id}
                history={pomodoroHistory}
                enabled={entitlements.canUsePomodoro}
                compact
                onSessionCompleted={(rec) => {
                  setCompletedPomodorosInRoom((c) => c + 1);
                  onPomodoroCompleted(rec);
                }}
              />
            </div>
          )}

          {leftTab === 'peers' && (
            <div className="lg:flex-1 lg:min-h-0 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col gap-3 overflow-hidden">
              <div className="flex items-center justify-between shrink-0">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Active Aspirants ({participants.length})
                </h3>
                <span className="text-[11px] font-semibold text-emerald-600 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Live
                </span>
              </div>
              <div className="space-y-2 overflow-y-auto pr-1 flex-1 min-h-0">
                {participants.length === 0 ? (
                  <p className="text-xs text-slate-500">You are pioneering this block right now!</p>
                ) : (
                  participants.map((p) => (
                    <div
                      key={p.studentId}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[#14234D] truncate">{p.displayName}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {p.subject} {p.bookName ? `• ${p.bookName}` : ''}
                        </p>
                      </div>
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-teal-700 capitalize">
                        {p.activityMode}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Embedded Real-Time Room Group Chat */}
        <div className="lg:col-span-8 lg:h-full lg:min-h-0">
          <RoomGroupChat
            roomId={room.id}
            roomName={room.name}
            currentStudentId={currentStudentId}
            canSend={entitlements.canUseGroupChat}
            mutedUserIds={mutedUserIds}
            onMuteUser={onMuteUser}
          />
        </div>
      </div>
    </div>
  );
};
