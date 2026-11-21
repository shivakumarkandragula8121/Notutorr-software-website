import React from 'react';
import { Calendar, ChevronRight, BookOpen, Clock, ArrowRight } from 'lucide-react';
import {
  CurrentAffairsService,
  NewsArticle,
} from '../../../services/currentAffairsService';

interface PreviousDaysViewProps {
  onSelectDate: (date: string) => void;
  onNavigateToAnalysis: () => void;
}

export const PreviousDaysView: React.FC<PreviousDaysViewProps> = ({
  onSelectDate,
  onNavigateToAnalysis,
}) => {
  const dates = CurrentAffairsService.getAllDates();

  const handleOpenDate = (d: string) => {
    onSelectDate(d);
    onNavigateToAnalysis();
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DFE7F3] shadow-xs space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F0F4FA] pb-5">
        <div>
          <div className="flex items-center gap-2 text-[#145BE8]">
            <Calendar className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-black text-[#111B3A]">
              Previous Daily Current Affairs Archives
            </h2>
          </div>
          <p className="text-xs text-[#68758B] mt-1">
            Browse and revise daily editorial summaries and Prelims pointers from earlier dates.
          </p>
        </div>
      </div>

      {/* Archives Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {dates.map((dateStr) => {
          const dayArticles = CurrentAffairsService.getArticles(dateStr);
          const isToday = dateStr === '2026-11-02';

          return (
            <div
              key={dateStr}
              onClick={() => handleOpenDate(dateStr)}
              className="group p-5 rounded-2xl border border-[#DFE7F3] bg-gradient-to-b from-white to-[#FAFBFD] hover:border-[#145BE8] hover:shadow-xs transition-all cursor-pointer space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#145BE8] text-xs font-black">
                    <Calendar className="w-4 h-4" />
                    <span>{dateStr}</span>
                  </div>

                  {isToday ? (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Today
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-gray-400">Archived</span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-[#111B3A] group-hover:text-[#145BE8] transition-colors">
                  {dayArticles.length} Editorial Stories Analyzed
                </h3>

                <ul className="space-y-1.5 text-xs text-gray-600">
                  {dayArticles.slice(0, 2).map((a) => (
                    <li key={a.id} className="truncate flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#145BE8] shrink-0" />
                      <span className="truncate">{a.headline}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-[#145BE8]">
                <span>Load Edition</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
