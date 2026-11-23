import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Save,
  Check,
  Calendar,
  Smile,
  Folder,
  Tag,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
  Video,
  Link2,
  Sparkles,
  Paperclip,
  Quote,
  List,
  ListOrdered,
  CheckSquare,
  Heading1,
  Heading2,
  Minus,
  ExternalLink,
  MoreVertical,
  X,
  Camera,
} from 'lucide-react';
import {
  JournalEntryFull,
  ContentBlock,
  ContentBlockType,
  JournalMood,
  JournalCollection,
  StickerItem,
} from '../../../types/journal';
import { MOOD_META } from '../../../utils/journalUtils';
import { StickerPickerModal } from './StickerPickerModal';

interface JournalEditorProps {
  entry?: JournalEntryFull | null;
  targetDate?: string;
  initialDraft?: string;
  collections: JournalCollection[];
  onBack: () => void;
  onSaveEntry: (entry: JournalEntryFull) => void;
  onDeleteEntry?: (entryId: string) => void;
}

const PRESET_COVERS = [
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1200&auto=format&fit=crop',
];

export const JournalEditor: React.FC<JournalEditorProps> = ({
  entry,
  targetDate,
  initialDraft,
  collections,
  onBack,
  onSaveEntry,
  onDeleteEntry,
}) => {
  const [id] = useState(() => entry?.id || `entry-${Date.now()}`);
  const [date, setDate] = useState(() => entry?.date || targetDate || new Date().toISOString().split('T')[0]);
  const [title, setTitle] = useState(() => entry?.title || '');
  const [subtitle, setSubtitle] = useState(() => entry?.subtitle || '');
  const [coverImage, setCoverImage] = useState(() => entry?.coverImage || '');
  const [mood, setMood] = useState<JournalMood>(() => entry?.mood || 'peaceful');
  const [collectionId, setCollectionId] = useState(() => entry?.collectionId || collections[0]?.id || '');
  const [tags, setTags] = useState<string[]>(() => entry?.tags || ['Reflection']);
  const [newTagInput, setNewTagInput] = useState('');
  const [blocks, setBlocks] = useState<ContentBlock[]>(() => {
    if (entry?.blocks && entry.blocks.length > 0) {
      return entry.blocks;
    }
    if (initialDraft && initialDraft.trim().length > 0) {
      return [
        {
          id: `b-${Date.now()}`,
          type: 'paragraph',
          content: initialDraft.trim(),
        },
      ];
    }
    return [
      {
        id: `b-${Date.now()}`,
        type: 'paragraph',
        content: '',
      },
    ];
  });

  const [saveStatus, setSaveStatus] = useState<'Saved' | 'Autosaved' | 'Saving...'>('Saved');
  const [isStickerPickerOpen, setIsStickerPickerOpen] = useState(false);
  const [isCoverPickerOpen, setIsCoverPickerOpen] = useState(false);

  // Autosave timer
  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    setSaveStatus('Saving...');
    const timer = setTimeout(() => {
      handleAutoSave();
    }, 1200);

    return () => clearTimeout(timer);
  }, [title, subtitle, coverImage, mood, collectionId, tags, blocks, date]);

  const handleAutoSave = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const snippet = blocks.find((b) => b.type === 'paragraph')?.content?.slice(0, 150) || '';

    const updatedEntry: JournalEntryFull = {
      id,
      date,
      title: title.trim() || 'Untitled Reflection',
      subtitle: subtitle.trim() || undefined,
      snippet,
      coverImage: coverImage.trim() || undefined,
      mood,
      moodEmoji: MOOD_META[mood].emoji,
      collectionId,
      tags,
      blocks,
      isFavorite: entry?.isFavorite || false,
      isImportant: entry?.isImportant || false,
      createdAt: entry?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastSavedAt: timeStr,
    };

    onSaveEntry(updatedEntry);
    setSaveStatus('Autosaved');
  };

  // Block handlers
  const handleAddBlock = (type: ContentBlockType, defaultContent = '') => {
    const newBlock: ContentBlock = {
      id: `b-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      type,
      content: defaultContent,
      checklistItems:
        type === 'checklist'
          ? [
              { id: 'c-1', text: 'Important intention', checked: false },
              { id: 'c-2', text: 'Second focus point', checked: false },
            ]
          : undefined,
    };
    setBlocks((prev) => [...prev, newBlock]);
  };

  const handleUpdateBlockContent = (blockId: string, content: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, content } : b))
    );
  };

  const handleUpdateBlockCaption = (blockId: string, caption: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, caption } : b))
    );
  };

  const handleToggleChecklistItem = (blockId: string, itemId: string) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id === blockId && b.checklistItems) {
          return {
            ...b,
            checklistItems: b.checklistItems.map((ci) =>
              ci.id === itemId ? { ...ci, checked: !ci.checked } : ci
            ),
          };
        }
        return b;
      })
    );
  };

  const handleAddChecklistItem = (blockId: string) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id === blockId && b.checklistItems) {
          return {
            ...b,
            checklistItems: [
              ...b.checklistItems,
              { id: `c-${Date.now()}`, text: '', checked: false },
            ],
          };
        }
        return b;
      })
    );
  };

  const handleUpdateChecklistText = (blockId: string, itemId: string, text: string) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id === blockId && b.checklistItems) {
          return {
            ...b,
            checklistItems: b.checklistItems.map((ci) =>
              ci.id === itemId ? { ...ci, text } : ci
            ),
          };
        }
        return b;
      })
    );
  };

  const handleDeleteBlock = (blockId: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== blockId));
  };

  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= blocks.length) return;

    setBlocks((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  // Sticker inserter
  const handleSelectSticker = (sticker: StickerItem) => {
    handleAddBlock('sticker', sticker.emoji);
  };

  // Tag Handlers
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTagInput.trim()) {
      e.preventDefault();
      const clean = newTagInput.trim();
      if (!tags.includes(clean)) {
        setTags([...tags, clean]);
      }
      setNewTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#FAF8F5] overflow-hidden select-text animate-in fade-in duration-150">
      {/* 1. TOP EDITOR HEADER */}
      <div className="px-6 py-3 border-b border-[#EAE5E0] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 rounded-xl border border-[#EAE5E0] hover:bg-[#FAF8F5] flex items-center justify-center text-[#89837D] hover:text-[#262321] transition-colors cursor-pointer"
            title="Back to Journal"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          {/* Date Picker */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FAF8F5] border border-[#EAE5E0] text-xs font-semibold text-[#262321]">
            <Calendar className="w-3.5 h-3.5 text-[#80563E]" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent border-0 focus:outline-hidden cursor-pointer"
            />
          </div>

          {/* Mood Selector */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FAF8F5] border border-[#EAE5E0] text-xs font-semibold text-[#262321]">
            <span className="text-sm">{MOOD_META[mood].emoji}</span>
            <select
              value={mood}
              onChange={(e) => setMood(e.target.value as JournalMood)}
              className="bg-transparent border-0 focus:outline-hidden cursor-pointer text-xs font-medium"
            >
              {(Object.keys(MOOD_META) as JournalMood[]).map((m) => (
                <option key={m} value={m}>
                  {MOOD_META[m].emoji} {MOOD_META[m].label}
                </option>
              ))}
            </select>
          </div>

          {/* Collection Selector */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FAF8F5] border border-[#EAE5E0] text-xs font-semibold text-[#262321] hidden md:flex">
            <Folder className="w-3.5 h-3.5 text-[#80563E]" />
            <select
              value={collectionId}
              onChange={(e) => setCollectionId(e.target.value)}
              className="bg-transparent border-0 focus:outline-hidden cursor-pointer text-xs font-medium"
            >
              {collections.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.icon} {col.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <span className="text-[11px] text-[#89837D] font-medium flex items-center gap-1">
            <Check className="w-3.5 h-3.5 text-[#5B8266]" />
            <span>{saveStatus}</span>
          </span>

          <button
            type="button"
            onClick={() => setIsCoverPickerOpen(!isCoverPickerOpen)}
            className="px-3 py-1.5 text-xs font-semibold text-[#80563E] bg-[#EDE0D4]/70 hover:bg-[#EDE0D4] rounded-xl transition-colors cursor-pointer flex items-center gap-1"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{coverImage ? 'Change Cover' : 'Add Cover'}</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="px-4 py-1.5 text-xs font-bold text-white bg-[#80563E] hover:bg-[#6e4833] rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Done</span>
          </button>
        </div>
      </div>

      {/* Cover Image Picker Flyout */}
      {isCoverPickerOpen && (
        <div className="px-6 py-3 bg-[#FAF8F5] border-b border-[#EAE5E0] flex items-center gap-3 overflow-x-auto select-none">
          <span className="text-xs font-bold text-[#80563E] shrink-0">Choose Cover:</span>
          {PRESET_COVERS.map((url, i) => (
            <button
              type="button"
              key={i}
              onClick={() => {
                setCoverImage(url);
                setIsCoverPickerOpen(false);
              }}
              className="w-16 h-10 rounded-lg overflow-hidden border border-[#EAE5E0] shrink-0 hover:scale-105 transition-transform"
            >
              <img src={url} alt="Cover option" className="w-full h-full object-cover" />
            </button>
          ))}
          {coverImage && (
            <button
              type="button"
              onClick={() => {
                setCoverImage('');
                setIsCoverPickerOpen(false);
              }}
              className="text-xs font-bold text-rose-600 hover:underline shrink-0"
            >
              Remove Cover
            </button>
          )}
        </div>
      )}

      {/* 2. EDITOR CANVAS (PAPER-LIKE) */}
      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8 lg:px-20">
        <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#EAE5E0] shadow-sm overflow-hidden p-6 sm:p-12 space-y-6">
          {/* Cover image banner */}
          {coverImage && (
            <div className="w-full h-48 sm:h-64 rounded-2xl overflow-hidden relative group -mt-2 mb-6">
              <img src={coverImage} alt="Entry Cover" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setCoverImage('')}
                className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/50 text-white text-xs font-semibold hover:bg-black/80 transition-colors"
              >
                Remove
              </button>
            </div>
          )}

          {/* Title and Subtitle */}
          <div className="space-y-2 border-b border-[#EAE5E0] pb-4">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title of your reflection..."
              className="w-full font-serif text-2xl sm:text-3xl font-bold text-[#262321] placeholder-[#89837D]/60 border-0 focus:outline-hidden leading-tight"
            />
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Optional subtitle or theme..."
              className="w-full text-sm font-medium text-[#89837D] placeholder-[#89837D]/50 border-0 focus:outline-hidden"
            />

            {/* Tags Strip */}
            <div className="flex items-center gap-1.5 flex-wrap pt-2">
              <Tag className="w-3 h-3 text-[#80563E]" />
              {tags.map((t) => (
                <span
                  key={t}
                  className="px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#EAE5E0] text-[10px] font-semibold text-[#80563E] flex items-center gap-1"
                >
                  <span>#{t}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(t)}
                    className="hover:text-rose-600"
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="+ Add tag (Press Enter)"
                className="text-[10px] text-[#262321] bg-transparent border-0 focus:outline-hidden placeholder-[#89837D]/60"
              />
            </div>
          </div>

          {/* Content Blocks Canvas */}
          <div className="space-y-4 min-h-[300px]">
            {blocks.map((block, index) => (
              <div key={block.id} className="group relative rounded-xl hover:bg-[#FAF8F5]/50 transition-colors p-2">
                {/* Block Controls (Move up/down, delete) */}
                <div className="absolute -left-7 top-2 opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleMoveBlock(index, 'up')}
                    disabled={index === 0}
                    className="p-1 rounded text-slate-400 hover:text-slate-800 disabled:opacity-20 cursor-pointer"
                    title="Move up"
                  >
                    <ChevronUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveBlock(index, 'down')}
                    disabled={index === blocks.length - 1}
                    className="p-1 rounded text-slate-400 hover:text-slate-800 disabled:opacity-20 cursor-pointer"
                    title="Move down"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBlock(block.id)}
                    className="p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                    title="Delete block"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>

                {/* Render Block by Type */}
                {block.type === 'paragraph' && (
                  <textarea
                    rows={Math.max(2, Math.ceil(block.content.length / 80))}
                    value={block.content}
                    onChange={(e) => handleUpdateBlockContent(block.id, e.target.value)}
                    placeholder="Write your thoughts..."
                    className="w-full text-sm leading-relaxed text-[#262321] placeholder-[#89837D]/60 border-0 focus:outline-hidden resize-none bg-transparent"
                  />
                )}

                {block.type === 'heading' && (
                  <input
                    type="text"
                    value={block.content}
                    onChange={(e) => handleUpdateBlockContent(block.id, e.target.value)}
                    placeholder="Heading..."
                    className="w-full font-serif text-xl font-bold text-[#262321] placeholder-[#89837D]/60 border-0 focus:outline-hidden bg-transparent"
                  />
                )}

                {block.type === 'subheading' && (
                  <input
                    type="text"
                    value={block.content}
                    onChange={(e) => handleUpdateBlockContent(block.id, e.target.value)}
                    placeholder="Subheading..."
                    className="w-full font-serif text-base font-semibold text-[#80563E] placeholder-[#89837D]/60 border-0 focus:outline-hidden bg-transparent"
                  />
                )}

                {block.type === 'quote' && (
                  <div className="border-l-4 border-[#80563E] pl-4 py-1 italic font-serif text-sm text-[#262321] bg-[#FAF8F5]/80 rounded-r-xl">
                    <textarea
                      rows={2}
                      value={block.content}
                      onChange={(e) => handleUpdateBlockContent(block.id, e.target.value)}
                      placeholder="Insert quote or memorable saying..."
                      className="w-full bg-transparent border-0 focus:outline-hidden resize-none italic font-serif text-sm"
                    />
                  </div>
                )}

                {block.type === 'checklist' && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#80563E] block">{block.content || 'Checklist'}</span>
                    <div className="space-y-1.5 pl-1">
                      {block.checklistItems?.map((ci) => (
                        <div key={ci.id} className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={ci.checked}
                            onChange={() => handleToggleChecklistItem(block.id, ci.id)}
                            className="w-4 h-4 text-[#80563E] rounded border-slate-300 focus:ring-[#80563E] cursor-pointer"
                          />
                          <input
                            type="text"
                            value={ci.text}
                            onChange={(e) =>
                              handleUpdateChecklistText(block.id, ci.id, e.target.value)
                            }
                            placeholder="Checklist item..."
                            className={`flex-1 bg-transparent border-0 focus:outline-hidden text-xs ${
                              ci.checked ? 'line-through text-slate-400' : 'text-[#262321]'
                            }`}
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleAddChecklistItem(block.id)}
                        className="text-[11px] font-semibold text-[#80563E] hover:underline cursor-pointer pl-6"
                      >
                        + Add item
                      </button>
                    </div>
                  </div>
                )}

                {block.type === 'image' && (
                  <div className="space-y-2">
                    <div className="w-full h-64 rounded-2xl overflow-hidden border border-[#EAE5E0] bg-slate-50 relative">
                      <img
                        src={block.content || PRESET_COVERS[0]}
                        alt="Journal Block"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <input
                      type="text"
                      value={block.caption || ''}
                      onChange={(e) => handleUpdateBlockCaption(block.id, e.target.value)}
                      placeholder="Add photo caption..."
                      className="w-full text-xs text-center text-[#89837D] italic border-0 focus:outline-hidden bg-transparent"
                    />
                  </div>
                )}

                {block.type === 'video' && (
                  <div className="p-4 rounded-2xl border border-[#EAE5E0] bg-[#FAF8F5] space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#80563E]">
                      <Video className="w-4 h-4" />
                      <span>Video Link</span>
                    </div>
                    <input
                      type="url"
                      value={block.content}
                      onChange={(e) => handleUpdateBlockContent(block.id, e.target.value)}
                      placeholder="Paste YouTube or video link (https://...)"
                      className="w-full h-8 px-3 text-xs rounded-xl border border-[#EAE5E0] bg-white text-[#262321]"
                    />
                    {block.content && (
                      <a
                        href={block.content}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-[#80563E] hover:underline inline-flex items-center gap-1 mt-1"
                      >
                        <span>Open Video &rarr;</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}

                {block.type === 'url' && (
                  <div className="p-3.5 rounded-2xl border border-[#EAE5E0] bg-[#FAF8F5] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <Link2 className="w-4 h-4 text-[#80563E] shrink-0" />
                      <input
                        type="url"
                        value={block.content}
                        onChange={(e) => handleUpdateBlockContent(block.id, e.target.value)}
                        placeholder="https://..."
                        className="flex-1 bg-transparent border-0 focus:outline-hidden text-xs text-[#262321]"
                      />
                    </div>
                    {block.content && (
                      <a
                        href={block.content}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-[#80563E] hover:underline shrink-0"
                      >
                        Visit Link
                      </a>
                    )}
                  </div>
                )}

                {block.type === 'sticker' && (
                  <div className="inline-block p-3 rounded-2xl bg-[#EDE0D4]/40 border border-[#EDE0D4] select-none text-center">
                    <span className="text-3xl block">{block.content}</span>
                  </div>
                )}

                {block.type === 'divider' && (
                  <div className="py-2 flex items-center justify-center">
                    <div className="w-24 h-px bg-[#EAE5E0]" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Floating / Inline Block Inserter Bar */}
          <div className="pt-6 border-t border-[#EAE5E0]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#89837D] block mb-2">
              Add Content Block
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleAddBlock('paragraph')}
                className="px-3 py-1.5 rounded-xl border border-[#EAE5E0] bg-[#FAF8F5] hover:bg-white text-xs font-semibold text-[#262321] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span>Paragraph</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddBlock('heading')}
                className="px-3 py-1.5 rounded-xl border border-[#EAE5E0] bg-[#FAF8F5] hover:bg-white text-xs font-semibold text-[#262321] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Heading1 className="w-3.5 h-3.5" />
                <span>Heading</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddBlock('quote')}
                className="px-3 py-1.5 rounded-xl border border-[#EAE5E0] bg-[#FAF8F5] hover:bg-white text-xs font-semibold text-[#262321] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Quote className="w-3.5 h-3.5" />
                <span>Quote</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddBlock('checklist')}
                className="px-3 py-1.5 rounded-xl border border-[#EAE5E0] bg-[#FAF8F5] hover:bg-white text-xs font-semibold text-[#262321] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Checklist</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddBlock('image', PRESET_COVERS[1])}
                className="px-3 py-1.5 rounded-xl border border-[#EAE5E0] bg-[#FAF8F5] hover:bg-white text-xs font-semibold text-[#262321] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Image</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddBlock('video')}
                className="px-3 py-1.5 rounded-xl border border-[#EAE5E0] bg-[#FAF8F5] hover:bg-white text-xs font-semibold text-[#262321] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Video Link</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddBlock('url')}
                className="px-3 py-1.5 rounded-xl border border-[#EAE5E0] bg-[#FAF8F5] hover:bg-white text-xs font-semibold text-[#262321] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>URL</span>
              </button>
              <button
                type="button"
                onClick={() => setIsStickerPickerOpen(true)}
                className="px-3 py-1.5 rounded-xl border border-[#EAE5E0] bg-[#FAF8F5] hover:bg-white text-xs font-semibold text-[#80563E] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Stickers</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddBlock('divider')}
                className="px-3 py-1.5 rounded-xl border border-[#EAE5E0] bg-[#FAF8F5] hover:bg-white text-xs font-semibold text-[#262321] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Minus className="w-3.5 h-3.5" />
                <span>Divider</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticker Library Modal */}
      <StickerPickerModal
        isOpen={isStickerPickerOpen}
        onClose={() => setIsStickerPickerOpen(false)}
        onSelectSticker={handleSelectSticker}
      />
    </div>
  );
};
