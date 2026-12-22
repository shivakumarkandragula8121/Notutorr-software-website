import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import {
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link2,
  Image as ImageIcon,
  Table as TableIcon,
  RemoveFormatting,
  Save,
  History,
  Maximize2,
  Minimize2,
  ArrowLeft,
  Star,
  Download,
  X,
  AlertTriangle,
  WifiOff,
  CheckCircle2,
  Loader2,
  FileText,
  Sparkles,
  Camera,
  Printer,
  Tag,
} from 'lucide-react';
import {
  NotebookDocItem,
  NotebookQuotaBundle,
  notebookSystemService,
} from '../../services/notebookSystemService';
import {
  TextAlignExtension,
  NotebookImageExtension,
  createNotebookKeyboardExtension,
} from './notebookEditorExtensions';

interface NotebookRichEditorProps {
  doc: NotebookDocItem;
  quota: NotebookQuotaBundle | null;
  officialTemplates: any[];
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  onBackToExplorer: () => void;
  onDocumentUpdated: (doc: NotebookDocItem) => void;
  onSaveAsCopy: (payload: { title: string; htmlContent: string; contentJson: any; plainText: string }) => Promise<void>;
  onQuotaOrFeatureError: (err: any) => void;
}

interface LocalDraftPayload {
  title: string;
  htmlContent: string;
  contentJson: any;
  plainText: string;
  wordCount: number;
  expectedVersion: number;
  updatedAt: number;
}

function getDraftStorageKey(doc: NotebookDocItem): string {
  return `notutorr_nb_draft_${doc.user_id || 'u'}_${doc.id}`;
}

function convertLegacyBlocksToHtml(blocks: any[]): string {
  return blocks
    .map((b) => {
      const text = String(b?.content || '');
      if (b.type === 'h1' || b.type === 'heading_1') return `<h1>${text}</h1>`;
      if (b.type === 'h2' || b.type === 'heading_2') return `<h2>${text}</h2>`;
      if (b.type === 'h3' || b.type === 'heading_3') return `<h3>${text}</h3>`;
      if (b.type === 'bullet' || b.type === 'bullet_list') return `<ul><li>${text}</li></ul>`;
      if (b.type === 'numbered' || b.type === 'numbered_list') return `<ol><li>${text}</li></ol>`;
      if (b.type === 'image' && (b.url || b.properties?.imageUrl)) {
        return `<img src="${b.url || b.properties.imageUrl}" alt="Image" />`;
      }
      return `<p>${text}</p>`;
    })
    .join('');
}

function resolveInitialContent(doc: NotebookDocItem): any {
  if (doc.content_json && doc.content_json.type === 'doc') {
    return doc.content_json;
  }
  if (doc.html_content && doc.html_content.trim()) {
    return doc.html_content;
  }
  if (Array.isArray(doc.content_json?.blocks) && doc.content_json.blocks.length > 0) {
    return convertLegacyBlocksToHtml(doc.content_json.blocks);
  }
  if (doc.plain_text && doc.plain_text.trim()) {
    return `<p>${doc.plain_text.replace(/\n/g, '</p><p>')}</p>`;
  }
  return '<p></p>';
}

