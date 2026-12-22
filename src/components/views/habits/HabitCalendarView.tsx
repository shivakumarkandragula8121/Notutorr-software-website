import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HabitLog, HabitRecord } from '../../../types/habitsWorkspace';
import { getLocalDateStr, isHabitScheduledOnDate } from '../../../services/habitsService';

interface HabitCalendarViewProps {
  habits: HabitRecord[];
  logs: HabitLog[];
  selectedDateStr: string;
  onSelectDateStr: (dateStr: string) => void;
  onOpenHabit: (habitId: string) => void;
}

type CalendarTab = 'monthly' | 'yearly' | 'habit-wise';

export const HabitCalendarView: React.FC<HabitCalendarViewProps> = ({
  habits,
  logs,
  selectedDateStr,
  onSelectDateStr,
  onOpenHabit,
}) => {
  const [tab, setTab] = useState<CalendarTab>('monthly');
  const [cursorDate, setCursorDate] = useState(() => new Date(selectedDateStr + 'T00:00:00'));
  const [selectedHabitId, setSelectedHabitId] = useState<string>(() => habits[0]?.id || '');

  const activeHabits = useMemo(
    () => habits.filter((h) => h.status !== 'archived'),
    [habits]
  );

  const year = cursorDate.getFullYear();
  const month = cursorDate.getMonth();
  const todayStr = getLocalDateStr();

  const monthData = useMemo(() => {
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const startOffset = first.getDay();
    const total = last.getDate();

    const days = [];
    for (let i = 1; i <= total; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const scheduled = activeHabits.filter((h) => isHabitScheduledOnDate(h, dateStr));
      const dayLogs = logs.filter((l) => l.logDate === dateStr);
      const countable = scheduled.filter(
        (h) => dayLogs.find((l) => l.habitId === h.id)?.status !== 'skipped'
      );
      let pct = 0;
      let state: 'completed' | 'partial' | 'missed' | 'skipped' | 'rest' = 'rest';

      if (scheduled.length === 0) state = 'rest';
      else if (countable.length === 0) state = 'skipped';
      else {
        const sum = countable.reduce((a, h) => {
          const l = dayLogs.find((x) => x.habitId === h.id);
          return a + (l ? Math.min(100, l.completionPercentage) : 0);
        }, 0);
        pct = Math.round(sum / countable.length);
        if (pct >= 100) state = 'completed';
        else if (pct > 0) state = 'partial';
        else if (dateStr <= todayStr) state = 'missed';
        else state = 'rest';
      }

      days.push({ dayNum: i, dateStr, pct, state, scheduledCount: scheduled.length });
    }
    return { startOffset, days };
  }, [year, month, activeHabits, logs, todayStr]);

  // Yearly Heatmap (last 24 weeks = 168 days)
  const yearlyDays = useMemo(() => {
    const list: Array<{ dateStr: string; pct: number }> = [];
    const today = new Date();
    for (let i = 167; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = getLocalDateStr(d);
      const scheduled = activeHabits.filter((h) => isHabitScheduledOnDate(h, dateStr));
      const dayLogs = logs.filter((l) => l.logDate === dateStr);
      const countable = scheduled.filter(
        (h) => dayLogs.find((l) => l.habitId === h.id)?.status !== 'skipped'
      );
      const pct =
        countable.length > 0
          ? Math.round(
              countable.reduce((a, h) => {
                const l = dayLogs.find((x) => x.habitId === h.id);
                return a + (l ? Math.min(100, l.completionPercentage) : 0);
              }, 0) / countable.length
            )
          : 0;
      list.push({ dateStr, pct });
    }
    return list;
  }, [activeHabits, logs]);

  // Selected date details
  const selectedDayDetails = useMemo(() => {
    const scheduled = activeHabits.filter((h) => isHabitScheduledOnDate(h, selectedDateStr));
    const dayLogs = logs.filter((l) => l.logDate === selectedDateStr);
    const completed: Array<{ habit: HabitRecord; log: HabitLog }> = [];
    const partial: Array<{ habit: HabitRecord; log: HabitLog }> = [];
    const skipped: Array<{ habit: HabitRecord; log: HabitLog }> = [];
    const incomplete: HabitRecord[] = [];

    for (const h of scheduled) {
      const log = dayLogs.find((l) => l.habitId === h.id);
      if (!log) incomplete.push(h);
      else if (log.status === 'completed') completed.push({ habit: h, log });
      else if (log.status === 'partial') partial.push({ habit: h, log });
      else if (log.status === 'skipped') skipped.push({ habit: h, log });
      else incomplete.push(h);
    }

    const countableCount = completed.length + partial.length + incomplete.length;
    const pct =
      countableCount > 0
        ? Math.round(
            (completed.length * 100 +
              partial.reduce((a, p) => a + p.log.completionPercentage, 0)) /
              countableCount
          )
        : 0;

    return { scheduled, completed, partial, skipped, incomplete, pct };
  }, [activeHabits, logs, selectedDateStr]);

  const effectiveHabitId = activeHabits.some((h) => h.id === selectedHabitId)
    ? selectedHabitId
    : activeHabits[0]?.id || '';
  const habitHistoryLogs = useMemo(
    () =>
      logs
        .filter((l) => l.habitId === effectiveHabitId)
        .sort((a, b) => b.logDate.localeCompare(a.logDate)),
    [logs, effectiveHabitId]
  );

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#080C13]">
      <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
              Consistency Timeline
            </span>
            <h1 className="text-2xl font-bold text-[#F4F7FC] mt-0.5">Habit Calendar</h1>
          </div>

          <div className="flex items-center bg-[#101319] border border-[#293A52] rounded-xl p-0.5 text-xs font-semibold">
            {(
              [
                { id: 'monthly', label: 'Monthly Calendar' },
                { id: 'yearly', label: 'Yearly Heatmap' },
                { id: 'habit-wise', label: 'Habit-wise History' },
              ] as Array<{ id: CalendarTab; label: string }>
            ).map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                  tab === t.id ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {tab === 'monthly' && (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#F4F7FC]">
                {cursorDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCursorDate(new Date(year - 1, month, 1))}
                  className="px-2 py-1 text-xs font-bold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                >
                  &laquo; {year - 1}
                </button>
                <button
                  type="button"
                  onClick={() => setCursorDate(new Date(year, month - 1, 1))}
                  className="p-1 text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCursorDate(new Date(year, month + 1, 1))}
                  className="p-1 text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCursorDate(new Date(year + 1, month, 1))}
                  className="px-2 py-1 text-xs font-bold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                >
                  {year + 1} &raquo;
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 text-center text-xs font-bold text-[#A6B1C2] pb-2 border-b border-[#293A52]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: monthData.startOffset }).map((_, i) => (
                <div key={`o-${i}`} className="h-16 rounded-xl bg-[#101319]/40" />
              ))}
              {monthData.days.map((d) => {
                const isSelected = d.dateStr === selectedDateStr;
                const cls =
                  d.state === 'completed'
                    ? 'bg-[#1677F8]/20 border-[#1677F8]'
                    : d.state === 'partial'
                    ? 'bg-[#2DD4BF]/15 border-[#2DD4BF]'
                    : d.state === 'skipped'
                    ? 'bg-slate-700/30 border-slate-600'
                    : d.state === 'missed'
                    ? 'bg-rose-500/10 border-rose-500/30'
                    : 'bg-[#101319] border-[#293A52]';

                return (
                  <button
                    type="button"
                    key={d.dateStr}
                    onClick={() => onSelectDateStr(d.dateStr)}
                    className={`h-16 p-2 rounded-xl border text-left flex flex-col justify-between cursor-pointer ${cls} ${
                      isSelected ? 'ring-2 ring-[#3294FF]' : ''
                    }`}
                  >
                    <span className="text-xs font-bold text-[#F4F7FC]">{d.dayNum}</span>
                    <span className="text-[10px] font-semibold text-[#A6B1C2]">
                      {d.state === 'rest' ? 'Rest' : d.state === 'skipped' ? 'Skip' : `${d.pct}%`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'yearly' && (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#F4F7FC]">
              Yearly Consistency Heatmap (Last 24 Weeks)
            </h2>
            <div className="grid grid-cols-12 sm:grid-cols-24 gap-1.5">
              {yearlyDays.map((d) => (
                <button
                  type="button"
                  key={d.dateStr}
                  onClick={() => onSelectDateStr(d.dateStr)}
                  title={`${d.dateStr}: ${d.pct}%`}
                  className={`h-4 rounded-xs cursor-pointer ${
                    d.pct === 0
                      ? 'bg-[#101319] border border-[#293A52]'
                      : d.pct < 50
                      ? 'bg-[#1677F8]/35'
                      : d.pct < 100
                      ? 'bg-[#1677F8]/70'
                      : 'bg-[#1677F8]'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {tab === 'habit-wise' && (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-[#F4F7FC]">Habit-wise History</h2>
              <select
                value={effectiveHabitId}
                onChange={(e) => setSelectedHabitId(e.target.value)}
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              >
                {activeHabits.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.icon} {h.name}
                  </option>
                ))}
              </select>
            </div>
            {habitHistoryLogs.length === 0 ? (
              <p className="text-xs text-[#778397]">No logs recorded for this habit yet.</p>
            ) : (
              <div className="space-y-2">
                {habitHistoryLogs.slice(0, 30).map((l) => (
                  <div
                    key={l.id}
                    className="p-3 rounded-xl bg-[#101319] border border-[#293A52] flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-[#F4F7FC]">{l.logDate}</span>
                    <span className="capitalize text-[#2DD4BF] font-semibold">
                      {l.status} ({l.completionPercentage}%)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected Day Activity Drawer */}
      <aside className="w-full lg:w-88 bg-[#141B26] border-t lg:border-t-0 lg:border-l border-[#293A52] p-5 space-y-5 overflow-y-auto shrink-0">
        <div className="border-b border-[#293A52] pb-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
            Daily Activity
          </span>
          <h3 className="text-lg font-bold text-[#F4F7FC] mt-0.5">{selectedDateStr}</h3>
          <p className="text-xs text-[#3294FF] font-bold mt-1">
            {selectedDayDetails.pct}% Completion · {selectedDayDetails.scheduled.length} scheduled
          </p>
        </div>

        <div className="space-y-4 text-xs">
          {selectedDayDetails.completed.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold text-[#2DD4BF]">
                Completed ({selectedDayDetails.completed.length})
              </div>
              {selectedDayDetails.completed.map(({ habit, log }) => (
                <div
                  key={habit.id}
                  onClick={() => onOpenHabit(habit.id)}
                  className="p-2.5 rounded-xl bg-[#101319] border border-[#293A52] cursor-pointer flex justify-between"
                >
                  <span>
                    {habit.icon} {habit.name}
                  </span>
                  <span className="text-[#3294FF] font-bold">
                    {habit.targetType !== 'completion'
                      ? `${log.actualValue} ${habit.targetUnit}`
                      : '100%'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {selectedDayDetails.partial.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold text-[#3294FF]">
                Partial ({selectedDayDetails.partial.length})
              </div>
              {selectedDayDetails.partial.map(({ habit, log }) => (
                <div
                  key={habit.id}
                  onClick={() => onOpenHabit(habit.id)}
                  className="p-2.5 rounded-xl bg-[#101319] border border-[#293A52] cursor-pointer flex justify-between"
                >
                  <span>
                    {habit.icon} {habit.name}
                  </span>
                  <span>
                    {log.actualValue}/{habit.targetValue} ({log.completionPercentage}%)
                  </span>
                </div>
              ))}
            </div>
          )}

          {selectedDayDetails.incomplete.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold text-[#A6B1C2]">
                Incomplete ({selectedDayDetails.incomplete.length})
              </div>
              {selectedDayDetails.incomplete.map((habit) => (
                <div
                  key={habit.id}
                  onClick={() => onOpenHabit(habit.id)}
                  className="p-2.5 rounded-xl bg-[#101319] border border-[#293A52] cursor-pointer"
                >
                  {habit.icon} {habit.name}
                </div>
              ))}
            </div>
          )}

          {selectedDayDetails.skipped.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold text-[#778397]">
                Skipped ({selectedDayDetails.skipped.length})
              </div>
              {selectedDayDetails.skipped.map(({ habit }) => (
                <div
                  key={habit.id}
                  className="p-2.5 rounded-xl bg-[#101319] border border-[#293A52] text-[#778397]"
                >
                  {habit.icon} {habit.name}
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
