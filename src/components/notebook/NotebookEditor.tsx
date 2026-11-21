import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  NotebookPage,
  NotebookBlock,
  BlockType,
  BlockProperties,
  UPSCPaper,
  RevisionStatus,
} from '../../types/notebook';
import { BlockRenderer } from './BlockRenderer';
import { SlashCommandMenu, CommandItem } from './SlashCommandMenu';
import { PdfViewerModal } from './PdfViewerModal';
import { notebookStorage } from '../../services/notebookStorage';
import {
  Heading1,
  Heading2,
  Heading3,
  Type,
  Bold,
  Underline,
  Highlighter,
  FolderPlus,
  FileUp,
  FileText,
  Image as ImageIcon,
  ChevronRight,
  Plus,
  Palette,
  Check,
  ChevronDown,
  Sparkles,
  Paperclip,
} from 'lucide-react';

interface NotebookEditorProps {
  page: NotebookPage;
  onUpdatePageTitle: (title: string) => void;
  onUpdatePageMetadata: (updates: Partial<NotebookPage>) => void;
  onSaveStatusChange?: (status: 'saved' | 'saving' | 'offline' | 'error') => void;
  setCanUndo?: (val: boolean) => void;
  setCanRedo?: (val: boolean) => void;
  undoTrigger?: number;
  redoTrigger?: number;
  onCreateFolder?: () => void;
  onAddDocument?: () => void;
}

