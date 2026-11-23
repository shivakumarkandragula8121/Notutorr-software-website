import React, { useState, useRef, useEffect } from 'react';
import {
  NotebookPage,
  NotebookBlock,
  BlockType,
  BlockProperties,
  PageLayoutSettings,
} from '../../types/notebook';
import { BlockRenderer } from './BlockRenderer';
import { BlockInsertionMenu } from './BlockInsertionMenu';
import { WordFormattingToolbar } from './WordFormattingToolbar';
import {
  Star,
  Download,
  Share2,
  MoreVertical,
  SlidersHorizontal,
  Maximize2,
  Minimize2,
  Plus,
  Smile,
  ImageIcon,
  Check,
  Printer,
  FileDown,
  Copy,
  Trash2,
  FolderInput,
  Sparkles,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';

interface OpenCanvasProps {
  page: NotebookPage;
  blocks: NotebookBlock[];
  saveStatus: 'saved' | 'saving' | 'offline' | 'error';
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onUpdatePageTitle: (title: string) => void;
  onUpdatePageMetadata: (updates: Partial<NotebookPage>) => void;
  onUpdateBlock: (id: string, content: string, properties?: Record<string, any>) => void;
  onInsertBlockAfter: (afterId: string, type?: BlockType, defaultProperties?: BlockProperties) => void;
  onDeleteBlock: (id: string) => void;
  onDuplicateBlock: (id: string) => void;
  onMoveBlock: (id: string, direction: 'up' | 'down') => void;
  onChangeBlockType: (id: string, newType: BlockType) => void;
  onPasteLines: (currentBlockId: string, lines: string[]) => void;
  onToggleRightPanel: () => void;
  isRightPanelOpen: boolean;
  onDuplicatePage: () => void;
  onDeletePage: () => void;
  folderName: string;
  onOpenPdfModal?: (url: string, title: string) => void;
  onOpenSubpage?: (pageId: string) => void;
  onExportMarkdown: () => void;
  onExportText: () => void;
  onExportDocx: () => void;
  onPrint: () => void;
}

export const OpenCanvas: React.FC<OpenCanvasProps> = ({
  page,
  blocks,
  saveStatus,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onUpdatePageTitle,
  onUpdatePageMetadata,
  onUpdateBlock,
  onInsertBlockAfter,
  onDeleteBlock,
  onDuplicateBlock,
  onMoveBlock,
  onChangeBlockType,
  onPasteLines,
  onToggleRightPanel,
  isRightPanelOpen,
  onDuplicatePage,
  onDeletePage,
  folderName,
  onOpenPdfModal,
  onOpenSubpage,
  onExportMarkdown,
  onExportText,
  onExportDocx,
  onPrint,
}) => {
  const [activeBlockId, setActiveBlockId] = useState<string | null>(blocks[0]?.id || null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  // Block insertion menu
  const [insertionMenu, setInsertionMenu] = useState<{
    isOpen: boolean;
    afterId: string;
    position?: { top: number; left: number };
    search?: string;
  }>({
    isOpen: false,
    afterId: '',
  });

  const exportMenuRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLTextAreaElement>(null);

  const layout = page.layoutSettings || {
    fontFamily: 'sans',
    baseFontSize: 'base',
    lineSpacing: 'normal',
    canvasWidth: 'normal',
    margins: 'normal',
    a4Simulation: false,
  };

  // Close menus on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setShowExportMenu(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Title auto-resize
  useEffect(() => {
    if (titleInputRef.current) {
      titleInputRef.current.style.height = 'auto';
      titleInputRef.current.style.height = `${Math.max(48, titleInputRef.current.scrollHeight)}px`;
    }
  }, [page.title]);

  // Statistics
  const totalWords = blocks.reduce((acc, b) => {
    const text = b.content || '';
    return acc + (text.trim() ? text.trim().split(/\s+/).length : 0);
  }, 0);
  const readingTime = Math.max(1, Math.ceil(totalWords / 200));

  // Slash trigger handler
  const handleSlashTrigger = (rect: DOMRect, blockId: string) => {
    setInsertionMenu({
      isOpen: true,
      afterId: blockId,
      position: { top: rect.bottom + 8, left: rect.left },
      search: '',
    });
  };

  // Copy formatted content to clipboard
  const handleCopyFormatted = async () => {
    const plainText = blocks.map((b) => b.content).filter(Boolean).join('\n\n');
    await navigator.clipboard.writeText(plainText);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2000);
    setShowExportMenu(false);
  };

  // Preset covers
  const PRESET_COVERS = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
    'linear-gradient(135deg, #0ba360 0%, #3cba92 100%)',
    'linear-gradient(135deg, #ff9966 0%, #ff5e62 100%)',
    'linear-gradient(135deg, #4b6cb7 0%, #182848 100%)',
  ];

  const EMOJI_OPTIONS = ['📄', '📝', '🏛️', '⚖️', '📈', '🌍', '📚', '💡', '🎯', '🌿', '✨', '🔥'];

  // Font family class
  const fontClass =
    layout.fontFamily === 'serif'
      ? 'font-serif'
      : layout.fontFamily === 'mono'
      ? 'font-mono'
      : 'font-sans';

  const isFullWidth = layout.canvasWidth === 'full';

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white min-w-0 select-text">
      {/* 1. Canvas Top Header Bar */}
      <header className="h-12 border-b border-[#F1F5F9] bg-white flex items-center justify-between px-4 sm:px-6 shrink-0 z-10 select-none">
        {/* Left: Breadcrumbs & Status */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium truncate">
            <span>{folderName || 'Master Workspace'}</span>
            <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />
            <span className="text-slate-800 font-semibold truncate">
              {page.title || 'Untitled Document'}
            </span>
          </div>

          <div className="h-3 w-px bg-slate-200 mx-1 shrink-0" />

          {/* Save Status Indicator */}
          <div className="flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
            {saveStatus === 'saving' ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span className="hidden sm:inline">Saving...</span>
              </>
            ) : saveStatus === 'offline' ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                <span className="hidden sm:inline">Offline</span>
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="hidden sm:inline">Saved</span>
              </>
            )}
          </div>
        </div>

        {/* Center: Statistics */}
        <div className="hidden md:flex items-center gap-2 text-[11px] text-slate-400 font-medium">
          <span>{totalWords} words</span>
          <span>·</span>
          <span>{readingTime} min read</span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1">
          {/* Normal vs Full Width Toggle */}
          <button
            type="button"
            onClick={() =>
              onUpdatePageMetadata({
                layoutSettings: {
                  ...layout,
                  canvasWidth: isFullWidth ? 'normal' : 'full',
                },
              })
            }
            title={isFullWidth ? 'Switch to Standard Width (800px)' : 'Switch to Full Width'}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {isFullWidth ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Star / Favorite */}
          <button
            type="button"
            onClick={() => onUpdatePageMetadata({ isFavorite: !page.isFavorite })}
            title={page.isFavorite ? 'Remove from Starred' : 'Star Document'}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              page.isFavorite
                ? 'text-amber-500 hover:bg-amber-50'
                : 'text-slate-400 hover:text-slate-800 hover:bg-slate-100'
            }`}
          >
            <Star className={`w-4 h-4 ${page.isFavorite ? 'fill-amber-400' : ''}`} />
          </button>

          {/* Export Dropdown */}
          <div className="relative" ref={exportMenuRef}>
            <button
              type="button"
              onClick={() => setShowExportMenu(!showExportMenu)}
              title="Export & Print"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>

            {showExportMenu && (
              <div className="absolute right-0 top-full mt-1 w-52 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-40 text-xs text-slate-700 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Export Document
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onPrint();
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Export as PDF / Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExportDocx();
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5 text-blue-600" />
                  <span>Export as DOCX (Word)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExportMarkdown();
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5 text-slate-500" />
                  <span>Export as Markdown (.md)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExportText();
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5 text-slate-500" />
                  <span>Export as Plain Text (.txt)</span>
                </button>

                <div className="h-px bg-slate-100 my-1" />

                <button
                  type="button"
                  onClick={handleCopyFormatted}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-2 cursor-pointer text-slate-700"
                >
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy Content to Clipboard</span>
                </button>
              </div>
            )}
          </div>

          {/* More Options */}
          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              title="More document options"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMoreMenu && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-xl p-1 z-40 text-xs text-slate-700 animate-in fade-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={() => {
                    onDuplicatePage();
                    setShowMoreMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-slate-400" /> Duplicate Document
                </button>
                <div className="h-px bg-slate-100 my-1" />
                <button
                  type="button"
                  onClick={() => {
                    onDeletePage();
                    setShowMoreMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-red-50 text-red-600 flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Move to Trash
                </button>
              </div>
            )}
          </div>

          <div className="h-3 w-px bg-slate-200 mx-0.5 shrink-0" />

          {/* Toggle Right Contextual Panel */}
          <button
            type="button"
            onClick={onToggleRightPanel}
            title={isRightPanelOpen ? 'Hide Contextual Panel' : 'Open Document Settings & Outline'}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isRightPanelOpen
                ? 'bg-blue-50 text-[#2563EB]'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Floating Word-style Formatting Toolbar (Docked cleanly below header) */}
      <div className="border-b border-slate-100 bg-[#FAFBFD]/80 backdrop-blur-xs px-4 py-1.5 flex items-center justify-center shrink-0 z-10 overflow-x-auto">
        <WordFormattingToolbar
          activeProperties={blocks.find((b) => b.id === activeBlockId)?.properties}
          onApplyFormat={(props) => {
            if (activeBlockId) {
              const currentBlock = blocks.find((b) => b.id === activeBlockId);
              if (currentBlock) {
                onUpdateBlock(activeBlockId, currentBlock.content, {
                  ...currentBlock.properties,
                  ...props,
                });
              }
            }
          }}
          onApplyAlignment={(align) => {
            if (activeBlockId) {
              const currentBlock = blocks.find((b) => b.id === activeBlockId);
              if (currentBlock) {
                onUpdateBlock(activeBlockId, currentBlock.content, {
                  ...currentBlock.properties,
                  alignment: align,
                });
              }
            }
          }}
          onIndent={() => {
            if (activeBlockId) {
              const currentBlock = blocks.find((b) => b.id === activeBlockId);
              if (currentBlock) {
                const currentLevel = currentBlock.properties?.multilevelLevel || 0;
                onUpdateBlock(activeBlockId, currentBlock.content, {
                  ...currentBlock.properties,
                  multilevelLevel: Math.min(2, currentLevel + 1),
                });
                if (currentBlock.type !== 'multilevel_list') {
                  onChangeBlockType(activeBlockId, 'multilevel_list');
                }
              }
            }
          }}
          onOutdent={() => {
            if (activeBlockId) {
              const currentBlock = blocks.find((b) => b.id === activeBlockId);
              if (currentBlock) {
                const currentLevel = currentBlock.properties?.multilevelLevel || 0;
                onUpdateBlock(activeBlockId, currentBlock.content, {
                  ...currentBlock.properties,
                  multilevelLevel: Math.max(0, currentLevel - 1),
                });
              }
            }
          }}
          onClearFormat={() => {
            if (activeBlockId) {
              const currentBlock = blocks.find((b) => b.id === activeBlockId);
              if (currentBlock) {
                onUpdateBlock(activeBlockId, currentBlock.content, {});
              }
            }
          }}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={onUndo}
          onRedo={onRedo}
        />
      </div>

      {/* 2. Main Writing Area (Spacious, White, Distraction-Free Open Canvas) */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 transition-all">
        <div
          className={`${
            isFullWidth ? 'max-w-5xl' : 'max-w-3xl'
          } mx-auto transition-all duration-200 ${
            layout.a4Simulation
              ? 'bg-white border border-slate-200/80 rounded-2xl p-10 sm:p-14 shadow-[0_8px_30px_rgba(15,23,42,0.06)]'
              : ''
          } ${fontClass}`}
        >
          {/* Optional Cover Banner */}
          {page.cover ? (
            <div className="relative group/cover h-40 sm:h-48 rounded-2xl overflow-hidden mb-6 -mx-4 sm:-mx-8">
              <div
                className="w-full h-full bg-cover bg-center"
                style={{
                  background: page.cover.startsWith('linear-gradient')
                    ? page.cover
                    : `url(${page.cover}) center/cover no-repeat`,
                }}
              />
              <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover/cover:opacity-100 transition-opacity bg-white/95 backdrop-blur-xs p-1 rounded-xl shadow-md border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const nextCover =
                      PRESET_COVERS[(PRESET_COVERS.indexOf(page.cover || '') + 1) % PRESET_COVERS.length];
                    onUpdatePageMetadata({ cover: nextCover });
                  }}
                  className="px-2 py-1 hover:bg-slate-100 rounded-lg text-slate-700 font-medium cursor-pointer"
                >
                  Change Style
                </button>
                <button
                  type="button"
                  onClick={() => onUpdatePageMetadata({ cover: undefined })}
                  className="p-1 hover:bg-red-50 text-red-600 rounded-lg cursor-pointer"
                  title="Remove cover"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-3 opacity-0 hover:opacity-100 transition-opacity text-xs text-slate-400 select-none">
              {!page.icon && (
                <button
                  type="button"
                  onClick={() => onUpdatePageMetadata({ icon: '📄' })}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <Smile className="w-3.5 h-3.5" /> Add icon
                </button>
              )}
              <button
                type="button"
                onClick={() => onUpdatePageMetadata({ cover: PRESET_COVERS[0] })}
                className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" /> Add cover
              </button>
            </div>
          )}

          {/* Optional Document Icon */}
          {page.icon && (
            <div className="relative inline-block mb-3">
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="text-3xl sm:text-4xl hover:scale-105 transition-transform p-1 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                {page.icon}
              </button>

              {showEmojiPicker && (
                <div className="absolute top-full left-0 mt-1 p-2 bg-white border border-slate-200 rounded-xl shadow-xl grid grid-cols-6 gap-1.5 z-30">
                  {EMOJI_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        onUpdatePageMetadata({ icon: emoji });
                        setShowEmojiPicker(false);
                      }}
                      className="w-8 h-8 flex items-center justify-center text-lg hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      onUpdatePageMetadata({ icon: undefined });
                      setShowEmojiPicker(false);
                    }}
                    className="col-span-6 text-[10px] text-red-500 hover:bg-red-50 py-1 rounded-lg"
                  >
                    Remove Icon
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Document Title (Large, Auto-resizing) */}
          <div className="mb-6">
            <textarea
              ref={titleInputRef}
              rows={1}
              value={page.title}
              onChange={(e) => onUpdatePageTitle(e.target.value)}
              placeholder="Untitled Document"
              className="w-full text-3xl sm:text-4xl font-bold text-[#0F172A] placeholder:text-slate-300 bg-transparent border-none focus:outline-none resize-none leading-tight"
            />
          </div>

          {/* Block-Based Content Area */}
          <div className="space-y-1 min-h-[300px]">
            {blocks.map((block, idx) => (
              <BlockRenderer
                key={block.id}
                block={block}
                index={idx}
                totalBlocks={blocks.length}
                isSelected={block.id === activeBlockId}
                onUpdateBlock={onUpdateBlock}
                onInsertBlockAfter={(afterId, type) => {
                  onInsertBlockAfter(afterId, type);
                  setActiveBlockId(afterId);
                }}
                onDeleteBlock={onDeleteBlock}
                onDuplicateBlock={onDuplicateBlock}
                onMoveBlock={onMoveBlock}
                onChangeBlockType={onChangeBlockType}
                onPasteLines={onPasteLines}
                onFocusBlock={(id) => setActiveBlockId(id)}
                onSlashTrigger={handleSlashTrigger}
                onOpenPdfModal={onOpenPdfModal}
                onOpenSubpage={onOpenSubpage}
              />
            ))}
          </div>

          {/* Quick Add Block Footer */}
          <div className="pt-8 pb-16 flex items-center gap-2 text-slate-300 hover:text-slate-500 transition-colors select-none">
            <button
              type="button"
              onClick={() => {
                const lastBlock = blocks[blocks.length - 1];
                if (lastBlock) {
                  onInsertBlockAfter(lastBlock.id, 'paragraph');
                }
              }}
              className="flex items-center gap-1.5 text-xs font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Click to add a block at bottom, or press Enter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Block Insertion Menu Modal / Popover */}
      <BlockInsertionMenu
        isOpen={insertionMenu.isOpen}
        onClose={() => setInsertionMenu({ isOpen: false, afterId: '' })}
        onSelectOption={(type, defaultProps) => {
          if (insertionMenu.afterId) {
            onInsertBlockAfter(insertionMenu.afterId, type, defaultProps);
          }
        }}
        position={insertionMenu.position}
        initialSearch={insertionMenu.search}
      />

      {/* Toast Notification */}
      {copiedToast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-xs px-3.5 py-2 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>Document content copied to clipboard</span>
        </div>
      )}
    </div>
  );
};
