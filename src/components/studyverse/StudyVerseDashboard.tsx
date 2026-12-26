import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Users,
  Clock,
  LogIn,
  MessageSquare,
  Timer,
  BarChart3,
  BookOpen,
  PenTool,
  RotateCw,
  MapPin,
  Shield,
  Target,
  Cpu,
  Zap,
  Compass,
  Feather,
  Sparkles,
  Moon,
  Megaphone,
  Check,
} from 'lucide-react';
import type {
  ActiveStudySession,
  DailyMotivationItem,
  LiveCommunityStats,
  PomodoroSessionRecord,
  StudyRoom,
  StudyRoomStatus,
  StudyVerseAnnouncement,
  StudyVerseEntitlements,
} from '../../types/studyverse';
import { DailyMotivationCard } from './DailyMotivationCard';
import { PomodoroFocusPanel } from './PomodoroFocusPanel';

interface StudyVerseDashboardProps {
  studentName: string;
  rooms: StudyRoom[];
  selectedRoomId: string;
  onSelectRoomId: (roomId: string) => void;
  communityStats: LiveCommunityStats;
  activeSession: ActiveStudySession | null;
  motivations: DailyMotivationItem[];
  todayMotivationIndex: number;
  announcements: StudyVerseAnnouncement[];
  pomodoroHistory: PomodoroSessionRecord[];
  entitlements: StudyVerseEntitlements;
  onEnterRoom: (room: StudyRoom) => void;
  onOpenGroupChat: (room: StudyRoom) => void;
  onOpenRoomStats: (room: StudyRoom) => void;
  onMotivationFavToggled: (id: string, isFavorite: boolean) => void;
  onPomodoroCompleted: (rec: PomodoroSessionRecord) => void;
}

function getGreetingPrefixIst(): string {
  const hourStr = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    hour12: false,
  });
  const hour = Number.parseInt(hourStr, 10) || 9;
  if (hour >= 4 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function getRoomIcon(iconName: string, className = 'w-4 h-4') {
  switch (iconName) {
    case 'Shield':
      return <Shield className={className} />;
    case 'Target':
      return <Target className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Feather':
      return <Feather className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Moon':
      return <Moon className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

export function StatusBadge({ status }: { status: StudyRoomStatus }) {
  if (status === 'Live') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        Live
      </span>
    );
  }
  if (status === 'Upcoming') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">
        Upcoming
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
      Completed
    </span>
  );
}

