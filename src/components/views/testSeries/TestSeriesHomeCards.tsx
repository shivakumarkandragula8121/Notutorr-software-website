import React from 'react';
import { CheckSquare, FileText, ArrowRight, BookOpen, PenTool } from 'lucide-react';

interface TestSeriesHomeCardsProps {
  onSelectCategory: (category: 'prelims' | 'mains') => void;
  prelimsCount?: number;
  mainsCount?: number;
}

export const TestSeriesHomeCards: React.FC<TestSeriesHomeCardsProps> = ({
  onSelectCategory,
  prelimsCount = 20,
  mainsCount = 7,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
      {/* 1. PRELIMS CARD */}
      <div
        onClick={() => onSelectCategory('prelims')}
        className="group relative bg-white rounded-3xl p-7 sm:p-9 border border-[#E7EBF0] hover:border-[#173B70] shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between"
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-[#EDF3FA] text-[#173B70] flex items-center justify-center transition-colors group-hover:bg-[#173B70] group-hover:text-white">
              <CheckSquare className="w-6 h-6 stroke-[1.8]" />
            </div>
            <div className="text-xs font-semibold text-[#788397] flex items-center gap-1.5">
              <span>GS &amp; CSAT</span>
              <span aria-hidden="true">·</span>
              <span>{prelimsCount} Subject Disciplines</span>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-[#172033] group-hover:text-[#173B70] transition-colors">
              Prelims
            </h2>
            <p className="text-sm text-[#788397] leading-relaxed">
              Objective multiple-choice practice spanning all 15 General Studies subjects and 5 CSAT disciplines with official UPSC negative marking and detailed analytical solutions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#788397] pt-1">
            <span className="flex items-center gap-1.5 text-[#172033] font-medium">
              <BookOpen className="w-3.5 h-3.5 text-[#315F96]" />
              Subject → Topic → Chapter
            </span>
            <span aria-hidden="true" className="text-[#E7EBF0]">|</span>
            <span>+2 / -0.66 GS Marking</span>
            <span aria-hidden="true" className="text-[#E7EBF0]">|</span>
            <span>Immediate Explanations</span>
          </div>
        </div>

        <div className="pt-8 flex items-center justify-between text-xs font-bold text-[#173B70]">
          <span className="group-hover:translate-x-0.5 transition-transform">
            Start Prelims Practice
          </span>
          <div className="w-8 h-8 rounded-full bg-[#EDF3FA] group-hover:bg-[#173B70] group-hover:text-white flex items-center justify-center transition-colors">
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* 2. MAINS CARD */}
      <div
        onClick={() => onSelectCategory('mains')}
        className="group relative bg-white rounded-3xl p-7 sm:p-9 border border-[#E7EBF0] hover:border-[#173B70] shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between"
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-[#EDF3FA] text-[#173B70] flex items-center justify-center transition-colors group-hover:bg-[#173B70] group-hover:text-white">
              <PenTool className="w-6 h-6 stroke-[1.8]" />
            </div>
            <div className="text-xs font-semibold text-[#788397] flex items-center gap-1.5">
              <span>Papers 1–4, Essay &amp; Optional</span>
              <span aria-hidden="true">·</span>
              <span>{mainsCount} Categories</span>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-[#172033] group-hover:text-[#173B70] transition-colors">
              Mains
            </h2>
            <p className="text-sm text-[#788397] leading-relaxed">
              Descriptive answer writing with mobile scanned PDF upload, handwriting OCR extraction, student verification editor, and 8-criteria comprehensive AI evaluation reports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#788397] pt-1">
            <span className="flex items-center gap-1.5 text-[#172033] font-medium">
              <FileText className="w-3.5 h-3.5 text-[#315F96]" />
              Handwritten PDF &amp; OCR
            </span>
            <span aria-hidden="true" className="text-[#E7EBF0]">|</span>
            <span>Rubric Matrix</span>
            <span aria-hidden="true" className="text-[#E7EBF0]">|</span>
            <span>Downloadable Reports</span>
          </div>
        </div>

        <div className="pt-8 flex items-center justify-between text-xs font-bold text-[#173B70]">
          <span className="group-hover:translate-x-0.5 transition-transform">
            Start Mains Practice
          </span>
          <div className="w-8 h-8 rounded-full bg-[#EDF3FA] group-hover:bg-[#173B70] group-hover:text-white flex items-center justify-center transition-colors">
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};
