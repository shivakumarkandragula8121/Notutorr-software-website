/**
 * NOTUTORR IAS - Centralized Asset Registry
 *
 * Imports the uploaded Colorful Owl Scholar Logo and exports standard references for the application.
 */
import colorfulOwlLogoBundled from './images/colorful_owl_logo.png';

// Bundled asset processed by Vite
export const NOTUTORR_LOGO = colorfulOwlLogoBundled;

// Direct public paths as fallbacks
export const NOTUTORR_LOGO_PUBLIC = '/assets/images/colorful_owl_logo.png';
export const NOTUTORR_LOGO_FALLBACK = '/Colorful Owl Scholar Logo.png';

export const getLogoUrl = (): string => {
  return NOTUTORR_LOGO || NOTUTORR_LOGO_PUBLIC;
};

// Learning Space Self-Learning Student Banner
import learningSpaceBannerBundled from './images/learning_space_banner_1794028161134.jpg';
export const LEARNING_SPACE_BANNER = learningSpaceBannerBundled;
export const LEARNING_SPACE_BANNER_PUBLIC = '/assets/images/learning_space_banner.jpg';

// Home Dashboard 1920x800 Notion-style Workspace Banner
import homeBanner1920x800Bundled from './images/home_banner_1920x800_1794203720293.jpg';
export const HOME_BANNER_1920X800 = homeBanner1920x800Bundled;
export const HOME_BANNER_1920X800_PUBLIC = '/assets/images/home_banner_1920x800.jpg';

// Study Plan Dashboard Header Banner
import studyPlanBannerBundled from './images/study_plan_banner.jpg';
export const STUDY_PLAN_BANNER = studyPlanBannerBundled;
export const STUDY_PLAN_BANNER_PUBLIC = '/assets/images/study_plan_banner.jpg';

// My Notes / Notebook Header Banner
import myNotesBannerBundled from './images/my_notes_banner_1794025775704.jpg';
export const MY_NOTES_BANNER = myNotesBannerBundled;
export const MY_NOTES_BANNER_PUBLIC = '/assets/images/my_notes_banner.jpg';

// UPSC Archive & Library Banner
import upscHomeBannerBundled from './images/upsc_home_banner_1793868188549.jpg';
export const UPSC_LIBRARY_BANNER = upscHomeBannerBundled;
export const UPSC_LIBRARY_BANNER_PUBLIC = '/assets/images/upsc_home_banner.jpg';


