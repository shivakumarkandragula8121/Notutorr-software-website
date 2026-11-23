import { UserSettingsData } from '../types/settings';

export const DEFAULT_USER_SETTINGS: UserSettingsData = {
  appearance: 'light',
  language: 'English',
  fontSize: 'medium',
  readingComfort: false,

  studySchedule: {
    startTime: '06:00',
    endTime: '22:30',
    studyDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },

  dailyGoals: {
    dailyStudyHours: 8.0,
    dailyStudySessions: 4,
    dailyTaskTarget: 80,
  },

  learningPreferences: {
    targetYear: '2027',
    optionalSubject: 'Geography Optional',
    preparationMode: 'Full-Time Aspirant',
    prelimsPrep: true,
    mainsPrep: true,
  },

  notifications: {
    pushNotifications: true,
    emailNotifications: true,
    dailyStudyReminders: true,
    currentAffairsAlerts: true,
    dailyMcqReminders: true,
    mainsAnswerWritingReminders: true,
    testSeriesNotifications: true,
    mentorshipUpdates: true,
    platformAnnouncements: false,
  },

  privacy: {
    profileVisibility: 'aspirants-only',
    learningActivityVisibility: true,
  },

  security: {
    twoFactorAuth: false,
    activeSessions: [
      {
        id: 'sess-1',
        device: 'Windows 11 PC (Current Workstation)',
        deviceType: 'desktop',
        browser: 'Google Chrome 134.0',
        ip: '192.168.1.42',
        location: 'Hyderabad, Telangana, India',
        lastActive: 'Active Now',
        isCurrent: true,
      },
      {
        id: 'sess-2',
        device: 'Apple iPhone 15 Pro (Aspirant Companion)',
        deviceType: 'mobile',
        browser: 'Mobile Safari iOS 18.2',
        ip: '103.212.14.88',
        location: 'Hyderabad, Telangana, India',
        lastActive: '2 hours ago',
        isCurrent: false,
      },
      {
        id: 'sess-3',
        device: 'Apple iPad Air (Reading Tablet)',
        deviceType: 'tablet',
        browser: 'Notutorr Desktop Sync v2.4',
        ip: '103.212.14.90',
        location: 'Hyderabad, Telangana, India',
        lastActive: 'Yesterday at 9:15 PM',
        isCurrent: false,
      },
    ],
  },
};

export const ALL_STUDY_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const POPULAR_OPTIONALS = [
  'Geography Optional',
  'PSIR (Political Science & IR)',
  'Sociology Optional',
  'Public Administration',
  'Anthropology Optional',
  'History Optional',
  'Philosophy Optional',
  'Economics Optional',
  'Law Optional',
  'Commerce & Accountancy',
  'Mathematics Optional',
  'Telugu Literature',
  'Hindi Literature',
];

export const TARGET_YEARS = ['2026', '2027', '2028', '2029'];
