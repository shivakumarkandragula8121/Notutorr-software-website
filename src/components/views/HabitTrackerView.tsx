import React, { useState, useMemo, useEffect } from 'react';
import {
  Plus,
  Calendar,
  Flame,
  CheckCircle2,
  Percent,
  MoreVertical,
  Edit2,
  Pause,
  Play,
  Trash2,
  Check,
  ChevronLeft,
  ChevronRight,
  Sun,
  Sunset,
  Moon,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  HabitTrackerItem,
  DayCalendarItem,
  HabitCompletionStatus,
  HabitTimeOfDay,
} from '../../types/habitTracker';
import { INITIAL_HABIT_TRACKER_ITEMS } from '../../data/habitTrackerData';
import {
  formatDateKey,
  getTodayKey,
  getWeekDates,
  isHabitScheduledOnDay,
  computeStreaksAndCompletions,
} from '../../utils/habitUtils';
import { AddEditHabitModal } from './habits/AddEditHabitModal';
import { HabitDetailModal } from './habits/HabitDetailModal';
import { DeleteHabitModal } from './habits/DeleteHabitModal';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';

interface HabitTrackerViewProps {
  onSyncWithHome?: (habitsSummary: any[]) => void;
}

export const HabitTrackerView: React.FC<HabitTrackerViewProps> = ({ onSyncWithHome }) => {
  // 1. HABITS STATE (Persisted in localStorage)
  const [habits, setHabits] = useState<HabitTrackerItem[]>(() => {
    try {
      const saved = localStorage.getItem('notutorr_user_habits_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to parse habits v2', e);
    }
    return INITIAL_HABIT_TRACKER_ITEMS;
  });

  // 2. SELECTED DATE STATE (Defaults to Today)
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

  // 3. MODAL STATES
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [habitToEdit, setHabitToEdit] = useState<HabitTrackerItem | null>(null);

  const [detailHabit, setDetailHabit] = useState<HabitTrackerItem | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const [habitToDelete, setHabitToDelete] = useState<HabitTrackerItem | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Active Dropdown Menu item ID
  const [activeMenuHabitId, setActiveMenuHabitId] = useState<string | null>(null);

  // Success Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleDocumentClick = () => setActiveMenuHabitId(null);
    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, []);

  // 4. PERSIST HABITS & SYNC WITH DASHBOARD
  const persistHabits = (newHabits: HabitTrackerItem[]) => {
    setHabits(newHabits);
    try {
      localStorage.setItem('notutorr_user_habits_v2', JSON.stringify(newHabits));

      // Also sync to legacy notutorr_user_habits for Home Dashboard widget compatibility
      const todayKey = getTodayKey();
      const legacyHabits = newHabits.map((h) => ({
        id: h.id,
        name: h.name,
        category: h.category || h.preferredTime,
        frequency: h.frequencyType === 'weekdays' ? 'Weekdays' : h.frequencyType === 'custom-target' ? 'Weekly' : 'Daily',
        streak: h.currentStreak,
        completedToday: h.history[todayKey] === 'completed',
      }));
      localStorage.setItem('notutorr_user_habits', JSON.stringify(legacyHabits));

      if (onSyncWithHome) {
        onSyncWithHome(legacyHabits);
      }
    } catch (e) {
      console.error('Failed to persist habits', e);
    }
  };

  const selectedDateKey = formatDateKey(selectedDate);
  const todayKey = getTodayKey();
  const isSelectedDateToday = selectedDateKey === todayKey;

  // 5. WEEK CALENDAR ROW DATA
  const weekDays = useMemo(() => {
    return getWeekDates(selectedDate, habits);
  }, [selectedDate, habits]);

  // Navigate week forward / backward
  const handlePrevWeek = () => {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() - 7);
      return next;
    });
  };

  const handleNextWeek = () => {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + 7);
      return next;
    });
  };

  const handleResetToToday = () => {
    setSelectedDate(new Date());
  };

  // 6. TOGGLE HABIT COMPLETION FOR SELECTED DATE
  const handleToggleHabitCompletion = (habitId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    const targetKey = selectedDateKey;

    const updatedHabits = habits.map((habit) => {
      if (habit.id !== habitId) return habit;

      const currentStatus = habit.history[targetKey] || 'none';
      const nextStatus: HabitCompletionStatus =
        currentStatus === 'completed' ? 'none' : 'completed';

      const nextHistory = {
        ...habit.history,
        [targetKey]: nextStatus,
      };

      const updatedHabitCandidate = {
        ...habit,
        history: nextHistory,
      };

      // Recalculate streak and totals
      const { currentStreak, longestStreak, totalCompletions } =
        computeStreaksAndCompletions(updatedHabitCandidate);

      return {
        ...updatedHabitCandidate,
        currentStreak,
        longestStreak,
        totalCompletions,
      };
    });

    persistHabits(updatedHabits);

    // If detail modal is open for this habit, keep it synced
    if (detailHabit && detailHabit.id === habitId) {
      const fresh = updatedHabits.find((h) => h.id === habitId);
      if (fresh) setDetailHabit(fresh);
    }
  };

  // 7. HABIT CRUD OPERATIONS
  const handleSaveHabit = (savedHabit: HabitTrackerItem) => {
    const exists = habits.some((h) => h.id === savedHabit.id);
    let nextHabits: HabitTrackerItem[];

    if (exists) {
      nextHabits = habits.map((h) => (h.id === savedHabit.id ? savedHabit : h));
      showToast('Habit updated successfully');
    } else {
      nextHabits = [savedHabit, ...habits];
      showToast('New habit created');
    }

    persistHabits(nextHabits);
  };

  const handleTogglePauseHabit = (habitId: string) => {
    const updated = habits.map((h) => {
      if (h.id !== habitId) return h;
      return { ...h, isPaused: !h.isPaused };
    });
    persistHabits(updated);

    const fresh = updated.find((h) => h.id === habitId);
    if (fresh) {
      if (detailHabit && detailHabit.id === habitId) setDetailHabit(fresh);
      showToast(fresh.isPaused ? 'Habit paused' : 'Habit resumed');
    }
  };

  const handleConfirmDeleteHabit = (habitId: string) => {
    const updated = habits.filter((h) => h.id !== habitId);
    persistHabits(updated);
    if (detailHabit && detailHabit.id === habitId) {
      setIsDetailModalOpen(false);
      setDetailHabit(null);
    }
    showToast('Habit deleted');
  };

  // 8. PROGRESS OVERVIEW STATS (Computed for selected date)
  const stats = useMemo(() => {
    const scheduledHabits = habits.filter(
      (h) => !h.isPaused && isHabitScheduledOnDay(h, selectedDate)
    );
    const completedCount = scheduledHabits.filter(
      (h) => h.history[selectedDateKey] === 'completed'
    ).length;
    const totalCount = scheduledHabits.length;

    const completionRate =
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    let bestStreak = 0;
    habits.forEach((h) => {
      if (h.currentStreak > bestStreak) {
        bestStreak = h.currentStreak;
      }
    });

    return {
      completedCount,
      totalCount,
      completionRate,
      bestStreak,
    };
  }, [habits, selectedDate, selectedDateKey]);

  // 9. GROUP HABITS BY TIME OF DAY (Only when categories exist)
  const groupedHabits = useMemo(() => {
    // Check which times are present
    const morning = habits.filter((h) => h.preferredTime === 'Morning');
    const afternoon = habits.filter((h) => h.preferredTime === 'Afternoon');
    const evening = habits.filter((h) => h.preferredTime === 'Evening');
    const anyTime = habits.filter(
      (h) => !h.preferredTime || h.preferredTime === 'Any time'
    );

    const hasTimeGrouping =
      morning.length > 0 || afternoon.length > 0 || evening.length > 0;

    return {
      hasTimeGrouping,
      morning,
      afternoon,
      evening,
      anyTime,
      all: habits,
    };
  }, [habits]);

  // Helper to render a habit card
  const renderHabitCard = (habit: HabitTrackerItem) => {
    const isCompleted = habit.history[selectedDateKey] === 'completed';
    const isScheduledToday = isHabitScheduledOnDay(habit, selectedDate);

    return (
      <div
        key={habit.id}
        onClick={() => {
          setDetailHabit(habit);
          setIsDetailModalOpen(true);
        }}
        className={`group p-4 rounded-2xl bg-white border transition-all cursor-pointer flex items-center justify-between gap-3.5 ${
          habit.isPaused
            ? 'opacity-60 border-slate-200/80 bg-slate-50/50'
            : isCompleted
            ? 'border-emerald-200/80 bg-emerald-50/20 shadow-2xs hover:border-emerald-300'
            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs'
        }`}
      >
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          {/* Custom Icon / Emoji */}
          <span className="text-xl p-2 rounded-xl bg-slate-50 border border-slate-200/80 shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            {habit.icon || '📚'}
          </span>

          {/* Name & Target Description */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3
                className={`text-xs sm:text-sm font-bold tracking-tight truncate ${
                  isCompleted ? 'text-slate-700 line-through' : 'text-slate-900'
                }`}
              >
                {habit.name}
              </h3>
              {habit.isPaused && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800 uppercase">
                  Paused
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 font-medium">
              {habit.description && (
                <span className="truncate max-w-sm">{habit.description}</span>
              )}
              {habit.description && <span>•</span>}
              <span className="flex items-center gap-1 shrink-0 text-amber-600 font-bold">
                <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                {habit.currentStreak}d streak
              </span>
            </div>
          </div>
        </div>

        {/* Right Action: Checkbox Button + Menu */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Completion Checkbox */}
          <button
            type="button"
            onClick={(e) => handleToggleHabitCompletion(habit.id, e)}
            title={
              isCompleted
                ? 'Mark as incomplete'
                : `Complete habit for ${selectedDateKey}`
            }
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer ${
              isCompleted
                ? 'bg-emerald-500 text-white shadow-xs scale-105 ring-2 ring-emerald-200'
                : 'border-2 border-slate-300 hover:border-emerald-500 bg-white hover:bg-emerald-50/50 text-transparent'
            }`}
          >
            <Check className={`w-4 h-4 stroke-[3] ${isCompleted ? 'block' : 'opacity-0'}`} />
          </button>

          {/* Three-Dot Menu Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveMenuHabitId(
                  activeMenuHabitId === habit.id ? null : habit.id
                );
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="More options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {/* Dropdown Menu Popover */}
            {activeMenuHabitId === habit.id && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full mt-1 z-30 w-44 bg-white rounded-2xl border border-slate-200 shadow-xl py-1 text-xs font-semibold animate-in fade-in zoom-in-95 duration-150"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveMenuHabitId(null);
                    setDetailHabit(habit);
                    setIsDetailModalOpen(true);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>View History</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveMenuHabitId(null);
                    setHabitToEdit(habit);
                    setIsAddEditModalOpen(true);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Edit Habit</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveMenuHabitId(null);
                    handleTogglePauseHabit(habit.id);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 cursor-pointer"
                >
                  {habit.isPaused ? (
                    <>
                      <Play className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Resume Habit</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5 text-amber-600" />
                      <span>Pause Habit</span>
                    </>
                  )}
                </button>

                <div className="h-px bg-slate-100 my-1" />

                <button
                  type="button"
                  onClick={() => {
                    setActiveMenuHabitId(null);
                    setHabitToDelete(habit);
                    setIsDeleteModalOpen(true);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-rose-50 flex items-center gap-2 text-rose-600 cursor-pointer"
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
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5 animate-in fade-in duration-200 select-none">
      {/* FLOATING SUCCESS TOAST */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2 animate-in slide-in-from-bottom-2 duration-150">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. HEADER */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Habit Tracker
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Build consistency, one day at a time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {!isSelectedDateToday && (
            <button
              type="button"
              onClick={handleResetToToday}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-2xs transition-colors cursor-pointer"
            >
              Back to Today
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setHabitToEdit(null);
              setIsAddEditModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Habit</span>
          </button>
        </div>
      </header>

      {/* 2. PROGRESS OVERVIEW (3 COMPACT STATS) */}
      <section aria-label="Progress Overview" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Metric 1 – Completed / Total */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Habits Completed
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-black text-slate-900">
                {stats.completedCount}
              </span>
              <span className="text-xs font-bold text-slate-400">
                / {stats.totalCount} active
              </span>
            </div>
          </div>
        </div>

        {/* Metric 2 – Today's Completion Percentage */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Daily Completion
            </span>
            <span className="text-xs font-black text-slate-900">
              {stats.completionRate}%
            </span>
          </div>

          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-2">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
        </div>

        {/* Metric 3 – Best Streak */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 fill-amber-500 text-amber-500" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Current Best Streak
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-black text-slate-900">
                {stats.bestStreak}
              </span>
              <span className="text-xs font-bold text-slate-400">Days</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WEEKLY CALENDAR (HORIZONTAL ROW OF 7 DAYS) */}
      <section
        aria-label="Weekly Calendar Strip"
        className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col gap-2.5"
      >
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-800">
              {selectedDate.toLocaleString('default', {
                month: 'long',
                year: 'numeric',
              })}
            </span>
            {isSelectedDateToday && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-700">
                Today
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevWeek}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              title="Previous 7 days"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextWeek}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              title="Next 7 days"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 7 Days Row */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {weekDays.map((dayItem) => {
            const isSelected = dayItem.isSelected;
            const isToday = dayItem.isToday;

            return (
              <button
                key={dayItem.dateString}
                type="button"
                onClick={() => setSelectedDate(dayItem.date)}
                className={`py-2.5 px-1 sm:px-2 rounded-2xl text-center transition-all cursor-pointer flex flex-col items-center justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-md scale-102 ring-2 ring-blue-500/20'
                    : 'bg-slate-50/70 hover:bg-slate-100 text-slate-700 border border-slate-200/60'
                }`}
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    isSelected ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {dayItem.dayName}
                </span>

                <span className="text-xs sm:text-sm font-black">
                  {dayItem.dayNumber}
                </span>

                {/* Completion Indicator Dot / Pill */}
                <div className="h-1.5 w-full flex items-center justify-center">
                  {dayItem.completionRate === 100 ? (
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  ) : dayItem.completionRate > 0 ? (
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                  ) : (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-slate-700' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. TODAY'S (OR SELECTED DATE'S) HABITS */}
      <section aria-label="Habits List" className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            {isSelectedDateToday
              ? "Today's Habits"
              : `Habits for ${selectedDate.toLocaleDateString('default', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}`}
          </h2>
          <span className="text-[11px] font-semibold text-slate-500">
            {stats.completedCount} of {stats.totalCount} completed
          </span>
        </div>

        {/* Empty State */}
        {habits.length === 0 ? (
          <div className="p-8 sm:p-12 rounded-3xl bg-white border border-slate-200 text-center flex flex-col items-center justify-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-inner">
              <Sparkles className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Your journey starts here.
              </h3>
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                Add your first habit and start building a better routine for your UPSC civil service preparation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setHabitToEdit(null);
                setIsAddEditModalOpen(true);
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
            >
              Create your first habit
            </button>
          </div>
        ) : groupedHabits.hasTimeGrouping ? (
          /* Grouped by Preferred Time (Morning, Afternoon, Evening, Any Time) */
          <div className="space-y-4">
            {groupedHabits.morning.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-600 uppercase tracking-wider px-1">
                  <Sun className="w-3.5 h-3.5" />
                  <span>Morning</span>
                </div>
                <div className="space-y-2">
                  {groupedHabits.morning.map(renderHabitCard)}
                </div>
              </div>
            )}

            {groupedHabits.afternoon.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-600 uppercase tracking-wider px-1">
                  <Sunset className="w-3.5 h-3.5" />
                  <span>Afternoon</span>
                </div>
                <div className="space-y-2">
                  {groupedHabits.afternoon.map(renderHabitCard)}
                </div>
              </div>
            )}

            {groupedHabits.evening.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-purple-600 uppercase tracking-wider px-1">
                  <Moon className="w-3.5 h-3.5" />
                  <span>Evening</span>
                </div>
                <div className="space-y-2">
                  {groupedHabits.evening.map(renderHabitCard)}
                </div>
              </div>
            )}

            {groupedHabits.anyTime.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Any Time</span>
                </div>
                <div className="space-y-2">
                  {groupedHabits.anyTime.map(renderHabitCard)}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Ungrouped Clean Vertical List */
          <div className="space-y-2">
            {habits.map(renderHabitCard)}
          </div>
        )}
      </section>

      {/* 5. PINNED WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-8"
        text="Notutorr IAS Academy · Aspirant Consistency & Daily Habit Engine"
      />

      {/* --- MODALS --- */}
      {/* 1. Add / Edit Habit Modal */}
      <AddEditHabitModal
        isOpen={isAddEditModalOpen}
        onClose={() => setIsAddEditModalOpen(false)}
        habitToEdit={habitToEdit}
        onSave={handleSaveHabit}
      />

      {/* 2. Habit Detail & History Modal */}
      <HabitDetailModal
        habit={detailHabit}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setDetailHabit(null);
        }}
        onEdit={(habit) => {
          setIsDetailModalOpen(false);
          setHabitToEdit(habit);
          setIsAddEditModalOpen(true);
        }}
        onTogglePause={handleTogglePauseHabit}
        onDeleteRequest={(habit) => {
          setIsDetailModalOpen(false);
          setHabitToDelete(habit);
          setIsDeleteModalOpen(true);
        }}
      />

      {/* 3. Delete Habit Confirmation Modal */}
      <DeleteHabitModal
        habit={habitToDelete}
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setHabitToDelete(null);
        }}
        onConfirm={handleConfirmDeleteHabit}
      />
    </div>
  );
};
