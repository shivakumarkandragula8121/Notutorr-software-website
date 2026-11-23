import React, { useState, useRef, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  ListTree,
  Link2,
  Indent,
  Outdent,
  RemoveFormatting,
  Undo2,
  Redo2,
  ChevronDown,
  Palette,
  Superscript,
  Subscript,
  Baseline,
} from 'lucide-react';
import { BlockProperties } from '../../types/notebook';

interface WordFormattingToolbarProps {
  activeProperties?: BlockProperties;
  onApplyFormat: (properties: Partial<BlockProperties>) => void;
  onApplyAlignment?: (align: 'left' | 'center' | 'right' | 'justify') => void;
  onIndent?: () => void;
  onOutdent?: () => void;
  onClearFormat?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  className?: string;
}

export const WordFormattingToolbar: React.FC<WordFormattingToolbarProps> = ({
  activeProperties = {},
  onApplyFormat,
  onApplyAlignment,
  onIndent,
  onOutdent,
  onClearFormat,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  className = '',
}) => {
  const [showColorMenu, setShowColorMenu] = useState(false);
  const [showHighlightMenu, setShowHighlightMenu] = useState(false);
  const [showFontMenu, setShowFontMenu] = useState(false);
  const [showSizeMenu, setShowSizeMenu] = useState(false);
  const [showSpacingMenu, setShowSpacingMenu] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowColorMenu(false);
        setShowHighlightMenu(false);
        setShowFontMenu(false);
        setShowSizeMenu(false);
        setShowSpacingMenu(false);
        setShowLinkInput(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const TEXT_COLORS = [
    { label: 'Default', value: '#1E293B' },
    { label: 'Notutorr Blue', value: '#2563EB' },
    { label: 'Slate Gray', value: '#64748B' },
    { label: 'Emerald Green', value: '#059669' },
    { label: 'Amber Gold', value: '#D97706' },
    { label: 'Crimson Red', value: '#DC2626' },
    { label: 'Violet Purple', value: '#7C3AED' },
  ];

  const HIGHLIGHT_COLORS: { label: string; value: BlockProperties['highlightColor']; bg: string }[] = [
    { label: 'None', value: null, bg: 'bg-transparent border border-slate-200' },
    { label: 'Yellow', value: 'yellow', bg: 'bg-amber-100' },
    { label: 'Green', value: 'green', bg: 'bg-emerald-100' },
    { label: 'Blue', value: 'blue', bg: 'bg-blue-100' },
    { label: 'Pink', value: 'pink', bg: 'bg-pink-100' },
    { label: 'Orange', value: 'orange', bg: 'bg-orange-100' },
    { label: 'Purple', value: 'purple', bg: 'bg-purple-100' },
  ];

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (linkUrl.trim()) {
      onApplyFormat({ bookmarkUrl: linkUrl.trim() });
    }
    setShowLinkInput(false);
    setLinkUrl('');
  };

  return (
    <div
      ref={menuRef}
      className={`relative inline-flex items-center gap-0.5 px-2 py-1 bg-white border border-[#E2E8F0] rounded-xl shadow-[0_4px_16px_rgba(15,23,42,0.08)] text-[#1E293B] text-xs z-30 select-none animate-in fade-in duration-150 ${className}`}
    >
      {/* Undo / Redo */}
      <div className="flex items-center gap-0.5 pr-1 mr-1 border-r border-[#E2E8F0]">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className={`p-1.5 rounded-lg transition-colors ${
            canUndo ? 'hover:bg-slate-100 text-slate-700 cursor-pointer' : 'text-slate-300 cursor-not-allowed'
          }`}
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          className={`p-1.5 rounded-lg transition-colors ${
            canRedo ? 'hover:bg-slate-100 text-slate-700 cursor-pointer' : 'text-slate-300 cursor-not-allowed'
          }`}
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Font Family Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setShowFontMenu(!showFontMenu)}
          className="px-2 py-1 rounded-lg hover:bg-slate-100 text-slate-700 font-medium flex items-center gap-1 cursor-pointer"
        >
          <span>
            {activeProperties.fontFamily === 'serif'
              ? 'Serif'
              : activeProperties.fontFamily === 'mono'
              ? 'Mono'
              : 'Sans'}
          </span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>

        {showFontMenu && (
          <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-slate-200 rounded-xl shadow-lg p-1 z-40">
            <button
              type="button"
              onClick={() => {
                onApplyFormat({ fontFamily: 'sans' });
                setShowFontMenu(false);
              }}
              className="w-full text-left px-2 py-1.5 text-xs rounded-lg hover:bg-slate-50 font-sans cursor-pointer"
            >
              Inter (Sans)
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyFormat({ fontFamily: 'serif' });
                setShowFontMenu(false);
              }}
              className="w-full text-left px-2 py-1.5 text-xs rounded-lg hover:bg-slate-50 font-serif cursor-pointer"
            >
              Georgia (Serif)
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyFormat({ fontFamily: 'mono' });
                setShowFontMenu(false);
              }}
              className="w-full text-left px-2 py-1.5 text-xs rounded-lg hover:bg-slate-50 font-mono cursor-pointer"
            >
              Fira Code (Mono)
            </button>
          </div>
        )}
      </div>

      {/* Font Size Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setShowSizeMenu(!showSizeMenu)}
          className="px-2 py-1 rounded-lg hover:bg-slate-100 text-slate-700 font-medium flex items-center gap-1 cursor-pointer"
        >
          <span>
            {activeProperties.fontSize === 'sm'
              ? '13px'
              : activeProperties.fontSize === 'lg'
              ? '18px'
              : activeProperties.fontSize === 'xl'
              ? '24px'
              : '15px'}
          </span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>

        {showSizeMenu && (
          <div className="absolute top-full left-0 mt-1 w-24 bg-white border border-slate-200 rounded-xl shadow-lg p-1 z-40">
            <button
              type="button"
              onClick={() => {
                onApplyFormat({ fontSize: 'sm' });
                setShowSizeMenu(false);
              }}
              className="w-full text-left px-2 py-1.5 text-xs rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Small (13px)
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyFormat({ fontSize: 'base' });
                setShowSizeMenu(false);
              }}
              className="w-full text-left px-2 py-1.5 text-xs rounded-lg hover:bg-slate-50 cursor-pointer font-medium"
            >
              Normal (15px)
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyFormat({ fontSize: 'lg' });
                setShowSizeMenu(false);
              }}
              className="w-full text-left px-2 py-1.5 text-xs rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Large (18px)
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyFormat({ fontSize: 'xl' });
                setShowSizeMenu(false);
              }}
              className="w-full text-left px-2 py-1.5 text-xs rounded-lg hover:bg-slate-50 cursor-pointer font-semibold"
            >
              Heading (24px)
            </button>
          </div>
        )}
      </div>

      <div className="h-4 w-px bg-slate-200 mx-0.5" />

      {/* Bold, Italic, Underline, Strikethrough */}
      <button
        type="button"
        onClick={() => onApplyFormat({ isBold: !activeProperties.isBold })}
        title="Bold (Ctrl+B)"
        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
          activeProperties.isBold ? 'bg-blue-50 text-[#2563EB] font-bold' : 'hover:bg-slate-100 text-slate-700'
        }`}
      >
        <Bold className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => onApplyFormat({ isItalic: !activeProperties.isItalic })}
        title="Italic (Ctrl+I)"
        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
          activeProperties.isItalic ? 'bg-blue-50 text-[#2563EB]' : 'hover:bg-slate-100 text-slate-700'
        }`}
      >
        <Italic className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => onApplyFormat({ isUnderline: !activeProperties.isUnderline })}
        title="Underline (Ctrl+U)"
        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
          activeProperties.isUnderline ? 'bg-blue-50 text-[#2563EB]' : 'hover:bg-slate-100 text-slate-700'
        }`}
      >
        <Underline className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => onApplyFormat({ isStrikethrough: !activeProperties.isStrikethrough })}
        title="Strikethrough"
        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
          activeProperties.isStrikethrough ? 'bg-blue-50 text-[#2563EB]' : 'hover:bg-slate-100 text-slate-700'
        }`}
      >
        <Strikethrough className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => onApplyFormat({ isSuperscript: !activeProperties.isSuperscript, isSubscript: false })}
        title="Superscript"
        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
          activeProperties.isSuperscript ? 'bg-blue-50 text-[#2563EB]' : 'hover:bg-slate-100 text-slate-700'
        }`}
      >
        <Superscript className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => onApplyFormat({ isSubscript: !activeProperties.isSubscript, isSuperscript: false })}
        title="Subscript"
        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
          activeProperties.isSubscript ? 'bg-blue-50 text-[#2563EB]' : 'hover:bg-slate-100 text-slate-700'
        }`}
      >
        <Subscript className="w-3.5 h-3.5" />
      </button>

      <div className="h-4 w-px bg-slate-200 mx-0.5" />

      {/* Text Color Picker */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setShowColorMenu(!showColorMenu);
            setShowHighlightMenu(false);
          }}
          title="Text Color"
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center gap-0.5 cursor-pointer"
        >
          <Baseline className="w-3.5 h-3.5" style={{ color: activeProperties.textColor || '#1E293B' }} />
          <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
        </button>

        {showColorMenu && (
          <div className="absolute top-full left-0 mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-40">
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5 px-1">
              Text Color
            </div>
            <div className="space-y-1">
              {TEXT_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => {
                    onApplyFormat({ textColor: c.value });
                    setShowColorMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-50 text-xs text-left cursor-pointer"
                >
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300" style={{ backgroundColor: c.value }} />
                  <span className="font-medium text-slate-700">{c.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Highlighter Picker */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setShowHighlightMenu(!showHighlightMenu);
            setShowColorMenu(false);
          }}
          title="Highlight Color"
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center gap-0.5 cursor-pointer"
        >
          <Highlighter className="w-3.5 h-3.5 text-amber-500" />
          <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
        </button>

        {showHighlightMenu && (
          <div className="absolute top-full left-0 mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-40">
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5 px-1">
              Highlight Color
            </div>
            <div className="grid grid-cols-4 gap-1.5 p-1">
              {HIGHLIGHT_COLORS.map((hc) => (
                <button
                  key={hc.label}
                  type="button"
                  title={hc.label}
                  onClick={() => {
                    onApplyFormat({ highlightColor: hc.value });
                    setShowHighlightMenu(false);
                  }}
                  className={`w-7 h-7 rounded-lg ${hc.bg} flex items-center justify-center hover:scale-110 transition-transform cursor-pointer shadow-2xs`}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="h-4 w-px bg-slate-200 mx-0.5" />

      {/* Alignment */}
      <button
        type="button"
        onClick={() => onApplyAlignment?.('left')}
        title="Align Left"
        className={`p-1.5 rounded-lg cursor-pointer ${
          activeProperties.alignment === 'left' || !activeProperties.alignment
            ? 'bg-blue-50 text-[#2563EB]'
            : 'hover:bg-slate-100 text-slate-700'
        }`}
      >
        <AlignLeft className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => onApplyAlignment?.('center')}
        title="Align Center"
        className={`p-1.5 rounded-lg cursor-pointer ${
          activeProperties.alignment === 'center' ? 'bg-blue-50 text-[#2563EB]' : 'hover:bg-slate-100 text-slate-700'
        }`}
      >
        <AlignCenter className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => onApplyAlignment?.('right')}
        title="Align Right"
        className={`p-1.5 rounded-lg cursor-pointer ${
          activeProperties.alignment === 'right' ? 'bg-blue-50 text-[#2563EB]' : 'hover:bg-slate-100 text-slate-700'
        }`}
      >
        <AlignRight className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => onApplyAlignment?.('justify')}
        title="Justify"
        className={`p-1.5 rounded-lg cursor-pointer ${
          activeProperties.alignment === 'justify' ? 'bg-blue-50 text-[#2563EB]' : 'hover:bg-slate-100 text-slate-700'
        }`}
      >
        <AlignJustify className="w-3.5 h-3.5" />
      </button>

      <div className="h-4 w-px bg-slate-200 mx-0.5" />

      {/* Line Spacing */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setShowSpacingMenu(!showSpacingMenu)}
          title="Line Spacing"
          className="px-1.5 py-1 rounded-lg hover:bg-slate-100 text-slate-700 font-medium text-[11px] flex items-center gap-0.5 cursor-pointer"
        >
          <span>{activeProperties.lineSpacing || '1.5'}×</span>
          <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
        </button>

        {showSpacingMenu && (
          <div className="absolute top-full left-0 mt-1 w-28 bg-white border border-slate-200 rounded-xl shadow-lg p-1 z-40">
            <button
              type="button"
              onClick={() => {
                onApplyFormat({ lineSpacing: '1.25' });
                setShowSpacingMenu(false);
              }}
              className="w-full text-left px-2 py-1 text-xs rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              1.25 Single
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyFormat({ lineSpacing: '1.5' });
                setShowSpacingMenu(false);
              }}
              className="w-full text-left px-2 py-1 text-xs rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              1.5 Normal
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyFormat({ lineSpacing: '2.0' });
                setShowSpacingMenu(false);
              }}
              className="w-full text-left px-2 py-1 text-xs rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              2.0 Double
            </button>
          </div>
        )}
      </div>

      {/* Indent / Outdent */}
      <button
        type="button"
        onClick={onOutdent}
        title="Decrease Indent"
        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 cursor-pointer"
      >
        <Outdent className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={onIndent}
        title="Increase Indent"
        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 cursor-pointer"
      >
        <Indent className="w-3.5 h-3.5" />
      </button>

      {/* Link */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setShowLinkInput(!showLinkInput)}
          title="Insert Link"
          className={`p-1.5 rounded-lg cursor-pointer ${
            activeProperties.bookmarkUrl ? 'bg-blue-50 text-[#2563EB]' : 'hover:bg-slate-100 text-slate-700'
          }`}
        >
          <Link2 className="w-3.5 h-3.5" />
        </button>

        {showLinkInput && (
          <form
            onSubmit={handleLinkSubmit}
            className="absolute top-full right-0 mt-1 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 flex items-center gap-1.5"
          >
            <input
              type="url"
              placeholder="Paste or type URL (https://...)"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              autoFocus
              className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="px-2 py-1 bg-[#2563EB] text-white rounded-lg text-xs font-semibold cursor-pointer hover:bg-blue-700"
            >
              Save
            </button>
          </form>
        )}
      </div>

      <div className="h-4 w-px bg-slate-200 mx-0.5" />

      {/* Clear Formatting */}
      <button
        type="button"
        onClick={onClearFormat}
        title="Clear Formatting"
        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
      >
        <RemoveFormatting className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
