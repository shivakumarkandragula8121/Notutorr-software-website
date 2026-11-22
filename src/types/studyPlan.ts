// NOTUTORR IAS - Study Plan Module Type Definitions

export type StudyPlanTab = 
  | 'about' 
  | 'ten-months' 
  | 'personalized' 
  | 'pyq-analysis' 
  | 'timetable';

export interface UPSCServiceInfo {
  category: 'All India Services' | 'Group A Central Services' | 'Group B Services';
  services: { code: string; name: string; cadre: string }[];
}

export interface EligibilityCategory {
  category: string;
  minAge: number;
  maxAge: number;
  maxAttempts: string;
  relaxations: string;
}

export interface SyllabusItem {
  id: string;
  paper: 'Prelims GS-1' | 'Prelims CSAT' | 'Mains GS-1' | 'Mains GS-2' | 'Mains GS-3' | 'Mains GS-4' | 'Essay' | 'Optional';
  title: string;
  subtopics: string[];
  recommendedBooks: string[];
  pyqFrequency: 'High' | 'Medium' | 'Low';
}

export interface RoadmapTopic {
  id: string;
  dayIndex: number;
  title: string;
  subject: string;
  paper: string;
  durationMinutes: number;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  resources?: string;
}

export interface RoadmapWeek {
  weekNumber: number;
  title: string;
  focus: string;
  milestone: string;
  topics: RoadmapTopic[];
}

export interface RoadmapMonth {
  monthNumber: number;
  phaseNumber: number;
  phaseName: string;
  monthTitle: string;
  theme: string;
  description: string;
  estimatedHours: number;
  weeks: RoadmapWeek[];
}

export interface PersonalizedProfile {
  targetYear: '2025' | '2026' | '2027';
  aspirantType: 'full-time' | 'working-professional' | 'college-student';
  dailyHours: number;
  optionalSubject: string;
  stage: 'beginner' | 'intermediate' | 'advanced';
  weakAreas: string[];
  startDate: string;
}

export interface BacklogItem {
  id: string;
  title: string;
  subject: string;
  paper: string;
  estimatedMinutes: number;
  originalDate: string;
  rescheduledTo?: string;
  resolved: boolean;
}

export interface CustomTarget {
  id: string;
  title: string;
  paper: string;
  dueDate: string;
  durationMinutes: number;
  completed: boolean;
}

export interface PyqQuestion {
  id: string;
  year: number;
  stage: 'Prelims' | 'Mains';
  paper: 'GS-1' | 'GS-2' | 'GS-3' | 'GS-4' | 'CSAT' | 'Essay' | 'Optional';
  subject: string;
  topic: string;
  marks?: number;
  questionText: string;
  options?: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  officialAnswer?: string; // For Prelims
  modelAnswerFramework?: string; // For Mains
  directiveWord?: string; // Discuss, Critically Analyze, etc.
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  syllabusRef: string;
  solved: boolean;
  bookmarked: boolean;
}

export interface DirectiveWordGuide {
  word: string;
  meaning: string;
  approach: string;
  recommendedStructure: string;
  exampleQuestion: string;
}

export interface TimetableSession {
  id: string;
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  timeSlot: string; // e.g. "06:30 - 08:30"
  subject: string;
  paper: string;
  topic: string;
  durationMinutes: number;
  completed: boolean;
  blockType: 'Core GS' | 'Optional' | 'Current Affairs' | 'CSAT' | 'Revision' | 'Answer Writing' | 'Break';
}

export interface StudyPlanMetrics {
  overallCompletionPercent: number;
  prelimsProgressPercent: number;
  mainsProgressPercent: number;
  optionalProgressPercent: number;
  dailyPlannedHours: number;
  dailyCompletedHours: number;
  weeklyTargetCount: number;
  weeklyCompletedCount: number;
  pendingBacklogsCount: number;
}

export interface UPSCNotification {
  id: string;
  serialNumber: number;
  name: string;
  date: string;
  pdfFileName: string;
  pdfFileSize?: number;
  pdfDataUrl: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}
