import { apiClient } from './apiClient';
import type {
  HabitCategoryItem,
  HabitFrequency,
  HabitLog,
  HabitPreferredTime,
  HabitRecord,
  HabitSettings,
  HabitTargetType,
  HabitsBootstrapPayload,
} from '../types/habitsWorkspace';

const CACHE_KEY = 'notutorr_habits_workspace_v2';

export const DEFAULT_HABIT_CATEGORIES = [
  'Study & Learning',
  'Health & Fitness',
  'Mindfulness',
  'Productivity',
  'Personal Growth',
  'Lifestyle',
  'Other',
];

export const HABIT_ICON_PRESETS = [
  '🎯', '📖', '🧘', '🏃', '✍️', '📰', '💧', '⏱️', '☀️', '🌙', '🧠', '📝', '💪', '🌿', '📚', '✅',
];

export interface HabitLibraryTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  frequency: HabitFrequency;
  scheduledDays: number[];
  preferredTime: HabitPreferredTime;
  targetType: HabitTargetType;
  targetValue: number;
  targetUnit: string;
}

export const HABIT_LIBRARY_TEMPLATES: HabitLibraryTemplate[] = [
  // STUDY & LEARNING
  {
    id: 'hl-newspaper',
    name: 'Daily Newspaper Reading',
    description: 'Read The Hindu / Indian Express editorials and note key policy insights.',
    category: 'Study & Learning',
    icon: '📰',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'morning',
    targetType: 'duration',
    targetValue: 45,
    targetUnit: 'mins',
  },
  {
    id: 'hl-revision',
    name: 'Daily Revision',
    description: 'Revise previously studied static & current affairs notes before new topics.',
    category: 'Study & Learning',
    icon: '📖',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'afternoon',
    targetType: 'duration',
    targetValue: 60,
    targetUnit: 'mins',
  },
  {
    id: 'hl-answer-writing',
    name: 'Answer Writing Practice',
    description: 'Write structured Mains answers under timed conditions.',
    category: 'Study & Learning',
    icon: '✍️',
    frequency: 'weekdays',
    scheduledDays: [1, 2, 3, 4, 5],
    preferredTime: 'afternoon',
    targetType: 'quantity',
    targetValue: 2,
    targetUnit: 'answers',
  },
  {
    id: 'hl-mcq',
    name: 'MCQ Practice',
    description: 'Solve Prelims-level MCQs and review explanations carefully.',
    category: 'Study & Learning',
    icon: '✅',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'afternoon',
    targetType: 'quantity',
    targetValue: 30,
    targetUnit: 'MCQs',
  },
  {
    id: 'hl-books',
    name: 'Reading Books',
    description: 'Read standard reference books or non-fiction for deeper perspective.',
    category: 'Study & Learning',
    icon: '📚',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'evening',
    targetType: 'quantity',
    targetValue: 20,
    targetUnit: 'pages',
  },
  {
    id: 'hl-ca-revision',
    name: 'Current Affairs Revision',
    description: 'Consolidate monthly current affairs and link with GS syllabus.',
    category: 'Study & Learning',
    icon: '🗂️',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'evening',
    targetType: 'duration',
    targetValue: 30,
    targetUnit: 'mins',
  },
  // HEALTH
  {
    id: 'hl-walking',
    name: 'Morning Walking',
    description: 'Brisk outdoor walk to refresh energy and mental clarity.',
    category: 'Health & Fitness',
    icon: '🚶',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'morning',
    targetType: 'duration',
    targetValue: 30,
    targetUnit: 'mins',
  },
  {
    id: 'hl-exercise',
    name: 'Exercise',
    description: 'Strength, mobility, or cardio workout for sustained stamina.',
    category: 'Health & Fitness',
    icon: '💪',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'morning',
    targetType: 'duration',
    targetValue: 30,
    targetUnit: 'mins',
  },
  {
    id: 'hl-stretching',
    name: 'Stretching',
    description: 'Desk-posture recovery stretches between long study blocks.',
    category: 'Health & Fitness',
    icon: '🤸',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'afternoon',
    targetType: 'duration',
    targetValue: 10,
    targetUnit: 'mins',
  },
  {
    id: 'hl-sleep',
    name: 'Proper Sleep Routine',
    description: 'Wind down screens 30 minutes before bed for 7–8 hours of rest.',
    category: 'Health & Fitness',
    icon: '🌙',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'evening',
    targetType: 'completion',
    targetValue: 1,
    targetUnit: 'session',
  },
  {
    id: 'hl-water',
    name: 'Drinking Water',
    description: 'Stay hydrated across study sessions throughout the day.',
    category: 'Health & Fitness',
    icon: '💧',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'morning',
    targetType: 'quantity',
    targetValue: 3,
    targetUnit: 'litres',
  },
  // MINDFULNESS
  {
    id: 'hl-meditation',
    name: 'Meditation',
    description: 'Quiet mindfulness practice to build emotional steadiness and focus.',
    category: 'Mindfulness',
    icon: '🧘',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'morning',
    targetType: 'duration',
    targetValue: 15,
    targetUnit: 'mins',
  },
  {
    id: 'hl-breathing',
    name: 'Breathing Exercises',
    description: 'Pranayama or box breathing to calm pre-study restlessness.',
    category: 'Mindfulness',
    icon: '🌿',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'morning',
    targetType: 'duration',
    targetValue: 10,
    targetUnit: 'mins',
  },
  {
    id: 'hl-gratitude',
    name: 'Gratitude Journaling',
    description: 'Write three grounded reflections before ending the day.',
    category: 'Mindfulness',
    icon: '🙏',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'evening',
    targetType: 'completion',
    targetValue: 1,
    targetUnit: 'entry',
  },
  // PRODUCTIVITY
  {
    id: 'hl-planning',
    name: 'Daily Planning',
    description: 'Define top 3 study priorities for tomorrow before sleeping.',
    category: 'Productivity',
    icon: '📝',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'evening',
    targetType: 'completion',
    targetValue: 1,
    targetUnit: 'plan',
  },
  {
    id: 'hl-timeblock',
    name: 'Distraction-Free Study',
    description: 'Complete deep-work study blocks with phone in another room.',
    category: 'Productivity',
    icon: '⏱️',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'afternoon',
    targetType: 'duration',
    targetValue: 120,
    targetUnit: 'mins',
  },
  {
    id: 'hl-weekly-review',
    name: 'Weekly Review',
    description: 'Review mock accuracy, backlog, and adjust next week’s schedule.',
    category: 'Productivity',
    icon: '🧭',
    frequency: 'weekends',
    scheduledDays: [0],
    preferredTime: 'evening',
    targetType: 'completion',
    targetValue: 1,
    targetUnit: 'review',
  },
  // PERSONAL GROWTH
  {
    id: 'hl-vocab',
    name: 'Learning New Vocabulary',
    description: 'Learn and use 5 precise words or policy terms in writing.',
    category: 'Personal Growth',
    icon: '🧠',
    frequency: 'daily',
    scheduledDays: [0, 1, 2, 3, 4, 5, 6],
    preferredTime: 'evening',
    targetType: 'quantity',
    targetValue: 5,
    targetUnit: 'words',
  },
];

