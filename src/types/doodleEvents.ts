export type DoodleOccasionType =
  | 'new_year'
  | 'sankranti'
  | 'republic_day'
  | 'valentines_day'
  | 'holi'
  | 'ugadi'
  | 'independence_day'
  | 'teachers_day'
  | 'diwali'
  | 'christmas'
  | 'upsc_results'
  | 'notutorr_anniversary'
  | 'exam_motivation'
  | 'batch_welcome'
  | 'custom';

export type DoodleAssetMode = 'mascots_3d' | 'rive' | 'webm' | 'static';

export type DoodleAnimationState = 'idle' | 'greeting' | 'celebration' | 'interactive' | 'static';

export type DoodleActionPreset =
  | 'new_year_party'
  | 'festival_lights'
  | 'tricolor_salute'
  | 'holi_colors'
  | 'graduation_cheer'
  | 'study_motivation'
  | 'custom';

export interface DoodleEffectsConfig {
  fireworks: boolean;
  confetti: boolean;
  sparkles: boolean;
  partyPopper: boolean;
  glowingArc: boolean;
}

export interface DoodleEvent {
  id: string;
  slug: string;
  eventName: string;
  occasionType: DoodleOccasionType;
  greetingText: string;
  subGreeting?: string;
  accentPrimary: string;
  accentSecondary: string;
  glowColor: string;
  startAt: string; // ISO string with +05:30 offset (Asia/Kolkata)
  endAt: string;   // ISO string with +05:30 offset (Asia/Kolkata)
  timezone: string; // Default 'Asia/Kolkata'
  isEnabled: boolean;
  priority: number; // Higher number wins when multiple events overlap
  celebrationIntervalSeconds: number; // Default 150 (2.5 min)
  actionPreset: DoodleActionPreset;
  assetMode: DoodleAssetMode;
  riveAssetUrl?: string;
  riveStateMachine?: string;
  webmAssetUrl?: string;
  staticFallbackUrl?: string;
  effects: DoodleEffectsConfig;
  createdAt: string;
  updatedAt: string;
  // Computed on server in IST
  computedStatus?: 'active' | 'scheduled' | 'completed' | 'disabled';
}

export const DOODLE_OCCASION_OPTIONS: Array<{
  value: DoodleOccasionType;
  label: string;
  defaultGreeting: string;
  primary: string;
  secondary: string;
  glow: string;
  preset: DoodleActionPreset;
}> = [
  {
    value: 'new_year',
    label: 'New Year',
    defaultGreeting: 'HAPPY NEW YEAR 2027',
    primary: '#38BDF8',
    secondary: '#F59E0B',
    glow: '#60A5FA',
    preset: 'new_year_party',
  },
  {
    value: 'sankranti',
    label: 'Sankranti / Pongal',
    defaultGreeting: 'HAPPY SANKRANTI',
    primary: '#F97316',
    secondary: '#FACC15',
    glow: '#FB923C',
    preset: 'festival_lights',
  },
  {
    value: 'republic_day',
    label: 'Republic Day',
    defaultGreeting: 'HAPPY REPUBLIC DAY',
    primary: '#F97316',
    secondary: '#22C55E',
    glow: '#38BDF8',
    preset: 'tricolor_salute',
  },
  {
    value: 'valentines_day',
    label: "Valentine's Day",
    defaultGreeting: 'STUDY WITH PASSION',
    primary: '#EC4899',
    secondary: '#F43F5E',
    glow: '#F472B6',
    preset: 'study_motivation',
  },
  {
    value: 'holi',
    label: 'Holi',
    defaultGreeting: 'HAPPY HOLI',
    primary: '#EC4899',
    secondary: '#22D3EE',
    glow: '#A855F7',
    preset: 'holi_colors',
  },
  {
    value: 'ugadi',
    label: 'Ugadi',
    defaultGreeting: 'HAPPY UGADI',
    primary: '#EAB308',
    secondary: '#10B981',
    glow: '#FACC15',
    preset: 'festival_lights',
  },
  {
    value: 'independence_day',
    label: 'Independence Day',
    defaultGreeting: 'HAPPY INDEPENDENCE DAY',
    primary: '#F97316',
    secondary: '#16A34A',
    glow: '#60A5FA',
    preset: 'tricolor_salute',
  },
  {
    value: 'teachers_day',
    label: "Teachers' Day",
    defaultGreeting: "HAPPY TEACHERS' DAY",
    primary: '#3B82F6',
    secondary: '#F59E0B',
    glow: '#60A5FA',
    preset: 'graduation_cheer',
  },
  {
    value: 'diwali',
    label: 'Diwali',
    defaultGreeting: 'HAPPY DIWALI',
    primary: '#F59E0B',
    secondary: '#F97316',
    glow: '#FDE047',
    preset: 'festival_lights',
  },
  {
    value: 'christmas',
    label: 'Christmas',
    defaultGreeting: 'MERRY CHRISTMAS',
    primary: '#EF4444',
    secondary: '#22C55E',
    glow: '#FACC15',
    preset: 'new_year_party',
  },
  {
    value: 'upsc_results',
    label: 'UPSC Results Day',
    defaultGreeting: 'CONGRATULATIONS RANK HOLDERS!',
    primary: '#F59E0B',
    secondary: '#38BDF8',
    glow: '#FDE047',
    preset: 'graduation_cheer',
  },
  {
    value: 'notutorr_anniversary',
    label: 'Notutorr Anniversary',
    defaultGreeting: 'HAPPY NOTUTORR ANNIVERSARY',
    primary: '#3478F6',
    secondary: '#14B8A6',
    glow: '#38BDF8',
    preset: 'new_year_party',
  },
  {
    value: 'exam_motivation',
    label: 'Exam Motivation',
    defaultGreeting: 'ALL THE BEST, FUTURE OFFICERS!',
    primary: '#3478F6',
    secondary: '#22C55E',
    glow: '#60A5FA',
    preset: 'study_motivation',
  },
  {
    value: 'batch_welcome',
    label: 'New Batch Welcome',
    defaultGreeting: 'WELCOME TO THE NEW BATCH!',
    primary: '#38BDF8',
    secondary: '#A855F7',
    glow: '#60A5FA',
    preset: 'graduation_cheer',
  },
  {
    value: 'custom',
    label: 'Custom Celebration',
    defaultGreeting: 'CELEBRATE WITH NOTUTORR',
    primary: '#3478F6',
    secondary: '#F59E0B',
    glow: '#60A5FA',
    preset: 'custom',
  },
];
