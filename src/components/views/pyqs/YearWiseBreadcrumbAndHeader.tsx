import React from 'react';
import { Home, ChevronRight, BookOpen, Sparkles } from 'lucide-react';

interface YearWiseBreadcrumbAndHeaderProps {
  year: number;
}

export const YearWiseBreadcrumbAndHeader: React.FC<YearWiseBreadcrumbAndHeaderProps> = ({
  year,
}) => {
  return (
    <div className="space-y-3 pt-2">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#68758B]">
        <span className="flex items-center gap-1 font-medium hover:text-[#145BE8] transition-colors cursor-pointer">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="font-medium hover:text-[#145BE8] transition-colors cursor-pointer">
          UPSC Prelims
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="font-medium hover:text-[#145BE8] transition-colors cursor-pointer">
          Previous Year Question Paper
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="font-extrabold text-[#111B3A] bg-[#EEF5FF] text-[#145BE8] px-2 py-0.5 rounded-md">
          {year}
        </span>
      </nav>

      {/* Main Page Heading & Compact Description */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DFE7F3] shadow-xs space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#111B3A] tracking-tight">
            UPSC Prelims {year} Question Paper &amp; Analysis
          </h1>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF5FF] text-[#145BE8] text-xs font-bold border border-blue-100">
            <Sparkles className="w-3.5 h-3.5 text-[#145BE8]" />
            <span>Verified UPSC Standard Keys</span>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#68758B] leading-relaxed max-w-4xl">
          Get the UPSC Prelims Previous Year Question Paper with subject-wise trends, difficulty analysis, and detailed model answers — including diagrams, flowcharts, and structured explanations.
        </p>
      </div>
    </div>
  );
};
