import React, { useState } from 'react';
import {
  ArrowLeft,
  FileQuestion,
  Download,
  Award,
  ChevronDown,
  TrendingUp,
  Target,
  PenTool,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { PYQ_PERFORMANCE_STATS, downloadPerformanceReportPDF } from '../../../data/performanceData';
import { UPSC_LIBRARY_BANNER, UPSC_LIBRARY_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { ReportPeriod } from '../../../types/performance';

interface PYQsPerformanceViewProps {
  onBack: () => void;
}

export const PYQsPerformanceView: React.FC<PYQsPerformanceViewProps> = ({ onBack }) => {
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const stats = PYQ_PERFORMANCE_STATS;

  const handleDownload = (period: ReportPeriod) => {
    downloadPerformanceReportPDF(period);
    setIsDownloadOpen(false);
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="PYQs Performance Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={UPSC_LIBRARY_BANNER}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = UPSC_LIBRARY_BANNER_PUBLIC;
          }}
          alt="PYQs Performance Banner"
          className="w-full h-full object-cover object-center"
          width={1920}
          height={800}
          loading="eager"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-black/30 flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="absolute top-4 left-4 sm:top-5 sm:left-6">
            <button
              type="button"
              onClick={onBack}
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-800 text-xs font-bold shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer backdrop-blur-md active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-slate-600" />
              <span>Back to Performance</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-sky-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
            <FileQuestion className="w-3 h-3 text-sky-600" />
            <span>2017 – 2026 PYQ Historical Accuracy Analytics</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            PYQs Performance
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            10-Year Prelims & Mains question mastery, topic error analysis, and accuracy trends.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 flex-1 flex flex-col justify-start">
        {/* SUMMARY METRICS & DOWNLOAD BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white border border-[#E8E5DF] shadow-[0_4px_14px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)]">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Overall Accuracy</span>
              <strong className="text-xl sm:text-2xl font-black text-sky-700 block mt-0.5">
                {stats.overallAccuracyPercentage}%
              </strong>
              <span className="text-[10px] text-emerald-600 font-semibold">+4.2% Growth Trend</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Prelims PYQs Solved</span>
              <strong className="text-xl sm:text-2xl font-black text-slate-900 block mt-0.5">
                {stats.totalPrelimsSolved} <span className="text-xs text-slate-400 font-normal">/ {stats.totalPrelimsAvailable}</span>
              </strong>
              <span className="text-[10px] text-slate-500">84% Bank Completed</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Mains Questions Written</span>
              <strong className="text-xl sm:text-2xl font-black text-slate-900 block mt-0.5">
                {stats.totalMainsAttempted} <span className="text-xs text-slate-400 font-normal">/ {stats.totalMainsAvailable}</span>
              </strong>
              <span className="text-[10px] text-slate-500">75% Answer Script Drafted</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Years Covered</span>
              <strong className="text-xl sm:text-2xl font-black text-slate-900 block mt-0.5">
                10 Years
              </strong>
              <span className="text-[10px] text-slate-500">2017 to 2026 Archive</span>
            </div>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsDownloadOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-xs hover:shadow-md transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF Report</span>
              <ChevronDown className="w-3 h-3 ml-0.5" />
            </button>

            {isDownloadOpen && (
              <div className="absolute right-0 top-full mt-2 z-40 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 animate-in fade-in zoom-in-95 duration-150">
                <button
                  type="button"
                  onClick={() => handleDownload('daily')}
                  className="w-full p-2 rounded-xl text-left text-xs font-semibold hover:bg-sky-50 text-slate-800 cursor-pointer"
                >
                  Day Progress PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('weekly')}
                  className="w-full p-2 rounded-xl text-left text-xs font-semibold hover:bg-sky-50 text-slate-800 cursor-pointer"
                >
                  Weekly Progress PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('monthly')}
                  className="w-full p-2 rounded-xl text-left text-xs font-semibold hover:bg-sky-50 text-slate-800 cursor-pointer"
                >
                  Monthly Progress PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('overall')}
                  className="w-full p-2 rounded-xl text-left text-xs font-bold text-sky-800 hover:bg-sky-50 cursor-pointer border-t border-slate-100 mt-1 pt-1.5"
                >
                  Overall Target Completion PDF
                </button>
              </div>
            )}
          </div>
        </div>

        {/* SUBJECT-WISE ACCURACY BARS */}
        <div className="p-6 rounded-3xl bg-white border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                Subject-wise PYQ Accuracy Breakdown
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Evaluated from 840 verified question attempts
              </p>
            </div>
            <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
              Rank 1 Benchmark: 75%+
            </span>
          </div>

          <div className="space-y-3.5">
            {stats.subjectBreakdown.map((item) => (
              <div key={item.subject} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{item.subject} ({item.paper})</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">{item.solvedCount} Solved</span>
                    <strong className="text-slate-900 font-bold">{item.accuracyPercentage}%</strong>
                  </div>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${item.accuracyPercentage}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* YEAR-BY-YEAR ACCURACY GRID (2017 TO 2026) */}
        <div className="p-6 rounded-3xl bg-white border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              10-Year Historical Performance Velocity (2017 - 2026)
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Consistently Cleared Cutoffs
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {stats.yearWiseAccuracy.map((yr) => (
              <div
                key={yr.year}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1 hover:border-sky-300 transition-colors"
              >
                <span className="text-xs font-bold text-slate-800 block">UPSC {yr.year}</span>
                <span className="text-lg font-black text-sky-700 block">
                  {yr.prelimsAccuracy}%
                </span>
                <span className="text-[10px] text-slate-500 block">
                  {yr.mainsEvaluated} Mains Answers
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · CSE 2027 PYQs Historical Analytics & Accuracy Velocity"
      />
    </div>
  );
};
