import React from 'react';
import { Award, Compass, BookOpen, ShieldCheck, Calendar } from 'lucide-react';

interface StudyPlanCoverBannerProps {
  targetYear?: string;
}

export const StudyPlanCoverBanner: React.FC<StudyPlanCoverBannerProps> = ({
  targetYear = '2027',
}) => {
  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-[#E2E8F0] shadow-xs select-none bg-[#0F172A] text-white">
      {/* Aspect Ratio 16:5 container */}
      <div className="relative w-full aspect-[16/5] min-h-[160px] max-h-[220px] flex items-center overflow-hidden">
        {/* Subtle Architectural & Geometric Academic Background */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0A1120] opacity-95" />
        
        {/* Subtle grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" 
        />

        {/* Delicate decorative geometric watermark */}
        <div className="absolute right-[-20px] top-[-30px] w-80 h-80 rounded-full border border-white/5 pointer-events-none" />
        <div className="absolute right-12 top-[-10px] w-64 h-64 rounded-full border border-white/5 pointer-events-none" />
        <div className="absolute right-40 bottom-[-50px] w-72 h-72 rounded-full border border-blue-500/10 pointer-events-none" />

        {/* Content Overlay */}
        <div className="relative z-10 w-full px-6 sm:px-10 py-5 flex flex-col justify-between h-full">
          {/* Top Bar Badges */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/15 text-blue-300 border border-blue-400/20 backdrop-blur-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                UPSC CSE {targetYear}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/5 text-slate-300 border border-white/10">
                <Compass className="w-3 h-3 text-slate-400" />
                10-Month Integrated Academic Roadmap
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="flex items-center gap-1 text-[11px] bg-slate-800/80 px-2.5 py-0.5 rounded-md border border-slate-700/60 font-mono">
                <Calendar className="w-3 h-3 text-blue-400" />
                Notification: Feb · Prelims: May
              </span>
            </div>
          </div>

          {/* Center Main Headline */}
          <div className="my-auto py-1">
            <div className="text-[10px] sm:text-xs font-semibold tracking-widest uppercase text-blue-400/90 mb-1 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              Union Public Service Commission
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
              UPSC CSE EXAMINATION
            </h1>
            <p className="text-xs sm:text-sm text-slate-300/90 max-w-2xl mt-1 leading-relaxed">
              Your Complete Civil Services Preparation Workspace. Plan systematically, master syllabus depth, solve 10 years of PYQs, and maintain disciplined daily execution.
            </p>
          </div>

          {/* Quick Metrics Bar at bottom of banner */}
          <div className="pt-1 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300/80">
            <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Prelims: GS-1 + CSAT (400 Marks)</span>
              </div>
              <div className="hidden md:flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                <span>Mains: 7 Merit Papers (1750 Marks)</span>
              </div>
              <div className="hidden lg:flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>Interview: 275 Marks · Total: 2025</span>
              </div>
            </div>

            <div className="text-[10px] sm:text-[11px] font-mono text-slate-400">
              Notutorr Academic Engine v2.4
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
