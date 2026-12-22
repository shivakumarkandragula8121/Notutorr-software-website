import React, { useMemo, useState } from 'react';
import {
  Plus,
  Library,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronRight,
  MoreVertical,
  Edit2,
  Eye,
  SkipForward,
  Pause,
  Archive,
  Trash2,
  Flame,
  Sun,
  BookOpen,
  Moon,
  Clock,
} from 'lucide-react';
import type { HabitLog, HabitPreferredTime, HabitRecord } from '../../../types/habitsWorkspace';
import {
  computeHabitStreaks,
  getLocalDateStr,
  isHabitScheduledOnDate,
} from '../../../services/habitsService';

interface HabitsOverviewViewProps {
  habits: HabitRecord[];
  logs: HabitLog[];
  selectedDateStr: string;
  onSelectDateStr: (d: string) => void;
  onCreateHabit: () => void;
  onExploreLibrary: () => void;
  onOpenCalendar: () => void;
  onToggleComplete: (habit: HabitRecord, dateStr: string) => void;
  onRecordPartial: (habit: HabitRecord, dateStr: string, actualValue: number) => void;
  onSkipHabit: (habit: HabitRecord, dateStr: string) => void;
  onEditHabit: (habit: HabitRecord) => void;
  onViewDetails: (habitId: string) => void;
  onPauseHabit: (habitId: string) => void;
  onArchiveHabit: (habitId: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

export const HabitsOverviewView: React.FC<HabitsOverviewViewProps> = ({
  habits,
  logs,
  selectedDateStr,
  onSelectDateStr,
  onCreateHabit,
  onExploreLibrary,
  onOpenCalendar,
  onToggleComplete,
  onRecordPartial,
  onSkipHabit,
  onEditHabit,
  onViewDetails,
  onPauseHabit,
  onArchiveHabit,
  onDeleteHabit,
}) => {
  const [collapsedGroups, setCollapsedGroups] = useState<Record<HabitPreferredTime, boolean>>({
    morning: false,
    afternoon: false,
    evening: false,
  });
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [partialEditingId, setPartialEditingId] = useState<string | null>(null);
  const [partialInput, setPartialInput] = useState<string>('');

  const todayStr = getLocalDateStr();
  const activeHabits = useMemo(
    () => habits.filter((h) => h.status === 'active'),
    [habits]
  );

  // Habits scheduled on selectedDateStr
  const scheduledForDay = useMemo(
    () => activeHabits.filter((h) => isHabitScheduledOnDate(h, selectedDateStr)),
    [activeHabits, selectedDateStr]
  );

  const dayLogsMap = useMemo(() => {
    const map = new Map<string, HabitLog>();
    for (const l of logs) {
      if (l.logDate === selectedDateStr) map.set(l.habitId, l);
    }
    return map;
  }, [logs, selectedDateStr]);

  // Daily summary metrics (never count skipped as missed)
  const dayStats = useMemo(() => {
    const countable = scheduledForDay.filter((h) => dayLogsMap.get(h.id)?.status !== 'skipped');
    const completed = countable.filter(
      (h) => dayLogsMap.get(h.id)?.status === 'completed'
    ).length;
    const pctSum = countable.reduce((acc, h) => {
      const l = dayLogsMap.get(h.id);
      return acc + (l ? Math.min(100, l.completionPercentage) : 0);
    }, 0);
    const completionRate = countable.length > 0 ? Math.round(pctSum / countable.length) : 0;
    const remaining = Math.max(0, countable.length - completed);
    return {
      completed,
      scheduled: countable.length,
      remaining,
      completionRate,
    };
  }, [scheduledForDay, dayLogsMap]);

  // Overall best active streak & monthly active days
  const overallMetrics = useMemo(() => {
    let bestStreak = 0;
    for (const h of activeHabits) {
      const { currentStreak } = computeHabitStreaks(h, logs);
      if (currentStreak > bestStreak) bestStreak = currentStreak;
    }
    const monthPrefix = todayStr.slice(0, 7);
    const activeDatesInMonth = new Set(
      logs
        .filter((l) => l.logDate.startsWith(monthPrefix) && (l.status === 'completed' || l.status === 'partial'))
        .map((l) => l.logDate)
    );
    return {
      currentStreak: bestStreak,
      monthlyActiveDays: activeDatesInMonth.size,
    };
  }, [activeHabits, logs, todayStr]);

  // 7-day weekly consistency overview
  const weekDays = useMemo(() => {
    const base = new Date();
    const start = new Date(base);
    const day = base.getDay();
    const diff = day === 0 ? -6 : 1 - day; // Monday start
    start.setDate(base.getDate() + diff);

    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dateStr = getLocalDateStr(d);
      const scheduled = activeHabits.filter((h) => isHabitScheduledOnDate(h, dateStr));
      const dayLogs = logs.filter((l) => l.logDate === dateStr);
      const countable = scheduled.filter(
        (h) => dayLogs.find((l) => l.habitId === h.id)?.status !== 'skipped'
      );
      let state: 'completed' | 'partial' | 'missed' | 'skipped' | 'rest' = 'rest';
      let pct = 0;

      if (scheduled.length === 0) {
        state = 'rest';
      } else if (countable.length === 0) {
        state = 'skipped';
      } else {
        const sum = countable.reduce((acc, h) => {
          const l = dayLogs.find((x) => x.habitId === h.id);
          return acc + (l ? Math.min(100, l.completionPercentage) : 0);
        }, 0);
        pct = Math.round(sum / countable.length);
        if (pct >= 100) state = 'completed';
        else if (pct > 0) state = 'partial';
        else if (dateStr <= todayStr) state = 'missed';
        else state = 'rest';
      }

      return {
        dateStr,
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        dayNum: d.getDate(),
        state,
        pct,
      };
    });
  }, [activeHabits, logs, todayStr]);

