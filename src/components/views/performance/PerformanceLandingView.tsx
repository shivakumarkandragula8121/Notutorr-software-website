import React, { useState, useRef, useEffect } from 'react';
import {
  GraduationCap,
  FileQuestion,
  CheckSquare,
  Clock,
  LineChart,
  Download,
  ChevronDown,
  FileText,
  Calendar,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { ReportPeriod } from '../../../types/performance';
import { downloadPerformanceReportPDF } from '../../../data/performanceData';
import { STUDY_PLAN_BANNER, STUDY_PLAN_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { useExam } from '../../../context/ExamContext';

interface PerformanceLandingViewProps {
  onSelectLearning: () => void;
  onSelectPYQs: () => void;
  onSelectTestSeries: () => void;
  onSelectTimeTable: () => void;
}

export const PerformanceLandingView: React.FC<PerformanceLandingViewProps> = ({
  onSelectLearning,
  onSelectPYQs,
  onSelectTestSeries,
  onSelectTimeTable,
}) => {
  const { activeMeta } = useExam();
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const downloadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (downloadRef.current && !downloadRef.current.contains(event.target as Node)) {
        setIsDownloadOpen(false);
      }
    }
    if (isDownloadOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDownloadOpen]);

  const handleDownload = (period: ReportPeriod) => {
    downloadPerformanceReportPDF(period);
    setIsDownloadOpen(false);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between items-center overflow-hidden select-none animate-in fade-in duration-200 bg-[#080C13]">
      {/* 1. TOP ATTACHED HERO BANNER (175px ESTABLISHED HEIGHT) */}
      <section
        aria-label="Performance Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b border-[#293A52] bg-[#141B26]"
      >
        <img
          src={STUDY_PLAN_BANNER}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = STUDY_PLAN_BANNER_PUBLIC;
          }}
          alt="Performance Banner"
          className="w-full h-full object-cover object-center"
          width={1920}
          height={800}
          loading="eager"
        />

        {/* Soft Ambient Scrim & Integrated Playfair Heading */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-black/25 flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-teal-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
            <LineChart className="w-3 h-3 text-teal-600" />
            <span>{activeMeta.headerBadge} · Progress Diagnostics &amp; Accuracy Velocity</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            Aspirant Performance
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Track learning mastery, PYQ accuracy, mock test scorecards, and daily study timetable completion.
          </p>
        </div>
      </section>

      {/* 2. EXACTLY FOUR NAVIGATION BUTTONS & DOWNLOAD ACTION (STATIC ZERO-SCROLL LAYOUT) */}
      {/* 1- Learning Performance, 2- Pyqs Performance, 3- Test series Performance, 4- Time table Performance */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 flex-1 flex flex-col justify-center items-center py-6 sm:py-8 space-y-6">
        {/* DOWNLOAD PDF REPORTS BUTTON */}
        <div className="w-full max-w-4xl flex items-center justify-end relative" ref={downloadRef}>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDownloadOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#172235] border border-[#293A52] text-xs font-bold text-[#F4F7FC] hover:border-[#3294FF]/60 hover:bg-[#1B293D] shadow-sm transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#3294FF]" />
              <span>Download Progress PDF Reports</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#A6B1C2] transition-transform duration-200 ${
                  isDownloadOpen ? 'rotate-180 text-[#3294FF]' : ''
                }`}
              />
            </button>

            {/* Dropdown Menu for Day, Weekly, Monthly, and Overall Target PDFs */}
            {isDownloadOpen && (
              <div className="absolute right-0 top-full mt-2 z-40 w-72 bg-[#141B26] rounded-2xl border border-[#293A52] shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-2.5 py-1.5 text-[10px] font-bold text-[#A6B1C2] uppercase tracking-wider border-b border-[#293A52] mb-1">
                  Select Progress PDF Format:
                </div>

                <button
                  type="button"
                  onClick={() => handleDownload('daily')}
                  className="w-full p-2.5 rounded-xl text-left text-xs font-semibold hover:bg-[#172235] text-[#F4F7FC] transition-colors cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-[#3294FF]" />
                    <span>Day Progress PDF</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#172235] text-[#A6B1C2] font-mono">
                    Today
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDownload('weekly')}
                  className="w-full p-2.5 rounded-xl text-left text-xs font-semibold hover:bg-[#172235] text-[#F4F7FC] transition-colors cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-[#3294FF]" />
                    <span>Weekly Progress PDF</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#172235] text-[#A6B1C2] font-mono">
                    7 Days
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDownload('monthly')}
                  className="w-full p-2.5 rounded-xl text-left text-xs font-semibold hover:bg-[#172235] text-[#F4F7FC] transition-colors cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-[#3294FF]" />
                    <span>Monthly Progress PDF</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#172235] text-[#A6B1C2] font-mono">
                    30 Days
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDownload('overall')}
                  className="w-full p-2.5 rounded-xl text-left text-xs font-semibold hover:bg-[#172235] text-[#F4F7FC] transition-colors cursor-pointer flex items-center justify-between border-t border-[#293A52] mt-1 pt-2"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span className="font-bold text-[#F4F7FC]">Overall Target Completion PDF</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                    CSE 2027
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 4 PRIMARY NAVIGATION BUTTONS */}
        <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {/* Button 1: Learning Performance */}
          <button
            type="button"
            onClick={onSelectLearning}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-2xl bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/60 hover:bg-[#1B293D] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#141B26] border border-[#293A52] text-emerald-400 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-all duration-200">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-emerald-400 transition-colors tracking-tight">
                Learning Performance
              </span>
              <span className="block text-[11px] text-[#A6B1C2] mt-0.5 font-medium">
                19 Subjects · 74.2% Done
              </span>
            </div>
          </button>

          {/* Button 2: PYQs Performance */}
          <button
            type="button"
            onClick={onSelectPYQs}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-2xl bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/60 hover:bg-[#1B293D] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#141B26] border border-[#293A52] text-sky-400 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-all duration-200">
              <FileQuestion className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-sky-400 transition-colors tracking-tight">
                PYQs Performance
              </span>
              <span className="block text-[11px] text-[#A6B1C2] mt-0.5 font-medium">
                840 Qs · 77.5% Accuracy
              </span>
            </div>
          </button>

          {/* Button 3: Test Series Performance */}
          <button
            type="button"
            onClick={onSelectTestSeries}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-2xl bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/60 hover:bg-[#1B293D] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#141B26] border border-[#293A52] text-purple-400 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-all duration-200">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-purple-400 transition-colors tracking-tight">
                Test Series Performance
              </span>
              <span className="block text-[11px] text-[#A6B1C2] mt-0.5 font-medium">
                114.6 Avg · 20 Mocks
              </span>
            </div>
          </button>

          {/* Button 4: Time Table Performance */}
          <button
            type="button"
            onClick={onSelectTimeTable}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-2xl bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/60 hover:bg-[#1B293D] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#141B26] border border-[#293A52] text-amber-400 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-all duration-200">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-amber-400 transition-colors tracking-tight">
                Time Table Performance
              </span>
              <span className="block text-[11px] text-[#A6B1C2] mt-0.5 font-medium">
                94.2% Adherence · 18d Streak
              </span>
            </div>
          </button>
        </div>

        {/* Generous breathing room underneath the 4 buttons */}
        <div className="w-full h-6 sm:h-10 pointer-events-none" />
      </div>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter text="Notutorr IAS Academy · CSE 2027 Aspirant Analytics & Accuracy Velocity" />
    </div>
  );
};
