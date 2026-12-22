import { DigitalLibrarySettings, LibraryAccessLevel } from '../types/downloads';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const DEFAULT_LIBRARY_SETTINGS: DigitalLibrarySettings = {
  libraryTitle: 'NOTUTORR DIGITAL LIBRARY',
  librarySubtitle: 'Your Complete UPSC Knowledge Repository',
  bookshelfHeading: 'UPSC RESOURCE LIBRARY',
  defaultAccessLevel: 'free',
  showEmptyFoldersDefault: false,
  allowDownloadsByDefault: true,
  maxUploadSizeMb: 100,
};

export const LIBRARY_ICON_OPTIONS = [
  'BookOpen',
  'Library',
  'BookMarked',
  'Download',
  'FileCheck2',
  'Newspaper',
  'Trees',
  'Globe',
  'Landmark',
  'ScrollText',
  'FileSpreadsheet',
  'TrendingUp',
  'History',
  'Map',
  'Scale',
  'Award',
  'FolderOpen',
];

export const ACCESS_LEVEL_OPTIONS: Array<{ value: LibraryAccessLevel; label: string }> = [
  { value: 'inherit', label: 'Inherit from Parent' },
  { value: 'public', label: 'Public / Free (All Visitors)' },
  { value: 'free', label: 'Free Tier' },
  { value: 'logged_in', label: 'Logged-in Users Only' },
  { value: 'basic', label: 'Essential (Basic) Subscription' },
  { value: 'pro', label: 'Pro Scholar Subscription' },
  { value: 'premium', label: 'Premium Officer Subscription' },
  { value: 'admin', label: 'Admin Only (Internal)' },
];
