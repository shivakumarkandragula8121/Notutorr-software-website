export type HabitTargetType = 'completion' | 'duration' | 'quantity';
export type HabitFrequency = 'daily' | 'weekdays' | 'weekends' | 'specific_days' | 'custom';
export type HabitPreferredTime = 'morning' | 'afternoon' | 'evening';
export type HabitStatus = 'active' | 'paused' | 'completed' | 'archived';
export type HabitLogStatus = 'completed' | 'partial' | 'skipped' | 'missed';

export interface HabitRecord {
  id: string;
  userId: string;
  name: string;
  description: string;
  whyBuild: string;
  category: string;
  icon: string;
  targetType: HabitTargetType;
  targetValue: number;
  targetUnit: string;
  minimumTarget?: number;
  frequency: HabitFrequency;
  scheduledDays: number[]; // 0 = Sun ... 6 = Sat
  preferredTime: HabitPreferredTime;
  scheduledTimeLabel: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string;
  reminderEnabled: boolean;
  reminderTime: string;
  reminderFrequency: string;
  status: HabitStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  userId: string;
  logDate: string; // YYYY-MM-DD
  status: HabitLogStatus;
  targetValueSnapshot: number;
  actualValue: number;
  completionPercentage: number;
  notes: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HabitCategoryItem {
  id: string;
  userId: string;
  name: string;
  icon: string;
}

export interface HabitSettings {
  userId: string;
  dailyRemindersEnabled: boolean;
  notificationsEnabled: boolean;
  weekStart: 'monday' | 'sunday';
  defaultView: 'overview' | 'my-habits' | 'calendar';
  showRestDays: boolean;
}

export interface HabitsBootstrapPayload {
  userId: string;
  habits: HabitRecord[];
  logs: HabitLog[];
  categories: HabitCategoryItem[];
  settings: HabitSettings;
}
