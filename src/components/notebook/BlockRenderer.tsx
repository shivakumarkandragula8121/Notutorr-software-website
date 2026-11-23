import React, { useState, useRef, useEffect } from 'react';
import {
  GripVertical,
  Plus,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Check,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  Download,
  FileText,
  Paperclip,
  Table as TableIcon,
  Maximize2,
  Image as ImageIcon,
  MoreHorizontal,
  Code2,
  RefreshCw,
  Columns2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link2,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { NotebookBlock, BlockType, TableData } from '../../types/notebook';

interface BlockRendererProps {
  block: NotebookBlock;
  index: number;
  totalBlocks: number;
  isSelected?: boolean;
  onUpdateBlock: (id: string, content: string, properties?: Record<string, any>) => void;
  onInsertBlockAfter: (afterId: string, type?: BlockType) => void;
  onDeleteBlock: (id: string) => void;
  onDuplicateBlock: (id: string) => void;
  onMoveBlock: (id: string, direction: 'up' | 'down') => void;
  onChangeBlockType: (id: string, newType: BlockType) => void;
  onFocusPreviousBlock?: (currentId: string) => void;
  onFocusNextBlock?: (currentId: string) => void;
  onOpenPdfModal?: (url: string, title: string) => void;
  onSlashTrigger?: (rect: DOMRect, blockId: string) => void;
  onPasteLines?: (currentBlockId: string, lines: string[]) => void;
  onFocusBlock?: (id: string) => void;
  onOpenSubpage?: (pageId: string) => void;
}

export const BlockRenderer: React.FC<BlockRendererProps> = ({
  block,
  index,
  totalBlocks,
  isSelected = false,
  onUpdateBlock,
  onInsertBlockAfter,
  onDeleteBlock,
  onDuplicateBlock,
  onMoveBlock,
  onChangeBlockType,
  onFocusPreviousBlock,
  onFocusNextBlock,
  onOpenPdfModal,
  onSlashTrigger,
  onPasteLines,
  onFocusBlock,
  onOpenSubpage,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const blockMenuRef = useRef<HTMLDivElement>(null);

  // Auto-resize textarea
  const adjustHeight = () => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.max(26, inputRef.current.scrollHeight)}px`;
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [block.content, block.properties]);

  // Click outside block menu
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (blockMenuRef.current && !blockMenuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  // Helper to compute custom typography & highlighter marker classes
  const getTypographyClasses = () => {
    const p = block.properties || {};
    const classes: string[] = [];

    // Font family
    if (p.fontFamily === 'serif') classes.push('font-serif');
    else if (p.fontFamily === 'mono') classes.push('font-mono');
    else if (p.fontFamily === 'sans') classes.push('font-sans');

    // Font size
    if (p.fontSize === 'sm') classes.push('!text-xs');
    else if (p.fontSize === 'base') classes.push('!text-sm');
    else if (p.fontSize === 'lg') classes.push('!text-base');
    else if (p.fontSize === 'xl') classes.push('!text-xl font-bold');
    else if (p.fontSize === '2xl') classes.push('!text-2xl font-bold');

    // Bold, Underline, Italic, Strikethrough
    if (p.isBold) classes.push('!font-bold');
    if (p.isUnderline) classes.push('underline underline-offset-4 decoration-slate-400');
    if (p.isItalic) classes.push('italic');
    if (p.isStrikethrough) classes.push('line-through');

    // Alignment
    if (p.alignment === 'center') classes.push('text-center');
    else if (p.alignment === 'right') classes.push('text-right');
    else if (p.alignment === 'justify') classes.push('text-justify');
    else classes.push('text-left');

    // Line spacing
    if (p.lineSpacing === '1.25') classes.push('leading-tight');
    else if (p.lineSpacing === '2.0') classes.push('leading-loose');
    else classes.push('leading-relaxed');

    // Highlighter
    if (p.highlightColor === 'yellow') classes.push('bg-amber-100 text-amber-950 px-1 py-0.5 rounded');
    else if (p.highlightColor === 'green') classes.push('bg-emerald-100 text-emerald-950 px-1 py-0.5 rounded');
    else if (p.highlightColor === 'blue') classes.push('bg-sky-100 text-sky-950 px-1 py-0.5 rounded');
    else if (p.highlightColor === 'pink') classes.push('bg-pink-100 text-pink-950 px-1 py-0.5 rounded');
    else if (p.highlightColor === 'orange') classes.push('bg-orange-100 text-orange-950 px-1 py-0.5 rounded');
    else if (p.highlightColor === 'purple') classes.push('bg-purple-100 text-purple-950 px-1 py-0.5 rounded');

    return classes.join(' ');
  };

  // Multi-line paste
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    // If pasting image directly from clipboard
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          const reader = new FileReader();
          reader.onload = () => {
            onUpdateBlock(block.id, '', {
              ...block.properties,
              imageUrl: reader.result as string,
              imageCaption: 'Pasted image',
              imageAlign: 'center',
              imageWidth: 100,
            });
            onChangeBlockType(block.id, 'image');
          };
          reader.readAsDataURL(file);
          return;
        }
      }
    }

    const pastedText = e.clipboardData.getData('text');
    if (pastedText && pastedText.includes('\n')) {
      const lines = pastedText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length > 1 && onPasteLines) {
        e.preventDefault();
        onPasteLines(block.id, lines);
      }
    }
  };

  // Keyboard navigation & block creation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (block.type === 'todo_list') {
        onInsertBlockAfter(block.id, 'todo_list');
      } else if (block.type === 'bullet_list') {
        onInsertBlockAfter(block.id, 'bullet_list');
      } else if (block.type === 'numbered_list') {
        onInsertBlockAfter(block.id, 'numbered_list');
      } else if (block.type === 'multilevel_list') {
        onInsertBlockAfter(block.id, 'multilevel_list');
      } else {
        onInsertBlockAfter(block.id, 'paragraph');
      }
    } else if (e.key === 'Backspace' && block.content === '' && totalBlocks > 1) {
      e.preventDefault();
      onDeleteBlock(block.id);
      onFocusPreviousBlock?.(block.id);
    } else if (e.key === 'ArrowUp' && inputRef.current && inputRef.current.selectionStart === 0) {
      onFocusPreviousBlock?.(block.id);
    } else if (
      e.key === 'ArrowDown' &&
      inputRef.current &&
      inputRef.current.selectionStart === block.content.length
    ) {
      onFocusNextBlock?.(block.id);
    }
  };

  const handleContentChange = (newVal: string) => {
    onUpdateBlock(block.id, newVal, block.properties);
    if (newVal.endsWith('/') || newVal === '/') {
      if (inputRef.current) {
        const rect = inputRef.current.getBoundingClientRect();
        onSlashTrigger?.(rect, block.id);
      }
    }
  };

  // Image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        onUpdateBlock(block.id, '', {
          ...block.properties,
          imageUrl: reader.result as string,
          imageCaption: file.name,
          imageAlign: 'center',
          imageWidth: 100,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Table operations
  const updateTableCell = (rowIndex: number, colIndex: number, text: string) => {
    const tableData: TableData = block.properties?.tableData || {
      hasHeaderRow: true,
      rows: [
        ['Column 1', 'Column 2'],
        ['Data 1', 'Data 2'],
      ],
    };
    const newRows = tableData.rows.map((row, rIdx) => {
      if (rIdx !== rowIndex) return row;
      const newRow = [...row];
      newRow[colIndex] = text;
      return newRow;
    });
    onUpdateBlock(block.id, block.content, {
      ...block.properties,
      tableData: { ...tableData, rows: newRows },
    });
  };

  const addTableRow = () => {
    const tableData: TableData = block.properties?.tableData || {
      hasHeaderRow: true,
      rows: [['Column 1'], ['Data 1']],
    };
    const colCount = tableData.rows[0]?.length || 2;
    const newRow = Array(colCount).fill('');
    onUpdateBlock(block.id, block.content, {
      ...block.properties,
      tableData: { ...tableData, rows: [...tableData.rows, newRow] },
    });
  };

  const addTableColumn = () => {
    const tableData: TableData = block.properties?.tableData || {
      hasHeaderRow: true,
      rows: [['Header 1'], ['Row 1']],
    };
    const newRows = tableData.rows.map((r, i) => [...r, i === 0 ? `Col ${r.length + 1}` : '']);
    onUpdateBlock(block.id, block.content, {
      ...block.properties,
      tableData: { ...tableData, rows: newRows },
    });
  };

  // Render block content by type
  const renderContent = () => {
    const styleProps = block.properties?.textColor ? { color: block.properties.textColor } : undefined;

    switch (block.type) {
      case 'heading_1':
        return (
          <textarea
            ref={inputRef}
            rows={1}
            value={block.content}
            onChange={(e) => handleContentChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onFocus={() => onFocusBlock?.(block.id)}
            placeholder="Heading 1"
            style={styleProps}
            className={`w-full text-2xl font-bold text-[#0F172A] bg-transparent border-none focus:outline-none resize-none leading-tight placeholder:text-slate-300 ${getTypographyClasses()}`}
          />
        );

      case 'heading_2':
        return (
          <textarea
            ref={inputRef}
            rows={1}
            value={block.content}
            onChange={(e) => handleContentChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onFocus={() => onFocusBlock?.(block.id)}
            placeholder="Heading 2"
            style={styleProps}
            className={`w-full text-lg font-bold text-[#1E293B] bg-transparent border-none focus:outline-none resize-none leading-snug placeholder:text-slate-300 ${getTypographyClasses()}`}
          />
        );

      case 'heading_3':
        return (
          <textarea
            ref={inputRef}
            rows={1}
            value={block.content}
            onChange={(e) => handleContentChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onFocus={() => onFocusBlock?.(block.id)}
            placeholder="Heading 3"
            style={styleProps}
            className={`w-full text-base font-semibold text-[#334155] bg-transparent border-none focus:outline-none resize-none leading-normal placeholder:text-slate-300 ${getTypographyClasses()}`}
          />
        );

      case 'bullet_list':
        return (
          <div className="flex items-start gap-2.5 w-full">
            <span className="text-slate-400 text-sm select-none mt-0.5">•</span>
            <textarea
              ref={inputRef}
              rows={1}
              value={block.content}
              onChange={(e) => handleContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={() => onFocusBlock?.(block.id)}
              placeholder="List item..."
              style={styleProps}
              className={`flex-1 text-sm text-[#1E293B] bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-300 ${getTypographyClasses()}`}
            />
          </div>
        );

      case 'numbered_list':
        return (
          <div className="flex items-start gap-2.5 w-full">
            <span className="text-slate-400 text-xs font-mono select-none mt-1 min-w-[18px]">
              {index + 1}.
            </span>
            <textarea
              ref={inputRef}
              rows={1}
              value={block.content}
              onChange={(e) => handleContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={() => onFocusBlock?.(block.id)}
              placeholder="Numbered item..."
              style={styleProps}
              className={`flex-1 text-sm text-[#1E293B] bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-300 ${getTypographyClasses()}`}
            />
          </div>
        );

      case 'multilevel_list':
        const level = block.properties?.multilevelLevel || 1;
        const indentClass = level === 2 ? 'pl-8' : level === 1 ? 'pl-4' : 'pl-0';
        const marker = level === 2 ? '▪' : level === 1 ? '◦' : '•';
        return (
          <div className={`flex items-start gap-2.5 w-full ${indentClass}`}>
            <span className="text-slate-400 text-xs select-none mt-1">{marker}</span>
            <textarea
              ref={inputRef}
              rows={1}
              value={block.content}
              onChange={(e) => handleContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={() => onFocusBlock?.(block.id)}
              placeholder="Outline item..."
              style={styleProps}
              className={`flex-1 text-sm text-[#1E293B] bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-300 ${getTypographyClasses()}`}
            />
          </div>
        );

      case 'todo_list':
        const isChecked = block.properties?.checked || false;
        return (
          <div className="flex items-start gap-2.5 w-full">
            <button
              type="button"
              onClick={() =>
                onUpdateBlock(block.id, block.content, {
                  ...block.properties,
                  checked: !isChecked,
                })
              }
              className={`w-4 h-4 rounded border mt-1 flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                isChecked ? 'bg-[#2563EB] border-[#2563EB] text-white' : 'border-slate-300 bg-white hover:border-slate-400'
              }`}
            >
              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
            </button>
            <textarea
              ref={inputRef}
              rows={1}
              value={block.content}
              onChange={(e) => handleContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={() => onFocusBlock?.(block.id)}
              placeholder="To-do item..."
              style={styleProps}
              className={`flex-1 text-sm bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-300 ${
                isChecked ? 'line-through text-slate-400' : 'text-[#1E293B]'
              } ${getTypographyClasses()}`}
            />
          </div>
        );

      case 'toggle':
        const isOpen = block.properties?.isOpen !== false;
        return (
          <div className="w-full space-y-1">
            <div className="flex items-start gap-1.5 w-full">
              <button
                type="button"
                onClick={() =>
                  onUpdateBlock(block.id, block.content, {
                    ...block.properties,
                    isOpen: !isOpen,
                  })
                }
                className="p-0.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 mt-0.5 cursor-pointer"
              >
                {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
              <textarea
                ref={inputRef}
                rows={1}
                value={block.content}
                onChange={(e) => handleContentChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                onFocus={() => onFocusBlock?.(block.id)}
                placeholder="Toggle header..."
                style={styleProps}
                className={`flex-1 text-sm font-semibold text-[#1E293B] bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-300 ${getTypographyClasses()}`}
              />
            </div>
            {isOpen && (
              <div className="pl-6 border-l-2 border-slate-200 ml-2">
                <textarea
                  rows={2}
                  value={block.properties?.toggleContent || ''}
                  onChange={(e) =>
                    onUpdateBlock(block.id, block.content, {
                      ...block.properties,
                      toggleContent: e.target.value,
                    })
                  }
                  placeholder="Hidden toggle content (click arrow to collapse)..."
                  className="w-full text-xs sm:text-sm text-slate-600 bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-300"
                />
              </div>
            )}
          </div>
        );

      case 'subpage':
        return (
          <div
            onClick={() => onOpenSubpage?.(block.properties?.subpageId || '')}
            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors flex items-center justify-between cursor-pointer group shadow-2xs"
          >
            <div className="flex items-center gap-2.5">
              <span className="text-lg">📄</span>
              <span className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-[#2563EB]">
                {block.properties?.subpageTitle || block.content || 'Untitled Subpage'}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB]" />
          </div>
        );

      case 'quote':
        return (
          <div className="pl-4 border-l-3 border-[#2563EB] my-1 w-full">
            <textarea
              ref={inputRef}
              rows={1}
              value={block.content}
              onChange={(e) => handleContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={() => onFocusBlock?.(block.id)}
              placeholder="Enter quote or key insight..."
              style={styleProps}
              className={`w-full text-sm italic font-serif text-[#334155] bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-300 ${getTypographyClasses()}`}
            />
          </div>
        );

      case 'callout':
        const bg = block.properties?.calloutBg || 'amber';
        const bgClass =
          bg === 'blue'
            ? 'bg-blue-50/70 border-blue-200 text-blue-900'
            : bg === 'green'
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
            : bg === 'purple'
            ? 'bg-purple-50/70 border-purple-200 text-purple-900'
            : 'bg-amber-50/70 border-amber-200 text-amber-900';

        return (
          <div className={`flex items-start gap-3 p-3.5 rounded-xl border my-1 w-full text-sm ${bgClass}`}>
            <span className="text-xl shrink-0 select-none">{block.properties?.calloutIcon || '💡'}</span>
            <div className="flex-1 min-w-0">
              <textarea
                ref={inputRef}
                rows={1}
                value={block.content}
                onChange={(e) => handleContentChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                onFocus={() => onFocusBlock?.(block.id)}
                placeholder="Callout note or key point..."
                className={`w-full text-xs sm:text-sm bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-amber-400/80 ${getTypographyClasses()}`}
              />
            </div>
          </div>
        );

      case 'divider':
        return (
          <div className="py-3 w-full group/div cursor-pointer">
            <hr className="border-t border-[#E2E8F0] group-hover/div:border-[#2563EB] transition-colors" />
          </div>
        );

      case 'table':
        const tableData: TableData = block.properties?.tableData || {
          hasHeaderRow: true,
          rows: [
            ['Column 1', 'Column 2'],
            ['Row 1', 'Data 1'],
          ],
        };

        return (
          <div className="w-full my-2 overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white shadow-2xs">
            <table className="w-full text-xs border-collapse">
              <tbody>
                {tableData.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={
                      rIdx === 0 && tableData.hasHeaderRow
                        ? 'bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#0F172A]'
                        : 'border-b border-[#E2E8F0] last:border-b-0 hover:bg-[#F8FAFC]/50'
                    }
                  >
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="p-2 border-r border-[#E2E8F0] last:border-r-0 min-w-[130px]">
                        <input
                          type="text"
                          value={cell}
                          onChange={(e) => updateTableCell(rIdx, cIdx, e.target.value)}
                          placeholder={rIdx === 0 ? `Col ${cIdx + 1}` : '...'}
                          className="w-full bg-transparent border-none focus:outline-none text-xs text-[#1E293B] placeholder:text-slate-300"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between p-2 bg-[#F8FAFC] border-t border-[#E2E8F0] text-[11px] text-[#64748B]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={addTableRow}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-slate-700 text-xs font-medium cursor-pointer shadow-2xs flex items-center gap-1"
                >
                  <Plus className="w-3 h-3 text-[#2563EB]" /> Add Row
                </button>
                <button
                  type="button"
                  onClick={addTableColumn}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-slate-700 text-xs font-medium cursor-pointer shadow-2xs flex items-center gap-1"
                >
                  <Plus className="w-3 h-3 text-[#2563EB]" /> Add Column
                </button>
              </div>
              <span className="text-[10px] text-slate-400">
                {tableData.rows.length} rows × {tableData.rows[0]?.length || 0} cols
              </span>
            </div>
          </div>
        );

      case 'image':
        const imgUrl = block.properties?.imageUrl;
        const widthPercent = block.properties?.imageWidth || 100;
        const align = block.properties?.imageAlign || 'center';
        const alignClass =
          align === 'left' ? 'mr-auto' : align === 'right' ? 'ml-auto' : 'mx-auto';

        return (
          <div className="w-full my-3 space-y-2">
            {imgUrl ? (
              <div
                style={{ width: `${widthPercent}%` }}
                className={`relative group/img rounded-xl overflow-hidden border border-slate-200 bg-slate-50 transition-all ${alignClass}`}
              >
                <img
                  src={imgUrl}
                  alt={block.properties?.imageCaption || 'Uploaded image'}
                  className="w-full max-h-[500px] object-contain rounded-xl"
                />

                {/* Floating Image Controls (Section 6) */}
                <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover/img:opacity-100 transition-opacity bg-white/95 backdrop-blur-xs p-1 rounded-xl shadow-md border border-slate-200 text-xs z-10">
                  {/* Resize presets */}
                  <div className="flex items-center gap-0.5 pr-1 border-r border-slate-200">
                    {[25, 50, 75, 100].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() =>
                          onUpdateBlock(block.id, block.content, {
                            ...block.properties,
                            imageWidth: pct,
                          })
                        }
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                          widthPercent === pct ? 'bg-[#2563EB] text-white' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>

                  {/* Alignment presets */}
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateBlock(block.id, block.content, {
                        ...block.properties,
                        imageAlign: 'left',
                      })
                    }
                    title="Align Left"
                    className={`p-1 rounded cursor-pointer ${
                      align === 'left' ? 'text-[#2563EB] bg-blue-50' : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateBlock(block.id, block.content, {
                        ...block.properties,
                        imageAlign: 'center',
                      })
                    }
                    title="Align Center"
                    className={`p-1 rounded cursor-pointer ${
                      align === 'center' ? 'text-[#2563EB] bg-blue-50' : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <AlignCenter className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateBlock(block.id, block.content, {
                        ...block.properties,
                        imageAlign: 'right',
                      })
                    }
                    title="Align Right"
                    className={`p-1 rounded cursor-pointer ${
                      align === 'right' ? 'text-[#2563EB] bg-blue-50' : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <AlignRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="h-3 w-px bg-slate-200" />

                  {/* Replace */}
                  <label
                    title="Replace Image"
                    className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => onDeleteBlock(block.id)}
                    title="Delete Image"
                    className="p-1 hover:bg-red-50 text-red-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 border-2 border-dashed border-slate-300 rounded-2xl bg-[#F8FAFC] text-center hover:bg-slate-100/50 transition-colors">
                <ImageIcon className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-700 mb-1">
                  Insert Image into Canvas
                </p>
                <p className="text-[11px] text-slate-400 mb-3">
                  Upload file, paste directly from clipboard, or drag and drop
                </p>
                <label className="inline-flex items-center px-3.5 py-1.5 bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer shadow-xs">
                  Choose Image
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            )}

            {/* Caption */}
            <input
              type="text"
              value={block.properties?.imageCaption || ''}
              onChange={(e) =>
                onUpdateBlock(block.id, block.content, {
                  ...block.properties,
                  imageCaption: e.target.value,
                })
              }
              placeholder="Add image caption..."
              className="w-full text-xs text-center italic text-slate-500 bg-transparent border-none focus:outline-none placeholder:text-slate-300"
            />
          </div>
        );

      case 'docx_preview':
        const docxUrl = block.properties?.fileUrl;
        return (
          <div className="w-full my-2.5 p-3.5 rounded-xl border border-blue-200 bg-blue-50/40 flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                W
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-800 truncate">
                  {block.content || block.properties?.fileName || 'Document.docx'}
                </div>
                <div className="text-[11px] text-slate-500">
                  Microsoft Word Document · {Math.round((block.properties?.fileSize || 0) / 1024)} KB
                </div>
              </div>
            </div>
            {docxUrl && (
              <a
                href={docxUrl}
                download={block.properties?.fileName || 'Document.docx'}
                className="px-3 py-1 bg-white border border-blue-300 hover:bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </a>
            )}
          </div>
        );

      case 'pdf_embed':
        const pdfUrl = block.properties?.pdfUrl || block.properties?.fileUrl;
        return (
          <div className="w-full my-2.5 rounded-xl border border-slate-300 bg-[#F8FAFC] overflow-hidden shadow-2xs">
            <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-5 h-5 text-red-500 shrink-0" />
                <span className="text-xs font-semibold text-slate-800 truncate">
                  {block.content || 'Document.pdf'}
                </span>
                <span className="text-[10px] bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.2 rounded font-mono">
                  PDF
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {pdfUrl && (
                  <button
                    type="button"
                    onClick={() => onOpenPdfModal?.(pdfUrl, block.content)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                    title="Fullscreen preview"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                )}
                {pdfUrl && (
                  <a
                    href={pdfUrl}
                    download={block.content || 'document.pdf'}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                    title="Download PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
            {pdfUrl && (
              <div className="w-full h-80 bg-slate-100">
                <iframe src={pdfUrl} title={block.content} className="w-full h-full border-none" />
              </div>
            )}
          </div>
        );

      case 'file':
        const fileUrl = block.properties?.fileUrl;
        return (
          <div className="w-full my-2 p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <Paperclip className="w-4 h-4 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-800 truncate">
                  {block.content || block.properties?.fileName || 'Attachment'}
                </div>
                <div className="text-[10px] text-slate-400">
                  File attachment · {Math.round((block.properties?.fileSize || 0) / 1024)} KB
                </div>
              </div>
            </div>
            {fileUrl && (
              <a
                href={fileUrl}
                download={block.content || 'attachment'}
                className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg"
              >
                <Download className="w-4 h-4" />
              </a>
            )}
          </div>
        );

      case 'bookmark':
        const bmUrl = block.properties?.bookmarkUrl || block.content;
        return (
          <div className="w-full my-2 p-3 rounded-xl border border-slate-200 bg-white hover:border-blue-400 transition-colors shadow-2xs">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 truncate">
                <Link2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span className="truncate">{block.properties?.bookmarkTitle || bmUrl || 'Web Bookmark'}</span>
              </div>
              {bmUrl && (
                <a
                  href={bmUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#2563EB] hover:text-blue-800 p-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <input
              type="url"
              value={bmUrl || ''}
              onChange={(e) =>
                onUpdateBlock(block.id, e.target.value, {
                  ...block.properties,
                  bookmarkUrl: e.target.value,
                })
              }
              placeholder="https://example.com"
              className="w-full text-xs text-slate-500 bg-transparent border-none focus:outline-none placeholder:text-slate-300 font-mono"
            />
          </div>
        );

      case 'code':
        return (
          <div className="w-full my-2 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xs">
            <div className="flex items-center justify-between px-3 py-1.5 bg-slate-950 border-b border-slate-800 text-[11px] text-slate-400">
              <span className="font-mono text-slate-300 font-semibold">
                {block.properties?.language || 'code'}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(block.content);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2000);
                }}
                className="flex items-center gap-1 hover:text-white cursor-pointer"
              >
                {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <textarea
              ref={inputRef}
              rows={3}
              value={block.content}
              onChange={(e) => handleContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={() => onFocusBlock?.(block.id)}
              placeholder="// Type or paste code snippet..."
              className="w-full p-3 font-mono text-xs text-emerald-400 bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-600"
            />
          </div>
        );

      case 'columns':
        const cols = block.properties?.columnsData || {
          col1: 'Left column content...',
          col2: 'Right column content...',
        };
        return (
          <div className="grid grid-cols-2 gap-4 my-3 w-full">
            <div className="p-3 rounded-xl border border-slate-200 bg-white shadow-2xs">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Column 1
              </div>
              <textarea
                rows={3}
                value={cols.col1}
                onChange={(e) =>
                  onUpdateBlock(block.id, block.content, {
                    ...block.properties,
                    columnsData: { ...cols, col1: e.target.value },
                  })
                }
                placeholder="Column 1 content..."
                className="w-full text-xs sm:text-sm text-slate-700 bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-300"
              />
            </div>
            <div className="p-3 rounded-xl border border-slate-200 bg-white shadow-2xs">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Column 2
              </div>
              <textarea
                rows={3}
                value={cols.col2}
                onChange={(e) =>
                  onUpdateBlock(block.id, block.content, {
                    ...block.properties,
                    columnsData: { ...cols, col2: e.target.value },
                  })
                }
                placeholder="Column 2 content..."
                className="w-full text-xs sm:text-sm text-slate-700 bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-300"
              />
            </div>
          </div>
        );

      case 'paragraph':
      default:
        return (
          <textarea
            ref={inputRef}
            rows={1}
            value={block.content}
            onChange={(e) => handleContentChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onFocus={() => onFocusBlock?.(block.id)}
            placeholder={
              totalBlocks === 1 && !block.content
                ? "Type '/' for commands or click '+' on the left to insert blocks..."
                : 'Write your notes or thoughts...'
            }
            style={styleProps}
            className={`w-full text-sm sm:text-base text-[#1E293B] bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-300 ${getTypographyClasses()}`}
          />
        );
    }
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative flex items-start gap-1 py-1 rounded-lg transition-colors ${
        isSelected ? 'bg-blue-50/30' : ''
      }`}
    >
      {/* Left Gutter: + Insertion Button & ⠿ Drag Handle */}
      <div
        className={`flex items-center gap-0.5 mt-0.5 shrink-0 transition-opacity select-none ${
          isHovered || showMenu ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={() => onInsertBlockAfter(block.id, 'paragraph')}
          title="Add block below"
          className="p-1 rounded hover:bg-slate-200/80 text-slate-400 hover:text-slate-700 cursor-pointer transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>

        <div className="relative" ref={blockMenuRef}>
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            title="Block options & drag handle"
            className="p-1 rounded hover:bg-slate-200/80 text-slate-400 hover:text-slate-700 cursor-grab active:cursor-grabbing transition-colors"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </button>

          {/* Block Options Popover */}
          {showMenu && (
            <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-xl p-1 z-40 text-xs text-slate-700 animate-in fade-in zoom-in-95 duration-100">
              <button
                type="button"
                onClick={() => {
                  onDeleteBlock(block.id);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
              <button
                type="button"
                onClick={() => {
                  onDuplicateBlock(block.id);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> Duplicate
              </button>

              <div className="h-px bg-slate-100 my-1" />

              <div className="px-2 py-0.5 text-[10px] font-bold text-slate-400 uppercase">
                Move Block
              </div>
              <button
                type="button"
                disabled={index === 0}
                onClick={() => {
                  onMoveBlock(block.id, 'up');
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1 rounded-lg hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" /> Move Up
              </button>
              <button
                type="button"
                disabled={index === totalBlocks - 1}
                onClick={() => {
                  onMoveBlock(block.id, 'down');
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1 rounded-lg hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" /> Move Down
              </button>

              <div className="h-px bg-slate-100 my-1" />

              <div className="px-2 py-0.5 text-[10px] font-bold text-slate-400 uppercase">
                Turn Into
              </div>
              <button
                type="button"
                onClick={() => {
                  onChangeBlockType(block.id, 'paragraph');
                  setShowMenu(false);
                }}
                className="w-full text-left px-2.5 py-1 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Text
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeBlockType(block.id, 'heading_1');
                  setShowMenu(false);
                }}
                className="w-full text-left px-2.5 py-1 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Heading 1
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeBlockType(block.id, 'heading_2');
                  setShowMenu(false);
                }}
                className="w-full text-left px-2.5 py-1 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Heading 2
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeBlockType(block.id, 'bullet_list');
                  setShowMenu(false);
                }}
                className="w-full text-left px-2.5 py-1 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Bullet List
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeBlockType(block.id, 'todo_list');
                  setShowMenu(false);
                }}
                className="w-full text-left px-2.5 py-1 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                To-do List
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeBlockType(block.id, 'callout');
                  setShowMenu(false);
                }}
                className="w-full text-left px-2.5 py-1 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Callout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Render */}
      <div className="flex-1 min-w-0">{renderContent()}</div>
    </div>
  );
};
