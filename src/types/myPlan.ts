import type { ExamId, CombinedExamPair } from './examination';

export type ChapterPriority = 'High' | 'Medium' | 'Low';
export type ChapterDifficulty = 'Easy' | 'Medium' | 'Hard';
export type ExamComponentType = 'Prelims' | 'Mains' | 'Essay' | 'Optional Subject';
export type ScheduleCategory = 'Prelims' | 'Mains' | 'Revision' | 'Essay' | 'Mock Test' | 'Buffer';

export interface MyPlanChapter {
  id: string;
  title: string;
  priority: ChapterPriority;
  difficulty: ChapterDifficulty;
}

export interface MyPlanSubject {
  id: string;
  name: string;
  isCustom?: boolean;
  chapters: MyPlanChapter[];
}

export interface DailySubTask {
  id: string;
  label: string;
  type: 'chapter' | 'prelims_mcq' | 'mains_answer' | 'revision' | 'essay' | 'mock';
  timeSlot?: string;
  durationMinutes?: number;
  completed: boolean;
  examTag?: ExamId | 'SHARED';
}

export interface GeneratedScheduleDay {
  id: string;
  dayNumber: number;
  date: string; // YYYY-MM-DD
  weekNumber: number;
  monthNumber: number;
  subject: string;
  chapterName: string;
  category: ScheduleCategory;
  status: 'Pending' | 'Completed' | 'Missed';
  completed: boolean;
  imageUrl?: string;
  subTasks: DailySubTask[];
}

export interface PlanReminderSettings {
  enabled: boolean;
  time: string; // HH:mm
  desktopNotification: boolean;
  inAppBanner: boolean;
  soundAlert: boolean;
}

export interface SavedStudyPlan {
  id: string;
  examId?: ExamId;
  isCombinedPlan?: boolean;
  combinedPair?: CombinedExamPair;
  type: 'custom' | 'notutorr-10-month';
  name: string;
  status: 'active' | 'paused' | 'archived';
  totalDays: number;
  totalWeeks: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  subjects: MyPlanSubject[];
  examComponents: ExamComponentType[];
  schedule: GeneratedScheduleDay[];
  reminders: PlanReminderSettings;
  personalNotes?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface CustomPlanDraft {
  examId?: ExamId;
  isCombinedPlan?: boolean;
  combinedPair?: CombinedExamPair;
  name: string;
  totalDays: number;
  startDate: string;
  subjects: MyPlanSubject[];
  examComponents: ExamComponentType[];
}
