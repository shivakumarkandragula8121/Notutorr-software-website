import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  LayoutDashboard,
  DoorOpen,
  CalendarCheck,
  BookOpenCheck,
  Trophy,
  Award,
  HeartPulse,
  Compass,
  AlertTriangle,
  Loader2,
  X,
  TrendingUp,
} from 'lucide-react';
import type {
  ActiveStudySession,
  PomodoroSessionRecord,
  StudyRoom,
  StudyVerseOverviewPayload,
  StudyVerseTabId,
} from '../../types/studyverse';
import { studyverseService } from '../../services/studyverseService';
import { fiveAmClubService } from '../../services/fiveAmClubService';
import type { ClubDashboardPayload } from '../../types/fiveAmClub';
import { StudyVerseDashboard } from './StudyVerseDashboard';
import { ImmersiveStudyRoomView } from './ImmersiveStudyRoomView';
import { RoomGroupChat } from './RoomGroupChat';
import { StudyRoomsAndStatsView } from './StudyRoomsAndStatsView';
import { MyStudyJourneyView } from './MyStudyJourneyView';
import { IndiaLeaderboardView } from './IndiaLeaderboardView';
import { HallOfHeroesView } from './HallOfHeroesView';
import { MyRoutineView } from '../five-am-club/MyRoutineView';
import { RevisionStudioView } from '../five-am-club/RevisionStudioView';
import { MorningWellnessCompanion } from '../five-am-club/MorningWellnessCompanion';

interface StudyVerseModuleProps {
  studentName: string;
  studentId?: string;
  activeExamId?: string;
  stateName?: string;
}

const TOP_TABS: Array<{ id: StudyVerseTabId; label: string; Icon: React.FC<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'study-rooms', label: 'Study Rooms', Icon: DoorOpen },
  { id: 'my-routine', label: 'My Routine', Icon: CalendarCheck },
  { id: 'revision-studio', label: 'Revision Studio', Icon: BookOpenCheck },
  { id: 'leaderboard', label: 'Leaderboard', Icon: Trophy },
  { id: 'hall-of-heroes', label: 'Hall of Heroes', Icon: Award },
  { id: 'wellness', label: 'Wellness', Icon: HeartPulse },
];

