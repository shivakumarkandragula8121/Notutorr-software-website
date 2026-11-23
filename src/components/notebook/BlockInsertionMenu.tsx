import React, { useState, useEffect, useRef } from 'react';
import {
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListTree,
  CheckSquare,
  ChevronRight,
  FilePlus,
  Minus,
  Table as TableIcon,
  Image as ImageIcon,
  Link2,
  FileText,
  FileUp,
  Paperclip,
  Code2,
  Columns2,
  Quote,
  Lightbulb,
  Search,
  AlignLeft,
} from 'lucide-react';
import { BlockType, BlockProperties } from '../../types/notebook';

export interface InsertionBlockOption {
  type: BlockType;
  title: string;
  subtitle: string;
  category: 'Basic' | 'Media and Files' | 'Layout';
  icon: React.ComponentType<{ className?: string }>;
  defaultProperties?: BlockProperties;
  keywords: string;
}

export const INSERTION_BLOCK_OPTIONS: InsertionBlockOption[] = [
  // --- BASIC ---
  {
    type: 'paragraph',
    title: 'Text',
    subtitle: 'Plain text paragraph for standard notes and analysis',
    category: 'Basic',
    icon: Type,
    keywords: 'text paragraph p normal font regular',
  },
  {
    type: 'heading_1',
    title: 'Heading',
    subtitle: 'Large section heading for major themes and chapters',
    category: 'Basic',
    icon: Heading1,
    defaultProperties: { level: 1 },
    keywords: 'heading h1 title section large major',
  },
  {
    type: 'heading_2',
    title: 'Side heading (H2)',
    subtitle: 'Medium heading for sub-sections and topic themes',
    category: 'Basic',
    icon: Heading2,
    defaultProperties: { level: 2 },
    keywords: 'side heading h2 medium subtitle',
  },
  {
    type: 'heading_3',
    title: 'Side heading (H3)',
    subtitle: 'Small sub-heading for analytical points and case facts',
    category: 'Basic',
    icon: Heading3,
    defaultProperties: { level: 3 },
    keywords: 'heading h3 small sub point',
  },
  {
    type: 'bullet_list',
    title: 'Bullet list',
    subtitle: 'Unordered list with clean circular bullets',
    category: 'Basic',
    icon: List,
    keywords: 'bullet list unordered points ul',
  },
  {
    type: 'numbered_list',
    title: 'Numbered list',
    subtitle: 'Ordered list with sequential numbers',
    category: 'Basic',
    icon: ListOrdered,
    keywords: 'numbered list ordered sequence ol 123',
  },
  {
    type: 'multilevel_list',
    title: 'Multilevel list',
    subtitle: 'Hierarchical outline list with nested indentation',
    category: 'Basic',
    icon: ListTree,
    defaultProperties: { multilevelLevel: 1 },
    keywords: 'multilevel list outline tree indent hierarchy',
  },
  {
    type: 'todo_list',
    title: 'To-do list',
    subtitle: 'Checkable task list item for study targets',
    category: 'Basic',
    icon: CheckSquare,
    defaultProperties: { checked: false },
    keywords: 'todo list task check box checkbox',
  },
  {
    type: 'toggle',
    title: 'Toggle list',
    subtitle: 'Collapsible accordion block for self-testing and recall',
    category: 'Basic',
    icon: ChevronRight,
    defaultProperties: { isOpen: true, toggleContent: '' },
    keywords: 'toggle list accordion collapse expand recall',
  },
  {
    type: 'subpage',
    title: 'New page',
    subtitle: 'Embed a nested child document link within this page',
    category: 'Basic',
    icon: FilePlus,
    defaultProperties: { subpageTitle: 'Untitled Subpage' },
    keywords: 'new page subpage child document nested link',
  },
  {
    type: 'divider',
    title: 'Divider',
    subtitle: 'Clean subtle horizontal line to separate sections',
    category: 'Basic',
    icon: Minus,
    keywords: 'divider hr horizontal line rule separator break',
  },
  {
    type: 'table',
    title: 'Table',
    subtitle: 'Interactive tabular grid with customizable rows and columns',
    category: 'Basic',
    icon: TableIcon,
    defaultProperties: {
      tableData: {
        rows: [
          ['Feature / Dimension', 'Significance', 'Key Example'],
          ['Constitutional Basis', 'Direct mandate', 'Article 21'],
          ['Judicial Precedent', 'Harmonious construction', 'Kesavananda Bharati'],
        ],
        hasHeaderRow: true,
      },
    },
    keywords: 'table grid data rows columns spreadsheet comparison',
  },

  // --- MEDIA AND FILES ---
  {
    type: 'image',
    title: 'Image',
    subtitle: 'Upload, paste from clipboard, or link an image',
    category: 'Media and Files',
    icon: ImageIcon,
    defaultProperties: { imageAlign: 'center', imageWidth: 100, imageWrap: 'break' },
    keywords: 'image picture photo graphic upload diagram map screenshot',
  },
  {
    type: 'bookmark',
    title: 'URL / Link',
    subtitle: 'Visual web bookmark card with link metadata preview',
    category: 'Media and Files',
    icon: Link2,
    defaultProperties: { bookmarkUrl: 'https://' },
    keywords: 'url link bookmark web page article source website',
  },
  {
    type: 'docx_preview',
    title: 'Word document',
    subtitle: 'Embed a Microsoft Word (.docx) document preview or resource',
    category: 'Media and Files',
    icon: FileText,
    defaultProperties: { fileName: 'Document.docx' },
    keywords: 'word docx doc microsoft office document paper',
  },
  {
    type: 'pdf_embed',
    title: 'PDF document',
    subtitle: 'Embed an interactive PDF viewer directly into the canvas',
    category: 'Media and Files',
    icon: FileUp,
    defaultProperties: { fileName: 'Document.pdf' },
    keywords: 'pdf reader embed document syllabus gazette report',
  },
  {
    type: 'file',
    title: 'File attachment',
    subtitle: 'Attach any downloadable reference file or dataset',
    category: 'Media and Files',
    icon: Paperclip,
    defaultProperties: { fileName: 'Attachment.zip' },
    keywords: 'file attachment download clip resource zip paper',
  },
  {
    type: 'code',
    title: 'Code block',
    subtitle: 'Syntax-highlighted code snippet with copy button',
    category: 'Media and Files',
    icon: Code2,
    defaultProperties: { language: 'typescript' },
    keywords: 'code snippet syntax bash python sql javascript html',
  },

  // --- LAYOUT ---
  {
    type: 'columns',
    title: 'Columns',
    subtitle: '2-column side-by-side layout for comparative analysis',
    category: 'Layout',
    icon: Columns2,
    defaultProperties: {
      columnsData: {
        col1: 'Column 1 analysis and comparative arguments...',
        col2: 'Column 2 rebuttal or international best practices...',
      },
    },
    keywords: 'columns 2-column layout side by side compare split',
  },
  {
    type: 'quote',
    title: 'Quote',
    subtitle: 'Editorial blockquote with accent border for memorable insights',
    category: 'Layout',
    icon: Quote,
    keywords: 'quote blockquote quotation citation statement excerpt',
  },
  {
    type: 'callout',
    title: 'Callout',
    subtitle: 'Visual highlight container with icon and custom background',
    category: 'Layout',
    icon: Lightbulb,
    defaultProperties: { calloutIcon: '💡', calloutBg: 'amber' },
    keywords: 'callout tip warning note info highlight alert box banner',
  },
];

