import React from 'react';
import { Bookmark, ChevronDown, ChevronUp, FileText, Newspaper } from 'lucide-react';
import { DailyCurrentAffairsTopic } from '../../../types/currentAffairs';
import { CurrentAffairsWordDocDrawer } from './CurrentAffairsWordDocDrawer';

interface CurrentAffairsTopicRowProps {
  topic: DailyCurrentAffairsTopic;
  isExpanded: boolean;
  isBookmarked?: boolean;
  isHighlighted?: boolean;
  onToggle: () => void;
  onToggleBookmark?: (id: string) => void;
}

export const CurrentAffairsTopicRow: React.FC<CurrentAffairsTopicRowProps> = ({
  topic,
  isExpanded,
  isBookmarked = false,
  isHighlighted = false,
  onToggle,
  onToggleBookmark,
}) => {
  return (
    <div id={`ca-topic-row-${topic.id}`} className="w-full transition-all duration-200 scroll-mt-5">
      {/* 1. TOPIC ROW CARD */}
      <div
        onClick={onToggle}
        className={`group w-full p-4 sm:p-5 rounded-[14px] bg-[#172235] border transition-all duration-200 cursor-pointer text-[#F4F7FC] ${
          isHighlighted
            ? 'border-[#3294FF] ring-2 ring-[#3294FF]/40 bg-[#1B293D] shadow-lg shadow-blue-500/15'
            : isExpanded
            ? 'border-[#1677F8] shadow-lg shadow-blue-500/10 bg-[#1B293D]'
            : 'border-[#293A52] hover:border-[#3294FF] hover:bg-[#1B293D]'
        }`}
      >
        <div className="flex items-start sm:items-center justify-between gap-3 sm:gap-4">
          {/* LEFT SIDE: Serial number, Topic name, Paper name, Subject name, Source */}
          <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
            {/* Serial Number Badge */}
            <div
              className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 font-bold text-xs sm:text-sm transition-colors duration-200 ${
                isExpanded
                  ? 'bg-[#1677F8] text-white shadow-xs'
                  : 'bg-[#141B26] border border-[#293A52] text-[#3294FF] group-hover:border-[#3294FF]'
              }`}
            >
              {topic.serialNo}
            </div>

            <div className="min-w-0 flex-1">
              {/* Badges strip: Paper name, Subject name, Source */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#141B26] text-[#3294FF] text-[10px] font-bold border border-[#293A52]">
                  {topic.paperName}
                </span>

                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#141B26] text-amber-300 text-[10px] font-semibold border border-[#293A52]">
                  {topic.subjectName}
                </span>

                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#141B26] text-[#A6B1C2] text-[10px] font-medium border border-[#293A52]">
                  <Newspaper className="w-2.5 h-2.5 text-[#778397]" />
                  {topic.source}
                </span>
              </div>

              {/* Topic Name */}
              <h3 className="text-xs sm:text-sm font-bold text-[#F4F7FC] group-hover:text-[#3294FF] transition-colors leading-snug">
                {topic.topicName}
              </h3>

              {/* Topic Tags & Context Summary Preview */}
              {topic.tags && topic.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1 mt-1.5">
                  {topic.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 rounded bg-[#101827] border border-white/[0.06] text-[10px] text-[#8FA3BF]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <p className="text-[11px] sm:text-xs text-[#A6B1C2] line-clamp-2 mt-1.5 font-normal leading-relaxed">
                {topic.summary}
              </p>
            </div>
          </div>

          {/* RIGHT SIDE: Bookmark + Read Document Toggle */}
          <div className="shrink-0 flex items-center gap-1.5 sm:gap-2">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleBookmark(topic.id);
                }}
                title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Article'}
                aria-label={isBookmarked ? 'Remove Bookmark' : 'Bookmark Article'}
                className={`p-2 rounded-[10px] border transition-colors cursor-pointer ${
                  isBookmarked
                    ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                    : 'bg-[#141B26] border-[#293A52] text-[#778397] hover:text-amber-300 hover:border-amber-400/40'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
              className={`group/btn flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border text-xs font-bold transition-all duration-200 cursor-pointer ${
                isExpanded
                  ? 'bg-[#1677F8] border-[#1677F8] text-white shadow-xs'
                  : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] hover:border-[#3294FF] hover:bg-[#1B293D]'
              }`}
              title={isExpanded ? 'Collapse Analysis' : 'Expand Editorial Document'}
            >
              <FileText className="w-3.5 h-3.5 hidden sm:inline-block" />
              <span className="hidden sm:inline">
                {isExpanded ? 'Close Analysis' : 'Read Document'}
              </span>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4 transition-transform" />
              ) : (
                <ChevronDown className="w-4 h-4 transition-transform group-hover/btn:translate-y-0.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. EXPANDED WORD-DOCUMENT DRAWER */}
      {isExpanded && (
        <div className="w-full mt-2.5 mb-5 px-1 sm:px-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <CurrentAffairsWordDocDrawer topic={topic} />
        </div>
      )}
    </div>
  );
};
