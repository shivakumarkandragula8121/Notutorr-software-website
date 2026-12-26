import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Clock,
  Users,
  LogIn,
  MessageSquare,
  ArrowLeft,
  Loader2,
  BookOpen,
} from 'lucide-react';
import type { RoomAnalyticsData, StudyRoom } from '../../types/studyverse';
import { studyverseService } from '../../services/studyverseService';
import { getRoomIcon, StatusBadge } from './StudyVerseDashboard';

interface StudyRoomsAndStatsViewProps {
  rooms: StudyRoom[];
  initialStatsRoomId?: string | null;
  onEnterRoom: (room: StudyRoom) => void;
  onOpenGroupChat: (room: StudyRoom) => void;
  onClearInitialStatsRoom?: () => void;
}

export const StudyRoomsAndStatsView: React.FC<StudyRoomsAndStatsViewProps> = ({
  rooms,
  initialStatsRoomId = null,
  onEnterRoom,
  onOpenGroupChat,
  onClearInitialStatsRoom,
}) => {
  const [statsRoomId, setStatsRoomId] = useState<string | null>(initialStatsRoomId);
  const [analytics, setAnalytics] = useState<RoomAnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialStatsRoomId) {
      setStatsRoomId(initialStatsRoomId);
    }
  }, [initialStatsRoomId]);

  useEffect(() => {
    if (!statsRoomId) {
      setAnalytics(null);
      return;
    }
    let mounted = true;
    setLoading(true);
    setError('');
    studyverseService
      .getRoomAnalytics(statsRoomId)
      .then((res) => {
        if (mounted) setAnalytics(res);
      })
      .catch((err: any) => {
        if (mounted) setError(err?.message || 'Unable to load room statistics.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [statsRoomId]);

  if (statsRoomId) {
    const fallbackRoom = rooms.find((r) => r.id === statsRoomId);
    return (
      <div className="lg:h-full lg:min-h-0 flex flex-col gap-3 lg:overflow-y-auto pr-0.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setStatsRoomId(null);
              onClearInitialStatsRoom?.();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#14234D] hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" /> All Study Rooms
          </button>

          <select
            value={statsRoomId}
            onChange={(e) => setStatsRoomId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-[#14234D]"
          >
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.scheduleLabel})
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-sky-600" /> Loading Room Analytics...
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-sm text-rose-700 font-medium">
            {error}
          </div>
        ) : analytics ? (
          <div className="space-y-5">
            {/* Room Header */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-4">
                <img
                  src={analytics.room.artworkUrl}
                  alt={analytics.room.name}
                  className="w-24 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#14234D]">{analytics.room.name}</h2>
                    <StatusBadge status={analytics.room.status} />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{analytics.room.scheduleLabel}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEnterRoom(analytics.room)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0D9488] text-white text-xs font-bold shadow-sm"
                >
                  Enter Room
                </button>
                <button
                  type="button"
                  onClick={() => onOpenGroupChat(analytics.room)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-[#14234D] text-xs font-semibold"
                >
                  Group Chat
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500 font-medium">Total Participants (All-time)</p>
                <p className="text-2xl font-extrabold text-[#14234D] mt-1">{analytics.totalParticipantsAllTime}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500 font-medium">Active Right Now</p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-1">{analytics.currentActiveParticipants}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500 font-medium">Total Study Hours</p>
                <p className="text-2xl font-extrabold text-sky-700 mt-1">{analytics.totalStudyHours} hrs</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500 font-medium">Avg Session Duration</p>
                <p className="text-2xl font-extrabold text-teal-700 mt-1">{analytics.averageSessionMinutes} min</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-[#14234D]">Daily Participation (Last 7 Days IST)</h3>
                <div className="space-y-2.5">
                  {analytics.dailyParticipation.map((d) => {
                    const maxMin = Math.max(60, ...analytics.dailyParticipation.map((x) => x.minutes));
                    const w = Math.min(100, Math.round((d.minutes / maxMin) * 100));
                    return (
                      <div key={d.dateIst} className="flex items-center gap-3 text-xs">
                        <span className="w-10 font-bold text-slate-500">{d.label}</span>
                        <div className="flex-1 h-5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#0D9488]"
                            style={{ width: `${w}%` }}
                          />
                        </div>
                        <span className="w-24 text-right font-semibold text-[#14234D]">
                          {d.minutes}m ({d.participants}p)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-[#14234D]">Subject Distribution &amp; Weekly Trend</h3>
                {analytics.subjectDistribution.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6">No completed study sessions recorded in this room yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {analytics.subjectDistribution.map((s) => (
                      <div key={s.subject} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-[#14234D]">
                          <span>{s.subject}</span>
                          <span>{s.minutes} min ({s.percentage}%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full rounded-full bg-sky-600" style={{ width: `${s.percentage}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 grid grid-cols-4 gap-2 text-center">
                  {analytics.weeklyParticipation.map((wk) => (
                    <div key={wk.weekLabel} className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400">{wk.weekLabel}</p>
                      <p className="text-xs font-extrabold text-[#14234D]">{wk.hours}h</p>
                      <p className="text-[10px] text-slate-500">{wk.participants} users</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Historical Activity */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#14234D]">Recent Completed Study Blocks</h3>
              {analytics.recentActivity.length === 0 ? (
                <p className="text-xs text-slate-500">Completed sessions in {fallbackRoom?.name} will appear here automatically.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {analytics.recentActivity.map((act) => (
                    <div key={act.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="w-4 h-4 text-teal-600 shrink-0" />
                        <span className="font-bold text-[#14234D]">{act.displayName}</span>
                        <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-semibold">{act.subject}</span>
                      </div>
                      <span className="font-bold text-slate-600">{act.durationMinutes} min</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="lg:h-full lg:min-h-0 flex flex-col gap-3">
      <div className="shrink-0 bg-white rounded-2xl border border-slate-200 px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#14234D]">Permanent Study Rooms Schedule (IST)</h2>
          <p className="text-xs text-slate-500">
            Browse all {rooms.length} scheduled virtual reading cohorts, view analytics, or enter immediately.
          </p>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 self-start sm:self-center">
          {rooms.length} Active Rooms
        </span>
      </div>

      <div className="lg:flex-1 lg:min-h-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 content-stretch">
        {rooms.map((room) => (
          <div
            key={room.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-3.5 flex flex-col justify-between gap-2.5 hover:border-sky-300 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <img
                  src={room.artworkUrl}
                  alt={room.name}
                  className="w-16 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                />
                <StatusBadge status={room.status} />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#14234D] leading-tight">
                  {getRoomIcon(room.iconName, 'w-3.5 h-3.5 text-sky-600 shrink-0')}
                  <span className="line-clamp-1">{room.name}</span>
                </span>
                <p className="text-[11px] font-semibold text-sky-700 mt-0.5 flex items-center gap-1">
                  <Clock className="w-3 h-3 shrink-0" /> {room.scheduleLabel}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{room.description}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700">
                <Users className="w-3 h-3" /> {room.liveParticipantCount}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEnterRoom(room)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#14234D] hover:bg-sky-700 text-white text-[11px] font-bold transition-colors"
                >
                  <LogIn className="w-3 h-3" /> Enter
                </button>
                <button
                  type="button"
                  onClick={() => onOpenGroupChat(room)}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                  title="Group Chat"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
                </button>
                <button
                  type="button"
                  onClick={() => setStatsRoomId(room.id)}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                  title="Room Statistics"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-indigo-600" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
