import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Bookmark,
  Share2,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Target,
  Layers,
  ArrowRight,
  Check,
  RotateCcw,
} from 'lucide-react';
import {
  NewsArticle,
  NewspaperSource,
  CurrentAffairsService,
} from '../../../services/currentAffairsService';

interface TodaysNewsAnalysisViewProps {
  articles: NewsArticle[];
  selectedArticleId: string;
  onSelectArticle: (id: string) => void;
  selectedSource: NewspaperSource;
  onSelectSource: (source: NewspaperSource) => void;
  currentDate: string;
  onDateChange: (date: string) => void;
  availableDates: string[];
  onOpenPracticeMCQ?: (article: NewsArticle) => void;
}

export const TodaysNewsAnalysisView: React.FC<TodaysNewsAnalysisViewProps> = ({
  articles,
  selectedArticleId,
  onSelectArticle,
  selectedSource,
  onSelectSource,
  currentDate,
  onDateChange,
  availableDates,
  onOpenPracticeMCQ,
}) => {
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    CurrentAffairsService.getBookmarkedIds()
  );
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const activeArticle =
    articles.find((a) => a.id === selectedArticleId) || articles[0];

  const handleToggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    CurrentAffairsService.toggleBookmark(id);
    setBookmarkedIds(CurrentAffairsService.getBookmarkedIds());
  };

  const handleShare = () => {
    if (!activeArticle) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `Notutorr IAS Daily Analysis: "${activeArticle.headline}" (${activeArticle.sourceCitation})`
      );
    }
    setShareFeedback('Article summary copied to clipboard!');
    setTimeout(() => setShareFeedback(null), 2500);
  };

  const handlePrevDate = () => {
    const idx = availableDates.indexOf(currentDate);
    if (idx < availableDates.length - 1) {
      onDateChange(availableDates[idx + 1]);
    }
  };

  const handleNextDate = () => {
    const idx = availableDates.indexOf(currentDate);
    if (idx > 0) {
      onDateChange(availableDates[idx - 1]);
    }
  };

  const sourceTabs: NewspaperSource[] = ['All', 'The Hindu', 'Indian Express', 'PIB', 'Others'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* =========================================================================
          LEFT COLUMN: NEWS LIST (5 cols on Desktop)
         ========================================================================= */}
      <div className="lg:col-span-5 space-y-4">
        {/* Header & Date Controls */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#DFE7F3] shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-[#111B3A] tracking-tight">
              Today&apos;s News Analysis
            </h2>
            <span className="text-[11px] font-extrabold bg-[#EEF5FF] text-[#145BE8] px-2.5 py-0.5 rounded-full">
              {articles.length} Stories
            </span>
          </div>

          {/* Date Selector Navigation with Arrows */}
          <div className="flex items-center justify-between gap-2 p-2 bg-[#F8FAFD] rounded-xl border border-[#DFE7F3]">
            <button
              type="button"
              onClick={handlePrevDate}
              disabled={availableDates.indexOf(currentDate) >= availableDates.length - 1}
              className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-gray-700"
              title="Previous Edition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 text-xs font-bold text-[#111B3A]">
              <Calendar className="w-3.5 h-3.5 text-[#145BE8]" />
              <select
                value={currentDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="bg-transparent border-none text-xs font-bold text-[#111B3A] focus:outline-hidden cursor-pointer"
              >
                {availableDates.map((d) => (
                  <option key={d} value={d}>
                    {d === '2026-11-02' ? `Today (${d})` : d}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextDate}
              disabled={availableDates.indexOf(currentDate) <= 0}
              className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-gray-700"
              title="Next Edition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Newspaper Source Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none pt-1">
            {sourceTabs.map((src) => {
              const isSelected = selectedSource === src;

              return (
                <button
                  key={src}
                  type="button"
                  onClick={() => onSelectSource(src)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    isSelected
                      ? 'bg-[#145BE8] text-white shadow-2xs'
                      : 'bg-gray-100 text-[#68758B] hover:bg-gray-200 hover:text-[#111B3A]'
                  }`}
                >
                  {src}
                </button>
              );
            })}
          </div>
        </div>

        {/* Article Cards List */}
        <div className="space-y-3">
          {articles.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 border border-[#DFE7F3] text-center space-y-2">
              <p className="text-xs text-gray-500">No articles found for selected newspaper source.</p>
              <button
                type="button"
                onClick={() => onSelectSource('All')}
                className="text-xs font-bold text-[#145BE8] hover:underline"
              >
                Reset to All Sources
              </button>
            </div>
          ) : (
            articles.map((article) => {
              const isSelected = activeArticle?.id === article.id;
              const isBookmarked = bookmarkedIds.includes(article.id);

              return (
                <div
                  key={article.id}
                  onClick={() => onSelectArticle(article.id)}
                  className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-xs space-y-2.5 ${
                    isSelected
                      ? 'bg-white border-[#145BE8] ring-2 ring-[#145BE8]/20 shadow-xs'
                      : 'bg-white border-[#DFE7F3] hover:border-[#145BE8]/50 hover:bg-[#FAFBFD]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Small Thumbnail */}
                    <img
                      src={article.thumbnailUrl}
                      alt={article.headline}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-gray-200 shadow-2xs"
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-[#68758B]">
                        <span className="font-semibold truncate text-[#145BE8]">{article.source}</span>
                        <span>{article.readTimeMinutes} min read</span>
                      </div>

                      {/* Headline */}
                      <h3
                        className={`text-xs sm:text-sm font-bold leading-snug line-clamp-2 transition-colors ${
                          isSelected ? 'text-[#145BE8]' : 'text-[#111B3A]'
                        }`}
                      >
                        {article.headline}
                      </h3>
                    </div>

                    {/* Bookmark Toggle */}
                    <button
                      type="button"
                      onClick={(e) => handleToggleBookmark(article.id, e)}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                        isBookmarked
                          ? 'border-amber-300 bg-amber-50 text-amber-600'
                          : 'border-transparent text-gray-400 hover:text-gray-600'
                      }`}
                      title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Article'}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  {/* GS Syllabus & Topic Tags */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-gray-100">
                    {article.gsTags.map((gs) => (
                      <span
                        key={gs}
                        className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#EEF5FF] text-[#145BE8]"
                      >
                        {gs}
                      </span>
                    ))}
                    {article.categoryTags.slice(0, 2).map((cat) => (
                      <span
                        key={cat}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* =========================================================================
          RIGHT COLUMN: ARTICLE READING PANEL (7 cols on Desktop)
         ========================================================================= */}
      <div className="lg:col-span-7 space-y-5 sticky top-4">
        {activeArticle ? (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DFE7F3] shadow-xs space-y-6 animate-in fade-in duration-150">
            {/* Top Meta Bar */}
            <div className="border-b border-[#F0F4FA] pb-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#145BE8] bg-[#EEF5FF] px-3 py-1 rounded-full">
                    {activeArticle.sourceCitation}
                  </span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs font-semibold text-gray-500">
                    {activeArticle.displayDate}
                  </span>
                </div>

                {/* Bookmark & Share Icons */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleShare}
                    className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-[#145BE8] transition-colors cursor-pointer"
                    title="Share Article"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleBookmark(activeArticle.id)}
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                      bookmarkedIds.includes(activeArticle.id)
                        ? 'border-amber-300 bg-amber-50 text-amber-600'
                        : 'border-gray-200 text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                    }`}
                    title="Bookmark Article"
                  >
                    <Bookmark
                      className={`w-4 h-4 ${
                        bookmarkedIds.includes(activeArticle.id) ? 'fill-current' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {shareFeedback && (
                <div className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{shareFeedback}</span>
                </div>
              )}

              {/* Main Article Headline */}
              <h1 className="text-xl sm:text-2xl font-black text-[#111B3A] leading-snug">
                {activeArticle.headline}
              </h1>

              {/* Tags Strip */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {activeArticle.gsTags.map((gs) => (
                  <span
                    key={gs}
                    className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#EEF5FF] text-[#145BE8]"
                  >
                    {gs}
                  </span>
                ))}
                {activeArticle.categoryTags.map((cat) => (
                  <span
                    key={cat}
                    className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>

            {/* 1. Summary Section */}
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#145BE8] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#145BE8]" />
                <span>Executive Summary</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#111B3A] leading-relaxed font-normal bg-[#FAFBFD] p-4 rounded-2xl border border-[#DFE7F3]">
                {activeArticle.summary}
              </p>
            </div>

            {/* 2. Key Highlights Section */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#145BE8] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#145BE8]" />
                <span>Key Examination Highlights</span>
              </h3>
              <ul className="space-y-2 pl-2 text-xs sm:text-sm">
                {activeArticle.keyHighlights.map((hl, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-[#334155] leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#145BE8] shrink-0 mt-2" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. Key Concepts Card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#FAF8FF] to-[#F2EEFF] border border-[#E3D8FC] p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#7C3AED]">
                <Layers className="w-4 h-4" />
                <h3 className="text-xs font-black uppercase tracking-wider text-[#7C3AED]">
                  Core Concepts &amp; Terminology
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {activeArticle.keyConcepts.map((kc, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white/90 rounded-xl border border-purple-100/80 shadow-2xs text-xs space-y-0.5"
                  >
                    <span className="font-extrabold text-[#7C3AED] block">{kc.term}</span>
                    <p className="text-gray-700 leading-relaxed text-[11px] font-normal">
                      {kc.definition}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. GS Syllabus Mapping */}
            <div className="space-y-2 pt-1 border-t border-gray-100">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#68758B]">
                UPSC CSE Syllabus Linkage
              </h3>
              <div className="space-y-1.5">
                {activeArticle.gsMapping.map((map, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs flex items-start gap-2"
                  >
                    <span className="font-black text-[#145BE8] shrink-0">{map.paper}:</span>
                    <span className="text-gray-700">{map.topic}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Practice MCQs Card */}
            <div className="rounded-2xl bg-gradient-to-r from-[#EEF5FF] via-[#E8F1FD] to-[#EEF5FF] border border-[#BED7FD] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[#145BE8] font-black text-xs uppercase tracking-wide">
                  <Target className="w-4 h-4" />
                  <span>Practice Curated MCQs</span>
                </div>
                <h4 className="text-sm font-bold text-[#111B3A]">
                  Test Your Retention on This Article
                </h4>
                <p className="text-[11px] text-[#68758B]">
                  <strong>{activeArticle.attemptedCount.toLocaleString()} aspirants</strong> have attempted today.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenPracticeMCQ && onOpenPracticeMCQ(activeArticle)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#145BE8] hover:bg-[#0F47B8] text-white text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer shrink-0"
              >
                <span>Attempt Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 border border-[#DFE7F3] text-center space-y-2">
            <BookOpen className="w-8 h-8 text-gray-300 mx-auto" />
            <h3 className="text-sm font-bold text-[#111B3A]">Select an Article to Read</h3>
            <p className="text-xs text-[#68758B]">
              Choose any news report on the left to read its full UPSC breakdown.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
