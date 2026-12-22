import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  FolderOpen,
  FileSearch,
  PenTool,
  ClipboardList,
  HelpCircle,
  CheckSquare,
  Newspaper,
  Image as ImageIcon,
  Globe,
  ShieldCheck,
  Brush,
  StickyNote,
  Star,
  Trash2,
  Plus,
  Search,
  HardDrive,
  Menu,
  X,
  RotateCcw,
  Sparkles,
  Clock,
  ArrowLeft,
  Home,
} from 'lucide-react';
import { notebookSystemService } from '../../services/notebookSystemService';
import { NotebookWelcomePage } from './NotebookWelcomePage';
import { UniversalCreateModal, CreateOptionId } from './UniversalCreateModal';
import { TipTapNoteEditor } from './TipTapNoteEditor';
import { PdfStudioView } from './PdfStudioView';
import { AnswerWritingStudio } from './AnswerWritingStudio';
import { TestPapersView, PyqLibraryView, McqCollectionView } from './TestPapersPyqsMcqsViews';
import {
  BookmarksAndCurrentAffairsView,
  VisualLibraryAndMindMapView,
  DocumentVaultView,
  RoughNotebookView,
  StickyBoardView,
} from './ResearchVaultBoardsViews';
import { SubjectsWorkspaceView } from './SubjectsWorkspaceView';

export type NotebookNavId =
  | 'my-desk'
  | 'my-subjects'
  | 'my-notes'
  | 'my-folders'
  | 'pdf-studio'
  | 'answer-writing'
  | 'test-papers'
  | 'pyq-library'
  | 'mcq-collection'
  | 'current-affairs'
  | 'visual-library'
  | 'web-bookmarks'
  | 'my-documents'
  | 'rough-notebook'
  | 'sticky-board'
  | 'starred-items'
  | 'recently-deleted';

const NAV_ITEMS: { id: NotebookNavId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'my-desk', label: 'My Desk', icon: LayoutDashboard },
  { id: 'my-subjects', label: 'My Subjects', icon: BookOpen },
  { id: 'my-notes', label: 'My Notes', icon: FileText },
  { id: 'my-folders', label: 'My Folders', icon: FolderOpen },
  { id: 'pdf-studio', label: 'PDF Studio', icon: FileSearch },
  { id: 'answer-writing', label: 'Answer Writing', icon: PenTool },
  { id: 'test-papers', label: 'Test Papers', icon: ClipboardList },
  { id: 'pyq-library', label: 'PYQ Library', icon: HelpCircle },
  { id: 'mcq-collection', label: 'MCQ Collection', icon: CheckSquare },
  { id: 'current-affairs', label: 'Current Affairs', icon: Newspaper },
  { id: 'visual-library', label: 'Visual Library', icon: ImageIcon },
  { id: 'web-bookmarks', label: 'Web Bookmarks', icon: Globe },
  { id: 'my-documents', label: 'My Documents', icon: ShieldCheck },
  { id: 'rough-notebook', label: 'Rough Notebook', icon: Brush },
  { id: 'sticky-board', label: 'Sticky Board', icon: StickyNote },
  { id: 'starred-items', label: 'Starred Items', icon: Star },
  { id: 'recently-deleted', label: 'Recently Deleted', icon: Trash2 },
];

