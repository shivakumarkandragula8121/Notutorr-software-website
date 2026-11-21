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
  Code as CodeIcon,
  RefreshCw,
  PlusCircle,
  X,
  FileCheck,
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
}

export const BlockRenderer: React.FC<BlockRendererProps> = ({
  block,
  index,
  totalBlocks,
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
      inputRef.current.style.height = `${Math.max(24, inputRef.current.scrollHeight)}px`;
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [block.content]);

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
    if (p.fontSize === 'sm') classes.push('!text-xs sm:!text-sm');
    else if (p.fontSize === 'base') classes.push('!text-sm sm:!text-base');
    else if (p.fontSize === 'lg') classes.push('!text-base sm:!text-lg');
    else if (p.fontSize === 'xl') classes.push('!text-lg sm:!text-xl');
    else if (p.fontSize === '2xl') classes.push('!text-xl sm:!text-2xl');

    // Bold, Underline, Italic
    if (p.isBold) classes.push('!font-bold');
    if (p.isUnderline) classes.push('underline underline-offset-4 decoration-slate-400');
    if (p.isItalic) classes.push('italic');

    // Colour marker (highlighter)
    if (p.highlightColor === 'yellow') classes.push('bg-amber-100/90 text-amber-950 px-1 py-0.5 rounded shadow-2xs');
    else if (p.highlightColor === 'green') classes.push('bg-emerald-100/90 text-emerald-950 px-1 py-0.5 rounded shadow-2xs');
    else if (p.highlightColor === 'blue') classes.push('bg-sky-100/90 text-sky-950 px-1 py-0.5 rounded shadow-2xs');
    else if (p.highlightColor === 'pink') classes.push('bg-pink-100/90 text-pink-950 px-1 py-0.5 rounded shadow-2xs');
    else if (p.highlightColor === 'orange') classes.push('bg-orange-100/90 text-orange-950 px-1 py-0.5 rounded shadow-2xs');
    else if (p.highlightColor === 'purple') classes.push('bg-purple-100/90 text-purple-950 px-1 py-0.5 rounded shadow-2xs');

    if (p.textColor) classes.push(p.textColor);

    return classes.join(' ');
  };

  // Notion-style multi-line paste: splits text into line-by-line blocks
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedText = e.clipboardData.getData('text');
    if (pastedText && pastedText.includes('\n')) {
      const lines = pastedText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length > 1 && onPasteLines) {
        e.preventDefault();
        onPasteLines(block.id, lines);
      }
    }
  };

  // Handle keyboard navigation & block creation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // If inside a list/todo, preserve type
      if (block.type === 'todo_list') {
        onInsertBlockAfter(block.id, 'todo_list');
      } else if (block.type === 'bullet_list') {
        onInsertBlockAfter(block.id, 'bullet_list');
      } else if (block.type === 'numbered_list') {
        onInsertBlockAfter(block.id, 'numbered_list');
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

    // Check if user typed `/`
    if (newVal.endsWith('/') || newVal === '/') {
      if (inputRef.current) {
        const rect = inputRef.current.getBoundingClientRect();
        onSlashTrigger?.(rect, block.id);
      }
    }
  };

  // Image helpers
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onUpdateBlock(block.id, block.content || file.name, {
        ...block.properties,
        imageUrl: url,
        imageCaption: file.name,
      });
    }
  };

  // File upload helpers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf');
      onUpdateBlock(block.id, file.name, {
        ...block.properties,
        fileName: file.name,
        fileSize: file.size,
        fileMimeType: file.type,
        fileUrl: url,
        pdfUrl: isPdf ? url : undefined,
      });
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
    const newRows = tableData.rows.map((row, idx) => [
      ...row,
      idx === 0 ? `Column ${row.length + 1}` : '',
    ]);
    onUpdateBlock(block.id, block.content, {
      ...block.properties,
      tableData: { ...tableData, rows: newRows },
    });
  };

  const copyCodeToClipboard = () => {
    navigator.clipboard.writeText(block.content);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Render specific block content
  const renderBlockContent = () => {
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
            className={`w-full text-2xl sm:text-3xl font-bold text-[#0F172A] bg-transparent border-none focus:outline-none resize-none leading-tight placeholder:text-[#CBD5E1] ${getTypographyClasses()}`}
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
            className={`w-full text-xl sm:text-2xl font-semibold text-[#0F172A] bg-transparent border-none focus:outline-none resize-none leading-snug placeholder:text-[#CBD5E1] ${getTypographyClasses()}`}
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
            placeholder="Side Heading (H3)..."
            className={`w-full text-base sm:text-lg font-semibold text-[#173B70] bg-transparent border-none focus:outline-none resize-none leading-snug placeholder:text-[#CBD5E1] ${getTypographyClasses()}`}
          />
        );

      case 'bullet_list':
        return (
          <div className="flex items-start gap-2.5 w-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#334155] shrink-0 mt-2.5" />
            <textarea
              ref={inputRef}
              rows={1}
              value={block.content}
              onChange={(e) => handleContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={() => onFocusBlock?.(block.id)}
              placeholder="List item..."
              className={`w-full text-[14px] text-[#1E293B] bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-[#CBD5E1] ${getTypographyClasses()}`}
            />
          </div>
        );

      case 'numbered_list':
        return (
          <div className="flex items-start gap-2 w-full">
            <span className="text-xs font-semibold text-[#64748B] shrink-0 mt-1 select-none min-w-[18px]">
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
              placeholder="Step / point..."
              className={`w-full text-[14px] text-[#1E293B] bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-[#CBD5E1] ${getTypographyClasses()}`}
            />
          </div>
        );

      case 'todo_list':
        const isChecked = Boolean(block.properties?.checked);
        return (
          <div className="flex items-start gap-2.5 w-full">
            <input
              type="checkbox"
              checked={isChecked}
              onChange={(e) =>
                onUpdateBlock(block.id, block.content, {
                  ...block.properties,
                  checked: e.target.checked,
                })
              }
              className="w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-0 mt-1 cursor-pointer shrink-0"
            />
            <textarea
              ref={inputRef}
              rows={1}
              value={block.content}
              onChange={(e) => handleContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={() => onFocusBlock?.(block.id)}
              placeholder="To-do action item..."
              className={`w-full text-[14px] bg-transparent border-none focus:outline-none resize-none leading-relaxed transition-all placeholder:text-[#CBD5E1] ${
                isChecked ? 'line-through text-[#94A3B8]' : 'text-[#1E293B]'
              } ${getTypographyClasses()}`}
            />
          </div>
        );

      case 'toggle':
        const isOpen = block.properties?.isOpen !== false;
        return (
          <div className="w-full space-y-1.5 my-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateBlock(block.id, block.content, {
                    ...block.properties,
                    isOpen: !isOpen,
                  })
                }
                className="p-1 rounded-md hover:bg-[#EDF3FA] text-[#315F96] transition-colors cursor-pointer shrink-0"
                title={isOpen ? 'Collapse toggle' : 'Expand toggle'}
              >
                {isOpen ? (
                  <ChevronDown className="w-4 h-4 text-[#173B70]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#315F96]" />
                )}
              </button>
              <textarea
                ref={inputRef}
                rows={1}
                value={block.content}
                onChange={(e) => handleContentChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                onFocus={() => onFocusBlock?.(block.id)}
                placeholder="Toggle header (click arrow to open/collapse)..."
                className={`w-full text-sm font-semibold text-[#172033] bg-transparent border-none focus:outline-none resize-none placeholder:text-[#CBD5E1] ${getTypographyClasses()}`}
              />
            </div>
            {isOpen && (
              <div className="ml-7 pl-3 border-l-2 border-[#DCE4EC] py-1 text-xs text-[#475569]">
                <textarea
                  rows={2}
                  value={block.properties?.toggleContent || ''}
                  onChange={(e) =>
                    onUpdateBlock(block.id, block.content, {
                      ...block.properties,
                      toggleContent: e.target.value,
                    })
                  }
                  onFocus={() => onFocusBlock?.(block.id)}
                  placeholder="Type notes, sub-points, or explanations inside this toggle..."
                  className="w-full bg-transparent border-none focus:outline-none resize-none text-xs text-[#334155] placeholder:text-[#94A3B8] leading-relaxed"
                />
              </div>
            )}
          </div>
        );

      case 'quote':
        return (
          <div className="border-l-3 border-[#2563EB] pl-3 py-1 my-1 w-full bg-blue-50/20 rounded-r-md">
            <textarea
              ref={inputRef}
              rows={1}
              value={block.content}
              onChange={(e) => handleContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={() => onFocusBlock?.(block.id)}
              placeholder="Enter quote or key legal precedent..."
              className={`w-full text-sm italic font-serif text-[#334155] bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-[#CBD5E1] ${getTypographyClasses()}`}
            />
          </div>
        );

      case 'callout':
        return (
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] my-1 w-full text-sm">
            <span className="text-xl shrink-0 select-none">
              {block.properties?.calloutIcon || '💡'}
            </span>
            <div className="flex-1 min-w-0">
              <textarea
                ref={inputRef}
                rows={1}
                value={block.content}
                onChange={(e) => handleContentChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                onFocus={() => onFocusBlock?.(block.id)}
                placeholder="Callout note or key exam tip..."
                className={`w-full text-xs sm:text-sm text-[#1E3A8A] bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-[#93C5FD] ${getTypographyClasses()}`}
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
            ['Aspect / Dimension', 'Constitutional Basis', 'Mains Recommendation'],
            ['Federalism', 'Article 246 / 7th Schedule', 'Punchhi Commission 2010'],
            ['Electoral Reforms', 'Article 324', 'Law Commission 255th Report'],
          ],
        };

        return (
          <div className="w-full my-2 overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white">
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
                      <td
                        key={cIdx}
                        className="p-2 border-r border-[#E2E8F0] last:border-r-0 min-w-[130px]"
                      >
                        <input
                          type="text"
                          value={cell}
                          onChange={(e) => updateTableCell(rIdx, cIdx, e.target.value)}
                          placeholder={rIdx === 0 ? `Col ${cIdx + 1}` : '...'}
                          className="w-full bg-transparent border-none focus:outline-none text-xs text-[#1E293B] placeholder:text-[#CBD5E1]"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between p-1.5 bg-[#F8FAFC] border-t border-[#E2E8F0] text-[11px] text-[#64748B]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={addTableRow}
                  className="px-2 py-0.5 rounded hover:bg-white border border-transparent hover:border-[#CBD5E1] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3 h-3 text-[#2563EB]" />
                  Add Row
                </button>
                <button
                  type="button"
                  onClick={addTableColumn}
                  className="px-2 py-0.5 rounded hover:bg-white border border-transparent hover:border-[#CBD5E1] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3 h-3 text-[#2563EB]" />
                  Add Column
                </button>
              </div>
              <span className="text-[10px] text-[#94A3B8]">
                {tableData.rows.length} rows × {tableData.rows[0]?.length || 0} cols
              </span>
            </div>
          </div>
        );

      case 'image':
        const imgUrl = block.properties?.imageUrl;
        return (
          <div className="w-full my-2 space-y-1.5">
            {imgUrl ? (
              <div className="relative group/img rounded-xl overflow-hidden border border-[#E2E8F0] bg-slate-50">
                <img
                  src={imgUrl}
                  alt={block.properties?.imageCaption || 'Notebook graphic'}
                  className="w-full max-h-[460px] object-contain rounded-xl mx-auto"
                />
                <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover/img:opacity-100 transition-opacity bg-white/90 backdrop-blur-xs p-1 rounded-md shadow-xs">
                  <label className="p-1 hover:bg-[#F1F5F9] rounded text-[#64748B] hover:text-[#0F172A] cursor-pointer">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateBlock(block.id, '', { ...block.properties, imageUrl: undefined })
                    }
                    className="p-1 hover:bg-red-50 text-red-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 border-2 border-dashed border-[#CBD5E1] rounded-xl bg-[#F8FAFC] text-center hover:bg-slate-100/50 transition-colors">
                <ImageIcon className="w-8 h-8 text-[#94A3B8] mx-auto mb-2" />
                <p className="text-xs font-semibold text-[#334155] mb-1">
                  Upload UPSC diagram, mindmap or map
                </p>
                <p className="text-[11px] text-[#64748B] mb-3">PNG, JPG, WEBP up to 25MB</p>
                <div className="flex items-center justify-center gap-2">
                  <label className="px-3 py-1.5 bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-medium rounded-lg cursor-pointer shadow-2xs">
                    Choose Image File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}
            <input
              type="text"
              value={block.properties?.imageCaption || ''}
              onChange={(e) =>
                onUpdateBlock(block.id, block.content, {
                  ...block.properties,
                  imageCaption: e.target.value,
                })
              }
              placeholder="Add image caption or diagram source..."
              className="w-full text-[11px] text-center italic text-[#64748B] bg-transparent border-none focus:outline-none placeholder:text-[#CBD5E1]"
            />
          </div>
        );

      case 'pdf_embed':
        const pdfUrl = block.properties?.pdfUrl || block.properties?.fileUrl;
        return (
          <div className="w-full my-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] overflow-hidden shadow-xs">
            <div className="p-3 bg-white border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-5 h-5 text-red-500 shrink-0" />
                <span className="text-xs font-semibold text-[#0F172A] truncate">
                  {block.content || 'UPSC Official Document / Committee Report.pdf'}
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
                    className="p-1 rounded text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                    title="Fullscreen preview"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                )}
                {pdfUrl && (
                  <a
                    href={pdfUrl}
                    download={block.content || 'document.pdf'}
                    className="p-1 rounded text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                    title="Download original PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {pdfUrl ? (
              <div className="p-4 bg-slate-100 flex flex-col items-center justify-center min-h-[180px]">
                <div className="bg-white rounded-lg shadow-sm border border-[#E2E8F0] p-6 max-w-md w-full text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <h4 className="text-xs font-semibold text-[#0F172A] truncate">{block.content}</h4>
                  <p className="text-[11px] text-[#64748B]">
                    Interactive PDF embedded in preparation workspace
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenPdfModal?.(pdfUrl, block.content)}
                    className="mt-2 px-3 py-1.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg text-xs font-medium cursor-pointer shadow-2xs inline-flex items-center gap-1.5"
                  >
                    <Maximize2 className="w-3 h-3" />
                    Open PDF Reader
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center">
                <FileText className="w-8 h-8 text-red-400 mx-auto mb-2" />
                <p className="text-xs font-semibold text-[#1E293B] mb-2">
                  Attach or embed PDF report
                </p>
                <label className="px-3 py-1.5 bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-medium rounded-lg cursor-pointer shadow-2xs">
                  Select PDF Document
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>
        );

      case 'file':
        const fileAttachmentUrl = block.properties?.fileUrl;
        return (
          <div className="w-full my-1.5 p-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1] transition-all flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#2563EB] flex items-center justify-center shrink-0">
                <Paperclip className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0F172A] truncate">
                  {block.properties?.fileName || block.content || 'Study Resource Document'}
                </p>
                <p className="text-[11px] text-[#64748B]">
                  {block.properties?.fileSize
                    ? `${(block.properties.fileSize / (1024 * 1024)).toFixed(2)} MB`
                    : 'External Attachment'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {fileAttachmentUrl ? (
                <a
                  href={fileAttachmentUrl}
                  download={block.properties?.fileName || 'attachment'}
                  className="p-1.5 rounded-md hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] transition-colors"
                  title="Download File"
                >
                  <Download className="w-4 h-4" />
                </a>
              ) : (
                <label className="px-2.5 py-1 text-xs font-medium bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-md text-[#334155] cursor-pointer">
                  Upload
                  <input type="file" onChange={handleFileUpload} className="hidden" />
                </label>
              )}
            </div>
          </div>
        );

      case 'bookmark':
        const bmUrl = block.properties?.bookmarkUrl;
        return (
          <div className="w-full my-2 rounded-xl border border-[#E2E8F0] bg-white overflow-hidden hover:border-[#CBD5E1] transition-all shadow-2xs">
            {bmUrl ? (
              <a
                href={bmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col sm:flex-row items-stretch p-3.5 gap-3 group"
              >
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-[#2563EB] uppercase tracking-wider">
                      {block.properties?.bookmarkDomain || 'WEB LINK'}
                    </span>
                    <ExternalLink className="w-3 h-3 text-[#94A3B8] group-hover:text-[#2563EB] transition-colors" />
                  </div>
                  <h4 className="text-xs font-semibold text-[#0F172A] leading-snug group-hover:text-[#2563EB] transition-colors line-clamp-1">
                    {block.properties?.bookmarkTitle || block.content || bmUrl}
                  </h4>
                  <p className="text-[11px] text-[#64748B] line-clamp-2 leading-relaxed">
                    {block.properties?.bookmarkDescription || 'Official resource and analysis link'}
                  </p>
                  <span className="text-[10px] text-[#94A3B8] font-mono truncate block">
                    {bmUrl}
                  </span>
                </div>
              </a>
            ) : (
              <div className="p-3 space-y-2">
                <input
                  type="url"
                  placeholder="Paste URL (e.g. https://pib.gov.in/...) and press enter..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const url = (e.currentTarget as HTMLInputElement).value.trim();
                      if (url) {
                        try {
                          const parsed = new URL(url);
                          onUpdateBlock(block.id, url, {
                            ...block.properties,
                            bookmarkUrl: url,
                            bookmarkTitle: `${parsed.hostname} Resource`,
                            bookmarkDomain: parsed.hostname,
                            bookmarkDescription: 'Saved bookmark for UPSC preparation',
                          });
                        } catch {
                          onUpdateBlock(block.id, url, {
                            ...block.properties,
                            bookmarkUrl: url,
                            bookmarkTitle: url,
                            bookmarkDomain: 'Web Link',
                          });
                        }
                      }
                    }
                  }}
                  className="w-full text-xs p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            )}
          </div>
        );

      case 'code':
        return (
          <div className="w-full my-2 rounded-xl border border-[#1E293B] bg-[#0F172A] text-slate-100 overflow-hidden shadow-xs">
            <div className="flex items-center justify-between px-3 py-1.5 bg-[#1E293B]/60 border-b border-[#334155] text-xs">
              <span className="text-[11px] font-mono uppercase text-[#94A3B8]">
                {block.properties?.language || 'python'}
              </span>
              <button
                type="button"
                onClick={copyCodeToClipboard}
                className="flex items-center gap-1 text-[11px] text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
              >
                {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copiedCode ? 'Copied' : 'Copy'}
              </button>
            </div>
            <textarea
              ref={inputRef}
              rows={3}
              value={block.content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Paste code, schema or analytical scripts..."
              className="w-full p-3 font-mono text-xs text-emerald-300 bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-slate-600"
            />
          </div>
        );

      case 'equation':
        return (
          <div className="w-full my-2 p-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-2">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span className="font-semibold text-[#0F172A] flex items-center gap-1">
                <CodeIcon className="w-3.5 h-3.5 text-[#2563EB]" />
                Math / Economic Model Formula
              </span>
              <span className="text-[10px] font-mono text-[#94A3B8]">LaTeX Format</span>
            </div>
            <textarea
              ref={inputRef}
              rows={1}
              value={block.content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="e.g. GDP = C + I + G + (X - M) or \sigma = \sqrt{\frac{\sum (x_i - \mu)^2}{N}}"
              className="w-full font-mono text-xs p-2 rounded-lg bg-white border border-[#E2E8F0] focus:outline-none focus:border-[#2563EB] resize-none"
            />
            {block.content && (
              <div className="p-2.5 bg-white rounded-lg border border-[#E2E8F0] text-center font-serif text-sm text-[#0F172A] tracking-wider">
                {block.content}
              </div>
            )}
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
            placeholder="Type '/' for commands or start writing notes..."
            className={`w-full text-[14px] text-[#1E293B] bg-transparent border-none focus:outline-none resize-none leading-relaxed placeholder:text-[#CBD5E1] ${getTypographyClasses()}`}
          />
        );
    }
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative flex items-start group py-0.5"
    >
      {/* Notion-style Left Drag Handle & Insert Button */}
      <div
        className={`absolute -left-9 top-1 flex items-center gap-0.5 text-[#94A3B8] transition-opacity select-none ${
          isHovered || showMenu ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={() => onInsertBlockAfter(block.id)}
          className="p-1 rounded hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
          title="Add block below"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setShowMenu(!showMenu)}
          className="p-1 rounded hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
          title="Block options & convert"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Block Actions Menu Popover */}
      {showMenu && (
        <div
          ref={blockMenuRef}
          className="absolute -left-4 top-7 z-40 w-48 bg-white rounded-xl shadow-xl border border-[#E8EAF0] py-1 text-xs animate-in fade-in zoom-in-95 duration-100"
        >
          <div className="px-2.5 py-1 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">
            Actions
          </div>
          <button
            type="button"
            onClick={() => {
              onDuplicateBlock(block.id);
              setShowMenu(false);
            }}
            className="w-full px-2.5 py-1.5 text-left text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-[#64748B]" />
            Duplicate
          </button>
          <button
            type="button"
            disabled={index === 0}
            onClick={() => {
              onMoveBlock(block.id, 'up');
              setShowMenu(false);
            }}
            className="w-full px-2.5 py-1.5 text-left text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer disabled:opacity-40"
          >
            <ArrowUp className="w-3.5 h-3.5 text-[#64748B]" />
            Move Up
          </button>
          <button
            type="button"
            disabled={index === totalBlocks - 1}
            onClick={() => {
              onMoveBlock(block.id, 'down');
              setShowMenu(false);
            }}
            className="w-full px-2.5 py-1.5 text-left text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer disabled:opacity-40"
          >
            <ArrowDown className="w-3.5 h-3.5 text-[#64748B]" />
            Move Down
          </button>
          <button
            type="button"
            onClick={() => {
              onDeleteBlock(block.id);
              setShowMenu(false);
            }}
            className="w-full px-2.5 py-1.5 text-left text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Block
          </button>

          <div className="border-t border-[#E8EAF0] my-1" />
          <div className="px-2.5 py-1 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">
            Turn into
          </div>
          <div className="grid grid-cols-2 gap-0.5 px-1.5">
            <button
              type="button"
              onClick={() => {
                onChangeBlockType(block.id, 'paragraph');
                setShowMenu(false);
              }}
              className="p-1 text-left rounded text-[11px] hover:bg-[#F1F5F9] text-[#334155] cursor-pointer"
            >
              Paragraph
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeBlockType(block.id, 'heading_1');
                setShowMenu(false);
              }}
              className="p-1 text-left rounded text-[11px] hover:bg-[#F1F5F9] text-[#334155] cursor-pointer"
            >
              Heading 1
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeBlockType(block.id, 'heading_2');
                setShowMenu(false);
              }}
              className="p-1 text-left rounded text-[11px] hover:bg-[#F1F5F9] text-[#334155] cursor-pointer"
            >
              Heading 2
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeBlockType(block.id, 'bullet_list');
                setShowMenu(false);
              }}
              className="p-1 text-left rounded text-[11px] hover:bg-[#F1F5F9] text-[#334155] cursor-pointer"
            >
              Bullet List
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeBlockType(block.id, 'todo_list');
                setShowMenu(false);
              }}
              className="p-1 text-left rounded text-[11px] hover:bg-[#F1F5F9] text-[#334155] cursor-pointer"
            >
              To-do
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeBlockType(block.id, 'callout');
                setShowMenu(false);
              }}
              className="p-1 text-left rounded text-[11px] hover:bg-[#F1F5F9] text-[#334155] cursor-pointer"
            >
              Callout
            </button>
          </div>
        </div>
      )}

      {/* Main Block Content */}
      <div className="flex-1 min-w-0">{renderBlockContent()}</div>
    </div>
  );
};
