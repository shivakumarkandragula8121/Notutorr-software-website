import React from 'react';
import { Target } from 'lucide-react';

interface DifficultyAnalysisCardProps {
  data: {
    level: 'Easy' | 'Medium' | 'Hard';
    count: number;
    percentage: number;
    color: string;
  }[];
  totalQuestions: number;
}

export const DifficultyAnalysisCard: React.FC<DifficultyAnalysisCardProps> = ({
  data,
  totalQuestions,
}) => {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  let accumulatedOffset = 0;
  const total = totalQuestions || 1;

  return (
    <div className="bg-white rounded-2xl p-5 border border-[#DFE7F3] shadow-xs flex flex-col justify-between space-y-4 h-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#F0F4FA] pb-3">
        <div className="flex items-center gap-2 text-[#111B3A]">
          <Target className="w-4 h-4 text-[#16A36A]" />
          <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#111B3A]">
            Difficulty Analysis
          </h2>
        </div>
      </div>

      {/* Donut Chart & Center Counter */}
      <div className="flex flex-col items-center justify-center py-2 space-y-3">
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90 transform">
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke="#F1F5F9"
              strokeWidth="14"
            />
            {data.map((item) => {
              const strokeDasharray = `${(item.count / total) * circumference} ${circumference}`;
              const strokeDashoffset = -accumulatedOffset;
              accumulatedOffset += (item.count / total) * circumference;

              return (
                <circle
                  key={item.level}
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth="14"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-300"
                />
              );
            })}
          </svg>

          {/* Center Question Counter */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-lg font-black text-[#111B3A] leading-none">
              {totalQuestions}
            </span>
            <span className="text-[10px] text-[#68758B] uppercase font-bold mt-0.5">Total</span>
          </div>
        </div>

        {/* Clear Legend with counts and percentages */}
        <div className="w-full space-y-2 pt-1 border-t border-gray-100">
          {data.map((item) => (
            <div key={item.level} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-semibold text-[#111B3A] text-[11px]">{item.level}</span>
              </div>
              <div className="flex items-center gap-1.5 font-bold">
                <span className="text-[#111B3A] text-xs">{item.count} Qs</span>
                <span className="text-[10px] text-[#68758B]">({item.percentage}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
