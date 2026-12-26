import React, { useEffect, useState } from 'react';
import { Flame, Clock, Calendar, CheckCircle2, BookOpen, Loader2 } from 'lucide-react';
import type { StudentJourneySummary } from '../../types/studyverse';
import { studyverseService } from '../../services/studyverseService';

export const MyStudyJourneyView: React.FC = () => {
  const [journey, setJourney] = useState<StudentJourneySummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    studyverseService
      .getJourney()
      .then((res) => {
        if (mounted) setJourney(res);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-sky-600" /> Calculating your Study Journey...
      </div>
    );
  }

  if (!journey) return null;

  const heatColor = (level: 0 | 1 | 2 | 3 | 4) => {
    switch (level) {
      case 4:
        return 'bg-teal-700';
      case 3:
        return 'bg-teal-500';
      case 2:
        return 'bg-sky-400';
      case 1:
        return 'bg-sky-200';
      default:
        return 'bg-slate-100';
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#14234D]">My Study Journey</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Calculated exclusively from your verified, server-tracked StudyVerse sessions and completed Pomodoros.
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
          <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-100">
            <p className="text-[11px] font-bold text-slate-500 uppercase">Today</p>
            <p className="text-2xl font-extrabold text-[#14234D] mt-1">{journey.todayHours}h</p>
          </div>
          <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-100">
            <p className="text-[11px] font-bold text-slate-500 uppercase">Weekly</p>
            <p className="text-2xl font-extrabold text-teal-800 mt-1">{journey.weeklyHours}h</p>
          </div>
          <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100">
            <p className="text-[11px] font-bold text-slate-500 uppercase">Monthly</p>
            <p className="text-2xl font-extrabold text-indigo-800 mt-1">{journey.monthlyHours}h</p>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-100">
            <p className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-600" /> Streak
            </p>
            <p className="text-2xl font-extrabold text-amber-800 mt-1">{journey.currentStreakDays} days</p>
          </div>
          <div className="col-span-2 lg:col-span-1 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
            <p className="text-[11px] font-bold text-slate-500 uppercase">Sessions / Pomos</p>
            <p className="text-2xl font-extrabold text-emerald-800 mt-1">
              {journey.totalCompletedSessions} <span className="text-xs font-semibold">/ {journey.totalPomodoroCycles}</span>
            </p>
          </div>
        </div>
      </div>

      {/* 12-Week Calendar Heatmap + Weekly Hours Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#14234D] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-600" /> 12-Week Consistency Heatmap (IST)
            </h3>
            <span className="text-[11px] text-slate-500 font-semibold">Best streak: {journey.longestStreakDays} days</span>
          </div>
          <div className="grid grid-cols-12 gap-1.5 pt-1">
            {journey.heatmapDays.map((d) => (
              <div
                key={d.dateIst}
                title={`${d.dateIst}: ${d.minutes} min`}
                className={`h-4 sm:h-5 rounded-sm ${heatColor(d.level)} transition-colors`}
              />
            ))}
          </div>
          <div className="flex items-center justify-end gap-1.5 text-[10px] text-slate-500">
            <span>Less</span>
            <span className="w-3 h-3 rounded-xs bg-slate-100" />
            <span className="w-3 h-3 rounded-xs bg-sky-200" />
            <span className="w-3 h-3 rounded-xs bg-sky-400" />
            <span className="w-3 h-3 rounded-xs bg-teal-500" />
            <span className="w-3 h-3 rounded-xs bg-teal-700" />
            <span>More</span>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-[#14234D]">Last 7 Days (Minutes)</h3>
          <div className="space-y-2.5">
            {journey.weeklyDailyHours.map((d) => {
              const maxM = Math.max(60, ...journey.weeklyDailyHours.map((x) => x.minutes));
              const w = Math.min(100, Math.round((d.minutes / maxM) * 100));
              return (
                <div key={d.dateIst} className="flex items-center gap-2.5 text-xs">
                  <span className="w-9 font-bold text-slate-500">{d.label}</span>
                  <div className="flex-1 h-4 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#0D9488]" style={{ width: `${w}%` }} />
                  </div>
                  <span className="w-12 text-right font-bold text-[#14234D]">{d.minutes}m</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Subject Distribution + Room Participation History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-[#14234D] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-600" /> Subject-Wise Study Time
          </h3>
          {journey.subjectBreakdown.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">Complete a study session in any room to build subject insights.</p>
          ) : (
            <div className="space-y-2.5">
              {journey.subjectBreakdown.map((sub) => (
                <div key={sub.subject} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-[#14234D]">
                    <span>{sub.subject}</span>
                    <span>{sub.minutes} min ({sub.percentage}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-teal-600" style={{ width: `${sub.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-[#14234D] flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" /> Room Participation History
          </h3>
          {journey.roomParticipationHistory.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No room participation history yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {journey.roomParticipationHistory.map((rp) => (
                <div key={rp.roomId} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#14234D]">{rp.roomName}</p>
                    <p className="text-[11px] text-slate-500">{rp.sessions} completed sessions</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 font-bold">
                    {rp.totalMinutes} min
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Verified Sessions */}
      {journey.recentSessions.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-[#14234D]">Recent Verified Sessions</h3>
          <div className="divide-y divide-slate-100">
            {journey.recentSessions.map((s) => (
              <div key={s.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-bold text-[#14234D]">{s.roomName}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">{s.subject}</span>
                  {s.bookName && <span className="text-slate-500">({s.bookName})</span>}
                </div>
                <span className="font-bold text-teal-700">
                  {Math.max(1, Math.round(s.durationSeconds / 60))} min • {s.sessionDateIst}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
