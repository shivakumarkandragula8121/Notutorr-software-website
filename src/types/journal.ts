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
