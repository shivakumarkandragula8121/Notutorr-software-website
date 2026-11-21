export type BlockType =
  | 'paragraph'
  | 'heading_1'
  | 'heading_2'
  | 'heading_3'
  | 'bullet_list'
  | 'numbered_list'
  | 'todo_list'
  | 'toggle'
  | 'quote'
  | 'callout'
  | 'divider'
  | 'table'
  | 'image'
  | 'file'
  | 'pdf_embed'
  | 'bookmark'
  | 'code'
  | 'equation';

export interface TableCell {
  id: string;
  content: string;
}

export interface TableData {
  rows: string[][];
  hasHeaderRow?: boolean;
}

export interface BlockProperties {
  level?: 1 | 2 | 3;
  checked?: boolean;
  isOpen?: boolean; // For toggle block
  calloutIcon?: string;
  calloutBg?: string;
  language?: string; // For code block
  equation?: string; // LaTeX/math representation
  imageUrl?: string;
  imageCaption?: string;
  imageAlign?: 'left' | 'center' | 'right' | 'full';
  imageWidth?: number; // percentage (e.g. 100, 75, 50)
  fileName?: string;
  fileSize?: number;
  fileMimeType?: string;
  fileUrl?: string;
  pdfUrl?: string;
  pdfTotalPages?: number;
  pdfCurrentPage?: number;
  bookmarkUrl?: string;
  bookmarkTitle?: string;
  bookmarkDomain?: string;
  bookmarkThumbnail?: string;
  bookmarkDescription?: string;
  tableData?: TableData;
  // Typography and formatting
  fontSize?: 'sm' | 'base' | 'lg' | 'xl' | '2xl';
  fontFamily?: 'sans' | 'serif' | 'mono';
  isBold?: boolean;
  isUnderline?: boolean;
  isItalic?: boolean;
  highlightColor?: 'yellow' | 'green' | 'blue' | 'pink' | 'orange' | 'purple' | null;
  textColor?: string;
  toggleContent?: string;
}

export interface NotebookBlock {
  id: string;
  pageId: string;
  type: BlockType;
  content: string;
  properties?: BlockProperties;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface NotebookFolder {
  id: string;
  userId: string;
  parentFolderId: string | null;
  name: string;
  position: number;
  color?: string;
  icon?: string;
  isFavorite?: boolean;
  isCollapsed?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotebookTag {
  id: string;
  userId: string;
  name: string;
  color: string; // Tailwind hex or class
}

export type UPSCPaper = 'GS-1' | 'GS-2' | 'GS-3' | 'GS-4' | 'Optional' | 'Essay' | 'CSAT' | 'General';

export type RevisionStatus = 'not_started' | 'in_progress' | 'mastered' | 'due_for_revision';

export interface NotebookPage {
  id: string;
  userId: string;
  folderId: string | null;
  title: string;
  icon?: string;
  cover?: string;
  paper?: UPSCPaper;
  subject?: string;
  topic?: string;
  tags: string[];
  isFavorite: boolean;
  isPinned?: boolean;
  isTrash?: boolean;
  wordCount?: number;
  readingTimeMinutes?: number;
  revisionStatus?: RevisionStatus;
  fileAttachmentsCount?: number;
  createdAt: string;
  updatedAt: string;
  lastOpenedAt?: string;
  deletedAt?: string | null;
}

export interface StudyResourceItem {
  id: string;
  title: string;
  type: 'pdf' | 'docx' | 'image' | 'video' | 'link';
  url: string;
  fileSize?: string;
  format?: string;
  subject?: string;
  category: 'PDFs' | 'Documents' | 'Images' | 'Videos' | 'Links';
  domain?: string;
  addedAt: string;
}

export interface NotebookAttachment {
  id: string;
  userId: string;
  pageId: string;
  blockId?: string;
  fileName: string;
  storagePath: string;
  mimeType: string;
  fileSize: number;
  url: string;
  createdAt: string;
}

export interface NotebookBookmark {
  id: string;
  userId: string;
  pageId: string;
  url: string;
  title: string;
  domain: string;
  thumbnail?: string;
  description?: string;
  createdAt: string;
}

export interface NotebookRevision {
  id: string;
  pageId: string;
  userId: string;
  pageTitle: string;
  blocksSnapshot: NotebookBlock[];
  createdAt: string;
  summary?: string;
}

export type NotebookViewSection =
  | 'landing'
  | 'all_notes'
  | 'favorites'
  | 'recent'
  | 'pinned'
  | 'revision'
  | 'resources'
  | 'shared'
  | 'trash'
  | 'folders'
  | 'folder_detail'
  | 'editor';

