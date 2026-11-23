import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  FolderPlus,
  FileUp,
  Clock,
  Star,
  FileText,
  Folder,
  Download,
  Trash2,
  ChevronRight,
  ChevronDown,
  MoreVertical,
  PanelLeftClose,
  PanelLeft,
  Edit2,
  Copy,
  PlusCircle,
  X,
} from 'lucide-react';
import {
  NotebookFolder,
  NotebookPage,
  NotebookViewSection,
} from '../../types/notebook';

interface NotebookSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeSection: NotebookViewSection;
  onSelectSection: (section: NotebookViewSection) => void;
  folders: NotebookFolder[];
  pages: NotebookPage[];
  activePageId: string | null;
  selectedFolderId: string | null;
  onSelectPage: (pageId: string) => void;
  onSelectFolder: (folderId: string | null) => void;
  onCreatePage: (folderId?: string | null) => void;
  onCreateFolder: (parentFolderId?: string | null) => void;
  onRenameFolder: (folder: NotebookFolder) => void;
  onDeleteFolder: (folderId: string) => void;
  onImportFiles: () => void;
  onMovePage: (pageId: string, folderId: string | null) => void;
}

export const NotebookSidebar: React.FC<NotebookSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  activeSection,
  onSelectSection,
  folders,
  pages,
  activePageId,
  selectedFolderId,
  onSelectPage,
  onSelectFolder,
  onCreatePage,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onImportFiles,
  onMovePage,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
  const [activeMenuFolderId, setActiveMenuFolderId] = useState<string | null>(null);

  const toggleFolderExpand = (folderId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setExpandedFolders((prev) => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  // Counts
  const activePages = pages.filter((p) => !p.isTrash);
  const trashPages = pages.filter((p) => p.isTrash);
  const starredPages = activePages.filter((p) => p.isFavorite);
  const importedPages = activePages.filter((p) => p.importedSource || p.fileAttachmentsCount);

  // Filtered pages when searching
  const searchedPages = searchQuery.trim()
    ? activePages.filter((p) =>
        p.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : [];

  // Folder context menu click outside
  React.useEffect(() => {
    const handleClick = () => setActiveMenuFolderId(null);
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  if (collapsed) {
    return (
      <div className="w-12 h-full bg-[#FAFBFD] border-r border-[#E2E8F0] flex flex-col items-center py-3 select-none shrink-0 z-20">
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Expand notebook sidebar"
          className="p-2 rounded-xl hover:bg-slate-200/70 text-slate-600 transition-colors cursor-pointer"
        >
          <PanelLeft className="w-4 h-4" />
        </button>
        <div className="h-4" />
        <button
          type="button"
          onClick={() => onCreatePage()}
          title="New Document"
          className="p-2 rounded-xl bg-[#2563EB] text-white hover:bg-blue-700 shadow-xs cursor-pointer mb-2"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // Recursive folder tree component
  const renderFolderTree = (parentId: string | null = null, depth: number = 0) => {
    const childFolders = folders.filter((f) => f.parentFolderId === parentId);
    if (childFolders.length === 0) return null;

    return (
      <div className={`space-y-0.5 ${depth > 0 ? 'pl-3 border-l border-slate-200/60 ml-2 mt-0.5' : ''}`}>
        {childFolders.map((folder) => {
          const isExpanded = expandedFolders[folder.id] || false;
          const folderPages = activePages.filter((p) => p.folderId === folder.id);
          const hasChildren =
            folders.some((f) => f.parentFolderId === folder.id) || folderPages.length > 0;
          const isSelected = selectedFolderId === folder.id && activeSection === 'folders';

          return (
            <div key={folder.id} className="space-y-0.5">
              <div
                onClick={() => {
                  onSelectFolder(folder.id);
                  onSelectSection('folders');
                  toggleFolderExpand(folder.id);
                }}
                className={`group flex items-center justify-between px-2 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50 text-[#2563EB] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <button
                    type="button"
                    onClick={(e) => toggleFolderExpand(folder.id, e)}
                    className="p-0.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <span className="text-sm shrink-0">{folder.icon || '📁'}</span>
                  <span className="truncate">{folder.name}</span>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCreatePage(folder.id);
                    }}
                    title="Add note in folder"
                    className="p-1 hover:bg-slate-200/80 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuFolderId(activeMenuFolderId === folder.id ? null : folder.id);
                      }}
                      className="p-1 hover:bg-slate-200/80 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <MoreVertical className="w-3 h-3" />
                    </button>

                    {activeMenuFolderId === folder.id && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-0 top-full mt-1 w-40 bg-white border border-slate-200 rounded-xl shadow-lg p-1 z-50 text-xs text-slate-700"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onCreateFolder(folder.id);
                            setActiveMenuFolderId(null);
                          }}
                          className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                        >
                          <FolderPlus className="w-3.5 h-3.5 text-slate-400" /> New Subfolder
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onRenameFolder(folder);
                            setActiveMenuFolderId(null);
                          }}
                          className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-slate-400" /> Rename
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteFolder(folder.id);
                            setActiveMenuFolderId(null);
                          }}
                          className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-red-50 text-red-600 flex items-center gap-2 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Subfolder and contained documents */}
              {isExpanded && (
                <div className="space-y-0.5">
                  {/* Contained documents */}
                  {folderPages.map((page) => (
                    <div
                      key={page.id}
                      onClick={() => {
                        onSelectPage(page.id);
                        onSelectSection('editor');
                      }}
                      className={`flex items-center gap-2 pl-7 pr-2 py-1 rounded-xl text-xs transition-colors cursor-pointer truncate ${
                        activePageId === page.id && activeSection === 'editor'
                          ? 'bg-blue-50 text-[#2563EB] font-semibold'
                          : 'text-slate-600 hover:bg-slate-100/70'
                      }`}
                    >
                      <span className="text-xs shrink-0">{page.icon || '📄'}</span>
                      <span className="truncate">{page.title || 'Untitled Document'}</span>
                    </div>
                  ))}

                  {/* Child folders */}
                  {renderFolderTree(folder.id, depth + 1)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <aside className="w-60 h-full bg-[#FAFBFD] border-r border-[#E2E8F0] flex flex-col select-none shrink-0 z-20 animate-in slide-in-from-left duration-200">
      {/* Header */}
      <div className="p-3 border-b border-[#F1F5F9] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm text-[#0F172A] tracking-tight">Notebook</span>
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Collapse sidebar"
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer transition-colors"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* Search Field */}
      <div className="p-2 border-b border-[#F1F5F9]">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-7 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Primary Action Buttons (Section 3.A: New, New Folder, Import Files) */}
      <div className="p-2 space-y-1 border-b border-[#F1F5F9]">
        <button
          type="button"
          onClick={() => onCreatePage()}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>New Document</span>
        </button>

        <div className="grid grid-cols-2 gap-1 pt-0.5">
          <button
            type="button"
            onClick={() => onCreateFolder(null)}
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 shadow-2xs transition-colors cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5 text-slate-500" />
            <span>New Folder</span>
          </button>
          <button
            type="button"
            onClick={onImportFiles}
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 shadow-2xs transition-colors cursor-pointer"
          >
            <FileUp className="w-3.5 h-3.5 text-slate-500" />
            <span>Import</span>
          </button>
        </div>
      </div>

      {/* Navigation & Library Items */}
      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {/* Search Results if active */}
        {searchQuery.trim() ? (
          <div>
            <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Search Results ({searchedPages.length})
            </div>
            {searchedPages.length === 0 ? (
              <div className="p-3 text-center text-xs text-slate-400">No documents found</div>
            ) : (
              <div className="space-y-0.5">
                {searchedPages.map((page) => (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => {
                      onSelectPage(page.id);
                      onSelectSection('editor');
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs text-left text-slate-700 hover:bg-blue-50 hover:text-[#2563EB] transition-colors cursor-pointer truncate"
                  >
                    <span>{page.icon || '📄'}</span>
                    <span className="truncate">{page.title || 'Untitled Document'}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Library Core Views */}
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => onSelectSection('recent')}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                  activeSection === 'recent'
                    ? 'bg-blue-50 text-[#2563EB] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Recent</span>
                </div>
                <span className="text-[11px] text-slate-400">{activePages.length}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectSection('starred')}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                  activeSection === 'starred'
                    ? 'bg-blue-50 text-[#2563EB] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Star className="w-3.5 h-3.5 text-amber-500" />
                  <span>Starred</span>
                </div>
                <span className="text-[11px] text-slate-400">{starredPages.length}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectSection('all_documents')}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                  activeSection === 'all_documents'
                    ? 'bg-blue-50 text-[#2563EB] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>All Documents</span>
                </div>
                <span className="text-[11px] text-slate-400">{activePages.length}</span>
              </button>
            </div>

            {/* My Folders Section */}
            <div className="pt-2">
              <div className="flex items-center justify-between px-2 py-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  My Folders
                </span>
                <button
                  type="button"
                  onClick={() => onCreateFolder(null)}
                  title="Create folder"
                  className="p-0.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              {folders.length === 0 ? (
                <div className="px-2 py-3 text-center text-xs text-slate-400 space-y-1">
                  <p className="text-[11px]">No folders yet</p>
                  <button
                    type="button"
                    onClick={() => onCreateFolder(null)}
                    className="text-[#2563EB] hover:underline font-medium text-[11px] cursor-pointer"
                  >
                    + Create a folder
                  </button>
                </div>
              ) : (
                renderFolderTree(null, 0)
              )}
            </div>

            {/* Imported Files & Trash */}
            <div className="pt-2 border-t border-slate-100 space-y-0.5">
              <button
                type="button"
                onClick={() => onSelectSection('imported_files')}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                  activeSection === 'imported_files'
                    ? 'bg-blue-50 text-[#2563EB] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Download className="w-3.5 h-3.5 text-slate-400" />
                  <span>Imported Files</span>
                </div>
                <span className="text-[11px] text-slate-400">{importedPages.length}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectSection('trash')}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                  activeSection === 'trash'
                    ? 'bg-red-50 text-red-600 font-semibold'
                    : 'text-slate-700 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Trash2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-red-500" />
                  <span>Trash</span>
                </div>
                <span className="text-[11px] text-slate-400">{trashPages.length}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
