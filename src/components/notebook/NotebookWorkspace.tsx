import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  NotebookFolder,
  NotebookPage,
  NotebookBlock,
  NotebookViewSection,
  BlockType,
  BlockProperties,
  PageLayoutSettings,
} from '../../types/notebook';
import { notebookStorage } from '../../services/notebookStorage';
import { parseDocumentToBlocks } from '../../services/DocxImporter';
import { NotebookSidebar } from './NotebookSidebar';
import { OpenCanvas } from './OpenCanvas';
import { NotebookRightPanel } from './NotebookRightPanel';
import { CreateFolderModal } from './modals/CreateFolderModal';
import { ImportFilesModal } from './modals/ImportFilesModal';
import { PdfViewerModal } from './PdfViewerModal';
import {
  Trash2,
  RotateCcw,
  Plus,
  Folder,
  FileText,
  Clock,
  Star,
  Download,
  FolderPlus,
  AlertCircle,
  Check,
} from 'lucide-react';

interface NotebookWorkspaceProps {
  initialSelectedNoteId?: string;
}

export const NotebookWorkspace: React.FC<NotebookWorkspaceProps> = ({
  initialSelectedNoteId,
}) => {
  // 1. Data States (starts completely clean)
  const [folders, setFolders] = useState<NotebookFolder[]>(() => notebookStorage.getFolders());
  const [pages, setPages] = useState<NotebookPage[]>(() => notebookStorage.getPages());

  // 2. Active Selection States
  const [activeSection, setActiveSection] = useState<NotebookViewSection>('editor');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [rightPanelTab, setRightPanelTab] = useState<'outline' | 'page' | 'properties'>('outline');

  // Active page ID
  const [activePageId, setActivePageId] = useState<string | null>(() => {
    if (initialSelectedNoteId) return initialSelectedNoteId;
    const existing = notebookStorage.getPages().filter((p) => !p.isTrash);
    if (existing.length > 0) return existing[0].id;
    // Strict clean start: create a single blank initial document if none exists
    const initial = notebookStorage.ensureInitialDocument();
    return initial.id;
  });

  // 3. Blocks & Editor States
  const [blocks, setBlocks] = useState<NotebookBlock[]>([]);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'offline' | 'error'>('saved');

  // History for Undo/Redo
  const [historyStack, setHistoryStack] = useState<NotebookBlock[][]>([]);
  const [historyPointer, setHistoryPointer] = useState<number>(-1);

  // 4. Modals
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [folderToEdit, setFolderToEdit] = useState<NotebookFolder | null>(null);
  const [parentFolderForCreate, setParentFolderForCreate] = useState<string | null>(null);
  const [isImportFilesOpen, setIsImportFilesOpen] = useState(false);
  const [pdfModal, setPdfModal] = useState<{ isOpen: boolean; url: string; title: string }>({
    isOpen: false,
    url: '',
    title: '',
  });

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Reload helper
  const reloadData = useCallback(() => {
    setFolders(notebookStorage.getFolders());
    setPages(notebookStorage.getPages());
  }, []);

  // Sync initial blocks when activePageId changes
  useEffect(() => {
    if (!activePageId) {
      const activePages = notebookStorage.getPages().filter((p) => !p.isTrash);
      if (activePages.length > 0) {
        setActivePageId(activePages[0].id);
      } else {
        const initial = notebookStorage.ensureInitialDocument();
        setActivePageId(initial.id);
        reloadData();
      }
      return;
    }

    const loadedBlocks = notebookStorage.getBlocks(activePageId);
    setBlocks(loadedBlocks);
    setHistoryStack([loadedBlocks]);
    setHistoryPointer(0);
    setSaveStatus('saved');
  }, [activePageId, reloadData]);

  // Active Page object
  const activePage = pages.find((p) => p.id === activePageId) || null;
  const activeFolder = activePage?.folderId
    ? folders.find((f) => f.id === activePage.folderId)
    : null;

  // History Stack Push
  const pushToHistory = useCallback(
    (newBlocks: NotebookBlock[]) => {
      setHistoryStack((prev) => {
        const sliced = prev.slice(0, historyPointer + 1);
        return [...sliced, newBlocks].slice(-30);
      });
      setHistoryPointer((prev) => Math.min(prev + 1, 29));
    },
    [historyPointer]
  );

  // Debounced auto-save
  const triggerAutoSave = useCallback(
    (pageId: string, newBlocks: NotebookBlock[]) => {
      setSaveStatus('saving');
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

      saveTimeoutRef.current = setTimeout(() => {
        try {
          notebookStorage.saveBlocks(pageId, newBlocks);
          setSaveStatus('saved');
          // Update pages state word count
          setPages(notebookStorage.getPages());
        } catch (e) {
          console.error('Failed to autosave blocks', e);
          setSaveStatus('offline');
        }
      }, 400);
    },
    []
  );

  // Undo / Redo
  const handleUndo = () => {
    if (historyPointer > 0 && activePageId) {
      const targetPointer = historyPointer - 1;
      const targetBlocks = historyStack[targetPointer];
      if (targetBlocks) {
        setBlocks(targetBlocks);
        setHistoryPointer(targetPointer);
        notebookStorage.saveBlocks(activePageId, targetBlocks);
      }
    }
  };

  const handleRedo = () => {
    if (historyPointer < historyStack.length - 1 && activePageId) {
      const targetPointer = historyPointer + 1;
      const targetBlocks = historyStack[targetPointer];
      if (targetBlocks) {
        setBlocks(targetBlocks);
        setHistoryPointer(targetPointer);
        notebookStorage.saveBlocks(activePageId, targetBlocks);
      }
    }
  };

  // Block handlers
  const handleUpdateBlock = (id: string, content: string, properties?: Record<string, any>) => {
    if (!activePageId) return;
    setBlocks((prev) => {
      const updated = prev.map((b) =>
        b.id === id
          ? {
              ...b,
              content,
              properties: properties !== undefined ? properties : b.properties,
              updatedAt: new Date().toISOString(),
            }
          : b
      );
      triggerAutoSave(activePageId, updated);
      return updated;
    });
  };

  const handleInsertBlockAfter = (
    afterId: string,
    type: BlockType = 'paragraph',
    defaultProperties?: BlockProperties
  ) => {
    if (!activePageId) return;
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === afterId);
      const newBlock: NotebookBlock = {
        id: `blk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        pageId: activePageId,
        type,
        content: '',
        properties: defaultProperties || (type === 'heading_1' ? { level: 1 } : type === 'heading_2' ? { level: 2 } : type === 'heading_3' ? { level: 3 } : undefined),
        position: idx !== -1 ? idx + 1 : prev.length,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updated = [...prev];
      if (idx !== -1) {
        updated.splice(idx + 1, 0, newBlock);
      } else {
        updated.push(newBlock);
      }

      pushToHistory(updated);
      triggerAutoSave(activePageId, updated);
      return updated;
    });
  };

  const handleDeleteBlock = (id: string) => {
    if (!activePageId || blocks.length <= 1) return;
    setBlocks((prev) => {
      const updated = prev.filter((b) => b.id !== id);
      pushToHistory(updated);
      triggerAutoSave(activePageId, updated);
      return updated;
    });
  };

  const handleDuplicateBlock = (id: string) => {
    if (!activePageId) return;
    setBlocks((prev) => {
      const target = prev.find((b) => b.id === id);
      if (!target) return prev;
      const idx = prev.indexOf(target);
      const duplicated: NotebookBlock = {
        ...target,
        id: `blk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        position: idx + 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updated = [...prev];
      updated.splice(idx + 1, 0, duplicated);
      pushToHistory(updated);
      triggerAutoSave(activePageId, updated);
      return updated;
    });
  };

  const handleMoveBlock = (id: string, direction: 'up' | 'down') => {
    if (!activePageId) return;
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      if (idx === -1) return prev;
      if (direction === 'up' && idx === 0) return prev;
      if (direction === 'down' && idx === prev.length - 1) return prev;

      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      const updated = [...prev];
      const temp = updated[idx];
      updated[idx] = updated[targetIdx];
      updated[targetIdx] = temp;

      pushToHistory(updated);
      triggerAutoSave(activePageId, updated);
      return updated;
    });
  };

  const handleChangeBlockType = (id: string, newType: BlockType) => {
    if (!activePageId) return;
    setBlocks((prev) => {
      const updated = prev.map((b) =>
        b.id === id
          ? {
              ...b,
              type: newType,
              properties:
                newType === 'heading_1'
                  ? { level: 1 as const }
                  : newType === 'heading_2'
                  ? { level: 2 as const }
                  : newType === 'heading_3'
                  ? { level: 3 as const }
                  : b.properties,
              updatedAt: new Date().toISOString(),
            }
          : b
      );
      pushToHistory(updated);
      triggerAutoSave(activePageId, updated);
      return updated;
    });
  };

  const handlePasteLines = (currentBlockId: string, lines: string[]) => {
    if (!activePageId || lines.length === 0) return;
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === currentBlockId);
      if (idx === -1) return prev;

      const newBlocks: NotebookBlock[] = lines.map((line, i) => ({
        id: `blk-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
        pageId: activePageId,
        type: 'paragraph',
        content: line,
        position: idx + i,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));

      const updated = [...prev];
      updated.splice(idx, 1, ...newBlocks);
      pushToHistory(updated);
      triggerAutoSave(activePageId, updated);
      return updated;
    });
  };

  // Document Management handlers
  const handleSelectPage = (pageId: string) => {
    setActivePageId(pageId);
    setActiveSection('editor');
    notebookStorage.updatePage(pageId, { lastOpenedAt: new Date().toISOString() });
    reloadData();
  };

  const handleCreatePage = (folderId: string | null = null) => {
    const targetFolder = folderId !== undefined ? folderId : selectedFolderId;
    const newPage = notebookStorage.createPage('', targetFolder);
    reloadData();
    setActivePageId(newPage.id);
    setActiveSection('editor');
  };

  const handleUpdatePageTitle = (newTitle: string) => {
    if (!activePageId) return;
    notebookStorage.updatePage(activePageId, { title: newTitle });
    reloadData();
  };

  const handleUpdatePageMetadata = (updates: Partial<NotebookPage>) => {
    if (!activePageId) return;
    notebookStorage.updatePage(activePageId, updates);
    reloadData();
  };

  const handleDuplicatePage = () => {
    if (!activePageId) return;
    const copied = notebookStorage.duplicatePage(activePageId);
    reloadData();
    if (copied) {
      setActivePageId(copied.id);
      setActiveSection('editor');
    }
  };

  const handleDeletePage = (pageId?: string) => {
    const targetId = pageId || activePageId;
    if (!targetId) return;
    notebookStorage.moveToTrash(targetId);
    reloadData();

    const remaining = notebookStorage.getPages().filter((p) => !p.isTrash);
    if (remaining.length > 0) {
      setActivePageId(remaining[0].id);
    } else {
      const initial = notebookStorage.ensureInitialDocument();
      setActivePageId(initial.id);
      reloadData();
    }
  };

  const handleRestorePage = (pageId: string) => {
    notebookStorage.restoreFromTrash(pageId);
    reloadData();
  };

  const handleDeletePermanently = (pageId: string) => {
    notebookStorage.deletePermanently(pageId);
    reloadData();
  };

  const handleEmptyTrash = () => {
    notebookStorage.emptyTrash();
    reloadData();
  };

  // Folder handlers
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

  const handleSaveFolder = (
    name: string,
    parentFolderId: string | null,
    icon?: string,
    color?: string
  ) => {
    if (folderToEdit) {
      notebookStorage.updateFolder(folderToEdit.id, {
        name,
        parentFolderId,
        icon: icon || folderToEdit.icon,
        color: color || folderToEdit.color,
      });
    } else {
      notebookStorage.createFolder(name, parentFolderId, icon || '📁', color);
    }
    reloadData();
  };

  const handleDeleteFolder = (folderId: string) => {
    notebookStorage.deleteFolder(folderId);
    reloadData();
    if (selectedFolderId === folderId) {
      setSelectedFolderId(null);
      setActiveSection('editor');
    }
  };

  // Import handler
  const handleImportDocument = async (file: File, folderId: string | null) => {
    const dummyPageId = `temp-${Date.now()}`;
    const parsedBlocks = await parseDocumentToBlocks(file, dummyPageId);
    const title = file.name.replace(/\.[^/.]+$/, '');
    const newPage = notebookStorage.createPage(
      title,
      folderId,
      parsedBlocks,
      {
        type: file.name.endsWith('.pdf') ? 'pdf' : file.name.endsWith('.docx') ? 'docx' : 'file',
        fileName: file.name,
        fileSize: file.size,
        importedAt: new Date().toISOString(),
      }
    );
    reloadData();
    setActivePageId(newPage.id);
    setActiveSection('editor');
  };

  // Export & Print handlers
  const handleExportMarkdown = () => {
    if (!activePageId || !activePage) return;
    const md = notebookStorage.exportPageAsMarkdown(activePageId);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activePage.title || 'Untitled'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportText = () => {
    if (!activePageId || !activePage) return;
    const txt = notebookStorage.exportPageAsText(activePageId);
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activePage.title || 'Untitled'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportDocx = () => {
    if (!activePageId || !activePage) return;
    const html = notebookStorage.exportPageAsDocxHtml(activePageId);
    const blob = new Blob([html], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activePage.title || 'Untitled'}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  // Render secondary library views (Trash, Recent, Starred, Folders)
  const renderSecondarySection = () => {
    const activePages = pages.filter((p) => !p.isTrash);
    const trashPages = pages.filter((p) => p.isTrash);

    // TRASH VIEW
    if (activeSection === 'trash') {
      return (
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#FAFBFD]">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8EDF3]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#172033]">Trash</h2>
                  <p className="text-xs text-[#64748B]">
                    {trashPages.length} deleted document(s)
                  </p>
                </div>
              </div>

              {trashPages.length > 0 && (
                <button
                  type="button"
                  onClick={handleEmptyTrash}
                  className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs transition-colors"
                >
                  Empty Trash
                </button>
              )}
            </div>

            {trashPages.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-400 space-y-1">
                <Trash2 className="w-8 h-8 mx-auto mb-2 text-slate-300 stroke-1" />
                <p className="font-semibold text-slate-600">Trash is empty</p>
                <p className="text-[11px] text-slate-400">
                  Documents you delete will appear here before permanent deletion.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-[#E8EDF3] rounded-2xl overflow-hidden divide-y divide-[#E8EDF3] shadow-2xs">
                {trashPages.map((page) => (
                  <div
                    key={page.id}
                    className="p-3.5 flex items-center justify-between hover:bg-[#FAFBFD] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-base">{page.icon || '📄'}</span>
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-semibold text-slate-800 truncate block">
                          {page.title || 'Untitled Document'}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Deleted on {new Date(page.deletedAt || page.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleRestorePage(page.id)}
                        className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-blue-50 hover:text-blue-600 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" /> Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePermanently(page.id)}
                        className="px-2.5 py-1 bg-white border border-red-200 hover:bg-red-50 text-red-600 rounded-lg text-xs font-medium cursor-pointer"
                      >
                        Delete Forever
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

    // LIST VIEW (Recent, Starred, All Documents, Imported Files, Folders)
    let displayList = activePages;
    let title = 'All Documents';
    let icon = <FileText className="w-5 h-5 text-[#2563EB]" />;

    if (activeSection === 'recent') {
      title = 'Recent Documents';
      icon = <Clock className="w-5 h-5 text-[#2563EB]" />;
      displayList = [...activePages].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    } else if (activeSection === 'starred') {
      title = 'Starred Documents';
      icon = <Star className="w-5 h-5 text-amber-500 fill-amber-400" />;
      displayList = activePages.filter((p) => p.isFavorite);
    } else if (activeSection === 'imported_files') {
      title = 'Imported Files';
      icon = <Download className="w-5 h-5 text-[#2563EB]" />;
      displayList = activePages.filter((p) => p.importedSource || p.fileAttachmentsCount);
    } else if (activeSection === 'folders') {
      const folder = folders.find((f) => f.id === selectedFolderId);
      title = folder ? `${folder.icon || '📁'} ${folder.name}` : 'Workspace Folders';
      icon = <Folder className="w-5 h-5 text-[#2563EB]" />;
      displayList = activePages.filter((p) => p.folderId === selectedFolderId);
    }

    return (
      <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#FAFBFD]">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#E8EDF3]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center font-bold">
                {icon}
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#172033]">{title}</h2>
                <p className="text-xs text-[#64748B]">
                  {displayList.length} document(s) in this view
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCreatePage(selectedFolderId)}
              className="px-3.5 py-1.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Document</span>
            </button>
          </div>

          {displayList.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-400 space-y-1">
              <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300 stroke-1" />
              <p className="font-semibold text-slate-600">No documents found</p>
              <p className="text-[11px] text-slate-400 mb-3">
                Create a new document or import files to begin writing.
              </p>
              <button
                type="button"
                onClick={() => handleCreatePage(selectedFolderId)}
                className="px-3.5 py-1.5 bg-[#2563EB] text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                + Create Document
              </button>
            </div>
          ) : (
            <div className="bg-white border border-[#E8EDF3] rounded-2xl overflow-hidden divide-y divide-[#E8EDF3] shadow-2xs">
              {displayList.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleSelectPage(p.id)}
                  className="p-3.5 flex items-center justify-between hover:bg-blue-50/40 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-base">{p.icon || '📄'}</span>
                    <div className="min-w-0">
                      <span className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-[#2563EB] truncate block">
                        {p.title || 'Untitled Document'}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {p.wordCount || 0} words · Last updated{' '}
                        {new Date(p.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {p.isFavorite && (
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                    )}
                    <span className="text-xs text-[#2563EB] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      Open &rarr;
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full w-full bg-white overflow-hidden select-none">
      {/* 1. LEFT SIDEBAR: Notebook Library (~240px, collapsible) */}
      <NotebookSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        activeSection={activeSection}
        onSelectSection={(sec) => setActiveSection(sec)}
        folders={folders}
        pages={pages}
        activePageId={activePageId}
        selectedFolderId={selectedFolderId}
        onSelectPage={handleSelectPage}
        onSelectFolder={(fId) => setSelectedFolderId(fId)}
        onCreatePage={handleCreatePage}
        onCreateFolder={handleOpenCreateFolder}
        onRenameFolder={handleOpenRenameFolder}
        onDeleteFolder={handleDeleteFolder}
        onImportFiles={() => setIsImportFilesOpen(true)}
        onMovePage={(pId, fId) => {
          notebookStorage.movePage(pId, fId);
          reloadData();
        }}
      />

      {/* 2. CENTRE: Open Canvas (The Centerpiece Workspace) */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-white min-w-0">
        {activeSection === 'editor' && activePage ? (
          <OpenCanvas
            page={activePage}
            blocks={blocks}
            saveStatus={saveStatus}
            canUndo={historyPointer > 0}
            canRedo={historyPointer < historyStack.length - 1}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onUpdatePageTitle={handleUpdatePageTitle}
            onUpdatePageMetadata={handleUpdatePageMetadata}
            onUpdateBlock={handleUpdateBlock}
            onInsertBlockAfter={handleInsertBlockAfter}
            onDeleteBlock={handleDeleteBlock}
            onDuplicateBlock={handleDuplicateBlock}
            onMoveBlock={handleMoveBlock}
            onChangeBlockType={handleChangeBlockType}
            onPasteLines={handlePasteLines}
            onToggleRightPanel={() => setRightPanelOpen(!rightPanelOpen)}
            isRightPanelOpen={rightPanelOpen}
            onDuplicatePage={handleDuplicatePage}
            onDeletePage={() => handleDeletePage(activePage.id)}
            folderName={activeFolder ? activeFolder.name : 'Master Workspace'}
            onOpenPdfModal={(url, title) => setPdfModal({ isOpen: true, url, title })}
            onOpenSubpage={(subpageId) => {
              if (subpageId) handleSelectPage(subpageId);
            }}
            onExportMarkdown={handleExportMarkdown}
            onExportText={handleExportText}
            onExportDocx={handleExportDocx}
            onPrint={handlePrint}
          />
        ) : (
          renderSecondarySection()
        )}
      </div>

      {/* 3. RIGHT CONTEXTUAL PANEL: Outline, Page, Properties (Collapsible) */}
      {activeSection === 'editor' && activePage && (
        <NotebookRightPanel
          isOpen={rightPanelOpen}
          onClose={() => setRightPanelOpen(false)}
          page={activePage}
          blocks={blocks}
          folders={folders}
          activeTab={rightPanelTab}
          onTabChange={(tab) => setRightPanelTab(tab)}
          onScrollToBlock={(blockId) => {
            const el = document.getElementById(blockId);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
          onUpdateLayoutSettings={(settings) =>
            handleUpdatePageMetadata({
              layoutSettings: {
                ...(activePage.layoutSettings || {
                  fontFamily: 'sans',
                  baseFontSize: 'base',
                  lineSpacing: 'normal',
                  canvasWidth: 'normal',
                  margins: 'normal',
                  a4Simulation: false,
                }),
                ...settings,
              },
            })
          }
          onUpdatePageMetadata={handleUpdatePageMetadata}
          onMoveToFolder={(folderId) => handleUpdatePageMetadata({ folderId })}
        />
      )}

      {/* MODALS */}
      <CreateFolderModal
        isOpen={isCreateFolderOpen}
        onClose={() => setIsCreateFolderOpen(false)}
        folders={folders}
        defaultParentFolderId={parentFolderForCreate}
        folderToEdit={folderToEdit}
        onSaveFolder={handleSaveFolder}
      />

      <ImportFilesModal
        isOpen={isImportFilesOpen}
        onClose={() => setIsImportFilesOpen(false)}
        folders={folders}
        defaultFolderId={selectedFolderId}
        onImportDocument={handleImportDocument}
      />

      <PdfViewerModal
        isOpen={pdfModal.isOpen}
        onClose={() => setPdfModal({ isOpen: false, url: '', title: '' })}
        url={pdfModal.url}
        title={pdfModal.title}
      />
    </div>
  );
};
