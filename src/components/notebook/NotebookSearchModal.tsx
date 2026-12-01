import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  FileText,
  Folder,
  Tag,
  ArrowRight,
  X,
  Clock,
  Sparkles,
} from 'lucide-react';
import { NotebookPage, NotebookFolder, NotebookBlock } from '../../types/notebook';
import { notebookStorage } from '../../services/notebookStorage';

interface NotebookSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPage: (pageId: string) => void;
  onSelectFolder: (folderId: string) => void;
}

export const NotebookSearchModal: React.FC<NotebookSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectPage,
  onSelectFolder,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    folders: NotebookFolder[];
    pages: NotebookPage[];
    blocks: { page: NotebookPage; block: NotebookBlock }[];
  }>({ folders: [], pages: [], blocks: [] });

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults({ folders: [], pages: [], blocks: [] });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ folders: [], pages: [], blocks: [] });
      return;
    }
    const res = notebookStorage.searchAll(query);
    setResults({
      folders: res.matchingFolders,
      pages: res.matchingPages,
      blocks: res.matchingBlocks,
    });
  }, [query]);

  // Handle ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalResults = results.pages.length + results.folders.length + results.blocks.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-2xs flex items-start justify-center pt-16 sm:pt-24 px-4 antialiased animate-in fade-in duration-100">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#E8EAF0] overflow-hidden flex flex-col max-h-[70vh]">
        {/* Search Input Bar */}
        <div className="h-14 border-b border-[#E8EAF0] px-4 flex items-center gap-3 bg-white shrink-0">
          <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notebook pages, folders, quotes, case laws, UPSC topics..."
            className="w-full text-sm text-[#0F172A] bg-transparent border-none focus:outline-none placeholder:text-[#94A3B8]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-md hover:bg-[#F1F5F9] text-[#94A3B8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 bg-[#F1F5F9] border border-[#CBD5E1] rounded text-[10px] text-[#64748B] font-mono select-none">
            ESC
          </kbd>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {!query.trim() && (
            <div className="p-8 text-center text-[#94A3B8] space-y-2">
              <Sparkles className="w-6 h-6 mx-auto text-[#CBD5E1]" />
              <p className="text-xs font-medium text-[#64748B]">Global Knowledge Search</p>
              <p className="text-[11px]">
                Search instantly across all your notes, headings, case studies, tables, and folders.
              </p>
            </div>
          )}

          {query.trim() && totalResults === 0 && (
            <div className="p-8 text-center text-[#94A3B8]">
              <p className="text-xs">No matching notes or folders found for "{query}".</p>
            </div>
          )}

          {/* Matching Folders */}
          {results.folders.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                Folders ({results.folders.length})
              </div>
              <div className="space-y-1 mt-1">
                {results.folders.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      onSelectFolder(f.id);
                      onClose();
                    }}
                    className="w-full px-3 py-2 rounded-lg hover:bg-[#F8FAFC] flex items-center justify-between text-left text-xs transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Folder className="w-4 h-4 text-[#2563EB]" />
                      <span className="font-semibold text-[#0F172A]">{f.name}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#CBD5E1] group-hover:text-[#2563EB] transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matching Pages */}
          {results.pages.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                Pages ({results.pages.length})
              </div>
              <div className="space-y-1 mt-1">
                {results.pages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectPage(p.id);
                      onClose();
                    }}
                    className="w-full px-3 py-2 rounded-lg hover:bg-[#F8FAFC] flex items-center justify-between text-left text-xs transition-colors cursor-pointer group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <FileText className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#2563EB]" />
                        <span className="font-semibold text-[#0F172A] truncate">{p.title}</span>
                        {p.paper && (
                          <span className="px-1.5 py-0.2 bg-[#F1F5F9] text-[#475569] text-[10px] rounded font-medium">
                            {p.paper}
                          </span>
                        )}
                      </div>
                      {p.tags && p.tags.length > 0 && (
                        <div className="flex items-center gap-1 mt-1 pl-5">
                          {p.tags.slice(0, 3).map((t) => (
                            <span
                              key={t}
                              className="text-[10px] text-[#64748B] bg-slate-100 px-1.5 rounded"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#CBD5E1] group-hover:text-[#2563EB] transition-colors shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matching Blocks (Deep content search) */}
          {results.blocks.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                Content Matches inside Notes ({results.blocks.length})
              </div>
              <div className="space-y-1 mt-1">
                {results.blocks.map(({ page, block }) => (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => {
                      onSelectPage(page.id);
                      onClose();
                    }}
                    className="w-full p-2.5 rounded-lg border border-[#E8EAF0] hover:border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-left text-xs transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#64748B] mb-1">
                      <span className="font-semibold text-[#0F172A] truncate">{page.title}</span>
                      <span className="text-[10px] uppercase font-mono">{block.type}</span>
                    </div>
                    <p className="text-[11px] text-[#475569] line-clamp-2 leading-relaxed">
                      {block.content}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
