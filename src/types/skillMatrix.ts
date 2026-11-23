export type ProficiencyLevel =
  | 'Beginner'
  | 'Developing'
  | 'Intermediate'
  | 'Advanced'
  | 'Mastery';

export type SkillStatus = 'Not Started' | 'Active' | 'Paused' | 'Mastered';

export type ResourceType =
  | 'Books'
  | 'Websites'
  | 'YouTube videos'
  | 'Online courses'
  | 'Documents'
  | 'Other links';

export interface Milestone {
  id: string;
  title: string;
  description?: string;
  targetDate?: string;
  completed: boolean;
  completedDate?: string;
  notes?: string;
}

export interface RoadmapPhase {
  id: string;
  title: string;
  order: number;
  milestones: Milestone[];
}

export interface PracticeSession {
  id: string;
  date: string; // 'YYYY-MM-DD'
  durationMinutes: number;
  activity: string;
  whatILearned?: string;
  personalObservations?: string;
  notes?: string;
  createdAt: string;
}

export interface SkillResource {
  id: string;
  title: string;
  type: ResourceType;
  url?: string;
  description?: string;
  notes?: string;
  createdAt: string;
}

export interface SkillJournalEntry {
  id: string;
  title: string;
  date: string; // 'YYYY-MM-DD'
  learned?: string;
  difficulties?: string;
  improvements?: string;
  achievements?: string;
  nextSteps?: string;
  content: string;
  createdAt: string;
}

export interface ProficiencyLog {
  id: string;
  date: string; // 'YYYY-MM-DD'
  fromLevel?: ProficiencyLevel;
  toLevel: ProficiencyLevel;
  notes?: string;
}

export interface Skill {
  id: string;
  name: string;
  description?: string;
  category: string;
  iconEmoji?: string;
  currentProficiency: ProficiencyLevel;
  targetProficiency: ProficiencyLevel;
  learningGoal?: string;
  startDate?: string;
  targetCompletionDate?: string;
  weeklyPracticeHours?: number;
  notes?: string;
  status: SkillStatus;
  createdAt: string;
  updatedAt: string;
  phases: RoadmapPhase[];
  practiceSessions: PracticeSession[];
  resources: SkillResource[];
  journalEntries: SkillJournalEntry[];
  proficiencyHistory: ProficiencyLog[];
}

export type SkillSortOption =
  | 'recent'
  | 'alpha'
  | 'most_practiced'
  | 'highest_progress'
  | 'lowest_progress'
  | 'target_date';

export type SkillFilterStatus = 'all' | SkillStatus;
