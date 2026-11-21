import React from 'react';
import { Calendar, ChevronRight, CheckCircle2 } from 'lucide-react';

interface UniformYearGridProps {
  selectedYear: number;
  onSelectYear: (year: number) => void;
  availableYears: number[];
}

export const UniformYearGrid: React.FC<UniformYearGridProps> = ({
  selectedYear,
  onSelectYear,
  availableYears,
}) => {
  return (
    <div className="space-y-2.5 pt-1">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-wider text-[#68758B] flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#145BE8]" />
          <span>Select Examination Year Cycle</span>
        </h3>
        <span className="text-[11px] font-bold text-[#145BE8]">
          Active: UPSC Prelims {selectedYear}
        </span>
      </div>

      {/* Uniform Grid of Year Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {availableYears.map((year) => {
          const isSelected = selectedYear === year;

          return (
            <button
              key={year}
              type="button"
              onClick={() => onSelectYear(year)}
              className={`p-3.5 rounded-2xl border text-center transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-xs flex flex-col items-center justify-center space-y-1 ${
                isSelected
                  ? 'border-[#145BE8] bg-[#EEF5FF] ring-2 ring-[#145BE8]/20 scale-105'
                  : 'border-[#DFE7F3] bg-white hover:border-[#145BE8]/50 hover:bg-[#FAFBFD]'
              }`}
            >
              <div className="flex items-center justify-center gap-1">
                <span
                  className={`text-base font-black tracking-tight ${
                    isSelected ? 'text-[#145BE8]' : 'text-[#111B3A]'
                  }`}
                >
                  {year}
                </span>
                {isSelected && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#145BE8] shrink-0" />
                )}
              </div>
              <span
                className={`text-[10px] font-semibold leading-tight block ${
                  isSelected ? 'text-[#145BE8]' : 'text-[#68758B]'
                }`}
              >
                GS Paper I
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
