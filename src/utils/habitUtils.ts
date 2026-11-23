import { HabitTrackerItem, DayCalendarItem, HabitCompletionStatus } from '../types/habitTracker';

export const formatDateKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getTodayKey = (): string => {
  return formatDateKey(new Date());
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Check if a habit is scheduled on a given day of week ("Mon", "Tue", etc.)
export const isHabitScheduledOnDay = (habit: HabitTrackerItem, date: Date): boolean => {
  if (habit.isPaused) return false;

  const dayOfWeek = DAY_NAMES[date.getDay()];

  if (habit.frequencyType === 'daily') {
    return true;
  }

  if (habit.frequencyType === 'weekdays') {
    if (habit.specificDays && habit.specificDays.length > 0) {
      return habit.specificDays.includes(dayOfWeek);
    }
    // Default weekdays: Mon to Fri
    return date.getDay() >= 1 && date.getDay() <= 5;
  }

  if (habit.frequencyType === 'custom-target') {
    return true; // Target applies across the week
  }

  return true;
};

// Calculate streak backward from today
export const computeStreaksAndCompletions = (habit: HabitTrackerItem) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 0;
  let totalCompletions = 0;

  // Count total completions
  Object.values(habit.history || {}).forEach((status) => {
    if (status === 'completed') {
      totalCompletions += 1;
    }
  });

  // Calculate current streak
  // Start from today; if not completed today, start from yesterday
  const todayKey = formatDateKey(today);
  const isTodayDone = habit.history[todayKey] === 'completed';

  let checkDate = new Date(today);
  if (!isTodayDone) {
    // If today is not scheduled or not done yet, start check from yesterday
    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Iterate backwards up to 365 days
  for (let i = 0; i < 365; i++) {
    const dKey = formatDateKey(checkDate);
    const isScheduled = isHabitScheduledOnDay(habit, checkDate);

    if (isScheduled) {
      const status = habit.history[dKey];
      if (status === 'completed') {
        currentStreak += 1;
      } else if (status === 'skipped') {
        // Skipped does not break streak
      } else {
        // Missed breaks streak
        break;
      }
    }

    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Calculate Longest Streak historically
  // Iterate from start date to today
  const startDate = habit.startDate ? new Date(habit.startDate) : new Date(today.getTime() - 90 * 86400000);
  startDate.setHours(0, 0, 0, 0);

  let iterDate = new Date(startDate);
  while (iterDate <= today) {
    const dKey = formatDateKey(iterDate);
    const isScheduled = isHabitScheduledOnDay(habit, iterDate);

    if (isScheduled) {
      const status = habit.history[dKey];
      if (status === 'completed') {
        tempStreak += 1;
        if (tempStreak > maxStreak) {
          maxStreak = tempStreak;
        }
      } else if (status === 'skipped') {
        // Skipped retains streak
      } else {
        tempStreak = 0;
      }
    }

    iterDate.setDate(iterDate.getDate() + 1);
  }

  if (currentStreak > maxStreak) {
    maxStreak = currentStreak;
  }

  return {
    currentStreak,
    longestStreak: Math.max(maxStreak, currentStreak),
    totalCompletions,
  };
};

// Generate 7 days for the weekly row centered on current week
export const getWeekDates = (
  selectedDate: Date,
  habits: HabitTrackerItem[]
): DayCalendarItem[] => {
  const todayKey = getTodayKey();
  const selectedKey = formatDateKey(selectedDate);

  // Compute Monday of the selected date's week
  const curr = new Date(selectedDate);
  const day = curr.getDay();
  // In JS: 0 is Sunday, 1 is Monday.
  const diff = curr.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(curr.setDate(diff));
  monday.setHours(0, 0, 0, 0);

  const days: DayCalendarItem[] = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dKey = formatDateKey(d);

    // Calculate completion rate for this day across active habits
    const scheduledHabits = habits.filter(
      (h) => !h.isPaused && isHabitScheduledOnDay(h, d)
    );
    const completedCount = scheduledHabits.filter(
      (h) => h.history[dKey] === 'completed'
    ).length;

    const rate =
      scheduledHabits.length > 0
        ? Math.round((completedCount / scheduledHabits.length) * 100)
        : 0;

    days.push({
      date: d,
      dateString: dKey,
      dayName: DAY_NAMES[d.getDay()],
      dayNumber: d.getDate(),
      isToday: dKey === todayKey,
      isSelected: dKey === selectedKey,
      completionRate: rate,
    });
  }

  return days;
};
