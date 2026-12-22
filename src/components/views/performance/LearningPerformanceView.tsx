import React, { useState } from 'react';
import {
  ArrowLeft,
  GraduationCap,
  Download,
  BookOpen,
  Clock,
  CheckCircle2,
  Sparkles,
  Layers,
  ChevronDown,
  Filter,
} from 'lucide-react';
import { LEARNING_PERFORMANCE_METRICS, downloadPerformanceReportPDF } from '../../../data/performanceData';
import { STUDY_PLAN_BANNER, STUDY_PLAN_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { ReportPeriod } from '../../../types/performance';
import { useExam } from '../../../context/ExamContext';

interface LearningPerformanceViewProps {
  onBack: () => void;
}

export const LearningPerformanceView: React.FC<LearningPerformanceViewProps> = ({ onBack }) => {
  const { activeExam, activeMeta } = useExam();
  const [activeFilter, setActiveFilter] = useState<'all' | 'gs-1' | 'gs-2' | 'gs-3' | 'gs-4' | 'optional'>('all');
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);

  const filteredMetrics = LEARNING_PERFORMANCE_METRICS.filter((item) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'gs-1') return item.paperCode.includes('GS Paper 1');
    if (activeFilter === 'gs-2') return item.paperCode.includes('GS Paper 2');
    if (activeFilter === 'gs-3') return item.paperCode.includes('GS Paper 3');
    if (activeFilter === 'gs-4') return item.paperCode.includes('GS Paper 4');
    if (activeFilter === 'optional') return item.paperCode.includes('Paper 1 & 2') || item.paperCode.includes('Compulsory');
    return true;
  });

  const totalCompletedTopics = LEARNING_PERFORMANCE_METRICS.reduce((acc, curr) => acc + curr.completedTopics, 0);
  const totalTopicsCount = LEARNING_PERFORMANCE_METRICS.reduce((acc, curr) => acc + curr.totalTopics, 0);
  const totalStudyHours = LEARNING_PERFORMANCE_METRICS.reduce((acc, curr) => acc + curr.hoursSpent, 0);
  const overallPercentage = Math.round((totalCompletedTopics / totalTopicsCount) * 100);

  const handleDownload = (period: ReportPeriod) => {
    downloadPerformanceReportPDF(period);
    setIsDownloadOpen(false);
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Learning Performance Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={STUDY_PLAN_BANNER}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = STUDY_PLAN_BANNER_PUBLIC;
          }}
          alt="Learning Performance Banner"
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

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-emerald-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <GraduationCap className="w-3 h-3 text-emerald-600" />
            <span>19 Subjects · Comprehensive Syllabus Mastery</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            Learning Performance
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Subject-wise syllabus completion, topic mastery velocity, reading hours, and revision logs.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 flex-1 flex flex-col justify-start">
        {/* TOP SUMMARY METRICS & DOWNLOAD BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white border border-[#E8E5DF] shadow-[0_4px_14px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)]">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Syllabus Covered</span>
              <strong className="text-xl sm:text-2xl font-black text-emerald-700 block mt-0.5">
                {overallPercentage}%
              </strong>
              <span className="text-[10px] text-slate-500">{totalCompletedTopics} of {totalTopicsCount} Topics</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Study Hours Logged</span>
              <strong className="text-xl sm:text-2xl font-black text-slate-900 block mt-0.5">
                {totalStudyHours} <span className="text-xs font-normal text-slate-400">hrs</span>
              </strong>
              <span className="text-[10px] text-slate-500">Across 19 Subjects</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Notes & Summaries Read</span>
              <strong className="text-xl sm:text-2xl font-black text-slate-900 block mt-0.5">
                288
              </strong>
              <span className="text-[10px] text-slate-500">Document Dossiers</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Topic MCQs Solved</span>
              <strong className="text-xl sm:text-2xl font-black text-slate-900 block mt-0.5">
                2,160
              </strong>
              <span className="text-[10px] text-slate-500">Concept Practice</span>
            </div>
          </div>

          {/* Download Dropdown */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsDownloadOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs hover:shadow-md transition-all cursor-pointer"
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
                  className="w-full p-2 rounded-xl text-left text-xs font-semibold hover:bg-emerald-50 text-slate-800 cursor-pointer"
                >
                  Day Progress PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('weekly')}
                  className="w-full p-2 rounded-xl text-left text-xs font-semibold hover:bg-emerald-50 text-slate-800 cursor-pointer"
                >
                  Weekly Progress PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('monthly')}
                  className="w-full p-2 rounded-xl text-left text-xs font-semibold hover:bg-emerald-50 text-slate-800 cursor-pointer"
                >
                  Monthly Progress PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('overall')}
                  className="w-full p-2 rounded-xl text-left text-xs font-bold text-emerald-800 hover:bg-emerald-50 cursor-pointer border-t border-slate-100 mt-1 pt-1.5"
                >
                  Overall Target Completion PDF
                </button>
              </div>
            )}
          </div>
        </div>

        {/* FILTER BUTTONS: ALL, GS1, GS2, GS3, GS4, OPTIONAL (UPSC ONLY) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {[
            { id: 'all', label: `All ${activeMeta.code} Subjects` },
            { id: 'gs-1', label: 'GS Paper 1' },
            { id: 'gs-2', label: 'GS Paper 2' },
            { id: 'gs-3', label: 'GS Paper 3' },
            { id: 'gs-4', label: 'GS Paper 4 (Ethics)' },
            ...(activeExam === 'UPSC_CSE' ? [{ id: 'optional', label: 'Optional & Languages' }] : []),
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
                activeFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-[#E8E5DF] text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 19 SUBJECT PERFORMANCE CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredMetrics.map((subject) => (
            <div
              key={subject.id}
              className="p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono">
                    {subject.paperCode}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      subject.masteryLevel === 'Mastered'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : subject.masteryLevel === 'Advanced'
                        ? 'bg-blue-50 text-blue-800 border border-blue-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {subject.masteryLevel}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                  {subject.name}
                </h3>

                {/* Progress Bar */}
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-slate-500">
                      {subject.completedTopics} of {subject.totalTopics} Topics Completed
                    </span>
                    <span className="text-slate-900 font-bold">{subject.percentage}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${subject.percentage}%`, backgroundColor: subject.color }}
                    />
                  </div>
                </div>
              </div>

              {/* Subject Footer Stats */}
              <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center text-[10px]">
                <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block font-medium">Study Time</span>
                  <strong className="text-slate-800 text-xs block font-bold">{subject.hoursSpent}h</strong>
                </div>
                <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block font-medium">Notes Read</span>
                  <strong className="text-slate-800 text-xs block font-bold">{subject.notesRead}</strong>
                </div>
                <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block font-medium">MCQs Done</span>
                  <strong className="text-slate-800 text-xs block font-bold">{subject.mcqsAttempted}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · CSE 2027 Learning Space Mastery & Syllabus Tracking"
      />
    </div>
  );
};
