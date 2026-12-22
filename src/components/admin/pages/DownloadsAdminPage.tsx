import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Folder,
  FolderPlus,
  Layers,
  LayoutDashboard,
  Library,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Tags,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  ACCESS_LEVEL_OPTIONS,
  DEFAULT_LIBRARY_SETTINGS,
  LIBRARY_ICON_OPTIONS,
  MONTH_NAMES,
} from '../../../utils/libraryConstants';
import {
  DigitalLibrarySettings,
  LibraryAccessLevel,
  LibraryBook,
  LibraryCategory,
  LibraryFolder,
  LibraryShelf,
  LibraryTagItem,
  LibraryVisibility,
} from '../../../types/downloads';
import { digitalLibraryService } from '../../../services/digitalLibraryService';
import { getLibraryIcon } from '../../views/library/BookshelfVisuals';

type LibraryAdminTab =
  | 'overview'
  | 'shelves'
  | 'categories'
  | 'folders'
  | 'books'
  | 'bulk-upload'
  | 'tags'
  | 'access-control'
  | 'analytics'
  | 'recycle-bin'
  | 'settings';

const ADMIN_TABS: Array<{ id: LibraryAdminTab; label: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Library Overview', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
  { id: 'shelves', label: 'Manage Shelves', icon: <Library className="w-3.5 h-3.5" /> },
  { id: 'categories', label: 'Manage Categories', icon: <Layers className="w-3.5 h-3.5" /> },
  { id: 'folders', label: 'Manage Folders', icon: <Folder className="w-3.5 h-3.5" /> },
  { id: 'books', label: 'Manage Books & PDFs', icon: <FileText className="w-3.5 h-3.5" /> },
  { id: 'bulk-upload', label: 'Bulk Upload', icon: <UploadCloud className="w-3.5 h-3.5" /> },
  { id: 'tags', label: 'Tags & Subjects', icon: <Tags className="w-3.5 h-3.5" /> },
  { id: 'access-control', label: 'Access Control', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  { id: 'recycle-bin', label: 'Recycle Bin', icon: <Trash2 className="w-3.5 h-3.5" /> },
  { id: 'settings', label: 'Library Settings', icon: <Settings className="w-3.5 h-3.5" /> },
];

export const DownloadsAdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<LibraryAdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Core data from DB
  const [dashboard, setDashboard] = useState<any>(null);
  const [shelves, setShelves] = useState<LibraryShelf[]>([]);
  const [categories, setCategories] = useState<LibraryCategory[]>([]);
  const [folders, setFolders] = useState<LibraryFolder[]>([]);
  const [books, setBooks] = useState<LibraryBook[]>([]);
  const [tags, setTags] = useState<LibraryTagItem[]>([]);
  const [recycleItems, setRecycleItems] = useState<any[]>([]);
  const [settings, setSettings] = useState<DigitalLibrarySettings>({ ...DEFAULT_LIBRARY_SETTINGS });

  // Shelf Modal State
  const [showShelfModal, setShowShelfModal] = useState(false);
  const [shelfForm, setShelfForm] = useState<Partial<LibraryShelf>>({
    id: '',
    name: '',
    description: '',
    coverImage: '',
    icon: 'BookOpen',
    accentColor: '#D4A853',
    structureHint: 'year_month',
    showEmptyFolders: false,
    displayOrder: 0,
    visibility: 'published',
    accessLevel: 'free',
  });
  const [uploadingShelfCover, setUploadingShelfCover] = useState(false);

  // Category Manager State
  const [catShelfFilter, setCatShelfFilter] = useState('');
  const [catForm, setCatForm] = useState<Partial<LibraryCategory>>({
    id: '',
    shelfId: '',
    name: '',
    description: '',
    coverImage: '',
    icon: 'FolderOpen',
    displayOrder: 0,
    visibility: 'published',
    accessLevel: 'inherit',
  });

  // Folder Manager State
  const [folderShelfFilter, setFolderShelfFilter] = useState('');
  const [folderParentFilter, setFolderParentFilter] = useState('');
  const [folderForm, setFolderForm] = useState<Partial<LibraryFolder>>({
    id: '',
    shelfId: '',
    categoryId: '',
    parentFolderId: '',
    name: '',
    folderType: 'year',
    year: new Date().getFullYear(),
    month: null,
    description: '',
    coverImage: '',
    displayOrder: 0,
    visibility: 'published',
    accessLevel: 'inherit',
    showEmpty: false,
  });

  // Books & PDFs Editor State
  const [bookSearch, setBookSearch] = useState('');
  const [bookShelfFilter, setBookShelfFilter] = useState('');
  const [showBookModal, setShowBookModal] = useState(false);
  const [pdfUploadProgress, setPdfUploadProgress] = useState<number | null>(null);
  const [uploadingBookCover, setUploadingBookCover] = useState(false);
  const [bookForm, setBookForm] = useState<any>({
    id: '',
    shelfId: '',
    categoryId: '',
    folderId: '',
    title: '',
    description: '',
    filePath: '',
    storageProvider: 'local',
    originalFilename: '',
    coverImage: '',
    fileSizeBytes: 0,
    fileSize: '0 KB',
    fileType: 'PDF',
    language: 'English',
    publicationYear: '',
    publicationMonth: '',
    subject: 'General Studies',
    examStage: 'Both',
    author: '',
    accessLevel: 'inherit',
    tagsInput: '',
    status: 'published',
    isFeatured: false,
  });

  // Bulk Upload Queue State
  const [bulkShelfId, setBulkShelfId] = useState('');
  const [bulkCategoryId, setBulkCategoryId] = useState('');
  const [bulkFolderId, setBulkFolderId] = useState('');
  const [bulkDefaultLang, setBulkDefaultLang] = useState('English');
  const [bulkDefaultSubject, setBulkDefaultSubject] = useState('General Studies');
  const [bulkDefaultAccess, setBulkDefaultAccess] = useState<LibraryAccessLevel>('inherit');
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkQueue, setBulkQueue] = useState<any[]>([]);

  // Tags Manager State
  const [tagName, setTagName] = useState('');
  const [tagKind, setTagKind] = useState<'subject' | 'tag'>('subject');
  const [tagColor, setTagColor] = useState('#3294FF');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3400);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [dashRes, treeRes] = await Promise.all([
        digitalLibraryService.getAdminDashboard().catch(() => null),
        digitalLibraryService.getAdminTree().catch(() => null),
      ]);
      if (dashRes?.success) setDashboard(dashRes);
      if (treeRes?.success) {
        setShelves(treeRes.shelves || []);
        setCategories(treeRes.categories || []);
        setFolders(treeRes.folders || []);
        setBooks(treeRes.books || []);
        setTags(treeRes.tags || []);
        if (treeRes.settings) setSettings(treeRes.settings);

        const firstShelf = treeRes.shelves?.[0]?.id || '';
        if (!catShelfFilter && firstShelf) setCatShelfFilter(firstShelf);
        if (!folderShelfFilter && firstShelf) setFolderShelfFilter(firstShelf);
        if (!bulkShelfId && firstShelf) setBulkShelfId(firstShelf);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadRecycleBin = async () => {
    try {
      const items = await digitalLibraryService.getRecycleBin();
      setRecycleItems(items);
    } catch {}
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (activeTab === 'recycle-bin') {
      loadRecycleBin();
    }
  }, [activeTab]);

  // Folder full indented label builder for dropdowns
  const getFolderPathLabel = (folderId: string): string => {
    const fMap = new Map(folders.map((f) => [f.id, f]));
    const parts: string[] = [];
    let cur = fMap.get(folderId);
    const seen = new Set<string>();
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      parts.unshift(cur.name);
      cur = cur.parentFolderId ? fMap.get(cur.parentFolderId) : undefined;
    }
    return parts.join(' → ');
  };

  const shelfMap = useMemo(() => new Map(shelves.map((s) => [s.id, s])), [shelves]);

  // =========================================================================
  // SHELF HANDLERS
  // =========================================================================

  const openAddShelf = () => {
    setShelfForm({
      id: '',
      name: '',
      description: '',
      coverImage: '',
      icon: 'BookOpen',
      accentColor: '#D4A853',
      structureHint: 'year_month',
      showEmptyFolders: false,
      displayOrder: shelves.length,
      visibility: 'published',
      accessLevel: 'free',
    });
    setShowShelfModal(true);
  };

  const handleUploadShelfCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingShelfCover(true);
    try {
      const res = await digitalLibraryService.uploadBinaryFile(file, { kind: 'cover', shelfSlug: 'shelves' });
      setShelfForm((p) => ({ ...p, coverImage: res.coverUrl || '' }));
      notify('Shelf cover uploaded!');
    } catch (err: any) {
      notify(err?.message || 'Cover upload failed.');
    } finally {
      setUploadingShelfCover(false);
      e.target.value = '';
    }
  };

  const handleSaveShelf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shelfForm.name?.trim()) return notify('Shelf name is required.');
    try {
      await digitalLibraryService.saveShelf({
        ...shelfForm,
        name: shelfForm.name.trim(),
      });
      setShowShelfModal(false);
      await loadAll();
      notify(`Bookshelf "${shelfForm.name.trim()}" saved & synced!`);
    } catch (err: any) {
      notify(err?.message || 'Failed to save shelf.');
    }
  };

  const handleMoveShelf = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= shelves.length) return;
    const copy = [...shelves];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setShelves(copy);
    try {
      await digitalLibraryService.reorderShelves(copy.map((s) => s.id));
      notify('Shelf order updated.');
    } catch (err: any) {
      notify(err?.message || 'Reorder failed.');
    }
  };

  const handleToggleShelfVisibility = async (shelf: LibraryShelf) => {
    const nextVis: LibraryVisibility = shelf.visibility === 'published' ? 'draft' : 'published';
    try {
      await digitalLibraryService.saveShelf({ ...shelf, visibility: nextVis });
      await loadAll();
      notify(`"${shelf.name}" ${nextVis === 'published' ? 'published' : 'unpublished'}.`);
    } catch (err: any) {
      notify(err?.message || 'Visibility update failed.');
    }
  };

  const handleDeleteShelf = async (shelf: LibraryShelf) => {
    if (!confirm(`Move shelf "${shelf.name}" to Recycle Bin? Existing child folders/PDFs remain protected.`)) return;
    try {
      await digitalLibraryService.deleteShelf(shelf.id);
      await loadAll();
      notify(`"${shelf.name}" moved to Recycle Bin.`);
    } catch (err: any) {
      notify(err?.message || 'Delete failed.');
    }
  };

  // =========================================================================
  // CATEGORY & FOLDER HANDLERS
  // =========================================================================

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetShelf = catForm.shelfId || catShelfFilter;
    if (!targetShelf || !catForm.name?.trim()) return notify('Select shelf and enter category name.');
    try {
      await digitalLibraryService.saveCategory({
        ...catForm,
        shelfId: targetShelf,
        name: catForm.name.trim(),
      });
      setCatForm({
        id: '',
        shelfId: targetShelf,
        name: '',
        description: '',
        coverImage: '',
        icon: 'FolderOpen',
        displayOrder: 0,
        visibility: 'published',
        accessLevel: 'inherit',
      });
      await loadAll();
      notify('Category saved!');
    } catch (err: any) {
      notify(err?.message || 'Failed to save category.');
    }
  };

  const handleSaveFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetShelf = folderForm.shelfId || folderShelfFilter;
    if (!targetShelf || !folderForm.name?.trim()) return notify('Select shelf and enter folder name.');
    try {
      await digitalLibraryService.saveFolder({
        ...folderForm,
        shelfId: targetShelf,
        parentFolderId: folderForm.parentFolderId || folderParentFilter || null,
        name: folderForm.name.trim(),
      });
      setFolderForm({
        id: '',
        shelfId: targetShelf,
        categoryId: folderForm.categoryId || '',
        parentFolderId: folderParentFilter || '',
        name: '',
        folderType: 'folder',
        year: folderForm.year ?? null,
        month: null,
        description: '',
        coverImage: '',
        displayOrder: 0,
        visibility: 'published',
        accessLevel: 'inherit',
        showEmpty: false,
      });
      await loadAll();
      notify('Folder saved!');
    } catch (err: any) {
      notify(err?.message || 'Failed to save folder.');
    }
  };

  const handleQuickCreate12Months = async (parentYearFolder: LibraryFolder) => {
    if (
      !confirm(
        `Create 12 monthly subfolders (January – December) inside "${parentYearFolder.name}"?`
      )
    ) {
      return;
    }
    try {
      for (let i = 0; i < MONTH_NAMES.length; i++) {
        await digitalLibraryService.saveFolder({
          shelfId: parentYearFolder.shelfId,
          categoryId: parentYearFolder.categoryId || null,
          parentFolderId: parentYearFolder.id,
          name: MONTH_NAMES[i],
          folderType: 'month',
          year: parentYearFolder.year || Number(parentYearFolder.name) || new Date().getFullYear(),
          month: i + 1,
          displayOrder: i,
          visibility: 'published',
          accessLevel: 'inherit',
          showEmpty: false,
        });
      }
      await loadAll();
      notify(`Created January–December folders inside ${parentYearFolder.name}!`);
    } catch (err: any) {
      notify(err?.message || 'Failed creating monthly folders.');
    }
  };

  // =========================================================================
  // BOOK / PDF HANDLERS
  // =========================================================================

  const openAddBookModal = () => {
    setBookForm({
      id: '',
      shelfId: bookShelfFilter || shelves[0]?.id || '',
      categoryId: '',
      folderId: '',
      title: '',
      description: '',
      filePath: '',
      storageProvider: 'local',
      originalFilename: '',
      coverImage: '',
      fileSizeBytes: 0,
      fileSize: '0 KB',
      fileType: 'PDF',
      language: 'English',
      publicationYear: '',
      publicationMonth: '',
      subject: tags.find((t) => t.kind === 'subject')?.name || 'General Studies',
      examStage: 'Both',
      author: '',
      accessLevel: 'inherit',
      tagsInput: '',
      status: 'published',
      isFeatured: false,
    });
    setPdfUploadProgress(null);
    setShowBookModal(true);
  };

  const openEditBookModal = (b: LibraryBook) => {
    setBookForm({
      ...b,
      categoryId: b.categoryId || '',
      folderId: b.folderId || '',
      publicationYear: b.publicationYear || '',
      publicationMonth: b.publicationMonth || '',
      tagsInput: (b.tags || []).join(', '),
      filePath: '',
    });
    setPdfUploadProgress(null);
    setShowBookModal(true);
  };

  const handleBookPdfSelect = async (file: File) => {
    const shelfSlug = shelfMap.get(bookForm.shelfId)?.slug || 'general';
    setPdfUploadProgress(5);
    try {
      const res = await digitalLibraryService.uploadBinaryFile(file, {
        kind: 'pdf',
        shelfSlug,
        onProgress: (pct) => setPdfUploadProgress(pct),
      });
      setBookForm((prev: any) => ({
        ...prev,
        filePath: res.filePath,
        storageProvider: res.storageProvider,
        originalFilename: res.originalFilename,
        fileSizeBytes: res.fileSizeBytes,
        fileSize: res.fileSize,
        fileType: res.fileType,
        title: prev.title || res.extractedMeta?.title || file.name.replace(/\.pdf$/i, ''),
        publicationYear: prev.publicationYear || res.extractedMeta?.year || '',
        publicationMonth: prev.publicationMonth || res.extractedMeta?.month || '',
        language: res.extractedMeta?.language || prev.language,
      }));
      notify(`PDF "${file.name}" uploaded securely!`);
    } catch (err: any) {
      notify(err?.message || 'PDF upload failed.');
    } finally {
      setPdfUploadProgress(null);
    }
  };

  const handleBookCoverSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBookCover(true);
    try {
      const res = await digitalLibraryService.uploadBinaryFile(file, {
        kind: 'cover',
        shelfSlug: 'covers',
      });
      setBookForm((p: any) => ({ ...p, coverImage: res.coverUrl || '' }));
      notify('Book cover uploaded!');
    } catch (err: any) {
      notify(err?.message || 'Cover upload failed.');
    } finally {
      setUploadingBookCover(false);
      e.target.value = '';
    }
  };

  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookForm.shelfId || !bookForm.title?.trim()) {
      return notify('Shelf and Book Title are required.');
    }
    if (!bookForm.id && !bookForm.filePath) {
      return notify('Please upload a PDF file first.');
    }
    try {
      await digitalLibraryService.saveBook({
        ...bookForm,
        title: bookForm.title.trim(),
        tags: bookForm.tagsInput
          ? bookForm.tagsInput.split(',').map((t: string) => t.trim()).filter(Boolean)
          : [],
      });
      setShowBookModal(false);
      await loadAll();
      notify(`Book "${bookForm.title.trim()}" saved!`);
    } catch (err: any) {
      notify(err?.message || 'Failed to save book.');
    }
  };

  // =========================================================================
  // BULK UPLOAD HANDLERS
  // =========================================================================

  const handleBulkFilesSelected = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.name.toLowerCase().endsWith('.pdf'));
    if (list.length === 0) return notify('Please select PDF files (.pdf).');
    if (!bulkShelfId) return notify('Select a target Shelf first.');

    setBulkUploading(true);
    const shelfSlug = shelfMap.get(bulkShelfId)?.slug || 'general';
    const nextRows: any[] = [];
    for (const file of list) {
      try {
        const uploaded = await digitalLibraryService.uploadBinaryFile(file, {
          kind: 'pdf',
          shelfSlug,
        });
        nextRows.push({
          tempId: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          shelfId: bulkShelfId,
          categoryId: bulkCategoryId || '',
          folderId: bulkFolderId || '',
          title: uploaded.extractedMeta?.title || file.name.replace(/\.pdf$/i, ''),
          publicationYear: uploaded.extractedMeta?.year || '',
          publicationMonth: uploaded.extractedMeta?.month || '',
          language: uploaded.extractedMeta?.language || bulkDefaultLang,
          subject: bulkDefaultSubject,
          accessLevel: bulkDefaultAccess,
          filePath: uploaded.filePath,
          storageProvider: uploaded.storageProvider,
          originalFilename: uploaded.originalFilename,
          fileSizeBytes: uploaded.fileSizeBytes,
          fileSize: uploaded.fileSize,
          fileType: uploaded.fileType,
          error: '',
        });
      } catch (err: any) {
        nextRows.push({
          tempId: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: file.name,
          error: err?.message || 'Upload failed',
        });
      }
    }
    setBulkQueue((prev) => [...prev, ...nextRows]);
    setBulkUploading(false);
    notify(`Processed ${nextRows.length} file(s). Review metadata before publishing.`);
  };

  const handleCommitBulk = async (targetStatus: 'draft' | 'published') => {
    const valid = bulkQueue.filter((item) => !item.error && item.filePath && item.title?.trim());
    if (valid.length === 0) return notify('No valid uploaded PDFs in queue.');
    try {
      await digitalLibraryService.saveBulkBooks(
        valid.map((v) => ({
          ...v,
          status: targetStatus,
        }))
      );
      setBulkQueue([]);
      await loadAll();
      notify(
        `${valid.length} PDFs ${targetStatus === 'published' ? 'published to Digital Library' : 'saved as drafts'}!`
      );
      setActiveTab('books');
    } catch (err: any) {
      notify(err?.message || 'Bulk save failed.');
    }
  };

  const filteredAdminBooks = books.filter((b) => {
    if (bookShelfFilter && b.shelfId !== bookShelfFilter) return false;
    const q = bookSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      b.title.toLowerCase().includes(q) ||
      (b.subject || '').toLowerCase().includes(q) ||
      (b.language || '').toLowerCase().includes(q)
    );
  });

  const stats = dashboard?.stats || {
    totalShelves: shelves.length,
    totalCategories: categories.length,
    totalFolders: folders.length,
    totalBooks: books.length,
    publishedBooks: books.filter((b) => b.status === 'published').length,
    draftBooks: books.filter((b) => b.status === 'draft').length,
    totalStorageFormatted: '0 KB',
    totalViews: 0,
    totalDownloads: 0,
    recycleBinCount: recycleItems.length,
  };

  return (
    <div className="space-y-4 text-[#F4F7FC]">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* Header + 11 Admin Navigation Tabs */}
      <div className="bg-[#101622] border border-[#223047] rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3B2214] to-[#1D1008] border border-[#D4A853]/60 text-[#F6D37A] flex items-center justify-center">
              <Library className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black text-white tracking-tight">
                DIGITAL LIBRARY MANAGEMENT
              </h1>
              <p className="text-[11px] text-[#8E9BB0]">
                Manage dynamic wooden bookshelves, categories, nested folders, PDFs, access policies & analytics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.open('/app', '_blank', 'noopener,noreferrer')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview Student Library
            </button>
            <button
              type="button"
              onClick={loadAll}
              className="p-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-white cursor-pointer"
              title="Refresh Library Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {ADMIN_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#D4A853] text-[#111827] shadow-sm'
                  : 'text-[#A6B1C2] hover:text-white hover:bg-[#172235]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.id === 'recycle-bin' && Number(stats.recycleBinCount || 0) > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px]">
                  {stats.recycleBinCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ====================================================================
          1. LIBRARY OVERVIEW
         ==================================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Total Shelves', value: stats.totalShelves, accent: 'text-[#F6D37A]' },
              { label: 'Categories', value: stats.totalCategories, accent: 'text-sky-400' },
              { label: 'Nested Folders', value: stats.totalFolders, accent: 'text-indigo-400' },
              { label: 'Uploaded PDFs', value: stats.totalBooks, accent: 'text-emerald-400' },
              { label: 'Storage Used', value: stats.totalStorageFormatted, accent: 'text-amber-300' },
              { label: 'Reads / Downloads', value: `${stats.totalViews} / ${stats.totalDownloads}`, accent: 'text-cyan-300' },
            ].map((card) => (
              <div key={card.label} className="p-4 rounded-2xl bg-[#101622] border border-[#223047]">
                <div className="text-[11px] font-semibold text-[#8E9BB0]">{card.label}</div>
                <div className={`text-xl font-black mt-1 ${card.accent}`}>{card.value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Recently Uploaded PDFs</h3>
                <button
                  type="button"
                  onClick={openAddBookModal}
                  className="text-xs font-bold text-[#3294FF] hover:underline cursor-pointer"
                >
                  + Upload PDF
                </button>
              </div>
              {(dashboard?.recentlyUploaded || []).length === 0 ? (
                <div className="text-xs text-[#8E9BB0] py-8 text-center border border-dashed border-[#293A52] rounded-xl">
                  No PDFs uploaded yet. Use Manage Books & PDFs or Bulk Upload to publish resources.
                </div>
              ) : (
                <div className="space-y-2">
                  {dashboard.recentlyUploaded.map((b: any) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#141D2E] border border-[#24344F] text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{b.title}</div>
                        <div className="text-[10px] text-[#8E9BB0]">
                          {b.shelfName} · {b.language} · {b.fileSize}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          b.status === 'published'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">Quick Library Actions & Audit Log</h3>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={openAddShelf}
                  className="p-3 rounded-xl bg-[#172235] hover:bg-[#1E2D45] border border-[#293A52] font-bold text-left cursor-pointer"
                >
                  + Create New Bookshelf
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('folders')}
                  className="p-3 rounded-xl bg-[#172235] hover:bg-[#1E2D45] border border-[#293A52] font-bold text-left cursor-pointer"
                >
                  + Build Year / Class Folders
                </button>
                <button
                  type="button"
                  onClick={openAddBookModal}
                  className="p-3 rounded-xl bg-[#172235] hover:bg-[#1E2D45] border border-[#293A52] font-bold text-left cursor-pointer"
                >
                  + Upload Book / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('bulk-upload')}
                  className="p-3 rounded-xl bg-[#172235] hover:bg-[#1E2D45] border border-[#293A52] font-bold text-left cursor-pointer"
                >
                  + Bulk Upload PDFs
                </button>
              </div>
              <div className="space-y-1.5 pt-2 max-h-48 overflow-y-auto">
                {(dashboard?.auditLogs || []).slice(0, 8).map((log: any) => (
                  <div key={log.id} className="text-[11px] text-[#94A5BE] flex items-center justify-between border-b border-[#1C283B] pb-1">
                    <span className="truncate">
                      <span className="text-[#F6D37A] font-semibold">{log.action}</span> · {log.entityTitle || log.entity_title}
                    </span>
                    <span className="text-[10px] text-[#6E7E98] shrink-0">
                      {new Date(log.createdAt || log.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          2. MANAGE SHELVES
         ==================================================================== */}
      {activeTab === 'shelves' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">Manage Bookshelves ({shelves.length})</h3>
              <p className="text-xs text-[#8E9BB0]">
                Every published shelf appears dynamically inside the student Digital Library cabinet.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openAddShelf}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4A853] hover:bg-[#C3943E] text-[#111827] text-xs font-black cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Shelf
              </button>
            </div>
          </div>

          <div className="grid gap-2.5">
            {shelves.map((shelf, idx) => (
              <div
                key={shelf.id}
                className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#141D2E] border border-[#263650]"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-[#2A180D] border border-[#D4A853]/50 text-[#F6D37A] flex items-center justify-center shrink-0">
                    {getLibraryIcon(shelf.icon, 'w-5 h-5')}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-white">{shelf.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          shelf.visibility === 'published'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-600/40 text-slate-300'
                        }`}
                      >
                        {shelf.visibility}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#1B2A42] text-[10px] font-semibold text-[#93C5FD]">
                        Access: {shelf.accessLevel}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#8E9BB0] truncate">{shelf.description}</div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleMoveShelf(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg bg-[#1A2538] border border-[#293A52] disabled:opacity-40 cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveShelf(idx, 1)}
                    disabled={idx === shelves.length - 1}
                    className="p-1.5 rounded-lg bg-[#1A2538] border border-[#293A52] disabled:opacity-40 cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleShelfVisibility(shelf)}
                    className="p-1.5 rounded-lg bg-[#1A2538] border border-[#293A52] text-[#A6B1C2] hover:text-white cursor-pointer"
                    title={shelf.visibility === 'published' ? 'Unpublish' : 'Publish'}
                  >
                    {shelf.visibility === 'published' ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShelfForm({ ...shelf });
                      setShowShelfModal(true);
                    }}
                    className="p-1.5 rounded-lg bg-[#1A2538] border border-[#293A52] text-[#3294FF] cursor-pointer"
                    title="Edit Shelf"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteShelf(shelf)}
                    className="p-1.5 rounded-lg bg-[#1A2538] border border-[#293A52] text-rose-400 cursor-pointer"
                    title="Move to Recycle Bin"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ====================================================================
          3. MANAGE CATEGORIES
         ==================================================================== */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <form
            onSubmit={handleSaveCategory}
            className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-3 text-xs h-fit"
          >
            <h3 className="text-sm font-bold text-white">
              {catForm.id ? 'Edit Category' : 'Add Category to Shelf'}
            </h3>
            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Target Shelf *</label>
              <select
                value={catForm.shelfId || catShelfFilter}
                onChange={(e) => {
                  setCatShelfFilter(e.target.value);
                  setCatForm((p) => ({ ...p, shelfId: e.target.value }));
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              >
                {shelves.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Category Name *</label>
              <input
                value={catForm.name || ''}
                onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Monthly Magazines, Class 12, Annual Compilations"
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Description</label>
              <textarea
                rows={2}
                value={catForm.description || ''}
                onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Icon</label>
                <select
                  value={catForm.icon || 'FolderOpen'}
                  onChange={(e) => setCatForm((p) => ({ ...p, icon: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  {LIBRARY_ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>{ic}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Visibility</label>
                <select
                  value={catForm.visibility || 'published'}
                  onChange={(e) => setCatForm((p) => ({ ...p, visibility: e.target.value as LibraryVisibility }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft / Hidden</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] text-white font-bold cursor-pointer"
              >
                {catForm.id ? 'Update Category' : 'Create Category'}
              </button>
              {catForm.id && (
                <button
                  type="button"
                  onClick={() => setCatForm({ id: '', shelfId: catShelfFilter, name: '', description: '', icon: 'FolderOpen', visibility: 'published', accessLevel: 'inherit' })}
                  className="px-3 py-2 rounded-xl bg-[#172235] text-[#A6B1C2] cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-2 bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">
                Categories ({categories.filter((c) => !catShelfFilter || c.shelfId === catShelfFilter).length})
              </h3>
              <select
                value={catShelfFilter}
                onChange={(e) => setCatShelfFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#0B111C] border border-[#293A52] text-xs text-white"
              >
                <option value="">All Shelves</option>
                {shelves.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              {categories
                .filter((c) => !catShelfFilter || c.shelfId === catShelfFilter)
                .map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#141D2E] border border-[#24344F] text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">{cat.name}</div>
                      <div className="text-[10px] text-[#8E9BB0]">
                        Shelf: {shelfMap.get(cat.shelfId)?.name || cat.shelfId} · {cat.visibility}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCatForm({ ...cat })}
                        className="p-1.5 rounded-lg bg-[#1A2538] text-[#3294FF] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Move category "${cat.name}" to Recycle Bin?`)) return;
                          await digitalLibraryService.deleteCategory(cat.id);
                          await loadAll();
                          notify('Category moved to Recycle Bin.');
                        }}
                        className="p-1.5 rounded-lg bg-[#1A2538] text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              {categories.filter((c) => !catShelfFilter || c.shelfId === catShelfFilter).length === 0 && (
                <div className="text-xs text-[#8E9BB0] py-8 text-center border border-dashed border-[#293A52] rounded-xl">
                  No categories added for this shelf yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          4. MANAGE NESTED FOLDERS
         ==================================================================== */}
      {activeTab === 'folders' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <form
            onSubmit={handleSaveFolder}
            className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-3 text-xs h-fit"
          >
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FolderPlus className="w-4 h-4 text-[#D4A853]" />
              {folderForm.id ? 'Edit Folder' : 'Create Folder / Year / Class'}
            </h3>

            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Shelf *</label>
              <select
                value={folderForm.shelfId || folderShelfFilter}
                onChange={(e) => {
                  setFolderShelfFilter(e.target.value);
                  setFolderParentFilter('');
                  setFolderForm((p) => ({ ...p, shelfId: e.target.value, categoryId: '', parentFolderId: '' }));
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              >
                {shelves.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Category (optional)</label>
              <select
                value={folderForm.categoryId || ''}
                onChange={(e) => setFolderForm((p) => ({ ...p, categoryId: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              >
                <option value="">Shelf Root (No Category)</option>
                {categories
                  .filter((c) => c.shelfId === (folderForm.shelfId || folderShelfFilter))
                  .map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Parent Folder (optional nesting)</label>
              <select
                value={folderForm.parentFolderId || folderParentFilter}
                onChange={(e) => {
                  setFolderParentFilter(e.target.value);
                  setFolderForm((p) => ({ ...p, parentFolderId: e.target.value }));
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              >
                <option value="">Top-Level Folder</option>
                {folders
                  .filter((f) => f.shelfId === (folderForm.shelfId || folderShelfFilter) && f.id !== folderForm.id)
                  .map((f) => (
                    <option key={f.id} value={f.id}>{getFolderPathLabel(f.id)}</option>
                  ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Folder Type</label>
                <select
                  value={folderForm.folderType || 'folder'}
                  onChange={(e) => setFolderForm((p) => ({ ...p, folderType: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  <option value="year">Year Shelf (e.g. 2026)</option>
                  <option value="month">Month Edition (Jan–Dec)</option>
                  <option value="class">NCERT Class (6–12)</option>
                  <option value="subject">Subject Folder</option>
                  <option value="exam">Exam Stage / Paper</option>
                  <option value="series">Test Series Folder</option>
                  <option value="folder">Custom Folder</option>
                </select>
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Year (optional)</label>
                <input
                  type="number"
                  value={folderForm.year ?? ''}
                  onChange={(e) => setFolderForm((p) => ({ ...p, year: e.target.value ? Number(e.target.value) : null }))}
                  placeholder="2026"
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>
            </div>

            {folderForm.folderType === 'month' && (
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Month (1–12)</label>
                <select
                  value={folderForm.month ?? ''}
                  onChange={(e) => {
                    const m = Number(e.target.value);
                    setFolderForm((p) => ({
                      ...p,
                      month: m || null,
                      name: m ? MONTH_NAMES[m - 1] : p.name,
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  <option value="">Select Month</option>
                  {MONTH_NAMES.map((m, i) => (
                    <option key={m} value={i + 1}>{m}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Folder Name *</label>
              <input
                value={folderForm.name || ''}
                onChange={(e) => setFolderForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. 2026, January, Class 12, Geography"
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              />
            </div>

            <label className="flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(folderForm.showEmpty)}
                onChange={(e) => setFolderForm((p) => ({ ...p, showEmpty: e.target.checked }))}
              />
              <span>Show this folder to students even when empty</span>
            </label>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#D4A853] hover:bg-[#C3943E] text-[#111827] font-black cursor-pointer"
            >
              {folderForm.id ? 'Update Folder' : 'Create Folder'}
            </button>
          </form>

          <div className="lg:col-span-2 bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Folder Hierarchy</h3>
              <select
                value={folderShelfFilter}
                onChange={(e) => setFolderShelfFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#0B111C] border border-[#293A52] text-xs text-white"
              >
                <option value="">All Shelves</option>
                {shelves.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2 max-h-[540px] overflow-y-auto">
              {folders
                .filter((f) => !folderShelfFilter || f.shelfId === folderShelfFilter)
                .map((f) => (
                  <div
                    key={f.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#141D2E] border border-[#24344F] text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-white flex items-center gap-2">
                        <Folder className="w-3.5 h-3.5 text-[#D4A853]" />
                        <span>{getFolderPathLabel(f.id)}</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#1B2A42] text-[10px] text-[#93C5FD]">
                          {f.folderType}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#8E9BB0] mt-0.5">
                        Shelf: {shelfMap.get(f.shelfId)?.name} · Books: {books.filter((b) => b.folderId === f.id).length} · {f.visibility}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {f.folderType === 'year' && (
                        <button
                          type="button"
                          onClick={() => handleQuickCreate12Months(f)}
                          className="px-2 py-1 rounded-lg bg-[#D4A853]/15 border border-[#D4A853]/40 text-[#F6D37A] text-[10px] font-bold cursor-pointer"
                          title="Create January-December subfolders inside this year"
                        >
                          + 12 Months
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setFolderParentFilter(f.id);
                          setFolderForm({
                            ...folderForm,
                            id: '',
                            shelfId: f.shelfId,
                            categoryId: f.categoryId || '',
                            parentFolderId: f.id,
                            folderType: f.folderType === 'year' ? 'month' : 'folder',
                            year: f.year || null,
                          });
                        }}
                        className="px-2 py-1 rounded-lg bg-[#1A2538] border border-[#293A52] text-[10px] text-[#60B0FF] font-bold cursor-pointer"
                      >
                        + Subfolder
                      </button>
                      <button
                        type="button"
                        onClick={() => setFolderForm({ ...f })}
                        className="p-1.5 rounded-lg bg-[#1A2538] text-[#3294FF] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Move folder "${f.name}" to Recycle Bin?`)) return;
                          await digitalLibraryService.deleteFolder(f.id);
                          await loadAll();
                          notify('Folder moved to Recycle Bin.');
                        }}
                        className="p-1.5 rounded-lg bg-[#1A2538] text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              {folders.filter((f) => !folderShelfFilter || f.shelfId === folderShelfFilter).length === 0 && (
                <div className="text-xs text-[#8E9BB0] py-8 text-center border border-dashed border-[#293A52] rounded-xl">
                  No folders created inside this shelf yet. Use the form on the left to create Year / Class / Subject folders.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          5. MANAGE BOOKS & PDFs
         ==================================================================== */}
      {activeTab === 'books' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <input
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                placeholder="Search uploaded books & PDFs..."
                className="w-full sm:w-64 px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-xs text-white"
              />
              <select
                value={bookShelfFilter}
                onChange={(e) => setBookShelfFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-xs text-white"
              >
                <option value="">All Shelves</option>
                {shelves.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={openAddBookModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4A853] hover:bg-[#C3943E] text-[#111827] text-xs font-black cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Upload Book / PDF
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#223047] text-[11px] text-[#8E9BB0]">
                  <th className="py-2.5 pr-3">Book / Document Title</th>
                  <th className="py-2.5 pr-3">Shelf & Folder</th>
                  <th className="py-2.5 pr-3">Meta</th>
                  <th className="py-2.5 pr-3">Access</th>
                  <th className="py-2.5 pr-3">Stats</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D293D]">
                {filteredAdminBooks.map((b) => (
                  <tr key={b.id} className="hover:bg-[#141D2E]/70">
                    <td className="py-3 pr-3">
                      <div className="font-bold text-white">{b.title}</div>
                      <div className="text-[10px] text-[#8E9BB0]">
                        {b.subject} · {b.fileSize} ·{' '}
                        <span className={b.status === 'published' ? 'text-emerald-400' : 'text-amber-300'}>
                          {b.status}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-[11px] text-[#CBD5E1]">
                      <div>{shelfMap.get(b.shelfId)?.name || b.shelfId}</div>
                      {b.folderId && (
                        <div className="text-[10px] text-[#8E9BB0]">{getFolderPathLabel(b.folderId)}</div>
                      )}
                    </td>
                    <td className="py-3 pr-3 text-[11px] text-[#A6B1C2]">
                      {b.language}
                      {b.publicationYear ? ` · ${b.publicationYear}` : ''}
                      {b.publicationMonth ? ` ${MONTH_NAMES[b.publicationMonth - 1]}` : ''}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="px-2 py-0.5 rounded-full bg-[#1B2A42] text-[10px] font-bold text-[#93C5FD]">
                        {b.accessLevel}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-[11px] text-[#8E9BB0]">
                      {b.viewCount} views · {b.downloadCount} dl
                    </td>
                    <td className="py-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={async () => {
                          await digitalLibraryService.saveBook({
                            ...b,
                            status: b.status === 'published' ? 'draft' : 'published',
                          });
                          await loadAll();
                        }}
                        className="p-1.5 rounded-lg bg-[#1A2538] text-[#A6B1C2] hover:text-white cursor-pointer"
                        title={b.status === 'published' ? 'Move to Draft' : 'Publish'}
                      >
                        {b.status === 'published' ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditBookModal(b)}
                        className="p-1.5 rounded-lg bg-[#1A2538] text-[#3294FF] cursor-pointer"
                        title="Edit / Replace PDF"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Move "${b.title}" to Recycle Bin?`)) return;
                          await digitalLibraryService.deleteBook(b.id);
                          await loadAll();
                          notify('Book moved to Recycle Bin.');
                        }}
                        className="p-1.5 rounded-lg bg-[#1A2538] text-rose-400 cursor-pointer"
                        title="Move to Recycle Bin"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredAdminBooks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-[#8E9BB0]">
                      No PDFs found matching this filter. Click "Upload Book / PDF" to add documents.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ====================================================================
          6. BULK UPLOAD
         ==================================================================== */}
      {activeTab === 'bulk-upload' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-4 text-xs">
          <div>
            <h3 className="text-base font-bold text-white">Bulk PDF Upload & Metadata Review</h3>
            <p className="text-[#8E9BB0]">
              Upload multiple PDFs simultaneously. Year, Month, and Language are automatically extracted from filenames for review before publishing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <select
              value={bulkShelfId}
              onChange={(e) => {
                setBulkShelfId(e.target.value);
                setBulkCategoryId('');
                setBulkFolderId('');
              }}
              className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
            >
              {shelves.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>

            <select
              value={bulkCategoryId}
              onChange={(e) => setBulkCategoryId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
            >
              <option value="">No Category</option>
              {categories.filter((c) => c.shelfId === bulkShelfId).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <select
              value={bulkFolderId}
              onChange={(e) => setBulkFolderId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
            >
              <option value="">Shelf Root</option>
              {folders.filter((f) => f.shelfId === bulkShelfId).map((f) => (
                <option key={f.id} value={f.id}>{getFolderPathLabel(f.id)}</option>
              ))}
            </select>

            <select
              value={bulkDefaultLang}
              onChange={(e) => setBulkDefaultLang(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
            >
              <option value="English">Default: English</option>
              <option value="Hindi">Default: Hindi</option>
              <option value="Telugu">Default: Telugu</option>
            </select>

            <input
              value={bulkDefaultSubject}
              onChange={(e) => setBulkDefaultSubject(e.target.value)}
              placeholder="Default Subject"
              className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
            />

            <select
              value={bulkDefaultAccess}
              onChange={(e) => setBulkDefaultAccess(e.target.value as LibraryAccessLevel)}
              className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
            >
              {ACCESS_LEVEL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files?.length) handleBulkFilesSelected(e.dataTransfer.files);
            }}
            className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed border-[#3294FF]/50 bg-[#0B1220] hover:border-[#D4A853] cursor-pointer transition-colors"
          >
            <UploadCloud className="w-8 h-8 text-[#D4A853] mb-2" />
            <span className="font-bold text-white">
              {bulkUploading ? 'Uploading PDFs to Secure Storage...' : 'Click or Drag & Drop Multiple PDF Files'}
            </span>
            <span className="text-[11px] text-[#8E9BB0] mt-1">
              Up to {settings.maxUploadSizeMb} MB per PDF · Never auto-published until you review below
            </span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) handleBulkFilesSelected(e.target.files);
                e.target.value = '';
              }}
            />
          </label>

          {bulkQueue.length > 0 && (
            <div className="space-y-3">
              <div className="overflow-x-auto border border-[#223047] rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#141D2E] text-[#8E9BB0] border-b border-[#223047]">
                      <th className="p-2.5">Title</th>
                      <th className="p-2.5">Year</th>
                      <th className="p-2.5">Month</th>
                      <th className="p-2.5">Language</th>
                      <th className="p-2.5">Size</th>
                      <th className="p-2.5 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C283C]">
                    {bulkQueue.map((row) => (
                      <tr key={row.tempId}>
                        <td className="p-2">
                          {row.error ? (
                            <span className="text-rose-400 font-bold">{row.title}: {row.error}</span>
                          ) : (
                            <input
                              value={row.title}
                              onChange={(e) =>
                                setBulkQueue((q) =>
                                  q.map((x) => (x.tempId === row.tempId ? { ...x, title: e.target.value } : x))
                                )
                              }
                              className="w-full px-2 py-1 rounded bg-[#0B111C] border border-[#293A52] text-white"
                            />
                          )}
                        </td>
                        <td className="p-2 w-24">
                          <input
                            type="number"
                            value={row.publicationYear || ''}
                            onChange={(e) =>
                              setBulkQueue((q) =>
                                q.map((x) =>
                                  x.tempId === row.tempId ? { ...x, publicationYear: e.target.value } : x
                                )
                              )
                            }
                            className="w-full px-2 py-1 rounded bg-[#0B111C] border border-[#293A52] text-white"
                          />
                        </td>
                        <td className="p-2 w-32">
                          <select
                            value={row.publicationMonth || ''}
                            onChange={(e) =>
                              setBulkQueue((q) =>
                                q.map((x) =>
                                  x.tempId === row.tempId ? { ...x, publicationMonth: e.target.value } : x
                                )
                              )
                            }
                            className="w-full px-2 py-1 rounded bg-[#0B111C] border border-[#293A52] text-white"
                          >
                            <option value="">None</option>
                            {MONTH_NAMES.map((m, i) => (
                              <option key={m} value={i + 1}>{m}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-2 w-28">
                          <input
                            value={row.language || 'English'}
                            onChange={(e) =>
                              setBulkQueue((q) =>
                                q.map((x) => (x.tempId === row.tempId ? { ...x, language: e.target.value } : x))
                              )
                            }
                            className="w-full px-2 py-1 rounded bg-[#0B111C] border border-[#293A52] text-white"
                          />
                        </td>
                        <td className="p-2 text-[#8E9BB0]">{row.fileSize || '—'}</td>
                        <td className="p-2 text-right">
                          <button
                            type="button"
                            onClick={() => setBulkQueue((q) => q.filter((x) => x.tempId !== row.tempId))}
                            className="text-rose-400 cursor-pointer"
                          >
                            <X className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleCommitBulk('draft')}
                  className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-white font-bold cursor-pointer"
                >
                  Save All as Drafts
                </button>
                <button
                  type="button"
                  onClick={() => handleCommitBulk('published')}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black cursor-pointer"
                >
                  Confirm & Publish All ({bulkQueue.filter((r) => !r.error).length})
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          7. TAGS & SUBJECTS
         ==================================================================== */}
      {activeTab === 'tags' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-4 text-xs">
          <h3 className="text-base font-bold text-white">Subjects & Library Tags</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!tagName.trim()) return;
              await digitalLibraryService.saveTag({ name: tagName.trim(), kind: tagKind, color: tagColor });
              setTagName('');
              await loadAll();
              notify('Tag / Subject added!');
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              placeholder="New subject or tag name..."
              className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white w-64"
            />
            <select
              value={tagKind}
              onChange={(e) => setTagKind(e.target.value as 'subject' | 'tag')}
              className="px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
            >
              <option value="subject">Subject</option>
              <option value="tag">Tag</option>
            </select>
            <input
              type="color"
              value={tagColor}
              onChange={(e) => setTagColor(e.target.value)}
              className="w-10 h-9 rounded-lg bg-[#0B111C] border border-[#293A52] cursor-pointer"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#3294FF] text-white font-bold cursor-pointer">
              Add
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <span
                key={t.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#141D2E] border border-[#263650]"
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.color }} />
                <span className="font-bold text-white">{t.name}</span>
                <span className="text-[10px] text-[#8E9BB0]">({t.kind})</span>
                <button
                  type="button"
                  onClick={async () => {
                    await digitalLibraryService.deleteTag(t.id);
                    await loadAll();
                  }}
                  className="text-rose-400 hover:text-rose-300 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ====================================================================
          8. ACCESS CONTROL MATRIX
         ==================================================================== */}
      {activeTab === 'access-control' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-4 text-xs">
          <div>
            <h3 className="text-base font-bold text-white">Backend Access Control Matrix</h3>
            <p className="text-[#8E9BB0]">
              Permissions are enforced server-side on every PDF stream and download request. Private PDFs cannot be accessed via public permanent URLs.
            </p>
          </div>
          <div className="space-y-2">
            {shelves.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#141D2E] border border-[#24344F]"
              >
                <div>
                  <span className="font-bold text-white">{s.name}</span>
                  <span className="text-[10px] text-[#8E9BB0] ml-2">
                    ({books.filter((b) => b.shelfId === s.id).length} books)
                  </span>
                </div>
                <select
                  value={s.accessLevel}
                  onChange={async (e) => {
                    await digitalLibraryService.saveShelf({
                      ...s,
                      accessLevel: e.target.value as LibraryAccessLevel,
                    });
                    await loadAll();
                    notify(`Updated access policy for ${s.name}`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#0B111C] border border-[#293A52] text-white font-semibold"
                >
                  {ACCESS_LEVEL_OPTIONS.filter((o) => o.value !== 'inherit').map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ====================================================================
          9. ANALYTICS
         ==================================================================== */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">Most Viewed Documents</h3>
            {(dashboard?.mostViewed || []).length === 0 ? (
              <div className="text-[#8E9BB0] py-6 text-center">No views tracked yet.</div>
            ) : (
              dashboard.mostViewed.map((b: any) => (
                <div key={b.id} className="flex justify-between p-2.5 rounded-xl bg-[#141D2E]">
                  <span className="font-bold text-white truncate pr-2">{b.title}</span>
                  <span className="text-[#38BDF8] font-bold shrink-0">{b.viewCount} views</span>
                </div>
              ))
            )}
          </div>

          <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">Most Downloaded Documents</h3>
            {(dashboard?.mostDownloaded || []).length === 0 ? (
              <div className="text-[#8E9BB0] py-6 text-center">No downloads tracked yet.</div>
            ) : (
              dashboard.mostDownloaded.map((b: any) => (
                <div key={b.id} className="flex justify-between p-2.5 rounded-xl bg-[#141D2E]">
                  <span className="font-bold text-white truncate pr-2">{b.title}</span>
                  <span className="text-[#F6D37A] font-bold shrink-0">{b.downloadCount} downloads</span>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-2 bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">Monthly Reading & Download Activity (Last 6 Months)</h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 pt-2">
              {(dashboard?.monthlyActivity || []).map((m: any) => (
                <div key={m.month} className="p-3 rounded-xl bg-[#141D2E] border border-[#24344F] text-center">
                  <div className="text-[11px] font-bold text-[#94A5BE]">{m.month}</div>
                  <div className="text-sm font-black text-[#38BDF8] mt-1">{m.views} reads</div>
                  <div className="text-[11px] font-bold text-[#F6D37A]">{m.downloads} dl</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          10. RECYCLE BIN
         ==================================================================== */}
      {activeTab === 'recycle-bin' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-4 text-xs">
          <div>
            <h3 className="text-base font-bold text-white">Digital Library Recycle Bin ({recycleItems.length})</h3>
            <p className="text-[#8E9BB0]">
              Soft-deleted shelves, categories, folders, and PDFs can be restored to their original location or permanently purged.
            </p>
          </div>
          {recycleItems.length === 0 ? (
            <div className="py-10 text-center text-[#8E9BB0] border border-dashed border-[#293A52] rounded-xl">
              Recycle Bin is empty.
            </div>
          ) : (
            <div className="space-y-2">
              {recycleItems.map((item) => (
                <div
                  key={`${item.entityType}-${item.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#141D2E] border border-[#24344F]"
                >
                  <div>
                    <div className="font-bold text-white">
                      <span className="uppercase text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 mr-2">
                        {item.entityType}
                      </span>
                      {item.title}
                    </div>
                    <div className="text-[10px] text-[#8E9BB0] mt-0.5">
                      Original location: {item.originalLocation || 'Digital Library'} · Deleted{' '}
                      {new Date(item.deletedAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await digitalLibraryService.restoreRecycleBinItem(item.entityType, item.id);
                        await loadRecycleBin();
                        await loadAll();
                        notify(`Restored "${item.title}"!`);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-bold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm(`PERMANENTLY DELETE "${item.title}"? This cannot be undone.`)) return;
                        try {
                          await digitalLibraryService.permanentDeleteRecycleBinItem(item.entityType, item.id, false);
                          await loadRecycleBin();
                          await loadAll();
                          notify('Permanently deleted.');
                        } catch (err: any) {
                          if (err?.data?.hasChildResources) {
                            if (
                              confirm(
                                `${err.message} Do you want to permanently delete this ${item.entityType} AND all ${err.data.childBooksCount} PDFs inside it?`
                              )
                            ) {
                              await digitalLibraryService.permanentDeleteRecycleBinItem(item.entityType, item.id, true);
                              await loadRecycleBin();
                              await loadAll();
                              notify('Permanently deleted with child resources.');
                            }
                          } else {
                            notify(err?.message || 'Permanent deletion failed.');
                          }
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-600/20 border border-rose-500/40 text-rose-300 font-bold cursor-pointer"
                    >
                      Delete Permanently
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          11. LIBRARY SETTINGS
         ==================================================================== */}
      {activeTab === 'settings' && (
        <div className="bg-[#101622] border border-[#223047] rounded-2xl p-5 space-y-4 text-xs max-w-2xl">
          <h3 className="text-base font-bold text-white">Digital Library Settings</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Library Main Heading</label>
              <input
                value={settings.libraryTitle}
                onChange={(e) => setSettings((s) => ({ ...s, libraryTitle: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Library Subtitle</label>
              <input
                value={settings.librarySubtitle}
                onChange={(e) => setSettings((s) => ({ ...s, librarySubtitle: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-bold mb-1">Main Bookshelf Brass Nameplate</label>
              <input
                value={settings.bookshelfHeading}
                onChange={(e) => setSettings((s) => ({ ...s, bookshelfHeading: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Default Access Level</label>
                <select
                  value={settings.defaultAccessLevel}
                  onChange={(e) => setSettings((s) => ({ ...s, defaultAccessLevel: e.target.value as any }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  {ACCESS_LEVEL_OPTIONS.filter((o) => o.value !== 'inherit').map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Max PDF Upload Size (MB)</label>
                <input
                  type="number"
                  min={5}
                  max={250}
                  value={settings.maxUploadSizeMb}
                  onChange={(e) => setSettings((s) => ({ ...s, maxUploadSizeMb: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-[#CBD5E1]">
              <input
                type="checkbox"
                checked={settings.showEmptyFoldersDefault}
                onChange={(e) => setSettings((s) => ({ ...s, showEmptyFoldersDefault: e.target.checked }))}
              />
              <span>Display empty year/month folders to students by default</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-[#CBD5E1]">
              <input
                type="checkbox"
                checked={settings.allowDownloadsByDefault}
                onChange={(e) => setSettings((s) => ({ ...s, allowDownloadsByDefault: e.target.checked }))}
              />
              <span>Allow PDF downloads when user meets access permission</span>
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={async () => {
                await digitalLibraryService.saveSettings(settings);
                notify('Digital Library settings saved!');
              }}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#D4A853] text-[#111827] font-black cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
            <button
              type="button"
              onClick={async () => {
                const added = await digitalLibraryService.seedSuggestedShelves();
                await loadAll();
                notify(added > 0 ? `Added ${added} missing suggested shelf templates.` : 'All suggested shelves already exist.');
              }}
              className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#CBD5E1] font-bold cursor-pointer"
            >
              Restore Missing Suggested Shelves
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          ADD / EDIT SHELF MODAL
         ==================================================================== */}
      {showShelfModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveShelf}
            className="w-full max-w-lg rounded-2xl bg-[#101622] border border-[#293A52] shadow-2xl overflow-hidden text-xs"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#223047]">
              <h3 className="text-sm font-black text-white">
                {shelfForm.id ? 'Edit Bookshelf' : 'Create New Bookshelf'}
              </h3>
              <button type="button" onClick={() => setShowShelfModal(false)} className="text-[#8E9BB0] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Shelf Name *</label>
                <input
                  required
                  value={shelfForm.name || ''}
                  onChange={(e) => setShelfForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Yojana, NCERT Books, Economic Survey"
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={shelfForm.description || ''}
                  onChange={(e) => setShelfForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Icon</label>
                  <select
                    value={shelfForm.icon || 'BookOpen'}
                    onChange={(e) => setShelfForm((p) => ({ ...p, icon: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  >
                    {LIBRARY_ICON_OPTIONS.map((ic) => (
                      <option key={ic} value={ic}>{ic}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Display Position</label>
                  <input
                    type="number"
                    value={shelfForm.displayOrder ?? 0}
                    onChange={(e) => setShelfForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Visibility</label>
                  <select
                    value={shelfForm.visibility || 'published'}
                    onChange={(e) => setShelfForm((p) => ({ ...p, visibility: e.target.value as LibraryVisibility }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  >
                    <option value="published">Published (Visible)</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Access Permission</label>
                  <select
                    value={shelfForm.accessLevel || 'free'}
                    onChange={(e) => setShelfForm((p) => ({ ...p, accessLevel: e.target.value as LibraryAccessLevel }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  >
                    {ACCESS_LEVEL_OPTIONS.filter((o) => o.value !== 'inherit').map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Cover Image (optional)</label>
                <div className="flex items-center gap-2">
                  <input
                    value={shelfForm.coverImage || ''}
                    onChange={(e) => setShelfForm((p) => ({ ...p, coverImage: e.target.value }))}
                    placeholder="Upload or paste image URL..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  />
                  <label className="px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] font-bold text-[#3294FF] cursor-pointer">
                    {uploadingShelfCover ? 'Uploading...' : 'Upload'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleUploadShelfCover} />
                  </label>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer text-[#CBD5E1]">
                <input
                  type="checkbox"
                  checked={Boolean(shelfForm.showEmptyFolders)}
                  onChange={(e) => setShelfForm((p) => ({ ...p, showEmptyFolders: e.target.checked }))}
                />
                <span>Show empty subfolders inside this shelf to students</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[#223047] bg-[#0B101B]">
              <button
                type="button"
                onClick={() => setShowShelfModal(false)}
                className="px-4 py-2 rounded-xl bg-[#172235] text-[#A6B1C2] font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[#D4A853] text-[#111827] font-black cursor-pointer">
                Save Bookshelf
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ====================================================================
          ADD / EDIT / REPLACE PDF BOOK MODAL
         ==================================================================== */}
      {showBookModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveBook}
            className="w-full max-w-2xl rounded-2xl bg-[#101622] border border-[#293A52] shadow-2xl overflow-hidden text-xs"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#223047]">
              <h3 className="text-sm font-black text-white">
                {bookForm.id ? 'Edit Book / Replace PDF' : 'Upload PDF to Digital Library'}
              </h3>
              <button type="button" onClick={() => setShowBookModal(false)} className="text-[#8E9BB0] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[76vh] overflow-y-auto">
              {/* Drag & Drop PDF Zone */}
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleBookPdfSelect(file);
                }}
                className="flex flex-col items-center justify-center p-5 rounded-xl border-2 border-dashed border-[#3294FF]/50 bg-[#0B1220] hover:border-[#D4A853] cursor-pointer"
              >
                <UploadCloud className="w-6 h-6 text-[#D4A853] mb-1.5" />
                <span className="font-bold text-white">
                  {pdfUploadProgress !== null
                    ? `Uploading PDF... ${pdfUploadProgress}%`
                    : bookForm.originalFilename
                    ? `Selected: ${bookForm.originalFilename} (${bookForm.fileSize}) — Click to replace`
                    : 'Click or Drag & Drop PDF File Here'}
                </span>
                {pdfUploadProgress !== null && (
                  <div className="w-full max-w-xs h-1.5 bg-[#172235] rounded-full overflow-hidden mt-2">
                    <div className="h-full bg-[#D4A853] transition-all" style={{ width: `${pdfUploadProgress}%` }} />
                  </div>
                )}
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleBookPdfSelect(f);
                    e.target.value = '';
                  }}
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Shelf *</label>
                  <select
                    value={bookForm.shelfId}
                    onChange={(e) =>
                      setBookForm((p: any) => ({ ...p, shelfId: e.target.value, categoryId: '', folderId: '' }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  >
                    {shelves.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Category (optional)</label>
                  <select
                    value={bookForm.categoryId}
                    onChange={(e) => setBookForm((p: any) => ({ ...p, categoryId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  >
                    <option value="">None</option>
                    {categories.filter((c) => c.shelfId === bookForm.shelfId).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Folder (optional)</label>
                  <select
                    value={bookForm.folderId}
                    onChange={(e) => setBookForm((p: any) => ({ ...p, folderId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  >
                    <option value="">Shelf Root</option>
                    {folders.filter((f) => f.shelfId === bookForm.shelfId).map((f) => (
                      <option key={f.id} value={f.id}>{getFolderPathLabel(f.id)}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Book / PDF Title *</label>
                <input
                  required
                  value={bookForm.title}
                  onChange={(e) => setBookForm((p: any) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Yojana January 2026 English Edition"
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>

              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={bookForm.description}
                  onChange={(e) => setBookForm((p: any) => ({ ...p, description: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Year</label>
                  <input
                    type="number"
                    value={bookForm.publicationYear}
                    onChange={(e) => setBookForm((p: any) => ({ ...p, publicationYear: e.target.value }))}
                    placeholder="2026"
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Month</label>
                  <select
                    value={bookForm.publicationMonth}
                    onChange={(e) => setBookForm((p: any) => ({ ...p, publicationMonth: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  >
                    <option value="">None</option>
                    {MONTH_NAMES.map((m, i) => (
                      <option key={m} value={i + 1}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Language</label>
                  <input
                    value={bookForm.language}
                    onChange={(e) => setBookForm((p: any) => ({ ...p, language: e.target.value }))}
                    placeholder="English / Hindi"
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Subject</label>
                  <input
                    value={bookForm.subject}
                    onChange={(e) => setBookForm((p: any) => ({ ...p, subject: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Tags (comma separated)</label>
                  <input
                    value={bookForm.tagsInput}
                    onChange={(e) => setBookForm((p: any) => ({ ...p, tagsInput: e.target.value }))}
                    placeholder="Polity, GS2, Budget"
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Access Permission</label>
                  <select
                    value={bookForm.accessLevel}
                    onChange={(e) => setBookForm((p: any) => ({ ...p, accessLevel: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  >
                    {ACCESS_LEVEL_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#A6B1C2] font-bold mb-1">Status</label>
                  <select
                    value={bookForm.status}
                    onChange={(e) => setBookForm((p: any) => ({ ...p, status: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  >
                    <option value="published">Published (Live)</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#A6B1C2] font-bold mb-1">Cover Image (optional)</label>
                <div className="flex items-center gap-2">
                  <input
                    value={bookForm.coverImage}
                    onChange={(e) => setBookForm((p: any) => ({ ...p, coverImage: e.target.value }))}
                    placeholder="Upload cover thumbnail or leave blank for hardcover sleeve..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  />
                  <label className="px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] font-bold text-[#3294FF] cursor-pointer">
                    {uploadingBookCover ? 'Uploading...' : 'Upload'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleBookCoverSelect} />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[#223047] bg-[#0B101B]">
              <button
                type="button"
                onClick={() => setShowBookModal(false)}
                className="px-4 py-2 rounded-xl bg-[#172235] text-[#A6B1C2] font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#D4A853] hover:bg-[#C3943E] text-[#111827] font-black cursor-pointer"
              >
                {bookForm.status === 'published' ? 'Save & Publish PDF' : 'Save Draft'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const DigitalLibraryAdminPage = DownloadsAdminPage;
