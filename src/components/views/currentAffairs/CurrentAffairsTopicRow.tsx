import React from 'react';
import { ChevronDown, ChevronUp, FileText, Newspaper } from 'lucide-react';
import { DailyCurrentAffairsTopic } from '../../../types/currentAffairs';
import { CurrentAffairsWordDocDrawer } from './CurrentAffairsWordDocDrawer';

interface CurrentAffairsTopicRowProps {
  topic: DailyCurrentAffairsTopic;
  isExpanded: boolean;
  onToggle: () => void;
}

export const CurrentAffairsTopicRow: React.FC<CurrentAffairsTopicRowProps> = ({
  topic,
  isExpanded,
  onToggle,
}) => {
  return (
    <div className="w-full transition-all duration-200">
      {/* 1. TOPIC ROW CARD */}
      <div
        onClick={onToggle}
        className={`group w-full p-4 sm:p-5 rounded-2xl bg-white border transition-all duration-200 cursor-pointer ${
          isExpanded
            ? 'border-rose-400 shadow-[0_6px_20px_rgba(225,29,72,0.08)] bg-gradient-to-r from-rose-50/20 via-white to-white'
            : 'border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-slate-300 hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)]'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          {/* LEFT SIDE: Serial number, Topic name, Paper name, Subject name, Source */}
          <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
            {/* Serial Number Badge */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs sm:text-sm shadow-2xs transition-colors duration-200 ${
                isExpanded
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-50 border border-rose-200/80 text-rose-700 group-hover:bg-rose-100'
              }`}
            >
              {topic.serialNo}
            </div>

            <div className="min-w-0 flex-1">
              {/* Badges strip: Paper name, Subject name, Source */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200">
                  {topic.paperName}
                </span>

                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[10px] font-semibold border border-amber-200">
                  {topic.subjectName}
                </span>

                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium border border-slate-200">
                  <Newspaper className="w-2.5 h-2.5 text-slate-500" />
                  {topic.source}
                </span>
              </div>

              {/* Topic Name */}
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-rose-700 transition-colors leading-snug">
                {topic.topicName}
              </h3>

              {/* Context Summary Preview */}
              <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1 mt-0.5 font-normal">
                {topic.summary}
              </p>
            </div>
          </div>

          {/* RIGHT SIDE: Dropdown Toggle Button */}
          <div className="shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
              className={`group/btn flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all duration-200 cursor-pointer ${
                isExpanded
                  ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs'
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
