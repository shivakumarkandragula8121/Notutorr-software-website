import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Calendar,
  Image as ImageIcon,
  Video,
  Star,
  Bookmark,
  Folder,
  Tag,
  Edit,
  Trash2,
  Copy,
  Plus,
} from 'lucide-react';
import { JournalEntryFull, JournalCollection } from '../../../types/journal';
import { formatDateShort, MOOD_META } from '../../../utils/journalUtils';

interface JournalArchiveViewProps {
  entries: JournalEntryFull[];
  collections: JournalCollection[];
  selectedCollectionId: string | null;
  onSelectCollection: (colId: string | null) => void;
  onOpenEntry: (entryId: string) => void;
  onDeleteEntry: (entryId: string) => void;
  onDuplicateEntry: (entry: JournalEntryFull) => void;
  onOpenEditor: () => void;
}

type ArchiveFilterType = 'all' | 'photos' | 'videos' | 'favorites' | 'important';

export const JournalArchiveView: React.FC<JournalArchiveViewProps> = ({
  entries,
  collections,
  selectedCollectionId,
  onSelectCollection,
  onOpenEntry,
  onDeleteEntry,
  onDuplicateEntry,
  onOpenEditor,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<ArchiveFilterType>('all');

  const filteredEntries = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return entries
      .filter((entry) => {
        // Collection filter
        if (selectedCollectionId && entry.collectionId !== selectedCollectionId) {
          return false;
        }

        // Sub-filter
        if (activeFilter === 'photos' && !entry.blocks.some((b) => b.type === 'image')) {
          return false;
        }
        if (activeFilter === 'videos' && !entry.blocks.some((b) => b.type === 'video')) {
          return false;
        }
        if (activeFilter === 'favorites' && !entry.isFavorite) {
          return false;
        }
        if (activeFilter === 'important' && !entry.isImportant) {
          return false;
        }

        // Search query
        if (q) {
          const matchTitle = entry.title.toLowerCase().includes(q);
          const matchSubtitle = entry.subtitle?.toLowerCase().includes(q);
          const matchContent = entry.blocks.some((b) => b.content?.toLowerCase().includes(q));
          const matchTag = entry.tags?.some((t) => t.toLowerCase().includes(q));
          if (!matchTitle && !matchSubtitle && !matchContent && !matchTag) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [entries, searchQuery, activeFilter, selectedCollectionId]);

  const selectedCol = collections.find((c) => c.id === selectedCollectionId);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-[#FAF8F5]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-[#EAE5E0] shadow-2xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#80563E] block">
            {selectedCol ? `Collection: ${selectedCol.name}` : 'Life Archive'}
          </span>
          <h2 className="font-serif text-2xl font-black text-[#262321] mt-0.5">
            {selectedCol ? `${selectedCol.icon} ${selectedCol.name}` : 'Journal Archive'}
          </h2>
          <p className="text-xs text-[#89837D] mt-0.5">
            Search across your thoughts, memories, quotes, and reflections over time.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenEditor}
          className="px-4 py-2 text-xs font-bold text-white bg-[#80563E] hover:bg-[#6e4833] rounded-2xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Write Journal</span>
        </button>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white rounded-3xl border border-[#EAE5E0] p-4 shadow-2xs space-y-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#89837D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entries by title, notes, or tags (#GS-2, #Mindfulness)..."
            className="w-full h-10 pl-10 pr-4 text-xs rounded-2xl border border-[#EAE5E0] bg-[#FAF8F5] text-[#262321] placeholder-[#89837D] focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#89837D] hover:text-[#262321]"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 select-none text-xs">
          {[
            { id: 'all', label: 'All Entries' },
            { id: 'photos', label: 'With Photos', icon: ImageIcon },
            { id: 'videos', label: 'With Videos', icon: Video },
            { id: 'favorites', label: 'Favorites', icon: Star },
            { id: 'important', label: 'Important', icon: Bookmark },
          ].map((f) => {
            const Icon = f.icon;
            const isSelected = activeFilter === f.id;
            return (
              <button
                type="button"
                key={f.id}
                onClick={() => setActiveFilter(f.id as ArchiveFilterType)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer shrink-0 border flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#80563E] text-white border-[#80563E] shadow-2xs'
                    : 'bg-[#FAF8F5] text-[#89837D] border-[#EAE5E0] hover:bg-white'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{f.label}</span>
              </button>
            );
          })}

          {selectedCollectionId && (
            <button
              type="button"
              onClick={() => onSelectCollection(null)}
              className="px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200 hover:bg-rose-100 cursor-pointer shrink-0"
            >
              Clear Collection Filter ×
            </button>
          )}
        </div>
      </div>

      {/* Entries Feed */}
      {filteredEntries.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#EAE5E0] p-12 text-center">
          <p className="font-serif text-base font-bold text-[#262321]">No entries found</p>
          <p className="text-xs text-[#89837D] max-w-sm mx-auto mt-1 mb-4">
            Try adjusting your search query or collection filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveFilter('all');
              onSelectCollection(null);
            }}
            className="px-4 py-2 text-xs font-bold text-[#80563E] border border-[#80563E] rounded-xl hover:bg-[#FAF8F5] transition-colors cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEntries.map((entry) => {
            const mood = entry.mood ? MOOD_META[entry.mood] : null;
            const photoCount = entry.blocks.filter((b) => b.type === 'image').length;
            const collection = collections.find((c) => c.id === entry.collectionId);

            return (
              <div
                key={entry.id}
                onClick={() => onOpenEntry(entry.id)}
                className="bg-white rounded-3xl border border-[#EAE5E0] p-5 shadow-2xs hover:border-[#80563E] hover:shadow-md transition-all cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {entry.coverImage ? (
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                      <img
                        src={entry.coverImage}
                        alt={entry.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-[#EDE0D4] border border-[#EAE5E0] flex items-center justify-center text-xl shrink-0">
                      {mood ? mood.emoji : '📖'}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap text-[10px] text-[#89837D] mb-1">
                      <span className="font-bold text-[#80563E]">
                        {formatDateShort(entry.date)}
                      </span>
                      {collection && (
                        <span className="bg-[#FAF8F5] border border-[#EAE5E0] px-2 py-0.5 rounded-full font-medium text-[#262321]">
                          {collection.icon} {collection.name}
                        </span>
                      )}
                      {mood && (
                        <span className="flex items-center gap-1 font-medium">
                          <span>{mood.emoji}</span>
                          <span>{mood.label}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif text-base font-bold text-[#262321] group-hover:text-[#80563E] transition-colors truncate">
                      {entry.title}
                    </h3>

                    <p className="text-xs text-[#89837D] line-clamp-2 mt-1 leading-relaxed">
                      {entry.snippet || entry.blocks[0]?.content}
                    </p>

                    {entry.tags && entry.tags.length > 0 && (
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        {entry.tags.map((t) => (
                          <span
                            key={t}
                            className="text-[9px] font-medium text-[#80563E] bg-[#EDE0D4]/40 px-1.5 py-0.2 rounded"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end md:self-center" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => onOpenEntry(entry.id)}
                    className="w-8 h-8 rounded-xl border border-[#EAE5E0] hover:bg-[#FAF8F5] text-[#89837D] hover:text-[#262321] flex items-center justify-center transition-colors cursor-pointer"
                    title="Edit Entry"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateEntry(entry)}
                    className="w-8 h-8 rounded-xl border border-[#EAE5E0] hover:bg-[#FAF8F5] text-[#89837D] hover:text-[#262321] flex items-center justify-center transition-colors cursor-pointer"
                    title="Duplicate Entry"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    className="w-8 h-8 rounded-xl border border-rose-100 bg-rose-50/50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                    title="Delete Entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
