import {
  DailyCurrentAffairsCollection,
  DailyCurrentAffairsTopic,
} from '../types/currentAffairs';

/**
 * Default / sample current affairs have been cleared.
 * Student Current Affairs are served strictly from published backend / admin records
 * starting from 2026-10-21 onward.
 */

export const MIN_CURRENT_AFFAIRS_DATE = '2026-10-21';

export const CURATED_DAILY_TOPICS_2026_11_22: DailyCurrentAffairsTopic[] = [];
export const CURATED_DAILY_TOPICS_2026_11_21: DailyCurrentAffairsTopic[] = [];

export function getDailyCurrentAffairsCollection(targetDate: string): DailyCurrentAffairsCollection {
  const safeDate = targetDate || MIN_CURRENT_AFFAIRS_DATE;
  const dateObj = new Date(`${safeDate}T00:00:00`);
  const valid = !Number.isNaN(dateObj.getTime()) ? dateObj : new Date(`${MIN_CURRENT_AFFAIRS_DATE}T00:00:00`);

  const dayName = valid.toLocaleDateString('en-IN', { weekday: 'long' });
  const formattedDate = valid.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return {
    date: safeDate,
    displayDate: `${dayName}, ${formattedDate}`,
    dayName,
    formattedDate,
    topics: [],
  };
}
