import React, { useState, useEffect, useRef } from 'react';
import {
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  ChevronRight,
  Quote,
  Lightbulb,
  Minus,
  Table,
  Image,
  Paperclip,
  FileText,
  Bookmark,
  Code,
  FunctionSquare,
} from 'lucide-react';
import { BlockType } from '../../types/notebook';

export interface CommandItem {
  type: BlockType;
  title: string;
  description: string;
  category: 'Basic' | 'Lists' | 'Media' | 'Advanced';
  icon: React.ComponentType<{ className?: string }>;
  defaultProperties?: Record<string, any>;
}

export const COMMAND_ITEMS: CommandItem[] = [
  // Basic
  {
    type: 'paragraph',
    title: 'Text',
    description: 'Plain text paragraph for standard notes',
    category: 'Basic',
    icon: Type,
  },
  {
    type: 'heading_1',
    title: 'Heading 1',
    description: 'Large section heading for major themes',
    category: 'Basic',
    icon: Heading1,
    defaultProperties: { level: 1 },
  },
  {
    type: 'heading_2',
    title: 'Heading 2',
    description: 'Medium heading for sub-topics',
    category: 'Basic',
    icon: Heading2,
    defaultProperties: { level: 2 },
  },
  {
    type: 'heading_3',
    title: 'Heading 3',
    description: 'Small sub-heading for analytical points',
    category: 'Basic',
    icon: Heading3,
    defaultProperties: { level: 3 },
  },
  // Lists
  {
    type: 'bullet_list',
    title: 'Bulleted List',
    description: 'Create an unnumbered bullet point list',
    category: 'Lists',
    icon: List,
  },
  {
    type: 'numbered_list',
    title: 'Numbered List',
    description: 'Sequential points or chronological steps',
    category: 'Lists',
    icon: ListOrdered,
  },
  {
    type: 'todo_list',
    title: 'To-do List',
    description: 'Track revision tasks with checkboxes',
    category: 'Lists',
    icon: CheckSquare,
    defaultProperties: { checked: false },
  },
  {
    type: 'toggle',
    title: 'Toggle List',
    description: 'Collapsible accordion block for revision recall',
    category: 'Lists',
    icon: ChevronRight,
    defaultProperties: { isOpen: true },
  },
  // Media & Attachments
  {
    type: 'image',
    title: 'Image',
    description: 'Upload or paste diagrams, maps, or infographics',
    category: 'Media',
    icon: Image,
    defaultProperties: { imageAlign: 'center', imageWidth: 100 },
  },
  {
    type: 'pdf_embed',
    title: 'PDF Document',
    description: 'Embed government reports, Gazette or UPSC papers',
    category: 'Media',
    icon: FileText,
  },
  {
    type: 'file',
    title: 'File Attachment',
    description: 'Attach DOCX, PPT, XLS, or study resources',
    category: 'Media',
    icon: Paperclip,
  },
  {
    type: 'bookmark',
    title: 'Web Bookmark',
    description: 'Save articles with rich preview cards & domain',
    category: 'Media',
    icon: Bookmark,
  },
  // Advanced
  {
    type: 'table',
    title: 'Table',
    description: 'Structured comparison matrix with rows & columns',
    category: 'Advanced',
    icon: Table,
    defaultProperties: {
      tableData: {
        hasHeaderRow: true,
        rows: [
          ['Aspect', 'Key Feature', 'Constitutional Provision'],
          ['Dimension 1', 'Detail point A', 'Article ...'],
          ['Dimension 2', 'Detail point B', 'Statutory rule'],
        ],
      },
    },
  },
  {
    type: 'callout',
    title: 'Callout',
    description: 'Highlight key quotes, supreme court dictums or tips',
    category: 'Advanced',
    icon: Lightbulb,
    defaultProperties: { calloutIcon: '💡', calloutBg: '#EFF6FF' },
  },
  {
    type: 'quote',
    title: 'Quote',
    description: 'Capture notable philosopher or thinker quote',
    category: 'Advanced',
    icon: Quote,
  },
  {
    type: 'divider',
    title: 'Divider',
    description: 'Subtle horizontal line separating sections',
    category: 'Advanced',
    icon: Minus,
  },
  {
    type: 'code',
    title: 'Code Block',
    description: 'Syntax-highlighted code or structured algorithms',
    category: 'Advanced',
    icon: Code,
    defaultProperties: { language: 'python' },
  },
  {
    type: 'equation',
    title: 'Math Equation',
    description: 'Mathematical formulas, LaTeX, or statistical models',
    category: 'Advanced',
    icon: FunctionSquare,
  },
];

interface SlashCommandMenuProps {
  filterText: string;
  position: { top: number; left: number };
  onSelect: (item: CommandItem) => void;
  onClose: () => void;
}

export const SlashCommandMenu: React.FC<SlashCommandMenuProps> = ({
  filterText,
  position,
  onSelect,
  onClose,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const query = filterText.toLowerCase().replace('/', '').trim();

  const filteredItems = COMMAND_ITEMS.filter((item) => {
    if (!query) return true;
    return (
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.type.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );
  });

  useEffect(() => {
    setSelectedIndex(0);
  }, [filterText]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          onSelect(filteredItems[selectedIndex]);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredItems, selectedIndex, onSelect, onClose]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  if (filteredItems.length === 0) {
    return (
      <div
        ref={containerRef}
        style={{ top: position.top, left: position.left }}
        className="fixed z-50 w-64 bg-white rounded-lg shadow-xl border border-[#E8EAF0] p-3 text-xs text-[#747B86] animate-in fade-in zoom-in-95 duration-100"
      >
        No matching commands found.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{ top: position.top, left: position.left }}
      className="fixed z-50 w-72 max-h-80 bg-white rounded-xl shadow-2xl border border-[#E8EAF0] overflow-y-auto py-1.5 animate-in fade-in zoom-in-95 duration-100 scrollbar-thin"
    >
      <div className="px-3 py-1 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">
        Basic & Media Blocks
      </div>
      {filteredItems.map((item, idx) => {
        const Icon = item.icon;
        const isSelected = idx === selectedIndex;
        return (
          <button
            key={item.type + item.title}
            type="button"
            onClick={() => onSelect(item)}
            onMouseEnter={() => setSelectedIndex(idx)}
            className={`w-full px-3 py-2 text-left flex items-center gap-3 transition-colors cursor-pointer ${
              isSelected ? 'bg-[#F1F5F9] text-[#0F172A]' : 'text-[#334155] hover:bg-[#F8FAFC]'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 border ${
                isSelected
                  ? 'bg-white border-[#CBD5E1] text-[#2563EB] shadow-2xs'
                  : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold leading-tight truncate">{item.title}</div>
              <div className="text-[11px] text-[#64748B] truncate leading-tight mt-0.5">
                {item.description}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