export function getLocalDateStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isHabitScheduledOnDate(habit: HabitRecord, dateStr: string): boolean {
  if (habit.status === 'archived') return false;
  if (dateStr < habit.startDate) return false;
  if (habit.endDate && dateStr > habit.endDate) return false;

  const [y, m, d] = dateStr.split('-').map(Number);
  const dow = new Date(y, m - 1, d).getDay();

  if (habit.frequency === 'daily') return true;
  if (habit.frequency === 'weekdays') return dow >= 1 && dow <= 5;
  if (habit.frequency === 'weekends') return dow === 0 || dow === 6;
  return Array.isArray(habit.scheduledDays) ? habit.scheduledDays.includes(dow) : true;
}

export function computeHabitStreaks(
  habit: HabitRecord,
  logs: HabitLog[]
): { currentStreak: number; longestStreak: number; completionRate: number } {
  const habitLogs = logs.filter((l) => l.habitId === habit.id);
  const byDate = new Map<string, HabitLog>();
  for (const l of habitLogs) byDate.set(l.logDate, l);

  let currentStreak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateStr(d);
    if (key < habit.startDate) break;
    if (!isHabitScheduledOnDate(habit, key)) continue; // Rest day does not break streak

    const log = byDate.get(key);
    if (log?.status === 'skipped') continue; // Skipped does not break streak
    if (log && (log.status === 'completed' || log.completionPercentage >= 100)) {
      currentStreak += 1;
    } else if (i === 0) {
      // Today not yet completed doesn't zero out yesterday's streak
      continue;
    } else {
      break;
    }
  }

  let longestStreak = currentStreak;
  let running = 0;
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateStr(d);
    if (key < habit.startDate || !isHabitScheduledOnDate(habit, key)) continue;
    const log = byDate.get(key);
    if (log?.status === 'skipped') continue;
    if (log && (log.status === 'completed' || log.completionPercentage >= 100)) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  // Last 30 days scheduled completion rate
  let scheduledCount = 0;
  let pctSum = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateStr(d);
    if (key < habit.startDate || !isHabitScheduledOnDate(habit, key)) continue;
    const log = byDate.get(key);
    if (log?.status === 'skipped') continue;
    scheduledCount += 1;
    pctSum += log ? Math.min(100, log.completionPercentage) : 0;
  }
  const completionRate = scheduledCount > 0 ? Math.round(pctSum / scheduledCount) : 0;

  return { currentStreak, longestStreak, completionRate };
}