export const StudyVerseModule: React.FC<StudyVerseModuleProps> = ({
  studentName,
  studentId = 'aspirant-current',
  activeExamId = 'UPSC',
  stateName = '',
}) => {
  const [activeTab, setActiveTab] = useState<StudyVerseTabId>('dashboard');
  const [overview, setOverview] = useState<StudyVerseOverviewPayload | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [inRoomMode, setInRoomMode] = useState(false);
  const [chatModalRoom, setChatModalRoom] = useState<StudyRoom | null>(null);
  const [statsTargetRoomId, setStatsTargetRoomId] = useState<string | null>(null);
  const [showJourneySubView, setShowJourneySubView] = useState(false);
  const [enterPromptRoom, setEnterPromptRoom] = useState<StudyRoom | null>(null);
  const [enterSubject, setEnterSubject] = useState('Polity');
  const [enterBook, setEnterBook] = useState('');
  const [enterMode, setEnterMode] = useState<'reading' | 'writing' | 'revising'>('reading');
  const [enteringBusy, setEnteringBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Lazy data from existing 5 AM Club services so Revision Studio, My Routine & Wellness remain seamlessly operational
  const [clubBundle, setClubBundle] = useState<ClubDashboardPayload | null>(null);
  const [clubLoading, setClubLoading] = useState(false);

  const loadOverview = async (quiet = false) => {
    if (!quiet) setLoading(true);
    setErrorMsg('');
    try {
      const data = await studyverseService.getOverview();
      setOverview(data);
      setSelectedRoomId((prev) => prev || data.suggestedRoomId || data.rooms[0]?.id || '');
      if (data.activeSession) {
        // Keep active session visible
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load StudyVerse.');
    } finally {
      if (!quiet) setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  // Live SSE updates for participant counts and room status
  useEffect(() => {
    const unsub = studyverseService.subscribeStream({
      onCommunityStats: (payload) => {
        setOverview((prev) => {
          if (!prev) return prev;
          const countMap = new Map<string, { liveParticipantCount: number; status: any }>(
            (payload.roomCounts || []).map((rc: any) => [rc.id, rc])
          );
          return {
            ...prev,
            communityStats: payload.communityStats || prev.communityStats,
            rooms: prev.rooms.map((r) => {
              const upd = countMap.get(r.id);
              return upd ? { ...r, liveParticipantCount: upd.liveParticipantCount, status: upd.status } : r;
            }),
          };
        });
      },
    });
    return unsub;
  }, []);

  const ensureClubBundleLoaded = async () => {
    if (clubBundle || clubLoading) return;
    setClubLoading(true);
    try {
      const d = await fiveAmClubService.getDashboard();
      setClubBundle(d);
    } catch {
      // non-fatal
    } finally {
      setClubLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'my-routine' || activeTab === 'revision-studio' || activeTab === 'wellness') {
      ensureClubBundleLoaded();
    }
  }, [activeTab]);

  const handleRequestEnterRoom = (room: StudyRoom) => {
    if (overview?.activeSession && overview.activeSession.roomId === room.id) {
      setInRoomMode(true);
      return;
    }
    setEnterPromptRoom(room);
  };

  const handleConfirmEnterRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enterPromptRoom || enteringBusy) return;
    setEnteringBusy(true);
    setErrorMsg('');
    try {
      const session: ActiveStudySession = await studyverseService.enterRoom(enterPromptRoom.id, {
        subject: enterSubject,
        bookName: enterBook.trim(),
        activityMode: enterMode,
        displayName: studentName,
        stateName,
      });
      setOverview((prev) => (prev ? { ...prev, activeSession: session } : prev));
      setSelectedRoomId(enterPromptRoom.id);
      setEnterPromptRoom(null);
      setInRoomMode(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to enter room.');
    } finally {
      setEnteringBusy(false);
    }
  };

  const handleMuteUser = async (targetStudentId: string, blockType: 'mute' | 'block') => {
    if (!overview) return;
    const roomId = chatModalRoom?.id || overview.activeSession?.roomId || selectedRoomId;
    try {
      await studyverseService.muteOrBlockUser(roomId, targetStudentId, blockType, true);
      setOverview((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          mutedUserIds: [...new Set([...prev.mutedUserIds, targetStudentId])],
        };
      });
    } catch {
      // ignore
    }
  };

  const handlePomodoroCompleted = (rec: PomodoroSessionRecord) => {
    setOverview((prev) =>
      prev ? { ...prev, pomodoroHistory: [rec, ...prev.pomodoroHistory].slice(0, 20) } : prev
    );
  };

  const handleMotivationFav = (id: string, isFavorite: boolean) => {
    setOverview((prev) =>
      prev
        ? {
            ...prev,
            motivations: prev.motivations.map((m) => (m.id === id ? { ...m, isFavorite } : m)),
          }
        : prev
    );
  };

  if (loading && !overview) {
    return (
      <div className="min-h-[65vh] bg-[#F6F9FC] flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 className="w-7 h-7 animate-spin text-sky-600" />
        <p className="text-sm font-semibold">Entering Notutorr StudyVerse...</p>
      </div>
    );
  }

  if (overview && !overview.settings.moduleEnabled) {
    return (
      <div className="min-h-[65vh] bg-[#F6F9FC] p-6 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-3">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
          <h2 className="text-lg font-extrabold text-[#14234D]">StudyVerse Maintenance</h2>
          <p className="text-sm text-slate-600">{overview.settings.maintenanceMessage}</p>
        </div>
      </div>
    );
  }

  const activeSessionRoom = overview?.activeSession
    ? overview.rooms.find((r) => r.id === overview.activeSession?.roomId) || overview.rooms[0]
    : null;

  return (
    <div className="keep-paper-white w-full min-h-full lg:h-full lg:flex lg:flex-col lg:overflow-hidden bg-[#F6F9FC] text-[#14234D]">
      {/* StudyVerse Sub-Navigation Header */}
      <div className="sticky top-0 z-20 shrink-0 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-3 sm:px-5 py-2">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand Chip */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0D9488] flex items-center justify-center text-white shadow-xs">
              <Compass className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <p className="text-xs sm:text-sm font-extrabold tracking-tight text-[#14234D]">STUDYVERSE</p>
              <p className="text-[10px] font-semibold text-teal-700 hidden sm:block">Study Together. Grow Together.</p>
            </div>
          </div>

          {/* 7 Exact Top Nav Tabs + My Study Journey Quick Button */}
          <nav className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5">
            {TOP_TABS.map(({ id, label, Icon }) => {
              const isCurrent = !inRoomMode && !showJourneySubView && activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setInRoomMode(false);
                    setShowJourneySubView(false);
                    setStatsTargetRoomId(null);
                    setActiveTab(id);
                  }}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    isCurrent
                      ? 'bg-[#14234D] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-sky-50 hover:text-[#14234D]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setInRoomMode(false);
                setShowJourneySubView(true);
              }}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                showJourneySubView && !inRoomMode
                  ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                  : 'bg-teal-50/70 text-teal-800 border-teal-200 hover:bg-teal-100'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>My Journey</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 py-2.5 lg:py-3 lg:flex-1 lg:min-h-0 lg:flex lg:flex-col lg:overflow-hidden">
        {errorMsg && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700 flex items-center justify-between">
            <span>{errorMsg}</span>
            <button type="button" onClick={() => setErrorMsg('')}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {overview && inRoomMode && overview.activeSession && activeSessionRoom ? (
          <ImmersiveStudyRoomView
            room={activeSessionRoom}
            initialSession={overview.activeSession}
            currentStudentId={overview.activeSession.studentId || studentId}
            entitlements={overview.entitlements}
            mutedUserIds={overview.mutedUserIds}
            pomodoroHistory={overview.pomodoroHistory}
            onPomodoroCompleted={handlePomodoroCompleted}
            onMuteUser={handleMuteUser}
            onMinimizeToDashboard={() => setInRoomMode(false)}
            onExitCompleted={() => {
              setInRoomMode(false);
              loadOverview(true);
              setShowJourneySubView(true);
            }}
          />
        ) : showJourneySubView ? (
          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto pr-0.5">
            <MyStudyJourneyView />
          </div>
        ) : overview ? (
          <>
            {activeTab === 'dashboard' && (
              <StudyVerseDashboard
                studentName={studentName}
                rooms={overview.rooms}
                selectedRoomId={selectedRoomId}
                onSelectRoomId={setSelectedRoomId}
                communityStats={overview.communityStats}
                activeSession={overview.activeSession}
                motivations={overview.motivations}
                todayMotivationIndex={overview.todayMotivationIndex}
                announcements={overview.announcements}
                pomodoroHistory={overview.pomodoroHistory}
                entitlements={overview.entitlements}
                onEnterRoom={handleRequestEnterRoom}
                onOpenGroupChat={(r) => setChatModalRoom(r)}
                onOpenRoomStats={(r) => {
                  setStatsTargetRoomId(r.id);
                  setActiveTab('study-rooms');
                }}
                onMotivationFavToggled={handleMotivationFav}
                onPomodoroCompleted={handlePomodoroCompleted}
              />
            )}

            {activeTab === 'study-rooms' && (
              <StudyRoomsAndStatsView
                rooms={overview.rooms}
                initialStatsRoomId={statsTargetRoomId}
                onClearInitialStatsRoom={() => setStatsTargetRoomId(null)}
                onEnterRoom={handleRequestEnterRoom}
                onOpenGroupChat={(r) => setChatModalRoom(r)}
              />
            )}

            {activeTab === 'my-routine' && (
              <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto space-y-4">
                {clubLoading ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-sky-600" /> Loading your daily &amp; weekly routine...
                  </div>
                ) : clubBundle ? (
                  <MyRoutineView
                    squads={clubBundle.squads}
                    membership={clubBundle.membership}
                    onSaved={() => ensureClubBundleLoaded()}
                  />
                ) : (
                  <MyStudyJourneyView />
                )}
              </div>
            )}

            {activeTab === 'revision-studio' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-2 sm:p-4 lg:flex-1 lg:min-h-0 lg:overflow-y-auto">
                {clubLoading ? (
                  <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-sky-600" /> Opening Revision Studio...
                  </div>
                ) : (
                  <RevisionStudioView
                    defaultExamId={activeExamId}
                    streakDays={clubBundle?.membership?.streakDays || 0}
                    wellnessPrefs={
                      clubBundle?.wellnessPreferences || {
                        id: 'default',
                        studentId,
                        revisionBreakMinutes: 40,
                        walkingIntervalMinutes: 5,
                        postSessionCheckinEnabled: true,
                        hydrationReminderEnabled: true,
                        eyeRestReminderEnabled: true,
                      }
                    }
                    onRefreshDashboard={() => loadOverview(true)}
                  />
                )}
              </div>
            )}

            {activeTab === 'leaderboard' && <IndiaLeaderboardView />}
            {activeTab === 'hall-of-heroes' && <HallOfHeroesView />}

            {activeTab === 'wellness' && (
              <div className="max-w-3xl w-full mx-auto lg:flex-1 lg:min-h-0 lg:overflow-y-auto">
                {clubLoading ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-sky-600" /> Loading Wellness Companion...
                  </div>
                ) : (
                  <MorningWellnessCompanion
                    activities={clubBundle?.wellnessActivities || []}
                    preferences={
                      clubBundle?.wellnessPreferences || {
                        id: 'default',
                        studentId,
                        revisionBreakMinutes: 40,
                        walkingIntervalMinutes: 5,
                        postSessionCheckinEnabled: true,
                        hydrationReminderEnabled: true,
                        eyeRestReminderEnabled: true,
                      }
                    }
                    onToggleActivity={async (key, mins) => {
                      await fiveAmClubService.logWellnessActivity(key, mins);
                      const d = await fiveAmClubService.getDashboard();
                      setClubBundle(d);
                    }}
                    onSavePreferences={async (prefs) => {
                      await fiveAmClubService.saveWellnessPreferences(prefs);
                      const d = await fiveAmClubService.getDashboard();
                      setClubBundle(d);
                    }}
                  />
                )}
              </div>
            )}
          </>
        ) : null}
      </div>

      {/* Enter Study Room Setup Modal (Portaled to document.body with translucent backdrop) */}
      {enterPromptRoom &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={() => setEnterPromptRoom(null)}
            className="fixed inset-0 z-[120] bg-[#080F1D]/55 backdrop-blur-[3px] flex items-center justify-center p-4"
          >
            <form
              onSubmit={handleConfirmEnterRoom}
              onClick={(e) => e.stopPropagation()}
              className="keep-paper-white bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 sm:p-6 space-y-4 text-[#14234D]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-700">
                    Enter Study Room
                  </span>
                  <h3 className="text-lg font-extrabold text-[#14234D]">{enterPromptRoom.name}</h3>
                  <p className="text-xs text-slate-500">{enterPromptRoom.scheduleLabel}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEnterPromptRoom(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Select Subject</label>
                <select
                  value={enterSubject}
                  onChange={(e) => setEnterSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-[#14234D]"
                >
                  {[
                    'Polity',
                    'History',
                    'Geography',
                    'Economy',
                    'Environment',
                    'Science & Technology',
                    'Ethics',
                    'International Relations',
                    'Current Affairs',
                    'Other',
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Book / Material Name (optional)</label>
                <input
                  type="text"
                  value={enterBook}
                  onChange={(e) => setEnterBook(e.target.value)}
                  maxLength={120}
                  placeholder="e.g. M. Laxmikanth / Spectrum Modern History"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#14234D]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Session Activity</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['reading', 'writing', 'revising'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setEnterMode(m)}
                      className={`py-2 rounded-xl border text-xs font-bold capitalize ${
                        enterMode === m
                          ? 'bg-[#14234D] text-white border-[#14234D]'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEnterPromptRoom(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={enteringBusy}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0D9488] text-white text-xs sm:text-sm font-bold shadow-sm disabled:opacity-50"
                >
                  {enteringBusy ? 'Entering...' : 'Start Studying'}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Live Group Chat Modal from Dashboard / Rooms Directory (Portaled cleanly) */}
      {chatModalRoom &&
        overview &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={() => setChatModalRoom(null)}
            className="fixed inset-0 z-[120] bg-[#080F1D]/55 backdrop-blur-[3px] flex items-center justify-center p-3 sm:p-5"
          >
            <div onClick={(e) => e.stopPropagation()} className="keep-paper-white rounded-2xl w-full max-w-2xl">
              <RoomGroupChat
                roomId={chatModalRoom.id}
                roomName={chatModalRoom.name}
                currentStudentId={overview.activeSession?.studentId || studentId}
                canSend={overview.entitlements.canUseGroupChat}
                mutedUserIds={overview.mutedUserIds}
                onMuteUser={handleMuteUser}
                onClose={() => setChatModalRoom(null)}
                isModal
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
