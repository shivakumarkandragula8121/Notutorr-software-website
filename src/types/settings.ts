export interface ActiveSessionItem {
  id: string;
  device: string;
  deviceType: 'desktop' | 'mobile' | 'tablet';
  browser: string;
  ip: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface UserSettingsData {
  // Section One – Preferences
  appearance: 'light' | 'dark' | 'system';
  language: 'English' | 'Telugu' | 'Hindi';
  fontSize: 'small' | 'medium' | 'large';
  readingComfort: boolean;

  // Section Two – Study Settings
  studySchedule: {
    startTime: string;
    endTime: string;
    studyDays: string[];
  };
  dailyGoals: {
    dailyStudyHours: number;
    dailyStudySessions: number;
    dailyTaskTarget: number;
  };
  learningPreferences: {
    targetYear: string;
    optionalSubject: string;
    preparationMode: 'Full-Time Aspirant' | 'Working Professional' | 'College Student';
    prelimsPrep: boolean;
    mainsPrep: boolean;
  };

  // Section Three – Notifications
  notifications: {
    pushNotifications: boolean;
    emailNotifications: boolean;
    dailyStudyReminders: boolean;
    currentAffairsAlerts: boolean;
    dailyMcqReminders: boolean;
    mainsAnswerWritingReminders: boolean;
    testSeriesNotifications: boolean;
    mentorshipUpdates: boolean;
    platformAnnouncements: boolean;
  };

  // Section Four – Privacy & Security
  privacy: {
    profileVisibility: 'public' | 'aspirants-only' | 'private';
    learningActivityVisibility: boolean;
  };
  security: {
    twoFactorAuth: boolean;
    activeSessions: ActiveSessionItem[];
  };
}

export type SettingsSectionId = 'preferences' | 'study' | 'notifications' | 'security';
