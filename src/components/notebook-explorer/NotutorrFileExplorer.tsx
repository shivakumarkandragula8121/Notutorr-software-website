import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Folder,
  FolderPlus,
  FileText,
  FileSpreadsheet,
  FileImage,
  File as FileIcon,
  FilePlus2,
  Upload,
  Search,
  LayoutGrid,
  List,
  TableProperties,
  Star,
  Clock,
  Trash2,
  Sparkles,
  PanelLeft,
  ClipboardPaste,
  RotateCcw,
  X,
  HardDrive,
  MoreHorizontal,
} from 'lucide-react';
import { notebookSystemService } from '../../services/notebookSystemService';
import { ExplorerBlockEditor } from './ExplorerBlockEditor';
import { ExplorerContextMenu, ContextMenuState } from './ExplorerContextMenu';
import { PdfStudioView } from '../notebook-v2/PdfStudioView';

type SmartView = 'folder' | 'recent' | 'starred' | 'trash';
type ViewMode = 'grid' | 'list' | 'details';
type SortBy = 'name' | 'date' | 'size' | 'type';

interface ExplorerTab {
  id: string;
  label: string;
  view: SmartView;
  folderId: string | null;
}

export const NotutorrFileExplorer: React.FC = () => {
  const [folders, setFolders] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [deletedFolders, setDeletedFolders] = useState<any[]>([]);
  const [deletedDocuments, setDeletedDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Navigation & Tabs
  const [tabs, setTabs] = useState<ExplorerTab[]>([
    { id: 'tab-main', label: 'My Notebook', view: 'folder', folderId: null },
  ]);
  const [activeTabId, setActiveTabId] = useState('tab-main');
  const [history, setHistory] = useState<{ view: SmartView; folderId: string | null }[]>([
    { view: 'folder', folderId: null },
  ]);
  const [historyIdx, setHistoryIdx] = useState(0);

  // UI State
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedTreeIds, setExpandedTreeIds] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortBy>('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [showNewMenu, setShowNewMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  // Panel 3 (Document Editor / PDF Studio / File Preview)
  const [activeDoc, setActiveDoc] = useState<any | null>(null);
  const [fullWidthEditor, setFullWidthEditor] = useState(false);

  // Context Menu, Clipboard & Move Modal
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [clipboard, setClipboard] = useState<{ kind: 'folder' | 'document'; mode: 'copy' | 'cut'; item: any } | null>(null);
  const [moveTarget, setMoveTarget] = useState<{ kind: 'folder' | 'document'; item: any } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const uploadInputRef = useRef<HTMLInputElement>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const loadTree = async () => {
    setLoading(true);
    try {
      const data = await notebookSystemService.getExplorerTree();
      if (data) {
        setFolders(data.folders || []);
        setDocuments(data.documents || []);
        setDeletedFolders(data.deletedFolders || []);
        setDeletedDocuments(data.deletedDocuments || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTree();
  }, []);

  const currentTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const currentView = currentTab.view;
  const currentFolderId = currentTab.folderId;

  const navigateTo = (view: SmartView, folderId: string | null = null) => {
    const label =
      view === 'recent'
        ? 'Recently Opened'
        : view === 'starred'
        ? 'Starred Items'
        : view === 'trash'
        ? 'Recycle Bin'
        : folderId
        ? folders.find((f) => f.id === folderId)?.name || 'Folder'
        : 'My Notebook';

    setTabs((prev) =>
      prev.map((t) => (t.id === activeTabId ? { ...t, view, folderId, label } : t))
    );
    const nextHist = history.slice(0, historyIdx + 1);
    nextHist.push({ view, folderId });
    setHistory(nextHist);
    setHistoryIdx(nextHist.length - 1);
    setSelectedKeys([]);
  };

  const goBack = () => {
    if (historyIdx <= 0) return;
    const target = history[historyIdx - 1];
    setHistoryIdx(historyIdx - 1);
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTabId ? { ...t, view: target.view, folderId: target.folderId } : t))
    );
  };

  const goForward = () => {
    if (historyIdx >= history.length - 1) return;
    const target = history[historyIdx + 1];
    setHistoryIdx(historyIdx + 1);
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTabId ? { ...t, view: target.view, folderId: target.folderId } : t))
    );
  };

  // Breadcrumb path
  const breadcrumbs: { id: string | null; name: string }[] = [];
  if (currentView === 'folder') {
    let cur = currentFolderId;
    const safety = new Set<string>();
    while (cur && !safety.has(cur)) {
      safety.add(cur);
      const f = folders.find((x) => x.id === cur);
      if (!f) break;
      breadcrumbs.unshift({ id: f.id, name: f.name });
      cur = f.parent_id;
    }
    breadcrumbs.unshift({ id: null, name: 'Workspace' });
  } else {
    breadcrumbs.push({
      id: null,
      name: currentView === 'recent' ? 'Recently Opened' : currentView === 'starred' ? 'Starred Items' : 'Recycle Bin',
    });
  }

  // Create Folder / Document
  const handleCreateFolder = async (parentId: string | null = currentFolderId) => {
    const name = window.prompt('New Folder Name:');
    if (!name?.trim()) return;
    await notebookSystemService.saveExplorerFolder({ parentId, name: name.trim() });
    notify(`Folder "${name.trim()}" created`);
    loadTree();
  };

  const handleCreateDocument = async (folderId: string | null = currentFolderId) => {
    const title = window.prompt('New Document / Page Title:', 'Untitled UPSC Notes');
    if (!title?.trim()) return;
    const res = await notebookSystemService.saveDocument({
      docType: 'note',
      folderId,
      title: title.trim(),
      contentJson: { blocks: [{ id: `blk-${Date.now()}`, type: 'paragraph', content: '' }] },
      plainText: '',
    });
    await loadTree();
    setActiveDoc({
      id: res.id,
      doc_type: 'note',
      folder_id: folderId,
      title: title.trim(),
      content_json: { blocks: [{ id: `blk-${Date.now()}`, type: 'paragraph', content: '' }] },
      metadata: { icon: '📘' },
    });
  };

  const handleUploadFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const up = await notebookSystemService.uploadFile(file.name, String(reader.result || ''), file.type);
          const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
          await notebookSystemService.saveDocument({
            docType: isPdf ? 'pdf' : file.type.startsWith('image/') ? 'visual' : 'file',
            folderId: currentView === 'folder' ? currentFolderId : null,
            title: file.name,
            fileUrl: up.fileUrl,
            fileName: up.fileName,
            fileMime: up.fileMime,
            fileSizeBytes: up.fileSizeBytes,
          });
          notify(`Uploaded ${file.name}`);
          loadTree();
        } catch {
          notify(`Failed to upload ${file.name}`);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Context Menu Actions
  const handleFolderAction = async (action: string, folder: any) => {
    if (action === 'open') navigateTo('folder', folder.id);
    else if (action === 'open-tab') {
      const newTabId = `tab-${Date.now()}`;
      setTabs((prev) => [...prev, { id: newTabId, label: folder.name, view: 'folder', folderId: folder.id }]);
      setActiveTabId(newTabId);
    } else if (action === 'new-folder') await handleCreateFolder(folder.id);
    else if (action === 'rename') {
      const next = window.prompt('Rename folder:', folder.name);
      if (next?.trim()) {
        await notebookSystemService.saveExplorerFolder({ ...folder, parentId: folder.parent_id, name: next.trim() });
        loadTree();
      }
    } else if (action === 'move') setMoveTarget({ kind: 'folder', item: folder });
    else if (action === 'copy') { setClipboard({ kind: 'folder', mode: 'copy', item: folder }); notify(`Copied "${folder.name}"`); }
    else if (action === 'duplicate') { await notebookSystemService.duplicateExplorerFolder(folder.id); notify('Folder duplicated'); loadTree(); }
    else if (action === 'star') {
      await notebookSystemService.saveExplorerFolder({ ...folder, parentId: folder.parent_id, isStarred: !folder.is_starred });
      loadTree();
    } else if (action.startsWith('color:')) {
      const color = action.split(':')[1];
      await notebookSystemService.saveExplorerFolder({ ...folder, parentId: folder.parent_id, color });
      loadTree();
    } else if (action === 'delete') {
      await notebookSystemService.deleteExplorerFolder(folder.id);
      notify(`Moved "${folder.name}" to Recycle Bin`);
      loadTree();
    }
  };

  const handleDocAction = async (action: string, doc: any) => {
    if (action === 'open' || action === 'preview') setActiveDoc(doc);
    else if (action === 'rename') {
      const next = window.prompt('Rename document:', doc.title);
      if (next?.trim()) {
        await notebookSystemService.saveDocument({ ...doc, folderId: doc.folder_id, title: next.trim(), saveVersion: false });
        loadTree();
      }
    } else if (action === 'move') setMoveTarget({ kind: 'document', item: doc });
    else if (action === 'copy') { setClipboard({ kind: 'document', mode: 'copy', item: doc }); notify(`Copied "${doc.title}"`); }
    else if (action === 'download') {
      if (doc.file_url) {
        const a = document.createElement('a');
        a.href = doc.file_url;
        a.download = doc.file_name || doc.title;
        a.click();
      } else {
        const blob = new Blob([doc.plain_text || ''], { type: 'text/plain' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${doc.title}.txt`;
        a.click();
      }
    } else if (action === 'share') {
      navigator.clipboard?.writeText(`${window.location.origin}/app?doc=${doc.id}`);
      notify('Document link copied to clipboard');
    } else if (action === 'star') {
      await notebookSystemService.saveDocument({ ...doc, folderId: doc.folder_id, isStarred: !doc.is_starred, saveVersion: false });
      loadTree();
    } else if (action === 'delete') {
      await notebookSystemService.deleteDocument(doc.id);
      if (activeDoc?.id === doc.id) setActiveDoc(null);
      notify(`Moved "${doc.title}" to Recycle Bin`);
      loadTree();
    }
  };

  const handlePaste = async () => {
    if (!clipboard) return;
    if (clipboard.kind === 'document') {
      await notebookSystemService.saveDocument({
        docType: clipboard.item.doc_type,
        folderId: currentView === 'folder' ? currentFolderId : null,
        title: `${clipboard.item.title} (Copy)`,
        contentJson: clipboard.item.content_json,
        plainText: clipboard.item.plain_text,
        fileUrl: clipboard.item.file_url,
        fileName: clipboard.item.file_name,
        fileMime: clipboard.item.file_mime,
      });
    } else {
      await notebookSystemService.saveExplorerFolder({
        parentId: currentView === 'folder' ? currentFolderId : null,
        name: `${clipboard.item.name} (Copy)`,
        color: clipboard.item.color,
      });
    }
    notify('Pasted successfully');
    loadTree();
  };

  // Filtered & Sorted Items for Panel 2
  const q = searchQuery.trim().toLowerCase();
  const visibleFolders =
    currentView === 'trash'
      ? deletedFolders
      : currentView === 'starred'
      ? folders.filter((f) => f.is_starred)
      : currentView === 'recent'
      ? []
      : folders.filter((f) => (q ? f.name.toLowerCase().includes(q) : (f.parent_id || null) === currentFolderId));

  const visibleDocsRaw =
    currentView === 'trash'
      ? deletedDocuments
      : currentView === 'starred'
      ? documents.filter((d) => d.is_starred)
      : currentView === 'recent'
      ? documents.slice(0, 25)
      : documents.filter((d) => (q ? d.title.toLowerCase().includes(q) || (d.plain_text || '').toLowerCase().includes(q) : (d.folder_id || null) === currentFolderId));

  const visibleDocs = [...visibleDocsRaw].sort((a, b) => {
    if (sortBy === 'date') return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    if (sortBy === 'size') return Number(b.file_size_bytes || 0) - Number(a.file_size_bytes || 0);
    if (sortBy === 'type') return String(a.doc_type).localeCompare(String(b.doc_type));
    return String(a.title).localeCompare(String(b.title));
  });

  const formatBytes = (bytes?: number) => {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (doc: any) => {
    const name = String(doc.file_name || doc.title || '').toLowerCase();
    if (doc.doc_type === 'pdf' || name.endsWith('.pdf')) return <FileText className="w-5 h-5 text-rose-400" />;
    if (name.endsWith('.xlsx') || name.endsWith('.xls')) return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
    if (doc.doc_type === 'visual' || /\.(png|jpe?g|svg|webp)$/.test(name)) return <FileImage className="w-5 h-5 text-amber-300" />;
    if (doc.doc_type === 'note' || doc.doc_type === 'document') return <FileText className="w-5 h-5 text-[#55B9F0]" />;
    return <FileIcon className="w-5 h-5 text-[#AFC2D4]" />;
  };

  // Recursive Left Tree Renderer
  const renderFolderTree = (parentId: string | null = null, depth = 0) => {
    const children = folders.filter((f) => (f.parent_id || null) === parentId);
    return children.map((f) => {
      const hasKids = folders.some((x) => x.parent_id === f.id);
      const isExpanded = expandedTreeIds.includes(f.id);
      const isSelected = currentView === 'folder' && currentFolderId === f.id;
      return (
        <div key={f.id}>
          <div
            style={{ paddingLeft: `${8 + depth * 14}px` }}
            onClick={() => navigateTo('folder', f.id)}
            onContextMenu={(e) => {
              e.preventDefault();
              setContextMenu({ x: e.clientX, y: e.clientY, kind: 'folder', item: f });
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={async (e) => {
              e.preventDefault();
              const draggedDocId = e.dataTransfer.getData('text/doc-id');
              if (draggedDocId) {
                await notebookSystemService.moveExplorerDocument(draggedDocId, f.id);
                notify(`Moved file to "${f.name}"`);
                loadTree();
              }
            }}
            className={`flex items-center gap-1.5 pr-2 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
              isSelected ? 'bg-[#17314A] text-[#55B9F0] font-bold' : 'text-[#AFC2D4] hover:bg-[#17314A]/60 hover:text-white'
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setExpandedTreeIds((prev) => (prev.includes(f.id) ? prev.filter((x) => x !== f.id) : [...prev, f.id]));
              }}
              className={`p-0.5 ${hasKids ? 'opacity-80' : 'opacity-0 pointer-events-none'}`}
            >
              {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>
            <Folder className="w-3.5 h-3.5 shrink-0" style={{ color: f.color || '#258FD0' }} />
            <span className="truncate flex-1">{f.name}</span>
          </div>
          {isExpanded && renderFolderTree(f.id, depth + 1)}
        </div>
      );
    });
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#0B1728] text-white overflow-hidden select-none">
      <input ref={uploadInputRef} type="file" multiple className="hidden" onChange={handleUploadFiles} />

      {/* ================================================================== */}
      {/* C. WINDOWS 11 STYLE TOP TOOLBAR                                    */}
      {/* ================================================================== */}
      <header className="px-3 py-2 bg-[#11253A] border-b border-[#29425B] flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
        <div className="flex items-center gap-1.5 flex-1 min-w-[260px]">
          <button type="button" onClick={() => setSidebarOpen((s) => !s)} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] hover:text-[#55B9F0] cursor-pointer" title="Toggle Explorer Sidebar">
            <PanelLeft className="w-4 h-4" />
          </button>
          <button type="button" onClick={goBack} disabled={historyIdx <= 0} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] disabled:opacity-40 cursor-pointer" title="Back">
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={goForward} disabled={historyIdx >= history.length - 1} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] disabled:opacity-40 cursor-pointer" title="Forward">
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Breadcrumb Bar */}
          <div className="flex-1 flex items-center gap-1 bg-[#0B1728] border border-[#29425B] rounded-lg px-2.5 py-1.5 overflow-x-auto">
            {breadcrumbs.map((bc, idx) => (
              <React.Fragment key={bc.id || `bc-${idx}`}>
                {idx > 0 && <ChevronRight className="w-3 h-3 text-[#AFC2D4] shrink-0" />}
                <button
                  type="button"
                  onClick={() => navigateTo('folder', bc.id)}
                  className="hover:text-[#55B9F0] font-semibold whitespace-nowrap cursor-pointer"
                >
                  {bc.name}
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Search + Actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#AFC2D4] absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Explorer..."
              className="pl-8 pr-3 py-1.5 rounded-lg bg-[#0B1728] border border-[#29425B] text-xs text-white w-44 sm:w-56 outline-none focus:border-[#55B9F0]"
            />
          </div>

          {/* + New Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNewMenu((s) => !s)}
              className="px-3 py-1.5 rounded-lg bg-[#258FD0] hover:bg-[#55B9F0] hover:text-[#0B1728] text-white font-bold flex items-center gap-1 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" /> New
            </button>
            {showNewMenu && (
              <div className="absolute right-0 mt-1 w-44 bg-[#11253A] border border-[#29425B] rounded-xl shadow-2xl py-1 z-40">
                <button type="button" onClick={() => { setShowNewMenu(false); handleCreateFolder(); }} className="w-full px-3 py-2 hover:bg-[#17314A] flex items-center gap-2 text-left cursor-pointer">
                  <FolderPlus className="w-3.5 h-3.5 text-[#55B9F0]" /> New Folder
                </button>
                <button type="button" onClick={() => { setShowNewMenu(false); handleCreateDocument(); }} className="w-full px-3 py-2 hover:bg-[#17314A] flex items-center gap-2 text-left cursor-pointer">
                  <FilePlus2 className="w-3.5 h-3.5 text-[#55B9F0]" /> New Page / Note
                </button>
              </div>
            )}
          </div>

          <button type="button" onClick={() => uploadInputRef.current?.click()} className="px-3 py-1.5 rounded-lg bg-[#17314A] border border-[#29425B] hover:border-[#55B9F0] flex items-center gap-1 cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#55B9F0]" /> Upload
          </button>

          {clipboard && (
            <button type="button" onClick={handlePaste} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold flex items-center gap-1 cursor-pointer">
              <ClipboardPaste className="w-3.5 h-3.5" /> Paste
            </button>
          )}

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)} className="px-2 py-1.5 rounded-lg bg-[#17314A] border border-[#29425B] text-xs">
            <option value="name">Sort: Name</option>
            <option value="date">Sort: Modified</option>
            <option value="size">Sort: Size</option>
            <option value="type">Sort: Type</option>
          </select>

          <div className="flex bg-[#0B1728] border border-[#29425B] rounded-lg p-0.5">
            <button type="button" onClick={() => setViewMode('grid')} className={`p-1 rounded cursor-pointer ${viewMode === 'grid' ? 'bg-[#258FD0]' : ''}`} title="Grid View"><LayoutGrid className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={() => setViewMode('list')} className={`p-1 rounded cursor-pointer ${viewMode === 'list' ? 'bg-[#258FD0]' : ''}`} title="List View"><List className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={() => setViewMode('details')} className={`p-1 rounded cursor-pointer ${viewMode === 'details' ? 'bg-[#258FD0]' : ''}`} title="Details View"><TableProperties className="w-3.5 h-3.5" /></button>
          </div>

          <div className="relative">
            <button type="button" onClick={() => setShowMoreMenu((s) => !s)} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] cursor-pointer" title="More Actions">
              <MoreHorizontal className="w-4 h-4" />
            </button>
            {showMoreMenu && (
              <div className="absolute right-0 mt-1 w-52 bg-[#11253A] border border-[#29425B] rounded-xl shadow-2xl py-1 z-40">
                <button
                  type="button"
                  onClick={async () => {
                    setShowMoreMenu(false);
                    await notebookSystemService.seedUpscExplorerFolders();
                    notify('UPSC GS 1–4 folders loaded');
                    loadTree();
                  }}
                  className="w-full px-3 py-2 hover:bg-[#17314A] flex items-center gap-2 text-left cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#55B9F0]" /> Load UPSC Folder Template
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Open Tabs Strip */}
      <div className="px-3 py-1 bg-[#0B1728] border-b border-[#29425B] flex items-center gap-1 overflow-x-auto shrink-0 text-[11px]">
        {tabs.map((t) => (
          <div
            key={t.id}
            onClick={() => setActiveTabId(t.id)}
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-t-lg border-x border-t cursor-pointer ${
              activeTabId === t.id ? 'bg-[#11253A] border-[#29425B] text-[#55B9F0] font-bold' : 'border-transparent text-[#AFC2D4] hover:text-white'
            }`}
          >
            <span>{t.label}</span>
            {tabs.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const next = tabs.filter((x) => x.id !== t.id);
                  setTabs(next);
                  if (activeTabId === t.id) setActiveTabId(next[0].id);
                }}
                className="hover:text-rose-400 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
      </div>

      {toast && (
        <div className="mx-3 mt-2 px-3 py-1.5 rounded-lg bg-[#17314A] border border-[#55B9F0] text-xs text-[#55B9F0] font-semibold shrink-0">
          {toast}
        </div>
      )}

      {/* ================================================================== */}
      {/* THREE-PANEL BODY                                                   */}
      {/* ================================================================== */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* PANEL 1: LEFT EXPLORER SIDEBAR */}
        {sidebarOpen && !fullWidthEditor && (
          <aside className="w-60 bg-[#11253A] border-r border-[#29425B] flex flex-col shrink-0 overflow-y-auto p-2.5 space-y-3">
            <div className="space-y-0.5 text-xs">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#AFC2D4]">Quick Access</div>
              {[
                { view: 'folder' as SmartView, label: 'Workspace Root', icon: HardDrive },
                { view: 'recent' as SmartView, label: 'Recently Opened', icon: Clock },
                { view: 'starred' as SmartView, label: 'Starred Items', icon: Star },
                { view: 'trash' as SmartView, label: 'Recycle Bin', icon: Trash2 },
              ].map((qa) => {
                const Icon = qa.icon;
                const active = currentView === qa.view && (qa.view !== 'folder' || currentFolderId === null);
                return (
                  <button
                    key={qa.view}
                    type="button"
                    onClick={() => navigateTo(qa.view, null)}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left cursor-pointer ${
                      active ? 'bg-[#17314A] text-[#55B9F0] font-bold' : 'text-[#AFC2D4] hover:bg-[#17314A]/60 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{qa.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[#29425B] pt-2 space-y-1">
              <div className="px-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#AFC2D4]">
                <span>Folders</span>
                <button type="button" onClick={() => handleCreateFolder(null)} className="hover:text-white cursor-pointer" title="New Root Folder">+</button>
              </div>
              {renderFolderTree(null)}
            </div>
          </aside>
        )}

        {/* PANEL 2: FILE EXPLORER CONTENT AREA */}
        {(!activeDoc || !fullWidthEditor) && (
          <section className={`${activeDoc ? 'hidden md:flex md:w-[44%] lg:w-[42%]' : 'flex-1 flex'} flex-col min-w-0 overflow-y-auto p-4`}>
            {loading ? (
              <div className="text-xs text-[#AFC2D4] p-8 text-center">Loading workspace...</div>
            ) : visibleFolders.length === 0 && visibleDocs.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3 border border-dashed border-[#29425B] rounded-2xl">
                <Folder className="w-10 h-10 text-[#258FD0]" />
                <div className="text-sm font-bold text-white">This folder is empty</div>
                <p className="text-xs text-[#AFC2D4] max-w-sm">
                  Create folders, write block-based UPSC notes, upload PDFs, or load the predefined GS Paper 1–4 folder template.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={async () => { await notebookSystemService.seedUpscExplorerFolders(); loadTree(); }}
                    className="px-3.5 py-2 rounded-xl bg-[#17314A] border border-[#55B9F0]/50 text-[#55B9F0] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Load UPSC Folders
                  </button>
                  <button type="button" onClick={() => handleCreateFolder()} className="px-3.5 py-2 rounded-xl bg-[#258FD0] text-white text-xs font-bold cursor-pointer">
                    + New Folder
                  </button>
                  <button type="button" onClick={() => handleCreateDocument()} className="px-3.5 py-2 rounded-xl bg-[#17314A] border border-[#29425B] text-white text-xs font-bold cursor-pointer">
                    + New Page
                  </button>
                </div>
              </div>
            ) : viewMode === 'details' ? (
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#29425B] text-[#AFC2D4] text-[11px] uppercase">
                    <th className="py-2 px-2">Name</th>
                    <th className="py-2 px-2">Type</th>
                    <th className="py-2 px-2">Size</th>
                    <th className="py-2 px-2">Modified</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#29425B]/50">
                  {visibleFolders.map((f) => (
                    <tr
                      key={f.id}
                      onDoubleClick={() => currentView !== 'trash' && navigateTo('folder', f.id)}
                      onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY, kind: 'folder', item: f }); }}
                      className="hover:bg-[#17314A]/60 cursor-pointer"
                    >
                      <td className="py-2 px-2 flex items-center gap-2 font-semibold"><Folder className="w-4 h-4" style={{ color: f.color }} /> {f.name}</td>
                      <td className="py-2 px-2 text-[#AFC2D4]">Folder</td>
                      <td className="py-2 px-2 text-[#AFC2D4]">—</td>
                      <td className="py-2 px-2 text-[#AFC2D4]">{new Date(f.updated_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {visibleDocs.map((d) => (
                    <tr
                      key={d.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/doc-id', d.id)}
                      onClick={() => currentView !== 'trash' && setActiveDoc(d)}
                      onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY, kind: 'document', item: d }); }}
                      className="hover:bg-[#17314A]/60 cursor-pointer"
                    >
                      <td className="py-2 px-2 flex items-center gap-2 font-semibold">{getFileIcon(d)} {d.title}</td>
                      <td className="py-2 px-2 uppercase text-[#AFC2D4]">{d.doc_type}</td>
                      <td className="py-2 px-2 text-[#AFC2D4]">{formatBytes(d.file_size_bytes)}</td>
                      <td className="py-2 px-2 text-[#AFC2D4]">{new Date(d.updated_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3' : 'space-y-1.5'}>
                {visibleFolders.map((f) => (
                  <div
                    key={f.id}
                    onClick={() => currentView !== 'trash' && navigateTo('folder', f.id)}
                    onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY, kind: 'folder', item: f }); }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={async (e) => {
                      e.preventDefault();
                      const draggedDocId = e.dataTransfer.getData('text/doc-id');
                      if (draggedDocId) {
                        await notebookSystemService.moveExplorerDocument(draggedDocId, f.id);
                        notify(`Moved to "${f.name}"`);
                        loadTree();
                      }
                    }}
                    className={`group rounded-xl border border-[#29425B] bg-[#11253A] hover:border-[#55B9F0] hover:bg-[#17314A] cursor-pointer transition-all ${
                      viewMode === 'grid' ? 'p-3.5 flex flex-col gap-2' : 'px-3 py-2 flex items-center justify-between'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Folder className="w-6 h-6 shrink-0" style={{ color: f.color || '#258FD0' }} />
                      <span className="text-xs font-bold text-white truncate">{f.name}</span>
                    </div>
                    {currentView === 'trash' && (
                      <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button type="button" onClick={async () => { await notebookSystemService.restoreExplorerFolder(f.id); loadTree(); }} className="px-2 py-1 rounded bg-emerald-600 text-[10px] font-bold flex items-center gap-1 cursor-pointer"><RotateCcw className="w-3 h-3" /> Restore</button>
                        <button type="button" onClick={async () => { await notebookSystemService.deleteExplorerFolder(f.id, true); loadTree(); }} className="px-2 py-1 rounded bg-rose-600 text-[10px] font-bold cursor-pointer">Delete</button>
                      </div>
                    )}
                  </div>
                ))}

                {visibleDocs.map((d) => {
                  const isSel = selectedKeys.includes(d.id);
                  return (
                    <div
                      key={d.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/doc-id', d.id)}
                      onClick={() => currentView !== 'trash' && setActiveDoc(d)}
                      onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY, kind: 'document', item: d }); }}
                      className={`group rounded-xl border cursor-pointer transition-all ${
                        activeDoc?.id === d.id || isSel
                          ? 'border-[#55B9F0] bg-[#17314A]'
                          : 'border-[#29425B] bg-[#11253A] hover:border-[#55B9F0]/60 hover:bg-[#17314A]/70'
                      } ${viewMode === 'grid' ? 'p-3.5 flex flex-col justify-between gap-2' : 'px-3 py-2 flex items-center justify-between'}`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isSel}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => setSelectedKeys((prev) => (prev.includes(d.id) ? prev.filter((x) => x !== d.id) : [...prev, d.id]))}
                        />
                        {getFileIcon(d)}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{d.title}</div>
                          <div className="text-[10px] text-[#AFC2D4]">
                            {d.doc_type.toUpperCase()} · {formatBytes(d.file_size_bytes)}
                          </div>
                        </div>
                      </div>

                      {currentView === 'trash' && (
                        <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={async () => { await notebookSystemService.restoreExplorerDocument(d.id); loadTree(); }} className="px-2 py-1 rounded bg-emerald-600 text-[10px] font-bold flex items-center gap-1 cursor-pointer"><RotateCcw className="w-3 h-3" /> Restore</button>
                          <button type="button" onClick={async () => { await notebookSystemService.deleteDocument(d.id, true); loadTree(); }} className="px-2 py-1 rounded bg-rose-600 text-[10px] font-bold cursor-pointer">Delete</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* PANEL 3: DOCUMENT WORKSPACE / PDF STUDIO / FILE PREVIEWER */}
        {activeDoc && (
          <section className="flex-1 min-w-0 h-full overflow-hidden flex flex-col">
            {activeDoc.doc_type === 'pdf' || String(activeDoc.file_name || '').toLowerCase().endsWith('.pdf') ? (
              <div className="flex-1 overflow-y-auto p-3 bg-[#0B1728] border-l border-[#29425B]">
                <div className="flex justify-end mb-2">
                  <button type="button" onClick={() => setActiveDoc(null)} className="px-3 py-1 rounded-lg bg-[#17314A] text-xs font-bold cursor-pointer">Close PDF</button>
                </div>
                <PdfStudioView
                  pdfs={[activeDoc]}
                  subjects={[]}
                  onRefresh={loadTree}
                  onExtractToNote={async (t, html) => {
                    const res = await notebookSystemService.saveDocument({
                      docType: 'note',
                      folderId: activeDoc.folder_id || null,
                      title: t,
                      contentJson: { blocks: [{ id: `blk-${Date.now()}`, type: 'paragraph', content: html.replace(/<[^>]+>/g, ' ') }] },
                      plainText: html.replace(/<[^>]+>/g, ' '),
                    });
                    await loadTree();
                    setActiveDoc({ id: res.id, doc_type: 'note', title: t, content_json: { blocks: [{ id: `blk-${Date.now()}`, type: 'paragraph', content: html.replace(/<[^>]+>/g, ' ') }] } });
                  }}
                />
              </div>
            ) : activeDoc.file_url && (activeDoc.doc_type === 'visual' || /\.(png|jpe?g|svg|webp)$/i.test(activeDoc.file_name || '')) ? (
              <div className="flex-1 bg-[#0B1728] border-l border-[#29425B] p-6 flex flex-col items-center justify-center space-y-4">
                <div className="flex items-center justify-between w-full max-w-2xl">
                  <h3 className="text-sm font-bold text-white">{activeDoc.title}</h3>
                  <button type="button" onClick={() => setActiveDoc(null)} className="px-3 py-1 rounded-lg bg-[#17314A] text-xs cursor-pointer">Close</button>
                </div>
                <img src={activeDoc.file_url} alt={activeDoc.title} className="max-h-[70vh] rounded-xl border border-[#29425B]" />
              </div>
            ) : (
              <ExplorerBlockEditor
                doc={activeDoc}
                isFullWidth={fullWidthEditor}
                onToggleFullWidth={() => setFullWidthEditor((f) => !f)}
                onClose={() => { setActiveDoc(null); setFullWidthEditor(false); }}
                onSaved={loadTree}
                onCreateSubpage={async (subTitle, fId) => {
                  const res = await notebookSystemService.saveDocument({
                    docType: 'note',
                    folderId: fId,
                    title: subTitle,
                    contentJson: { blocks: [{ id: `blk-${Date.now()}`, type: 'paragraph', content: '' }] },
                  });
                  await loadTree();
                  return { id: res.id };
                }}
                onOpenDocById={(id) => {
                  const found = documents.find((d) => d.id === id);
                  if (found) setActiveDoc(found);
                }}
              />
            )}
          </section>
        )}
      </div>

      {/* Right-Click Context Menu */}
      <ExplorerContextMenu
        menu={contextMenu}
        onClose={() => setContextMenu(null)}
        onFolderAction={handleFolderAction}
        onDocAction={handleDocAction}
      />

      {/* Move Target Modal */}
      {moveTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#11253A] border border-[#29425B] rounded-2xl max-w-sm w-full p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#29425B] pb-2">
              <span className="font-bold text-white">Move to Folder</span>
              <button type="button" onClick={() => setMoveTarget(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="max-h-60 overflow-y-auto space-y-1">
              <button
                type="button"
                onClick={async () => {
                  if (moveTarget.kind === 'document') await notebookSystemService.moveExplorerDocument(moveTarget.item.id, null);
                  else await notebookSystemService.saveExplorerFolder({ ...moveTarget.item, parentId: null });
                  setMoveTarget(null);
                  loadTree();
                }}
                className="w-full text-left px-3 py-2 rounded-lg bg-[#17314A] hover:bg-[#258FD0] font-bold cursor-pointer"
              >
                Workspace Root
              </button>
              {folders
                .filter((f) => moveTarget.kind !== 'folder' || f.id !== moveTarget.item.id)
                .map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={async () => {
                      if (moveTarget.kind === 'document') await notebookSystemService.moveExplorerDocument(moveTarget.item.id, f.id);
                      else await notebookSystemService.saveExplorerFolder({ ...moveTarget.item, parentId: f.id });
                      setMoveTarget(null);
                      loadTree();
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#17314A] flex items-center gap-2 cursor-pointer"
                  >
                    <Folder className="w-3.5 h-3.5" style={{ color: f.color }} /> {f.name}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
