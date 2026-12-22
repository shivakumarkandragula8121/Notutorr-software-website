import React, { useMemo, useState } from 'react';
import type { HabitLog, HabitRecord } from '../../../types/habitsWorkspace';
import { computeHabitStreaks, getLocalDateStr } from '../../../services/habitsService';

interface HabitAnalyticsViewProps {
  habits: HabitRecord[];
  logs: HabitLog[];
}

type RangeFilter = 'week' | 'month' | '3months' | 'year' | 'custom';

export const HabitAnalyticsView: React.FC<HabitAnalyticsViewProps> = ({ habits, logs }) => {
  const [range, setRange] = useState<RangeFilter>('month');
  const [customStart, setCustomStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return getLocalDateStr(d);
  });
  const [customEnd, setCustomEnd] = useState(() => getLocalDateStr());

  const activeHabits = useMemo(() => habits.filter((h) => h.status === 'active'), [habits]);

  const dateBounds = useMemo(() => {
    const end = range === 'custom' ? customEnd : getLocalDateStr();
    const d = new Date();
    if (range === 'week') d.setDate(d.getDate() - 6);
    else if (range === 'month') d.setDate(d.getDate() - 29);
    else if (range === '3months') d.setDate(d.getDate() - 89);
    else if (range === 'year') d.setDate(d.getDate() - 364);
    const start = range === 'custom' ? customStart : getLocalDateStr(d);
    return { start, end };
  }, [range, customStart, customEnd]);

  const filteredLogs = useMemo(
    () => logs.filter((l) => l.logDate >= dateBounds.start && l.logDate <= dateBounds.end),
    [logs, dateBounds]
  );

  const summary = useMemo(() => {
    const completedSessions = filteredLogs.filter((l) => l.status === 'completed').length;
    const avgCompletion =
      filteredLogs.length > 0
        ? Math.round(
            filteredLogs.reduce((a, l) => a + l.completionPercentage, 0) / filteredLogs.length
          )
        : 0;
    let bestCurrent = 0;
    let bestLongest = 0;
    for (const h of activeHabits) {
      const s = computeHabitStreaks(h, logs);
      if (s.currentStreak > bestCurrent) bestCurrent = s.currentStreak;
      if (s.longestStreak > bestLongest) bestLongest = s.longestStreak;
    }
    return {
      totalActive: activeHabits.length,
      completedSessions,
      avgCompletion,
      bestCurrent,
      bestLongest,
    };
  }, [activeHabits, filteredLogs, logs]);

  const habitComparison = useMemo(() => {
    return activeHabits
      .map((h) => ({
        habit: h,
        ...computeHabitStreaks(h, logs),
      }))
      .sort((a, b) => b.completionRate - a.completionRate);
  }, [activeHabits, logs]);

  const weeklyTrend = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = getLocalDateStr(d);
      const dayLogs = logs.filter((l) => l.logDate === key && l.status !== 'skipped');
      const pct =
        dayLogs.length > 0
          ? Math.round(dayLogs.reduce((a, l) => a + l.completionPercentage, 0) / dayLogs.length)
          : 0;
      return { key, label: d.toLocaleDateString(undefined, { weekday: 'short' }), pct };
    });
  }, [logs]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
              Behavioural Insights
            </span>
            <h1 className="text-2xl font-bold text-[#F4F7FC] mt-0.5">Habit Analytics</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'week', label: 'This Week' },
                { id: 'month', label: 'This Month' },
                { id: '3months', label: 'Last 3 Months' },
                { id: 'year', label: 'This Year' },
                { id: 'custom', label: 'Custom' },
              ] as Array<{ id: RangeFilter; label: string }>
            ).map((r) => (
              <button
                type="button"
                key={r.id}
                onClick={() => setRange(r.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  range === r.id
                    ? 'bg-[#1677F8] text-white border-[#1677F8]'
                    : 'bg-[#101319] text-[#A6B1C2] border-[#293A52]'
                }`}
              >
                {r.label}
              </button>
            ))}
            {range === 'custom' && (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="h-8 px-2 rounded-lg bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="h-8 px-2 rounded-lg bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: 'Active Habits', value: summary.totalActive },
            { label: 'Completed Sessions', value: summary.completedSessions },
            { label: 'Overall Rate', value: `${summary.avgCompletion}%` },
            { label: 'Current Streak', value: `${summary.bestCurrent}d` },
            { label: 'Longest Streak', value: `${summary.bestLongest}d` },
          ].map((k) => (
            <div key={k.label} className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4">
              <span className="text-[11px] text-[#A6B1C2]">{k.label}</span>
              <div className="text-xl font-bold text-[#F4F7FC] mt-1">{k.value}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#F4F7FC]">Weekly Completion Trend</h3>
            <div className="grid grid-cols-7 gap-3 items-end h-40 pt-4">
              {weeklyTrend.map((d) => (
                <div key={d.key} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] text-[#A6B1C2]">{d.pct}%</span>
                  <div
                    className="w-full max-w-[32px] rounded-t-lg bg-[#1677F8]"
                    style={{ height: `${Math.max(4, d.pct)}%` }}
                  />
                  <span className="text-[11px] text-[#A6B1C2]">{d.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#F4F7FC]">Habit-wise Performance</h3>
            {habitComparison.length === 0 ? (
              <p className="text-xs text-[#A6B1C2]">No active habits to compare.</p>
            ) : (
              <div className="space-y-3">
                {habitComparison.slice(0, 6).map(({ habit, completionRate }) => (
                  <div key={habit.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#F4F7FC] font-semibold truncate">
                        {habit.icon} {habit.name}
                      </span>
                      <span className="text-[#2DD4BF] font-bold">{completionRate}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#101319] overflow-hidden">
                      <div
                        className="h-full bg-[#2DD4BF]"
                        style={{ width: `${completionRate}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