export const NotutorrNotebookShell: React.FC = () => {
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    return localStorage.getItem('notutorr_nb_entered') !== 'true';
  });
  const [activeNav, setActiveNav] = useState<NotebookNavId>('my-desk');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const [workspaceData, setWorkspaceData] = useState<any>(null);
  const [deletedDocs, setDeletedDocs] = useState<any[]>([]);
  const [editingNote, setEditingNote] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any | null>(null);

  const globalUploadRef = useRef<HTMLInputElement>(null);

  const loadWorkspace = async () => {
    try {
      const data = await notebookSystemService.getWorkspace();
      if (data) {
        setWorkspaceData(data);
        if (data.workspace?.hasEnteredWorkspace) {
          setShowWelcome(false);
          localStorage.setItem('notutorr_nb_entered', 'true');
        }
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, []);

  useEffect(() => {
    if (activeNav === 'recently-deleted') {
      notebookSystemService.listDocuments({ deleted: 'true' }).then(setDeletedDocs).catch(() => {});
    }
  }, [activeNav]);

  // Global search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    const t = setTimeout(() => {
      notebookSystemService.search(searchQuery.trim()).then(setSearchResults).catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const handleEnterNotebook = async () => {
    localStorage.setItem('notutorr_nb_entered', 'true');
    setShowWelcome(false);
    await notebookSystemService.updateWorkspace({ hasEnteredWorkspace: true }).catch(() => {});
    loadWorkspace();
  };

  const handleUniversalCreate = (opt: CreateOptionId) => {
    if (opt === 'note' || opt === 'document' || opt === 'blank-page' || opt === 'revision-sheet' || opt === 'table') {
      const initialHtml =
        opt === 'table'
          ? '<table><tr><th>Concept</th><th>Details</th><th>UPSC Link</th></tr><tr><td>Topic</td><td>Notes</td><td>GS</td></tr></table>'
          : opt === 'revision-sheet'
          ? '<h2>High-Yield Revision Summary</h2><ul><li>Key Fact 1</li><li>Key Fact 2</li></ul>'
          : '<p>Start writing...</p>';
      setEditingNote({
        doc_type: opt === 'document' ? 'document' : 'note',
        title: `New ${opt.replace('-', ' ')}`,
        html_content: initialHtml,
      });
      setActiveNav('my-notes');
    } else if (opt === 'answer-sheet') {
      setActiveNav('answer-writing');
    } else if (opt === 'test-paper') {
      setActiveNav('test-papers');
    } else if (opt === 'mcq-set') {
      setActiveNav('mcq-collection');
    } else if (opt === 'mind-map') {
      setActiveNav('visual-library');
    } else if (opt === 'sticky-note') {
      setActiveNav('sticky-board');
    } else if (opt === 'drawing') {
      setActiveNav('rough-notebook');
    } else if (opt === 'upload-file') {
      globalUploadRef.current?.click();
    } else if (opt === 'web-link') {
      setActiveNav('web-bookmarks');
    }
  };

  const handleGlobalUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const up = await notebookSystemService.uploadFile(file.name, String(reader.result || ''), file.type);
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      const isImg = file.type.startsWith('image/');
      await notebookSystemService.saveDocument({
        docType: isPdf ? 'pdf' : isImg ? 'visual' : 'document',
        subjectId: workspaceData?.subjects?.[0]?.id || null,
        title: file.name,
        fileUrl: up.fileUrl,
        fileName: up.fileName,
        fileMime: up.fileMime,
        fileSizeBytes: up.fileSizeBytes,
      });
      loadWorkspace();
      if (isPdf) setActiveNav('pdf-studio');
    };
    reader.readAsDataURL(file);
  };

  if (showWelcome) {
    return <NotebookWelcomePage onEnterNotebook={handleEnterNotebook} />;
  }

  const subjects = workspaceData?.subjects || [];
  const topics = workspaceData?.topics || [];
  const documents = workspaceData?.documents || [];
  const stats = workspaceData?.stats || {
    totalSubjects: 0,
    totalNotes: 0,
    totalDocuments: 0,
    totalPdfs: 0,
    totalPyqs: 0,
    totalTestPapers: 0,
    pendingRevisions: 0,
  };
  const storageUsedMb = ((workspaceData?.workspace?.storageUsedBytes || 0) / (1024 * 1024)).toFixed(1);
  const storageQuotaGb = ((workspaceData?.workspace?.storageQuotaBytes || 1073741824) / (1024 * 1024 * 1024)).toFixed(1);

  const notesDocs = documents.filter((d: any) => d.doc_type === 'note' || d.doc_type === 'document');
  const pdfDocs = documents.filter((d: any) => d.doc_type === 'pdf' || d.file_mime === 'application/pdf');
  const starredDocs = documents.filter((d: any) => d.is_starred);

  return (
    <div className="w-full h-full flex bg-[#0B1728] text-white overflow-hidden">
      <input ref={globalUploadRef} type="file" className="hidden" onChange={handleGlobalUpload} />

      {/* LEFT NAVIGATION SIDEBAR (17 ITEMS) */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-y-0 left-0 z-40 flex' : 'hidden lg:flex'
        } w-60 bg-[#11253A] border-r border-[#29425B] flex-col shrink-0`}
      >
        <div className="px-4 py-3.5 border-b border-[#29425B] flex items-center justify-between">
          <div>
            <div className="text-sm font-black tracking-tight text-white">Notutorr Notebook</div>
            <div className="text-[10px] font-semibold text-[#55B9F0]">Organise. Learn. Connect. Revise.</div>
          </div>
          <button type="button" onClick={() => setMobileMenuOpen(false)} className="lg:hidden text-[#AFC2D4] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-2.5">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="w-full py-2.5 px-3 rounded-xl bg-[#258FD0] hover:bg-[#55B9F0] hover:text-[#0B1728] text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setEditingNote(null);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#17314A] text-[#55B9F0] border border-[#29425B]'
                    : 'text-[#AFC2D4] hover:bg-[#17314A]/60 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Storage Usage & Welcome Link */}
        <div className="p-3 border-t border-[#29425B] space-y-2 text-[11px]">
          <div className="flex items-center justify-between text-[#AFC2D4]">
            <span className="flex items-center gap-1"><HardDrive className="w-3.5 h-3.5 text-[#55B9F0]" /> Storage</span>
            <span className="font-mono">{storageUsedMb} MB / {storageQuotaGb} GB</span>
          </div>
          <button
            type="button"
            onClick={() => setShowWelcome(true)}
            className="w-full py-1.5 rounded-lg bg-[#0B1728] border border-[#29425B] text-[#AFC2D4] hover:text-white text-[11px] font-semibold cursor-pointer"
          >
            Notebook Guide & Intro
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* TOP TOOLBAR */}
        <header className="px-4 sm:px-6 py-3 bg-[#11253A] border-b border-[#29425B] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 rounded-xl bg-[#17314A] border border-[#29425B] cursor-pointer">
              <Menu className="w-4 h-4" />
            </button>

            {(activeNav !== 'my-desk' || editingNote) && (
              <button
                type="button"
                onClick={() => {
                  setEditingNote(null);
                  setActiveNav('my-desk');
                }}
                className="px-3 py-2 rounded-xl bg-[#17314A] hover:bg-[#1E3D5C] border border-[#29425B] text-[#AFC2D4] hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#55B9F0]" />
                <span>Back to My Desk</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowWelcome(true)}
              className="px-3 py-2 rounded-xl bg-[#17314A] hover:bg-[#1E3D5C] border border-[#29425B] text-[#AFC2D4] hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Back to Notebook Homepage"
            >
              <Home className="w-3.5 h-3.5 text-[#55B9F0]" />
              <span>Notebook Home</span>
            </button>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#AFC2D4] absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Universal search across notes, PDFs, PYQs, bookmarks..."
                className="pl-8 pr-3 py-2 rounded-xl bg-[#0B1728] border border-[#29425B] text-xs text-white w-64 sm:w-80 outline-none focus:border-[#55B9F0]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#258FD0] hover:bg-[#55B9F0] hover:text-[#0B1728] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Create New</span>
          </button>
        </header>

        {/* UNIVERSAL SEARCH RESULTS OVERLAY */}
        {searchResults && (
          <div className="mx-4 sm:mx-6 mt-3 bg-[#11253A] border border-[#55B9F0] rounded-2xl p-4 space-y-2 text-xs max-h-64 overflow-y-auto shrink-0">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#55B9F0]">Search Results for &ldquo;{searchQuery}&rdquo;</span>
              <button type="button" onClick={() => { setSearchQuery(''); setSearchResults(null); }} className="text-[#AFC2D4] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {(searchResults.documents || []).map((d: any) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults(null);
                  setEditingNote(d);
                  setActiveNav('my-notes');
                }}
                className="w-full text-left p-2 rounded-lg bg-[#17314A] hover:bg-[#1E3D5C] flex items-center justify-between cursor-pointer"
              >
                <span className="font-bold text-white">{d.title}</span>
                <span className="text-[10px] uppercase text-[#AFC2D4]">{d.doc_type}</span>
              </button>
            ))}
            {(searchResults.pyqs || []).map((q: any) => (
              <div key={q.id} className="p-2 rounded-lg bg-[#17314A] text-[#AFC2D4]">PYQ ({q.year}): {q.statement}</div>
            ))}
            {(searchResults.bookmarks || []).map((b: any) => (
              <div key={b.id} className="p-2 rounded-lg bg-[#17314A] text-[#55B9F0]">Bookmark: {b.title}</div>
            ))}
          </div>
        )}

        {/* CONTENT AREA */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* 1. MY DESK (DASHBOARD) */}
          {activeNav === 'my-desk' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-black text-white">My Notebook</h1>
                  <p className="text-xs text-[#AFC2D4]">Your personal UPSC preparation workspace.</p>
                </div>
                {subjects.length === 0 && (
                  <button
                    type="button"
                    onClick={async () => { await notebookSystemService.seedUpscSubjects(); loadWorkspace(); }}
                    className="px-4 py-2 rounded-xl bg-[#17314A] border border-[#55B9F0]/50 text-[#55B9F0] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Load UPSC GS 1–4 Subjects
                  </button>
                )}
              </div>

              {/* 7 Overview Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {[
                  { label: 'Subjects', val: stats.totalSubjects },
                  { label: 'Notes', val: stats.totalNotes },
                  { label: 'Documents', val: stats.totalDocuments },
                  { label: 'PDFs', val: stats.totalPdfs },
                  { label: 'PYQs', val: stats.totalPyqs },
                  { label: 'Test Papers', val: stats.totalTestPapers },
                  { label: 'Revisions', val: stats.pendingRevisions },
                ].map((st) => (
                  <div key={st.label} className="bg-[#17314A] border border-[#29425B] rounded-2xl p-3.5">
                    <div className="text-[10px] font-bold uppercase text-[#AFC2D4]">{st.label}</div>
                    <div className="text-xl font-black text-white mt-1">{st.val}</div>
                  </div>
                ))}
              </div>

              {/* 7 Dashboard Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                {/* 1. Recently Opened / Continue Working */}
                <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 space-y-2.5">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#55B9F0]" /> Recently Opened & Continue Working</h3>
                  {documents.slice(0, 5).length === 0 ? (
                    <p className="text-[#AFC2D4]">No recent items yet. Click &ldquo;+ Create New&rdquo; to start.</p>
                  ) : (
                    documents.slice(0, 5).map((d: any) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          if (d.doc_type === 'pdf') setActiveNav('pdf-studio');
                          else { setEditingNote(d); setActiveNav('my-notes'); }
                        }}
                        className="w-full p-2.5 rounded-xl bg-[#17314A] hover:bg-[#1E3D5C] border border-[#29425B] flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="font-bold text-white truncate">{d.title}</span>
                        <span className="text-[10px] uppercase text-[#55B9F0]">{d.doc_type}</span>
                      </button>
                    ))
                  )}
                </div>

                {/* 2. Starred Materials */}
                <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 space-y-2.5">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5"><Star className="w-4 h-4 text-yellow-300" /> Starred Materials</h3>
                  {starredDocs.length === 0 ? (
                    <p className="text-[#AFC2D4]">Star important notes or PDFs for instant revision access.</p>
                  ) : (
                    starredDocs.slice(0, 5).map((d: any) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => { setEditingNote(d); setActiveNav('my-notes'); }}
                        className="w-full p-2.5 rounded-xl bg-[#17314A] border border-[#29425B] flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="font-bold text-white truncate">{d.title}</span>
                        <Star className="w-3.5 h-3.5 text-yellow-300" />
                      </button>
                    ))
                  )}
                </div>

                {/* 3. Quick Access to Subjects */}
                <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 space-y-2.5 lg:col-span-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">Quick Access to Subjects</h3>
                    <button type="button" onClick={() => setActiveNav('my-subjects')} className="text-[#55B9F0] font-bold cursor-pointer">Manage All →</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {subjects.slice(0, 12).map((s: any) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveNav('my-subjects')}
                        className="px-3 py-1.5 rounded-xl bg-[#17314A] hover:bg-[#1E3D5C] border border-[#29425B] text-white font-semibold cursor-pointer"
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2 & 4. MY SUBJECTS / MY FOLDERS */}
          {(activeNav === 'my-subjects' || activeNav === 'my-folders') && (
            <SubjectsWorkspaceView
              subjects={subjects}
              topics={topics}
              documents={documents}
              onRefresh={loadWorkspace}
              onOpenDocument={(d) => {
                if (d.doc_type === 'pdf') setActiveNav('pdf-studio');
                else { setEditingNote(d); setActiveNav('my-notes'); }
              }}
            />
          )}

          {/* 3. MY NOTES (TIPTAP EDITOR) */}
          {activeNav === 'my-notes' && (
            editingNote ? (
              <TipTapNoteEditor
                doc={editingNote}
                subjects={subjects}
                onSaved={() => loadWorkspace()}
                onClose={() => setEditingNote(null)}
              />
            ) : (
              <div className="space-y-4 text-xs">
                <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-4 flex items-center justify-between">
                  <span className="text-sm font-bold">My Notes & Documents ({notesDocs.length})</span>
                  <button
                    type="button"
                    onClick={() => setEditingNote({ doc_type: 'note', title: 'New UPSC Note', html_content: '<p></p>' })}
                    className="px-4 py-2 rounded-xl bg-[#258FD0] font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> New Note
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {notesDocs.map((d: any) => (
                    <div key={d.id} className="bg-[#17314A] border border-[#29425B] rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-[#55B9F0]">{d.doc_type} · v{d.version}</span>
                        <button type="button" onClick={async () => { await notebookSystemService.deleteDocument(d.id); loadWorkspace(); }} className="text-rose-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                      <button type="button" onClick={() => setEditingNote(d)} className="text-sm font-bold text-white hover:text-[#55B9F0] text-left block w-full truncate cursor-pointer">
                        {d.title}
                      </button>
                      <p className="text-[#AFC2D4] line-clamp-2">{d.plain_text || 'Open to edit rich text...'}</p>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}

          {/* 5. PDF STUDIO */}
          {activeNav === 'pdf-studio' && (
            <PdfStudioView
              pdfs={pdfDocs}
              subjects={subjects}
              onRefresh={loadWorkspace}
              onExtractToNote={(title, html) => {
                setEditingNote({ doc_type: 'note', title, html_content: html });
                setActiveNav('my-notes');
              }}
            />
          )}

          {/* 6. ANSWER WRITING */}
          {activeNav === 'answer-writing' && <AnswerWritingStudio subjects={subjects} />}

          {/* 7. TEST PAPERS */}
          {activeNav === 'test-papers' && <TestPapersView subjects={subjects} />}

          {/* 8. PYQ LIBRARY */}
          {activeNav === 'pyq-library' && <PyqLibraryView subjects={subjects} />}

          {/* 9. MCQ COLLECTION */}
          {activeNav === 'mcq-collection' && <McqCollectionView subjects={subjects} />}

          {/* 10 & 12. CURRENT AFFAIRS & WEB BOOKMARKS */}
          {(activeNav === 'current-affairs' || activeNav === 'web-bookmarks') && (
            <BookmarksAndCurrentAffairsView
              mode={activeNav === 'current-affairs' ? 'current-affairs' : 'bookmarks'}
              subjects={subjects}
            />
          )}

          {/* 11. VISUAL LIBRARY */}
          {activeNav === 'visual-library' && (
            <VisualLibraryAndMindMapView subjects={subjects} onRefresh={loadWorkspace} />
          )}

          {/* 13. MY DOCUMENTS (VAULT) */}
          {activeNav === 'my-documents' && <DocumentVaultView onRefresh={loadWorkspace} />}

          {/* 14. ROUGH NOTEBOOK */}
          {activeNav === 'rough-notebook' && <RoughNotebookView />}

          {/* 15. STICKY BOARD */}
          {activeNav === 'sticky-board' && <StickyBoardView subjects={subjects} />}

          {/* 16. STARRED ITEMS */}
          {activeNav === 'starred-items' && (
            <div className="space-y-3 text-xs">
              <h2 className="text-sm font-bold">Starred Items ({starredDocs.length})</h2>
              {starredDocs.map((d: any) => (
                <div key={d.id} className="bg-[#17314A] border border-[#29425B] rounded-2xl p-4 flex items-center justify-between">
                  <button type="button" onClick={() => { setEditingNote(d); setActiveNav('my-notes'); }} className="font-bold text-white hover:text-[#55B9F0] cursor-pointer">{d.title}</button>
                  <span className="text-[#AFC2D4] uppercase text-[10px]">{d.doc_type}</span>
                </div>
              ))}
            </div>
          )}

          {/* 17. RECENTLY DELETED */}
          {activeNav === 'recently-deleted' && (
            <div className="space-y-3 text-xs">
              <h2 className="text-sm font-bold">Recently Deleted ({deletedDocs.length})</h2>
              {deletedDocs.map((d: any) => (
                <div key={d.id} className="bg-[#17314A] border border-[#29425B] rounded-2xl p-4 flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{d.title}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await notebookSystemService.saveDocument({ ...d, isDeleted: false, saveVersion: false });
                        setDeletedDocs((prev) => prev.filter((x) => x.id !== d.id));
                        loadWorkspace();
                      }}
                      className="px-3 py-1 rounded-lg bg-emerald-600 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Restore
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await notebookSystemService.deleteDocument(d.id, true);
                        setDeletedDocs((prev) => prev.filter((x) => x.id !== d.id));
                      }}
                      className="px-3 py-1 rounded-lg bg-rose-600 font-bold cursor-pointer"
                    >
                      Delete Forever
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* UNIVERSAL CREATE STUDIO MODAL */}
      <UniversalCreateModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSelect={handleUniversalCreate}
      />
    </div>
  );
};
