export type HabitCompletionStatus = 'completed' | 'skipped' | 'none';

export type HabitTimeOfDay = 'Morning' | 'Afternoon' | 'Evening' | 'Any time';

export type HabitFrequencyType = 'daily' | 'weekdays' | 'custom-target';

export interface HabitTrackerItem {
  id: string;
  name: string;
  icon: string; // Emoji or character
  description?: string;
  category?: string;
  frequencyType: HabitFrequencyType;
  specificDays?: string[]; // e.g. ["Mon", "Tue", "Wed", "Thu", "Fri"]
  weeklyTargetCount?: number; // e.g. 5
  preferredTime: HabitTimeOfDay;
  reminderTime?: string; // e.g. "07:30"
  startDate: string; // "YYYY-MM-DD"
  isPaused: boolean;
  history: Record<string, HabitCompletionStatus>; // date string "YYYY-MM-DD" -> status
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  createdAt: string;
}

export interface DayCalendarItem {
  date: Date;
  dateString: string; // "YYYY-MM-DD"
  dayName: string; // "Mon", "Tue"...
  dayNumber: number; // 1 to 31
  isToday: boolean;
  isSelected: boolean;
  completionRate: number; // 0 to 100
}
