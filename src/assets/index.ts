/**
 * NOTUTORR IAS - Centralized Asset Registry
 *
 * Imports the uploaded Colorful Owl Scholar Logo and exports standard references for the application.
 */
import colorfulOwlLogoBundled from './images/colorful_owl_logo.png';

// Bundled asset processed by Vite
export const NOTUTORR_LOGO = colorfulOwlLogoBundled;

const isElectronFileProtocol =
  typeof window !== 'undefined' && window.location.protocol === 'file:';

// Direct public paths as fallbacks (use bundled assets under Electron file:// protocol)
export const NOTUTORR_LOGO_PUBLIC = isElectronFileProtocol ? colorfulOwlLogoBundled : '/assets/images/colorful_owl_logo.png';
export const NOTUTORR_LOGO_FALLBACK = isElectronFileProtocol ? colorfulOwlLogoBundled : '/Colorful Owl Scholar Logo.png';

export const getLogoUrl = (): string => {
  return NOTUTORR_LOGO || NOTUTORR_LOGO_PUBLIC;
};

// Learning Space Self-Learning Student Banner
import learningSpaceBannerBundled from './images/learning_space_banner_1794028161134.jpg';
export const LEARNING_SPACE_BANNER = learningSpaceBannerBundled;
export const LEARNING_SPACE_BANNER_PUBLIC = isElectronFileProtocol ? learningSpaceBannerBundled : '/assets/images/learning_space_banner.jpg';

// Home Dashboard 1920x800 Notion-style Workspace Banner
import homeBanner1920x800Bundled from './images/home_banner_1920x800_1794203720293.jpg';
export const HOME_BANNER_1920X800 = homeBanner1920x800Bundled;
export const HOME_BANNER_1920X800_PUBLIC = isElectronFileProtocol ? homeBanner1920x800Bundled : '/assets/images/home_banner_1920x800.jpg';

// Study Plan Dashboard Header Banner
import studyPlanBannerBundled from './images/study_plan_banner.jpg';
export const STUDY_PLAN_BANNER = studyPlanBannerBundled;
export const STUDY_PLAN_BANNER_PUBLIC = isElectronFileProtocol ? studyPlanBannerBundled : '/assets/images/study_plan_banner.jpg';

// My Notes / Notebook Header Banner
import myNotesBannerBundled from './images/my_notes_banner_1794025775704.jpg';
export const MY_NOTES_BANNER = myNotesBannerBundled;
export const MY_NOTES_BANNER_PUBLIC = isElectronFileProtocol ? myNotesBannerBundled : '/assets/images/my_notes_banner.jpg';

// UPSC Archive & Library Banner
import upscHomeBannerBundled from './images/upsc_home_banner_1793868188549.jpg';
export const UPSC_LIBRARY_BANNER = upscHomeBannerBundled;
export const UPSC_LIBRARY_BANNER_PUBLIC = isElectronFileProtocol ? upscHomeBannerBundled : '/assets/images/upsc_home_banner.jpg';

// Notutorr AI Header Banner
import notutorrAiBannerBundled from './images/notutorr_ai_banner.jpg';
export const NOTUTORR_AI_BANNER = notutorrAiBannerBundled;
export const NOTUTORR_AI_BANNER_PUBLIC = isElectronFileProtocol ? notutorrAiBannerBundled : '/assets/images/notutorr_ai_banner.jpg';

// Officers Space Architectural Banner & Promo Summit Art
import officersBannerDomeBundled from './images/officers_banner_dome.jpg';
export const OFFICERS_BANNER_DOME = officersBannerDomeBundled;

import officersPromoPeakBundled from './images/officers_promo_peak.jpg';
export const OFFICERS_PROMO_PEAK = officersPromoPeakBundled;

// Authentication Galaxy & Mountain Backdrop
import authGalaxyMountainsBundled from './images/auth_galaxy_mountains.jpg';
export const AUTH_GALAXY_BG = authGalaxyMountainsBundled;
export const AUTH_GALAXY_BG_PUBLIC = isElectronFileProtocol ? authGalaxyMountainsBundled : '/assets/images/auth_galaxy_mountains.jpg';

// Sidebar Lower Administrative Monument Artwork
import sidebarAdminBuildingBundled from './images/sidebar_admin_building.webp';
export const SIDEBAR_ADMIN_BUILDING = sidebarAdminBuildingBundled;

// Serene Sunlit Study Desk Banner (Homepage Redesign)
import homeHeroDeskBundled from './images/home_hero_desk.webp';
export const HOME_HERO_DESK = homeHeroDeskBundled;