export const NotebookEditor: React.FC<NotebookEditorProps> = ({
  page,
  onUpdatePageTitle,
  onUpdatePageMetadata,
  onSaveStatusChange,
  setCanUndo,
  setCanRedo,
  undoTrigger = 0,
  redoTrigger = 0,
  onCreateFolder,
  onAddDocument,
}) => {
  const [blocks, setBlocks] = useState<NotebookBlock[]>([]);
  const [historyStack, setHistoryStack] = useState<NotebookBlock[][]>([]);
  const [historyPointer, setHistoryPointer] = useState<number>(-1);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);

  // Formatting menus state
  const [isHighlightMenuOpen, setIsHighlightMenuOpen] = useState(false);
  const [isFontMenuOpen, setIsFontMenuOpen] = useState(false);
  const [isSizeMenuOpen, setIsSizeMenuOpen] = useState(false);

  // Hidden file inputs
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  // Slash Command Menu state
  const [slashMenu, setSlashMenu] = useState<{
    isOpen: boolean;
    position: { top: number; left: number };
    blockId: string;
    filterText: string;
  }>({
    isOpen: false,
    position: { top: 0, left: 0 },
    blockId: '',
    filterText: '',
  });

  // PDF Modal
  const [pdfModal, setPdfModal] = useState<{ isOpen: boolean; url: string; title: string }>({
    isOpen: false,
    url: '',
    title: '',
  });

  // Debounced autosave timer
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load blocks when active page changes
  useEffect(() => {
    const loaded = notebookStorage.getBlocks(page.id);
    setBlocks(loaded);
    setHistoryStack([loaded]);
    setHistoryPointer(0);
    setActiveBlockId(loaded[0]?.id || null);
    setCanUndo?.(false);
    setCanRedo?.(false);
    onSaveStatusChange?.('saved');
  }, [page.id]);

  // Push new state to history for undo/redo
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

  // Update undo/redo availability
  useEffect(() => {
    setCanUndo?.(historyPointer > 0);
    setCanRedo?.(historyPointer < historyStack.length - 1);
  }, [historyPointer, historyStack.length, setCanUndo, setCanRedo]);

  // External Undo trigger
  useEffect(() => {
    if (undoTrigger > 0 && historyPointer > 0) {
      const targetPointer = historyPointer - 1;
      const targetBlocks = historyStack[targetPointer];
      if (targetBlocks) {
        setBlocks(targetBlocks);
        setHistoryPointer(targetPointer);
        notebookStorage.saveBlocks(page.id, targetBlocks);
      }
    }
  }, [undoTrigger]);

  // External Redo trigger
  useEffect(() => {
    if (redoTrigger > 0 && historyPointer < historyStack.length - 1) {
      const targetPointer = historyPointer + 1;
      const targetBlocks = historyStack[targetPointer];
      if (targetBlocks) {
        setBlocks(targetBlocks);
        setHistoryPointer(targetPointer);
        notebookStorage.saveBlocks(page.id, targetBlocks);
      }
    }
  }, [redoTrigger]);

  // Debounced save
  const triggerAutoSave = useCallback(
    (newBlocks: NotebookBlock[]) => {
      onSaveStatusChange?.('saving');
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

      saveTimeoutRef.current = setTimeout(() => {
        try {
          notebookStorage.saveBlocks(page.id, newBlocks);
          onSaveStatusChange?.('saved');
        } catch (e) {
          console.error('Save failed', e);
          onSaveStatusChange?.('offline');
        }
      }, 500);
    },
    [page.id, onSaveStatusChange]
  );

  // Update a single block's content or properties
  const handleUpdateBlock = (
    id: string,
    content: string,
    properties?: Record<string, any>
  ) => {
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
      triggerAutoSave(updated);
      return updated;
    });
  };

  // Insert block after target block
  const handleInsertBlockAfter = (afterId: string, type: BlockType = 'paragraph') => {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === afterId);
      const newBlock: NotebookBlock = {
        id: `blk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        pageId: page.id,
        type,
        content: '',
        properties:
          type === 'todo_list'
            ? { checked: false }
            : type === 'toggle'
            ? { isOpen: true, toggleContent: '' }
            : undefined,
        position: idx !== -1 ? idx + 1 : prev.length,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updated =
        idx !== -1
          ? [...prev.slice(0, idx + 1), newBlock, ...prev.slice(idx + 1)]
          : [...prev, newBlock];

      const reindexed = updated.map((b, i) => ({ ...b, position: i }));
      pushToHistory(reindexed);
      triggerAutoSave(reindexed);
      setActiveBlockId(newBlock.id);
      return reindexed;
    });
  };

  // Delete block
  const handleDeleteBlock = (id: string) => {
    if (blocks.length <= 1) {
      handleUpdateBlock(id, '');
      return;
    }
    setBlocks((prev) => {
      const updated = prev.filter((b) => b.id !== id).map((b, i) => ({ ...b, position: i }));
      pushToHistory(updated);
      triggerAutoSave(updated);
      return updated;
    });
  };

  // Duplicate block
  const handleDuplicateBlock = (id: string) => {
    const target = blocks.find((b) => b.id === id);
    if (!target) return;
    const idx = blocks.findIndex((b) => b.id === id);
    const duplicated: NotebookBlock = {
      ...target,
      id: `blk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [...blocks.slice(0, idx + 1), duplicated, ...blocks.slice(idx + 1)].map(
      (b, i) => ({ ...b, position: i })
    );
    setBlocks(updated);
    pushToHistory(updated);
    triggerAutoSave(updated);
  };

  // Move block
  const handleMoveBlock = (id: string, direction: 'up' | 'down') => {
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    if (direction === 'up' && idx === 0) return;
    if (direction === 'down' && idx === blocks.length - 1) return;

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    const updated = [...blocks];
    const [moved] = updated.splice(idx, 1);
    updated.splice(targetIdx, 0, moved);
    const reindexed = updated.map((b, i) => ({ ...b, position: i }));
    setBlocks(reindexed);
    pushToHistory(reindexed);
    triggerAutoSave(reindexed);
  };

  // Change block type
  const handleChangeBlockType = (id: string, newType: BlockType) => {
    setBlocks((prev) => {
      const updated: NotebookBlock[] = prev.map((b) =>
        b.id === id
          ? {
              ...b,
              type: newType,
              properties: {
                ...b.properties,
                ...(newType === 'heading_1' ? { level: 1 as const } : {}),
                ...(newType === 'heading_2' ? { level: 2 as const } : {}),
                ...(newType === 'heading_3' ? { level: 3 as const } : {}),
                ...(newType === 'toggle' ? { isOpen: true } : {}),
                ...(newType === 'callout' ? { calloutIcon: '💡', calloutBg: '#EFF6FF' } : {}),
              },
              updatedAt: new Date().toISOString(),
            }
          : b
      );
      pushToHistory(updated);
      triggerAutoSave(updated);
      return updated;
    });
  };

  // Notion-style multi-line paste: splits text into line-by-line blocks
  const handlePasteLines = (currentBlockId: string, lines: string[]) => {
    if (lines.length <= 1) return;
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === currentBlockId);
      if (idx === -1) return prev;
      const currentBlock = prev[idx];
      const updatedCurrent: NotebookBlock = {
        ...currentBlock,
        content: (currentBlock.content ? currentBlock.content + ' ' : '') + lines[0],
        updatedAt: new Date().toISOString(),
      };
      const newBlocks: NotebookBlock[] = lines.slice(1).map((line, i) => ({
        id: `blk-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
        pageId: page.id,
        type:
          currentBlock.type === 'bullet_list' ||
          currentBlock.type === 'numbered_list' ||
          currentBlock.type === 'todo_list'
            ? currentBlock.type
            : 'paragraph',
        content: line,
        position: idx + 1 + i,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
      const updated = [
        ...prev.slice(0, idx),
        updatedCurrent,
        ...newBlocks,
        ...prev.slice(idx + 1),
      ].map((b, pos) => ({ ...b, position: pos }));
      pushToHistory(updated);
      triggerAutoSave(updated);
      return updated;
    });
  };

  // Apply formatting to active block (or last block)
  const applyFormatting = (updates: Partial<BlockProperties>, newType?: BlockType) => {
    const targetId = activeBlockId || blocks[blocks.length - 1]?.id;
    if (!targetId) return;

    setBlocks((prev) => {
      const updated = prev.map((b) => {
        if (b.id !== targetId) return b;
        return {
          ...b,
          type: newType || b.type,
          properties: {
            ...b.properties,
            ...updates,
          },
          updatedAt: new Date().toISOString(),
        };
      });
      pushToHistory(updated);
      triggerAutoSave(updated);
      return updated;
    });
  };

  // Toggle bold on active block
  const handleToggleBold = () => {
    const active = blocks.find((b) => b.id === activeBlockId) || blocks[blocks.length - 1];
    applyFormatting({ isBold: !active?.properties?.isBold });
  };

  // Toggle underline on active block
  const handleToggleUnderline = () => {
    const active = blocks.find((b) => b.id === activeBlockId) || blocks[blocks.length - 1];
    applyFormatting({ isUnderline: !active?.properties?.isUnderline });
  };

  // Apply colour marker highlighter
  const handleSetHighlightColor = (
    color: 'yellow' | 'green' | 'blue' | 'pink' | 'orange' | 'purple' | null
  ) => {
    applyFormatting({ highlightColor: color });
    setIsHighlightMenuOpen(false);
  };

  // Insert a Toggle Button block (accordion)
  const handleInsertToggleButton = () => {
    const afterId = activeBlockId || blocks[blocks.length - 1]?.id;
    const idx = blocks.findIndex((b) => b.id === afterId);
    const newBlock: NotebookBlock = {
      id: `blk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      pageId: page.id,
      type: 'toggle',
      content: 'Toggle Header: Click arrow to collapse or expand',
      properties: {
        isOpen: true,
        toggleContent: 'Add detailed sub-points, case studies, or memory formulas here...',
      },
      position: idx !== -1 ? idx + 1 : blocks.length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated =
      idx !== -1
        ? [...blocks.slice(0, idx + 1), newBlock, ...blocks.slice(idx + 1)]
        : [...blocks, newBlock];
    const reindexed = updated.map((b, i) => ({ ...b, position: i }));
    setBlocks(reindexed);
    pushToHistory(reindexed);
    triggerAutoSave(reindexed);
    setActiveBlockId(newBlock.id);
  };

  // File Upload Handlers
  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const newBlock: NotebookBlock = {
        id: `blk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        pageId: page.id,
        type: 'pdf_embed',
        content: file.name.replace(/\.pdf$/i, ''),
        properties: {
          pdfUrl: url,
          fileName: file.name,
          fileSize: file.size,
        },
        position: blocks.length,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updated = [...blocks, newBlock].map((b, i) => ({ ...b, position: i }));
      setBlocks(updated);
      pushToHistory(updated);
      triggerAutoSave(updated);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const url = reader.result as string;
        const newBlock: NotebookBlock = {
          id: `blk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          pageId: page.id,
          type: 'image',
          content: file.name,
          properties: {
            imageUrl: url,
            imageCaption: file.name.replace(/\.[^/.]+$/, ''),
            imageAlign: 'center',
            imageWidth: 100,
          },
          position: blocks.length,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const updated = [...blocks, newBlock].map((b, i) => ({ ...b, position: i }));
        setBlocks(updated);
        pushToHistory(updated);
        triggerAutoSave(updated);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const text = await file.text();
        const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (lines.length > 0) {
          const docBlocks: NotebookBlock[] = lines.map((line, i) => ({
            id: `blk-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
            pageId: page.id,
            type: line.startsWith('# ')
              ? 'heading_1'
              : line.startsWith('## ')
              ? 'heading_2'
              : line.startsWith('### ')
              ? 'heading_3'
              : line.startsWith('- ')
              ? 'bullet_list'
              : 'paragraph',
            content: line.replace(/^#{1,3}\s+/, '').replace(/^-\s+/, ''),
            position: blocks.length + i,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }));
          const updated = [...blocks, ...docBlocks].map((b, i) => ({ ...b, position: i }));
          setBlocks(updated);
          pushToHistory(updated);
          triggerAutoSave(updated);
        }
      } catch (err) {
        console.error('Failed to parse document text', err);
      }
    }
  };

  // Slash trigger
  const handleSlashTrigger = (rect: DOMRect, blockId: string) => {
    setSlashMenu({
      isOpen: true,
      position: {
        top: Math.min(window.innerHeight - 340, rect.bottom + 4),
        left: Math.max(16, Math.min(window.innerWidth - 300, rect.left)),
      },
      blockId,
      filterText: '',
    });
  };

  // Select Slash Command
  const handleSelectSlashCommand = (item: CommandItem) => {
    if (!slashMenu.blockId) return;
    setBlocks((prev) => {
      const updated = prev.map((b) => {
        if (b.id !== slashMenu.blockId) return b;
        const cleaned = b.content.endsWith('/') ? b.content.slice(0, -1) : b.content;
        return {
          ...b,
          type: item.type,
          content: cleaned,
          properties: { ...b.properties, ...(item.defaultProperties || {}) },
          updatedAt: new Date().toISOString(),
        };
      });
      pushToHistory(updated);
      triggerAutoSave(updated);
      return updated;
    });
    setSlashMenu((prev) => ({ ...prev, isOpen: false }));
  };

  const activeBlock = blocks.find((b) => b.id === activeBlockId) || blocks[0];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white antialiased select-text">
      {/* 1. DOCUMENT TOP FORMATTING TOOLBAR */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E7EBF0] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 flex-wrap shadow-2xs">
        {/* Left Formatting Group: Headings, Side Headings, Font, Size, Bold, Underline, Marker */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Headings */}
          <div className="flex items-center bg-[#F7F9FC] border border-[#E7EBF0] rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => applyFormatting({ level: 1 }, 'heading_1')}
              className={`px-2 py-1 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                activeBlock?.type === 'heading_1'
                  ? 'bg-[#173B70] text-white shadow-2xs'
                  : 'text-[#475569] hover:bg-white hover:text-[#172033]'
              }`}
              title="Heading 1 (Main Section)"
            >
              H1
            </button>
            <button
              type="button"
              onClick={() => applyFormatting({ level: 2 }, 'heading_2')}
              className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeBlock?.type === 'heading_2'
                  ? 'bg-[#173B70] text-white shadow-2xs'
                  : 'text-[#475569] hover:bg-white hover:text-[#172033]'
              }`}
              title="Heading 2 (Topic Heading)"
            >
              H2
            </button>
            <button
              type="button"
              onClick={() => applyFormatting({ level: 3 }, 'heading_3')}
              className={`px-2 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeBlock?.type === 'heading_3'
                  ? 'bg-[#173B70] text-white shadow-2xs'
                  : 'text-[#475569] hover:bg-white hover:text-[#172033]'
              }`}
              title="Side Heading (H3 Sub-section)"
            >
              H3 <span className="text-[10px] opacity-80">(Side)</span>
            </button>
            <button
              type="button"
              onClick={() => applyFormatting({}, 'paragraph')}
              className={`px-2 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                activeBlock?.type === 'paragraph'
                  ? 'bg-[#173B70] text-white shadow-2xs'
                  : 'text-[#475569] hover:bg-white hover:text-[#172033]'
              }`}
              title="Paragraph Text"
            >
              <Type className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-[#E7EBF0] mx-0.5" />

          {/* Text Size */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsSizeMenuOpen(!isSizeMenuOpen)}
              className="px-2.5 py-1 text-xs rounded-lg border border-[#E7EBF0] bg-[#F7F9FC] hover:bg-white text-[#172033] flex items-center gap-1 transition-colors cursor-pointer font-medium"
              title="Text Size"
            >
              <span>Size:</span>
              <span className="font-semibold capitalize">
                {activeBlock?.properties?.fontSize || 'Base'}
              </span>
              <ChevronDown className="w-3 h-3 text-[#788397]" />
            </button>
            {isSizeMenuOpen && (
              <div className="absolute left-0 top-8 z-30 bg-white rounded-xl shadow-lg border border-[#E7EBF0] py-1 w-28 text-xs animate-in fade-in">
                {[
                  { id: 'sm', label: 'Small (13px)' },
                  { id: 'base', label: 'Normal (15px)' },
                  { id: 'lg', label: 'Large (18px)' },
                  { id: 'xl', label: 'Extra Lg (22px)' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      applyFormatting({ fontSize: s.id as any });
                      setIsSizeMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-[#F7F9FC] text-[#172033] flex items-center justify-between"
                  >
                    <span>{s.label}</span>
                    {activeBlock?.properties?.fontSize === s.id && (
                      <Check className="w-3 h-3 text-[#173B70]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Font Family */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsFontMenuOpen(!isFontMenuOpen)}
              className="px-2.5 py-1 text-xs rounded-lg border border-[#E7EBF0] bg-[#F7F9FC] hover:bg-white text-[#172033] flex items-center gap-1 transition-colors cursor-pointer font-medium"
              title="Font Family"
            >
              <span>Font:</span>
              <span className="font-semibold capitalize">
                {activeBlock?.properties?.fontFamily || 'Sans'}
              </span>
              <ChevronDown className="w-3 h-3 text-[#788397]" />
            </button>
            {isFontMenuOpen && (
              <div className="absolute left-0 top-8 z-30 bg-white rounded-xl shadow-lg border border-[#E7EBF0] py-1 w-32 text-xs animate-in fade-in">
                {[
                  { id: 'sans', label: 'Sans-Serif', sample: 'Modern' },
                  { id: 'serif', label: 'Serif (UPSC)', sample: 'Editorial' },
                  { id: 'mono', label: 'Monospace', sample: 'Code & Facts' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      applyFormatting({ fontFamily: f.id as any });
                      setIsFontMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-[#F7F9FC] text-[#172033] flex items-center justify-between"
                  >
                    <div>
                      <div className="font-medium">{f.label}</div>
                      <div className="text-[10px] text-[#788397]">{f.sample}</div>
                    </div>
                    {activeBlock?.properties?.fontFamily === f.id && (
                      <Check className="w-3 h-3 text-[#173B70]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="h-4 w-px bg-[#E7EBF0] mx-0.5" />

          {/* Bold */}
          <button
            type="button"
            onClick={handleToggleBold}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              activeBlock?.properties?.isBold
                ? 'bg-[#173B70] text-white border-[#173B70]'
                : 'border-[#E7EBF0] bg-[#F7F9FC] text-[#172033] hover:bg-white'
            }`}
            title="Bold"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>

          {/* Underline */}
          <button
            type="button"
            onClick={handleToggleUnderline}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              activeBlock?.properties?.isUnderline
                ? 'bg-[#173B70] text-white border-[#173B70]'
                : 'border-[#E7EBF0] bg-[#F7F9FC] text-[#172033] hover:bg-white'
            }`}
            title="Underline"
          >
            <Underline className="w-3.5 h-3.5" />
          </button>

          {/* Colour Marker Highlighter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsHighlightMenuOpen(!isHighlightMenuOpen)}
              className="px-2.5 py-1 text-xs rounded-lg border border-[#E7EBF0] bg-[#F7F9FC] hover:bg-white text-[#172033] flex items-center gap-1.5 transition-colors cursor-pointer font-medium"
              title="Colour Marker Highlighter"
            >
              <Highlighter className="w-3.5 h-3.5 text-amber-500" />
              <span>Marker</span>
              {activeBlock?.properties?.highlightColor && (
                <span
                  className={`w-2.5 h-2.5 rounded-full border border-slate-300 ${
                    activeBlock.properties.highlightColor === 'yellow'
                      ? 'bg-yellow-300'
                      : activeBlock.properties.highlightColor === 'green'
                      ? 'bg-emerald-300'
                      : activeBlock.properties.highlightColor === 'blue'
                      ? 'bg-sky-300'
                      : activeBlock.properties.highlightColor === 'pink'
                      ? 'bg-pink-300'
                      : activeBlock.properties.highlightColor === 'orange'
                      ? 'bg-amber-400'
                      : 'bg-purple-300'
                  }`}
                />
              )}
            </button>
            {isHighlightMenuOpen && (
              <div className="absolute left-0 top-8 z-30 bg-white rounded-xl shadow-lg border border-[#E7EBF0] p-2.5 w-44 text-xs animate-in fade-in space-y-1.5">
                <div className="text-[10px] font-bold text-[#788397] uppercase tracking-wider px-1">
                  UPSC Marker Palette
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {[
                    { id: 'yellow', label: 'Yellow', bg: 'bg-yellow-200 hover:bg-yellow-300' },
                    { id: 'green', label: 'Green', bg: 'bg-emerald-200 hover:bg-emerald-300' },
                    { id: 'blue', label: 'Blue', bg: 'bg-sky-200 hover:bg-sky-300' },
                    { id: 'pink', label: 'Pink', bg: 'bg-pink-200 hover:bg-pink-300' },
                    { id: 'orange', label: 'Orange', bg: 'bg-amber-200 hover:bg-amber-300' },
                    { id: 'purple', label: 'Purple', bg: 'bg-purple-200 hover:bg-purple-300' },
                  ].map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => handleSetHighlightColor(color.id as any)}
                      className={`h-7 rounded-md ${color.bg} border border-slate-300/60 text-[11px] font-medium flex items-center justify-center transition-transform hover:scale-105 cursor-pointer`}
                      title={`${color.label} Marker`}
                    >
                      {activeBlock?.properties?.highlightColor === color.id && (
                        <Check className="w-3 h-3 text-slate-800" />
                      )}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => handleSetHighlightColor(null)}
                  className="w-full mt-1.5 px-2 py-1 text-center text-[11px] text-[#788397] hover:text-[#172033] hover:bg-[#F7F9FC] rounded-md transition-colors"
                >
                  Clear Marker
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Insertion Group: + Toggle Button, + PDF, + Image, + Documents, + Folder */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Add Toggle Button */}
          <button
            type="button"
            onClick={handleInsertToggleButton}
            className="px-2.5 py-1 text-xs rounded-lg border border-[#BFDBFE] bg-[#EDF3FA] hover:bg-[#DCE7F5] text-[#173B70] flex items-center gap-1.5 transition-colors cursor-pointer font-semibold shadow-2xs"
            title="Add Notion-style Collapsible Toggle Button"
          >
            <ChevronRight className="w-3.5 h-3.5 text-[#315F96]" />
            <span>+ Toggle Button</span>
          </button>

          {/* Import PDF */}
          <button
            type="button"
            onClick={() => pdfInputRef.current?.click()}
            className="px-2.5 py-1 text-xs rounded-lg border border-[#E7EBF0] bg-[#F7F9FC] hover:bg-white text-[#172033] flex items-center gap-1.5 transition-colors cursor-pointer font-medium"
            title="Import and embed PDF document"
          >
            <FileText className="w-3.5 h-3.5 text-red-500" />
            <span>+ Import PDF</span>
          </button>

          {/* Import Image */}
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="px-2.5 py-1 text-xs rounded-lg border border-[#E7EBF0] bg-[#F7F9FC] hover:bg-white text-[#172033] flex items-center gap-1.5 transition-colors cursor-pointer font-medium"
            title="Import study diagram or handwritten photo"
          >
            <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
            <span>+ Image</span>
          </button>

          {/* Import Document line-by-line */}
          <button
            type="button"
            onClick={() => docInputRef.current?.click()}
            className="px-2.5 py-1 text-xs rounded-lg border border-[#E7EBF0] bg-[#F7F9FC] hover:bg-white text-[#172033] flex items-center gap-1.5 transition-colors cursor-pointer font-medium"
            title="Import Word/Text file line by line"
          >
            <FileUp className="w-3.5 h-3.5 text-indigo-600" />
            <span>+ Document</span>
          </button>

          {/* Add Folder */}
          <button
            type="button"
            onClick={onCreateFolder}
            className="px-2.5 py-1 text-xs rounded-lg border border-[#E7EBF0] bg-[#F7F9FC] hover:bg-white text-[#172033] flex items-center gap-1.5 transition-colors cursor-pointer font-medium"
            title="Add New Folder"
          >
            <FolderPlus className="w-3.5 h-3.5 text-amber-500" />
            <span>+ Folder</span>
          </button>
        </div>
      </div>

      {/* Hidden File Input Elements */}
      <input
        ref={pdfInputRef}
        type="file"
        accept="application/pdf"
        onChange={handlePdfUpload}
        className="hidden"
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />
      <input
        ref={docInputRef}
        type="file"
        accept=".txt,.md,.docx,.doc"
        onChange={handleDocumentUpload}
        className="hidden"
      />

      {/* 2. MAIN DOCUMENT CANVAS */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 sm:px-12 py-8 sm:py-10 space-y-6">
          {/* Note Title & Header */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-3xl select-none">{page.icon || '📄'}</span>
              <input
                type="text"
                value={page.title}
                onChange={(e) => onUpdatePageTitle(e.target.value)}
                placeholder="Untitled Document"
                className="w-full text-2xl sm:text-3xl font-extrabold text-[#172033] tracking-tight bg-transparent border-none focus:outline-none placeholder:text-[#A0AEC0]"
              />
            </div>

            {/* Note Metadata Strip */}
            <div className="flex items-center gap-4 text-xs text-[#788397] border-y border-[#E7EBF0] py-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="font-medium text-[#172033]">Subject:</span>
                <input
                  type="text"
                  value={page.subject || ''}
                  onChange={(e) => onUpdatePageMetadata({ subject: e.target.value })}
                  placeholder="e.g. Indian Polity & Constitution"
                  className="bg-transparent border-none focus:outline-none text-[#172033] font-medium placeholder:text-[#CBD5E1]"
                />
              </div>

              <div className="h-3 w-px bg-[#E7EBF0]" />

              <div className="flex items-center gap-1.5">
                <span className="font-medium text-[#172033]">Paper:</span>
                <span className="px-2 py-0.5 rounded bg-[#EDF3FA] text-[#173B70] font-semibold text-[11px]">
                  {page.paper || 'GS-2'}
                </span>
              </div>

              <div className="h-3 w-px bg-[#E7EBF0]" />

              <div className="flex items-center gap-1.5">
                <span className="font-medium text-[#172033]">Status:</span>
                <select
                  value={page.revisionStatus || 'in_progress'}
                  onChange={(e) =>
                    onUpdatePageMetadata({ revisionStatus: e.target.value as RevisionStatus })
                  }
                  className="bg-[#F7F9FC] text-[#172033] rounded px-2 py-0.5 border border-[#E7EBF0] text-[11px] focus:outline-none cursor-pointer"
                >
                  <option value="not_started">⚪ Not Started</option>
                  <option value="in_progress">🟡 In Progress</option>
                  <option value="mastered">🟢 Mastered (Mains Ready)</option>
                  <option value="due_for_revision">🔴 Due for Revision</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quick Notion helper tip */}
          <div className="text-[11px] text-[#788397] flex items-center gap-1.5 select-none bg-[#F7F9FC] px-3 py-1.5 rounded-lg border border-[#E7EBF0]">
            <Sparkles className="w-3.5 h-3.5 text-[#315F96]" />
            <span>
              Paste any multi-line notes to generate blocks line-by-line like Notion. Type{' '}
              <kbd className="px-1.5 py-0.2 bg-white border border-[#CBD5E1] rounded text-[10px] font-mono text-[#172033]">
                /
              </kbd>{' '}
              for instant commands.
            </span>
          </div>

          {/* Block List Canvas */}
          <div className="space-y-1 min-h-[350px]">
            {blocks.map((block, idx) => (
              <BlockRenderer
                key={block.id}
                block={block}
                index={idx}
                totalBlocks={blocks.length}
                isSelected={activeBlockId === block.id}
                onUpdateBlock={handleUpdateBlock}
                onInsertBlockAfter={handleInsertBlockAfter}
                onDeleteBlock={handleDeleteBlock}
                onDuplicateBlock={handleDuplicateBlock}
                onMoveBlock={handleMoveBlock}
                onChangeBlockType={handleChangeBlockType}
                onSlashTrigger={handleSlashTrigger}
                onPasteLines={handlePasteLines}
                onFocusBlock={(id) => setActiveBlockId(id)}
                onOpenPdfModal={(url, title) => setPdfModal({ isOpen: true, url, title })}
              />
            ))}
          </div>

          {/* Bottom Add Block Button */}
          <div className="pt-6 select-none border-t border-[#E7EBF0]">
            <button
              type="button"
              onClick={() => handleInsertBlockAfter(blocks[blocks.length - 1]?.id || 'start')}
              className="text-xs text-[#788397] hover:text-[#173B70] hover:bg-[#EDF3FA] px-3 py-2 rounded-xl transition-colors flex items-center gap-2 cursor-pointer font-medium"
            >
              <Plus className="w-4 h-4 text-[#315F96]" />
              <span>Click to add another block below</span>
            </button>
          </div>
        </div>
      </div>

      {/* Floating Slash Command Menu */}
      {slashMenu.isOpen && (
        <SlashCommandMenu
          filterText={slashMenu.filterText}
          position={slashMenu.position}
          onSelect={handleSelectSlashCommand}
          onClose={() => setSlashMenu((prev) => ({ ...prev, isOpen: false }))}
        />
      )}

      {/* PDF Modal Reader */}
      <PdfViewerModal
        isOpen={pdfModal.isOpen}
        url={pdfModal.url}
        title={pdfModal.title}
        onClose={() => setPdfModal({ isOpen: false, url: '', title: '' })}
      />
    </div>
  );
};
