import {
  JournalMood,
  JournalEntryFull,
  JournalEvent,
  EventCategory,
} from '../types/journal';

export const JOURNAL_STORAGE_KEYS = {
  ENTRIES: 'notutorr_journal_entries_v2',
  EVENTS: 'notutorr_journal_events_v2',
  MEMORIES: 'notutorr_journal_memories_v2',
  COLLECTIONS: 'notutorr_journal_collections_v2',
  PREFERENCES: 'notutorr_journal_prefs_v2',
};

export const MOOD_META: Record<JournalMood, { emoji: string; label: string; color: string }> = {
  peaceful: { emoji: '☕', label: 'Peaceful', color: '#80563E' },
  grateful: { emoji: '🤎', label: 'Grateful', color: '#B08968' },
  inspired: { emoji: '💡', label: 'Inspired', color: '#D4A373' },
  focused: { emoji: '🌱', label: 'Focused', color: '#5B8266' },
  reflective: { emoji: '🌧️', label: 'Reflective', color: '#3E6B89' },
  joyful: { emoji: '✨', label: 'Joyful', color: '#E09F3E' },
  tired: { emoji: '🌙', label: 'Tired', color: '#6C757D' },
  melancholy: { emoji: '🍂', label: 'Melancholy', color: '#895B72' },
};

export const EVENT_CATEGORIES: EventCategory[] = [
  'Birthday',
  'Family',
  'Friends',
  'Relationships',
  'Career',
  'Education',
  'Achievements',
  'Travel',
  'Celebrations',
  'Personal milestones',
  'Other',
];

export const formatDateHeading = (dateStr: string): string => {
  try {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

export const formatDateShort = (dateStr: string): string => {
  try {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

export const getDaysRemaining = (targetDateStr: string): string => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(targetDateStr + 'T00:00:00');
    target.setHours(0, 0, 0, 0);

    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays === -1) return 'Yesterday';
    if (diffDays > 1) return `In ${diffDays} days`;
    return `${Math.abs(diffDays)} days ago`;
  } catch {
    return targetDateStr;
  }
};

export const getCategoryIcon = (category: EventCategory): string => {
  switch (category) {
    case 'Birthday':
      return '🎂';
    case 'Family':
      return '🏡';
    case 'Friends':
      return '🫂';
    case 'Relationships':
      return '❤️';
    case 'Career':
      return '💼';
    case 'Education':
      return '🎓';
    case 'Achievements':
      return '🏆';
    case 'Travel':
      return '✈️';
    case 'Celebrations':
      return '🎉';
    case 'Personal milestones':
      return '⭐';
    default:
      return '📌';
  }
};
