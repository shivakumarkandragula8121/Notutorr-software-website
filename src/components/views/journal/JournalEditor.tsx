import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Link2,
  Image as ImageIcon,
  Paperclip,
  Star,
  Calendar,
  Folder,
  Tag,
  Check,
  CloudOff,
  Loader2,
  Eye,
  EyeOff,
  Trash2,
  Archive,
  Download,
} from 'lucide-react';
import type {
  DigitalJournal,
  DigitalJournalEntry,
  JournalAttachment,
  JournalFolder,
  ReflectionSectionsData,
} from '../../../types/journal';
import { JOURNAL_THEMES, MOOD_OPTIONS, journalService } from '../../../services/journalService';

interface JournalEditorProps {
  entry: DigitalJournalEntry;
  journals: DigitalJournal[];
  folders: JournalFolder[];
  onBack: () => void;
  onSaveEntry: (entry: DigitalJournalEntry) => Promise<{ synced: boolean }>;
  onArchiveEntry: (entryId: string) => void;
  onDeleteEntry: (entryId: string) => void;
}

export const JournalEditor: React.FC<JournalEditorProps> = ({
  entry,
  journals,
  folders,
  onBack,
  onSaveEntry,
  onArchiveEntry,
  onDeleteEntry,
}) => {
  const [title, setTitle] = useState(entry.title);
  const [entryDate, setEntryDate] = useState(entry.entryDate);
  const [journalId, setJournalId] = useState(entry.journalId);
  const [folderId, setFolderId] = useState<string | null>(entry.folderId);
  const [mood, setMood] = useState(entry.mood || '');
  const [tags, setTags] = useState<string[]>(entry.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [isFavourite, setIsFavourite] = useState(entry.isFavourite);
  const [attachments, setAttachments] = useState<JournalAttachment[]>(entry.attachments || []);
  const [reflections, setReflections] = useState<ReflectionSectionsData>(
    entry.reflectionSections || { showReflections: true }
  );
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'offline'>('saved');
  const [isDirty, setIsDirty] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentJournal = journals.find((j) => j.id === journalId) || journals[0];
  const paperTheme =
    JOURNAL_THEMES.find((t) => t.id === (currentJournal?.theme || 'warm-ivory')) ||
    JOURNAL_THEMES[0];

  const journalFolders = useMemo(
    () => folders.filter((f) => f.journalId === journalId),
    [folders, journalId]
  );

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({ openOnClick: true }),
      Image.configure({ inline: false }),
    ],
    content: entry.contentHtml || '<p></p>',
    onUpdate: () => {
      setIsDirty(true);
    },
  });

  // Unsaved-change browser warning
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  const buildUpdatedEntry = (): DigitalJournalEntry => {
    const html = editor?.getHTML() || entry.contentHtml || '';
    const text = editor?.getText() || entry.contentText || '';
    return {
      ...entry,
      journalId,
      folderId,
      title: title.trim() || 'Untitled Entry',
      entryDate,
      contentHtml: html,
      contentText: text.trim(),
      mood,
      reflectionSections: reflections,
      tags,
      attachments,
      isFavourite,
      updatedAt: new Date().toISOString(),
    };
  };

  // Automatic saving with debounce + network recovery
  useEffect(() => {
    if (!isDirty) return;
    setSaveState('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    saveTimerRef.current = setTimeout(async () => {
      const payload = buildUpdatedEntry();
      const res = await onSaveEntry(payload);
      setSaveState(res.synced ? 'saved' : 'offline');
      setIsDirty(false);
    }, 900);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [title, entryDate, journalId, folderId, mood, tags, isFavourite, attachments, reflections, isDirty]);

  // Retry offline saves when browser comes back online
  useEffect(() => {
    const onOnline = async () => {
      const syncedCount = await journalService.flushPendingSaves();
      if (syncedCount > 0) setSaveState('saved');
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, []);

  const markDirty = () => setIsDirty(true);

  const handleInsertLink = () => {
    if (!editor) return;
    const url = window.prompt('Enter URL (https://...):');
    if (!url) return;
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    markDirty();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;
    const uploaded = await journalService.uploadFile(file);
    editor.chain().focus().setImage({ src: uploaded.fileUrl, alt: uploaded.fileName }).run();
    setAttachments((prev) => [
      ...prev,
      {
        id: `ja-${Date.now()}`,
        entryId: entry.id,
        fileName: uploaded.fileName,
        fileUrl: uploaded.fileUrl,
        mimeType: uploaded.mimeType,
        fileSize: uploaded.fileSize,
        attachmentType: 'image',
        createdAt: new Date().toISOString(),
      },
    ]);
    markDirty();
    e.target.value = '';
  };

  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = await journalService.uploadFile(file);
    setAttachments((prev) => [
      ...prev,
      {
        id: `ja-${Date.now()}`,
        entryId: entry.id,
        fileName: uploaded.fileName,
        fileUrl: uploaded.fileUrl,
        mimeType: uploaded.mimeType,
        fileSize: uploaded.fileSize,
        attachmentType: 'file',
        createdAt: new Date().toISOString(),
      },
    ]);
    markDirty();
    e.target.value = '';
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      const clean = tagInput.trim().replace(/^#/, '');
      if (clean && !tags.includes(clean)) {
        setTags((prev) => [...prev, clean]);
        markDirty();
      }
      setTagInput('');
    }
  };

  const showReflections = reflections.showReflections !== false;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#080C13] overflow-hidden">
      {/* Top Distraction-Free Navigation & Status Bar */}
      <div className="px-4 sm:px-6 py-3 border-b border-[#293A52] bg-[#101319] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={async () => {
              if (isDirty) {
                await onSaveEntry(buildUpdatedEntry());
              }
              onBack();
            }}
            className="h-8 px-3 rounded-xl border border-[#293A52] bg-[#141B26] hover:bg-[#172235] text-xs font-semibold text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <select
            value={journalId}
            onChange={(e) => {
              setJournalId(e.target.value);
              setFolderId(null);
              markDirty();
            }}
            className="h-8 px-2.5 rounded-xl bg-[#141B26] border border-[#293A52] text-xs font-semibold text-[#F4F7FC] cursor-pointer"
          >
            {journals
              .filter((j) => !j.isDeleted)
              .map((j) => (
                <option key={j.id} value={j.id}>
                  {j.icon} {j.name}
                </option>
              ))}
          </select>

          <div className="hidden md:flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]">
            <Folder className="w-3.5 h-3.5 text-[#3294FF]" />
            <select
              value={folderId || ''}
              onChange={(e) => {
                setFolderId(e.target.value || null);
                markDirty();
              }}
              className="bg-transparent text-xs font-medium text-[#F4F7FC] focus:outline-hidden cursor-pointer"
            >
              <option value="" className="bg-[#141B26]">No Folder</option>
              {journalFolders.map((f) => (
                <option key={f.id} value={f.id} className="bg-[#141B26]">
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]">
            <Calendar className="w-3.5 h-3.5 text-[#3294FF]" />
            <input
              type="date"
              value={entryDate}
              onChange={(e) => {
                setEntryDate(e.target.value);
                markDirty();
              }}
              className="bg-transparent text-xs font-medium text-[#F4F7FC] focus:outline-hidden cursor-pointer"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Save status */}
          <span className="text-[11px] font-medium flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#141B26] border border-[#293A52]">
            {saveState === 'saving' && (
              <>
                <Loader2 className="w-3 h-3 animate-spin text-[#3294FF]" />
                <span className="text-[#A6B1C2]">Saving...</span>
              </>
            )}
            {saveState === 'saved' && (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-[#A6B1C2]">Saved</span>
              </>
            )}
            {saveState === 'offline' && (
              <>
                <CloudOff className="w-3 h-3 text-amber-400" />
                <span className="text-amber-300">Saved locally</span>
              </>
            )}
          </span>

          <button
            type="button"
            onClick={() => {
              setIsFavourite((v) => !v);
              markDirty();
            }}
            className="w-8 h-8 rounded-xl border border-[#293A52] bg-[#141B26] hover:bg-[#172235] flex items-center justify-center cursor-pointer"
            title="Favourite"
          >
            <Star
              className={`w-4 h-4 ${
                isFavourite ? 'text-amber-400 fill-amber-400' : 'text-[#A6B1C2]'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => onArchiveEntry(entry.id)}
            className="w-8 h-8 rounded-xl border border-[#293A52] bg-[#141B26] hover:bg-[#172235] text-[#A6B1C2] hover:text-[#F4F7FC] flex items-center justify-center cursor-pointer"
            title="Archive Entry"
          >
            <Archive className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDeleteEntry(entry.id)}
            className="w-8 h-8 rounded-xl border border-[#293A52] bg-[#141B26] hover:bg-rose-500/15 text-[#A6B1C2] hover:text-rose-400 flex items-center justify-center cursor-pointer"
            title="Delete Entry"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Rich-Text Formatting Toolbar */}
      {editor && (
        <div className="px-4 sm:px-6 py-2 border-b border-[#293A52] bg-[#141B26] flex items-center gap-1 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={`p-1.5 rounded-lg text-xs cursor-pointer ${
              editor.isActive('heading', { level: 1 })
                ? 'bg-[#1677F8] text-white'
                : 'text-[#A6B1C2] hover:bg-[#172235]'
            }`}
            title="Heading 1"
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`p-1.5 rounded-lg text-xs cursor-pointer ${
              editor.isActive('heading', { level: 2 })
                ? 'bg-[#1677F8] text-white'
                : 'text-[#A6B1C2] hover:bg-[#172235]'
            }`}
            title="Heading 2"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-[#293A52] mx-1" />
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`p-1.5 rounded-lg cursor-pointer ${
              editor.isActive('bold')
                ? 'bg-[#1677F8] text-white'
                : 'text-[#A6B1C2] hover:bg-[#172235]'
            }`}
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`p-1.5 rounded-lg cursor-pointer ${
              editor.isActive('italic')
                ? 'bg-[#1677F8] text-white'
                : 'text-[#A6B1C2] hover:bg-[#172235]'
            }`}
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            className={`p-1.5 rounded-lg cursor-pointer ${
              editor.isActive('underline')
                ? 'bg-[#1677F8] text-white'
                : 'text-[#A6B1C2] hover:bg-[#172235]'
            }`}
            title="Underline"
          >
            <UnderlineIcon className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-[#293A52] mx-1" />
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`p-1.5 rounded-lg cursor-pointer ${
              editor.isActive('bulletList')
                ? 'bg-[#1677F8] text-white'
                : 'text-[#A6B1C2] hover:bg-[#172235]'
            }`}
            title="Bullet List"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={`p-1.5 rounded-lg cursor-pointer ${
              editor.isActive('orderedList')
                ? 'bg-[#1677F8] text-white'
                : 'text-[#A6B1C2] hover:bg-[#172235]'
            }`}
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleTaskList().run()}
            className={`p-1.5 rounded-lg cursor-pointer ${
              editor.isActive('taskList')
                ? 'bg-[#1677F8] text-white'
                : 'text-[#A6B1C2] hover:bg-[#172235]'
            }`}
            title="Checklist"
          >
            <CheckSquare className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`p-1.5 rounded-lg cursor-pointer ${
              editor.isActive('blockquote')
                ? 'bg-[#1677F8] text-white'
                : 'text-[#A6B1C2] hover:bg-[#172235]'
            }`}
            title="Quote"
          >
            <Quote className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-[#293A52] mx-1" />
          <button
            type="button"
            onClick={handleInsertLink}
            className="p-1.5 rounded-lg text-[#A6B1C2] hover:bg-[#172235] cursor-pointer"
            title="Insert Hyperlink"
          >
            <Link2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="p-1.5 rounded-lg text-[#A6B1C2] hover:bg-[#172235] cursor-pointer"
            title="Insert Image"
          >
            <ImageIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 rounded-lg text-[#A6B1C2] hover:bg-[#172235] cursor-pointer"
            title="Attach File"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileAttach}
            className="hidden"
          />

          <div className="ml-auto">
            <button
              type="button"
              onClick={() => {
                setReflections((prev) => ({
                  ...prev,
                  showReflections: !showReflections,
                }));
                markDirty();
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#A6B1C2] hover:bg-[#172235] flex items-center gap-1.5 cursor-pointer"
            >
              {showReflections ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showReflections ? 'Hide Reflections' : 'Show Reflections'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Paper Writing Surface */}
      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8 lg:px-16">
        <div
          className={`max-w-3xl mx-auto rounded-3xl border shadow-sm p-6 sm:p-12 space-y-6 ${paperTheme.paperClass} ${paperTheme.borderClass} ${paperTheme.textClass}`}
        >
          {/* Title & Tags */}
          <div className={`space-y-3 border-b pb-5 ${paperTheme.borderClass}`}>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                markDirty();
              }}
              placeholder="Entry title..."
              className={`w-full font-serif text-2xl sm:text-3xl font-bold bg-transparent border-0 focus:outline-hidden ${paperTheme.textClass}`}
            />

            <div className="flex items-center gap-1.5 flex-wrap">
              <Tag className={`w-3.5 h-3.5 ${paperTheme.accentClass}`} />
              {tags.map((t) => (
                <span
                  key={t}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border flex items-center gap-1 ${paperTheme.borderClass}`}
                >
                  <span>#{t}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setTags((prev) => prev.filter((x) => x !== t));
                      markDirty();
                    }}
                    className="hover:text-rose-500 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="+ Add tag (Enter)"
                className={`text-xs bg-transparent border-0 focus:outline-hidden ${paperTheme.mutedClass}`}
              />
            </div>
          </div>

          {/* Optional Reflection Sections (Toggleable) */}
          {showReflections && (
            <div className={`rounded-2xl border p-4 space-y-3 ${paperTheme.borderClass}`}>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${paperTheme.accentClass}`}>
                  My Mood
                </span>
                <div className="flex items-center gap-1 flex-wrap">
                  {MOOD_OPTIONS.map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => {
                        setMood(mood === m.id ? '' : m.id);
                        markDirty();
                      }}
                      className={`px-2 py-1 rounded-lg text-xs border transition-all cursor-pointer ${
                        mood === m.id
                          ? 'border-[#1677F8] bg-[#1677F8]/15 font-bold'
                          : `${paperTheme.borderClass} opacity-75 hover:opacity-100`
                      }`}
                    >
                      {m.emoji} {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className={`block text-[11px] font-bold mb-1 ${paperTheme.mutedClass}`}>
                    Daily Gratitude
                  </label>
                  <input
                    type="text"
                    value={reflections.gratitude || ''}
                    onChange={(e) => {
                      setReflections((p) => ({ ...p, gratitude: e.target.value }));
                      markDirty();
                    }}
                    placeholder="Something you are grateful for..."
                    className={`w-full px-3 py-1.5 rounded-xl border bg-transparent text-xs focus:outline-hidden ${paperTheme.borderClass}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] font-bold mb-1 ${paperTheme.mutedClass}`}>
                    What I Learned
                  </label>
                  <input
                    type="text"
                    value={reflections.learned || ''}
                    onChange={(e) => {
                      setReflections((p) => ({ ...p, learned: e.target.value }));
                      markDirty();
                    }}
                    placeholder="An insight or lesson from today..."
                    className={`w-full px-3 py-1.5 rounded-xl border bg-transparent text-xs focus:outline-hidden ${paperTheme.borderClass}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] font-bold mb-1 ${paperTheme.mutedClass}`}>
                    Today&apos;s Reflection
                  </label>
                  <input
                    type="text"
                    value={reflections.reflection || ''}
                    onChange={(e) => {
                      setReflections((p) => ({ ...p, reflection: e.target.value }));
                      markDirty();
                    }}
                    placeholder="How did today feel overall?"
                    className={`w-full px-3 py-1.5 rounded-xl border bg-transparent text-xs focus:outline-hidden ${paperTheme.borderClass}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] font-bold mb-1 ${paperTheme.mutedClass}`}>
                    Important Memories
                  </label>
                  <input
                    type="text"
                    value={reflections.memories || ''}
                    onChange={(e) => {
                      setReflections((p) => ({ ...p, memories: e.target.value }));
                      markDirty();
                    }}
                    placeholder="A moment worth remembering..."
                    className={`w-full px-3 py-1.5 rounded-xl border bg-transparent text-xs focus:outline-hidden ${paperTheme.borderClass}`}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TipTap Rich-Text Writing Area */}
          <div className="min-h-[320px] prose prose-sm max-w-none focus:outline-hidden [&_.ProseMirror]:outline-hidden [&_.ProseMirror]:min-h-[300px] [&_.ProseMirror_blockquote]:border-l-4 [&_.ProseMirror_blockquote]:border-[#1677F8] [&_.ProseMirror_blockquote]:pl-4 [&_.ProseMirror_blockquote]:italic [&_.ProseMirror_ul[data-type='taskList']]:list-none [&_.ProseMirror_ul[data-type='taskList']]:pl-0 [&_.ProseMirror_li[data-type='taskItem']]:flex [&_.ProseMirror_li[data-type='taskItem']]:items-start [&_.ProseMirror_li[data-type='taskItem']]:gap-2">
            <EditorContent editor={editor} />
          </div>

          {/* File Attachments */}
          {attachments.length > 0 && (
            <div className={`pt-4 border-t space-y-2 ${paperTheme.borderClass}`}>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${paperTheme.mutedClass}`}>
                Attachments ({attachments.length})
              </span>
              <div className="flex flex-wrap gap-2">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-2 ${paperTheme.borderClass}`}
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <a
                      href={att.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium hover:underline max-w-[180px] truncate"
                    >
                      {att.fileName}
                    </a>
                    <a
                      href={att.fileUrl}
                      download={att.fileName}
                      className="opacity-70 hover:opacity-100"
                      title="Download"
                    >
                      <Download className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachments((prev) => prev.filter((a) => a.id !== att.id));
                        markDirty();
                      }}
                      className="text-rose-500 hover:text-rose-600 cursor-pointer"
                      title="Remove"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
