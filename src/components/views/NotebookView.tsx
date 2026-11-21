import React, { useState, useEffect } from 'react';
import {
  NotebookFolder,
  NotebookPage,
  NotebookViewSection,
  RevisionStatus,
} from '../../types/notebook';
import { NotebookEntry } from '../../types';
import { notebookStorage } from '../../services/notebookStorage';
import { NotebookNavigation } from '../notebook/NotebookNavigation';
import { NotebookToolbar } from '../notebook/NotebookToolbar';
import { NotebookEditor } from '../notebook/NotebookEditor';
import { CreateFolderModal } from '../notebook/modals/CreateFolderModal';
import { NotebookSearchModal } from '../notebook/NotebookSearchModal';
import { RevisionCentreModal } from '../notebook/modals/RevisionCentreModal';
import { StudyResourcesModal } from '../notebook/modals/StudyResourcesModal';
import myNotesBannerImg from '../../assets/images/my_notes_banner_1794025775704.jpg';
import { FileText, Plus } from 'lucide-react';

interface NotebookViewProps {
  entries?: NotebookEntry[];
  selectedNoteId?: string;
}

export const NotebookView: React.FC<NotebookViewProps> = ({ selectedNoteId }) => {
  const [imageSrc, setImageSrc] = useState<string>(myNotesBannerImg);

  // Storage State
  const [folders, setFolders] = useState<NotebookFolder[]>(() => notebookStorage.getFolders());
  const [pages, setPages] = useState<NotebookPage[]>(() => notebookStorage.getPages());

  // Navigation State: Document opens by default!
  const [activeSection, setActiveSection] = useState<NotebookViewSection>('editor');
  const [activePageId, setActivePageId] = useState<string | null>(() => {
    if (selectedNoteId) return selectedNoteId;
    const initialPages = notebookStorage.getPages();
    const gs2Page = initialPages.find((p) => p.id === 'page-gs2-01');
    if (gs2Page) return gs2Page.id;
    return initialPages[0]?.id || null;
  });
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [navCollapsed, setNavCollapsed] = useState<boolean>(false);

  // Modals State
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [folderToEdit, setFolderToEdit] = useState<NotebookFolder | null>(null);
  const [parentFolderForCreate, setParentFolderForCreate] = useState<string | null>(null);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isRevisionCentreOpen, setIsRevisionCentreOpen] = useState(false);
  const [isStudyResourcesOpen, setIsStudyResourcesOpen] = useState(false);

  // Editor Toolbar State
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'offline' | 'error'>('saved');
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [undoTrigger, setUndoTrigger] = useState(0);
  const [redoTrigger, setRedoTrigger] = useState(0);

  // Ensure an active page is always open by default
  useEffect(() => {
    if (!activePageId && pages.length > 0) {
      setActivePageId(pages[0].id);
      setActiveSection('editor');
    }
  }, [pages, activePageId]);

  // Sync when selectedNoteId prop changes
  useEffect(() => {
    if (selectedNoteId) {
      const target = pages.find((p) => p.id === selectedNoteId);
      if (target) {
        setActivePageId(target.id);
        setActiveSection('editor');
      }
    }
  }, [selectedNoteId, pages]);

  // Reload helpers
  const reloadData = () => {
    setFolders(notebookStorage.getFolders());
    setPages(notebookStorage.getPages());
  };

  // Active page & folder
  const activePage = pages.find((p) => p.id === activePageId) || pages[0] || null;
  const activeFolder = activePage?.folderId
    ? folders.find((f) => f.id === activePage.folderId)
    : null;

  // Folder Handlers
  const handleCreateFolder = (parentFolderId: string | null = null) => {
    setFolderToEdit(null);
    setParentFolderForCreate(parentFolderId);
    setIsCreateFolderOpen(true);
  };

  const handleRenameFolder = (folder: NotebookFolder) => {
    setFolderToEdit(folder);
    setParentFolderForCreate(folder.parentFolderId);
    setIsCreateFolderOpen(true);
  };

  const handleDuplicateFolder = (folderId: string) => {
    notebookStorage.duplicateFolder(folderId);
    reloadData();
  };

  const handleDeleteFolder = (folderId: string) => {
    notebookStorage.deleteFolder(folderId);
    reloadData();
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

  // Page Handlers
  const handleSelectPage = (pageId: string) => {
    setActivePageId(pageId);
    setActiveSection('editor');
  };

  const handleCreatePage = (folderId: string | null = null) => {
    const newPage = notebookStorage.createPage('Untitled Note', folderId || null);
    reloadData();
    setActivePageId(newPage.id);
    setActiveSection('editor');
  };

  const handleUpdatePageTitle = (newTitle: string) => {
    if (!activePage) return;
    notebookStorage.updatePage(activePage.id, { title: newTitle });
    setPages((prev) =>
      prev.map((p) => (p.id === activePage.id ? { ...p, title: newTitle } : p))
    );
  };

  const handleUpdatePageMetadata = (updates: Partial<NotebookPage>) => {
    if (!activePage) return;
    notebookStorage.updatePage(activePage.id, updates);
    setPages((prev) =>
      prev.map((p) => (p.id === activePage.id ? { ...p, ...updates } : p))
    );
  };

  const handleDeleteActivePage = () => {
    if (!activePage) return;
    notebookStorage.moveToTrash(activePage.id);
    const updatedPages = notebookStorage.getPages();
    setPages(updatedPages);
    const fallback = updatedPages.find((p) => !p.isTrash) || null;
    setActivePageId(fallback?.id || null);
    setActiveSection('editor');
  };

  const handleToggleFavorite = () => {
    if (!activePage) return;
    const nextVal = !activePage.isFavorite;
    handleUpdatePageMetadata({ isFavorite: nextVal });
  };

  const handleExport = (format: 'markdown' | 'text' | 'html' | 'json') => {
    if (!activePage) return;
    const blocks = notebookStorage.getBlocks(activePage.id);
    let content = '';
    let mimeType = 'text/plain';
    let fileExt = 'txt';

    if (format === 'markdown') {
      content = `# ${activePage.title}\n\n` + blocks.map((b) => b.content).join('\n\n');
      mimeType = 'text/markdown';
      fileExt = 'md';
    } else if (format === 'json') {
      content = JSON.stringify({ page: activePage, blocks }, null, 2);
      mimeType = 'application/json';
      fileExt = 'json';
    } else {
      content = `${activePage.title}\n\n` + blocks.map((b) => b.content).join('\n\n');
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activePage.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.${fileExt}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full min-h-full bg-white select-text animate-in fade-in duration-200">
      <div className="max-w-[1500px] mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
        {/* 1. MAIN BANNER IMAGE (MY NOTES) */}
        <section aria-label="My Notes Banner" className="w-full">
          <div className="w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E7EBF0] shadow-2xs bg-[#F7F9FC]">
            <img
              src={imageSrc}
              onError={() => setImageSrc('/assets/images/my_notes_banner.jpg')}
              alt="My Notes - UPSC Study Notes Banner"
              className="w-full h-44 sm:h-52 md:h-64 lg:h-72 object-cover object-center transition-all duration-300"
            />
          </div>
        </section>

        {/* 2. HORIZONTAL DIVIDER UNDER THE IMAGE */}
        <hr className="border-t border-[#E8EBF0] my-3 sm:my-4 w-full" />

        {/* 3. DUAL PANEL WORKSPACE: SIDEBAR ON LEFT, OPEN DOCUMENT BY DEFAULT ON RIGHT */}
        <div className="w-full bg-white rounded-2xl border border-[#E7EBF0] shadow-2xs overflow-hidden flex h-[780px] lg:h-[840px]">
          {/* Left Panel: Dedicated Notebook Sidebar */}
          <NotebookNavigation
            folders={folders}
            pages={pages}
            activePageId={activePageId}
            activeSection={activeSection}
            selectedFolderId={selectedFolderId}
            collapsed={navCollapsed}
            onToggleCollapse={() => setNavCollapsed(!navCollapsed)}
            onSelectSection={(sec) => setActiveSection(sec)}
            onSelectFolder={(folderId) => {
              setSelectedFolderId(folderId);
              if (folderId) {
                const folderNotes = pages.filter((p) => p.folderId === folderId && !p.isTrash);
                if (folderNotes.length > 0) {
                  setActivePageId(folderNotes[0].id);
                  setActiveSection('editor');
                }
              }
            }}
            onSelectPage={handleSelectPage}
            onCreatePage={(folderId) => handleCreatePage(folderId || null)}
            onCreateFolder={(parentFolderId) => handleCreateFolder(parentFolderId || null)}
            onRenameFolder={handleRenameFolder}
            onDuplicateFolder={handleDuplicateFolder}
            onDeleteFolder={handleDeleteFolder}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenStudyResources={() => setIsStudyResourcesOpen(true)}
            onOpenRevisionCentre={() => setIsRevisionCentreOpen(true)}
          />

          {/* Right Panel: Document Workspace (OPEN BY DEFAULT) */}
          <div className="flex-1 flex flex-col min-w-0 bg-white">
            {activePage ? (
              <>
                {/* Document Breadcrumb & Actions Toolbar */}
                <NotebookToolbar
                  page={activePage}
                  folderName={activeFolder?.name || 'UPSC CSE 2027'}
                  saveStatus={saveStatus}
                  canUndo={canUndo}
                  canRedo={canRedo}
                  onUndo={() => setUndoTrigger((c) => c + 1)}
                  onRedo={() => setRedoTrigger((c) => c + 1)}
                  onToggleFavorite={handleToggleFavorite}
                  onUpdatePageMetadata={handleUpdatePageMetadata}
                  onExport={handleExport}
                  onOpenRevisions={() => {}}
                  onDeletePage={handleDeleteActivePage}
                />

                {/* Notion-style Document Canvas & In-Document Formatting Controls */}
                <NotebookEditor
                  page={activePage}
                  onUpdatePageTitle={handleUpdatePageTitle}
                  onUpdatePageMetadata={handleUpdatePageMetadata}
                  onSaveStatusChange={(status) => setSaveStatus(status)}
                  setCanUndo={setCanUndo}
                  setCanRedo={setCanRedo}
                  undoTrigger={undoTrigger}
                  redoTrigger={redoTrigger}
                  onCreateFolder={() => handleCreateFolder(null)}
                  onAddDocument={() => handleCreatePage(activeFolder?.id || null)}
                />
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#F7F9FC]">
                <div className="w-14 h-14 rounded-2xl bg-[#EDF3FA] text-[#173B70] flex items-center justify-center mb-3">
                  <FileText className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[#172033] mb-1">No Document Selected</h3>
                <p className="text-xs text-[#788397] max-w-sm mb-4">
                  Create a new document or pick a subject note from the sidebar folders.
                </p>
                <button
                  type="button"
                  onClick={() => handleCreatePage(null)}
                  className="px-4 py-2 bg-[#173B70] text-white rounded-xl text-xs font-semibold hover:bg-[#122e57] transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create First Note</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODALS */}
      <CreateFolderModal
        isOpen={isCreateFolderOpen}
        onClose={() => setIsCreateFolderOpen(false)}
        folders={folders}
        defaultParentFolderId={parentFolderForCreate}
        folderToEdit={folderToEdit}
        onSaveFolder={handleSaveFolder}
      />

      <NotebookSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectPage={handleSelectPage}
        onSelectFolder={(fId) => {
          setSelectedFolderId(fId);
          setIsSearchOpen(false);
        }}
      />

      <RevisionCentreModal
        isOpen={isRevisionCentreOpen}
        onClose={() => setIsRevisionCentreOpen(false)}
        pages={pages.filter((p) => !p.isTrash)}
        onSelectPage={handleSelectPage}
        onUpdateRevisionStatus={(pId: string, status: RevisionStatus) => {
          notebookStorage.updatePage(pId, { revisionStatus: status });
          reloadData();
        }}
      />

      <StudyResourcesModal
        isOpen={isStudyResourcesOpen}
        onClose={() => setIsStudyResourcesOpen(false)}
        resources={notebookStorage.getResources()}
        initialCategory="All"
        onAddResourceClick={() => {}}
        onDeleteResource={(id: string) => {
          notebookStorage.deleteResource(id);
          reloadData();
        }}
      />
    </div>
  );
};
