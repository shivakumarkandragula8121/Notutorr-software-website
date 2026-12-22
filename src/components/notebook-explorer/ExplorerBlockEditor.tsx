import React, { useState, useEffect, useRef } from 'react';
import {
  GripVertical,
  Plus,
  Trash2,
  ChevronRight,
  ChevronDown,
  Save,
  History,
  MessageSquare,
  StickyNote,
  Maximize2,
  Minimize2,
  X,
  FileText,
  ExternalLink,
  Image as ImageIcon,
  Paperclip,
} from 'lucide-react';
import { notebookSystemService } from '../../services/notebookSystemService';

export type BlockType =
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'bullet'
  | 'numbered'
  | 'todo'
  | 'toggle'
  | 'callout'
  | 'image'
  | 'file'
  | 'table'
  | 'quote'
  | 'divider'
  | 'bookmark'
  | 'embed'
  | 'code'
  | 'subpage';

export interface DocBlock {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
  isOpen?: boolean;
  innerContent?: string;
  url?: string;
  subpageId?: string;
  rows?: string[][];
}

const SLASH_OPTIONS: { type: BlockType; label: string; hint: string }[] = [
  { type: 'paragraph', label: 'Text', hint: 'Plain text paragraph' },
  { type: 'h1', label: 'Heading 1', hint: 'Large section heading' },
  { type: 'h2', label: 'Heading 2', hint: 'Medium heading' },
  { type: 'h3', label: 'Heading 3', hint: 'Sub-heading' },
  { type: 'bullet', label: 'Bullet List', hint: 'Bulleted list item' },
  { type: 'numbered', label: 'Numbered List', hint: 'Ordered list item' },
  { type: 'todo', label: 'Checklist', hint: 'Task checkbox' },
  { type: 'toggle', label: 'Toggle Block', hint: 'Collapsible notes section' },
  { type: 'callout', label: 'Callout Box', hint: 'Highlighted UPSC insight' },
  { type: 'quote', label: 'Quote', hint: 'Constitutional / thinker quote' },
  { type: 'table', label: 'Table', hint: 'Structured rows & columns' },
  { type: 'image', label: 'Image', hint: 'Image URL or diagram' },
  { type: 'file', label: 'File Attachment', hint: 'Upload or link file' },
  { type: 'bookmark', label: 'Bookmark', hint: 'Web reference card' },
  { type: 'embed', label: 'Embed (YouTube / PDF)', hint: 'Embedded media frame' },
  { type: 'code', label: 'Code / Formula', hint: 'Monospace block' },
  { type: 'divider', label: 'Divider', hint: 'Horizontal separator' },
  { type: 'subpage', label: 'Subpage', hint: 'Create nested page' },
];

const PAGE_ICONS = ['📘', '📄', '🏛️', '⚖️', '🌍', '📊', '⚡', '📝', '🎯', '🔖'];
const COVERS = [
  'none',
  'linear-gradient(135deg, #0B1728 0%, #1E40AF 100%)',
  'linear-gradient(135deg, #0F172A 0%, #0E7490 100%)',
  'linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)',
  'linear-gradient(135deg, #064E3B 0%, #059669 100%)',
];

interface ExplorerBlockEditorProps {
  doc: any;
  isFullWidth: boolean;
  onToggleFullWidth: () => void;
  onClose: () => void;
  onSaved: () => void;
  onCreateSubpage: (title: string, folderId: string | null) => Promise<any>;
  onOpenDocById: (docId: string) => void;
}

