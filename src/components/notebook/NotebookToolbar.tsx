import React, { useState, useRef, useEffect } from 'react';
import {
  Undo2,
  Redo2,
  Star,
  Download,
  Share2,
  MoreHorizontal,
  ChevronDown,
  History,
  Check,
  FileDown,
  FileCode,
  FileText,
  Clock,
  Trash2,
  Sparkles,
  Tag,
  BookOpen,
} from 'lucide-react';
import { NotebookPage, UPSCPaper, RevisionStatus } from '../../types/notebook';

interface NotebookToolbarProps {
  page: NotebookPage;
  folderName: string;
  saveStatus: 'saved' | 'saving' | 'offline' | 'error';
  lastSavedTime?: string;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onToggleFavorite: () => void;
  onUpdatePageMetadata: (updates: Partial<NotebookPage>) => void;
  onExport: (format: 'markdown' | 'text' | 'html' | 'json') => void;
  onOpenRevisions: () => void;
  onDeletePage: () => void;
}

export const NotebookToolbar: React.FC<NotebookToolbarProps> = ({
  page,
  folderName,
  saveStatus,
  lastSavedTime,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  onToggleFavorite,
  onUpdatePageMetadata,
  onExport,
  onOpenRevisions,
  onDeletePage,
}) => {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showTagMenu, setShowTagMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  const UPSC_PAPERS: UPSCPaper[] = [
    'GS-1',
    'GS-2',
    'GS-3',
    'GS-4',
    'Optional',
    'Essay',
    'CSAT',
    'General',
  ];

  const UPSC_TAG_SUGGESTIONS = [
    'Prelims',
    'Mains',
    'Optional',
    'Current Affairs',
    'PYQ Relevant',
    'Important',
    'Revision',
    'Doubt',
  ];

  // Close menus when clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setShowExportMenu(false);
      }
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const toggleTag = (tagName: string) => {
    const current = page.tags || [];
    const nextTags = current.includes(tagName)
      ? current.filter((t) => t !== tagName)
      : [...current, tagName];
    onUpdatePageMetadata({ tags: nextTags });
  };

  return (
    <div className="h-12 border-b border-[#E8EAF0] bg-white px-4 sm:px-6 flex items-center justify-between shrink-0 select-none z-10">
      {/* 1. Left: Breadcrumb Path + Paper Badge */}
      <div className="flex items-center gap-2 min-w-0 text-xs">
        <span className="text-[#64748B] hover:text-[#0F172A] cursor-pointer flex items-center gap-1">
          <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>Notebook</span>
        </span>
        <span className="text-[#CBD5E1]">/</span>
        <span className="text-[#64748B] hover:text-[#0F172A] cursor-pointer truncate max-w-[120px] sm:max-w-[160px]">
          {folderName || 'General Workspace'}
        </span>
        <span className="text-[#CBD5E1]">/</span>
        <span className="font-semibold text-[#0F172A] truncate max-w-[140px] sm:max-w-[200px]">
          {page.title || 'Untitled'}
        </span>

        {/* Paper Selector Dropdown */}
        <select
          value={page.paper || 'General'}
          onChange={(e) => onUpdatePageMetadata({ paper: e.target.value as UPSCPaper })}
          className="ml-2 text-[11px] font-semibold bg-[#F1F5F9] text-[#475569] hover:bg-slate-200 rounded-md px-2 py-0.5 border-none focus:outline-none cursor-pointer"
        >
          {UPSC_PAPERS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* 2. Right: Action Controls (Undo, Redo, Save Indicator, Export, Star, More) */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Undo / Redo */}
        <div className="flex items-center">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="p-1.5 rounded-md hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 transition-colors cursor-pointer"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            className="p-1.5 rounded-md hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 transition-colors cursor-pointer"
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="h-4 w-px bg-[#E8EAF0] mx-0.5" />

        {/* Tag Selector Trigger */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowTagMenu(!showTagMenu)}
            className="px-2 py-1 rounded-md text-xs text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] flex items-center gap-1 transition-colors cursor-pointer"
            title="UPSC Tags"
          >
            <Tag className="w-3.5 h-3.5" />
            <span className="hidden md:inline text-[11px] font-medium">Tags</span>
            {page.tags && page.tags.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-blue-100 text-[#2563EB] text-[10px] font-bold flex items-center justify-center">
                {page.tags.length}
              </span>
            )}
          </button>

          {showTagMenu && (
            <div className="absolute right-0 top-8 z-40 w-52 bg-white rounded-xl shadow-xl border border-[#E8EAF0] p-2 text-xs space-y-1 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-2 py-1 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                Select UPSC Tags
              </div>
              <div className="space-y-0.5">
                {UPSC_TAG_SUGGESTIONS.map((tag) => {
                  const isChecked = page.tags?.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className="w-full px-2 py-1.5 text-left rounded-md hover:bg-[#F8FAFC] flex items-center justify-between text-xs text-[#334155] cursor-pointer"
                    >
                      <span>{tag}</span>
                      {isChecked && <Check className="w-3.5 h-3.5 text-[#2563EB]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Revision History */}
        <button
          type="button"
          onClick={onOpenRevisions}
          className="p-1.5 rounded-md hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
          title="Document Version History & Snapshots"
        >
          <History className="w-3.5 h-3.5" />
        </button>

        {/* Favourite Star Toggle */}
        <button
          type="button"
          onClick={onToggleFavorite}
          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
            page.isFavorite
              ? 'text-amber-500 hover:text-amber-600 bg-amber-50'
              : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
          }`}
          title={page.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Star className={`w-3.5 h-3.5 ${page.isFavorite ? 'fill-amber-500' : ''}`} />
        </button>

        {/* Save Status Indicator */}
        <div className="px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1.5">
          {saveStatus === 'saving' && (
            <span className="text-[#2563EB] flex items-center gap-1 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
              Saving...
            </span>
          )}
          {saveStatus === 'saved' && (
            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1 text-[10px] font-semibold">
              <Check className="w-3 h-3 text-emerald-600" />
              Saved
            </span>
          )}
          {saveStatus === 'offline' && (
            <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md text-[10px]">
              Offline (Local)
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="text-red-700 bg-red-50 px-2 py-0.5 rounded-md text-[10px]">
              Save failed
            </span>
          )}
        </div>

        {/* Export Dropdown */}
        <div ref={exportRef} className="relative">
          <button
            type="button"
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="px-2.5 py-1 text-xs font-semibold rounded-md border border-[#E8EAF0] hover:bg-[#F8FAFC] text-[#1E293B] flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Export Document"
          >
            <Download className="w-3.5 h-3.5 text-[#64748B]" />
            <span className="hidden sm:inline">Export</span>
            <ChevronDown className="w-3 h-3 text-[#94A3B8]" />
          </button>

          {showExportMenu && (
            <div className="absolute right-0 top-8 z-40 w-44 bg-white rounded-xl shadow-xl border border-[#E8EAF0] py-1 text-xs animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-1 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                Download as
              </div>
              <button
                type="button"
                onClick={() => {
                  onExport('markdown');
                  setShowExportMenu(false);
                }}
                className="w-full px-3 py-1.5 text-left text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
              >
                <FileCode className="w-3.5 h-3.5 text-[#2563EB]" />
                Markdown (.md)
              </button>
              <button
                type="button"
                onClick={() => {
                  onExport('text');
                  setShowExportMenu(false);
                }}
                className="w-full px-3 py-1.5 text-left text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#64748B]" />
                Plain Text (.txt)
              </button>
              <button
                type="button"
                onClick={() => {
                  onExport('html');
                  setShowExportMenu(false);
                }}
                className="w-full px-3 py-1.5 text-left text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5 text-emerald-600" />
                HTML Document (.html)
              </button>
              <button
                type="button"
                onClick={() => {
                  onExport('json');
                  setShowExportMenu(false);
                }}
                className="w-full px-3 py-1.5 text-left text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
              >
                <FileCode className="w-3.5 h-3.5 text-amber-600" />
                Structured JSON (.json)
              </button>
            </div>
          )}
        </div>

        {/* More Options Dropdown */}
        <div ref={moreRef} className="relative">
          <button
            type="button"
            onClick={() => setShowMoreMenu(!showMoreMenu)}
            className="p-1.5 rounded-md hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
            title="Page options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {showMoreMenu && (
            <div className="absolute right-0 top-8 z-40 w-48 bg-white rounded-xl shadow-xl border border-[#E8EAF0] py-1 text-xs animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-1 text-[10px] text-[#94A3B8]">
                Created: {new Date(page.createdAt).toLocaleDateString()}
              </div>
              <div className="px-3 py-1 text-[10px] text-[#94A3B8]">
                Words: {page.wordCount || 0} · ~{page.readingTimeMinutes || 1} min read
              </div>
              <div className="border-t border-[#E8EAF0] my-1" />
              <button
                type="button"
                onClick={() => {
                  onDeletePage();
                  setShowMoreMenu(false);
                }}
                className="w-full px-3 py-1.5 text-left text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Move to Trash
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
