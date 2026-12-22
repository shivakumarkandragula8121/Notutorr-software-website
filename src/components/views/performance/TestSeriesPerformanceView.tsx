import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckSquare,
  Download,
  Award,
  ChevronDown,
  Target,
  PenTool,
  Clock,
  Sparkles,
  FileCheck2,
} from 'lucide-react';
import { TEST_SERIES_PERFORMANCE_STATS, downloadPerformanceReportPDF } from '../../../data/performanceData';
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { ReportPeriod } from '../../../types/performance';
import { useExam } from '../../../context/ExamContext';

interface TestSeriesPerformanceViewProps {
  onBack: () => void;
}

export const TestSeriesPerformanceView: React.FC<TestSeriesPerformanceViewProps> = ({ onBack }) => {
  const { activeMeta } = useExam();
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const stats = TEST_SERIES_PERFORMANCE_STATS;

  const handleDownload = (period: ReportPeriod) => {
    downloadPerformanceReportPDF(period);
    setIsDownloadOpen(false);
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Test Series Performance Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={HOME_BANNER_1920X800}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
          }}
          alt="Test Series Performance Banner"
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

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-purple-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
            <CheckSquare className="w-3 h-3 text-purple-600" />
            <span>Prelims 200M & Mains 250M Mock Examination Diagnostics</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            Test Series Performance
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Real-time mock test score trends, negative deduction audits, and {activeMeta.code} valuation criteria scores.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 flex-1 flex flex-col justify-start">
        {/* SUMMARY METRICS & DOWNLOAD BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white border border-[#E8E5DF] shadow-[0_4px_14px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)]">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Prelims Avg Score</span>
              <strong className="text-xl sm:text-2xl font-black text-purple-700 block mt-0.5">
                {stats.prelimsAverageScore} <span className="text-xs font-normal text-slate-400">/ 200</span>
              </strong>
              <span className="text-[10px] text-emerald-600 font-semibold">Highest: {stats.prelimsHighestScore}</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Mains Avg Score</span>
              <strong className="text-xl sm:text-2xl font-black text-amber-700 block mt-0.5">
                {stats.mainsAverageScore} <span className="text-xs font-normal text-slate-400">/ 250</span>
              </strong>
              <span className="text-[10px] text-emerald-600 font-semibold">Highest: {stats.mainsHighestScore}</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Mocks Attempted</span>
              <strong className="text-xl sm:text-2xl font-black text-slate-900 block mt-0.5">
                20 Tests
              </strong>
              <span className="text-[10px] text-slate-500">12 Prelims + 8 Mains</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">CSAT Qualifying Status</span>
              <strong className="text-xl sm:text-2xl font-black text-emerald-700 block mt-0.5">
                100% Pass
              </strong>
              <span className="text-[10px] text-slate-500">Avg 136.5 Marks</span>
            </div>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsDownloadOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs hover:shadow-md transition-all cursor-pointer"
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
                  className="w-full p-2 rounded-xl text-left text-xs font-semibold hover:bg-purple-50 text-slate-800 cursor-pointer"
                >
                  Day Progress PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('weekly')}
                  className="w-full p-2 rounded-xl text-left text-xs font-semibold hover:bg-purple-50 text-slate-800 cursor-pointer"
                >
                  Weekly Progress PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('monthly')}
                  className="w-full p-2 rounded-xl text-left text-xs font-semibold hover:bg-purple-50 text-slate-800 cursor-pointer"
                >
                  Monthly Progress PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('overall')}
                  className="w-full p-2 rounded-xl text-left text-xs font-bold text-purple-800 hover:bg-purple-50 cursor-pointer border-t border-slate-100 mt-1 pt-1.5"
                >
                  Overall Target Completion PDF
                </button>
              </div>
            )}
          </div>
        </div>

        {/* UPSC VALUATION CRITERIA RADAR / BARS */}
        <div className="p-6 rounded-3xl bg-white border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                Mains Answer Script Valuation Criteria Ratings
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Aggregated across 8 evaluated UPSC simulated answer copies
              </p>
            </div>
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
              6 Dimensional Criteria
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {stats.criteriaRatings.map((item) => (
              <div key={item.criterion} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">{item.criterion}</span>
                  <strong className="text-purple-700 font-black">{item.scoreOutOf10} / 10</strong>
                </div>

                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-purple-600 transition-all duration-500"
                    style={{ width: `${item.scoreOutOf10 * 10}%` }}
                  />
                </div>

                <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                  {item.benchmarkDescription}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* RECENT MOCK TESTS LOG */}
        <div className="p-6 rounded-3xl bg-white border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Recent Mock Examination Logs
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Live Evaluation History
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] font-bold">
                  <th className="pb-2.5 font-bold">Exam Title</th>
                  <th className="pb-2.5 font-bold">Category</th>
                  <th className="pb-2.5 font-bold">Date</th>
                  <th className="pb-2.5 font-bold">Score</th>
                  <th className="pb-2.5 font-bold">Percentage</th>
                  <th className="pb-2.5 font-bold text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentTests.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 font-semibold text-slate-900">{t.testName}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[10px]">
                        {t.category}
                      </span>
                    </td>
                    <td className="py-3 text-slate-500">{t.date}</td>
                    <td className="py-3 font-bold text-slate-900 font-mono">
                      {t.score} <span className="text-slate-400 font-normal">/ {t.maxScore}</span>
                    </td>
                    <td className="py-3 font-bold text-purple-700">{t.percentage}%</td>
                    <td className="py-3 text-right">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · CSE 2027 Mock Test Series Diagnostic Engine"
      />
    </div>
  );
};
