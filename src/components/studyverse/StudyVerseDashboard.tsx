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
    <div className="space-y-5">
      {/* Greeting Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-sky-200/80 shadow-sm bg-gradient-to-r from-[#EBF8FF] via-[#F0FDFA] to-[#EFF6FF]">
        <img
          src="/assets/studyverse/sunrise-banner.jpg"
          alt="Sunrise landscape over mountains"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="relative z-10 px-5 py-5 sm:px-7 sm:py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-white/75 via-white/55 to-white/30 backdrop-blur-[2px]">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-teal-200/80 text-[11px] font-bold tracking-wider uppercase text-teal-700 shadow-2xs">
              <span>NOTUTORR STUDYVERSE</span>
              <span className="text-slate-300">•</span>
              <span className="text-sky-700">India&apos;s Virtual Reading Community</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#14234D]">
              {greeting}, {displayName}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 tracking-wide">
              Discipline • Revision • Consistency • Transformation
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
            <div className="px-3.5 py-2 rounded-xl bg-white/90 border border-slate-200/90 shadow-2xs text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Current IST Clock</p>
              <p className="text-sm font-extrabold text-[#14234D]">{communityStats.istTimeLabel}</p>
            </div>
            {activeSession && (
              <div className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white shadow-sm text-xs font-bold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                Active in {activeSession.roomName}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Optional Admin Announcement Strip */}
      {announcements.length > 0 && (
        <div className="rounded-xl bg-gradient-to-r from-sky-50 to-teal-50 border border-sky-200/80 px-4 py-2.5 flex items-center gap-3 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-600 text-white text-[10px] font-extrabold uppercase tracking-wider shrink-0">
            <Megaphone className="w-3 h-3" /> {announcements[0].badgeText || 'NOTICE'}
          </span>
          <p className="font-medium text-[#14234D] truncate">
            <strong className="mr-1.5">{announcements[0].title}:</strong>
            {announcements[0].message}
          </p>
        </div>
      )}

      {/* Live Community Statistics (Strictly from actual backend DB records) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-slate-500 truncate">Studying Live</p>
            <p className="text-xl font-extrabold text-[#14234D]">{communityStats.totalStudying}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-slate-500 truncate">Reading</p>
            <p className="text-xl font-extrabold text-[#14234D]">{communityStats.readingCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <PenTool className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-slate-500 truncate">Writing</p>
            <p className="text-xl font-extrabold text-[#14234D]">{communityStats.writingCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-700 shrink-0">
            <RotateCw className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-slate-500 truncate">Revising</p>
            <p className="text-xl font-extrabold text-[#14234D]">{communityStats.revisingCount}</p>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-slate-500 truncate">States &amp; UTs</p>
            <p className="text-xl font-extrabold text-[#14234D]">{communityStats.statesCount}</p>
          </div>
        </div>
      </div>

      {/* Main Two-Column Desktop Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (Active Study Room + All Study Rooms Selector) */}
        <div className="lg:col-span-8 space-y-5">
          {activeRoom && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
              {/* Unique Room Artwork Header */}
              <div
                className={`relative p-5 sm:p-6 bg-gradient-to-br ${activeRoom.accentGradient} border-b border-slate-200/70`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-5">
                  <div className="w-full md:w-56 h-32 rounded-xl overflow-hidden border border-white/80 shadow-sm shrink-0 bg-white">
                    <img
                      src={activeRoom.artworkUrl || '/assets/studyverse/room-captain-studyforce.svg'}
                      alt={activeRoom.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={activeRoom.status} />
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                          isNightRoom
                            ? 'bg-slate-800/80 text-sky-200 border-slate-700'
                            : 'bg-white/90 text-[#14234D] border-slate-200'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5 text-sky-600" />
                        {activeRoom.scheduleLabel}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                          isNightRoom
                            ? 'bg-slate-800/80 text-teal-300 border-slate-700'
                            : 'bg-white/90 text-teal-700 border-teal-200'
                        }`}
                      >
                        <Users className="w-3.5 h-3.5" />
                        {activeRoom.liveParticipantCount} studying now
                      </span>
                    </div>

                    <div>
                      <h2
                        className={`text-xl sm:text-2xl font-extrabold tracking-tight ${
                          isNightRoom ? 'text-white' : 'text-[#14234D]'
                        }`}
                      >
                        {activeRoom.name}
                      </h2>
                      <p
                        className={`text-xs sm:text-sm mt-1 ${
                          isNightRoom ? 'text-slate-200' : 'text-slate-600'
                        }`}
                      >
                        {activeRoom.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Room Action Bar */}
              <div className="p-4 sm:p-5 bg-white flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={!entitlements.canJoinRooms}
                  onClick={() => onEnterRoom(activeRoom)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0D9488] hover:brightness-105 text-white text-sm font-bold shadow-sm disabled:opacity-50 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  {activeSession?.roomId === activeRoom.id ? 'Resume Study Room' : 'Enter Study Room'}
                </button>

                <button
                  type="button"
                  disabled={!entitlements.canUseGroupChat}
                  onClick={() => onOpenGroupChat(activeRoom)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-200 text-[#14234D] text-sm font-semibold disabled:opacity-50 transition-all"
                >
                  <MessageSquare className="w-4 h-4 text-sky-600" />
                  Live Group Chat
                </button>

                <button
                  type="button"
                  onClick={scrollToPomodoro}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-200 text-[#14234D] text-sm font-semibold transition-all"
                >
                  <Timer className="w-4 h-4 text-teal-600" />
                  Pomodoro
                </button>

                <button
                  type="button"
                  disabled={!entitlements.canViewAnalytics}
                  onClick={() => onOpenRoomStats(activeRoom)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#14234D] text-sm font-semibold disabled:opacity-50 transition-all"
                >
                  <BarChart3 className="w-4 h-4 text-indigo-600" />
                  Room Statistics
                </button>
              </div>
            </div>
          )}

          {/* All Study Rooms Compact Strip + "Study Rooms (8)" Dropdown */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-[#14234D]">All Study Rooms</h3>
                <p className="text-xs text-slate-500">
                  Switch rooms anytime using the icon strip or selector dropdown (all timings in IST).
                </p>
              </div>

              {/* Study Rooms (N) Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-50 to-teal-50 border border-sky-200 text-xs sm:text-sm font-bold text-[#14234D] hover:border-sky-300 shadow-2xs transition-all"
                >
                  <span>Study Rooms ({rooms.length})</span>
                  <ChevronDown className={`w-4 h-4 text-sky-700 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-xl z-30 py-2 max-h-96 overflow-y-auto">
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
                          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                            selected ? 'bg-sky-50/90' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-slate-200/70 bg-white text-sky-700"
                            >
                              {getRoomIcon(room.iconName)}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#14234D] truncate flex items-center gap-1.5">
                                {room.name}
                                {selected && <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">{room.scheduleLabel}</p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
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

            {/* Compact Single Row of Room Icons & Short Names */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {rooms.map((room) => {
                const isSelected = room.id === activeRoom?.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => onSelectRoomId(room.id)}
                    className={`shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-[#14234D] text-white border-[#14234D] shadow-sm'
                        : 'bg-slate-50/80 text-[#14234D] border-slate-200 hover:bg-sky-50 hover:border-sky-200'
                    }`}
                  >
                    <span className={isSelected ? 'text-teal-300' : 'text-sky-600'}>
                      {getRoomIcon(room.iconName, 'w-3.5 h-3.5')}
                    </span>
                    <span className="whitespace-nowrap">{room.name.replace(' Room', '').replace(' Study', '')}</span>
                    {room.status === 'Live' && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="Live now in IST" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (Today's Motivation above Pomodoro Focus Timer) */}
        <div className="lg:col-span-4 space-y-5">
          <DailyMotivationCard
            motivations={motivations}
            initialIndex={todayMotivationIndex}
            onFavoriteToggled={onMotivationFavToggled}
          />

          <div ref={pomodoroRef}>
            <PomodoroFocusPanel
              activeRoomId={activeSession?.roomId || activeRoom?.id || null}
              history={pomodoroHistory}
              enabled={entitlements.canUsePomodoro}
              onSessionCompleted={onPomodoroCompleted}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