interface BlockInsertionMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOption: (type: BlockType, defaultProps?: BlockProperties) => void;
  position?: { top: number; left: number };
  initialSearch?: string;
  anchorRef?: React.RefObject<HTMLDivElement | null>;
}

export const BlockInsertionMenu: React.FC<BlockInsertionMenuProps> = ({
  isOpen,
  onClose,
  onSelectOption,
  position,
  initialSearch = '',
}) => {
  const [search, setSearch] = useState(initialSearch);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSearch(initialSearch);
    setSelectedIndex(0);
  }, [initialSearch, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredOptions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredOptions[selectedIndex]) {
          const opt = filteredOptions[selectedIndex];
          onSelectOption(opt.type, opt.defaultProperties);
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = search.trim().toLowerCase();
  const filteredOptions = INSERTION_BLOCK_OPTIONS.filter(
    (opt) =>
      opt.title.toLowerCase().includes(q) ||
      opt.subtitle.toLowerCase().includes(q) ||
      opt.keywords.toLowerCase().includes(q) ||
      opt.category.toLowerCase().includes(q)
  );

  const categories = ['Basic', 'Media and Files', 'Layout'] as const;

  return (
    <div
      ref={menuRef}
      style={
        position
          ? {
              top: `${Math.min(position.top, window.innerHeight - 420)}px`,
              left: `${Math.max(20, Math.min(position.left, window.innerWidth - 360))}px`,
            }
          : undefined
      }
      className={`${
        position ? 'fixed' : 'relative'
      } w-80 max-h-[380px] bg-white border border-[#E2E8F0] rounded-2xl shadow-[0_12px_36px_rgba(15,23,42,0.14)] overflow-hidden flex flex-col z-50 animate-in fade-in zoom-in-95 duration-150 select-none`}
    >
      {/* Search Header */}
      <div className="p-2.5 border-b border-[#F1F5F9] bg-[#FAFBFD] flex items-center gap-2">
        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Filter blocks or type to insert..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setSelectedIndex(0);
          }}
          className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 outline-none"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            className="text-[10px] text-slate-400 hover:text-slate-600 px-1"
          >
            Clear
          </button>
        )}
      </div>

      {/* Options List */}
      <div className="flex-1 overflow-y-auto p-1.5 space-y-3">
        {filteredOptions.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No matching blocks found for "{search}"
          </div>
        ) : (
          categories.map((cat) => {
            const catItems = filteredOptions.filter((opt) => opt.category === cat);
            if (catItems.length === 0) return null;

            return (
              <div key={cat} className="space-y-0.5">
                <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {cat}
                </div>
                {catItems.map((opt) => {
                  const globalIdx = filteredOptions.indexOf(opt);
                  const isSelected = globalIdx === selectedIndex;
                  const Icon = opt.icon;

                  return (
                    <button
                      key={opt.title}
                      type="button"
                      onClick={() => {
                        onSelectOption(opt.type, opt.defaultProperties);
                        onClose();
                      }}
                      onMouseEnter={() => setSelectedIndex(globalIdx)}
                      className={`w-full flex items-start gap-2.5 px-2.5 py-1.5 rounded-xl text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/80 text-[#2563EB]'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected ? 'bg-white text-[#2563EB] shadow-xs' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold leading-tight">{opt.title}</div>
                        <div className="text-[11px] text-slate-400 leading-snug line-clamp-1 mt-0.5">
                          {opt.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })
        )}
      </div>

      <div className="p-1.5 bg-[#FAFBFD] border-t border-[#F1F5F9] text-[10px] text-slate-400 flex items-center justify-between px-3">
        <span>↑↓ to navigate</span>
        <span>↵ to select</span>
        <span>esc to dismiss</span>
      </div>
    </div>
  );
};
