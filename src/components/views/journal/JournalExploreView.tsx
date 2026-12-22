import React, { useMemo, useState } from 'react';
import {
  Search,
  Star,
  LayoutGrid,
  List,
  Tag,
  Calendar,
} from 'lucide-react';
import type { DigitalJournal, DigitalJournalEntry } from '../../../types/journal';

interface JournalExploreViewProps {
  journals: DigitalJournal[];
  entries: DigitalJournalEntry[];
  onOpenEntry: (entryId: string) => void;
}

export const JournalExploreView: React.FC<JournalExploreViewProps> = ({
  journals,
  entries,
  onOpenEntry,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [journalFilter, setJournalFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');

  const activeEntries = useMemo(
    () => entries.filter((e) => !e.isArchived && !e.isDeleted),
    [entries]
  );

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const e of activeEntries) {
      for (const t of e.tags) set.add(t);
    }
    return Array.from(set).sort();
  }, [activeEntries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return activeEntries
      .filter((e) => {
        if (journalFilter !== 'all' && e.journalId !== journalFilter) return false;
        if (dateFilter && e.entryDate !== dateFilter) return false;
        if (tagFilter !== 'all' && !e.tags.includes(tagFilter)) return false;
        if (favouritesOnly && !e.isFavourite) return false;
        if (q) {
          const matchTitle = e.title.toLowerCase().includes(q);
          const matchBody = e.contentText.toLowerCase().includes(q);
          const matchTag = e.tags.some((t) => t.toLowerCase().includes(q));
          if (!matchTitle && !matchBody && !matchTag) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime());
  }, [activeEntries, searchQuery, journalFilter, dateFilter, tagFilter, favouritesOnly]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#141B26] border border-[#293A52] rounded-3xl p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#3294FF]">
              Unified Entry Library
            </span>
            <h1 className="font-serif text-2xl font-bold text-[#F4F7FC] mt-0.5">Explore Entries</h1>
            <p className="text-xs text-[#A6B1C2] mt-0.5">
              Search and filter memories across all your personal journals.
            </p>
          </div>

          <div className="flex items-center bg-[#101319] border border-[#293A52] rounded-xl p-0.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('card')}
              className={`p-2 rounded-lg cursor-pointer ${
                viewMode === 'card' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2]'
              }`}
              title="Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg cursor-pointer ${
                viewMode === 'list' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2]'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#778397] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by entry title, content, or #tags..."
              className="w-full h-10 pl-10 pr-4 rounded-2xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:border-[#1677F8]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={journalFilter}
              onChange={(e) => setJournalFilter(e.target.value)}
              className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#F4F7FC] cursor-pointer"
            >
              <option value="all">All Journals</option>
              {journals
                .filter((j) => !j.isDeleted)
                .map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.icon} {j.name}
                  </option>
                ))}
            </select>

            <div className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]">
              <Calendar className="w-3.5 h-3.5 text-[#3294FF]" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="bg-transparent text-xs text-[#F4F7FC] focus:outline-hidden cursor-pointer"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  className="text-[#A6B1C2] hover:text-rose-400 cursor-pointer"
                >
                  ×
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]">
              <Tag className="w-3.5 h-3.5 text-[#3294FF]" />
              <select
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-[#F4F7FC] focus:outline-hidden cursor-pointer"
              >
                <option value="all" className="bg-[#141B26]">All Tags</option>
                {allTags.map((t) => (
                  <option key={t} value={t} className="bg-[#141B26]">
                    #{t}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setFavouritesOnly((v) => !v)}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                favouritesOnly
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-[#101319] border-[#293A52] text-[#A6B1C2]'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${favouritesOnly ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>Favourites</span>
            </button>
          </div>
        </div>

        {/* Results */}
        {filteredEntries.length === 0 ? (
          <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-12 text-center">
            <p className="font-serif text-base font-bold text-[#F4F7FC]">No matching entries</p>
            <p className="text-xs text-[#A6B1C2] mt-1">
              Try clearing one of your search or filter criteria.
            </p>
          </div>
        ) : viewMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEntries.map((e) => {
              const j = journals.find((x) => x.id === e.journalId);
              return (
                <div
                  key={e.id}
                  onClick={() => onOpenEntry(e.id)}
                  className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-[#3294FF] font-semibold">
                      <span>{j ? `${j.icon} ${j.name}` : 'Journal'} · {e.entryDate}</span>
                      {e.isFavourite && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                    </div>
                    <h3 className="font-serif text-base font-bold text-[#F4F7FC] line-clamp-1">
                      {e.title}
                    </h3>
                    <p className="text-xs text-[#A6B1C2] line-clamp-3">{e.contentText}</p>
                  </div>
                  {e.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-2 border-t border-[#293A52]">
                      {e.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#1677F8]/15 text-[#3294FF]"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredEntries.map((e) => {
              const j = journals.find((x) => x.id === e.journalId);
              return (
                <div
                  key={e.id}
                  onClick={() => onOpenEntry(e.id)}
                  className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-2xl p-4 cursor-pointer flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[11px] text-[#3294FF] font-semibold">
                      {j ? `${j.icon} ${j.name}` : 'Journal'} · {e.entryDate}
                    </div>
                    <h3 className="font-serif text-sm font-bold text-[#F4F7FC] truncate">{e.title}</h3>
                    <p className="text-xs text-[#A6B1C2] truncate">{e.contentText}</p>
                  </div>
                  {e.isFavourite && <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
