import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FileText,
  Filter,
  Folder,
  Globe,
  Layers,
  Library,
  Lock,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import {
  DIGITAL_LIBRARY_UPDATED_EVENT,
  digitalLibraryService,
} from '../../../services/digitalLibraryService';
import {
  DEFAULT_LIBRARY_SETTINGS,
  MONTH_NAMES,
} from '../../../utils/libraryConstants';
import {
  DigitalLibrarySettings,
  LibraryBook,
  LibraryCategory,
  LibraryFolder,
  LibraryShelf,
  LibraryTagItem,
} from '../../../types/downloads';
import {
  getLibraryIcon,
  LuxuryBookCoverThumb,
  ShelfBooksCluster,
  WoodenPlankLedge,
} from '../library/BookshelfVisuals';
import { DigitalLibraryPdfReader } from '../library/DigitalLibraryPdfReader';

interface UPSCDownloadsViewProps {
  onBack?: () => void;
}

const ACCESS_LABELS: Record<string, string> = {
  public: 'Public',
  free: 'Free',
  logged_in: 'Members',
  basic: 'Essential',
  pro: 'Pro Scholar',
  premium: 'Premium',
  admin: 'Admin Only',
};

export const UPSCDownloadsView: React.FC<UPSCDownloadsViewProps> = ({ onBack }) => {
  const [settings, setSettings] = useState<DigitalLibrarySettings>({
    libraryTitle: 'NOTUTORR DIGITAL LIBRARY',
    librarySubtitle: 'Your Complete UPSC Knowledge Repository',
    bookshelfHeading: 'UPSC RESOURCE LIBRARY',
    defaultAccessLevel: 'free',
    showEmptyFoldersDefault: false,
    allowDownloadsByDefault: true,
    maxUploadSizeMb: 100,
  });

  const [shelves, setShelves] = useState<LibraryShelf[]>([]);
  const [recentlyAdded, setRecentlyAdded] = useState<LibraryBook[]>([]);
  const [recentlyOpened, setRecentlyOpened] = useState<LibraryBook[]>([]);
  const [tags, setTags] = useState<LibraryTagItem[]>([]);
  const [filterMeta, setFilterMeta] = useState<{
    years: number[];
    languages: string[];
    subjects: string[];
  }>({ years: [], languages: [], subjects: [] });
  const [studentPlan, setStudentPlan] = useState('Free');
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Drill-down navigation state
  const [activeShelf, setActiveShelf] = useState<LibraryShelf | null>(null);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [drillLoading, setDrillLoading] = useState(false);
  const [drillData, setDrillData] = useState<{
    shelf: LibraryShelf;
    currentCategory: LibraryCategory | null;
    currentFolder: LibraryFolder | null;
    folderBreadcrumbs: Array<{ id: string; name: string; folderType: string }>;
    categories: LibraryCategory[];
    folders: LibraryFolder[];
    books: LibraryBook[];
    totalShelfBooks: number;
  } | null>(null);

  // Global search & filters
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterShelfId, setFilterShelfId] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterLanguage, setFilterLanguage] = useState('');
  const [filterAccess, setFilterAccess] = useState('');
  const [filterFileType, setFilterFileType] = useState('');
  const [searchResults, setSearchResults] = useState<LibraryBook[] | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchPage, setSearchPage] = useState(1);
  const [searchTotalPages, setSearchTotalPages] = useState(1);

  // Active online PDF reader
  const [readingBook, setReadingBook] = useState<LibraryBook | null>(null);
  const [showAlertsDrawer, setShowAlertsDrawer] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadOverview = async () => {
    setLoadingOverview(true);
    setErrorMsg(null);
    try {
      const res = await digitalLibraryService.getOverview();
      if (res?.success) {
        setSettings(res.settings);
        setShelves(res.shelves || []);
        setRecentlyAdded(res.recentlyAdded || []);
        setRecentlyOpened(res.recentlyOpened || []);
        setTags(res.tags || []);
        setFilterMeta(res.filterMeta || { years: [], languages: [], subjects: [] });
        setStudentPlan(res.studentPlan || 'Free');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load Digital Library.');
    } finally {
      setLoadingOverview(false);
    }
  };

  const loadShelfLevel = async (
    shelfId: string,
    opts?: { categoryId?: string | null; folderId?: string | null }
  ) => {
    setDrillLoading(true);
    try {
      const res = await digitalLibraryService.getShelfDrilldown(shelfId, opts);
      if (res?.success) {
        setActiveShelf(res.shelf);
        setActiveCategoryId(opts?.categoryId || null);
        setActiveFolderId(opts?.folderId || null);
        setDrillData(res);
      }
    } catch (err: any) {
      showToast(err?.message || 'Unable to open shelf.');
    } finally {
      setDrillLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
    const onUpdate = () => {
      loadOverview();
      if (activeShelf) {
        loadShelfLevel(activeShelf.id, {
          categoryId: activeCategoryId,
          folderId: activeFolderId,
        });
      }
    };
    window.addEventListener(DIGITAL_LIBRARY_UPDATED_EVENT, onUpdate);
    let ch: BroadcastChannel | null = null;
    try {
      ch = new BroadcastChannel('notutorr_admin_sync_channel');
      ch.onmessage = (ev) => {
        if (ev?.data?.type === 'digital_library_updated') onUpdate();
      };
    } catch {}
    return () => {
      window.removeEventListener(DIGITAL_LIBRARY_UPDATED_EVENT, onUpdate);
      ch?.close();
    };
  }, [activeShelf?.id, activeCategoryId, activeFolderId]);

  const hasAnySearchOrFilter = Boolean(
    searchQuery.trim() ||
      filterShelfId ||
      filterSubject ||
      filterYear ||
      filterMonth ||
      filterLanguage ||
      filterAccess ||
      filterFileType
  );

  useEffect(() => {
    if (!hasAnySearchOrFilter) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await digitalLibraryService.searchBooks({
          q: searchQuery.trim() || undefined,
          shelfId: filterShelfId || undefined,
          subject: filterSubject || undefined,
          year: filterYear || undefined,
          month: filterMonth || undefined,
          language: filterLanguage || undefined,
          access: filterAccess || undefined,
          fileType: filterFileType || undefined,
          page: searchPage,
          limit: 16,
        });
        if (res?.success) {
          setSearchResults(res.books || []);
          setSearchTotalPages(res.pagination?.totalPages || 1);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [
    searchQuery,
    filterShelfId,
    filterSubject,
    filterYear,
    filterMonth,
    filterLanguage,
    filterAccess,
    filterFileType,
    searchPage,
  ]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setFilterShelfId('');
    setFilterSubject('');
    setFilterYear('');
    setFilterMonth('');
    setFilterLanguage('');
    setFilterAccess('');
    setFilterFileType('');
    setSearchPage(1);
    setSearchResults(null);
  };

  const handleOpenBookReader = (book: LibraryBook) => {
    if (book.hasAccess === false) {
      showToast(book.lockReason || 'Upgrade your Notutorr plan to read this book.');
      return;
    }
    setReadingBook(book);
  };

  const handleDownloadBook = async (book: LibraryBook) => {
    if (book.hasAccess === false) {
      showToast(book.lockReason || 'Access restricted for this document.');
      return;
    }
    if (!settings.allowDownloadsByDefault) {
      showToast('Downloads are currently restricted by admin. Use Read Online.');
      return;
    }
    const res = await digitalLibraryService.downloadBook(book);
    if (!res.ok) {
      showToast(res.error || 'Download failed.');
    }
  };

  // Dedicated integrated PDF Reading Desk
  if (readingBook) {
    return (
      <DigitalLibraryPdfReader
        book={readingBook}
        allowDownload={settings.allowDownloadsByDefault}
        onBack={() => {
          setReadingBook(null);
          loadOverview();
          if (activeShelf) {
            loadShelfLevel(activeShelf.id, {
              categoryId: activeCategoryId,
              folderId: activeFolderId,
            });
          }
        }}
      />
    );
  }

  const renderBookCard = (book: LibraryBook, idx: number) => {
    const isLocked = book.hasAccess === false;
    const accessLabel = ACCESS_LABELS[book.effectiveAccessLevel || 'free'] || 'Free';
    const dateStr = book.createdAt
      ? new Date(book.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
      : '';
    const monthLabel =
      book.publicationMonth && book.publicationMonth >= 1 && book.publicationMonth <= 12
        ? MONTH_NAMES[book.publicationMonth - 1]
        : '';

    return (
      <div
        key={book.id}
        className="group rounded-2xl bg-[#101827] border border-[#24354F] hover:border-[#D4A853]/70 transition-all duration-200 p-3.5 flex flex-col justify-between gap-3 shadow-md"
      >
        <div className="flex gap-3.5">
          <div className="w-20 sm:w-24 shrink-0">
            <LuxuryBookCoverThumb
              title={book.title}
              subtitle={book.subject}
              coverImage={book.coverImage}
              accentSeed={idx}
              badgeText={book.publicationYear ? String(book.publicationYear) : book.fileType}
              locked={isLocked}
            />
          </div>

          <div className="min-w-0 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    isLocked
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                  }`}
                >
                  {isLocked ? `🔒 ${accessLabel}` : accessLabel}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#172235] border border-[#293A52] text-[10px] font-semibold text-[#CBD5E1]">
                  {book.language}
                </span>
                <span className="text-[10px] font-semibold text-[#8E9BB0]">{book.fileSize}</span>
              </div>

              <h3 className="text-sm font-bold text-[#F4F7FC] group-hover:text-[#F6D37A] transition-colors line-clamp-2 leading-snug">
                {book.title}
              </h3>

              {book.description && (
                <p className="text-[11px] text-[#94A5BE] mt-1 line-clamp-2 leading-relaxed">
                  {book.description}
                </p>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-[#7E90AA]">
              <span>{book.subject}</span>
              {(monthLabel || book.publicationYear) && (
                <span>· {[monthLabel, book.publicationYear].filter(Boolean).join(' ')}</span>
              )}
              {dateStr && <span>· {dateStr}</span>}
              <span>· {book.fileType || 'PDF'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-[#1E2B40]">
          <button
            type="button"
            onClick={() => handleOpenBookReader(book)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              isLocked
                ? 'bg-[#172235] border border-[#293A52] text-amber-300'
                : 'bg-[#1677F8] hover:bg-[#1365D6] text-white shadow-sm'
            }`}
          >
            {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>
              {book.lastPage && book.lastPage > 1 ? `Resume (p.${book.lastPage})` : 'Read Online'}
            </span>
          </button>

          {settings.allowDownloadsByDefault && (
            <button
              type="button"
              onClick={() => handleDownloadBook(book)}
              className="py-2 px-3 rounded-xl bg-[#182336] hover:bg-[#22314A] border border-[#2E4363] text-[#F6D37A] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              title="Download PDF"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full min-h-full flex flex-col bg-[#080C13] text-[#F4F7FC] select-none">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#182438] border border-[#D4A853] text-[#F6D37A] text-xs font-bold shadow-2xl animate-in fade-in">
          {toast}
        </div>
      )}

      {/* ====================================================================
          LUXURY LIBRARY HEADER & SEARCH ATRIUM
         ==================================================================== */}
      <header className="w-full bg-gradient-to-b from-[#0F1727] via-[#0B1220] to-[#080C13] border-b border-[#24344F] px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {onBack && !activeShelf && (
                <button
                  type="button"
                  onClick={onBack}
                  className="p-2 rounded-xl bg-[#141E30] hover:bg-[#1B2840] border border-[#293A52] text-[#A6B1C2] hover:text-white cursor-pointer"
                  title="Back"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              {activeShelf && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveShelf(null);
                    setActiveCategoryId(null);
                    setActiveFolderId(null);
                    setDrillData(null);
                  }}
                  className="px-3 py-2 rounded-xl bg-[#141E30] hover:bg-[#1B2840] border border-[#2E4260] text-xs font-bold text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#D4A853]" />
                  <span>Main Library</span>
                </button>
              )}
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3B2214] to-[#1F120A] border border-[#D4A853]/60 text-[#F6D37A] flex items-center justify-center shrink-0 shadow-md">
                <Library className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="font-playfair text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-[#F8FAFC] truncate">
                  {activeShelf
                    ? `${activeShelf.name.toUpperCase()} LIBRARY`
                    : settings.libraryTitle || 'NOTUTORR DIGITAL LIBRARY'}
                </h1>
                <p className="text-[11px] sm:text-xs text-[#A6B1C2] font-medium truncate">
                  {activeShelf
                    ? activeShelf.description || `Explore structured UPSC resources in ${activeShelf.name}`
                    : settings.librarySubtitle || 'Your Complete UPSC Knowledge Repository'}
                </p>
              </div>
            </div>

            {/* Notification Bell + Student Access Profile Badge */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowAlertsDrawer((v) => !v)}
                  className="p-2 rounded-xl bg-[#121B2D] border border-[#253652] text-[#CBD5E1] hover:text-[#F6D37A] hover:border-[#D4A853]/50 cursor-pointer relative"
                  title="Recently Added Books"
                >
                  <Bell className="w-4 h-4" />
                  {recentlyAdded.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D4A853] text-[#111827] text-[9px] font-black flex items-center justify-center">
                      {Math.min(9, recentlyAdded.length)}
                    </span>
                  )}
                </button>

                {showAlertsDrawer && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#101828] border border-[#2C405E] shadow-2xl p-3 z-40">
                    <div className="flex items-center justify-between pb-2 border-b border-[#22324B]">
                      <span className="text-xs font-bold text-[#F6D37A]">Recently Added PDFs</span>
                      <button
                        type="button"
                        onClick={() => setShowAlertsDrawer(false)}
                        className="text-[#8E9BB0] hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
                      {recentlyAdded.length === 0 ? (
                        <div className="text-[11px] text-[#8E9BB0] py-4 text-center">
                          No books uploaded yet.
                        </div>
                      ) : (
                        recentlyAdded.slice(0, 6).map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              setShowAlertsDrawer(false);
                              handleOpenBookReader(b);
                            }}
                            className="w-full text-left p-2 rounded-xl bg-[#162136] hover:bg-[#1D2B44] border border-[#253652] cursor-pointer"
                          >
                            <div className="text-xs font-bold text-white truncate">{b.title}</div>
                            <div className="text-[10px] text-[#94A5BE] truncate">
                              {b.shelfName} · {b.language} · {b.fileSize}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121B2D] border border-[#253652] text-xs font-bold text-[#CBD5E1]">
                <User className="w-3.5 h-3.5 text-[#D4A853]" />
                <span>{studentPlan} Access</span>
              </div>
            </div>
          </div>

          {/* Global Search Bar + Filter Toggle */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#D4A853] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchPage(1);
                }}
                placeholder="Search books, magazines, reports, PDFs, subjects, years..."
                className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#0A101D] border border-[#263854] text-xs sm:text-sm text-[#F8FAFC] placeholder-[#6F829E] outline-none focus:border-[#D4A853]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E9BB0] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`h-10 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                showFilters || hasAnySearchOrFilter
                  ? 'bg-[#D4A853]/15 border-[#D4A853]/60 text-[#F6D37A]'
                  : 'bg-[#121B2D] border-[#263854] text-[#CBD5E1] hover:border-[#3294FF]'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>
          </div>

          {/* Expandable Filter Matrix */}
          {showFilters && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2 pt-2 border-t border-[#1E2C42] text-xs">
              <select
                value={filterShelfId}
                onChange={(e) => {
                  setFilterShelfId(e.target.value);
                  setSearchPage(1);
                }}
                className="px-2.5 py-2 rounded-xl bg-[#0A101D] border border-[#263854] text-[#E2E8F0] outline-none"
              >
                <option value="">All Shelves</option>
                {shelves.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <select
                value={filterSubject}
                onChange={(e) => {
                  setFilterSubject(e.target.value);
                  setSearchPage(1);
                }}
                className="px-2.5 py-2 rounded-xl bg-[#0A101D] border border-[#263854] text-[#E2E8F0] outline-none"
              >
                <option value="">All Subjects</option>
                {filterMeta.subjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>

              <select
                value={filterYear}
                onChange={(e) => {
                  setFilterYear(e.target.value);
                  setSearchPage(1);
                }}
                className="px-2.5 py-2 rounded-xl bg-[#0A101D] border border-[#263854] text-[#E2E8F0] outline-none"
              >
                <option value="">All Years</option>
                {filterMeta.years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>

              <select
                value={filterMonth}
                onChange={(e) => {
                  setFilterMonth(e.target.value);
                  setSearchPage(1);
                }}
                className="px-2.5 py-2 rounded-xl bg-[#0A101D] border border-[#263854] text-[#E2E8F0] outline-none"
              >
                <option value="">All Months</option>
                {MONTH_NAMES.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={filterLanguage}
                onChange={(e) => {
                  setFilterLanguage(e.target.value);
                  setSearchPage(1);
                }}
                className="px-2.5 py-2 rounded-xl bg-[#0A101D] border border-[#263854] text-[#E2E8F0] outline-none"
              >
                <option value="">All Languages</option>
                {(filterMeta.languages.length > 0 ? filterMeta.languages : ['English', 'Hindi']).map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>

              <select
                value={filterAccess}
                onChange={(e) => {
                  setFilterAccess(e.target.value);
                  setSearchPage(1);
                }}
                className="px-2.5 py-2 rounded-xl bg-[#0A101D] border border-[#263854] text-[#E2E8F0] outline-none"
              >
                <option value="">Free & Paid</option>
                <option value="free">Free / Public</option>
                <option value="subscription">Subscription Only</option>
              </select>

              <button
                type="button"
                onClick={clearAllFilters}
                className="px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-white font-bold cursor-pointer"
              >
                Clear All
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ====================================================================
          MAIN CONTENT BODY
         ==================================================================== */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-7">
        {errorMsg && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-4 text-xs text-rose-200 flex items-center justify-between">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={loadOverview}
              className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* 1. SEARCH & FILTER RESULTS VIEW */}
        {hasAnySearchOrFilter && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm sm:text-base font-black text-[#F6D37A] flex items-center gap-2">
                <Search className="w-4 h-4" />
                Search Results {searchResults ? `(${searchResults.length})` : ''}
              </h2>
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs text-[#3294FF] font-bold hover:underline cursor-pointer"
              >
                Back to Library Shelves
              </button>
            </div>

            {searchLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-44 rounded-2xl bg-[#101827] border border-[#22324B] animate-pulse" />
                ))}
              </div>
            ) : !searchResults || searchResults.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#293A52] bg-[#0E1523] p-10 text-center">
                <BookOpen className="w-9 h-9 text-[#D4A853]/60 mx-auto mb-2" />
                <div className="text-sm font-bold text-white">No books or PDFs matched your search</div>
                <p className="text-xs text-[#8E9BB0] mt-1">
                  Try another keyword, subject, year, or clear active filters.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {searchResults.map((b, i) => renderBookCard(b, i))}
                </div>
                {searchTotalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <button
                      type="button"
                      disabled={searchPage <= 1}
                      onClick={() => setSearchPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 rounded-xl bg-[#141E30] border border-[#293A52] text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-[#94A5BE]">
                      Page {searchPage} of {searchTotalPages}
                    </span>
                    <button
                      type="button"
                      disabled={searchPage >= searchTotalPages}
                      onClick={() => setSearchPage((p) => Math.min(searchTotalPages, p + 1))}
                      className="px-3 py-1.5 rounded-xl bg-[#141E30] border border-[#293A52] text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* 2. SHELF & NESTED FOLDER DRILL-DOWN VIEW */}
        {!hasAnySearchOrFilter && activeShelf && (
          <section className="space-y-6">
            {/* Dynamic Breadcrumb Trail */}
            <nav
              aria-label="Library Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs bg-[#0E1626] border border-[#24354F] rounded-xl px-4 py-2.5"
            >
              <button
                type="button"
                onClick={() => {
                  setActiveShelf(null);
                  setActiveCategoryId(null);
                  setActiveFolderId(null);
                  setDrillData(null);
                }}
                className="text-[#94A5BE] hover:text-[#F6D37A] font-semibold cursor-pointer"
              >
                Digital Library
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-[#5D708D]" />
              <button
                type="button"
                onClick={() => loadShelfLevel(activeShelf.id, {})}
                className={`font-bold cursor-pointer ${
                  !activeCategoryId && !activeFolderId ? 'text-[#F6D37A]' : 'text-[#94A5BE] hover:text-white'
                }`}
              >
                {activeShelf.name}
              </button>

              {drillData?.currentCategory && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-[#5D708D]" />
                  <button
                    type="button"
                    onClick={() =>
                      loadShelfLevel(activeShelf.id, { categoryId: drillData.currentCategory!.id })
                    }
                    className={`font-bold cursor-pointer ${
                      !activeFolderId ? 'text-[#F6D37A]' : 'text-[#94A5BE] hover:text-white'
                    }`}
                  >
                    {drillData.currentCategory.name}
                  </button>
                </>
              )}

              {(drillData?.folderBreadcrumbs || []).map((crumb, i, arr) => (
                <React.Fragment key={crumb.id}>
                  <ChevronRight className="w-3.5 h-3.5 text-[#5D708D]" />
                  <button
                    type="button"
                    onClick={() =>
                      loadShelfLevel(activeShelf.id, {
                        categoryId: activeCategoryId,
                        folderId: crumb.id,
                      })
                    }
                    className={`font-bold cursor-pointer ${
                      i === arr.length - 1 ? 'text-[#F6D37A]' : 'text-[#94A5BE] hover:text-white'
                    }`}
                  >
                    {crumb.name}
                  </button>
                </React.Fragment>
              ))}
            </nav>

            {drillLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-44 rounded-2xl bg-[#101827] border border-[#22324B] animate-pulse" />
                ))}
              </div>
            ) : (
              <>
                {/* Shelf Access Locked Notice */}
                {drillData?.shelf?.hasAccess === false && (
                  <div className="rounded-2xl border border-amber-500/40 bg-amber-950/25 p-5 flex items-center gap-3 text-xs text-amber-200">
                    <Lock className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                      <div className="font-bold">Shelf Access Restricted</div>
                      <div>{drillData.shelf.lockReason}</div>
                    </div>
                  </div>
                )}

                {/* Categories inside Shelf */}
                {(drillData?.categories || []).length > 0 && (
                  <div className="space-y-3">
                    <div className="text-xs font-black uppercase tracking-wider text-[#D4A853] flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5" />
                      <span>Shelf Sections & Categories</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      {drillData!.categories.map((cat, idx) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => loadShelfLevel(activeShelf.id, { categoryId: cat.id })}
                          className="group text-left rounded-2xl bg-gradient-to-b from-[#172135] to-[#101726] border border-[#2A3C5A] hover:border-[#D4A853]/75 p-4 transition-all cursor-pointer shadow-md"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="w-9 h-9 rounded-xl bg-[#2B190E] border border-[#D4A853]/40 text-[#F6D37A] flex items-center justify-center">
                              {getLibraryIcon(cat.icon, 'w-4 h-4')}
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1C2A42] text-[#A6B1C2]">
                              {cat.booksCount || 0} PDFs
                            </span>
                          </div>
                          <div className="text-sm font-bold text-white group-hover:text-[#F6D37A] truncate">
                            {cat.name}
                          </div>
                          {cat.description && (
                            <p className="text-[11px] text-[#8E9BB0] mt-1 line-clamp-2">{cat.description}</p>
                          )}
                          <div className="mt-3 pt-2 border-t border-[#1E2B40]">
                            <WoodenPlankLedge />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Nested Folders / Years / Monthly Book Covers */}
                {(drillData?.folders || []).length > 0 && (
                  <div className="space-y-3">
                    <div className="text-xs font-black uppercase tracking-wider text-[#D4A853] flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {drillData!.folders.every((f) => f.folderType === 'month' || f.month)
                          ? 'Monthly Editions Collection'
                          : drillData!.folders.every((f) => f.folderType === 'year' || f.year)
                          ? 'Year-Wise Bookshelves'
                          : 'Library Shelves & Volumes'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {drillData!.folders.map((folder, idx) => {
                        const isMonthly = folder.folderType === 'month' || Boolean(folder.month);
                        return (
                          <button
                            key={folder.id}
                            type="button"
                            onClick={() =>
                              loadShelfLevel(activeShelf.id, {
                                categoryId: activeCategoryId,
                                folderId: folder.id,
                              })
                            }
                            className="group text-left flex flex-col cursor-pointer"
                          >
                            {isMonthly || folder.coverImage ? (
                              <LuxuryBookCoverThumb
                                title={folder.name}
                                subtitle={
                                  folder.year
                                    ? `${folder.year} Edition`
                                    : `${folder.booksCount || 0} PDFs`
                                }
                                coverImage={folder.coverImage}
                                accentSeed={idx + (folder.month || 0)}
                                badgeText={folder.year ? String(folder.year) : 'VOL'}
                              />
                            ) : (
                              <div className="rounded-2xl bg-gradient-to-b from-[#172135] to-[#0E1522] border border-[#2B3E5C] group-hover:border-[#D4A853]/80 overflow-hidden shadow-lg flex flex-col justify-between h-full">
                                <ShelfBooksCluster
                                  seedIndex={idx + 2}
                                  accentColor={activeShelf.accentColor || '#D4A853'}
                                />
                                <WoodenPlankLedge />
                                <div className="p-3">
                                  <div className="text-sm font-black text-white group-hover:text-[#F6D37A] truncate">
                                    {folder.name}
                                  </div>
                                  <div className="text-[10px] text-[#8E9BB0] mt-0.5">
                                    {folder.subfoldersCount ? `${folder.subfoldersCount} folders · ` : ''}
                                    {folder.booksCount || 0} PDFs
                                  </div>
                                </div>
                              </div>
                            )}
                            {(isMonthly || folder.coverImage) && (
                              <div className="mt-2 px-1">
                                <div className="text-xs font-bold text-[#F4F7FC] group-hover:text-[#F6D37A] truncate">
                                  {folder.name}
                                </div>
                                <div className="text-[10px] text-[#8E9BB0]">
                                  {folder.booksCount || 0} PDFs
                                </div>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Uploaded PDFs at this level */}
                {(drillData?.books || []).length > 0 ? (
                  <div className="space-y-3">
                    <div className="text-xs font-black uppercase tracking-wider text-[#D4A853] flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Uploaded Books & PDFs ({drillData!.books.length})</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {drillData!.books.map((book, idx) => renderBookCard(book, idx))}
                    </div>
                  </div>
                ) : (
                  (drillData?.categories || []).length === 0 &&
                  (drillData?.folders || []).length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#293A52] bg-[#0E1523] p-12 text-center">
                      <Folder className="w-10 h-10 text-[#D4A853]/50 mx-auto mb-3" />
                      <div className="text-sm font-bold text-white">
                        No published PDFs inside {drillData?.currentFolder?.name || activeShelf.name} yet
                      </div>
                      <p className="text-xs text-[#8E9BB0] mt-1 max-w-md mx-auto">
                        Administrators can add folders, upload PDFs, and publish materials directly from Digital Library Management in Admin Panel.
                      </p>
                    </div>
                  )
                )}
              </>
            )}
          </section>
        )}

        {/* 3. MAIN DIGITAL LIBRARY LANDING — ILLUMINATED BOOKSHELVES */}
        {!hasAnySearchOrFilter && !activeShelf && (
          <>
            {/* Continue Reading (Recently Opened) */}
            {recentlyOpened.length > 0 && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-black uppercase tracking-wider text-[#D4A853] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Continue Reading · Recently Opened</span>
                  </h2>
                </div>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {recentlyOpened.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleOpenBookReader(b)}
                      className="shrink-0 w-64 text-left p-3 rounded-2xl bg-[#101827] border border-[#24354F] hover:border-[#D4A853]/70 flex items-center gap-3 cursor-pointer transition-all"
                    >
                      <div className="w-12 shrink-0">
                        <LuxuryBookCoverThumb
                          title={b.title}
                          coverImage={b.coverImage}
                          accentSeed={i}
                          badgeText={`p.${b.lastPage || 1}`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white truncate">{b.title}</div>
                        <div className="text-[10px] text-[#94A5BE] truncate">{b.shelfName}</div>
                        <div className="text-[10px] text-[#F6D37A] font-semibold mt-1">
                          Resume page {b.lastPage || 1} of {b.totalPages || '?'}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Recently Added Strip */}
            {recentlyAdded.length > 0 && (
              <section className="space-y-2.5">
                <h2 className="text-xs font-black uppercase tracking-wider text-[#38BDF8] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Recently Added to Library</span>
                </h2>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {recentlyAdded.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleOpenBookReader(b)}
                      className="shrink-0 w-64 text-left p-3 rounded-2xl bg-[#101827] border border-[#24354F] hover:border-[#3294FF]/70 flex items-center gap-3 cursor-pointer transition-all"
                    >
                      <div className="w-12 shrink-0">
                        <LuxuryBookCoverThumb
                          title={b.title}
                          coverImage={b.coverImage}
                          accentSeed={i + 3}
                          badgeText="NEW"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white truncate">{b.title}</div>
                        <div className="text-[10px] text-[#94A5BE] truncate">
                          {b.shelfName} · {b.language}
                        </div>
                        <div className="text-[10px] text-[#60B0FF] font-semibold mt-1">
                          {b.fileSize} · Read Online →
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* ARCHITECTURAL LUXURY BOOKSHELF CABINET */}
            <section
              aria-label="UPSC Resource Library Bookshelves"
              className="rounded-3xl bg-gradient-to-b from-[#17110C] via-[#0F1522] to-[#0B101B] border-2 border-[#4A2E1B] shadow-[0_25px_70px_rgba(0,0,0,0.8)] overflow-hidden"
            >
              {/* Illuminated Overhead Cornice & Golden Brass Nameplate */}
              <div className="relative px-4 sm:px-8 pt-6 pb-5 bg-gradient-to-b from-[#2A180D] via-[#1C120B] to-transparent border-b border-[#4A2E1B]/70 flex flex-col items-center text-center">
                <div className="pointer-events-none absolute top-0 inset-x-10 h-16 bg-gradient-to-b from-[#D4A853]/20 to-transparent blur-2xl" />
                <div className="relative inline-flex items-center gap-3 px-6 py-2 rounded-xl bg-gradient-to-r from-[#8E6723] via-[#E5C170] to-[#9A7128] text-[#1A1006] shadow-[0_6px_22px_rgba(212,168,83,0.35)] border border-[#FFF3C4]/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3A220B]" />
                  <span className="font-playfair text-sm sm:text-base font-black tracking-[0.18em] uppercase">
                    {settings.bookshelfHeading || 'UPSC RESOURCE LIBRARY'}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3A220B]" />
                </div>
                <p className="text-[11px] text-[#C8B8A2] mt-2.5 max-w-xl">
                  Select a knowledge bookshelf below to browse categories, year-wise editions, monthly archives, and NCERT collections.
                </p>
              </div>

              {/* Dynamic Wood-Framed Bookshelf Grid */}
              <div className="p-4 sm:p-6 lg:p-8">
                {loadingOverview ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <div key={n} className="h-52 rounded-2xl bg-[#131B2A] border border-[#2C241E] animate-pulse" />
                    ))}
                  </div>
                ) : shelves.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#4A2E1B] bg-[#0D131F] p-12 text-center">
                    <Library className="w-10 h-10 text-[#D4A853]/60 mx-auto mb-2.5" />
                    <div className="text-sm font-bold text-white">No bookshelves published yet</div>
                    <p className="text-xs text-[#94A5BE] mt-1">
                      Create and publish bookshelves inside Admin Panel → Digital Library Management.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {shelves.map((shelf, idx) => {
                      const isLocked = shelf.hasAccess === false;
                      return (
                        <button
                          key={shelf.id}
                          type="button"
                          onClick={() => loadShelfLevel(shelf.id)}
                          className="group relative text-left rounded-2xl bg-gradient-to-b from-[#171E2E] to-[#0E1421] border border-[#3B2618] hover:border-[#D4A853]/85 overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.6)] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between cursor-pointer"
                        >
                          {/* Top Shelf Bay: Cover Image OR Illuminated Hardcover Books */}
                          <div className="relative bg-gradient-to-b from-[#1C120B] via-[#131A29] to-[#0F1522]">
                            {shelf.coverImage ? (
                              <div className="h-24 w-full overflow-hidden relative">
                                <img
                                  src={shelf.coverImage}
                                  alt={shelf.name}
                                  loading="lazy"
                                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1522] via-transparent to-transparent" />
                              </div>
                            ) : (
                              <ShelfBooksCluster
                                seedIndex={idx}
                                titles={shelf.previewBookTitles}
                                accentColor={shelf.accentColor || '#D4A853'}
                              />
                            )}
                            {isLocked && (
                              <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/75 border border-amber-500/50 text-amber-300 text-[10px] font-bold flex items-center gap-1">
                                <Lock className="w-2.5 h-2.5" />
                                {ACCESS_LABELS[shelf.accessLevel] || 'Locked'}
                              </span>
                            )}
                          </div>

                          {/* Wooden Shelf Plank */}
                          <WoodenPlankLedge />

                          {/* Golden Shelf Nameplate & Details */}
                          <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                            <div>
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-[#2A180D] border border-[#D4A853]/50 text-[#F6D37A] flex items-center justify-center shrink-0">
                                  {getLibraryIcon(shelf.icon, 'w-3.5 h-3.5')}
                                </div>
                                <h3 className="font-playfair text-sm font-black text-[#F8FAFC] group-hover:text-[#F6D37A] transition-colors truncate">
                                  {shelf.name}
                                </h3>
                              </div>
                              {shelf.description && (
                                <p className="text-[11px] text-[#94A5BE] mt-2 line-clamp-2 leading-relaxed">
                                  {shelf.description}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-[#1E2A3E] text-[10px] font-bold text-[#8E9BB0]">
                              <span>
                                {shelf.foldersCount || 0} Folders · {shelf.booksCount || 0} PDFs
                              </span>
                              <span className="text-[#D4A853] group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                                Open Shelf
                                <ChevronRight className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <NotutorrWatermarkFooter text="Notutorr IAS Academy · Digital Knowledge Library" />
    </div>
  );
};

export const DigitalLibraryView = UPSCDownloadsView;