  const routineGroups: Array<{
    key: HabitPreferredTime;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'morning', title: 'MORNING ROUTINE', icon: Sun },
    { key: 'afternoon', title: 'STUDY ROUTINE', icon: BookOpen },
    { key: 'evening', title: 'EVENING ROUTINE', icon: Moon },
  ];

  const formattedDate = new Date(selectedDateStr + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* A. Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#141B26] border border-[#293A52] rounded-2xl p-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#2DD4BF]">
              {formattedDate}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F4F7FC] mt-1">My Habits</h1>
            <p className="text-xs sm:text-sm text-[#A6B1C2] mt-1">
              Build better routines. Stay consistent. Become better every day.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExploreLibrary}
              className="px-3.5 py-2 rounded-xl border border-[#293A52] bg-[#172235] hover:bg-[#1B293D] text-xs font-bold text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
            >
              <Library className="w-3.5 h-3.5 text-[#2DD4BF]" />
              <span>Explore Habit Library</span>
            </button>
            <button
              type="button"
              onClick={onOpenCalendar}
              className="px-3.5 py-2 rounded-xl border border-[#293A52] bg-[#172235] hover:bg-[#1B293D] text-xs font-bold text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
            >
              <CalendarIcon className="w-3.5 h-3.5 text-[#3294FF]" />
              <span>Calendar View</span>
            </button>
            <button
              type="button"
              onClick={onCreateHabit}
              className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Habit</span>
            </button>
          </div>
        </div>

        {/* B. Daily Performance Summary (4 Cards) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-1">
            <span className="text-xs text-[#A6B1C2]">Today&apos;s Progress</span>
            <div className="text-2xl font-bold text-[#F4F7FC]">
              {dayStats.completed} / {dayStats.scheduled}
            </div>
            <p className="text-[11px] text-[#778397]">Completed / scheduled</p>
          </div>

          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-1">
            <span className="text-xs text-[#A6B1C2]">Completion Rate</span>
            <div className="text-2xl font-bold text-[#3294FF]">{dayStats.completionRate}%</div>
            <p className="text-[11px] text-[#778397]">For selected day</p>
          </div>

          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-1">
            <span className="text-xs text-[#A6B1C2]">Current Streak</span>
            <div className="text-2xl font-bold text-[#2DD4BF] flex items-center gap-1.5">
              <span>{overallMetrics.currentStreak}d</span>
              <Flame className="w-5 h-5" />
            </div>
            <p className="text-[11px] text-[#778397]">Active consistency</p>
          </div>

          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-1">
            <span className="text-xs text-[#A6B1C2]">Monthly Consistency</span>
            <div className="text-2xl font-bold text-[#F4F7FC]">
              {overallMetrics.monthlyActiveDays} days
            </div>
            <p className="text-[11px] text-[#778397]">Active days this month</p>
          </div>
        </div>

        {/* D. Daily Completion Indicator */}
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#F4F7FC]">Your daily consistency</h2>
              <p className="text-xs text-[#A6B1C2]">
                {dayStats.completed} completed · {dayStats.remaining} remaining
              </p>
            </div>
            <span className="text-sm font-bold text-[#3294FF]">{dayStats.completionRate}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#101319] overflow-hidden">
            <div
              className="h-full bg-[#1677F8] rounded-full transition-all duration-300"
              style={{ width: `${dayStats.completionRate}%` }}
            />
          </div>
        </div>

        {/* C. Today's Habits – Main Dashboard Section (3 Collapsible Groups) */}
        {scheduledForDay.length === 0 ? (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-10 text-center space-y-3">
            <h3 className="text-base font-bold text-[#F4F7FC]">
              No habits scheduled for {selectedDateStr === todayStr ? 'today' : selectedDateStr}
            </h3>
            <p className="text-xs text-[#A6B1C2] max-w-md mx-auto">
              Create your own daily routines or add recommended habits from the Habit Library.
            </p>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={onCreateHabit}
                className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
              >
                + Create Habit
              </button>
              <button
                type="button"
                onClick={onExploreLibrary}
                className="px-4 py-2 rounded-xl border border-[#293A52] bg-[#172235] text-xs font-bold text-[#F4F7FC] cursor-pointer"
              >
                Explore Library
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {routineGroups.map((group) => {
              const Icon = group.icon;
              const groupHabits = scheduledForDay.filter((h) => h.preferredTime === group.key);
              if (groupHabits.length === 0) return null;
              const isCollapsed = collapsedGroups[group.key];

              return (
                <div
                  key={group.key}
                  className="bg-[#141B26] border border-[#293A52] rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedGroups((p) => ({ ...p, [group.key]: !p[group.key] }))
                    }
                    className="w-full px-5 py-3.5 bg-[#101319]/60 border-b border-[#293A52] flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#F4F7FC]">
                      <Icon className="w-4 h-4 text-[#2DD4BF]" />
                      <span>{group.title}</span>
                      <span className="text-[#778397]">({groupHabits.length})</span>
                    </div>
                    {isCollapsed ? (
                      <ChevronRight className="w-4 h-4 text-[#A6B1C2]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#A6B1C2]" />
                    )}
                  </button>

                  {!isCollapsed && (
                    <div className="divide-y divide-[#293A52]">
                      {groupHabits.map((habit) => {
                        const log = dayLogsMap.get(habit.id);
                        const isCompleted = log?.status === 'completed';
                        const isSkipped = log?.status === 'skipped';
                        const isPartial = log?.status === 'partial';
                        const { currentStreak } = computeHabitStreaks(habit, logs);

                        return (
                          <div
                            key={habit.id}
                            className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#172235]/40 transition-colors"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <button
                                type="button"
                                onClick={() => onToggleComplete(habit, selectedDateStr)}
                                className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                  isCompleted
                                    ? 'bg-[#1677F8] border-[#1677F8] text-white'
                                    : isPartial
                                    ? 'bg-[#2DD4BF]/20 border-[#2DD4BF] text-[#2DD4BF]'
                                    : 'border-[#293A52] bg-[#101319] hover:border-[#1677F8]'
                                }`}
                                title="Toggle Complete"
                              >
                                {isCompleted && <Check className="w-3.5 h-3.5" />}
                                {isPartial && (
                                  <span className="text-[9px] font-bold">
                                    {log?.completionPercentage}%
                                  </span>
                                )}
                              </button>

                              <span className="text-lg shrink-0">{habit.icon}</span>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => onViewDetails(habit.id)}
                                    className={`text-sm font-bold text-left hover:text-[#3294FF] cursor-pointer truncate ${
                                      isCompleted
                                        ? 'line-through text-[#778397]'
                                        : isSkipped
                                        ? 'text-[#778397]'
                                        : 'text-[#F4F7FC]'
                                    }`}
                                  >
                                    {habit.name}
                                  </button>
                                  {isSkipped && (
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#172235] text-[#A6B1C2]">
                                      Skipped
                                    </span>
                                  )}
                                  {isPartial && (
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#2DD4BF]/15 text-[#2DD4BF]">
                                      {log?.actualValue}/{habit.targetValue} {habit.targetUnit} (
                                      {log?.completionPercentage}%)
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2.5 text-[11px] text-[#A6B1C2] mt-0.5 flex-wrap">
                                  <span>{habit.category}</span>
                                  {habit.scheduledTimeLabel && (
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3 h-3" /> {habit.scheduledTimeLabel}
                                    </span>
                                  )}
                                  {habit.targetType !== 'completion' && (
                                    <span>
                                      Target: {habit.targetValue} {habit.targetUnit}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
                              {/* Partial completion input for duration/quantity habits */}
                              {habit.targetType !== 'completion' && (
                                <>
                                  {partialEditingId === habit.id ? (
                                    <form
                                      onSubmit={(e) => {
                                        e.preventDefault();
                                        const val = Number(partialInput);
                                        if (!Number.isNaN(val) && val >= 0) {
                                          onRecordPartial(habit, selectedDateStr, val);
                                        }
                                        setPartialEditingId(null);
                                      }}
                                      className="flex items-center gap-1"
                                    >
                                      <input
                                        type="number"
                                        min={0}
                                        step="any"
                                        value={partialInput}
                                        onChange={(e) => setPartialInput(e.target.value)}
                                        placeholder={String(habit.targetValue)}
                                        className="w-16 h-7 px-2 rounded-lg bg-[#101319] border border-[#1677F8] text-xs text-[#F4F7FC]"
                                        autoFocus
                                      />
                                      <button
                                        type="submit"
                                        className="px-2 h-7 rounded-lg bg-[#1677F8] text-[11px] font-bold text-white cursor-pointer"
                                      >
                                        Log
                                      </button>
                                    </form>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPartialEditingId(habit.id);
                                        setPartialInput(String(log?.actualValue ?? ''));
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-[#101319] border border-[#293A52] hover:border-[#1677F8] text-[11px] font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                                    >
                                      Log {habit.targetUnit || 'Progress'}
                                    </button>
                                  )}
                                </>
                              )}

                              <span className="text-xs font-bold text-[#2DD4BF] flex items-center gap-1 px-2 py-1 rounded-lg bg-[#101319] border border-[#293A52]">
                                <Flame className="w-3 h-3" />
                                <span>{currentStreak}</span>
                              </span>

                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMenuOpenId(menuOpenId === habit.id ? null : habit.id)
                                  }
                                  className="w-7 h-7 rounded-lg hover:bg-[#172235] text-[#A6B1C2] flex items-center justify-center cursor-pointer"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </button>

                                {menuOpenId === habit.id && (
                                  <div className="absolute right-0 top-8 w-40 bg-[#101319] border border-[#293A52] rounded-xl shadow-xl py-1 z-20">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMenuOpenId(null);
                                        onEditHabit(habit);
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                      <span>Edit Habit</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMenuOpenId(null);
                                        onViewDetails(habit.id);
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>View Details</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMenuOpenId(null);
                                        onSkipHabit(habit, selectedDateStr);
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                                    >
                                      <SkipForward className="w-3.5 h-3.5" />
                                      <span>Skip Today</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMenuOpenId(null);
                                        onPauseHabit(habit.id);
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                                    >
                                      <Pause className="w-3.5 h-3.5" />
                                      <span>Pause Habit</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMenuOpenId(null);
                                        onArchiveHabit(habit.id);
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                                    >
                                      <Archive className="w-3.5 h-3.5" />
                                      <span>Archive Habit</span>
                                    </button>
                                    <div className="h-px bg-[#293A52] my-1" />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMenuOpenId(null);
                                        onDeleteHabit(habit.id);
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-rose-500/15 flex items-center gap-2 cursor-pointer font-semibold"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>Delete Habit</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* E. Weekly Consistency Overview */}
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-sm font-bold text-[#F4F7FC]">Weekly Consistency Overview</h2>
            <div className="flex items-center gap-3 text-[10px] text-[#A6B1C2] flex-wrap">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#1677F8]" /> Completed
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#2DD4BF]" /> Partial
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-600" /> Skipped
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/40" /> Missed
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#101319] border border-[#293A52]" /> Rest
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((wd) => {
              const isSelected = wd.dateStr === selectedDateStr;
              const stateStyle =
                wd.state === 'completed'
                  ? 'bg-[#1677F8]/20 border-[#1677F8] text-[#F4F7FC]'
                  : wd.state === 'partial'
                  ? 'bg-[#2DD4BF]/15 border-[#2DD4BF] text-[#F4F7FC]'
                  : wd.state === 'skipped'
                  ? 'bg-slate-700/30 border-slate-600 text-[#A6B1C2]'
                  : wd.state === 'missed'
                  ? 'bg-rose-500/10 border-rose-500/30 text-[#A6B1C2]'
                  : 'bg-[#101319] border-[#293A52] text-[#778397]';

              return (
                <button
                  type="button"
                  key={wd.dateStr}
                  onClick={() => onSelectDateStr(wd.dateStr)}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${stateStyle} ${
                    isSelected ? 'ring-2 ring-[#3294FF]' : ''
                  }`}
                >
                  <div className="text-[10px] font-semibold">{wd.label}</div>
                  <div className="text-sm font-bold mt-0.5">{wd.dayNum}</div>
                  <div className="text-[10px] mt-0.5">
                    {wd.state === 'rest'
                      ? 'Rest'
                      : wd.state === 'skipped'
                      ? 'Skip'
                      : `${wd.pct}%`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
