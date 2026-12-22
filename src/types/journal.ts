export type ContentBlockType =
  | 'paragraph'
  | 'heading'
  | 'subheading'
  | 'bullet_list'
  | 'numbered_list'
  | 'checklist'
  | 'quote'
  | 'divider'
  | 'image'
  | 'video'
  | 'url'
  | 'sticker'
  | 'file';

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  content: string; // text or url
  caption?: string;
  items?: string[]; // for lists
  checklistItems?: ChecklistItem[]; // for checklists
  meta?: {
    stickerEmoji?: string;
    stickerUrl?: string;
    stickerSize?: number;
    stickerRotation?: number;
    fileName?: string;
    fileSize?: string;
    videoProvider?: string;
    siteTitle?: string;
  };
}

export type JournalMood =
  | 'peaceful'
  | 'grateful'
  | 'inspired'
  | 'focused'
  | 'reflective'
  | 'joyful'
  | 'tired'
  | 'melancholy';

export interface JournalEntryFull {
  id: string;
  date: string; // 'YYYY-MM-DD'
  title: string;
  subtitle?: string;
  snippet?: string;
  coverImage?: string;
  mood?: JournalMood;
  moodEmoji?: string;
  collectionId?: string;
  tags?: string[];
  blocks: ContentBlock[];
  isFavorite?: boolean;
  isImportant?: boolean;
  createdAt: string;
  updatedAt: string;
  lastSavedAt: string;
}

export type EventCategory =
  | 'Birthday'
  | 'Family'
  | 'Friends'
  | 'Relationships'
  | 'Career'
  | 'Education'
  | 'Achievements'
  | 'Travel'
  | 'Celebrations'
  | 'Personal milestones'
  | 'Other';

export interface JournalEvent {
  id: string;
  title: string;
  date: string; // 'YYYY-MM-DD'
  time?: string;
  description?: string;
  category: EventCategory;
  coverImage?: string;
  images?: string[];
  videoUrl?: string;
  websiteUrl?: string;
  reminderEnabled?: boolean;
  createdAt: string;
}

export interface MemoryItem {
  id: string;
  title: string;
  date: string; // 'YYYY-MM-DD'
  imageUrl: string;
  caption?: string;
  albumId?: string;
  location?: string;
  stickers?: string[];
  journalEntryId?: string;
  createdAt: string;
}

export interface JournalCollection {
  id: string;
  name: string;
  icon: string;
  color: string;
  isCustom?: boolean;
}

export interface StickerItem {
  id: string;
  name: string;
  category: 'Flowers' | 'Stars' | 'Hearts' | 'Nature' | 'Travel' | 'Celebrations' | 'Study' | 'Emotions' | 'Washi Tape';
  emoji: string;
  imageUrl?: string;
}

export interface JournalPreferences {
  isPinLocked: boolean;
  pinCode?: string;
  isUnlocked: boolean;
  autoSaveIntervalSeconds: number;
}


// ============================================================================
// NOTUTORR PERSONAL DIGITAL JOURNAL (v2 MULTI-JOURNAL LIBRARY)
// ============================================================================

export type JournalThemeId =
  | 'warm-ivory'
  | 'classic-paper'
  | 'sage-mist'
  | 'midnight-navy'
  | 'slate-minimal';

export type JournalPrivacyMode = 'private' | 'pin-locked';

export type JournalTemplateId =
  | 'blank'
  | 'daily-reflection'
  | 'gratitude-log'
  | 'reading-notes'
  | 'travel-diary'
  | 'study-log';

export interface DigitalJournal {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  icon: string;
  coverImage: string;
  theme: JournalThemeId;
  privacy: JournalPrivacyMode;
  isFavourite: boolean;
  isArchived: boolean;
  isDeleted: boolean;
  deletedAt?: string;
  lastOpenedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface JournalFolder {
  id: string;
  journalId: string;
  ownerId: string;
  parentId: string | null;
  name: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface JournalAttachment {
  id: string;
  entryId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  attachmentType: 'image' | 'file';
  createdAt: string;
}

export interface ReflectionSectionsData {
  showReflections?: boolean;
  gratitude?: string;
  reflection?: string;
  learned?: string;
  memories?: string;
}

export interface DigitalJournalEntry {
  id: string;
  journalId: string;
  folderId: string | null;
  ownerId: string;
  title: string;
  entryDate: string; // YYYY-MM-DD
  contentHtml: string;
  contentText: string;
  mood: string;
  reflectionSections: ReflectionSectionsData;
  tags: string[];
  attachments: JournalAttachment[];
  isFavourite: boolean;
  isArchived: boolean;
  isDeleted: boolean;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JournalSettings {
  ownerId: string;
  isPinLocked: boolean;
  hasPin: boolean;
  defaultTheme: JournalThemeId;
  showReflectionSections: boolean;
}

export interface JournalBootstrapPayload {
  journals: DigitalJournal[];
  folders: JournalFolder[];
  entries: DigitalJournalEntry[];
  settings: JournalSettings;
}