function sanitizePastedHtml(html: string): string {
  return String(html || '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\sstyle\s*=\s*(['"]).*?\1/gi, '')
    .replace(/\sclass\s*=\s*(['"]).*?\1/gi, '')
    .replace(/<\/?(?:font|meta|o:p)[^>]*>/gi, '');
}

const REVISION_TAGS = ['', 'Revise Soon', 'High-Yield', 'Mastered'] as const;
type RevisionTagType = (typeof REVISION_TAGS)[number];

const BUILTIN_UPSC_TEMPLATES = [
  {
    id: 'upsc-tpl-prelims-err',
    category: 'Prelims',
    title: 'Prelims Error Log & Elimination Card',
    description: 'Track tricky MCQs, why you missed them, and the exact UPSC concept/trap.',
    html: `<h3>Prelims Error Log</h3><p><strong>Subject / Topic:</strong> </p><p><strong>Question / Source:</strong> </p><ul><li><strong>My Trap / Mistake:</strong> </li><li><strong>Core Concept &amp; Fact:</strong> </li><li><strong>Elimination Rule for Next Time:</strong> </li></ul>`,
  },
  {
    id: 'upsc-tpl-mains-ans',
    category: 'Mains',
    title: 'Mains Answer Blueprint (150 / 250 Words)',
    description: 'Structured Intro (Data/Article) → Body Subheadings → Diagram → Way Forward.',
    html: `<h3>Mains Answer Blueprint</h3><p><strong>Question (GS Paper):</strong> </p><p><strong>Introduction (2 lines — Data / Constitutional Article / Definition):</strong> </p><ul><li><strong>Dimension 1:</strong> </li><li><strong>Dimension 2:</strong> </li><li><strong>Data / Committee / SC Judgment:</strong> </li><li><strong>Diagram / Flowchart Idea:</strong> </li></ul><p><strong>Way Forward (Constructive &amp; Constitutional):</strong> </p>`,
  },
  {
    id: 'upsc-tpl-ca-brief',
    category: 'Current Affairs',
    title: 'Current Affairs GS-Mapped Digest',
    description: 'Link daily news to static GS syllabus + Prelims Factly bullets.',
    html: `<h3>Current Affairs GS Brief</h3><p><strong>Headline &amp; GS Paper:</strong> </p><ul><li><strong>Why in the News?:</strong> </li><li><strong>Static Syllabus Linkage:</strong> </li><li><strong>Prelims High-Yield Facts:</strong> </li><li><strong>Mains Significance / Way Forward:</strong> </li></ul>`,
  },
  {
    id: 'upsc-tpl-optional',
    category: 'Optional Subject',
    title: 'Optional / Thinker Micro-Note',
    description: '1-page revision card with scholars, theories, Indian case studies & PYQ angle.',
    html: `<h3>Optional Micro-Note</h3><p><strong>Paper &amp; Syllabus Topic:</strong> </p><ul><li><strong>Core Theory / Concept:</strong> </li><li><strong>Key Thinkers / Scholars:</strong> </li><li><strong>Indian Case Studies / Map Examples:</strong> </li><li><strong>PYQ Angle:</strong> </li></ul>`,
  },
];

export const NotebookRichEditor: React.FC<NotebookRichEditorProps> = ({
  doc,
  quota,
  officialTemplates,
  isFocusMode,
  onToggleFocusMode,
  onBackToExplorer,
  onDocumentUpdated,
  onSaveAsCopy,
  onQuotaOrFeatureError,
}) => {
  const [title, setTitle] = useState(doc.title || 'Untitled Note');
  const [isStarred, setIsStarred] = useState(Boolean(doc.is_starred));
  const [serverVersion, setServerVersion] = useState(Number(doc.version || 1));
  const [wordCount, setWordCount] = useState(Number(doc.word_count || 0));
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'dirty' | 'offline' | 'conflict' | 'error'>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<string>(
    doc.updated_at ? new Date(doc.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
  );

  // Recovery & Conflict States
  const [pendingRecovery, setPendingRecovery] = useState<LocalDraftPayload | null>(null);
  const [conflictInfo, setConflictInfo] = useState<{
    serverVersion: number;
    serverTitle: string;
    serverHtmlContent: string;
    serverContentJson: any;
  } | null>(null);

  // Popovers & Drawers
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [versions, setVersions] = useState<any[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [revisionTag, setRevisionTag] = useState<RevisionTagType>(
    ((doc.metadata?.revisionTag as RevisionTagType) || '')
  );

  const imageInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const serverVersionRef = useRef<number>(Number(doc.version || 1));
  const titleRef = useRef<string>(doc.title || 'Untitled Note');
  const docRef = useRef<NotebookDocItem>(doc);
  const saveFnRef = useRef<(opts?: { forceSnapshot?: boolean; forceOverwrite?: boolean }) => Promise<void>>(async () => {});

  useEffect(() => {
    docRef.current = doc;
    serverVersionRef.current = Number(doc.version || 1);
    setServerVersion(Number(doc.version || 1));
    titleRef.current = doc.title || 'Untitled Note';
    setTitle(doc.title || 'Untitled Note');
    setIsStarred(Boolean(doc.is_starred));
    setConflictInfo(null);
    setSaveState('saved');
  }, [doc.id]);

  const computeWords = (text: string) => {
    const clean = text.trim();
    return clean ? clean.split(/\s+/).length : 0;
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        underline: false,
        link: false,
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class: 'text-[#3294FF] underline hover:text-[#55B9F0] cursor-pointer',
          rel: 'noopener noreferrer nofollow',
        },
      }),
      TextAlignExtension,
      NotebookImageExtension.configure({ inline: false }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      createNotebookKeyboardExtension({
        onOpenLink: () => {
          const prevHref = editor?.getAttributes('link')?.href || '';
          setLinkUrlInput(prevHref);
          setShowLinkInput(true);
        },
        onSaveNow: () => {
          saveFnRef.current({ forceSnapshot: true });
        },
      }),
    ],
    content: resolveInitialContent(doc),
    editorProps: {
      attributes: {
        class:
          'notutorr-tiptap-editor outline-none min-h-[420px] text-[15px] leading-7 text-[#E8EEF8] max-w-none',
      },
      transformPastedHTML: sanitizePastedHtml,
      handlePaste: (_view, event) => {
        const items = Array.from(event.clipboardData?.items || []);
        const imageItem = items.find((it) => it.type.startsWith('image/'));
        if (imageItem) {
          const file = imageItem.getAsFile();
          if (file) {
            event.preventDefault();
            uploadAndInsertImage(file);
            return true;
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      const text = ed.getText() || '';
      const words = computeWords(text);
      setWordCount(words);
      bufferLocallyAndScheduleSave(titleRef.current, ed.getHTML(), ed.getJSON(), text, words);
    },
  });

  // Sync editor content when switching documents + check offline recovery buffer
  useEffect(() => {
    if (!editor) return;
    const initial = resolveInitialContent(doc);
    editor.commands.setContent(initial);
    const words = computeWords(editor.getText() || '');
    setWordCount(words);

    try {
      const rawDraft = localStorage.getItem(getDraftStorageKey(doc));
      if (rawDraft) {
        const parsed: LocalDraftPayload = JSON.parse(rawDraft);
        const serverMs = new Date(doc.updated_at || 0).getTime();
        if (parsed && parsed.updatedAt > serverMs + 1000 && parsed.htmlContent !== doc.html_content) {
          setPendingRecovery(parsed);
          return;
        }
      }
    } catch {
      // ignore corrupt local buffer
    }
    setPendingRecovery(null);
  }, [doc.id, editor]);

  const uploadAndInsertImage = async (file: File) => {
    if (!editor) return;
    setUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });
      const up = await notebookSystemService.uploadFile(file.name, dataUrl, file.type, docRef.current.id);
      editor
        .chain()
        .focus()
        .setImage({
          src: up.fileUrl,
          alt: up.fileName,
        })
        .run();
    } catch (err: any) {
      onQuotaOrFeatureError(err);
    } finally {
      setUploadingImage(false);
    }
  };

  const persistToServer = useCallback(
    async (opts?: { forceSnapshot?: boolean; forceOverwrite?: boolean }) => {
      if (!editor) return;
      const curDoc = docRef.current;
      const htmlContent = editor.getHTML();
      const contentJson = editor.getJSON();
      const plainText = editor.getText() || '';
      const words = computeWords(plainText);
      const nextTitle = titleRef.current.trim() || 'Untitled Note';

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSaveState('offline');
        return;
      }

      setSaveState('saving');
      try {
        const res = await notebookSystemService.saveDocument({
          id: curDoc.id,
          docType: curDoc.doc_type || 'note',
          folderId: curDoc.folder_id || null,
          title: nextTitle,
          htmlContent,
          contentJson,
          plainText,
          wordCount: words,
          isStarred,
          expectedVersion: opts?.forceOverwrite ? undefined : serverVersionRef.current,
          forceOverwrite: Boolean(opts?.forceOverwrite),
          saveVersion: Boolean(opts?.forceSnapshot),
          metadata: curDoc.metadata || {},
        });

        const nextVer = Number(res.version || serverVersionRef.current + 1);
        serverVersionRef.current = nextVer;
        setServerVersion(nextVer);
        setSaveState('saved');
        setConflictInfo(null);
        setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        localStorage.removeItem(getDraftStorageKey(curDoc));

        if (res.document) {
          onDocumentUpdated(res.document);
        }
      } catch (err: any) {
        if (err?.status === 409 || err?.code === 'VERSION_CONFLICT') {
          setSaveState('conflict');
          setConflictInfo({
            serverVersion: Number(err.data?.serverVersion || serverVersionRef.current + 1),
            serverTitle: err.data?.serverTitle || nextTitle,
            serverHtmlContent: err.data?.serverHtmlContent || '',
            serverContentJson: err.data?.serverContentJson || null,
          });
          return;
        }
        if (err?.status === 403) {
          setSaveState('error');
          onQuotaOrFeatureError(err);
          return;
        }

        // Network interruption or transient error: keep local draft & retry
        setSaveState('offline');
        if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
        retryTimerRef.current = setTimeout(() => {
          saveFnRef.current();
        }, 5000);
      }
    },
    [editor, isStarred, onDocumentUpdated, onQuotaOrFeatureError]
  );

  saveFnRef.current = persistToServer;

  const bufferLocallyAndScheduleSave = (
    nextTitle: string,
    htmlContent: string,
    contentJson: any,
    plainText: string,
    words: number
  ) => {
    setSaveState('dirty');
    try {
      const payload: LocalDraftPayload = {
        title: nextTitle,
        htmlContent,
        contentJson,
        plainText,
        wordCount: words,
        expectedVersion: serverVersionRef.current,
        updatedAt: Date.now(),
      };
      localStorage.setItem(getDraftStorageKey(docRef.current), JSON.stringify(payload));
    } catch {
      // ignore quota exceeded on localStorage
    }

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      persistToServer();
    }, 1500);
  };

  // Auto-retry failed save when connectivity restores
  useEffect(() => {
    const handleOnline = () => {
      if (localStorage.getItem(getDraftStorageKey(docRef.current))) {
        persistToServer();
      }
    };
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('online', handleOnline);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    };
  }, [persistToServer]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    titleRef.current = val;
    if (!editor) return;
    const text = editor.getText() || '';
    bufferLocallyAndScheduleSave(val, editor.getHTML(), editor.getJSON(), text, computeWords(text));
  };

  const handleChangeRevisionTag = async (nextTag: RevisionTagType) => {
    setRevisionTag(nextTag);
    const nextMeta = { ...(docRef.current.metadata || {}), revisionTag: nextTag };
    try {
      const res = await notebookSystemService.saveDocument({
        id: docRef.current.id,
        docType: docRef.current.doc_type || 'note',
        folderId: docRef.current.folder_id || null,
        title: titleRef.current,
        metadata: nextMeta,
        saveVersion: false,
      });
      if (res.document) {
        onDocumentUpdated(res.document);
      }
    } catch {}
  };

  const handleExportPdf = () => {
    if (!editor) return;
    const htmlBody = editor.getHTML();
    const safeTitle = (titleRef.current || 'Notutorr Note').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>${safeTitle}</title><style>
      @page { size: A4; margin: 16mm; }
      body { font-family: system-ui, -apple-system, sans-serif; color: #0F172A; line-height: 1.6; font-size: 13px; position: relative; }
      .wm { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%) rotate(-32deg); font-size: 72px; font-weight: 900; letter-spacing: 14px; color: #0A2540; opacity: 0.05; pointer-events: none; z-index: 0; }
      .hdr { border-bottom: 2px solid #0A2540; padding-bottom: 8px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: baseline; }
      .hdr h1 { margin: 0; font-size: 20px; color: #0A2540; }
      .tag { font-size: 11px; font-weight: 700; color: #1D4ED8; }
      table { width: 100%; border-collapse: collapse; margin: 12px 0; }
      th, td { border: 1px solid #CBD5E1; padding: 6px 8px; text-align: left; }
      th { background: #F1F5F9; }
      img { max-width: 100%; border-radius: 8px; }
      blockquote { border-left: 3px solid #2563EB; padding-left: 12px; color: #475569; }
    </style></head><body>
      <div class="wm">NOTUTORR</div>
      <div class="hdr"><h1>${safeTitle}</h1><span class="tag">${revisionTag ? `Tag: ${revisionTag} · ` : ''}Notutorr Smart Notebook</span></div>
      <div>${htmlBody}</div>
      <script>window.onload = () => { window.print(); };</script>
    </body></html>`);
    win.document.close();
  };

  const applyHyperlink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const raw = linkUrlInput.trim();
    if (!raw) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      setShowLinkInput(false);
      return;
    }
    const href = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    setShowLinkInput(false);
    setLinkUrlInput('');
  };

  const handleLoadHistory = async () => {
    const list = await notebookSystemService.getDocumentVersions(doc.id);
    setVersions(list);
    setShowHistory(true);
  };

  const handleRestoreVersion = async (versionId: string) => {
    const res = await notebookSystemService.restoreDocumentVersion(doc.id, versionId);
    if (res?.document && editor) {
      serverVersionRef.current = Number(res.document.version);
      setServerVersion(Number(res.document.version));
      setTitle(res.document.title);
      titleRef.current = res.document.title;
      editor.commands.setContent(resolveInitialContent(res.document));
      setSaveState('saved');
      setShowHistory(false);
      onDocumentUpdated(res.document);
    }
  };

  const handleDownloadNote = () => {
    if (!editor) return;
    const docHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:Inter,system-ui,sans-serif;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.7;color:#1e293b;}table{width:100%;border-collapse:collapse;margin:16px 0;}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;}img{max-width:100%;height:auto;}</style></head><body><h1>${title}</h1>${editor.getHTML()}</body></html>`;
    const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(title || 'note').replace(/[^a-zA-Z0-9_-]/g, '_')}.html`;
    a.click();
  };

  const canUseTemplates = Boolean(quota?.plan?.features_json?.templates);
  const currentHeadingVal = editor?.isActive('heading', { level: 1 })
    ? '1'
    : editor?.isActive('heading', { level: 2 })
    ? '2'
    : editor?.isActive('heading', { level: 3 })
    ? '3'
    : '0';

  if (!editor) return null;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#080C13] text-[#F4F7FC] overflow-hidden">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) uploadAndInsertImage(f);
          e.target.value = '';
        }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) uploadAndInsertImage(f);
          e.target.value = '';
        }}
      />

      {/* Editor Header Bar */}
      <div className="px-3 sm:px-5 py-2.5 bg-[#101319] border-b border-[#1E2D42] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={async () => {
              if (saveState === 'dirty') await persistToServer();
              onBackToExplorer();
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-medium text-[#A6B1C2] hover:text-white flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back</span>
          </button>

          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Untitled Note"
            className="flex-1 min-w-[140px] bg-transparent text-sm sm:text-base font-bold text-[#F4F7FC] outline-none border-b border-transparent focus:border-[#3294FF] px-1 py-0.5 truncate"
          />
        </div>

        {/* Status + Actions */}
        <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
          <span className="hidden md:inline text-[11px] text-[#778397] px-2">
            {wordCount} words
          </span>

          {/* Save Status Indicator */}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
              saveState === 'saving'
                ? 'bg-[#1677F8]/15 border-[#3294FF]/40 text-[#3294FF]'
                : saveState === 'offline'
                ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                : saveState === 'conflict' || saveState === 'error'
                ? 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                : 'bg-[#141B26] border-[#22324A] text-[#A6B1C2]'
            }`}
          >
            {saveState === 'saving' && <Loader2 className="w-3 h-3 animate-spin" />}
            {saveState === 'offline' && <WifiOff className="w-3 h-3" />}
            {(saveState === 'conflict' || saveState === 'error') && <AlertTriangle className="w-3 h-3" />}
            {saveState === 'saved' && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
            <span>
              {saveState === 'saving'
                ? 'Saving...'
                : saveState === 'dirty'
                ? 'Unsaved edits'
                : saveState === 'offline'
                ? 'Offline · Saved locally'
                : saveState === 'conflict'
                ? 'Sync Conflict'
                : saveState === 'error'
                ? 'Save blocked'
                : `Saved${lastSavedTime ? ` · ${lastSavedTime}` : ''}`}
            </span>
          </span>

          <button
            type="button"
            onClick={async () => {
              const next = !isStarred;
              setIsStarred(next);
              await notebookSystemService.saveDocument({
                id: doc.id,
                docType: doc.doc_type || 'note',
                folderId: doc.folder_id || null,
                title: titleRef.current,
                isStarred: next,
                saveVersion: false,
              });
            }}
            className={`p-1.5 rounded-xl border cursor-pointer ${
              isStarred
                ? 'bg-amber-500/15 border-amber-400/40 text-amber-400'
                : 'bg-[#172235] border-[#293A52] text-[#A6B1C2] hover:text-white'
            }`}
            title="Star Note"
          >
            <Star className="w-3.5 h-3.5" fill={isStarred ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            onClick={handleLoadHistory}
            className="px-2.5 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#A6B1C2] hover:text-white flex items-center gap-1 cursor-pointer"
            title="Version History"
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">History</span>
          </button>

          <select
            value={revisionTag}
            onChange={(e) => handleChangeRevisionTag(e.target.value as RevisionTagType)}
            title="UPSC Revision Tag"
            className={`px-2 py-1 rounded-xl border text-[11px] font-semibold outline-none cursor-pointer ${
              revisionTag === 'High-Yield'
                ? 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                : revisionTag === 'Revise Soon'
                ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                : revisionTag === 'Mastered'
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                : 'bg-[#172235] border-[#293A52] text-[#A6B1C2]'
            }`}
          >
            <option value="">No Tag</option>
            <option value="Revise Soon">Revise Soon</option>
            <option value="High-Yield">High-Yield</option>
            <option value="Mastered">Mastered</option>
          </select>

          <button
            type="button"
            onClick={handleExportPdf}
            className="px-2.5 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#A6B1C2] hover:text-white flex items-center gap-1 cursor-pointer"
            title="Export / Print as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden md:inline">PDF</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadNote}
            className="p-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#A6B1C2] hover:text-white cursor-pointer"
            title="Download Note"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => persistToServer({ forceSnapshot: true })}
            className="px-3 py-1.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
            title="Save Snapshot (Ctrl/Cmd + S)"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={onToggleFocusMode}
            className="p-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#A6B1C2] hover:text-white cursor-pointer"
            title={isFocusMode ? 'Exit Distraction-Free Mode' : 'Distraction-Free Mode'}
          >
            {isFocusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Formatting Toolbar (Sticky & Mobile Scrollable) */}
      <div className="px-3 sm:px-5 py-2 bg-[#141B26] border-b border-[#1E2D42] flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0 text-xs">
        <button type="button" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} className="p-1.5 rounded-lg hover:bg-[#1B293D] disabled:opacity-35 cursor-pointer shrink-0" title="Undo (Ctrl+Z)">
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} className="p-1.5 rounded-lg hover:bg-[#1B293D] disabled:opacity-35 cursor-pointer shrink-0" title="Redo (Ctrl+Y)">
          <Redo2 className="w-3.5 h-3.5" />
        </button>

        <span className="h-4 w-px bg-[#293A52] mx-1 shrink-0" />

        {/* Block Format Dropdown */}
        <select
          value={currentHeadingVal}
          onChange={(e) => {
            const val = e.target.value;
            if (val === '0') editor.chain().focus().setParagraph().run();
            else editor.chain().focus().toggleHeading({ level: Number(val) as 1 | 2 | 3 }).run();
          }}
          className="px-2 py-1 rounded-lg bg-[#0B1320] border border-[#293A52] text-[11px] font-semibold text-[#F4F7FC] outline-none cursor-pointer shrink-0"
          title="Text Style"
        >
          <option value="0">Normal text</option>
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="3">Heading 3</option>
        </select>

        <span className="h-4 w-px bg-[#293A52] mx-1 shrink-0" />

        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${editor.isActive('bold') ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white'}`} title="Bold (Ctrl+B)">
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${editor.isActive('italic') ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white'}`} title="Italic (Ctrl+I)">
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${editor.isActive('underline') ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white'}`} title="Underline (Ctrl+U)">
          <UnderlineIcon className="w-3.5 h-3.5" />
        </button>

        <span className="h-4 w-px bg-[#293A52] mx-1 shrink-0" />

        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${editor.isActive('bulletList') ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white'}`} title="Bulleted List">
          <List className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${editor.isActive('orderedList') ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white'}`} title="Numbered List">
          <ListOrdered className="w-3.5 h-3.5" />
        </button>

        <span className="h-4 w-px bg-[#293A52] mx-1 shrink-0" />

        <button type="button" onClick={() => editor.chain().focus().setTextAlign('left').run()} className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${editor.isActive({ textAlign: 'left' }) ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white'}`} title="Align Left">
          <AlignLeft className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().setTextAlign('center').run()} className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${editor.isActive({ textAlign: 'center' }) ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white'}`} title="Align Center">
          <AlignCenter className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().setTextAlign('right').run()} className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${editor.isActive({ textAlign: 'right' }) ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white'}`} title="Align Right">
          <AlignRight className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().setTextAlign('justify').run()} className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${editor.isActive({ textAlign: 'justify' }) ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white'}`} title="Justify">
          <AlignJustify className="w-3.5 h-3.5" />
        </button>

        <span className="h-4 w-px bg-[#293A52] mx-1 shrink-0" />

        <button
          type="button"
          onClick={() => {
            setLinkUrlInput(editor.getAttributes('link')?.href || '');
            setShowLinkInput((s) => !s);
          }}
          className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${editor.isActive('link') ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white'}`}
          title="Insert Hyperlink (Ctrl+K)"
        >
          <Link2 className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          disabled={uploadingImage}
          onClick={() => imageInputRef.current?.click()}
          className="p-1.5 rounded-lg text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white cursor-pointer shrink-0"
          title="Insert Image (JPG, PNG, WEBP)"
        >
          {uploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#3294FF]" /> : <ImageIcon className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          disabled={uploadingImage}
          onClick={() => cameraInputRef.current?.click()}
          className="sm:hidden p-1.5 rounded-lg text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white cursor-pointer shrink-0"
          title="Capture Image with Camera"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          className="p-1.5 rounded-lg text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white cursor-pointer shrink-0"
          title="Insert Table"
        >
          <TableIcon className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          className="p-1.5 rounded-lg text-[#A6B1C2] hover:bg-[#1B293D] hover:text-white cursor-pointer shrink-0"
          title="Clear Formatting"
        >
          <RemoveFormatting className="w-3.5 h-3.5" />
        </button>

        <span className="h-4 w-px bg-[#293A52] mx-1 shrink-0" />
        <button
          type="button"
          onClick={() => setShowTemplates((s) => !s)}
          className="px-2.5 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[#3294FF] font-semibold flex items-center gap-1 cursor-pointer shrink-0 hover:bg-[#1B293D]"
          title="Insert UPSC Study Template"
        >
          <Sparkles className="w-3 h-3" /> UPSC Templates
        </button>
      </div>

      {/* Table Context Controls */}
      {editor.isActive('table') && (
        <div className="px-5 py-1.5 bg-[#111C2D] border-b border-[#1E2D42] flex flex-wrap items-center gap-1.5 text-[11px] text-[#A6B1C2] shrink-0">
          <span className="font-semibold text-[#3294FF] mr-1">Table:</span>
          <button type="button" onClick={() => editor.chain().focus().addRowAfter().run()} className="px-2 py-0.5 rounded bg-[#172235] hover:text-white cursor-pointer">+ Row</button>
          <button type="button" onClick={() => editor.chain().focus().addColumnAfter().run()} className="px-2 py-0.5 rounded bg-[#172235] hover:text-white cursor-pointer">+ Column</button>
          <button type="button" onClick={() => editor.chain().focus().deleteRow().run()} className="px-2 py-0.5 rounded bg-[#172235] hover:text-rose-300 cursor-pointer">- Row</button>
          <button type="button" onClick={() => editor.chain().focus().deleteColumn().run()} className="px-2 py-0.5 rounded bg-[#172235] hover:text-rose-300 cursor-pointer">- Column</button>
          <button type="button" onClick={() => editor.chain().focus().deleteTable().run()} className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 cursor-pointer">Delete Table</button>
        </div>
      )}

      {/* Hyperlink Popover Bar */}
      {showLinkInput && (
        <form
          onSubmit={applyHyperlink}
          className="px-4 py-2 bg-[#111C2D] border-b border-[#293A52] flex items-center gap-2 text-xs shrink-0"
        >
          <Link2 className="w-3.5 h-3.5 text-[#3294FF]" />
          <input
            type="text"
            autoFocus
            value={linkUrlInput}
            onChange={(e) => setLinkUrlInput(e.target.value)}
            placeholder="Paste URL (leave empty to remove link)..."
            className="flex-1 max-w-md px-3 py-1 rounded-lg bg-[#0B1320] border border-[#293A52] text-[#F4F7FC] outline-none focus:border-[#3294FF]"
          />
          <button type="submit" className="px-3 py-1 rounded-lg bg-[#1677F8] text-white font-semibold cursor-pointer">Apply</button>
          <button type="button" onClick={() => setShowLinkInput(false)} className="px-2 py-1 text-[#A6B1C2] hover:text-white cursor-pointer">Cancel</button>
        </form>
      )}

      {/* Optional Original DOCX Attachment Strip */}
      {doc.metadata?.originalAttachment?.fileUrl && (
        <div className="px-5 py-2 bg-[#111C2D]/70 border-b border-[#1E2D42] flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-2 text-[#A6B1C2]">
            <FileText className="w-3.5 h-3.5 text-sky-400" />
            <span>Imported from Word: <strong className="text-[#F4F7FC]">{doc.metadata.originalAttachment.fileName}</strong></span>
          </div>
          <a
            href={doc.metadata.originalAttachment.downloadUrl || doc.metadata.originalAttachment.fileUrl}
            download={doc.metadata.originalAttachment.fileName}
            className="px-2.5 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[#3294FF] font-semibold flex items-center gap-1 hover:bg-[#1B293D]"
          >
            <Download className="w-3 h-3" /> Original DOCX
          </a>
        </div>
      )}

      {/* Local Crash / Offline Recovery Banner */}
      {pendingRecovery && (
        <div className="px-5 py-2.5 bg-amber-500/10 border-b border-amber-400/30 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <span className="text-amber-200">
            Found an unsaved local draft from {new Date(pendingRecovery.updatedAt).toLocaleTimeString()}. Restore it?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTitle(pendingRecovery.title);
                titleRef.current = pendingRecovery.title;
                editor.commands.setContent(pendingRecovery.htmlContent || '<p></p>');
                setPendingRecovery(null);
                persistToServer({ forceSnapshot: true });
              }}
              className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold cursor-pointer"
            >
              Restore Unsaved Draft
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(getDraftStorageKey(doc));
                setPendingRecovery(null);
              }}
              className="px-3 py-1 rounded-lg bg-[#172235] text-[#A6B1C2] cursor-pointer"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Multi-Device Conflict Detection Banner */}
      {conflictInfo && (
        <div className="px-5 py-3 bg-rose-500/10 border-b border-rose-400/40 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2 text-rose-200">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              <strong>Sync conflict:</strong> Version v{conflictInfo.serverVersion} exists on another device. Choose how to resolve:
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => persistToServer({ forceOverwrite: true, forceSnapshot: true })}
              className="px-3 py-1 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
            >
              Keep My Edits
            </button>
            <button
              type="button"
              onClick={() => {
                serverVersionRef.current = conflictInfo.serverVersion;
                setServerVersion(conflictInfo.serverVersion);
                setTitle(conflictInfo.serverTitle);
                titleRef.current = conflictInfo.serverTitle;
                editor.commands.setContent(conflictInfo.serverContentJson || conflictInfo.serverHtmlContent || '<p></p>');
                setConflictInfo(null);
                setSaveState('saved');
              }}
              className="px-3 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[#F4F7FC] cursor-pointer"
            >
              Load Server Version
            </button>
            <button
              type="button"
              onClick={async () => {
                await onSaveAsCopy({
                  title: `${titleRef.current} (Conflict Copy)`,
                  htmlContent: editor.getHTML(),
                  contentJson: editor.getJSON(),
                  plainText: editor.getText() || '',
                });
                setConflictInfo(null);
              }}
              className="px-3 py-1 rounded-lg bg-[#1677F8] text-white font-semibold cursor-pointer"
            >
              Save as Copy
            </button>
          </div>
        </div>
      )}

      {/* Document Writing Canvas */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 custom-scrollbar bg-[#080C13]">
        <div className="max-w-4xl mx-auto rounded-2xl bg-[#0D1524] border border-[#1E2D42] px-5 sm:px-10 py-8 shadow-lg min-h-[540px]">
          <style>{`
            .notutorr-tiptap-editor h1 { font-size: 1.75rem; font-weight: 800; color: #F4F7FC; margin: 1.2rem 0 0.6rem; line-height: 1.3; }
            .notutorr-tiptap-editor h2 { font-size: 1.35rem; font-weight: 700; color: #F4F7FC; margin: 1rem 0 0.5rem; line-height: 1.35; }
            .notutorr-tiptap-editor h3 { font-size: 1.125rem; font-weight: 600; color: #93C5FD; margin: 0.9rem 0 0.4rem; }
            .notutorr-tiptap-editor p { margin: 0.55rem 0; color: #E2E8F0; }
            .notutorr-tiptap-editor ul { list-style-type: disc; padding-left: 1.5rem; margin: 0.6rem 0; }
            .notutorr-tiptap-editor ol { list-style-type: decimal; padding-left: 1.5rem; margin: 0.6rem 0; }
            .notutorr-tiptap-editor li { margin: 0.25rem 0; }
            .notutorr-tiptap-editor table { width: 100%; border-collapse: collapse; margin: 1rem 0; overflow: hidden; border-radius: 8px; }
            .notutorr-tiptap-editor th, .notutorr-tiptap-editor td { border: 1px solid #293A52; padding: 8px 12px; vertical-align: top; }
            .notutorr-tiptap-editor th { background: #141B26; font-weight: 600; color: #F4F7FC; text-align: left; }
            .notutorr-tiptap-editor blockquote { border-left: 3px solid #3294FF; padding-left: 1rem; margin: 0.8rem 0; color: #A6B1C2; }
          `}</style>
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* Templates Drawer / Modal */}
      {showTemplates && (
        <div className="fixed inset-0 z-[115] bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#111C2D] border border-[#293A52] rounded-2xl max-w-lg w-full p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#1E2D42] pb-2">
              <span className="text-sm font-bold text-[#F4F7FC]">Insert UPSC Study Template</span>
              <button type="button" onClick={() => setShowTemplates(false)} className="text-[#A6B1C2] hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="max-h-80 overflow-y-auto space-y-2 text-xs">
              {BUILTIN_UPSC_TEMPLATES.map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-[#141B26] border border-[#22324A] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-emerald-400">{t.category} · Built-in</div>
                    <div className="font-semibold text-[#F4F7FC] truncate">{t.title}</div>
                    <div className="text-[11px] text-[#778397] line-clamp-2 mt-0.5">{t.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      editor.chain().focus().insertContent(t.html).run();
                      setShowTemplates(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#1677F8] text-white font-semibold cursor-pointer shrink-0"
                  >
                    Insert
                  </button>
                </div>
              ))}
              {officialTemplates.map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-[#141B26] border border-[#22324A] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-[#3294FF]">{t.category}</div>
                    <div className="font-semibold text-[#F4F7FC] truncate">{t.title}</div>
                    <div className="text-[11px] text-[#778397] line-clamp-2 mt-0.5">{t.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const snippet = t.html_content || `<h2>${t.title}</h2><p>${String(t.description || '').replace(/\n/g, '</p><p>')}</p>`;
                      editor.chain().focus().insertContent(snippet).run();
                      setShowTemplates(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#1677F8] text-white font-semibold cursor-pointer shrink-0"
                  >
                    Insert
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Version History Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-[115] bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#111C2D] border border-[#293A52] rounded-2xl max-w-md w-full p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#1E2D42] pb-2">
              <div>
                <h4 className="text-sm font-bold text-[#F4F7FC]">Document Version History</h4>
                <p className="text-[11px] text-[#778397]">Current version: v{serverVersion}</p>
              </div>
              <button type="button" onClick={() => setShowHistory(false)} className="text-[#A6B1C2] hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-2 text-xs">
              {versions.length === 0 ? (
                <p className="text-[#A6B1C2] py-4 text-center">No snapshots yet. Click Save to capture a named checkpoint.</p>
              ) : (
                versions.map((v) => (
                  <div key={v.id} className="p-3 rounded-xl bg-[#141B26] border border-[#22324A] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-[#F4F7FC] truncate">v{v.version_number} · {v.title}</div>
                      <div className="text-[11px] text-[#778397]">
                        {new Date(v.created_at).toLocaleString()} {v.word_count ? `· ${v.word_count} words` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestoreVersion(v.id)}
                      className="px-3 py-1 rounded-lg bg-[#1677F8] hover:bg-[#3294FF] text-white font-semibold cursor-pointer shrink-0"
                    >
                      Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