export const StudyVerseDashboard: React.FC<StudyVerseDashboardProps> = ({
  studentName,
  rooms,
  selectedRoomId,
  onSelectRoomId,
  communityStats,
  activeSession,
  motivations,
  todayMotivationIndex,
  announcements,
  pomodoroHistory,
  entitlements,
  onEnterRoom,
  onOpenGroupChat,
  onOpenRoomStats,
  onMotivationFavToggled,
  onPomodoroCompleted,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const pomodoroRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const activeRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0];
  const isNightRoom = activeRoom?.crossesMidnight;
  const greeting = getGreetingPrefixIst();
  const displayName = studentName?.trim() || 'Aspirant';

  const scrollToPomodoro = () => {
    pomodoroRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="lg:h-full lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
      {/* LEFT COLUMN: Greeting + Live Community Stats + Active Room Hero + Compact Selector */}
      <div className="lg:col-span-8 flex flex-col gap-3 lg:h-full lg:min-h-0">
        {/* Compact Greeting Banner */}
        <div className="relative shrink-0 rounded-2xl overflow-hidden border border-sky-200/80 shadow-2xs bg-gradient-to-r from-[#EBF8FF] via-[#F0FDFA] to-[#EFF6FF]">
          <img
            src="/assets/studyverse/sunrise-banner.jpg"
            alt="Sunrise landscape over mountains"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="relative z-10 px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 bg-gradient-to-r from-white/80 via-white/60 to-white/35 backdrop-blur-[2px]">
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/95 border border-teal-200/80 text-[10px] font-bold tracking-wider uppercase text-teal-700">
                  STUDYVERSE • India&apos;s Virtual Reading Community
                </span>
                {announcements.length > 0 && (
                  <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-600/95 text-white text-[10px] font-semibold truncate max-w-xs">
                    <Megaphone className="w-3 h-3 shrink-0" /> {announcements[0].title}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#14234D] leading-tight">
                {greeting}, {displayName}
              </h1>
              <p className="text-xs font-semibold text-slate-700">
                Discipline • Revision • Consistency • Transformation
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
              <div className="px-3 py-1.5 rounded-xl bg-white/90 border border-slate-200/90 shadow-2xs text-right">
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Current IST</p>
                <p className="text-xs sm:text-sm font-extrabold text-[#14234D]">{communityStats.istTimeLabel}</p>
              </div>
              {activeSession && (
                <div className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white shadow-sm text-[11px] font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  In Room
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Community Statistics Row */}
        <div className="shrink-0 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          <div className="bg-white rounded-xl border border-slate-200/90 px-2.5 py-2 shadow-2xs flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 shrink-0">
              <Users className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-slate-500 whitespace-nowrap">Studying</p>
              <p className="text-base font-extrabold text-[#14234D] leading-tight">{communityStats.totalStudying}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 px-3 py-2 shadow-2xs flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-slate-500 truncate">Reading</p>
              <p className="text-base font-extrabold text-[#14234D] leading-tight">{communityStats.readingCount}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 px-3 py-2 shadow-2xs flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
              <PenTool className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-slate-500 truncate">Writing</p>
              <p className="text-base font-extrabold text-[#14234D] leading-tight">{communityStats.writingCount}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 px-3 py-2 shadow-2xs flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-700 shrink-0">
              <RotateCw className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-slate-500 truncate">Revising</p>
              <p className="text-base font-extrabold text-[#14234D] leading-tight">{communityStats.revisingCount}</p>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-white rounded-xl border border-slate-200/90 px-3 py-2 shadow-2xs flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-slate-500 truncate">States &amp; UTs</p>
              <p className="text-base font-extrabold text-[#14234D] leading-tight">{communityStats.statesCount}</p>
            </div>
          </div>
        </div>

        {/* ONLY ONE Prominent Active Study Room Hero Card */}
        {activeRoom && (
          <div className="lg:flex-1 lg:min-h-0 bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col justify-between">
            <div
              className={`lg:flex-1 relative p-4 sm:p-5 bg-gradient-to-br ${activeRoom.accentGradient} border-b border-slate-200/70 flex items-center`}
            >
              <div className="w-full flex flex-col md:flex-row md:items-center gap-4">
                <div className="w-full md:w-52 h-28 sm:h-32 rounded-xl overflow-hidden border border-white/80 shadow-sm shrink-0 bg-white">
                  <img
                    src={activeRoom.artworkUrl || '/assets/studyverse/room-captain-studyforce.svg'}
                    alt={activeRoom.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={activeRoom.status} />
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        isNightRoom
                          ? 'bg-slate-800/80 text-sky-200 border-slate-700'
                          : 'bg-white/90 text-[#14234D] border-slate-200'
                      }`}
                    >
                      <Clock className="w-3 h-3 text-sky-600" />
                      {activeRoom.scheduleLabel}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        isNightRoom
                          ? 'bg-slate-800/80 text-teal-300 border-slate-700'
                          : 'bg-white/90 text-teal-700 border-teal-200'
                      }`}
                    >
                      <Users className="w-3 h-3" />
                      {activeRoom.liveParticipantCount} studying now
                    </span>
                  </div>

                  <div>
                    <h2
                      className={`text-lg sm:text-2xl font-extrabold tracking-tight ${
                        isNightRoom ? 'text-white' : 'text-[#14234D]'
                      }`}
                    >
                      {activeRoom.name}
                    </h2>
                    <p
                      className={`text-xs sm:text-sm mt-0.5 ${
                        isNightRoom ? 'text-slate-200' : 'text-slate-600'
                      }`}
                    >
                      {activeRoom.description}
                    </p>
                    {activeRoom.tagline && (
                      <p className={`text-[11px] font-medium mt-1 ${isNightRoom ? 'text-sky-300' : 'text-teal-700'}`}>
                        {activeRoom.tagline}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Active Room Action Bar */}
            <div className="p-3.5 sm:px-5 sm:py-3.5 bg-white flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={!entitlements.canJoinRooms}
                onClick={() => onEnterRoom(activeRoom)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0D9488] hover:brightness-105 text-white text-xs sm:text-sm font-bold shadow-sm disabled:opacity-50 transition-all"
              >
                <LogIn className="w-4 h-4" />
                {activeSession?.roomId === activeRoom.id ? 'Resume Study Room' : 'Enter Study Room'}
              </button>

              <button
                type="button"
                disabled={!entitlements.canUseGroupChat}
                onClick={() => onOpenGroupChat(activeRoom)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-200 text-[#14234D] text-xs sm:text-sm font-semibold disabled:opacity-50 transition-all"
              >
                <MessageSquare className="w-4 h-4 text-sky-600" />
                Live Group Chat
              </button>

              <button
                type="button"
                onClick={scrollToPomodoro}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-200 text-[#14234D] text-xs sm:text-sm font-semibold transition-all"
              >
                <Timer className="w-4 h-4 text-teal-600" />
                Pomodoro
              </button>

              <button
                type="button"
                disabled={!entitlements.canViewAnalytics}
                onClick={() => onOpenRoomStats(activeRoom)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#14234D] text-xs sm:text-sm font-semibold disabled:opacity-50 transition-all"
              >
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                Room Statistics
              </button>
            </div>
          </div>
        )}

        {/* All Study Rooms Compact Strip + Upward Dropdown */}
        <div className="shrink-0 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3 sm:px-4 sm:py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-xs sm:text-sm font-extrabold text-[#14234D]">All Study Rooms</h3>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Switch cohort rooms anytime using the strip or selector (IST timings).
              </p>
            </div>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-sky-50 to-teal-50 border border-sky-200 text-xs font-bold text-[#14234D] hover:border-sky-300 shadow-2xs transition-all"
              >
                <span>Study Rooms ({rooms.length})</span>
                <ChevronDown className={`w-4 h-4 text-sky-700 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 bottom-full mb-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl z-40 py-2 max-h-80 overflow-y-auto">
                  <div className="px-3.5 py-1.5 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Permanent IST Study Schedule
                  </div>
                  {rooms.map((room) => {
                    const selected = room.id === activeRoom?.id;
                    return (
                      <button
                        key={room.id}
                        type="button"
                        onClick={() => {
                          onSelectRoomId(room.id);
                          setDropdownOpen(false);
                        }}
                        className={`w-full px-3.5 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                          selected ? 'bg-sky-50/90' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-slate-200/70 bg-white text-sky-700">
                            {getRoomIcon(room.iconName, 'w-3.5 h-3.5')}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#14234D] truncate flex items-center gap-1.5">
                              {room.name}
                              {selected && <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">{room.scheduleLabel}</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-0.5 shrink-0">
                          <StatusBadge status={room.status} />
                          <span className="text-[10px] font-semibold text-slate-500">
                            {room.liveParticipantCount} studying
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-4 lg:grid-cols-8 gap-1.5">
            {rooms.map((room) => {
              const isSelected = room.id === activeRoom?.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => onSelectRoomId(room.id)}
                  title={`${room.name} (${room.scheduleLabel})`}
                  className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl border text-[11px] font-semibold transition-all min-w-0 ${
                    isSelected
                      ? 'bg-[#14234D] text-white border-[#14234D] shadow-sm'
                      : 'bg-slate-50/80 text-[#14234D] border-slate-200 hover:bg-sky-50 hover:border-sky-200'
                  }`}
                >
                  <span className={`shrink-0 ${isSelected ? 'text-teal-300' : 'text-sky-600'}`}>
                    {getRoomIcon(room.iconName, 'w-3 h-3')}
                  </span>
                  <span className="truncate">{room.name.replace(' Room', '').replace(' Study Arena', '').replace(' StudyForce', '')}</span>
                  {room.status === 'Live' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" title="Live now in IST" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Today's Motivation above Pomodoro Focus Timer */}
      <div className="lg:col-span-4 flex flex-col gap-3 lg:h-full lg:min-h-0">
        <DailyMotivationCard
          motivations={motivations}
          initialIndex={todayMotivationIndex}
          onFavoriteToggled={onMotivationFavToggled}
        />

        <div ref={pomodoroRef} className="lg:flex-1 lg:min-h-0 flex flex-col">
          <PomodoroFocusPanel
            activeRoomId={activeSession?.roomId || activeRoom?.id || null}
            history={pomodoroHistory}
            enabled={entitlements.canUsePomodoro}
            onSessionCompleted={onPomodoroCompleted}
            compact
          />
        </div>
      </div>
    </div>
  );
};
