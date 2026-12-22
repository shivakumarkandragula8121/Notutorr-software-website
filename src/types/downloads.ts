export interface DownloadCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt?: string;
}

export interface DownloadResource {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  subject: string;
  examStage: 'Prelims' | 'Mains' | 'Both' | string;
  paperTag: string;
  tags: string[];
  fileUrl: string;
  fileFormat: string;
  fileSize: string;
  author?: string;
  edition?: string;
  recommendation?: string;
  isPublished: boolean;
  isFeatured: boolean;
  publishAt?: string | null;
  sortOrder: number;
  downloadCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface DownloadsBundleResponse {
  success: boolean;
  categories: DownloadCategory[];
  resources: DownloadResource[];
  totalDownloads?: number;
  trackedEvents?: number;
}

// ============================================================================
// NOTUTORR DIGITAL LIBRARY TYPES
// ============================================================================

export type LibraryVisibility = 'published' | 'draft' | 'hidden';
export type LibraryAccessLevel =
  | 'inherit'
  | 'public'
  | 'free'
  | 'logged_in'
  | 'basic'
  | 'pro'
  | 'premium'
  | 'admin';

export interface DigitalLibrarySettings {
  libraryTitle: string;
  librarySubtitle: string;
  bookshelfHeading: string;
  defaultAccessLevel: Exclude<LibraryAccessLevel, 'inherit'>;
  showEmptyFoldersDefault: boolean;
  allowDownloadsByDefault: boolean;
  maxUploadSizeMb: number;
}

export interface LibraryShelf {
  id: string;
  name: string;
  slug: string;
  description: string;
  coverImage: string;
  icon: string;
  accentColor: string;
  structureHint: string;
  showEmptyFolders: boolean;
  displayOrder: number;
  visibility: LibraryVisibility;
  accessLevel: LibraryAccessLevel;
  booksCount?: number;
  categoriesCount?: number;
  foldersCount?: number;
  hasAccess?: boolean;
  lockReason?: string | null;
  previewBookTitles?: string[];
  originalLocation?: string;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface LibraryCategory {
  id: string;
  shelfId: string;
  parentCategoryId?: string | null;
  name: string;
  description: string;
  coverImage: string;
  icon: string;
  displayOrder: number;
  visibility: LibraryVisibility;
  accessLevel: LibraryAccessLevel;
  foldersCount?: number;
  booksCount?: number;
  originalLocation?: string;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface LibraryFolder {
  id: string;
  shelfId: string;
  categoryId?: string | null;
  parentFolderId?: string | null;
  name: string;
  folderType: string;
  year?: number | null;
  month?: number | null;
  description: string;
  coverImage: string;
  displayOrder: number;
  visibility: LibraryVisibility;
  accessLevel: LibraryAccessLevel;
  showEmpty: boolean;
  subfoldersCount?: number;
  booksCount?: number;
  originalLocation?: string;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface LibraryBook {
  id: string;
  shelfId: string;
  categoryId?: string | null;
  folderId?: string | null;
  title: string;
  description: string;
  originalFilename?: string;
  coverImage: string;
  fileSizeBytes: number;
  fileSize: string;
  fileType: string;
  language: string;
  publicationYear?: number | null;
  publicationMonth?: number | null;
  subject: string;
  examStage: string;
  author: string;
  accessLevel: LibraryAccessLevel;
  effectiveAccessLevel?: Exclude<LibraryAccessLevel, 'inherit'>;
  hasAccess?: boolean;
  lockReason?: string | null;
  tags: string[];
  displayOrder: number;
  status: 'published' | 'draft';
  isFeatured: boolean;
  viewCount: number;
  downloadCount: number;
  lastPage?: number;
  totalPages?: number;
  lastOpenedAt?: string | null;
  shelfName?: string;
  categoryName?: string;
  folderName?: string;
  streamUrl?: string;
  downloadUrl?: string;
  originalLocation?: string;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface LibraryTagItem {
  id: string;
  name: string;
  kind: 'subject' | 'tag';
  color: string;
}

export interface LibraryOverviewResponse {
  success: boolean;
  settings: DigitalLibrarySettings;
  shelves: LibraryShelf[];
  recentlyAdded: LibraryBook[];
  recentlyOpened: LibraryBook[];
  tags: LibraryTagItem[];
  filterMeta: {
    years: number[];
    languages: string[];
    subjects: string[];
  };
  studentPlan: string;
}

export interface LibraryShelfDrillResponse {
  success: boolean;
  shelf: LibraryShelf;
  currentCategory: LibraryCategory | null;
  currentFolder: LibraryFolder | null;
  folderBreadcrumbs: Array<{ id: string; name: string; folderType: string }>;
  categories: LibraryCategory[];
  folders: LibraryFolder[];
  books: LibraryBook[];
  totalShelfBooks: number;
}