export const ExplorerBlockEditor: React.FC<ExplorerBlockEditorProps> = ({
  doc,
  isFullWidth,
  onToggleFullWidth,
  onClose,
  onSaved,
  onCreateSubpage,
  onOpenDocById,
}) => {
  const [title, setTitle] = useState(doc?.title || 'Untitled Page');
  const [pageIcon, setPageIcon] = useState(doc?.metadata?.icon || '📘');
  const [coverBg, setCoverBg] = useState(doc?.metadata?.cover || COVERS[1]);
  const [blocks, setBlocks] = useState<DocBlock[]>(() => {
    if (Array.isArray(doc?.content_json?.blocks) && doc.content_json.blocks.length > 0) {
      return doc.content_json.blocks;
    }
    return [
      {
        id: `blk-${Date.now()}`,
        type: 'paragraph',
        content: doc?.plain_text || '',
      },
    ];
  });
  const [comments, setComments] = useState<string[]>(doc?.metadata?.comments || []);
  const [stickyText, setStickyText] = useState<string>(doc?.metadata?.sticky || '');
  const [showComments, setShowComments] = useState(false);
  const [showSticky, setShowSticky] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [versions, setVersions] = useState<any[]>([]);
  const [slashBlockId, setSlashBlockId] = useState<string | null>(null);
  const [slashFilter, setSlashFilter] = useState('');
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [saveStatus, setSaveStatus] = useState('Saved');
  const fileUploadRef = useRef<HTMLInputElement>(null);
  const uploadTargetBlockRef = useRef<string | null>(null);

  useEffect(() => {
    setTitle(doc?.title || 'Untitled Page');
    setPageIcon(doc?.metadata?.icon || '📘');
    setCoverBg(doc?.metadata?.cover || COVERS[1]);
    setComments(doc?.metadata?.comments || []);
    setStickyText(doc?.metadata?.sticky || '');
    if (Array.isArray(doc?.content_json?.blocks) && doc.content_json.blocks.length > 0) {
      setBlocks(doc.content_json.blocks);
    } else {
      setBlocks([{ id: `blk-${Date.now()}`, type: 'paragraph', content: doc?.plain_text || '' }]);
    }
  }, [doc?.id]);

  const persist = async (nextBlocks = blocks, nextTitle = title, nextComments = comments, nextSticky = stickyText) => {
    if (!doc?.id) return;
    setSaveStatus('Saving...');
    const plain = nextBlocks.map((b) => `${b.content} ${b.innerContent || ''}`).join('\n');
    await notebookSystemService.saveDocument({
      id: doc.id,
      docType: doc.doc_type || 'note',
      folderId: doc.folder_id || null,
      title: nextTitle.trim() || 'Untitled Page',
      contentJson: { blocks: nextBlocks },
      plainText: plain,
      isStarred: Boolean(doc.is_starred),
      metadata: {
        ...(doc.metadata || {}),
        icon: pageIcon,
        cover: coverBg,
        comments: nextComments,
        sticky: nextSticky,
      },
    });
    setSaveStatus(`Saved · ${new Date().toLocaleTimeString()}`);
    onSaved();
  };

  const addBlockAfter = (idx: number, type: BlockType = 'paragraph') => {
    const nb: DocBlock = {
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type,
      content: '',
      ...(type === 'table'
        ? { rows: [['Topic', 'Details', 'UPSC Link'], ['', '', '']] }
        : {}),
      ...(type === 'toggle' ? { isOpen: true, innerContent: '' } : {}),
    };
    const next = [...blocks];
    next.splice(idx + 1, 0, nb);
    setBlocks(next);
  };

  const updateBlock = (id: string, patch: Partial<DocBlock>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const applySlashType = async (blockId: string, type: BlockType) => {
    setSlashBlockId(null);
    setSlashFilter('');

    if (type === 'subpage') {
      const subTitle = window.prompt('Subpage Title:', 'New Subpage');
      if (!subTitle) return;
      const created = await onCreateSubpage(subTitle, doc.folder_id || null);
      updateBlock(blockId, { type: 'subpage', content: subTitle, subpageId: created?.id });
      return;
    }

    if (type === 'table') {
      updateBlock(blockId, {
        type: 'table',
        content: 'Comparison Table',
        rows: [
          ['Dimension', 'Key Facts', 'Relevance'],
          ['', '', ''],
        ],
      });
      return;
    }

    if (type === 'file') {
      uploadTargetBlockRef.current = blockId;
      fileUploadRef.current?.click();
      return;
    }

    updateBlock(blockId, {
      type,
      content: blocks.find((b) => b.id === blockId)?.content.replace(/\/.*$/, '') || '',
      ...(type === 'toggle' ? { isOpen: true, innerContent: '' } : {}),
    });
  };

  const handleFileBlockUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = uploadTargetBlockRef.current;
    if (!file || !targetId) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const up = await notebookSystemService.uploadFile(file.name, String(reader.result || ''), file.type);
      updateBlock(targetId, { type: 'file', content: up.fileName, url: up.fileUrl });
    };
    reader.readAsDataURL(file);
  };

  const handleDropBlock = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const next = [...blocks];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(targetIdx, 0, moved);
    setDragIdx(null);
    setBlocks(next);
  };

  const toEmbedUrl = (raw?: string) => {
    if (!raw) return '';
    const yt = raw.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
    if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
    return raw;
  };

  return (
    <div className="flex flex-col h-full bg-[#0B1728] text-white border-l border-[#29425B]">
      <input ref={fileUploadRef} type="file" className="hidden" onChange={handleFileBlockUpload} />

      {/* Top Editor Controls */}
      <div className="px-4 py-2.5 bg-[#11253A] border-b border-[#29425B] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-[#AFC2D4] font-mono">{saveStatus}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={() => setShowComments((s) => !s)} className="px-2.5 py-1.5 rounded-lg bg-[#17314A] border border-[#29425B] text-[#AFC2D4] hover:text-white flex items-center gap-1 cursor-pointer">
            <MessageSquare className="w-3.5 h-3.5" /> Comments ({comments.length})
          </button>
          <button type="button" onClick={() => setShowSticky((s) => !s)} className="px-2.5 py-1.5 rounded-lg bg-[#17314A] border border-[#29425B] text-yellow-300 flex items-center gap-1 cursor-pointer">
            <StickyNote className="w-3.5 h-3.5" /> Sticky
          </button>
          <button
            type="button"
            onClick={async () => {
              const v = await notebookSystemService.getDocumentVersions(doc.id);
              setVersions(v);
              setShowHistory(true);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[#17314A] border border-[#29425B] text-[#AFC2D4] hover:text-white flex items-center gap-1 cursor-pointer"
          >
            <History className="w-3.5 h-3.5" /> History
          </button>
          <button type="button" onClick={() => persist()} className="px-3 py-1.5 rounded-lg bg-[#258FD0] hover:bg-[#55B9F0] hover:text-[#0B1728] text-white font-bold flex items-center gap-1 cursor-pointer">
            <Save className="w-3.5 h-3.5" /> Save
          </button>
          <button type="button" onClick={onToggleFullWidth} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] text-[#AFC2D4] hover:text-white cursor-pointer" title={isFullWidth ? 'Split View' : 'Full Width'}>
            {isFullWidth ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] text-[#AFC2D4] hover:text-white cursor-pointer" title="Close Document">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Document Scroll Area */}
      <div className="flex-1 overflow-y-auto">
        {/* Cover Image */}
        {coverBg !== 'none' && (
          <div className="h-24 w-full relative" style={{ background: coverBg }}>
            <div className="absolute bottom-2 right-3 flex gap-1">
              {COVERS.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCoverBg(c)}
                  className="w-5 h-5 rounded-full border border-white/50 cursor-pointer"
                  style={{ background: c === 'none' ? '#0B1728' : c }}
                  title="Change Cover"
                />
              ))}
            </div>
          </div>
        )}

        <div className="max-w-3xl mx-auto px-5 sm:px-10 py-6 space-y-5">
          {/* Page Icon + Editable Page Title */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-3xl">{pageIcon}</span>
              <div className="flex gap-1 bg-[#11253A] px-2 py-1 rounded-lg border border-[#29425B]">
                {PAGE_ICONS.map((ic) => (
                  <button key={ic} type="button" onClick={() => setPageIcon(ic)} className="hover:scale-125 transition-transform cursor-pointer text-sm">
                    {ic}
                  </button>
                ))}
              </div>
              {coverBg === 'none' && (
                <button type="button" onClick={() => setCoverBg(COVERS[1])} className="text-[11px] text-[#55B9F0] cursor-pointer">+ Add Cover</button>
              )}
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => persist()}
              className="w-full bg-transparent text-2xl sm:text-3xl font-black text-white outline-none border-b border-transparent focus:border-[#29425B] pb-1"
              placeholder="Untitled Page"
            />
          </div>

          {/* Sticky Note Drawer */}
          {showSticky && (
            <div className="p-3.5 rounded-xl bg-yellow-200 text-yellow-950 border border-yellow-400 space-y-1.5 text-xs">
              <div className="font-black uppercase text-[10px]">Page Sticky Note</div>
              <textarea
                rows={2}
                value={stickyText}
                onChange={(e) => setStickyText(e.target.value)}
                onBlur={() => persist()}
                placeholder="Write a quick reminder for this page..."
                className="w-full bg-transparent outline-none font-medium"
              />
            </div>
          )}

          {/* Comments Drawer */}
          {showComments && (
            <div className="p-3.5 rounded-xl bg-[#11253A] border border-[#29425B] space-y-2 text-xs">
              <div className="font-bold text-[#55B9F0]">Page Comments</div>
              {comments.map((c, i) => (
                <div key={i} className="p-2 rounded-lg bg-[#17314A] text-[#AFC2D4]">{c}</div>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const inp = e.currentTarget.elements.namedItem('cmt') as HTMLInputElement;
                  if (!inp.value.trim()) return;
                  const next = [...comments, inp.value.trim()];
                  setComments(next);
                  inp.value = '';
                  persist(blocks, title, next, stickyText);
                }}
                className="flex gap-2"
              >
                <input name="cmt" type="text" placeholder="Add a comment..." className="flex-1 px-3 py-1.5 rounded-lg bg-[#0B1728] border border-[#29425B] text-white" />
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#258FD0] font-bold cursor-pointer">Post</button>
              </form>
            </div>
          )}

          {/* Blocks List */}
          <div className="space-y-1.5">
            {blocks.map((blk, idx) => (
              <div
                key={blk.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropBlock(idx)}
                className="group relative flex items-start gap-1.5 rounded-xl px-1.5 py-1 hover:bg-[#11253A]/60 transition-colors"
              >
                {/* Drag Handle + Add Button */}
                <div className="flex items-center gap-0.5 pt-1.5 opacity-30 group-hover:opacity-100 shrink-0">
                  <button type="button" onClick={() => addBlockAfter(idx)} title="Add block below" className="p-0.5 text-[#AFC2D4] hover:text-white cursor-pointer">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <span className="cursor-grab text-[#AFC2D4]" title="Drag to reorder">
                    <GripVertical className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* Block Content */}
                <div className="flex-1 min-w-0">
                  {blk.type === 'divider' && <hr className="border-[#29425B] my-3" />}

                  {blk.type === 'h1' && (
                    <input
                      type="text"
                      value={blk.content}
                      onChange={(e) => updateBlock(blk.id, { content: e.target.value })}
                      placeholder="Heading 1"
                      className="w-full bg-transparent text-xl font-black text-white outline-none py-1"
                    />
                  )}

                  {blk.type === 'h2' && (
                    <input
                      type="text"
                      value={blk.content}
                      onChange={(e) => updateBlock(blk.id, { content: e.target.value })}
                      placeholder="Heading 2"
                      className="w-full bg-transparent text-lg font-bold text-[#55B9F0] outline-none py-1"
                    />
                  )}

                  {blk.type === 'h3' && (
                    <input
                      type="text"
                      value={blk.content}
                      onChange={(e) => updateBlock(blk.id, { content: e.target.value })}
                      placeholder="Heading 3"
                      className="w-full bg-transparent text-base font-bold text-white outline-none py-0.5"
                    />
                  )}

                  {blk.type === 'paragraph' && (
                    <textarea
                      rows={Math.max(1, Math.ceil((blk.content.length || 1) / 72))}
                      value={blk.content}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateBlock(blk.id, { content: val });
                        if (val.startsWith('/')) {
                          setSlashBlockId(blk.id);
                          setSlashFilter(val.slice(1).toLowerCase());
                        } else if (slashBlockId === blk.id) {
                          setSlashBlockId(null);
                        }
                      }}
                      placeholder="Type '/' for blocks (headings, checklists, tables, toggles, embeds)..."
                      className="w-full bg-transparent text-sm text-[#E2E8F0] outline-none resize-none leading-relaxed py-1"
                    />
                  )}

                  {blk.type === 'bullet' && (
                    <div className="flex items-start gap-2 py-0.5">
                      <span className="text-[#55B9F0] font-bold mt-0.5">•</span>
                      <input
                        type="text"
                        value={blk.content}
                        onChange={(e) => updateBlock(blk.id, { content: e.target.value })}
                        placeholder="List item..."
                        className="flex-1 bg-transparent text-sm text-[#E2E8F0] outline-none"
                      />
                    </div>
                  )}

                  {blk.type === 'numbered' && (
                    <div className="flex items-start gap-2 py-0.5">
                      <span className="text-[#55B9F0] font-mono text-xs font-bold mt-1">{idx + 1}.</span>
                      <input
                        type="text"
                        value={blk.content}
                        onChange={(e) => updateBlock(blk.id, { content: e.target.value })}
                        placeholder="Numbered item..."
                        className="flex-1 bg-transparent text-sm text-[#E2E8F0] outline-none"
                      />
                    </div>
                  )}

                  {blk.type === 'todo' && (
                    <div className="flex items-center gap-2 py-0.5">
                      <input
                        type="checkbox"
                        checked={Boolean(blk.checked)}
                        onChange={(e) => updateBlock(blk.id, { checked: e.target.checked })}
                      />
                      <input
                        type="text"
                        value={blk.content}
                        onChange={(e) => updateBlock(blk.id, { content: e.target.value })}
                        placeholder="To-do item..."
                        className={`flex-1 bg-transparent text-sm outline-none ${blk.checked ? 'line-through text-[#AFC2D4]/50' : 'text-[#E2E8F0]'}`}
                      />
                    </div>
                  )}

                  {blk.type === 'toggle' && (
                    <div className="rounded-xl bg-[#11253A] border border-[#29425B] p-2.5 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => updateBlock(blk.id, { isOpen: !blk.isOpen })} className="text-[#55B9F0] cursor-pointer">
                          {blk.isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </button>
                        <input
                          type="text"
                          value={blk.content}
                          onChange={(e) => updateBlock(blk.id, { content: e.target.value })}
                          placeholder="Toggle heading..."
                          className="flex-1 bg-transparent text-sm font-bold text-white outline-none"
                        />
                      </div>
                      {blk.isOpen && (
                        <textarea
                          rows={2}
                          value={blk.innerContent || ''}
                          onChange={(e) => updateBlock(blk.id, { innerContent: e.target.value })}
                          placeholder="Hidden toggle notes..."
                          className="w-full pl-5 bg-transparent text-xs text-[#AFC2D4] outline-none resize-none"
                        />
                      )}
                    </div>
                  )}

                  {blk.type === 'callout' && (
                    <div className="rounded-xl bg-[#17314A] border-l-4 border-[#55B9F0] p-3 flex items-start gap-2">
                      <span className="text-base">💡</span>
                      <textarea
                        rows={2}
                        value={blk.content}
                        onChange={(e) => updateBlock(blk.id, { content: e.target.value })}
                        placeholder="UPSC High-Yield Callout..."
                        className="flex-1 bg-transparent text-sm text-white outline-none resize-none"
                      />
                    </div>
                  )}

                  {blk.type === 'quote' && (
                    <blockquote className="border-l-4 border-amber-400 pl-3 py-1 italic">
                      <input
                        type="text"
                        value={blk.content}
                        onChange={(e) => updateBlock(blk.id, { content: e.target.value })}
                        placeholder="Quote or constitutional excerpt..."
                        className="w-full bg-transparent text-sm text-amber-100 outline-none"
                      />
                    </blockquote>
                  )}

                  {blk.type === 'code' && (
                    <textarea
                      rows={3}
                      value={blk.content}
                      onChange={(e) => updateBlock(blk.id, { content: e.target.value })}
                      placeholder="Formula / Code / Mnemonic..."
                      className="w-full rounded-xl bg-[#070F1B] border border-[#29425B] p-3 font-mono text-xs text-[#55B9F0] outline-none"
                    />
                  )}

                  {blk.type === 'table' && (
                    <div className="overflow-x-auto rounded-xl border border-[#29425B]">
                      <table className="w-full text-xs">
                        <tbody>
                          {(blk.rows || [['Col 1', 'Col 2']]).map((row, ri) => (
                            <tr key={ri} className={ri === 0 ? 'bg-[#17314A] font-bold' : 'bg-[#11253A]'}>
                              {row.map((cell, ci) => (
                                <td key={ci} className="border border-[#29425B] p-1.5">
                                  <input
                                    type="text"
                                    value={cell}
                                    onChange={(e) => {
                                      const nextRows = (blk.rows || []).map((r, rIdx) =>
                                        rIdx === ri ? r.map((c, cIdx) => (cIdx === ci ? e.target.value : c)) : r
                                      );
                                      updateBlock(blk.id, { rows: nextRows });
                                    }}
                                    className="w-full bg-transparent text-white outline-none"
                                  />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <button
                        type="button"
                        onClick={() => {
                          const cols = blk.rows?.[0]?.length || 3;
                          updateBlock(blk.id, { rows: [...(blk.rows || []), Array(cols).fill('')] });
                        }}
                        className="w-full py-1 text-[11px] text-[#55B9F0] bg-[#0B1728] hover:bg-[#17314A] cursor-pointer"
                      >
                        + Add Row
                      </button>
                    </div>
                  )}

                  {blk.type === 'image' && (
                    <div className="rounded-xl bg-[#11253A] border border-[#29425B] p-3 space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-[#55B9F0]" />
                        <input
                          type="text"
                          value={blk.url || ''}
                          onChange={(e) => updateBlock(blk.id, { url: e.target.value })}
                          placeholder="Paste Image URL..."
                          className="flex-1 bg-[#0B1728] px-2.5 py-1.5 rounded-lg border border-[#29425B] text-white"
                        />
                      </div>
                      {blk.url && <img src={blk.url} alt="Block" className="max-h-64 rounded-lg" />}
                    </div>
                  )}

                  {blk.type === 'file' && (
                    <div className="rounded-xl bg-[#17314A] border border-[#29425B] p-3 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-bold"><Paperclip className="w-4 h-4 text-[#55B9F0]" /> {blk.content || 'Attached File'}</span>
                      {blk.url && <a href={blk.url} download={blk.content} className="text-[#55B9F0] font-bold underline">Download</a>}
                    </div>
                  )}

                  {blk.type === 'bookmark' && (
                    <div className="rounded-xl bg-[#11253A] border border-[#29425B] p-3 flex items-center gap-2 text-xs">
                      <input
                        type="url"
                        value={blk.url || ''}
                        onChange={(e) => updateBlock(blk.id, { url: e.target.value })}
                        placeholder="https://..."
                        className="flex-1 bg-[#0B1728] px-2.5 py-1.5 rounded-lg border border-[#29425B] text-white"
                      />
                      {blk.url && (
                        <a href={blk.url} target="_blank" rel="noreferrer" className="px-2.5 py-1.5 rounded-lg bg-[#258FD0] text-white font-bold flex items-center gap-1">
                          <ExternalLink className="w-3 h-3" /> Open
                        </a>
                      )}
                    </div>
                  )}

                  {blk.type === 'embed' && (
                    <div className="rounded-xl bg-[#11253A] border border-[#29425B] p-3 space-y-2 text-xs">
                      <input
                        type="url"
                        value={blk.url || ''}
                        onChange={(e) => updateBlock(blk.id, { url: e.target.value })}
                        placeholder="YouTube or PDF Embed URL..."
                        className="w-full bg-[#0B1728] px-2.5 py-1.5 rounded-lg border border-[#29425B] text-white"
                      />
                      {blk.url && <iframe src={toEmbedUrl(blk.url)} className="w-full h-56 rounded-lg border-0 bg-black" allowFullScreen />}
                    </div>
                  )}

                  {blk.type === 'subpage' && (
                    <button
                      type="button"
                      onClick={() => blk.subpageId && onOpenDocById(blk.subpageId)}
                      className="w-full p-2.5 rounded-xl bg-[#17314A] hover:bg-[#1E3D5C] border border-[#29425B] flex items-center gap-2 text-xs font-bold text-[#55B9F0] cursor-pointer"
                    >
                      <FileText className="w-4 h-4" />
                      <span>{blk.content || 'Open Subpage'}</span>
                    </button>
                  )}

                  {/* Slash Command Floating Menu */}
                  {slashBlockId === blk.id && (
                    <div className="mt-1 bg-[#11253A] border border-[#55B9F0] rounded-xl shadow-2xl p-2 max-h-60 overflow-y-auto grid grid-cols-2 gap-1 z-30">
                      {SLASH_OPTIONS.filter((o) => o.label.toLowerCase().includes(slashFilter)).map((o) => (
                        <button
                          key={o.type}
                          type="button"
                          onClick={() => applySlashType(blk.id, o.type)}
                          className="text-left px-2.5 py-1.5 rounded-lg hover:bg-[#17314A] text-xs cursor-pointer"
                        >
                          <div className="font-bold text-white">{o.label}</div>
                          <div className="text-[10px] text-[#AFC2D4]">{o.hint}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Delete Block */}
                {blocks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setBlocks((prev) => prev.filter((b) => b.id !== blk.id))}
                    className="p-1 opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-200 cursor-pointer"
                    title="Delete block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => addBlockAfter(blocks.length - 1)}
            className="text-xs text-[#AFC2D4] hover:text-white flex items-center gap-1 pt-2 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Block (or type <code className="text-[#55B9F0]">/</code>)
          </button>
        </div>
      </div>

      {/* Page History Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#11253A] border border-[#29425B] rounded-2xl max-w-md w-full p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#29425B] pb-2">
              <h4 className="font-bold text-white text-sm">Page Version History</h4>
              <button type="button" onClick={() => setShowHistory(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {versions.length === 0 ? (
                <p className="text-[#AFC2D4]">No saved versions yet.</p>
              ) : (
                versions.map((v) => (
                  <div key={v.id} className="p-2.5 rounded-xl bg-[#17314A] border border-[#29425B] flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">v{v.version_number} · {v.title}</div>
                      <div className="text-[10px] text-[#AFC2D4]">{new Date(v.created_at).toLocaleString()}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (Array.isArray(v.content_json?.blocks)) setBlocks(v.content_json.blocks);
                        setShowHistory(false);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#258FD0] text-white font-bold cursor-pointer"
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
