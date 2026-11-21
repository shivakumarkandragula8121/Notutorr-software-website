import React, { useState, useEffect } from 'react';
import {
  NotebookFolder,
  NotebookPage,
  NotebookBlock,
  NotebookViewSection,
  NotebookRevision,
  StudyResourceItem,
  RevisionStatus,
} from '../../types/notebook';
import { notebookStorage } from '../../services/notebookStorage';
import { parseDocumentToBlocks } from '../../services/DocxImporter';
import { NotebookNavigation } from './NotebookNavigation';
import { NotebookToolbar } from './NotebookToolbar';
import { NotebookLandingPage } from './NotebookLandingPage';
import { NotebookEditor } from './NotebookEditor';
import { NotebookSearchModal } from './NotebookSearchModal';
import { NotebookRevisionsModal } from './NotebookRevisionsModal';
import { CreateFolderModal } from './modals/CreateFolderModal';
import { ImportFilesModal } from './modals/ImportFilesModal';
import { AddResourceModal } from './modals/AddResourceModal';
import { MoveNoteModal } from './modals/MoveNoteModal';
import { StudyResourcesModal } from './modals/StudyResourcesModal';
import { RevisionCentreModal } from './modals/RevisionCentreModal';
import {
  Folder,
  Star,
  FileText,
  Paperclip,
  Bookmark,
  Trash2,
  RotateCcw,
  Plus,
  BookOpen,
  ArrowRight,
  Pin,
  Clock,
  Users,
  Layers,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

interface NotebookWorkspaceProps {
  initialSelectedNoteId?: string;
}

export const NotebookWorkspace: React.FC<NotebookWorkspaceProps> = ({
  initialSelectedNoteId,
}) => {
  const [folders, setFolders] = useState<NotebookFolder[]>(() => notebookStorage.getFolders());
  const [pages, setPages] = useState<NotebookPage[]>(() => notebookStorage.getPages());
  const [resources, setResources] = useState<StudyResourceItem[]>(() =>
    notebookStorage.getResources()
  );

  const [activeSection, setActiveSection] = useState<NotebookViewSection>(
    initialSelectedNoteId ? 'editor' : 'landing'
  );
  const [activePageId, setActivePageId] = useState<string | null>(
    initialSelectedNoteId || null
  );
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [navCollapsed, setNavCollapsed] = useState<boolean>(false);

  // Dialog & Modal States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isRevisionsOpen, setIsRevisionsOpen] = useState(false);
  const [revisions, setRevisions] = useState<NotebookRevision[]>([]);

  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [folderToEdit, setFolderToEdit] = useState<NotebookFolder | null>(null);
  const [parentFolderForCreate, setParentFolderForCreate] = useState<string | null>(null);

  const [isImportFilesOpen, setIsImportFilesOpen] = useState(false);
  const [isAddResourceOpen, setIsAddResourceOpen] = useState(false);

  const [isMoveNoteOpen, setIsMoveNoteOpen] = useState(false);
  const [pageToMove, setPageToMove] = useState<NotebookPage | null>(null);

  const [isStudyResourcesModalOpen, setIsStudyResourcesModalOpen] = useState(false);
  const [selectedResourceCategory, setSelectedResourceCategory] = useState<
    StudyResourceItem['category'] | 'All'
  >('All');

  const [isRevisionCentreModalOpen, setIsRevisionCentreModalOpen] = useState(false);

  // Toolbar & Editor Sync
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'offline' | 'error'>('saved');
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [undoTrigger, setUndoTrigger] = useState(0);
  const [redoTrigger, setRedoTrigger] = useState(0);

  // Sync with storage on mount
  useEffect(() => {
    if (initialSelectedNoteId) {
      const page = pages.find((p) => p.id === initialSelectedNoteId);
      if (page) {
        setActivePageId(page.id);
        setActiveSection('editor');
      }
    }
  }, [initialSelectedNoteId]);

  // Refresh lists helper
  const reloadData = () => {
    setFolders(notebookStorage.getFolders());
    setPages(notebookStorage.getPages());
    setResources(notebookStorage.getResources());
  };

  // Active page & folder objects
  const activePage = pages.find((p) => p.id === activePageId) || null;
  const activeFolder = activePage?.folderId
    ? folders.find((f) => f.id === activePage.folderId)
    : null;

  // Handlers
  const handleSelectPage = (pageId: string) => {
    setActivePageId(pageId);
    setActiveSection('editor');
    notebookStorage.updatePage(pageId, { lastOpenedAt: new Date().toISOString() });
    reloadData();
  };

  const handleSelectFolder = (folderId: string | null) => {
    setSelectedFolderId(folderId);
    setActiveSection('folders');
  };

  const handleCreatePage = (folderId: string | null = null) => {
    const targetFolder = folderId !== undefined ? folderId : selectedFolderId;
    const newPage = notebookStorage.createPage('Untitled Note', targetFolder);
    reloadData();
    setActivePageId(newPage.id);
    setActiveSection('editor');
  };

  const handleOpenCreateFolder = (parentFolderId: string | null = null) => {
    setFolderToEdit(null);
    setParentFolderForCreate(parentFolderId);
    setIsCreateFolderOpen(true);
  };

  const handleOpenRenameFolder = (folder: NotebookFolder) => {
    setFolderToEdit(folder);
    setParentFolderForCreate(folder.parentFolderId);
    setIsCreateFolderOpen(true);
  };

  const handleSaveFolder = (name: string, parentFolderId: string | null, icon?: string) => {
    if (folderToEdit) {
      notebookStorage.updateFolder(folderToEdit.id, {
        name,
        parentFolderId,
        icon: icon || folderToEdit.icon,
      });
    } else {
      notebookStorage.createFolder(name, parentFolderId, icon || '📁');
    }
    reloadData();
  };

  const handleDeleteFolder = (folderId: string) => {
    notebookStorage.deleteFolder(folderId);
    reloadData();
    if (selectedFolderId === folderId) {
      setSelectedFolderId(null);
      setActiveSection('landing');
    }
  };

  const handleDuplicateFolder = (folderId: string) => {
    notebookStorage.duplicateFolder(folderId);
    reloadData();
  };

  const handleToggleFavorite = (pageId: string) => {
    notebookStorage.toggleFavoritePage(pageId);
    reloadData();
  };

  const handleTogglePin = (pageId: string) => {
    notebookStorage.togglePinPage(pageId);
    reloadData();
  };

  const handleDuplicatePage = (pageId: string) => {
    const copied = notebookStorage.duplicatePage(pageId);
    reloadData();
    if (copied) {
      setActivePageId(copied.id);
      setActiveSection('editor');
    }
  };

  const handleMovePageClick = (page: NotebookPage) => {
    setPageToMove(page);
    setIsMoveNoteOpen(true);
  };

  const handleMovePageConfirm = (pageId: string, targetFolderId: string | null) => {
    notebookStorage.movePage(pageId, targetFolderId);
    reloadData();
  };

  const handleUpdatePageTitle = (newTitle: string) => {
    if (!activePageId) return;
    setPages((prev) =>
      prev.map((p) => (p.id === activePageId ? { ...p, title: newTitle } : p))
    );
    notebookStorage.updatePage(activePageId, { title: newTitle });
  };

  const handleUpdatePageMetadata = (updates: Partial<NotebookPage>) => {
    if (!activePageId) return;
    setPages((prev) =>
      prev.map((p) => (p.id === activePageId ? { ...p, ...updates } : p))
    );
    notebookStorage.updatePage(activePageId, updates);
  };

  const handleDeletePage = (pageId?: string) => {
    const targetId = pageId || activePageId;
    if (!targetId) return;
    notebookStorage.moveToTrash(targetId);
    reloadData();
    if (activePageId === targetId) {
      setActivePageId(null);
      setActiveSection('landing');
    }
  };

  const handleRestorePage = (pageId: string) => {
    notebookStorage.restoreFromTrash(pageId);
    reloadData();
  };

  const handlePermanentDelete = (pageId: string) => {
    notebookStorage.deletePermanently(pageId);
    reloadData();
  };

  const handleExport = (format: 'markdown' | 'text' | 'html' | 'json') => {
    if (!activePage) return;
    let content = '';
    let mimeType = 'text/plain';
    let fileExt = 'txt';

    if (format === 'markdown') {
      content = notebookStorage.exportPageAsMarkdown(activePage.id);
      fileExt = 'md';
      mimeType = 'text/markdown';
    } else if (format === 'json') {
      const blocks = notebookStorage.getBlocks(activePage.id);
      content = JSON.stringify({ page: activePage, blocks }, null, 2);
      fileExt = 'json';
      mimeType = 'application/json';
    } else if (format === 'html') {
      const md = notebookStorage.exportPageAsMarkdown(activePage.id);
      content = `<!DOCTYPE html><html><head><title>${activePage.title}</title><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;max-width:800px;margin:40px auto;line-height:1.6;color:#1e293b;padding:0 20px;}</style></head><body><pre style="white-space:pre-wrap;">${md}</pre></body></html>`;
      fileExt = 'html';
      mimeType = 'text/html';
    } else {
      content = notebookStorage.exportPageAsMarkdown(activePage.id);
      fileExt = 'txt';
      mimeType = 'text/plain';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activePage.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.${fileExt}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleOpenRevisions = () => {
    if (!activePageId) return;
    notebookStorage.createRevisionSnapshot(activePageId, 'Auto-snapshot before review');
    const revs = notebookStorage.getRevisions(activePageId);
    setRevisions(revs);
    setIsRevisionsOpen(true);
  };

  const handleRestoreRevision = (rev: NotebookRevision) => {
    if (!activePageId) return;
    notebookStorage.saveBlocks(activePageId, rev.blocksSnapshot);
    reloadData();
  };

  // Import external document into blocks
  const handleImportDocument = async (file: File, folderId: string | null) => {
    const newPage = notebookStorage.createPage(
      file.name.replace(/\.[^/.]+$/, ''),
      folderId !== undefined ? folderId : selectedFolderId
    );
    const parsedBlocks = await parseDocumentToBlocks(file, newPage.id);
    notebookStorage.saveBlocks(newPage.id, parsedBlocks);
    reloadData();
    setActivePageId(newPage.id);
    setActiveSection('editor');
  };

  // Save imported file as study resource
  const handleSaveResourceFromFile = (
    file: File,
    category: 'PDFs' | 'Documents' | 'Images'
  ) => {
    const ext = file.name.split('.').pop()?.toUpperCase() || 'DOC';
    let type: StudyResourceItem['type'] = 'docx';
    if (category === 'PDFs') type = 'pdf';
    else if (category === 'Images') type = 'image';

    notebookStorage.addResource({
      title: file.name.replace(/\.[^/.]+$/, ''),
      type,
      category,
      url: URL.createObjectURL(file),
      format: ext,
      subject: 'UPSC Preparation Material',
      fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
    });
    reloadData();
  };

  const handleAddResourceItem = (
    res: Omit<StudyResourceItem, 'id' | 'addedAt'>
  ) => {
    notebookStorage.addResource(res);
    reloadData();
  };

  const handleDeleteResourceItem = (id: string) => {
    notebookStorage.deleteResource(id);
    reloadData();
  };

  const handleUpdateRevisionStatus = (pageId: string, status: RevisionStatus) => {
    notebookStorage.updatePage(pageId, { revisionStatus: status });
    reloadData();
  };

  // Open resource modal with filtered category
  const handleOpenResourceCategory = (
    category: StudyResourceItem['category'] | 'All'
  ) => {
    setSelectedResourceCategory(category);
    setIsStudyResourcesModalOpen(true);
  };

  // Render secondary views when not in landing or editor
  const renderSecondarySection = () => {
    // 1. ALL NOTES
    if (activeSection === 'all_notes') {
      const activePages = pages.filter((p) => !p.isTrash);
      return (
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#FAFBFD]">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8EDF3]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#172033]">
                    All Notes ({activePages.length})
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Complete index of your UPSC revision notes & documents
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCreatePage(null)}
                className="px-3.5 py-2 bg-[#2563EB] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Note</span>
              </button>
            </div>

            <div className="bg-white border border-[#E8EDF3] rounded-2xl overflow-hidden divide-y divide-[#E8EDF3] shadow-2xs">
              {activePages.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleSelectPage(p.id)}
                  className="p-3.5 flex items-center justify-between hover:bg-[#FAFBFD] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-base">{p.icon || '📄'}</span>
                    <span className="text-xs sm:text-sm font-semibold text-[#172033] group-hover:text-[#2563EB] truncate">
                      {p.title}
                    </span>
                    {p.paper && (
                      <span className="px-2 py-0.5 bg-blue-50 text-[#2563EB] text-[10px] rounded-md font-semibold border border-blue-100/60">
                        {p.paper}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#64748B]">
                    <span>{new Date(p.updatedAt).toLocaleDateString()}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#2563EB]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // 2. FAVOURITES
    if (activeSection === 'favorites') {
      const favoritePages = pages.filter((p) => p.isFavorite && !p.isTrash);
      return (
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#FAFBFD]">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#E8EDF3]">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center font-bold">
                <Star className="w-5 h-5 fill-amber-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#172033]">Favourites</h2>
                <p className="text-xs text-[#64748B]">Quick access to starred core study notes</p>
              </div>
            </div>

            {favoritePages.length === 0 ? (
              <div className="py-16 text-center text-xs text-[#64748B] bg-white rounded-2xl border border-[#E8EDF3]">
                No starred notes yet. Click the star icon on any note to bookmark it here.
              </div>
            ) : (
              <div className="bg-white border border-[#E8EDF3] rounded-2xl overflow-hidden divide-y divide-[#E8EDF3] shadow-2xs">
                {favoritePages.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelectPage(p.id)}
                    className="p-3.5 flex items-center justify-between hover:bg-[#FAFBFD] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-base">{p.icon || '📄'}</span>
                      <span className="text-xs sm:text-sm font-semibold text-[#172033] group-hover:text-[#2563EB] truncate">
                        {p.title}
                      </span>
                      {p.paper && (
                        <span className="px-2 py-0.5 bg-blue-50 text-[#2563EB] text-[10px] rounded-md font-semibold border border-blue-100/60">
                          {p.paper}
                        </span>
                      )}
                    </div>
                    <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    // 3. PINNED NOTES
    if (activeSection === 'pinned') {
      const pinnedPages = pages.filter((p) => p.isPinned && !p.isTrash);
      return (
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#FAFBFD]">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#E8EDF3]">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <Pin className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#172033]">Pinned Notes</h2>
                <p className="text-xs text-[#64748B]">High-priority syllabus summaries and cheat sheets</p>
              </div>
            </div>

            {pinnedPages.length === 0 ? (
              <div className="py-16 text-center text-xs text-[#64748B] bg-white rounded-2xl border border-[#E8EDF3]">
                No pinned notes yet. Pin high-priority documents from the note context menu.
              </div>
            ) : (
              <div className="bg-white border border-[#E8EDF3] rounded-2xl overflow-hidden divide-y divide-[#E8EDF3] shadow-2xs">
                {pinnedPages.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelectPage(p.id)}
                    className="p-3.5 flex items-center justify-between hover:bg-[#FAFBFD] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-base">{p.icon || '📄'}</span>
                      <span className="text-xs sm:text-sm font-semibold text-[#172033] group-hover:text-[#2563EB] truncate">
                        {p.title}
                      </span>
                      {p.paper && (
                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] rounded-md font-semibold">
                          {p.paper}
                        </span>
                      )}
                    </div>
                    <Pin className="w-4 h-4 text-indigo-500 fill-indigo-100" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    // 4. RECENT NOTES
    if (activeSection === 'recent') {
      const recentList = [...pages]
        .filter((p) => !p.isTrash)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      return (
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#FAFBFD]">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#E8EDF3]">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#172033]">Recent Notes</h2>
                <p className="text-xs text-[#64748B]">Sorted by recently edited and viewed timestamps</p>
              </div>
            </div>

            <div className="bg-white border border-[#E8EDF3] rounded-2xl overflow-hidden divide-y divide-[#E8EDF3] shadow-2xs">
              {recentList.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleSelectPage(p.id)}
                  className="p-3.5 flex items-center justify-between hover:bg-[#FAFBFD] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-base">{p.icon || '📄'}</span>
                    <span className="text-xs sm:text-sm font-semibold text-[#172033] group-hover:text-[#2563EB] truncate">
                      {p.title}
                    </span>
                    {p.paper && (
                      <span className="px-2 py-0.5 bg-blue-50 text-[#2563EB] text-[10px] rounded-md font-semibold">
                        {p.paper}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#64748B]">
                    {new Date(p.updatedAt).toLocaleString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // 5. FOLDER DETAIL
    if (activeSection === 'folders') {
      const currentFolder = folders.find((f) => f.id === selectedFolderId);
      const folderPages = pages.filter((p) => p.folderId === selectedFolderId && !p.isTrash);
      const subfolders = folders.filter((f) => f.parentFolderId === selectedFolderId);

      return (
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#FAFBFD]">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8EDF3]">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{currentFolder?.icon || '📁'}</span>
                <div>
                  <h2 className="text-xl font-bold text-[#172033]">
                    {currentFolder?.name || 'Workspace Folders'}
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    {folderPages.length} notes · {subfolders.length} subfolders
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenCreateFolder(selectedFolderId)}
                  className="px-3.5 py-2 border border-[#E8EDF3] bg-white hover:bg-slate-50 text-[#172033] rounded-xl text-xs font-medium cursor-pointer shadow-2xs"
                >
                  + New Subfolder
                </button>
                <button
                  type="button"
                  onClick={() => handleCreatePage(selectedFolderId)}
                  className="px-3.5 py-2 bg-[#2563EB] text-white hover:bg-blue-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Note Inside</span>
                </button>
              </div>
            </div>

            {/* Subfolders list */}
            {subfolders.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                  Subfolders
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {subfolders.map((sf) => (
                    <div
                      key={sf.id}
                      onClick={() => handleSelectFolder(sf.id)}
                      className="p-3.5 rounded-2xl border border-[#E8EDF3] hover:border-[#CBD5E1] bg-white cursor-pointer flex items-center gap-2.5 group shadow-2xs hover:shadow-xs transition-all"
                    >
                      <span className="text-xl">{sf.icon || '📁'}</span>
                      <span className="text-xs font-semibold text-[#172033] group-hover:text-[#2563EB] truncate">
                        {sf.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes inside folder */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                Notes in Folder
              </h3>
              {folderPages.length === 0 ? (
                <div className="p-12 text-center text-xs text-[#64748B] bg-white border border-dashed border-[#E8EDF3] rounded-2xl">
                  No notes in this folder yet. Click "+ New Note Inside" to start writing.
                </div>
              ) : (
                <div className="bg-white border border-[#E8EDF3] rounded-2xl overflow-hidden divide-y divide-[#E8EDF3] shadow-2xs">
                  {folderPages.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => handleSelectPage(p.id)}
                      className="p-3.5 flex items-center justify-between hover:bg-[#FAFBFD] transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-base">{p.icon || '📄'}</span>
                        <span className="text-xs sm:text-sm font-semibold text-[#172033] group-hover:text-[#2563EB] truncate">
                          {p.title}
                        </span>
                        {p.paper && (
                          <span className="px-2 py-0.5 bg-blue-50 text-[#2563EB] text-[10px] rounded-md font-semibold">
                            {p.paper}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#64748B]">
                        {new Date(p.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    // 6. SHARED WITH ME
    if (activeSection === 'shared') {
      return (
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#FAFBFD]">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#E8EDF3]">
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#172033]">Shared with Me</h2>
                <p className="text-xs text-[#64748B]">Peer reviews, mentor answer feedback & study group notes</p>
              </div>
            </div>

            <div className="bg-white border border-[#E8EDF3] rounded-2xl p-8 text-center text-xs text-[#64748B]">
              No shared documents currently. Notes shared by your study circle mentors will appear here.
            </div>
          </div>
        </div>
      );
    }

    // 7. TRASH
    if (activeSection === 'trash') {
      const trashPages = pages.filter((p) => p.isTrash);
      return (
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#FAFBFD]">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8EDF3]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#172033]">Trash ({trashPages.length})</h2>
                  <p className="text-xs text-[#64748B]">Deleted notes can be restored or purged permanently</p>
                </div>
              </div>
            </div>

            {trashPages.length === 0 ? (
              <div className="py-16 text-center text-xs text-[#64748B] bg-white rounded-2xl border border-[#E8EDF3]">
                Trash is empty.
              </div>
            ) : (
              <div className="bg-white border border-[#E8EDF3] rounded-2xl overflow-hidden divide-y divide-[#E8EDF3] shadow-2xs">
                {trashPages.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 flex items-center justify-between hover:bg-[#FAFBFD] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-base text-slate-400">📄</span>
                      <span className="text-xs sm:text-sm font-semibold text-[#172033] line-through text-slate-500 truncate">
                        {p.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRestorePage(p.id)}
                        className="px-2.5 py-1 text-xs font-medium text-[#2563EB] hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePermanentDelete(p.id)}
                        className="px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        Delete Permanently
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex h-full w-full bg-white overflow-hidden select-none">
      {/* 1. PANEL 2: Dedicated Notebook Sidebar */}
      <NotebookNavigation
        folders={folders}
        pages={pages}
        activePageId={activePageId}
        activeSection={activeSection}
        selectedFolderId={selectedFolderId}
        collapsed={navCollapsed}
        onToggleCollapse={() => setNavCollapsed(!navCollapsed)}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          if (sec === 'landing') setActivePageId(null);
        }}
        onSelectFolder={handleSelectFolder}
        onSelectPage={handleSelectPage}
        onCreatePage={handleCreatePage}
        onCreateFolder={() => handleOpenCreateFolder(selectedFolderId)}
        onRenameFolder={handleOpenRenameFolder}
        onDuplicateFolder={handleDuplicateFolder}
        onDeleteFolder={handleDeleteFolder}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenStudyResources={() => handleOpenResourceCategory('All')}
        onOpenRevisionCentre={() => setIsRevisionCentreModalOpen(true)}
      />

      {/* 2. PANEL 3: Main Notebook Workspace / Canvas */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#FAFBFD] min-w-0">
        {activeSection === 'editor' && activePage ? (
          <>
            <NotebookToolbar
              page={activePage}
              folderName={activeFolder ? activeFolder.name : 'Master Workspace'}
              saveStatus={saveStatus}
              canUndo={canUndo}
              canRedo={canRedo}
              onUndo={() => setUndoTrigger((c) => c + 1)}
              onRedo={() => setRedoTrigger((c) => c + 1)}
              onToggleFavorite={() => handleToggleFavorite(activePage.id)}
              onUpdatePageMetadata={handleUpdatePageMetadata}
              onExport={handleExport}
              onOpenRevisions={handleOpenRevisions}
              onDeletePage={() => handleDeletePage(activePage.id)}
            />

            <NotebookEditor
              page={activePage}
              onUpdatePageTitle={handleUpdatePageTitle}
              onUpdatePageMetadata={handleUpdatePageMetadata}
              onSaveStatusChange={setSaveStatus}
              setCanUndo={setCanUndo}
              setCanRedo={setCanRedo}
              undoTrigger={undoTrigger}
              redoTrigger={redoTrigger}
            />
          </>
        ) : activeSection === 'landing' ? (
          <NotebookLandingPage
            folders={folders}
            pages={pages}
            resources={resources}
            onCreatePage={handleCreatePage}
            onSelectPage={handleSelectPage}
            onSelectFolder={handleSelectFolder}
            onImportDocument={(file) => handleImportDocument(file, selectedFolderId)}
            onSaveResourceFromFile={handleSaveResourceFromFile}
            onAddResource={handleAddResourceItem}
            onDeleteResource={handleDeleteResourceItem}
            onSaveFolder={handleSaveFolder}
            onRenameFolder={handleOpenRenameFolder}
            onDuplicateFolder={handleDuplicateFolder}
            onDeleteFolder={handleDeleteFolder}
            onDeletePage={handleDeletePage}
            onDuplicatePage={handleDuplicatePage}
            onMovePageConfirm={handleMovePageConfirm}
          />
        ) : (
          renderSecondarySection()
        )}
      </div>

      {/* MODALS */}

      {/* Global Search Modal */}
      <NotebookSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectPage={handleSelectPage}
        onSelectFolder={handleSelectFolder}
      />

      {/* Revisions History Modal */}
      <NotebookRevisionsModal
        isOpen={isRevisionsOpen}
        revisions={revisions}
        onClose={() => setIsRevisionsOpen(false)}
        onRestoreRevision={handleRestoreRevision}
      />

      {/* Create / Edit Folder Modal */}
      <CreateFolderModal
        isOpen={isCreateFolderOpen}
        onClose={() => setIsCreateFolderOpen(false)}
        folders={folders}
        defaultParentFolderId={parentFolderForCreate}
        folderToEdit={folderToEdit}
        onSaveFolder={handleSaveFolder}
      />

      {/* Import Files Modal */}
      <ImportFilesModal
        isOpen={isImportFilesOpen}
        onClose={() => setIsImportFilesOpen(false)}
        folders={folders}
        onImportAsNote={handleImportDocument}
        onSaveAsResource={handleSaveResourceFromFile}
      />

      {/* Add Resource Modal */}
      <AddResourceModal
        isOpen={isAddResourceOpen}
        onClose={() => setIsAddResourceOpen(false)}
        onAddResource={handleAddResourceItem}
      />

      {/* Move Note Modal */}
      <MoveNoteModal
        isOpen={isMoveNoteOpen}
        onClose={() => setIsMoveNoteOpen(false)}
        page={pageToMove}
        folders={folders}
        onMovePage={handleMovePageConfirm}
      />

      {/* Dedicated Study Resources Modal */}
      <StudyResourcesModal
        isOpen={isStudyResourcesModalOpen}
        onClose={() => setIsStudyResourcesModalOpen(false)}
        resources={resources}
        initialCategory={selectedResourceCategory}
        onAddResourceClick={() => {
          setIsStudyResourcesModalOpen(false);
          setIsAddResourceOpen(true);
        }}
        onDeleteResource={handleDeleteResourceItem}
      />

      {/* Dedicated Revision Centre Modal */}
      <RevisionCentreModal
        isOpen={isRevisionCentreModalOpen}
        onClose={() => setIsRevisionCentreModalOpen(false)}
        pages={pages}
        onSelectPage={handleSelectPage}
        onUpdateRevisionStatus={handleUpdateRevisionStatus}
      />
    </div>
  );
};
