import React, { useEffect, useRef } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo2,
  Redo2,
  RemoveFormatting,
} from 'lucide-react';

interface AdminRichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  label?: string;
}

function toInitialHtml(raw: string): string {
  if (!raw) return '';
  // If already contains HTML tags, return as-is; otherwise convert plain text newlines to <br>
  if (/<[a-z][\s\S]*>/i.test(raw)) return raw;
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}

export const AdminRichTextEditor: React.FC<AdminRichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Write formatted content here...',
  minHeight = 260,
  label,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastEmittedRef = useRef<string>('');

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastEmittedRef.current) {
      const nextHtml = toInitialHtml(value || '');
      if (el.innerHTML !== nextHtml) {
        el.innerHTML = nextHtml;
      }
      lastEmittedRef.current = value || '';
    }
  }, [value]);

  const emitChange = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    lastEmittedRef.current = html;
    onChange(html);
  };

  const exec = (cmd: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    emitChange();
  };

  const applyFontSize = (px: string) => {
    editorRef.current?.focus();
    // execCommand fontSize accepts 1-7; map cleanly then upgrade <font size> to exact px
    const sizeMap: Record<string, string> = {
      '12px': '2',
      '14px': '3',
      '16px': '4',
      '18px': '5',
      '22px': '6',
      '28px': '7',
    };
    document.execCommand('fontSize', false, sizeMap[px] || '3');
    if (editorRef.current) {
      const fonts = editorRef.current.querySelectorAll('font[size]');
      fonts.forEach((f) => {
        const span = document.createElement('span');
        span.style.fontSize = px;
        span.innerHTML = f.innerHTML;
        f.replaceWith(span);
      });
    }
    emitChange();
  };

  const applyHeading = (tag: string) => {
    editorRef.current?.focus();
    document.execCommand('formatBlock', false, tag);
    emitChange();
  };

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="block text-xs font-bold text-[#CBD5E1] tracking-wide">
          {label}
        </label>
      )}
      <div className="rounded-xl border border-[#293A52] bg-[#0B111C] overflow-hidden focus-within:border-[#3294FF] transition-colors">
        {/* Rich Text Formatting Toolbar */}
        <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 bg-[#141E30] border-b border-[#223047]">
          {/* Heading Selector */}
          <select
            defaultValue="P"
            onChange={(e) => {
              applyHeading(e.target.value);
              e.target.value = 'P';
            }}
            title="Heading Style"
            className="px-2 py-1 rounded-lg bg-[#0B111C] border border-[#293A52] text-[11px] font-bold text-[#E2E8F0] outline-none cursor-pointer"
          >
            <option value="P">Normal</option>
            <option value="H1">Heading 1</option>
            <option value="H2">Heading 2</option>
            <option value="H3">Heading 3</option>
          </select>

          {/* Font Size Selector */}
          <select
            defaultValue="14px"
            onChange={(e) => applyFontSize(e.target.value)}
            title="Font Size"
            className="px-2 py-1 rounded-lg bg-[#0B111C] border border-[#293A52] text-[11px] font-bold text-[#E2E8F0] outline-none cursor-pointer"
          >
            <option value="12px">12 px</option>
            <option value="14px">14 px</option>
            <option value="16px">16 px</option>
            <option value="18px">18 px</option>
            <option value="22px">22 px</option>
            <option value="28px">28 px</option>
          </select>

          <span className="w-px h-5 bg-[#293A52] mx-1" />

          {/* Bold / Italic / Underline / Strike */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('bold');
            }}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45] cursor-pointer"
            title="Bold (Ctrl+B)"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('italic');
            }}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45] cursor-pointer"
            title="Italic (Ctrl+I)"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('underline');
            }}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45] cursor-pointer"
            title="Underline (Ctrl+U)"
          >
            <Underline className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('strikeThrough');
            }}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45] cursor-pointer"
            title="Strikethrough"
          >
            <Strikethrough className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-5 bg-[#293A52] mx-1" />

          {/* Serial Numbers (Ordered List) & Bullet List */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('insertOrderedList');
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45] text-[11px] font-bold cursor-pointer"
            title="Serial Numbers (1, 2, 3)"
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">1,2,3</span>
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('insertUnorderedList');
            }}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45] cursor-pointer"
            title="Bullet Points"
          >
            <List className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-5 bg-[#293A52] mx-1" />

          {/* Alignment */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('justifyLeft');
            }}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45] cursor-pointer"
            title="Align Left"
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('justifyCenter');
            }}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45] cursor-pointer"
            title="Align Center"
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('justifyRight');
            }}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45] cursor-pointer"
            title="Align Right"
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-5 bg-[#293A52] mx-1" />

          {/* Text Color & Highlight */}
          <label
            title="Text Color"
            className="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg bg-[#0B111C] border border-[#293A52] text-[11px] font-bold text-[#E2E8F0] cursor-pointer"
          >
            <span>A</span>
            <input
              type="color"
              defaultValue="#F8FAFC"
              onChange={(e) => exec('foreColor', e.target.value)}
              className="w-4 h-4 bg-transparent border-0 cursor-pointer"
            />
          </label>
          <label
            title="Highlight Color"
            className="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg bg-[#0B111C] border border-[#293A52] text-[11px] font-bold text-amber-300 cursor-pointer"
          >
            <span>H</span>
            <input
              type="color"
              defaultValue="#FEF08A"
              onChange={(e) => exec('hiliteColor', e.target.value)}
              className="w-4 h-4 bg-transparent border-0 cursor-pointer"
            />
          </label>

          <span className="w-px h-5 bg-[#293A52] mx-1" />

          {/* Undo / Redo / Clear */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('undo');
            }}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45] cursor-pointer"
            title="Undo"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('redo');
            }}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#1E2D45] cursor-pointer"
            title="Redo"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              exec('removeFormat');
            }}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-rose-400 hover:bg-[#1E2D45] cursor-pointer"
            title="Clear Formatting"
          >
            <RemoveFormatting className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Editable Rich-Text Surface */}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={emitChange}
          data-placeholder={placeholder}
          style={{ minHeight: `${minHeight}px` }}
          className="notutorr-rte-surface w-full px-4 py-3 text-sm text-[#F1F5F9] leading-relaxed outline-none overflow-y-auto max-h-[520px]"
        />
      </div>

      <style>{`
        .notutorr-rte-surface:empty::before {
          content: attr(data-placeholder);
          color: #64748B;
          pointer-events: none;
        }
        .notutorr-rte-surface h1 { font-size: 1.5rem; font-weight: 800; margin: 0.5rem 0; }
        .notutorr-rte-surface h2 { font-size: 1.25rem; font-weight: 700; margin: 0.45rem 0; }
        .notutorr-rte-surface h3 { font-size: 1.1rem; font-weight: 700; margin: 0.4rem 0; }
        .notutorr-rte-surface ol { list-style-type: decimal; padding-left: 1.5rem; margin: 0.4rem 0; }
        .notutorr-rte-surface ul { list-style-type: disc; padding-left: 1.5rem; margin: 0.4rem 0; }
        .notutorr-rte-surface li { margin: 0.15rem 0; }
      `}</style>
    </div>
  );
};

export const RichTextDisplay: React.FC<{ content: string; className?: string }> = ({
  content,
  className = '',
}) => {
  const isHtml = /<[a-z][\s\S]*>/i.test(content || '');
  if (!isHtml) {
    return <div className={`whitespace-pre-wrap ${className}`}>{content}</div>;
  }
  return (
    <>
      <div
        className={`notutorr-rtd-content ${className}`}
        dangerouslySetInnerHTML={{ __html: content }}
      />
      <style>{`
        .notutorr-rtd-content h1 { font-size: 1.5rem; font-weight: 800; margin: 0.5rem 0; }
        .notutorr-rtd-content h2 { font-size: 1.25rem; font-weight: 700; margin: 0.45rem 0; }
        .notutorr-rtd-content h3 { font-size: 1.1rem; font-weight: 700; margin: 0.4rem 0; }
        .notutorr-rtd-content ol { list-style-type: decimal; padding-left: 1.5rem; margin: 0.4rem 0; }
        .notutorr-rtd-content ul { list-style-type: disc; padding-left: 1.5rem; margin: 0.4rem 0; }
        .notutorr-rtd-content li { margin: 0.15rem 0; }
      `}</style>
    </>
  );
};
