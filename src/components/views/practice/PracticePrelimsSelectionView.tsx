import React from 'react';
import {
  ArrowLeft,
  ClipboardCheck,
  Calculator,
  Clock,
  Award,
  AlertTriangle,
  HelpCircle,
  Play,
} from 'lucide-react';
import { PracticeExamType, PRACTICE_EXAM_CONFIG } from '../../../data/practiceAssessmentData';
import { CmsExamPaper } from '../../../types/practiceCms';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

interface PracticePrelimsSelectionViewProps {
  cmsPapers?: CmsExamPaper[];
  onBack: () => void;
  onStartExam: (examType: PracticeExamType) => void;
}

export const PracticePrelimsSelectionView: React.FC<PracticePrelimsSelectionViewProps> = ({
  cmsPapers,
  onBack,
  onStartExam,
}) => {
  const cmsGs = cmsPapers?.find((p) => p.id === 'prelims-gs');
  const cmsCsat = cmsPapers?.find((p) => p.id === 'prelims-csat');
  const gs = {
    ...PRACTICE_EXAM_CONFIG.gs,
    ...(cmsGs
      ? {
          title: cmsGs.title,
          totalQuestions: cmsGs.totalQuestions,
          totalMarks: cmsGs.maxMarks,
          durationMinutes: cmsGs.durationMinutes,
          negativeMarks: cmsGs.negativeMarks,
          description: cmsGs.description,
        }
      : {}),
  };
  const csat = {
    ...PRACTICE_EXAM_CONFIG.csat,
    ...(cmsCsat
      ? {
          title: cmsCsat.title,
          totalQuestions: cmsCsat.totalQuestions,
          totalMarks: cmsCsat.maxMarks,
          durationMinutes: cmsCsat.durationMinutes,
          negativeMarks: cmsCsat.negativeMarks,
          description: cmsCsat.description,
        }
      : {}),
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13]">
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-10 flex-1 flex flex-col">
        {/* Top Back Navigation & Heading */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-bold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#3294FF]" />
            <span>Back to Practice &amp; Assessment</span>
          </button>

          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141B26] border border-[#293A52] text-[11px] font-semibold text-[#A6B1C2]">
            OMR-Locked UPSC Prelims Simulation
          </span>
        </div>

        <div className="mb-8">
          <h1 className="font-playfair text-2xl sm:text-3xl font-black text-[#F4F7FC] tracking-tight">
            UPSC Prelims Practice
          </h1>
          <p className="text-xs sm:text-sm text-[#A6B1C2] mt-1">
            Simulate the actual UPSC examination experience.
          </p>
        </div>

        {/* Two Large Examination Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {/* CARD A: GENERAL STUDIES PAPER I */}
          <div className="group flex flex-col justify-between p-6 sm:p-7 rounded-2xl bg-[#172235] border border-[#293A52] hover:border-[#3294FF]/70 hover:bg-[#1B293D] shadow-sm transition-all duration-200">
            <div>
              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-[#141B26] border border-[#293A52] text-[#3294FF] flex items-center justify-center shrink-0">
                    <ClipboardCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#3294FF]">
                      Paper I · Merit Stage
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-[#F4F7FC] tracking-tight">
                      {gs.title}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-[#3294FF] shrink-0" />
                  <div>
                    <span className="block text-[10px] text-[#778397] font-semibold uppercase">Questions</span>
                    <span className="text-xs font-bold text-[#F4F7FC]">{gs.totalQuestions} Questions</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <span className="block text-[10px] text-[#778397] font-semibold uppercase">Max Marks</span>
                    <span className="text-xs font-bold text-[#F4F7FC]">{gs.totalMarks} Marks</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#3294FF] shrink-0" />
                  <div>
                    <span className="block text-[10px] text-[#778397] font-semibold uppercase">Duration</span>
                    <span className="text-xs font-bold text-[#F4F7FC]">{gs.durationMinutes} Minutes</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <span className="block text-[10px] text-[#778397] font-semibold uppercase">Penalty</span>
                    <span className="text-xs font-bold text-[#F4F7FC]">-{Number(cmsGs?.negativeMarks ?? 0.6667).toFixed(2)} Negative</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                {cmsGs?.description || 'Covers Polity, Economy, History, Geography, Environment, Science & Technology, and Current Affairs across 4 sections of 25 questions each.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onStartExam('gs')}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#1677F8]/20 transition-all cursor-pointer active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start GS Examination</span>
            </button>
          </div>

          {/* CARD B: CSAT PAPER II */}
          <div className="group flex flex-col justify-between p-6 sm:p-7 rounded-2xl bg-[#172235] border border-[#293A52] hover:border-[#3294FF]/70 hover:bg-[#1B293D] shadow-sm transition-all duration-200">
            <div>
              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-[#141B26] border border-[#293A52] text-[#00B8C4] flex items-center justify-center shrink-0">
                    <Calculator className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#00B8C4]">
                      Paper II · Qualifying (33%)
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-[#F4F7FC] tracking-tight">
                      {csat.title}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-[#00B8C4] shrink-0" />
                  <div>
                    <span className="block text-[10px] text-[#778397] font-semibold uppercase">Questions</span>
                    <span className="text-xs font-bold text-[#F4F7FC]">{csat.totalQuestions} Questions</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <span className="block text-[10px] text-[#778397] font-semibold uppercase">Max Marks</span>
                    <span className="text-xs font-bold text-[#F4F7FC]">{csat.totalMarks} Marks</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#00B8C4] shrink-0" />
                  <div>
                    <span className="block text-[10px] text-[#778397] font-semibold uppercase">Duration</span>
                    <span className="text-xs font-bold text-[#F4F7FC]">{csat.durationMinutes} Minutes</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <span className="block text-[10px] text-[#778397] font-semibold uppercase">Penalty</span>
                    <span className="text-xs font-bold text-[#F4F7FC]">-{Number(cmsCsat?.negativeMarks ?? 0.8333).toFixed(2)} Negative</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                {cmsCsat?.description || 'Covers Reading Comprehension, Logical Reasoning, Quantitative Aptitude, and Data Interpretation organized into 4 sections of 20 questions each.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onStartExam('csat')}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#008C95] hover:bg-[#00A3AE] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#008C95]/20 transition-all cursor-pointer active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start CSAT Examination</span>
            </button>
          </div>
        </div>
      </div>

      <NotutorrWatermarkFooter text="Notutorr IAS Academy · Prelims Examination Simulation" />
    </div>
  );
};
