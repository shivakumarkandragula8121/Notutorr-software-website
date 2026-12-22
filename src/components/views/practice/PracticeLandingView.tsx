import React from 'react';
import {
  ClipboardCheck,
  BookOpen,
  History,
  ArrowRight,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { STUDY_PLAN_BANNER, STUDY_PLAN_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { useExam } from '../../../context/ExamContext';

interface PracticeLandingViewProps {
  attemptsCount: number;
  onSelectPrelims: () => void;
  onSelectMains: () => void;
  onSelectHistory: () => void;
}

export const PracticeLandingView: React.FC<PracticeLandingViewProps> = ({
  attemptsCount,
  onSelectPrelims,
  onSelectMains,
  onSelectHistory,
}) => {
  const { activeExam, activeMeta } = useExam();
  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-transparent">
      {/* 1. PAGE BANNER MATCHING STUDY PLAN BANNER */}
      <section
        aria-label="Practice and Assessment Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b border-[#293A52] bg-[#141B26]"
      >
        <img
          src={STUDY_PLAN_BANNER}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = STUDY_PLAN_BANNER_PUBLIC;
          }}
          alt="Practice and Assessment Desk"
          className="w-full h-full object-cover object-center opacity-85"
          width={1920}
          height={800}
          loading="eager"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#080C13] via-[#101319]/65 to-transparent flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#141B26]/90 backdrop-blur-md shadow-sm text-[#3294FF] text-[11px] font-bold mb-2 border border-[#293A52]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <ClipboardCheck className="w-3 h-3 text-[#3294FF]" />
            <span>
              {activeExam === 'UPSC_CSE'
                ? 'UPSC CSE · Simulated Examination Engine'
                : `${activeMeta.headerBadge} · Simulated Examination Engine`}
            </span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-[#F4F7FC] drop-shadow-md tracking-tight">
            Practice &amp; Assessment
          </h1>

          <p className="text-[11px] sm:text-xs text-[#A6B1C2] font-medium max-w-lg mt-1 leading-normal">
            Test your preparation. Measure your performance. Improve every attempt.
          </p>
        </div>
      </section>

      {/* 2. THREE PRIMARY NAVIGATION CARDS IN ONE HORIZONTAL ROW */}
      <section
        aria-label="Practice Modules"
        className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8 flex-1 flex flex-col justify-start"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {/* CARD 1 – PRELIMS */}
          <div className="group flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/70 hover:bg-[#1B293D] transition-all duration-200">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#141B26] border border-[#293A52] text-[#3294FF] flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:border-[#1677F8] transition-all">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#1677F8]/15 text-[#3294FF] border border-[#1677F8]/30">
                  <ShieldCheck className="w-3 h-3" />
                  <span>GS &amp; CSAT</span>
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-[#F4F7FC] tracking-tight mb-1.5">
                Prelims Practice
              </h2>
              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                {activeExam === 'UPSC_CSE'
                  ? 'Practice General Studies and CSAT through simulated UPSC examinations.'
                  : `Practice ${activeMeta.shortLabel} Preliminary & General Studies tests.`}
              </p>
            </div>

            <button
              type="button"
              onClick={onSelectPrelims}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>Start Practice</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          {/* CARD 2 – MAINS PRACTICE */}
          <div className="group flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/70 hover:bg-[#1B293D] transition-all duration-200">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#141B26] border border-[#293A52] text-[#3294FF] flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:border-[#1677F8] transition-all">
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#1677F8]/15 text-[#3294FF] border border-[#1677F8]/30">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{activeExam === 'UPSC_CSE' ? '9 Papers & AWP' : '7 Papers & AWP'}</span>
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-[#F4F7FC] tracking-tight mb-1.5">
                Mains Practice
              </h2>
              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                Improve answer writing, analytical thinking and structured expression.
              </p>
            </div>

            <button
              type="button"
              onClick={onSelectMains}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>Start Practice</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          {/* CARD 3 – MY HISTORY */}
          <div className="group flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/70 hover:bg-[#1B293D] transition-all duration-200">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#141B26] border border-[#293A52] text-[#00B8C4] flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:border-[#008C95] transition-all">
                  <History className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#141B26] text-[#A6B1C2] border border-[#293A52]">
                  {attemptsCount} {attemptsCount === 1 ? 'Attempt' : 'Attempts'}
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-[#F4F7FC] tracking-tight mb-1.5">
                My History
              </h2>
              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                Track your examination attempts, analyse mistakes and monitor improvement.
              </p>
            </div>

            <button
              type="button"
              onClick={onSelectHistory}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#141B26] hover:bg-[#1677F8] border border-[#293A52] hover:border-[#1677F8] text-[#F4F7FC] hover:text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>View History</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </section>

      <NotutorrWatermarkFooter text="Notutorr IAS Academy · Practice & Assessment Ecosystem" />
    </div>
  );
};
