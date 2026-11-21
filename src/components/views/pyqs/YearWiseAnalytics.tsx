import React from 'react';
import { Calendar, PieChart, BarChart2, Layers } from 'lucide-react';
import { PYQService } from '../../../services/pyqService';

interface YearWiseAnalyticsProps {
  selectedYear: number | 'all';
  onYearChange: (year: number | 'all') => void;
  availableYears: (number | 'all')[];
}

export const YearWiseAnalytics: React.FC<YearWiseAnalyticsProps> = ({
  selectedYear,
  onYearChange,
  availableYears,
}) => {
  const analysis = PYQService.getYearAnalysis(selectedYear);

  // SVG Donut calculation
  const totalCount = analysis.totalQuestions || 1;
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  let accumulatedOffset = 0;

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DFE7F3] shadow-xs space-y-5">
      {/* Header with Year Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0F4FA] pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-black text-[#111B3A] tracking-tight">
            Year-wise Analysis
          </h2>
          <p className="text-xs text-[#68758B] mt-0.5">
            Statistical breakdown of UPSC CSE Prelims questions for {selectedYear === 'all' ? 'All Recent Cycles (2020-2026)' : `Year ${selectedYear}`}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <label htmlFor="pyq-year-select" className="text-xs font-bold text-[#68758B] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#145BE8]" />
            <span>Select Year:</span>
          </label>
          <select
            id="pyq-year-select"
            value={selectedYear}
            onChange={(e) => {
              const val = e.target.value === 'all' ? 'all' : Number(e.target.value);
              onYearChange(val);
            }}
            className="text-xs font-bold bg-[#F7F9FD] border border-[#DFE7F3] text-[#111B3A] rounded-xl px-3 py-1.5 focus:outline-hidden focus:border-[#145BE8] cursor-pointer"
          >
            {availableYears.map((y) => (
              <option key={String(y)} value={y}>
                {y === 'all' ? 'All Years (Aggregated)' : `UPSC CSE ${y}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3 Horizontally Aligned Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* CARD 1: SUBJECT-WISE MCQ DISTRIBUTION */}
        <div className="p-4 rounded-xl border border-[#DFE7F3] bg-[#FAFBFD] flex flex-col justify-between space-y-3">
          <div className="flex items-center gap-2 text-[#111B3A] border-b border-gray-100 pb-2">
            <PieChart className="w-4 h-4 text-[#145BE8]" />
            <h3 className="text-xs font-black uppercase tracking-wider text-[#111B3A]">
              Subject Distribution
            </h3>
          </div>

          {/* Donut Chart with Legend */}
          <div className="flex items-center gap-3">
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90 transform">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="transparent"
                  stroke="#E2E8F0"
                  strokeWidth="14"
                />
                {analysis.subjectDistribution.map((item: { subject: string; count: number; percentage: number; color: string }) => {
                  const strokeDasharray = `${(item.count / totalCount) * circumference} ${circumference}`;
                  const strokeDashoffset = -accumulatedOffset;
                  accumulatedOffset += (item.count / totalCount) * circumference;

                  return (
                    <circle
                      key={item.subject}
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
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-xs font-black text-[#111B3A] leading-none">
                  {analysis.totalQuestions}
                </span>
                <span className="text-[9px] text-[#68758B] uppercase font-bold mt-0.5">MCQs</span>
              </div>
            </div>

            {/* Scrollable Mini Legend */}
            <div className="flex-1 space-y-1.5 max-h-24 overflow-y-auto pr-1">
              {analysis.subjectDistribution.slice(0, 4).map((item: { subject: string; count: number; percentage: number; color: string }) => (
                <div key={item.subject} className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[#111B3A] truncate font-medium">{item.subject}</span>
                  </div>
                  <span className="text-[10px] font-bold text-[#68758B] ml-1 shrink-0">
                    {item.percentage}% ({item.count})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CARD 2: DIFFICULTY ANALYSIS */}
        <div className="p-4 rounded-xl border border-[#DFE7F3] bg-[#FAFBFD] flex flex-col justify-between space-y-3">
          <div className="flex items-center gap-2 text-[#111B3A] border-b border-gray-100 pb-2">
            <BarChart2 className="w-4 h-4 text-[#16A36A]" />
            <h3 className="text-xs font-black uppercase tracking-wider text-[#111B3A]">
              Difficulty Analysis
            </h3>
          </div>

          <div className="space-y-2.5">
            {analysis.difficultyDistribution.map((item: { level: string; count: number; percentage: number; color: string }) => (
              <div key={item.level} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111B3A] text-[11px]">{item.level}</span>
                  <span className="font-bold text-[#68758B] text-[11px]">
                    {item.percentage}% ({item.count} Qs)
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CARD 3: QUESTION TYPE ANALYSIS */}
        <div className="p-4 rounded-xl border border-[#DFE7F3] bg-[#FAFBFD] flex flex-col justify-between space-y-3">
          <div className="flex items-center gap-2 text-[#111B3A] border-b border-gray-100 pb-2">
            <Layers className="w-4 h-4 text-[#7C3AED]" />
            <h3 className="text-xs font-black uppercase tracking-wider text-[#111B3A]">
              Question Type Analysis
            </h3>
          </div>

          <div className="space-y-2">
            {analysis.typeDistribution.map((item: { type: string; count: number; percentage: number; color: string }) => (
              <div key={item.type} className="space-y-0.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-[#111B3A] truncate">{item.type}</span>
                  <span className="font-bold text-[#68758B] text-[10px]">
                    {item.percentage}% ({item.count})
                  </span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
