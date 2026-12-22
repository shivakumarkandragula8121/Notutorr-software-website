import type {
  AnimationPresetType,
  CelebrationAnimationPresetItem,
  CelebrationCategory,
  LayerAnimationConfig,
} from '../../types/celebrations';

export const CELEBRATION_CATEGORIES: Array<{
  id: CelebrationCategory;
  label: string;
  accentColor: string;
}> = [
  { id: 'christmas', label: 'Christmas', accentColor: '#EF4444' },
  { id: 'new_year', label: 'New Year', accentColor: '#F59E0B' },
  { id: 'republic_day', label: 'Republic Day', accentColor: '#F97316' },
  { id: 'independence_day', label: 'Independence Day', accentColor: '#10B981' },
  { id: 'sankranti', label: 'Sankranti', accentColor: '#F59E0B' },
  { id: 'holi', label: 'Holi', accentColor: '#EC4899' },
  { id: 'ugadi', label: 'Ugadi', accentColor: '#84CC16' },
  { id: 'diwali', label: 'Diwali', accentColor: '#FBBF24' },
  { id: 'gandhi_jayanti', label: 'Gandhi Jayanti', accentColor: '#38BDF8' },
  { id: 'constitution_day', label: 'Constitution Day', accentColor: '#6366F1' },
  { id: 'historical_anniversary', label: 'Historical Anniversaries', accentColor: '#A855F7' },
  { id: 'upsc_milestone', label: 'UPSC Examination Milestones', accentColor: '#3478F6' },
  { id: 'custom', label: 'Custom Event', accentColor: '#14B8A6' },
];

export const DEFAULT_LAYER_ANIMATION_CONFIG: LayerAnimationConfig = {
  duration: 12,
  delay: 0,
  direction: 'ltr',
  speed: 1,
  startX: -15,
  endX: 112,
  startY: 50,
  endY: 50,
  rotationDeg: 0,
  scaleFactor: 1,
  loopCount: 'infinite',
  sequenceOrder: 1,
  trigger: 'loop',
  amplitude: 8,
  particleCount: 45,
  parallaxDepth: 0.4,
};

export const CELEBRATION_ANIMATION_PRESETS: CelebrationAnimationPresetItem[] = [
  {
    id: 'preset-enter-left',
    presetName: 'Enter from left',
    presetType: 'enter_left',
    description: 'Object glides smoothly in from the left edge and settles into position.',
    configuration: { duration: 1.8, delay: 0.2, direction: 'ltr', loopCount: 1, startX: -30 },
    isActive: true,
  },
  {
    id: 'preset-enter-right',
    presetName: 'Enter from right',
    presetType: 'enter_right',
    description: 'Object glides smoothly in from the right edge and settles cleanly.',
    configuration: { duration: 1.8, delay: 0.2, direction: 'rtl', loopCount: 1, startX: 125 },
    isActive: true,
  },
  {
    id: 'preset-fly-across',
    presetName: 'Fly across',
    presetType: 'fly_across',
    description: 'Object travels continuously across the banner with subtle liftoff and pitch.',
    configuration: { duration: 14, delay: 0, direction: 'ltr', startX: -48, endX: 116, amplitude: 6, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-float',
    presetName: 'Float',
    presetType: 'float',
    description: 'Gentle weightless drifting motion suited for lanterns, clouds, balloons, or moons.',
    configuration: { duration: 5.5, delay: 0, amplitude: 10, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-bounce',
    presetName: 'Bounce',
    presetType: 'bounce',
    description: 'Natural playful vertical hop for mascots, sleigh runners, or celebratory icons.',
    configuration: { duration: 2.2, delay: 0, amplitude: 12, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-rotate',
    presetName: 'Rotate',
    presetType: 'rotate',
    description: 'Controlled smooth rotation for stars, Ashoka Chakra accents, or spinning wheels.',
    configuration: { duration: 18, delay: 0, rotationDeg: 360, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-parallax',
    presetName: 'Parallax',
    presetType: 'parallax',
    description: 'Layered depth drift responsive to gentle motion and hover cursor shifts.',
    configuration: { duration: 12, delay: 0, parallaxDepth: 0.65, amplitude: 14, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-fade-in-out',
    presetName: 'Fade in/out',
    presetType: 'fade_in_out',
    description: 'Smooth ambient opacity breathing transition for soft glows and lights.',
    configuration: { duration: 4.2, delay: 0, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-sparkle',
    presetName: 'Sparkle',
    presetType: 'sparkle',
    description: 'Twinkling festive stars & glowing light dust scattered across the scene.',
    configuration: { duration: 3.4, delay: 0, particleCount: 28, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-falling-snow',
    presetName: 'Falling snow',
    presetType: 'falling_snow',
    description: 'Continuous multi-depth snowflakes drifting softly from the top edge.',
    configuration: { duration: 10, delay: 0, speed: 1, particleCount: 65, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-falling-confetti',
    presetName: 'Falling confetti',
    presetType: 'falling_confetti',
    description: 'Colorful celebratory ribbons & petals fluttering softly across the banner.',
    configuration: { duration: 8, delay: 0, speed: 1, particleCount: 55, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-pulse',
    presetName: 'Pulse',
    presetType: 'pulse',
    description: 'Gentle rhythmic scaling pulse ideal for lamps, diyas, moonlight, or badges.',
    configuration: { duration: 3.2, delay: 0, scaleFactor: 1.07, loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-hover',
    presetName: 'Hover',
    presetType: 'hover',
    description: 'Interactive cushion float that responds with subtle lift when pointed at.',
    configuration: { duration: 4.5, delay: 0, amplitude: 8, trigger: 'on_hover', loopCount: 'infinite' },
    isActive: true,
  },
  {
    id: 'preset-loop',
    presetName: 'Loop',
    presetType: 'loop',
    description: 'Seamless repeated horizontal glide loop for multi-character processions.',
    configuration: { duration: 16, delay: 0, direction: 'ltr', startX: -40, endX: 112, loopCount: 'infinite' },
    isActive: true,
  },
];

export function getPresetDefaults(type: AnimationPresetType): Partial<LayerAnimationConfig> {
  return (
    CELEBRATION_ANIMATION_PRESETS.find((p) => p.presetType === type)?.configuration ||
    DEFAULT_LAYER_ANIMATION_CONFIG
  );
}
