export type SkillCategory =
  | 'Communication Skills'
  | 'Critical Thinking'
  | 'Analytical Skills'
  | 'Digital & Technical Skills'
  | 'Leadership & Management'
  | 'Creative Skills'
  | 'Personal Effectiveness'
  | 'Research Skills'
  | 'Language Skills'
  | 'Other';

export type ProficiencyLevel =
  | 'Beginner'
  | 'Elementary'
  | 'Intermediate'
  | 'Advanced'
  | 'Mastery';

export type SkillStatus = 'not_started' | 'in_progress' | 'completed';

export interface SkillTask {
  id: string;
  milestoneId: string;
  skillId: string;
  title: string;
  isCompleted: boolean;
  sortOrder: number;
}

export interface SkillMilestone {
  id: string;
  skillId: string;
  stageTitle: string;
  description: string;
  targetDate?: string;
  sortOrder: number;
  isCompleted: boolean;
  completedAt?: string;
  tasks: SkillTask[];
}

export interface SkillItem {
  id: string;
  userId: string;
  name: string;
  description: string;
  category: SkillCategory;
  icon: string;
  whyLearn: string;
  currentLevel: ProficiencyLevel;
  targetLevel: ProficiencyLevel;
  targetDate?: string;
  weeklyHours: number;
  dailyMinutes: number;
  learningObjective: string;
  status: SkillStatus;
  progressPercent: number;
  totalPracticeMinutes: number;
  lastPracticedAt?: string;
  isArchived: boolean;
  isDraft: boolean;
  milestones: SkillMilestone[];
  createdAt: string;
  updatedAt: string;
}

export interface PracticeEvidence {
  id: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
}

export interface PracticeSession {
  id: string;
  skillId: string;
  userId: string;
  practiceDate: string; // YYYY-MM-DD
  durationMinutes: number;
  activity: string;
  learned: string;
  difficulties: string;
  selfRating: number; // 1-5
  notes: string;
  evidence: PracticeEvidence[];
  createdAt: string;
}

export type SkillResourceType =
  | 'youtube'
  | 'link'
  | 'pdf'
  | 'document'
  | 'video'
  | 'book'
  | 'note';

export interface SkillResource {
  id: string;
  skillId: string | null;
  userId: string;
  title: string;
  resourceType: SkillResourceType;
  url: string;
  folderName: string;
  tags: string[];
  notes: string;
  fileSize?: number;
  mimeType?: string;
  createdAt: string;
}

export interface LearningPathSkillItem {
  id: string;
  pathId: string;
  skillId: string;
  phaseLabel: string;
  sortOrder: number;
  milestoneNote: string;
  isCompleted: boolean;
}

export interface LearningPath {
  id: string;
  userId: string;
  title: string;
  description: string;
  items: LearningPathSkillItem[];
  createdAt: string;
  updatedAt: string;
}

export interface SkillReminder {
  id: string;
  userId: string;
  skillId: string | null;
  title: string;
  reminderType: 'practice' | 'milestone' | 'target_date' | 'task';
  dueDate?: string;
  isEnabled: boolean;
  isDismissed: boolean;
  createdAt: string;
}

export interface SkillsBootstrapPayload {
  userId: string;
  skills: SkillItem[];
  practiceSessions: PracticeSession[];
  resources: SkillResource[];
  learningPaths: LearningPath[];
  reminders: SkillReminder[];
}
