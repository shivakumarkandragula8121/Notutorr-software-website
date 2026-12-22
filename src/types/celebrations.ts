export type CelebrationCategory =
  | 'christmas'
  | 'new_year'
  | 'republic_day'
  | 'independence_day'
  | 'sankranti'
  | 'holi'
  | 'ugadi'
  | 'diwali'
  | 'gandhi_jayanti'
  | 'constitution_day'
  | 'historical_anniversary'
  | 'upsc_milestone'
  | 'custom';

export type CelebrationStatus =
  | 'active'
  | 'scheduled'
  | 'draft'
  | 'paused'
  | 'completed';

export type CelebrationUploadWorkflow = 'single' | 'multi_layer';

export type CelebrationAssetType =
  | 'main_scene'
  | 'background'
  | 'foreground'
  | 'character'
  | 'supporting_character'
  | 'decoration'
  | 'particles'
  | 'audio';

export type CelebrationAssetFormat =
  | 'png'
  | 'svg'
  | 'webp'
  | 'gif'
  | 'mp4'
  | 'webm'
  | 'jpg'
  | 'audio';

export type AnimationPresetType =
  | 'none'
  | 'enter_left'
  | 'enter_right'
  | 'fly_across'
  | 'float'
  | 'bounce'
  | 'rotate'
  | 'parallax'
  | 'fade_in_out'
  | 'sparkle'
  | 'falling_snow'
  | 'falling_confetti'
  | 'pulse'
  | 'hover'
  | 'loop';

export interface LayerAnimationConfig {
  duration: number; // seconds
  delay: number; // seconds
  direction: 'ltr' | 'rtl' | 'normal' | 'alternate';
  speed: number; // 0.25x .. 3x
  startX: number; // % relative to scene width
  endX: number; // % relative to scene width
  startY: number; // % relative to scene height
  endY: number; // % relative to scene height
  rotationDeg: number;
  scaleFactor: number;
  loopCount: number | 'infinite';
  sequenceOrder: number;
  trigger: 'on_load' | 'on_hover' | 'loop';
  amplitude?: number; // px / deg subtle motion amplitude
  particleCount?: number;
  colorPalette?: string[];
  parallaxDepth?: number; // 0.1 .. 1.0
}

export interface CelebrationAsset {
  id: string;
  eventId: string;
  assetName: string;
  assetType: CelebrationAssetType;
  assetFormat: CelebrationAssetFormat;
  storageUrl: string;
  naturalWidth?: number;
  naturalHeight?: number;
  layerOrder: number;
  positionX: number; // % center/left 0..100
  positionY: number; // % top 0..100
  width: number; // % width 5..120
  height: number; // % height 5..120
  opacity: number; // 0..1
  rotation: number; // deg
  scale: number; // multiplier
  blendMode?: 'normal' | 'screen' | 'lighten' | 'overlay' | 'soft-light';
  animationPreset: AnimationPresetType;
  animationConfig: LayerAnimationConfig;
  visibleOnDesktop?: boolean;
  visibleOnMobile?: boolean;
  createdAt?: string;
}

export interface ResponsiveSceneViewportConfig {
  heightPx?: number;
  aspectRatio?: string;
  objectPosition?: string;
  scaleMultiplier?: number;
  offsetX?: number;
  offsetY?: number;
}

export interface CelebrationSceneConfig {
  id: string;
  eventId: string;
  sceneName: string;
  desktopConfig: ResponsiveSceneViewportConfig;
  tabletConfig: ResponsiveSceneViewportConfig;
  mobileConfig: ResponsiveSceneViewportConfig;
  backgroundConfig: {
    baseColor?: string;
    gradientOverlay?: string;
    overlayOpacity: number; // 0..0.9
    blendMode: 'normal' | 'screen' | 'overlay' | 'soft-light';
    animationSpeed: number; // 0.5..2.0
    showOccasionTag?: boolean;
    occasionBadgeText?: string;
  };
  animationDuration: number; // master loop seconds
  loopEnabled: boolean;
}

export interface CelebrationSchedule {
  id: string;
  eventId: string;
  startAt: string; // ISO
  endAt: string; // ISO
  timezone: string; // default 'Asia/Kolkata'
  recurrenceRule: 'none' | 'yearly';
  isEnabled: boolean;
}

export interface CelebrationAnimationPresetItem {
  id: string;
  presetName: string;
  presetType: AnimationPresetType;
  description: string;
  configuration: Partial<LayerAnimationConfig>;
  isActive: boolean;
}

export interface CelebrationEvent {
  id: string;
  eventName: string;
  description: string;
  category: CelebrationCategory;
  eventDate: string; // YYYY-MM-DD or display date
  startAt: string; // ISO
  endAt: string; // ISO
  timezone: string;
  status: CelebrationStatus;
  priority: number; // higher wins overlapping schedules
  isPublished: boolean;
  isHomepageEnabled: boolean;
  homepagePlacement: 'hero_banner' | 'hero_overlay';
  workflowMode: CelebrationUploadWorkflow;
  recurringYearly: boolean;
  soundEffectUrl?: string;
  assets: CelebrationAsset[];
  sceneConfig: CelebrationSceneConfig;
  schedule: CelebrationSchedule;
  createdAt: string;
  updatedAt: string;
}

export interface CelebrationsAdminSummary {
  activeCount: number;
  upcomingCount: number;
  scheduledCount: number;
  draftCount: number;
  completedCount: number;
  totalAssetsCount: number;
}

export interface SegmentedObjectSuggestion {
  id: string;
  label: string;
  suggestedType: CelebrationAssetType;
  suggestedPreset: AnimationPresetType;
  box: { x: number; y: number; width: number; height: number }; // %
  extractedImageUrl?: string;
  confidence: number;
}
