import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Globe,
  Layers,
  ListChecks,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import type { CaSynopsisTopic } from '../../../types/caSynopsis';

export interface TodayCaSynopsisPanelProps {
  selectedDate: string;
  formattedDate?: string;
  commonNews: Array<Omit<CaSynopsisTopic, 'originalSource'>>;
  keyTopics: Array<Omit<CaSynopsisTopic, 'originalSource'>>;
  isAvailable: boolean;
  loading?: boolean;
  refreshing?: boolean;
  activeTopicArticleId?: string | null;
  onRefresh?: () => void;
  onSelectTopic: (topic: Omit<CaSynopsisTopic, 'originalSource'>) => void;
  /** Optional mobile drawer collapse handler */
  onCloseMobileDrawer?: () => void;
}

export const TodayCaSynopsisPanel: React.FC<TodayCaSynopsisPanelProps> = ({
  selectedDate,
  formattedDate,
  commonNews,
  keyTopics,
  isAvailable,
  loading = false,
  refreshing = false,
  activeTopicArticleId,
  onRefresh,
  onSelectTopic,
  onCloseMobileDrawer,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCollapsed, setIsCollapsed] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCommon = useMemo(() => {
    if (!normalizedQuery) return commonNews;
    return commonNews.filter(
      (t) =>
        t.topicTitle.toLowerCase().includes(normalizedQuery) ||
        t.gsPaper.toLowerCase().includes(normalizedQuery) ||
        t.subject.toLowerCase().includes(normalizedQuery)
    );
  }, [commonNews, normalizedQuery]);

  const filteredKeyTopics = useMemo(() => {
    if (!normalizedQuery) return keyTopics;
    return keyTopics.filter(
      (t) =>
        t.topicTitle.toLowerCase().includes(normalizedQuery) ||
        t.gsPaper.toLowerCase().includes(normalizedQuery) ||
        t.subject.toLowerCase().includes(normalizedQuery)
    );
  }, [keyTopics, normalizedQuery]);

  const totalCount = commonNews.length + keyTopics.length;
  const visibleCount = filteredCommon.length + filteredKeyTopics.length;

  return (
    <aside
      aria-label="Today's CA Synopsis"
      className="w-full rounded-2xl bg-[#101A2B]/90 backdrop-blur-md border border-[#293A52] shadow-[0_18px_42px_-18px_rgba(2,8,22,0.85)] overflow-hidden flex flex-col lg:max-h-[calc(100vh-7.5rem)]"
    >
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-[#22324B] bg-[#141F33]/85 shrink-0 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#1677F8]/15 border border-[#3478F6]/35 text-[#3294FF] flex items-center justify-center shrink-0">
                <ListChecks className="w-4 h-4" />
              </div>
              <h2 className="text-[15px] sm:text-lg font-bold text-[#F4F7FC] tracking-tight leading-tight">
                Today&apos;s CA Synopsis
              </h2>
            </div>
            <p className="text-xs text-[#94A3B8] mt-1">
              All important news and topics at a glance.
            </p>
          </div>

          {/* Panel Action Controls: Search, Refresh, Expand/Collapse */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                if (searchOpen) setSearchQuery('');
              }}
              title="Search synopsis topics"
              aria-label="Search synopsis topics"
              className={`p-1.5 sm:p-2 rounded-xl border transition-colors cursor-pointer ${
                searchOpen
                  ? 'bg-[#1677F8] border-[#1677F8] text-white'
                  : 'bg-[#0F1726] border-[#293A52] text-[#94A3B8] hover:text-white hover:border-[#3294FF]'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
            </button>

            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing || loading}
                title="Refresh synopsis"
                aria-label="Refresh synopsis"
                className="p-1.5 sm:p-2 rounded-xl bg-[#0F1726] border border-[#293A52] text-[#94A3B8] hover:text-white hover:border-[#3294FF] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing || loading ? 'animate-spin text-[#3294FF]' : ''}`} />
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsCollapsed((prev) => !prev)}
              title={isCollapsed ? 'Expand Synopsis' : 'Collapse Synopsis'}
              aria-label={isCollapsed ? 'Expand Synopsis' : 'Collapse Synopsis'}
              className="p-1.5 sm:p-2 rounded-xl bg-[#0F1726] border border-[#293A52] text-[#94A3B8] hover:text-white hover:border-[#3294FF] transition-colors cursor-pointer"
            >
              {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>

            {onCloseMobileDrawer && (
              <button
                type="button"
                onClick={onCloseMobileDrawer}
                title="Close Synopsis Drawer"
                aria-label="Close Synopsis Drawer"
                className="lg:hidden p-1.5 sm:p-2 rounded-xl bg-[#0F1726] border border-[#293A52] text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Date & Topic Counter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0F1726] border border-[#293A52] text-[#CBD5E1] font-medium">
            <CalendarDays className="w-3 h-3 text-[#3294FF]" />
            <span>{formattedDate || selectedDate}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1677F8]/15 border border-[#3478F6]/35 text-[#60A5FA] font-bold">
            <Layers className="w-3 h-3" />
            <span>
              {normalizedQuery ? `${visibleCount} / ${totalCount}` : totalCount} {totalCount === 1 ? 'Topic' : 'Topics'}
            </span>
          </span>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="relative animate-in fade-in duration-150">
            <Search className="w-3.5 h-3.5 text-[#778397] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter topics, GS paper, or subject..."
              autoFocus
              className="w-full pl-8 pr-8 py-2 rounded-xl bg-[#080F1D] border border-[#293A52] focus:border-[#3478F6] text-xs text-[#F4F7FC] placeholder:text-[#64748B] outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Collapsible Scrollable Content Area */}
      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 custom-scrollbar">
          {loading ? (
            <div className="py-12 text-center space-y-2">
              <RefreshCw className="w-5 h-5 text-[#3294FF] animate-spin mx-auto" />
              <p className="text-xs text-[#94A3B8]">Loading Today&apos;s CA Synopsis...</p>
            </div>
          ) : !isAvailable || totalCount === 0 ? (
            <div className="py-10 px-4 text-center rounded-xl bg-[#0D1524] border border-[#22324B] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#1677F8]/10 border border-[#3478F6]/25 text-[#3294FF] flex items-center justify-center mx-auto">
                <ListChecks className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-semibold text-[#E2E8F0]">
                  No Synopsis Published for {selectedDate}
                </p>
                <p className="text-[11px] text-[#8FA3BF] leading-relaxed">
                  Daily articles remain readable in the feed on the left. Switch dates or refresh once the editorial synopsis is published.
                </p>
              </div>
              {onRefresh && (
                <button
                  type="button"
                  onClick={onRefresh}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-semibold text-[#CBD5E1] cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3 text-[#3294FF]" />
                  <span>Check Again</span>
                </button>
              )}
            </div>
          ) : visibleCount === 0 ? (
            <div className="py-8 text-center rounded-xl bg-[#0D1524] border border-[#22324B] space-y-2">
              <p className="text-xs text-[#94A3B8]">
                No synopsis topics matched &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-semibold text-[#3294FF] hover:underline cursor-pointer"
              >
                Clear search
              </button>
            </div>
          ) : (
            <>
              {/* A. COMMON NEWS */}
              {filteredCommon.length > 0 && (
                <section aria-label="Common News" className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[#3294FF]" />
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
                        Common News
                      </h3>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1677F8]/15 text-[#60A5FA] border border-[#3478F6]/30">
                      {filteredCommon.length}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {filteredCommon.map((topic) => {
                      const isActive = Boolean(activeTopicArticleId && topic.articleId === activeTopicArticleId);
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => onSelectTopic(topic)}
                          className={`group w-full text-left px-3.5 py-2.5 rounded-xl border transition-all duration-150 flex items-center justify-between gap-2.5 cursor-pointer ${
                            isActive
                              ? 'bg-[#172A4A] border-[#3478F6] text-white'
                              : 'bg-[#0D1626]/90 border-[#22324B] hover:border-[#3478F6]/60 hover:bg-[#14223A] text-[#E2E8F0]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-xs sm:text-[13px] font-semibold leading-snug group-hover:text-white">
                              {topic.topicTitle}
                            </div>
                            <div className="text-[10px] text-[#7E95B4] mt-0.5 truncate">
                              {topic.gsPaper} · {topic.subject}
                            </div>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#3294FF] shrink-0 transition-colors" />
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* B. TODAY'S KEY TOPICS (ONE UNIFIED NUMBERED LIST — NO NEWSPAPER SEPARATION) */}
              {filteredKeyTopics.length > 0 && (
                <section aria-label="Today's Key Topics" className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5">
                      <ListChecks className="w-3.5 h-3.5 text-[#3294FF]" />
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#CBD5E1]">
                        Today&apos;s Key Topics
                      </h3>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#172235] text-[#CBD5E1] border border-[#293A52]">
                      {filteredKeyTopics.length} Unified
                    </span>
                  </div>

                  <ol className="space-y-1.5">
                    {filteredKeyTopics.map((topic, index) => {
                      const isActive = Boolean(activeTopicArticleId && topic.articleId === activeTopicArticleId);
                      return (
                        <li key={topic.id}>
                          <button
                            type="button"
                            onClick={() => onSelectTopic(topic)}
                            className={`group w-full text-left px-3 py-2 rounded-xl border transition-all duration-150 flex items-start gap-2.5 cursor-pointer ${
                              isActive
                                ? 'bg-[#172A4A] border-[#3478F6] text-white'
                                : 'bg-[#0C1422]/85 border-transparent hover:border-[#293A52] hover:bg-[#131F34] text-[#CBD5E1]'
                            }`}
                          >
                            <span
                              className={`min-w-[24px] h-6 rounded-md text-[11px] font-bold font-mono flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                isActive
                                  ? 'bg-[#3478F6] text-white'
                                  : 'bg-[#172235] text-[#3294FF] border border-[#293A52] group-hover:border-[#3478F6]/50'
                              }`}
                            >
                              {index + 1}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="text-xs sm:text-[13px] font-medium leading-snug text-[#E2E8F0] group-hover:text-white">
                                {topic.topicTitle}
                              </div>
                              <div className="text-[10px] text-[#7E95B4] mt-0.5 truncate">
                                {topic.gsPaper} · {topic.subject}
                              </div>
                            </div>

                            <ArrowUpRight className="w-3.5 h-3.5 text-[#475569] group-hover:text-[#3294FF] shrink-0 mt-1 transition-colors" />
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              )}
            </>
          )}
        </div>
      )}
    </aside>
  );
};
