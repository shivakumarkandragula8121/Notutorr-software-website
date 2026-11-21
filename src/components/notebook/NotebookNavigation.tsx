import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Search,
  Folder,
  FolderPlus,
  FileText,
  Star,
  Clock,
  Pin,
  RotateCcw,
  Layers,
  Users,
  Trash2,
  MoreVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Edit2,
  Copy,
  BookOpen,
} from 'lucide-react';
import { NotebookFolder, NotebookPage, NotebookViewSection } from '../../types/notebook';

interface NotebookNavigationProps {
  folders: NotebookFolder[];
  pages: NotebookPage[];
  activePageId: string | null;
  activeSection: NotebookViewSection;
  selectedFolderId: string | null;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelectSection: (section: NotebookViewSection) => void;
  onSelectFolder: (folderId: string | null) => void;
  onSelectPage: (pageId: string) => void;
  onCreatePage: (folderId?: string | null) => void;
  onCreateFolder: (parentFolderId?: string | null) => void;
  onRenameFolder: (folder: NotebookFolder) => void;
  onDuplicateFolder: (folderId: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onOpenSearch: () => void;
  onOpenStudyResources: () => void;
  onOpenRevisionCentre: () => void;
}

export const NotebookNavigation: React.FC<NotebookNavigationProps> = ({
  folders,
  pages,
  activePageId,
  activeSection,
  selectedFolderId,
  collapsed,
  onToggleCollapse,
  onSelectSection,
  onSelectFolder,
  onSelectPage,
  onCreatePage,
  onCreateFolder,
  onRenameFolder,
  onDuplicateFolder,
  onDeleteFolder,
  onOpenSearch,
  onOpenStudyResources,
  onOpenRevisionCentre,
}) => {
  // Expanded folders state (default expand UPSC CSE 2027 and GS 2)
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    'folder-upsc-2027': true,
    'folder-gs2': true,
  });

  // Top Add menu toggle
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);

  // Folder context menu state
  const [activeContextMenuFolderId, setActiveContextMenuFolderId] = useState<string | null>(null);

  const toggleFolder = (folderId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setExpandedFolders((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }));
  };

  const activePages = pages.filter((p) => !p.isTrash);
  const favoritePages = activePages.filter((p) => p.isFavorite);
  const pinnedPages = activePages.filter((p) => p.isPinned);
  const trashPages = pages.filter((p) => p.isTrash);

  // 1. Collapsed Rail View
  if (collapsed) {
    return (
      <div className="w-14 border-r border-[#E8EDF3] bg-[#FFFFFF] flex flex-col items-center py-3 select-none h-full shrink-0">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="p-2 rounded-xl hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#172033] transition-colors cursor-pointer"
          title="Expand Notebook Sidebar"
          aria-label="Expand Notebook Sidebar"
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>

        <div className="w-6 h-px bg-[#E8EDF3] my-3" />

        <button
          type="button"
          onClick={onOpenSearch}
          className="p-2 rounded-xl hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#172033] transition-colors cursor-pointer mb-1.5"
          title="Search notes (⌘K)"
        >
          <Search className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onCreatePage()}
          className="p-2 rounded-xl hover:bg-blue-50 text-[#2563EB] transition-colors cursor-pointer mb-1.5"
          title="New Note"
        >
          <Plus className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('landing')}
          className={`p-2 rounded-xl transition-colors cursor-pointer mb-1.5 ${
            activeSection === 'landing'
              ? 'bg-blue-50 text-[#2563EB]'
              : 'hover:bg-[#F8FAFC] text-[#64748B]'
          }`}
          title="Notebook Home"
        >
          <BookOpen className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onOpenRevisionCentre}
          className="p-2 rounded-xl hover:bg-emerald-50 text-emerald-600 transition-colors cursor-pointer mb-1.5"
          title="Revision Centre"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onOpenStudyResources}
          className="p-2 rounded-xl hover:bg-indigo-50 text-indigo-600 transition-colors cursor-pointer"
          title="Study Resources"
        >
          <Layers className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // Helper for recursive folder rendering
  const renderFolderItem = (folder: NotebookFolder, depth = 0) => {
    const isExpanded = expandedFolders[folder.id];
    const isSelected = selectedFolderId === folder.id && activeSection === 'folders';
    const subfolders = folders.filter((f) => f.parentFolderId === folder.id);
    const folderPages = activePages.filter((p) => p.folderId === folder.id);
    const hasChildren = subfolders.length > 0 || folderPages.length > 0;
    const isMenuOpen = activeContextMenuFolderId === folder.id;

    return (
      <div key={folder.id} className="space-y-0.5 select-none relative">
        <div
          onClick={() => {
            onSelectFolder(folder.id);
            if (!isExpanded && hasChildren) {
              toggleFolder(folder.id);
            }
          }}
          style={{ paddingLeft: `${depth * 14 + 10}px` }}
          className={`group flex items-center justify-between py-1.5 pr-2 rounded-xl text-xs cursor-pointer transition-colors ${
            isSelected
              ? 'bg-blue-50 text-[#2563EB] font-semibold'
              : 'text-[#475569] hover:bg-slate-50 hover:text-[#172033]'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={(e) => toggleFolder(folder.id, e)}
              className="p-0.5 rounded hover:bg-slate-200/60 text-slate-400 transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>

            {/* Folder Icon in Soft Amber */}
            <span className="text-amber-500 shrink-0 text-sm">
              {folder.icon || <Folder className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />}
            </span>

            <span className="truncate text-xs">{folder.name}</span>
          </div>

          {/* Right Action Icons & Context Menu Trigger */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-400 group-hover:hidden">
              {folderPages.length > 0 ? folderPages.length : ''}
            </span>

            <div className="hidden group-hover:flex items-center gap-0.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCreatePage(folder.id);
                }}
                className="p-1 rounded hover:bg-blue-50 text-slate-500 hover:text-[#173B70]"
                title="Add Note to this folder"
              >
                <Plus className="w-3 h-3" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm?.(`Are you sure you want to delete folder "${folder.name}"?`) ?? true) {
                    onDeleteFolder(folder.id);
                  }
                }}
                className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-600"
                title="Delete this folder"
              >
                <Trash2 className="w-3 h-3" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveContextMenuFolderId(isMenuOpen ? null : folder.id);
                }}
                className="p-1 rounded hover:bg-slate-200/70 text-slate-500"
                title="More folder options"
              >
                <MoreVertical className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Folder Context Menu Popover */}
        {isMenuOpen && (
          <div
            className="absolute right-2 top-7 z-30 bg-white rounded-xl shadow-lg border border-[#E8EDF3] py-1 w-44 text-xs animate-in fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setActiveContextMenuFolderId(null);
                onCreatePage(folder.id);
              }}
              className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
            >
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>New Note</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveContextMenuFolderId(null);
                onCreateFolder(folder.id);
              }}
              className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
            >
              <FolderPlus className="w-3.5 h-3.5 text-slate-400" />
              <span>New Subfolder</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveContextMenuFolderId(null);
                onRenameFolder(folder);
              }}
              className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
            >
              <Edit2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Rename</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveContextMenuFolderId(null);
                onDuplicateFolder(folder.id);
              }}
              className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
            >
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Duplicate</span>
            </button>
            <div className="h-px bg-[#E8EDF3] my-1" />
            <button
              type="button"
              onClick={() => {
                setActiveContextMenuFolderId(null);
                onDeleteFolder(folder.id);
              }}
              className="w-full px-3 py-1.5 text-left text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Folder</span>
            </button>
          </div>
        )}

        {/* Children (Subfolders & Notes) */}
        {isExpanded && (
          <div className="space-y-0.5">
            {subfolders.map((sf) => renderFolderItem(sf, depth + 1))}
            {folderPages.map((p) => {
              const isPageActive = activePageId === p.id && activeSection === 'editor';
              return (
                <div
                  key={p.id}
                  onClick={() => onSelectPage(p.id)}
                  style={{ paddingLeft: `${(depth + 1) * 14 + 18}px` }}
                  className={`flex items-center justify-between py-1.5 pr-2 rounded-xl text-xs cursor-pointer transition-colors ${
                    isPageActive
                      ? 'bg-blue-100/70 text-[#2563EB] font-semibold'
                      : 'text-[#475569] hover:bg-slate-50 hover:text-[#172033]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs shrink-0">{p.icon || '📄'}</span>
                    <span className="truncate">{p.title}</span>
                  </div>
                  {p.isFavorite && (
                    <Star className="w-3 h-3 fill-amber-400 text-amber-500 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const rootFolders = folders.filter((f) => f.parentFolderId === null);

  return (
    <aside className="w-64 sm:w-72 border-r border-[#E8EDF3] bg-[#FFFFFF] flex flex-col h-full shrink-0 select-none">
      {/* 1. Header with Notebook title & book icon, (+) button, collapse */}
      <div className="h-12 border-b border-[#E8EDF3] px-3.5 flex items-center justify-between shrink-0 bg-[#FAFBFD]">
        <button
          type="button"
          onClick={() => onSelectSection('landing')}
          className="flex items-center gap-2 text-xs font-bold text-[#172033] hover:text-[#2563EB] transition-colors cursor-pointer"
        >
          <BookOpen className="w-4 h-4 text-[#2563EB]" />
          <span>Notebook</span>
        </button>

        <div className="flex items-center gap-1 relative">
          <button
            type="button"
            onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
            className="p-1 rounded-lg hover:bg-blue-50 text-[#2563EB] transition-colors cursor-pointer"
            title="Create new Note or Folder"
          >
            <Plus className="w-4 h-4" />
          </button>

          {/* Add Dropdown */}
          {isAddMenuOpen && (
            <div className="absolute right-6 top-8 z-30 bg-white rounded-xl shadow-lg border border-[#E8EDF3] py-1 w-36 text-xs animate-in fade-in">
              <button
                type="button"
                onClick={() => {
                  setIsAddMenuOpen(false);
                  onCreatePage();
                }}
                className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
              >
                <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>New Note</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAddMenuOpen(false);
                  onCreateFolder();
                }}
                className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
              >
                <FolderPlus className="w-3.5 h-3.5 text-amber-500" />
                <span>New Folder</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Search Field & Action Buttons */}
      <div className="p-2.5 border-b border-[#E8EDF3] space-y-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full px-3 py-1.5 bg-[#FAFBFD] hover:bg-slate-100 border border-[#E8EDF3] rounded-xl text-xs text-[#64748B] flex items-center justify-between transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#173B70] transition-colors" />
            <span className="text-[11px]">Search notes & folders...</span>
          </div>
          <kbd className="px-1.5 py-0.2 bg-white border border-slate-200 rounded text-[10px] text-slate-400 font-mono">
            /
          </kbd>
        </button>

        {/* Quick Add Buttons: + Add Folder & + New Note */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onCreateFolder(null)}
            className="w-full py-1.5 px-2 rounded-lg bg-[#EDF3FA] hover:bg-[#DCE7F5] text-[#173B70] text-xs font-semibold flex items-center justify-center gap-1.5 border border-[#BFDBFE] transition-colors cursor-pointer shadow-2xs"
            title="Create a new folder"
          >
            <FolderPlus className="w-3.5 h-3.5 text-[#315F96]" />
            <span>+ Add Folder</span>
          </button>
          <button
            type="button"
            onClick={() => onCreatePage(null)}
            className="w-full py-1.5 px-2 rounded-lg bg-[#173B70] hover:bg-[#122e57] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            title="Create a new note"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ New Note</span>
          </button>
        </div>
      </div>

      {/* 3. Navigation Sections */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-5">
        {/* SECTION A: Personal Library */}
        <div className="space-y-0.5">
          <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Personal Library
          </div>

          <button
            type="button"
            onClick={() => onSelectSection('all_notes')}
            className={`w-full px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
              activeSection === 'all_notes'
                ? 'bg-blue-50 text-[#2563EB] font-semibold'
                : 'text-[#475569] hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>All Notes</span>
            </div>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
              {activePages.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('favorites')}
            className={`w-full px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
              activeSection === 'favorites'
                ? 'bg-blue-50 text-[#2563EB] font-semibold'
                : 'text-[#475569] hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              <span>Favourites</span>
            </div>
            {favoritePages.length > 0 && (
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
                {favoritePages.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('recent')}
            className={`w-full px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
              activeSection === 'recent'
                ? 'bg-blue-50 text-[#2563EB] font-semibold'
                : 'text-[#475569] hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>Recent Notes</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('pinned')}
            className={`w-full px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
              activeSection === 'pinned'
                ? 'bg-blue-50 text-[#2563EB] font-semibold'
                : 'text-[#475569] hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Pin className="w-3.5 h-3.5 text-indigo-500" />
              <span>Pinned Notes</span>
            </div>
            {pinnedPages.length > 0 && (
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
                {pinnedPages.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenRevisionCentre}
            className="w-full px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer text-[#475569] hover:bg-slate-50"
          >
            <div className="flex items-center gap-2">
              <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
              <span>Revision Centre</span>
            </div>
            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700">
              72%
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenStudyResources}
            className="w-full px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer text-[#475569] hover:bg-slate-50"
          >
            <div className="flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>Study Resources</span>
            </div>
            <span className="text-[10px] text-slate-400">PDFs & Docs</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('shared')}
            className={`w-full px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
              activeSection === 'shared'
                ? 'bg-blue-50 text-[#2563EB] font-semibold'
                : 'text-[#475569] hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>Shared with Me</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('trash')}
            className={`w-full px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
              activeSection === 'trash'
                ? 'bg-red-50 text-red-600 font-semibold'
                : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
            }`}
          >
            <div className="flex items-center gap-2">
              <Trash2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Trash</span>
            </div>
            {trashPages.length > 0 && (
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-500">
                {trashPages.length}
              </span>
            )}
          </button>
        </div>

        {/* SECTION B: My Workspace */}
        <div className="space-y-1">
          <div className="px-2.5 py-1 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            <span>My Workspace</span>
            <button
              type="button"
              onClick={() => onCreateFolder(null)}
              className="p-0.5 rounded hover:bg-slate-100 text-slate-400 hover:text-[#2563EB] transition-colors"
              title="Add Custom Root Folder"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-0.5">
            {rootFolders.map((folder) => renderFolderItem(folder, 0))}
          </div>
        </div>
      </div>
    </aside>
  );
};
