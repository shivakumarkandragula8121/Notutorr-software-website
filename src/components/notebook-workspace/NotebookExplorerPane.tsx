import React, { useState, useRef } from 'react';
import {
  ChevronRight,
  Folder,
  FolderPlus,
  FilePlus2,
  Upload,
  Link2,
  Search,
  LayoutGrid,
  List,
  Star,
  MoreVertical,
  FileText,
  FileImage,
  PlayCircle,
  Globe,
  ExternalLink,
  Edit3,
  Copy,
  FolderInput,
  Download,
  Trash2,
  RotateCcw,
  PanelLeftOpen,
  Sparkles,
  Clock,
  FileUp,
} from 'lucide-react';
import {
  NotebookDocItem,
  NotebookFolderItem,
  NotebookLinkItem,
} from '../../services/notebookSystemService';
import { NotebookSmartView } from './NotebookSidebarNav';

export type ExplorerSortBy = 'date' | 'title' | 'type' | 'size';
export type ExplorerViewMode = 'grid' | 'list';

interface NotebookExplorerPaneProps {
  smartView: NotebookSmartView;
  folders: NotebookFolderItem[];
  documents: NotebookDocItem[];
  links: NotebookLinkItem[];
  deletedFolders: NotebookFolderItem[];
  deletedDocuments: NotebookDocItem[];
  deletedLinks: NotebookLinkItem[];
  selectedFolderId: string | null;
  sidebarCollapsed: boolean;
  loading: boolean;
  onToggleSidebar: () => void;
  onSelectFolder: (folderId: string | null) => void;
  onCreateNote: () => void;
  onCreateFolder: () => void;
  onUploadFiles: (files: File[]) => void;
  onOpenDocxImport: () => void;
  onOpenVideoLinkModal: () => void;
  onSeedUpscFolders: () => void;
  onOpenDocument: (doc: NotebookDocItem) => void;
  onRenameDocument: (doc: NotebookDocItem) => void;
  onDuplicateDocument: (doc: NotebookDocItem) => void;
  onMoveItem: (kind: 'folder' | 'document' | 'link', item: any) => void;
  onDownloadDocument: (doc: NotebookDocItem) => void;
  onToggleStarDocument: (doc: NotebookDocItem) => void;
  onDeleteDocument: (doc: NotebookDocItem, permanent?: boolean) => void;
  onRestoreDocument: (doc: NotebookDocItem) => void;
  onRenameFolder: (folder: NotebookFolderItem) => void;
  onDuplicateFolder: (folder: NotebookFolderItem) => void;
  onToggleStarFolder: (folder: NotebookFolderItem) => void;
  onDeleteFolder: (folder: NotebookFolderItem, permanent?: boolean) => void;
  onRestoreFolder: (folder: NotebookFolderItem) => void;
  onOpenLink: (link: NotebookLinkItem) => void;
  onToggleStarLink: (link: NotebookLinkItem) => void;
  onDeleteLink: (link: NotebookLinkItem, permanent?: boolean) => void;
  onRestoreLink: (link: NotebookLinkItem) => void;
  onDropItemIntoFolder: (payload: { kind: 'folder' | 'document' | 'link'; id: string }, targetFolderId: string | null) => void;
}

function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function getDocTypeLabel(doc: NotebookDocItem): string {
  const ext = String(doc.file_name || doc.title || '').split('.').pop()?.toLowerCase() || '';
  if (doc.doc_type === 'pdf' || ext === 'pdf') return 'PDF';
  if (doc.doc_type === 'docx' || ext === 'docx' || ext === 'doc') return 'DOCX Note';
  if (doc.doc_type === 'visual' || ['png', 'jpg', 'jpeg', 'webp'].includes(ext)) return 'Image';
  return 'Note';
}

