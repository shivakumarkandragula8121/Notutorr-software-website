import React, { useState } from 'react';
import {
  ArrowLeft,
  PenTool,
  Clock,
  Award,
  Layers,
  Sparkles,
  FileCheck2,
  UploadCloud,
  FileText,
  AlertCircle,
  Play,
} from 'lucide-react';
import { MainsPaperCategory, MainsSubjectInfo } from '../../../types/testSeries';
import { MAINS_PAPERS_CONFIG } from '../../../data/testSeriesData';
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

interface MainsTestLandingViewProps {
  onBack: () => void;
  onStartMainsTest: (paper: MainsSubjectInfo, mode: 'subject-wise' | 'overall-paper') => void;
}

export const MainsTestLandingView: React.FC<MainsTestLandingViewProps> = ({
  onBack,
  onStartMainsTest,
}) => {
  // Selected Paper: Essay, GS1, GS2, GS3, GS4
  const [selectedPaperId, setSelectedPaperId] = useState<MainsPaperCategory>('gs-1');

  // Mode: Subject-wise or Overall Paper-wise
  const [testMode, setTestMode] = useState<'subject-wise' | 'overall-paper'>('subject-wise');

  const currentPaper =
    MAINS_PAPERS_CONFIG.find((p) => p.id === selectedPaperId) || MAINS_PAPERS_CONFIG[1];

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Mains Test Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={HOME_BANNER_1920X800}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
          }}
          alt="Mains Test Series Banner"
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
              <span>Back to Test Series</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-amber-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <PenTool className="w-3 h-3 text-amber-600" />
            <span>Mains Real-Time 3-Hour Exam & AI Valuation Engine</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            UPSC Mains Mock Tests
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Timed 3-hour tests (20 questions, 250 marks) with 20-min PDF upload & UPSC criteria evaluation.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 flex-1 flex flex-col justify-start">
        {/* A. FIVE BUTTONS: ESSAY, GS 1, GS 2, GS 3, GS 4 */}
        <div className="w-full">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              1. Select Mains Paper:
            </span>
            <span className="text-[11px] text-slate-400">
              5 Standard UPSC Papers
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
            {MAINS_PAPERS_CONFIG.map((paper) => {
              const isSelected = selectedPaperId === paper.id;

              return (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => setSelectedPaperId(paper.id)}
                  className={`p-3 sm:p-4 rounded-2xl border text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-600 border-amber-600 text-white shadow-md shadow-amber-600/20 scale-[1.02]'
                      : 'bg-white border-[#E8E5DF] text-slate-800 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  <span className="block text-xs sm:text-sm font-bold tracking-tight">
                    {paper.name}
                  </span>
                  <span
                    className={`block text-[10px] mt-0.5 ${
                      isSelected ? 'text-white/80' : 'text-slate-400'
                    }`}
                  >
                    {paper.questionCount} Questions · 250 M
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* B. TEST MODE SELECTOR: SUBJECT-WISE OR OVERALL PAPER-WISE */}
        {/* "user can select tthe paper and take test subject wise or overall paper wise" */}
        <div className="w-full bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-slate-900 block">
              2. Choose Test Syllabus Scope:
            </span>
            <span className="text-xs text-slate-500 mt-0.5 block leading-relaxed">
              Take a focused subject-wise module test or the comprehensive overall paper test.
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTestMode('subject-wise')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                testMode === 'subject-wise'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Subject-wise Test (20 Qs)
            </button>
            <button
              type="button"
              onClick={() => setTestMode('overall-paper')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                testMode === 'overall-paper'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Overall Paper-wise (250 Marks)
            </button>
          </div>
        </div>

        {/* C. SELECTED PAPER DETAILS & UPSC EVALUATION WORKFLOW CARD */}
        <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-7 shadow-[0_4px_14px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  {testMode === 'subject-wise' ? 'Subject-wise Mode' : 'Overall Paper Mode'}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Standard UPSC Blue Booklet Format
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                {currentPaper.name} Examination Simulation
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {currentPaper.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onStartMainsTest(currentPaper, testMode)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/20 transition-all cursor-pointer active:scale-95 shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start 3-Hour Exam</span>
            </button>
          </div>

          {/* Key Parameters 4-Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">
                Total Questions
              </span>
              <strong className="text-sm font-bold text-slate-900 block mt-0.5">
                {currentPaper.questionCount} Questions
              </strong>
              <span className="text-[10px] text-slate-500">10 & 15 markers</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">
                Maximum Marks
              </span>
              <strong className="text-sm font-bold text-slate-900 block mt-0.5">
                {currentPaper.maxMarks} Marks
              </strong>
              <span className="text-[10px] text-slate-500">Original standard</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">
                Writing Duration
              </span>
              <strong className="text-sm font-bold text-slate-900 block mt-0.5">
                3 Hours (180 mins)
              </strong>
              <span className="text-[10px] text-slate-500">Live countdown</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200">
              <span className="text-[10px] text-amber-700 font-bold uppercase block">
                Upload Buffer
              </span>
              <strong className="text-sm font-bold text-amber-900 block mt-0.5">
                20 Extra Minutes
              </strong>
              <span className="text-[10px] text-amber-700">For PDF scan upload</span>
            </div>
          </div>

          {/* UPSC Paper Valuation Criteria Flow Explanation */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50/50 via-white to-slate-50 border border-amber-200/60 space-y-2">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>How Answers are Evaluated under UPSC Paper Valuation Scheme:</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px] text-slate-600">
              <div className="p-2.5 rounded-xl bg-white border border-slate-100 shadow-2xs">
                <strong className="text-slate-800 block mb-0.5">1. Question Meaning:</strong>
                Identifies directive word, exact question core, and all sub-parts.
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-slate-100 shadow-2xs">
                <strong className="text-slate-800 block mb-0.5">2. Structure & Balance:</strong>
                Evaluates introduction definition, body dimensions, and balanced conclusion.
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-slate-100 shadow-2xs">
                <strong className="text-slate-800 block mb-0.5">3. Knowledge & Presentation:</strong>
                Audits handwriting, own words vs rote points, and diagram integration.
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · CSE 2027 Mains Real-Time Examination & Valuation Simulator"
      />
    </div>
  );
};
