import React from 'react';
import { ArrowLeft, CalendarDays, Sparkles } from 'lucide-react';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

interface MyPlanViewProps {
  onBack: () => void;
}

export const MyPlanView: React.FC<MyPlanViewProps> = ({ onBack }) => {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in duration-200">
      {/* Top Navigation & Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <button
          type="button"
          onClick={onBack}
          className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E8E5DF] text-xs font-bold text-slate-700 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/50 shadow-2xs transition-all cursor-pointer active:scale-95"
          title="Return to Study Plan Landing Page"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Study Plan</span>
        </button>

        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
          Module 5 of 6
        </span>
      </div>

      {/* Module Title Card */}
      <div className="flex items-center gap-4 p-6 bg-white rounded-3xl border border-[#E8E5DF] shadow-[0_4px_14px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)]">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 shadow-2xs">
          <CalendarDays className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            My Plan
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Custom student timetable, personalized daily slots, and backlog tracker.
          </p>
        </div>
      </div>

      {/* Pristine Placeholder Canvas */}
      <div className="min-h-[400px] rounded-3xl p-10 bg-[#FAF8F5]/80 border-2 border-dashed border-[#E8E5DF] flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center mb-3 shadow-inner">
          <Sparkles className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-bold text-slate-800 tracking-tight">
          My Plan Module Ready
        </h2>
        <p className="text-xs text-slate-500 max-w-md mt-1 leading-relaxed">
          This module screen is ready to be built in subsequent tasks. Use the back button above to return to the Study Plan landing page.
        </p>
      </div>

      {/* NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · Aspirant Personalized Daily Timetable & Backlog Orbit"
      />
    </div>
  );
};
