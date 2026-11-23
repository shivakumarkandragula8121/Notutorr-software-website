import React, { useState, useMemo } from 'react';
import {
  X,
  Flame,
  Award,
  CheckCircle2,
  Percent,
  Calendar,
  Edit2,
  Pause,
  Play,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { HabitTrackerItem } from '../../../types/habitTracker';
import { formatDateKey, isHabitScheduledOnDay } from '../../../utils/habitUtils';

interface HabitDetailModalProps {
  habit: HabitTrackerItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (habit: HabitTrackerItem) => void;
  onTogglePause: (habitId: string) => void;
  onDeleteRequest: (habit: HabitTrackerItem) => void;
}

export const HabitDetailModal: React.FC<HabitDetailModalProps> = ({
  habit,
  isOpen,
  onClose,
  onEdit,
  onTogglePause,
  onDeleteRequest,
}) => {
  const [currentMonthDate, setCurrentMonthDate] = useState(() => new Date());

  // Month navigation
  const prevMonth = () => {
    setCurrentMonthDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonthDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  };

  // Month Calendar Days Matrix (Unconditional hook call)
  const calendarData = useMemo(() => {
    if (!habit) return { startOffset: 0, days: [] };

    const year = currentMonthDate.getFullYear();
    const month = currentMonthDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Adjust so Monday is 0
    const startOffset = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

    const days: Array<{
      dateNumber: number;
      dateKey: string;
      isScheduled: boolean;
      status: 'completed' | 'skipped' | 'none' | 'future';
    }> = [];

    const todayKey = formatDateKey(new Date());

    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      const key = formatDateKey(d);
      const isScheduled = isHabitScheduledOnDay(habit, d);
      const rawStatus = habit.history[key] || 'none';
      const isFuture = key > todayKey;

      days.push({
        dateNumber: i,
        dateKey: key,
        isScheduled,
        status: isFuture ? 'future' : rawStatus,
      });
    }

    return { startOffset, days };
  }, [currentMonthDate, habit]);

  // Completion Rate (Unconditional hook call)
  const completionPercentage = useMemo(() => {
    if (!habit) return 0;

    let scheduledDays = 0;
    let completedDays = 0;

    Object.entries(habit.history || {}).forEach(([key, status]) => {
      if (status === 'completed') {
        completedDays += 1;
        scheduledDays += 1;
      } else if (status === 'none') {
        scheduledDays += 1;
      }
    });

    if (scheduledDays === 0) return 100;
    return Math.round((completedDays / scheduledDays) * 100);
  }, [habit]);

  if (!isOpen || !habit) return null;

  const monthName = currentMonthDate.toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <span className="text-2xl p-2.5 bg-white rounded-2xl border border-slate-200 shadow-2xs">
              {habit.icon}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                  {habit.name}
                </h3>
                {habit.isPaused && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                    Paused
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {habit.description || `${habit.preferredTime} · ${habit.frequencyType}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1">
          {/* 4 Compact Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* Current Streak */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>Streak</span>
              </div>
              <span className="text-base font-black text-slate-900">
                {habit.currentStreak} <span className="text-xs font-semibold text-slate-400">Days</span>
              </span>
            </div>

            {/* Best Streak */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                <Award className="w-3.5 h-3.5 text-blue-500" />
                <span>Best</span>
              </div>
              <span className="text-base font-black text-slate-900">
                {habit.longestStreak} <span className="text-xs font-semibold text-slate-400">Days</span>
              </span>
            </div>

            {/* Total Completions */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Total</span>
              </div>
              <span className="text-base font-black text-slate-900">
                {habit.totalCompletions} <span className="text-xs font-semibold text-slate-400">x</span>
              </span>
            </div>

            {/* Completion Rate */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                <Percent className="w-3.5 h-3.5 text-purple-500" />
                <span>Rate</span>
              </div>
              <span className="text-base font-black text-slate-900">
                {completionPercentage}%
              </span>
            </div>
          </div>

          {/* Monthly Calendar History Grid */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-bold text-slate-800">
                  {monthName} Consistency Grid
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={prevMonth}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextMonth}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 uppercase">
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
              <span>S</span>
            </div>

            {/* Month Day Circles */}
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {Array.from({ length: calendarData.startOffset }).map((_, idx) => (
                <div key={`offset-${idx}`} className="h-7 w-7" />
              ))}

              {calendarData.days.map((day) => {
                const isDone = day.status === 'completed';
                const isSkipped = day.status === 'skipped';
                const isFuture = day.status === 'future';

                return (
                  <div
                    key={day.dateKey}
                    title={`${day.dateKey}: ${isDone ? 'Completed' : isSkipped ? 'Skipped' : isFuture ? 'Upcoming' : 'Not completed'}`}
                    className={`h-7 w-7 mx-auto rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                      isDone
                        ? 'bg-emerald-500 text-white shadow-2xs'
                        : isSkipped
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : isFuture
                        ? 'text-slate-300'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {day.dateNumber}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-4 pt-2 text-[10px] font-semibold text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Completed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-100 border border-amber-300" />
                <span>Skipped</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-100" />
                <span>Missed / Open</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onDeleteRequest(habit);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 text-xs font-bold transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onTogglePause(habit.id);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 transition-colors cursor-pointer shadow-2xs"
            >
              {habit.isPaused ? <Play className="w-3.5 h-3.5 text-emerald-600" /> : <Pause className="w-3.5 h-3.5 text-amber-600" />}
              <span>{habit.isPaused ? 'Resume Habit' : 'Pause Habit'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(habit);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Habit</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
