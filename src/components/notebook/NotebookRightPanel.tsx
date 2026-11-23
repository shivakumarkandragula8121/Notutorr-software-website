import React from 'react';
import {
  AlignLeft,
  SlidersHorizontal,
  Info,
  X,
  Star,
  Folder,
  Tag,
  Clock,
  FileText,
  Check,
  ChevronRight,
  Maximize2,
  Minimize2,
  LayoutTemplate,
} from 'lucide-react';
import {
  NotebookPage,
  NotebookBlock,
  NotebookFolder,
  PageLayoutSettings,
} from '../../types/notebook';

interface NotebookRightPanelProps {
  isOpen: boolean;
  onClose: () => void;
  page: NotebookPage;
  blocks: NotebookBlock[];
  folders: NotebookFolder[];
  activeTab: 'outline' | 'page' | 'properties';
  onTabChange: (tab: 'outline' | 'page' | 'properties') => void;
  onScrollToBlock: (blockId: string) => void;
  onUpdateLayoutSettings: (settings: Partial<PageLayoutSettings>) => void;
  onUpdatePageMetadata: (updates: Partial<NotebookPage>) => void;
  onMoveToFolder: (folderId: string | null) => void;
}

export const NotebookRightPanel: React.FC<NotebookRightPanelProps> = ({
  isOpen,
  onClose,
  page,
  blocks,
  folders,
  activeTab,
  onTabChange,
  onScrollToBlock,
  onUpdateLayoutSettings,
  onUpdatePageMetadata,
  onMoveToFolder,
}) => {
  if (!isOpen) return null;

  const layout = page.layoutSettings || {
    fontFamily: 'sans',
    baseFontSize: 'base',
    lineSpacing: 'normal',
    canvasWidth: 'normal',
    margins: 'normal',
    a4Simulation: false,
  };

  // Extract headings for outline
  const headings = blocks.filter(
    (b) => b.type === 'heading_1' || b.type === 'heading_2' || b.type === 'heading_3'
  );

  // Statistics
  const totalWords = blocks.reduce((acc, b) => {
    const text = b.content || '';
    return acc + (text.trim() ? text.trim().split(/\s+/).length : 0);
  }, 0);

  const totalChars = blocks.reduce((acc, b) => acc + (b.content?.length || 0), 0);
  const totalParagraphs = blocks.filter((b) => b.type === 'paragraph' && b.content?.trim()).length;
  const readingTime = Math.max(1, Math.ceil(totalWords / 200));

  const [newTagInput, setNewTagInput] = React.useState('');

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagInput.trim()) return;
    const tag = newTagInput.trim();
    const current = page.tags || [];
    if (!current.includes(tag)) {
      onUpdatePageMetadata({ tags: [...current, tag] });
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const current = page.tags || [];
    onUpdatePageMetadata({ tags: current.filter((t) => t !== tagToRemove) });
  };

  return (
    <aside className="w-72 sm:w-80 h-full bg-white border-l border-[#E2E8F0] flex flex-col shrink-0 select-none z-20 animate-in slide-in-from-right duration-200 shadow-xs">
      {/* Header & Tabs */}
      <div className="p-3 border-b border-[#F1F5F9] flex items-center justify-between">
        <div className="flex items-center gap-1 bg-[#F8FAFC] p-0.5 rounded-xl border border-slate-200/60">
          <button
            type="button"
            onClick={() => onTabChange('outline')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'outline'
                ? 'bg-white text-[#2563EB] shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Outline
          </button>
          <button
            type="button"
            onClick={() => onTabChange('page')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'page'
                ? 'bg-white text-[#2563EB] shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Page
          </button>
          <button
            type="button"
            onClick={() => onTabChange('properties')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'properties'
                ? 'bg-white text-[#2563EB] shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Properties
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          title="Close panel"
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* TAB 1: OUTLINE */}
        {activeTab === 'outline' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-1 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Document Outline
              </span>
              <span className="text-[11px] text-slate-400">{headings.length} headings</span>
            </div>

            {headings.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 space-y-1">
                <AlignLeft className="w-8 h-8 text-slate-300 mx-auto mb-2 stroke-1" />
                <p className="font-medium text-slate-600">No headings yet</p>
                <p className="text-[11px] text-slate-400 max-w-[200px] mx-auto">
                  Add Heading 1, 2, or 3 blocks to generate an automatic table of contents.
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {headings.map((h, i) => {
                  const level =
                    h.type === 'heading_1'
                      ? 1
                      : h.type === 'heading_2'
                      ? 2
                      : 3;
                  const paddingClass =
                    level === 1 ? 'pl-2' : level === 2 ? 'pl-5' : 'pl-8';

                  return (
                    <button
                      key={h.id || i}
                      type="button"
                      onClick={() => onScrollToBlock(h.id)}
                      className={`w-full text-left py-1.5 px-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-[#2563EB] transition-colors truncate flex items-center gap-1.5 cursor-pointer ${paddingClass}`}
                    >
                      <span className="text-[10px] text-slate-300 font-mono">H{level}</span>
                      <span className="truncate">{h.content || 'Untitled section'}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PAGE LAYOUT & SETTINGS */}
        {activeTab === 'page' && (
          <div className="space-y-5 text-xs">
            <div>
              <div className="font-bold text-slate-400 uppercase tracking-wider mb-2 text-[10px]">
                Typography
              </div>
              <div className="space-y-2">
                <div>
                  <label className="text-[11px] font-medium text-slate-600 mb-1 block">
                    Font Family
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'sans', label: 'Inter', sub: 'Sans' },
                      { id: 'serif', label: 'Georgia', sub: 'Serif' },
                      { id: 'mono', label: 'Fira', sub: 'Mono' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          onUpdateLayoutSettings({ fontFamily: f.id as PageLayoutSettings['fontFamily'] })
                        }
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          layout.fontFamily === f.id
                            ? 'border-[#2563EB] bg-blue-50/60 text-[#2563EB] font-bold'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-semibold text-xs">{f.label}</div>
                        <div className="text-[10px] text-slate-400">{f.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-600 mb-1 block">
                    Base Font Size
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'sm', label: 'Small', px: '14px' },
                      { id: 'base', label: 'Normal', px: '16px' },
                      { id: 'lg', label: 'Large', px: '18px' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          onUpdateLayoutSettings({ baseFontSize: s.id as PageLayoutSettings['baseFontSize'] })
                        }
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          layout.baseFontSize === s.id
                            ? 'border-[#2563EB] bg-blue-50/60 text-[#2563EB] font-bold'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-semibold text-xs">{s.label}</div>
                        <div className="text-[10px] text-slate-400">{s.px}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-600 mb-1 block">
                    Line Height / Spacing
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'compact', label: 'Compact', val: '1.35' },
                      { id: 'normal', label: 'Normal', val: '1.6' },
                      { id: 'relaxed', label: 'Relaxed', val: '1.9' },
                    ].map((lh) => (
                      <button
                        key={lh.id}
                        type="button"
                        onClick={() =>
                          onUpdateLayoutSettings({ lineSpacing: lh.id as PageLayoutSettings['lineSpacing'] })
                        }
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          layout.lineSpacing === lh.id
                            ? 'border-[#2563EB] bg-blue-50/60 text-[#2563EB] font-bold'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-semibold text-xs">{lh.label}</div>
                        <div className="text-[10px] text-slate-400">{lh.val}×</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <div className="font-bold text-slate-400 uppercase tracking-wider mb-2 text-[10px]">
                Canvas Layout
              </div>
              <div className="space-y-2">
                <div>
                  <label className="text-[11px] font-medium text-slate-600 mb-1 block">
                    Canvas Width
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateLayoutSettings({ canvasWidth: 'normal' })}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                        layout.canvasWidth === 'normal'
                          ? 'border-[#2563EB] bg-blue-50/60 text-[#2563EB] font-bold'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-semibold text-xs">Standard (800px)</div>
                      <div className="text-[10px] text-slate-400">Centered reading</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateLayoutSettings({ canvasWidth: 'full' })}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                        layout.canvasWidth === 'full'
                          ? 'border-[#2563EB] bg-blue-50/60 text-[#2563EB] font-bold'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-semibold text-xs">Full Width</div>
                      <div className="text-[10px] text-slate-400">Spacious canvas</div>
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC]">
                    <div>
                      <div className="font-semibold text-xs text-slate-700">A4 Print Simulation</div>
                      <div className="text-[10px] text-slate-400">Display page boundary margins</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateLayoutSettings({ a4Simulation: !layout.a4Simulation })}
                      className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                        layout.a4Simulation ? 'bg-[#2563EB]' : 'bg-slate-300'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white shadow-xs absolute top-0.5 transition-transform ${
                          layout.a4Simulation ? 'left-5.5' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PROPERTIES & METADATA */}
        {activeTab === 'properties' && (
          <div className="space-y-5 text-xs">
            {/* Quick Metrics */}
            <div>
              <div className="font-bold text-slate-400 uppercase tracking-wider mb-2 text-[10px]">
                Statistics
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 bg-[#F8FAFC] border border-slate-200/60 rounded-xl">
                  <div className="text-slate-400 text-[10px]">Word Count</div>
                  <div className="text-base font-bold text-slate-800">{totalWords}</div>
                </div>
                <div className="p-2.5 bg-[#F8FAFC] border border-slate-200/60 rounded-xl">
                  <div className="text-slate-400 text-[10px]">Characters</div>
                  <div className="text-base font-bold text-slate-800">{totalChars}</div>
                </div>
                <div className="p-2.5 bg-[#F8FAFC] border border-slate-200/60 rounded-xl">
                  <div className="text-slate-400 text-[10px]">Reading Time</div>
                  <div className="text-base font-bold text-slate-800">{readingTime} min</div>
                </div>
                <div className="p-2.5 bg-[#F8FAFC] border border-slate-200/60 rounded-xl">
                  <div className="text-slate-400 text-[10px]">Paragraphs</div>
                  <div className="text-base font-bold text-slate-800">{totalParagraphs}</div>
                </div>
              </div>
            </div>

            {/* Folder Organization */}
            <div className="pt-3 border-t border-slate-100">
              <div className="font-bold text-slate-400 uppercase tracking-wider mb-2 text-[10px]">
                Location & Folder
              </div>
              <div className="space-y-2">
                <select
                  value={page.folderId || ''}
                  onChange={(e) => onMoveToFolder(e.target.value || null)}
                  className="w-full p-2 bg-[#F8FAFC] border border-slate-200 rounded-xl text-xs text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="">📁 Root (No folder)</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.icon || '📁'} {f.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Starred */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC]">
                <div className="flex items-center gap-2">
                  <Star
                    className={`w-4 h-4 ${
                      page.isFavorite ? 'text-amber-500 fill-amber-400' : 'text-slate-400'
                    }`}
                  />
                  <div>
                    <div className="font-semibold text-xs text-slate-700">Starred Note</div>
                    <div className="text-[10px] text-slate-400">Mark as favorite in library</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdatePageMetadata({ isFavorite: !page.isFavorite })}
                  className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                    page.isFavorite ? 'bg-amber-500' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-xs absolute top-0.5 transition-transform ${
                      page.isFavorite ? 'left-5.5' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Tags */}
            <div className="pt-3 border-t border-slate-100">
              <div className="font-bold text-slate-400 uppercase tracking-wider mb-2 text-[10px]">
                Tags
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {(page.tags || []).map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-[#2563EB] rounded-lg text-[11px] font-medium"
                  >
                    <span>#{t}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(t)}
                      className="hover:text-red-500 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <form onSubmit={handleAddTag} className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Add tag (e.g. Polity)..."
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 bg-[#F8FAFC] border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl text-xs cursor-pointer"
                >
                  Add
                </button>
              </form>
            </div>

            {/* Timestamps */}
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Created:</span>
                <span className="font-medium text-slate-600">
                  {new Date(page.createdAt).toLocaleDateString('en-IN', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Last Updated:</span>
                <span className="font-medium text-slate-600">
                  {new Date(page.updatedAt).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
