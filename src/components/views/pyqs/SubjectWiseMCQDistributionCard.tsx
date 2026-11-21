import React from 'react';
import { BarChart3 } from 'lucide-react';

interface SubjectWiseMCQDistributionCardProps {
  year: number;
  data: {
    subject: string;
    count: number;
    percentage: number;
    color: string;
  }[];
}

export const SubjectWiseMCQDistributionCard: React.FC<SubjectWiseMCQDistributionCardProps> = ({
  year,
  data,
}) => {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="bg-white rounded-2xl p-5 border border-[#DFE7F3] shadow-xs flex flex-col justify-between space-y-4 h-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#F0F4FA] pb-3">
        <div className="flex items-center gap-2 text-[#111B3A]">
          <BarChart3 className="w-4 h-4 text-[#145BE8]" />
          <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#111B3A]">
            Subject-wise MCQ Distribution ({year})
          </h2>
        </div>
        <span className="text-[10px] font-bold text-[#68758B]">
          Sorted by Frequency
        </span>
      </div>

      {/* Horizontal Bar Chart List */}
      <div className="space-y-2 flex-1 overflow-y-auto max-h-[290px] pr-1">
        {data.map((item) => {
          const barWidthPercent = Math.max((item.count / maxCount) * 100, 4);

          return (
            <div key={item.subject} className="flex items-center gap-2.5 text-xs">
              {/* Subject Label */}
              <span className="w-36 sm:w-40 truncate text-[11px] font-semibold text-[#111B3A] shrink-0">
                {item.subject}
              </span>

              {/* Progress Bar Container */}
              <div className="flex-1 h-3.5 bg-gray-100/90 rounded-full overflow-hidden relative">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${barWidthPercent}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>

              {/* Question Count Label */}
              <span className="w-8 text-right font-black text-[11px] text-[#111B3A] shrink-0">
                {item.count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