export const NotebookExplorerPane: React.FC<NotebookExplorerPaneProps> = ({
  smartView,
  folders,
  documents,
  links,
  deletedFolders,
  deletedDocuments,
  deletedLinks,
  selectedFolderId,
  sidebarCollapsed,
  loading,
  onToggleSidebar,
  onSelectFolder,
  onCreateNote,
  onCreateFolder,
  onUploadFiles,
  onOpenDocxImport,
  onOpenVideoLinkModal,
  onSeedUpscFolders,
  onOpenDocument,
  onRenameDocument,
  onDuplicateDocument,
  onMoveItem,
  onDownloadDocument,
  onToggleStarDocument,
  onDeleteDocument,
  onRestoreDocument,
  onRenameFolder,
  onDuplicateFolder,
  onToggleStarFolder,
  onDeleteFolder,
  onRestoreFolder,
  onOpenLink,
  onToggleStarLink,
  onDeleteLink,
  onRestoreLink,
  onDropItemIntoFolder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<ExplorerSortBy>('date');
  const [revisionFilter, setRevisionFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<ExplorerViewMode>('grid');
  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Build Breadcrumbs
  const breadcrumbs: { id: string | null; label: string }[] = [];
  if (smartView === 'all') {
    let cursor = selectedFolderId;
    const seen = new Set<string>();
    while (cursor && !seen.has(cursor)) {
      seen.add(cursor);
      const found = folders.find((f) => f.id === cursor);
      if (!found) break;
      breadcrumbs.unshift({ id: found.id, label: found.name });
      cursor = found.parent_id;
    }
    breadcrumbs.unshift({ id: null, label: 'My Notebook' });
  } else {
    breadcrumbs.push({
      id: null,
      label:
        smartView === 'starred'
          ? 'Starred Items'
          : smartView === 'recent'
          ? 'Recently Opened'
          : 'Recycle Bin',
    });
  }

  const q = searchQuery.trim().toLowerCase();

  // Filter Folders
  const visibleFolders =
    smartView === 'trash'
      ? deletedFolders.filter((f) => !q || f.name.toLowerCase().includes(q))
      : smartView === 'starred'
      ? folders.filter((f) => f.is_starred && (!q || f.name.toLowerCase().includes(q)))
      : smartView === 'recent'
      ? []
      : folders.filter((f) =>
          q ? f.name.toLowerCase().includes(q) : (f.parent_id || null) === selectedFolderId
        );

  // Filter Documents (Full-Text Search + Revision Tag Filter)
  const filteredDocs = (
    smartView === 'trash'
      ? deletedDocuments.filter(
          (d) => !q || d.title.toLowerCase().includes(q) || (d.plain_text || '').toLowerCase().includes(q)
        )
      : smartView === 'starred'
      ? documents.filter(
          (d) =>
            d.is_starred &&
            (!q || d.title.toLowerCase().includes(q) || (d.plain_text || '').toLowerCase().includes(q))
        )
      : smartView === 'recent'
      ? [...documents]
          .filter((d) => !q || d.title.toLowerCase().includes(q) || (d.plain_text || '').toLowerCase().includes(q))
          .sort((a, b) => new Date(b.last_opened_at || b.updated_at).getTime() - new Date(a.last_opened_at || a.updated_at).getTime())
      : documents.filter((d) =>
          q
            ? d.title.toLowerCase().includes(q) || (d.plain_text || '').toLowerCase().includes(q)
            : (d.folder_id || null) === selectedFolderId
        )
  ).filter((d) => revisionFilter === 'all' || (d.metadata?.revisionTag || '') === revisionFilter);

  const visibleDocs = [...filteredDocs].sort((a, b) => {
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    if (sortBy === 'type') return getDocTypeLabel(a).localeCompare(getDocTypeLabel(b));
    if (sortBy === 'size') return Number(b.file_size_bytes || 0) - Number(a.file_size_bytes || 0);
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });

  // Filter Links
  const visibleLinks = (
    smartView === 'trash'
      ? deletedLinks
      : smartView === 'starred'
      ? links.filter((l) => l.is_starred)
      : smartView === 'recent'
      ? [...links].sort((a, b) => new Date(b.last_opened_at || b.updated_at).getTime() - new Date(a.last_opened_at || a.updated_at).getTime())
      : links.filter((l) => (q ? true : (l.folder_id || null) === selectedFolderId))
  ).filter(
    (l) =>
      !q ||
      l.title.toLowerCase().includes(q) ||
      l.description.toLowerCase().includes(q) ||
      l.url.toLowerCase().includes(q)
  );

  // Recent quick strip on root homepage
  const showHomeStrip = smartView === 'all' && selectedFolderId === null && !q;
  const recentTop = [...documents]
    .sort((a, b) => new Date(b.last_opened_at || b.updated_at).getTime() - new Date(a.last_opened_at || a.updated_at).getTime())
    .slice(0, 4);

  const renderDocIcon = (doc: NotebookDocItem) => {
    const typeLabel = getDocTypeLabel(doc);
    if (typeLabel === 'PDF') return <FileText className="w-5 h-5 text-rose-400 shrink-0" />;
    if (typeLabel === 'Image') return <FileImage className="w-5 h-5 text-amber-400 shrink-0" />;
    if (typeLabel === 'DOCX Note') return <FileUp className="w-5 h-5 text-sky-400 shrink-0" />;
    return <FileText className="w-5 h-5 text-[#3294FF] shrink-0" />;
  };

  const handleDropZone = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUploadFiles(Array.from(e.dataTransfer.files));
    }
  };

  return (
    <div
      className="flex-1 flex flex-col min-w-0 h-full bg-[#080C13] text-[#F4F7FC] overflow-hidden relative"
      onClick={() => setOpenMenuKey(null)}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          setIsDraggingFile(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingFile(false);
      }}
      onDrop={handleDropZone}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.docx,.doc,.png,.jpg,.jpeg,.webp"
        className="hidden"
        onChange={(e) => {
          const picked = Array.from(e.target.files || []);
          if (picked.length > 0) onUploadFiles(picked);
          e.target.value = '';
        }}
      />

      {isDraggingFile && (
        <div className="absolute inset-4 z-40 rounded-2xl border-2 border-dashed border-[#3294FF] bg-[#0B1728]/90 backdrop-blur-xs flex flex-col items-center justify-center gap-2 pointer-events-none">
          <Upload className="w-10 h-10 text-[#3294FF]" />
          <div className="text-sm font-bold text-[#F4F7FC]">Drop files to add to Notebook</div>
          <div className="text-xs text-[#A6B1C2]">Supports PDF, Word (.docx), and Images (JPG, PNG, WEBP)</div>
        </div>
      )}

      {/* Top Navigation & Command Bar */}
      <header className="px-3 sm:px-5 py-3 bg-[#101319] border-b border-[#1E2D42] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {sidebarCollapsed && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="p-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-white cursor-pointer shrink-0"
              title="Open Navigation"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-white cursor-pointer shrink-0"
            title="Open Folders Menu"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>

          {/* Breadcrumbs */}
          <nav className="flex items-center gap-1 text-xs overflow-x-auto no-scrollbar">
            {breadcrumbs.map((bc, idx) => (
              <React.Fragment key={bc.id || `bc-${idx}`}>
                {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#778397] shrink-0" />}
                <button
                  type="button"
                  onClick={() => smartView === 'all' && onSelectFolder(bc.id)}
                  className={`px-2 py-1 rounded-lg whitespace-nowrap cursor-pointer ${
                    idx === breadcrumbs.length - 1
                      ? 'font-semibold text-[#F4F7FC] bg-[#172235]'
                      : 'text-[#A6B1C2] hover:text-white'
                  }`}
                >
                  {bc.label}
                </button>
              </React.Fragment>
            ))}
          </nav>
        </div>

        {/* Search, Actions, Sort & View Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#778397] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes, files, links..."
              className="pl-8 pr-3 py-1.5 w-44 sm:w-56 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC] placeholder-[#778397] outline-none focus:border-[#3294FF]"
            />
          </div>

          {smartView !== 'trash' && (
            <>
              <button
                type="button"
                onClick={onCreateNote}
                className="px-3 py-1.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>New Note</span>
              </button>

              <button
                type="button"
                onClick={onCreateFolder}
                className="px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5 text-[#3294FF]" />
                <span className="hidden sm:inline">New Folder</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#3294FF]" />
                <span className="hidden sm:inline">Upload</span>
              </button>

              <button
                type="button"
                onClick={onOpenVideoLinkModal}
                className="px-2.5 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                title="Save YouTube or Web Resource Link"
              >
                <Link2 className="w-3.5 h-3.5 text-[#3294FF]" />
                <span className="hidden md:inline">Save Link</span>
              </button>
            </>
          )}

          <select
            value={revisionFilter}
            onChange={(e) => setRevisionFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#A6B1C2] outline-none cursor-pointer"
            title="Filter by UPSC Revision Tag"
          >
            <option value="all">All Tags</option>
            <option value="Revise Soon">Tag: Revise Soon</option>
            <option value="High-Yield">Tag: High-Yield</option>
            <option value="Mastered">Tag: Mastered</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as ExplorerSortBy)}
            className="px-2.5 py-1.5 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#A6B1C2] outline-none cursor-pointer"
          >
            <option value="date">Sort: Last Modified</option>
            <option value="title">Sort: Title</option>
            <option value="type">Sort: Type</option>
            <option value="size">Sort: File Size</option>
          </select>

          <div className="flex bg-[#141B26] border border-[#293A52] rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg cursor-pointer ${viewMode === 'grid' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:text-white'}`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg cursor-pointer ${viewMode === 'list' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:text-white'}`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 custom-scrollbar">
        {/* Homepage Quick Actions & Recently Opened */}
        {showHomeStrip && (
          <div className="space-y-5">
            <div className="bg-[#111C2D] border border-[#22324A] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-base sm:text-lg font-bold text-[#F4F7FC] tracking-tight">
                  Welcome to your UPSC Study Notebook
                </h1>
                <p className="text-xs text-[#A6B1C2] mt-1">
                  Simple to write. Easy to organize. Comfortable to study.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onCreateNote}
                  className="px-3.5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5" /> Write a Note
                </button>
                <button
                  type="button"
                  onClick={onOpenDocxImport}
                  className="px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-medium text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
                >
                  <FileUp className="w-3.5 h-3.5 text-[#3294FF]" /> Import Word (.docx)
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-medium text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#3294FF]" /> Upload PDF / Image
                </button>
                {folders.length === 0 && (
                  <button
                    type="button"
                    onClick={onSeedUpscFolders}
                    className="px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#3294FF]/40 text-xs font-medium text-[#3294FF] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Setup GS 1–4 Folders
                  </button>
                )}
              </div>
            </div>

            {recentTop.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#A6B1C2]">
                  <Clock className="w-3.5 h-3.5 text-[#3294FF]" />
                  <span>Recently Opened</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                  {recentTop.map((doc) => (
                    <button
                      key={`recent-${doc.id}`}
                      type="button"
                      onClick={() => onOpenDocument(doc)}
                      className="text-left p-3.5 rounded-xl bg-[#141B26] hover:bg-[#1B293D] border border-[#22324A] hover:border-[#3294FF]/50 transition-all flex items-start gap-3 cursor-pointer"
                    >
                      <div className="p-2 rounded-lg bg-[#172235] border border-[#293A52]">
                        {renderDocIcon(doc)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#F4F7FC] truncate">{doc.title}</div>
                        <div className="text-[11px] text-[#778397] mt-0.5">
                          {getDocTypeLabel(doc)} · {formatDate(doc.last_opened_at || doc.updated_at)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Loading or Empty State */}
        {loading ? (
          <div className="py-16 text-center text-xs text-[#A6B1C2]">Loading your Notebook workspace...</div>
        ) : visibleFolders.length === 0 && visibleDocs.length === 0 && visibleLinks.length === 0 ? (
          <div className="py-14 px-6 rounded-2xl border border-dashed border-[#293A52] bg-[#111C2D]/40 text-center space-y-3">
            <Folder className="w-10 h-10 text-[#3294FF] mx-auto opacity-80" />
            <div className="text-sm font-semibold text-[#F4F7FC]">
              {smartView === 'trash'
                ? 'Recycle Bin is empty'
                : smartView === 'starred'
                ? 'No starred items yet'
                : q
                ? `No results matching "${searchQuery}"`
                : 'This folder has no notes or files yet'}
            </div>
            <p className="text-xs text-[#778397] max-w-md mx-auto">
              {smartView === 'trash'
                ? 'Deleted notes, folders, PDFs, and links appear here so you can restore them anytime.'
                : 'Create a note, drag and drop PDFs/DOCX/images here, or save educational video links.'}
            </p>
            {smartView === 'all' && !q && (
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onCreateNote}
                  className="px-3.5 py-2 rounded-xl bg-[#1677F8] text-white text-xs font-semibold cursor-pointer"
                >
                  + Create Note
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-medium text-[#F4F7FC] cursor-pointer"
                >
                  Upload PDF / DOCX / Image
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Folders Section */}
            {visibleFolders.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#778397]">
                  Folders ({visibleFolders.length})
                </div>

                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                    {visibleFolders.map((folder) => {
                      const menuKey = `f-${folder.id}`;
                      return (
                        <div
                          key={folder.id}
                          draggable={smartView !== 'trash'}
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/x-notutorr-item', JSON.stringify({ kind: 'folder', id: folder.id }));
                          }}
                          onDragOver={(e) => {
                            if (smartView !== 'trash' && e.dataTransfer.types.includes('application/x-notutorr-item')) {
                              e.preventDefault();
                            }
                          }}
                          onDrop={(e) => {
                            if (smartView === 'trash') return;
                            const raw = e.dataTransfer.getData('application/x-notutorr-item');
                            if (!raw) return;
                            e.preventDefault();
                            try {
                              const parsed = JSON.parse(raw);
                              if (parsed?.kind && parsed?.id) onDropItemIntoFolder(parsed, folder.id);
                            } catch {}
                          }}
                          onClick={() => smartView !== 'trash' && onSelectFolder(folder.id)}
                          className="group relative rounded-xl bg-[#141B26] hover:bg-[#1B293D] border border-[#22324A] hover:border-[#3294FF]/50 p-3.5 flex items-center justify-between gap-2.5 cursor-pointer transition-all"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Folder className="w-6 h-6 shrink-0" style={{ color: folder.color || '#3294FF' }} />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#F4F7FC] truncate">{folder.name}</div>
                              <div className="text-[11px] text-[#778397]">
                                Folder · {formatDate(folder.updated_at)}
                              </div>
                            </div>
                          </div>

                          {smartView === 'trash' ? (
                            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => onRestoreFolder(folder)}
                                className="px-2 py-1 rounded-lg bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" /> Restore
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteFolder(folder, true)}
                                className="px-2 py-1 rounded-lg bg-rose-600/20 text-rose-300 border border-rose-500/40 text-[10px] font-semibold cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => onToggleStarFolder(folder)}
                                className={`p-1 rounded-lg hover:bg-[#22344D] cursor-pointer ${folder.is_starred ? 'text-amber-400' : 'text-[#778397] opacity-0 group-hover:opacity-100'}`}
                                title="Favorite"
                              >
                                <Star className="w-3.5 h-3.5" fill={folder.is_starred ? 'currentColor' : 'none'} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setOpenMenuKey((k) => (k === menuKey ? null : menuKey))}
                                className="p-1 rounded-lg hover:bg-[#22344D] text-[#A6B1C2] cursor-pointer"
                                title="More Actions"
                              >
                                <MoreVertical className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}

                          {openMenuKey === menuKey && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-2 top-11 z-40 w-40 bg-[#141B26] border border-[#293A52] rounded-xl shadow-2xl py-1 text-xs"
                            >
                              <button type="button" onClick={() => { setOpenMenuKey(null); onSelectFolder(folder.id); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer">
                                <Folder className="w-3.5 h-3.5 text-[#3294FF]" /> Open
                              </button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onRenameFolder(folder); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer">
                                <Edit3 className="w-3.5 h-3.5 text-[#A6B1C2]" /> Rename
                              </button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onDuplicateFolder(folder); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer">
                                <Copy className="w-3.5 h-3.5 text-[#A6B1C2]" /> Duplicate
                              </button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onMoveItem('folder', folder); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer">
                                <FolderInput className="w-3.5 h-3.5 text-[#A6B1C2]" /> Move
                              </button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onToggleStarFolder(folder); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer">
                                <Star className="w-3.5 h-3.5 text-amber-400" /> {folder.is_starred ? 'Unstar' : 'Star'}
                              </button>
                              <div className="my-1 border-t border-[#1E2D42]" />
                              <button type="button" onClick={() => { setOpenMenuKey(null); onDeleteFolder(folder, false); }} className="w-full px-3 py-1.5 hover:bg-rose-500/15 text-rose-400 flex items-center gap-2 text-left cursor-pointer">
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#22324A] bg-[#141B26] divide-y divide-[#1E2D42]">
                    {visibleFolders.map((folder) => (
                      <div
                        key={folder.id}
                        onClick={() => smartView !== 'trash' && onSelectFolder(folder.id)}
                        className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#1B293D] cursor-pointer text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <Folder className="w-4 h-4 shrink-0" style={{ color: folder.color || '#3294FF' }} />
                          <span className="font-semibold text-[#F4F7FC] truncate">{folder.name}</span>
                        </div>
                        <span className="hidden sm:inline text-[11px] text-[#778397] w-24">Folder</span>
                        <span className="hidden md:inline text-[11px] text-[#778397] w-28">{formatDate(folder.updated_at)}</span>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          {smartView === 'trash' ? (
                            <>
                              <button type="button" onClick={() => onRestoreFolder(folder)} className="px-2 py-1 rounded bg-emerald-600/20 text-emerald-300 text-[11px] cursor-pointer">Restore</button>
                              <button type="button" onClick={() => onDeleteFolder(folder, true)} className="px-2 py-1 rounded bg-rose-600/20 text-rose-300 text-[11px] cursor-pointer">Delete</button>
                            </>
                          ) : (
                            <>
                              <button type="button" onClick={() => onRenameFolder(folder)} className="p-1.5 rounded-lg hover:bg-[#22344D] text-[#A6B1C2] cursor-pointer" title="Rename"><Edit3 className="w-3.5 h-3.5" /></button>
                              <button type="button" onClick={() => onDeleteFolder(folder, false)} className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400 cursor-pointer" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Notes, PDFs & Uploaded Files */}
            {visibleDocs.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#778397]">
                  Notes & Documents ({visibleDocs.length})
                </div>

                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {visibleDocs.map((doc) => {
                      const menuKey = `d-${doc.id}`;
                      const typeLabel = getDocTypeLabel(doc);
                      return (
                        <div
                          key={doc.id}
                          draggable={smartView !== 'trash'}
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/x-notutorr-item', JSON.stringify({ kind: 'document', id: doc.id }));
                          }}
                          onClick={() => smartView !== 'trash' && onOpenDocument(doc)}
                          className="group relative rounded-xl bg-[#141B26] hover:bg-[#1B293D] border border-[#22324A] hover:border-[#3294FF]/50 p-4 flex flex-col justify-between gap-3 cursor-pointer transition-all"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="p-2 rounded-xl bg-[#172235] border border-[#293A52]">
                              {renderDocIcon(doc)}
                            </div>
                            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                              {smartView !== 'trash' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => onToggleStarDocument(doc)}
                                    className={`p-1 rounded-lg hover:bg-[#22344D] cursor-pointer ${doc.is_starred ? 'text-amber-400' : 'text-[#778397] opacity-0 group-hover:opacity-100'}`}
                                    title="Star"
                                  >
                                    <Star className="w-3.5 h-3.5" fill={doc.is_starred ? 'currentColor' : 'none'} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setOpenMenuKey((k) => (k === menuKey ? null : menuKey))}
                                    className="p-1 rounded-lg hover:bg-[#22344D] text-[#A6B1C2] cursor-pointer"
                                    title="More Actions"
                                  >
                                    <MoreVertical className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="min-w-0 space-y-1">
                            <h4 className="text-xs font-semibold text-[#F4F7FC] truncate">{doc.title}</h4>
                            {doc.plain_text && typeLabel === 'Note' && (
                              <p className="text-[11px] text-[#778397] line-clamp-2">{doc.plain_text}</p>
                            )}
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-[#778397] pt-2 border-t border-[#1E2D42]">
                            <span className="px-2 py-0.5 rounded-md bg-[#172235] text-[#A6B1C2] font-semibold">
                              {typeLabel}
                            </span>
                            <span>{formatDate(doc.updated_at)}</span>
                          </div>

                          {smartView === 'trash' && (
                            <div className="flex gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => onRestoreDocument(doc)} className="flex-1 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer">
                                <RotateCcw className="w-3 h-3" /> Restore
                              </button>
                              <button type="button" onClick={() => onDeleteDocument(doc, true)} className="px-3 py-1.5 rounded-lg bg-rose-600/20 text-rose-300 border border-rose-500/40 text-[11px] font-semibold cursor-pointer">
                                Delete
                              </button>
                            </div>
                          )}

                          {openMenuKey === menuKey && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-3 top-11 z-40 w-44 bg-[#141B26] border border-[#293A52] rounded-xl shadow-2xl py-1 text-xs"
                            >
                              <button type="button" onClick={() => { setOpenMenuKey(null); onOpenDocument(doc); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer">
                                <FileText className="w-3.5 h-3.5 text-[#3294FF]" /> Open
                              </button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onRenameDocument(doc); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer">
                                <Edit3 className="w-3.5 h-3.5 text-[#A6B1C2]" /> Rename
                              </button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onDuplicateDocument(doc); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer">
                                <Copy className="w-3.5 h-3.5 text-[#A6B1C2]" /> Duplicate
                              </button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onMoveItem('document', doc); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer">
                                <FolderInput className="w-3.5 h-3.5 text-[#A6B1C2]" /> Move
                              </button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onDownloadDocument(doc); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer">
                                <Download className="w-3.5 h-3.5 text-[#A6B1C2]" /> Download
                              </button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onToggleStarDocument(doc); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer">
                                <Star className="w-3.5 h-3.5 text-amber-400" /> {doc.is_starred ? 'Unstar' : 'Star'}
                              </button>
                              <div className="my-1 border-t border-[#1E2D42]" />
                              <button type="button" onClick={() => { setOpenMenuKey(null); onDeleteDocument(doc, false); }} className="w-full px-3 py-1.5 hover:bg-rose-500/15 text-rose-400 flex items-center gap-2 text-left cursor-pointer">
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#22324A] bg-[#141B26] divide-y divide-[#1E2D42]">
                    {visibleDocs.map((doc) => {
                      const menuKey = `dl-${doc.id}`;
                      const typeLabel = getDocTypeLabel(doc);
                      return (
                        <div
                          key={doc.id}
                          draggable={smartView !== 'trash'}
                          onDragStart={(e) => e.dataTransfer.setData('application/x-notutorr-item', JSON.stringify({ kind: 'document', id: doc.id }))}
                          onClick={() => smartView !== 'trash' && onOpenDocument(doc)}
                          className="relative px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#1B293D] cursor-pointer text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {renderDocIcon(doc)}
                            <span className="font-semibold text-[#F4F7FC] truncate">{doc.title}</span>
                          </div>
                          <span className="hidden sm:inline px-2 py-0.5 rounded bg-[#172235] text-[10px] font-semibold text-[#A6B1C2] w-24 text-center">
                            {typeLabel}
                          </span>
                          <span className="hidden md:inline text-[11px] text-[#778397] w-28 text-right">
                            {formatDate(doc.updated_at)}
                          </span>
                          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                            {smartView === 'trash' ? (
                              <>
                                <button type="button" onClick={() => onRestoreDocument(doc)} className="px-2 py-1 rounded bg-emerald-600/20 text-emerald-300 text-[11px] cursor-pointer">Restore</button>
                                <button type="button" onClick={() => onDeleteDocument(doc, true)} className="px-2 py-1 rounded bg-rose-600/20 text-rose-300 text-[11px] cursor-pointer">Delete</button>
                              </>
                            ) : (
                              <>
                                <button type="button" onClick={() => onToggleStarDocument(doc)} className={`p-1.5 rounded-lg hover:bg-[#22344D] cursor-pointer ${doc.is_starred ? 'text-amber-400' : 'text-[#778397]'}`}>
                                  <Star className="w-3.5 h-3.5" fill={doc.is_starred ? 'currentColor' : 'none'} />
                                </button>
                                <button type="button" onClick={() => setOpenMenuKey((k) => (k === menuKey ? null : menuKey))} className="p-1.5 rounded-lg hover:bg-[#22344D] text-[#A6B1C2] cursor-pointer">
                                  <MoreVertical className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>

                          {openMenuKey === menuKey && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-4 top-10 z-40 w-44 bg-[#141B26] border border-[#293A52] rounded-xl shadow-2xl py-1 text-xs"
                            >
                              <button type="button" onClick={() => { setOpenMenuKey(null); onOpenDocument(doc); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer"><FileText className="w-3.5 h-3.5 text-[#3294FF]" /> Open</button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onRenameDocument(doc); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer"><Edit3 className="w-3.5 h-3.5" /> Rename</button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onDuplicateDocument(doc); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer"><Copy className="w-3.5 h-3.5" /> Duplicate</button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onMoveItem('document', doc); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer"><FolderInput className="w-3.5 h-3.5" /> Move</button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onDownloadDocument(doc); }} className="w-full px-3 py-1.5 hover:bg-[#1B293D] flex items-center gap-2 text-left cursor-pointer"><Download className="w-3.5 h-3.5" /> Download</button>
                              <button type="button" onClick={() => { setOpenMenuKey(null); onDeleteDocument(doc, false); }} className="w-full px-3 py-1.5 hover:bg-rose-500/15 text-rose-400 flex items-center gap-2 text-left cursor-pointer"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Saved Video & Web Resource Links */}
            {visibleLinks.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#778397]">
                  Saved Video & Study Links ({visibleLinks.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {visibleLinks.map((lnk) => (
                    <div
                      key={lnk.id}
                      onClick={() => smartView !== 'trash' && onOpenLink(lnk)}
                      className="rounded-xl bg-[#141B26] hover:bg-[#1B293D] border border-[#22324A] hover:border-[#3294FF]/50 p-3.5 flex flex-col justify-between gap-2.5 cursor-pointer transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-[#172235] border border-[#293A52] shrink-0">
                          {lnk.platform === 'youtube' ? (
                            <PlayCircle className="w-5 h-5 text-rose-400" />
                          ) : (
                            <Globe className="w-5 h-5 text-[#3294FF]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-[#F4F7FC] truncate">{lnk.title}</div>
                          {lnk.description && (
                            <div className="text-[11px] text-[#778397] line-clamp-2 mt-0.5">{lnk.description}</div>
                          )}
                          <div className="text-[10px] text-[#3294FF] truncate mt-1 flex items-center gap-1">
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{lnk.url}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#1E2D42] text-[10px] text-[#778397]" onClick={(e) => e.stopPropagation()}>
                        <span className="uppercase font-semibold text-[#A6B1C2]">{lnk.platform}</span>
                        {smartView === 'trash' ? (
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => onRestoreLink(lnk)} className="px-2 py-1 rounded bg-emerald-600/20 text-emerald-300 font-semibold cursor-pointer">Restore</button>
                            <button type="button" onClick={() => onDeleteLink(lnk, true)} className="px-2 py-1 rounded bg-rose-600/20 text-rose-300 font-semibold cursor-pointer">Delete</button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => onToggleStarLink(lnk)} className={`p-1 rounded hover:bg-[#22344D] cursor-pointer ${lnk.is_starred ? 'text-amber-400' : 'text-[#778397]'}`}>
                              <Star className="w-3.5 h-3.5" fill={lnk.is_starred ? 'currentColor' : 'none'} />
                            </button>
                            <button type="button" onClick={() => onDeleteLink(lnk, false)} className="p-1 rounded hover:bg-rose-500/15 text-rose-400 cursor-pointer" title="Delete Link">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
