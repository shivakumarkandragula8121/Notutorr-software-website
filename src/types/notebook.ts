export type BlockType =
  | 'paragraph'
  | 'heading_1'
  | 'heading_2'
  | 'heading_3'
  | 'bullet_list'
  | 'numbered_list'
  | 'multilevel_list'
  | 'todo_list'
  | 'toggle'
  | 'quote'
  | 'callout'
  | 'divider'
  | 'table'
  | 'image'
  | 'file'
  | 'pdf_embed'
  | 'docx_preview'
  | 'bookmark'
  | 'code'
  | 'equation'
  | 'subpage'
  | 'columns';

export interface TableCell {
  id: string;
  content: string;
}

export interface TableData {
  rows: string[][];
  hasHeaderRow?: boolean;
}

export interface ColumnsData {
  col1: string;
  col2: string;
}

export interface BlockProperties {
  level?: 1 | 2 | 3;
  checked?: boolean;
  isOpen?: boolean; // For toggle block
  calloutIcon?: string;
  calloutBg?: string; // e.g. 'amber', 'blue', 'green', 'purple', 'neutral'
  language?: string; // For code block
  equation?: string; // LaTeX/math representation
  imageUrl?: string;
  imageCaption?: string;
  imageAlign?: 'left' | 'center' | 'right' | 'full';
  imageWidth?: number; // percentage (e.g. 100, 75, 50, 25)
  imageWrap?: 'break' | 'wrap';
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
  columnsData?: ColumnsData;
  subpageId?: string;
  subpageTitle?: string;
  subpageIcon?: string;
  multilevelLevel?: number; // 0, 1, 2 for nested outline indentation
  alignment?: 'left' | 'center' | 'right' | 'justify';
  // Typography and formatting
  fontSize?: 'sm' | 'base' | 'lg' | 'xl' | '2xl';
  fontFamily?: 'sans' | 'serif' | 'mono';
  isBold?: boolean;
  isUnderline?: boolean;
  isItalic?: boolean;
  isStrikethrough?: boolean;
  highlightColor?: 'yellow' | 'green' | 'blue' | 'pink' | 'orange' | 'purple' | null;
  textColor?: string;
  lineSpacing?: '1.25' | '1.5' | '2.0';
  isSuperscript?: boolean;
  isSubscript?: boolean;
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

export interface PageLayoutSettings {
  fontFamily: 'sans' | 'serif' | 'mono';
  baseFontSize: 'sm' | 'base' | 'lg';
  lineSpacing: 'compact' | 'normal' | 'relaxed';
  canvasWidth: 'normal' | 'full';
  margins: 'normal' | 'narrow' | 'wide';
  a4Simulation: boolean;
}

export interface ImportedSourceInfo {
  type: 'docx' | 'pdf' | 'txt' | 'image' | 'file';
  fileName: string;
  fileSize?: number;
  importedAt: string;
}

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
  layoutSettings?: PageLayoutSettings;
  importedSource?: ImportedSourceInfo;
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
  | 'editor'
  | 'recent'
  | 'starred'
  | 'favorites'
  | 'pinned'
  | 'shared'
  | 'all_notes'
  | 'all_documents'
  | 'folders'
  | 'imported_files'
  | 'trash';
