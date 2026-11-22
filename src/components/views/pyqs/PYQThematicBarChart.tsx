import React from 'react';
import { BarChart3, TrendingUp, Filter } from 'lucide-react';
import { PYQThematicBarItem } from '../../../types/pyqs';

interface PYQThematicBarChartProps {
  data: PYQThematicBarItem[];
  year: number;
  totalQuestions: number;
  selectedSubject?: string;
  onSelectSubject?: (subject: string) => void;
}

export const PYQThematicBarChart: React.FC<PYQThematicBarChartProps> = ({
  data,
  year,
  totalQuestions,
  selectedSubject,
  onSelectSubject,
}) => {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="w-full bg-white rounded-3xl p-5 sm:p-6 border border-[#E8E5DF] shadow-[0_4px_16px_rgba(0,0,0,0.04),inset_0_2px_4px_rgba(255,255,255,0.95)] transition-all">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 shadow-2xs">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Thematic Distribution of Questions ({year})</span>
              <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 text-[10px] font-bold">
                {totalQuestions} Total Questions
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">
              Subject-wise weightage and question density · Dynamic calculation
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span>Click any bar to filter MCQs</span>
        </div>
      </div>

      {/* DYNAMIC BARS LIST */}
      <div className="space-y-2.5">
        {data.map((item) => {
          const isSelected = selectedSubject?.toLowerCase() === item.subject.toLowerCase();
          const barWidth = Math.max((item.count / maxCount) * 100, 6);

          return (
            <div
              key={item.subject}
              onClick={() => onSelectSubject && onSelectSubject(item.subject)}
              className={`group flex items-center gap-3 p-2 rounded-xl transition-all cursor-pointer ${
                isSelected
                  ? 'bg-sky-50/80 ring-1 ring-sky-300'
                  : 'hover:bg-slate-50'
              }`}
            >
              {/* Subject Title */}
              <div className="w-36 sm:w-44 shrink-0 flex items-center justify-between pr-2">
                <span className="text-xs font-bold text-slate-800 group-hover:text-sky-700 transition-colors truncate">
                  {item.subject}
                </span>
              </div>

              {/* Bar Container */}
              <div className="flex-1 h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 relative shadow-inner">
                <div
                  className="h-full rounded-full transition-all duration-500 shadow-2xs"
                  style={{
                    width: `${barWidth}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>

              {/* Count & Percentage Badge */}
              <div className="w-20 sm:w-24 shrink-0 text-right flex items-center justify-end gap-1.5 font-mono">
                <span className="text-xs font-black text-slate-900">
                  {item.count} Qs
                </span>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md">
                  {item.percentage}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
