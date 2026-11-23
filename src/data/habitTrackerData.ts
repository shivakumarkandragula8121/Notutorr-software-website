import { HabitTrackerItem } from '../types/habitTracker';
import { formatDateKey } from '../utils/habitUtils';

// Helper to generate seed history for the last 30 days
const generateSeedHistory = (completionProbability: number): Record<string, 'completed' | 'skipped' | 'none'> => {
  const history: Record<string, 'completed' | 'skipped' | 'none'> = {};
  const today = new Date();

  for (let i = 0; i < 35; i++) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const key = formatDateKey(d);

    // If i === 0 (today), let some be done and some not yet done
    if (i === 0) {
      history[key] = Math.random() < 0.5 ? 'completed' : 'none';
    } else {
      const rand = Math.random();
      if (rand < completionProbability) {
        history[key] = 'completed';
      } else if (rand < completionProbability + 0.05) {
        history[key] = 'skipped';
      } else {
        history[key] = 'none';
      }
    }
  }

  return history;
};

export const INITIAL_HABIT_TRACKER_ITEMS: HabitTrackerItem[] = [
  {
    id: 'habit-1',
    name: 'Read The Hindu / Indian Express Editorial & Notes',
    icon: '📰',
    description: 'Read 2 lead editorials daily and note down GS 2/3 linkages',
    category: 'Current Affairs',
    frequencyType: 'daily',
    preferredTime: 'Morning',
    reminderTime: '07:30',
    startDate: '2026-10-01',
    isPaused: false,
    history: generateSeedHistory(0.92),
    currentStreak: 18,
    longestStreak: 28,
    totalCompletions: 32,
    createdAt: '2026-10-01',
  },
  {
    id: 'habit-2',
    name: 'Answer Writing: 2 Mains GS Questions with Timer',
    icon: '✍️',
    description: '15-min per question format, focus on structure & diagrams',
    category: 'Mains Practice',
    frequencyType: 'daily',
    preferredTime: 'Afternoon',
    reminderTime: '14:00',
    startDate: '2026-10-10',
    isPaused: false,
    history: generateSeedHistory(0.85),
    currentStreak: 14,
    longestStreak: 21,
    totalCompletions: 26,
    createdAt: '2026-10-10',
  },
  {
    id: 'habit-3',
    name: 'CSAT 30-min Quantitative Aptitude & Comprehension',
    icon: '🧮',
    description: '10 quant questions & 2 passages to maintain qualifying speed',
    category: 'CSAT',
    frequencyType: 'weekdays',
    specificDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    preferredTime: 'Evening',
    reminderTime: '17:30',
    startDate: '2026-10-15',
    isPaused: false,
    history: generateSeedHistory(0.88),
    currentStreak: 11,
    longestStreak: 19,
    totalCompletions: 22,
    createdAt: '2026-10-15',
  },
  {
    id: 'habit-4',
    name: 'Daily 10-Question Prelims Current Affairs MCQ Drill',
    icon: '🎯',
    description: 'Test recall on yesterday’s PIB, Hindu, and Sansad TV updates',
    category: 'Prelims Revision',
    frequencyType: 'daily',
    preferredTime: 'Morning',
    reminderTime: '09:00',
    startDate: '2026-10-20',
    isPaused: false,
    history: generateSeedHistory(0.8),
    currentStreak: 8,
    longestStreak: 16,
    totalCompletions: 20,
    createdAt: '2026-10-20',
  },
  {
    id: 'habit-5',
    name: 'Physical Fitness & Mindfulness',
    icon: '🧘',
    description: '30 mins brisk walk or yoga to keep mental endurance high',
    category: 'Health & Wellness',
    frequencyType: 'daily',
    preferredTime: 'Morning',
    reminderTime: '06:30',
    startDate: '2026-10-05',
    isPaused: false,
    history: generateSeedHistory(0.88),
    currentStreak: 22,
    longestStreak: 25,
    totalCompletions: 28,
    createdAt: '2026-10-05',
  },
  {
    id: 'habit-6',
    name: 'Night Spaced Repetition Flashcards & Syllabus Recall',
    icon: '🌙',
    description: 'Active recall of Article numbers, cases, and committee names',
    category: 'Revision',
    frequencyType: 'daily',
    preferredTime: 'Evening',
    reminderTime: '22:00',
    startDate: '2026-10-12',
    isPaused: false,
    history: generateSeedHistory(0.75),
    currentStreak: 6,
    longestStreak: 15,
    totalCompletions: 18,
    createdAt: '2026-10-12',
  },
];

export const POPULAR_HABIT_EMOJIS = [
  '📰', '✍️', '🧮', '🎯', '🧘', '🌙', '📚', '🏃‍♂️', '💧', '⏰',
  '💡', '🧠', '🎧', '☕', '📝', '📖', '🥗', '⚡', '🏆', '🔥'
];
