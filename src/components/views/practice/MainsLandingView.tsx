import React from 'react';
import {
  ArrowLeft,
  ClipboardCheck,
  PenTool,
  ArrowRight,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { STUDY_PLAN_BANNER, STUDY_PLAN_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { useExam } from '../../../context/ExamContext';

interface MainsLandingViewProps {
  onBack: () => void;
  onExploreMainsExam: () => void;
  onStartDailyAwp: () => void;
}

export const MainsLandingView: React.FC<MainsLandingViewProps> = ({
  onBack,
  onExploreMainsExam,
  onStartDailyAwp,
}) => {
  const { activeExam, activeMeta } = useExam();
  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13]">
      {/* 1. PAGE BANNER MATCHING STUDY PLAN & PRACTICE LANDING */}
      <section
        aria-label="Mains Practice Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b border-[#293A52] bg-[#141B26]"
      >
        <img
          src={STUDY_PLAN_BANNER}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = STUDY_PLAN_BANNER_PUBLIC;
          }}
          alt="Mains Practice Banner"
          className="w-full h-full object-cover object-center opacity-85"
          width={1920}
          height={800}
          loading="eager"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#080C13] via-[#101319]/65 to-transparent flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="absolute top-3 left-3 sm:top-4 sm:left-6">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#141B26]/90 hover:bg-[#172235] border border-[#293A52] text-[#F4F7FC] text-xs font-bold backdrop-blur-md transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#3294FF]" />
              <span>Practice &amp; Assessment</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#141B26]/90 backdrop-blur-md shadow-sm text-[#3294FF] text-[11px] font-bold mb-2 border border-[#293A52]">
            <BookOpen className="w-3 h-3 text-[#3294FF]" />
            <span>
              {activeExam === 'UPSC_CSE'
                ? 'UPSC CSE · Written Evaluation Ecosystem'
                : `${activeMeta.headerBadge} · Written Evaluation Ecosystem`}
            </span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-[#F4F7FC] drop-shadow-md tracking-tight uppercase">
            MAINS PRACTICE
          </h1>

          <p className="text-[11px] sm:text-xs text-[#A6B1C2] font-medium max-w-xl mt-1 leading-normal">
            Develop analytical thinking, structured answer writing and examination discipline.
          </p>
        </div>
      </section>

      {/* 2. TWO PRIMARY CARDS */}
      <section
        aria-label="Mains Modes"
        className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 pb-10 flex-1 flex flex-col justify-start"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {/* CARD 1: FULL-LENGTH MAINS EXAMINATION */}
          <div className="group flex flex-col justify-between p-6 sm:p-7 rounded-2xl bg-[#172235] border border-[#293A52] hover:border-[#3294FF]/70 hover:bg-[#1B293D] shadow-sm transition-all duration-200">
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-[#141B26] border border-[#293A52] text-[#3294FF] flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:border-[#1677F8] transition-all">
                  <ClipboardCheck className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#1677F8]/15 text-[#3294FF] border border-[#1677F8]/30">
                  Full-Length Mains
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-[#F4F7FC] tracking-tight mb-2">
                {activeExam === 'UPSC_CSE' ? 'UPSC Mains Examination' : `${activeMeta.name} Mains Examination`}
              </h2>

              <p className="text-xs text-[#A6B1C2] leading-relaxed mb-5">
                {activeExam === 'UPSC_CSE'
                  ? 'Experience the complete UPSC Mains examination environment. Write answers within the prescribed examination duration and upload handwritten answer sheets for AI evaluation.'
                  : `Experience the complete ${activeMeta.name} Mains examination environment. Write answers within the prescribed examination duration and upload handwritten answer sheets for AI evaluation.`}
              </p>

              <ul className="space-y-2 text-xs text-[#F4F7FC]">
                {[
                  activeExam === 'UPSC_CSE' ? '9 Examination Papers' : '7 Examination Papers (No Optional)',
                  '3 Hours per Paper',
                  'Full-length examination simulation',
                  'Handwritten answer submission',
                  'Detailed AI evaluation',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#3294FF] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={onExploreMainsExam}
              className="mt-7 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#1677F8]/20 transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>Explore Mains Examination</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          {/* CARD 2: DAILY PRACTICE */}
          <div className="group flex flex-col justify-between p-6 sm:p-7 rounded-2xl bg-[#172235] border border-[#293A52] hover:border-[#008C95]/80 hover:bg-[#1B293D] shadow-sm transition-all duration-200">
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-[#141B26] border border-[#293A52] text-[#00B8C4] flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:border-[#008C95] transition-all">
                  <PenTool className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#008C95]/15 text-[#00B8C4] border border-[#008C95]/30">
                  Daily Practice · AWP
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-[#F4F7FC] tracking-tight mb-2">
                Daily Mains Answer Writing
              </h2>

              <p className="text-xs text-[#A6B1C2] leading-relaxed mb-5">
                Build answer-writing discipline through scheduled daily practice sessions. Choose your subject, word limit and marks, complete your answer within the allotted time and receive AI-powered feedback.
              </p>

              <ul className="space-y-2 text-xs text-[#F4F7FC]">
                {[
                  activeExam === 'UPSC_CSE'
                    ? 'Essay, GS I–IV & Registered Optional I–II'
                    : `Essay & ${activeMeta.shortLabel} Mains GS Papers (No Optional)`,
                  'Word-limit & marks-calibrated timer',
                  'Strict 5-minute physical sheet upload window',
                  'Notutorr AI Examiner OCR + Red-Pen PDF',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#00B8C4] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={onStartDailyAwp}
              className="mt-7 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#008C95] hover:bg-[#00A3AE] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#008C95]/20 transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>Start Answer Writing Practice</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </section>

      <NotutorrWatermarkFooter text="Notutorr IAS Academy · UPSC Mains Practice & Evaluation" />
    </div>
  );
};
