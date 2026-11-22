export type PerformanceRoute =
  | 'landing'
  | 'learning'
  | 'pyqs'
  | 'test-series'
  | 'timetable';

export type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'overall';

export interface SubjectLearningMetric {
  id: string;
  name: string;
  paperCode: string;
  completedTopics: number;
  totalTopics: number;
  percentage: number;
  hoursSpent: number;
  masteryLevel: 'Mastered' | 'Advanced' | 'Intermediate' | 'Developing';
  notesRead: number;
  mcqsAttempted: number;
  color: string;
}

export interface PYQPerformanceStats {
  totalPrelimsSolved: number;
  totalPrelimsAvailable: number;
  totalMainsAttempted: number;
  totalMainsAvailable: number;
  overallAccuracyPercentage: number;
  subjectBreakdown: {
    subject: string;
    paper: string;
    solvedCount: number;
    accuracyPercentage: number;
    color: string;
  }[];
  yearWiseAccuracy: {
    year: number;
    prelimsAccuracy: number;
    mainsEvaluated: number;
  }[];
}

export interface TestSeriesPerformanceStats {
  prelimsMocksCount: number;
  prelimsAverageScore: number;
  prelimsHighestScore: number;
  csatPassRatePercentage: number;
  mainsMocksCount: number;
  mainsAverageScore: number;
  mainsHighestScore: number;
  criteriaRatings: {
    criterion: string;
    scoreOutOf10: number;
    benchmarkDescription: string;
  }[];
  recentTests: {
    id: string;
    testName: string;
    date: string;
    category: 'Prelims' | 'Mains';
    score: number;
    maxScore: number;
    percentage: number;
    status: 'Cleared' | 'Needs Improvement';
  }[];
}

export interface TimeTableDayRecord {
  date: string;
  dayName: string;
  targetHours: number;
  completedHours: number;
  adherencePercentage: number;
  topicsCompletedCount: number;
  status: 'Completed' | 'Partial' | 'Rest Day';
}

export interface TimeTablePerformanceStats {
  dailyTargetHours: number;
  averageCompletedDailyHours: number;
  weeklyAdherencePercentage: number;
  monthlyAdherencePercentage: number;
  activeStudyStreakDays: number;
  longestStreakDays: number;
  totalLoggedHoursMonth: number;
  slotAdherence: {
    slotName: string;
    timing: string;
    assignedTask: string;
    adherencePercentage: number;
  }[];
  last7Days: TimeTableDayRecord[];
}