function loadCache(): HabitsBootstrapPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveCache(payload: HabitsBootstrapPayload): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {}
}

export const habitsService = {
  saveLocalCache(payload: HabitsBootstrapPayload): void {
    saveCache(payload);
  },

  async bootstrap(): Promise<HabitsBootstrapPayload> {
    try {
      const res = await apiClient.get<{
        success: boolean;
        data: HabitsBootstrapPayload | null;
      }>('/habits/bootstrap');
      if (res.success && res.data) {
        saveCache(res.data);
        return res.data;
      }
    } catch {
      // Fallback to local cache
    }
    const cached = loadCache();
    if (cached) return cached;
    return {
      userId: 'aspirant-current',
      habits: [],
      logs: [],
      categories: [],
      settings: {
        userId: 'aspirant-current',
        dailyRemindersEnabled: true,
        notificationsEnabled: true,
        weekStart: 'monday',
        defaultView: 'overview',
        showRestDays: true,
      },
    };
  },

  async saveHabit(habit: HabitRecord): Promise<boolean> {
    try {
      await apiClient.put(`/habits/habits/${habit.id}`, habit);
      return true;
    } catch {
      return false;
    }
  },

  async deleteHabit(habitId: string): Promise<boolean> {
    try {
      await apiClient.delete(`/habits/habits/${habitId}`);
      return true;
    } catch {
      return false;
    }
  },

  async upsertLog(log: HabitLog): Promise<boolean> {
    try {
      await apiClient.put('/habits/logs', log);
      return true;
    } catch {
      return false;
    }
  },

  async removeLog(habitId: string, logDate: string): Promise<boolean> {
    try {
      await apiClient.delete(`/habits/logs/${habitId}/${logDate}`);
      return true;
    } catch {
      return false;
    }
  },

  async createCategory(cat: HabitCategoryItem): Promise<boolean> {
    try {
      await apiClient.post('/habits/categories', cat);
      return true;
    } catch {
      return false;
    }
  },

  async saveSettings(settings: HabitSettings): Promise<boolean> {
    try {
      await apiClient.put('/habits/settings', settings);
      return true;
    } catch {
      return false;
    }
  },
};
