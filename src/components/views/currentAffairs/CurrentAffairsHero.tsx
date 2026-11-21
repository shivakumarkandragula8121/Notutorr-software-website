import React from 'react';
import {
  BookOpen,
  Layers,
  Target,
  Calendar,
  Sparkles,
  Award,
  ChevronRight,
} from 'lucide-react';

interface CurrentAffairsHeroProps {
  todayDisplayDate: string;
  onNavigateTab?: (tabIndex: number) => void;
}

export const CurrentAffairsHero: React.FC<CurrentAffairsHeroProps> = ({
  todayDisplayDate,
  onNavigateTab,
}) => {
  return (
    <div className="space-y-4">
      {/* Top Hero Banner */}
      <div className="relative w-full rounded-3xl overflow-hidden shadow-xs border border-[#DFE7F3] bg-gradient-to-r from-[#0C1E4E] via-[#103E99] to-[#145BE8] text-white p-6 sm:p-8 lg:p-9 select-none">
        {/* Subtle Parliament Architectural Silhouette Vector Overlay */}
        <div className="absolute inset-0 opacity-15 pointer-events-none overflow-hidden flex items-end justify-end">
          <svg
            viewBox="0 0 800 240"
            className="w-full h-full object-cover object-right"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M100 240 L800 240 L800 205 L100 205 Z" fill="#FFFFFF" />
            <path d="M140 205 L760 205 L760 190 L140 190 Z" fill="#FFFFFF" />
            <path d="M480 190 C480 90, 620 90, 620 190 Z" fill="#FFFFFF" />
            <path d="M540 90 L560 90 L550 55 Z" fill="#FFFFFF" />
            {Array.from({ length: 20 }).map((_, i) => (
              <rect
                key={i}
                x={180 + i * 28}
                y={120}
                width={12}
                height={70}
                rx={2}
                fill="#FFFFFF"
              />
            ))}
            <path d="M160 120 L740 120 L740 105 L160 105 Z" fill="#FFFFFF" />
          </svg>
        </div>

        {/* Ambient Glows */}
        <div className="absolute -top-16 -left-16 w-60 h-60 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Hero Content Grid: Left Main Hero + Right Date Card */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Text Block (8 cols) */}
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-[11px] font-extrabold uppercase tracking-widest text-blue-100 border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>All-India UPSC Standard Daily Digest</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
              Daily Current Affairs for UPSC Preparation
            </h1>

            <p className="text-xs sm:text-sm font-semibold text-blue-100 tracking-wider">
              Read • Understand • Practice • Revise
            </p>

            {/* Three Compact Learning Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
              {/* Card 1: READ */}
              <div
                onClick={() => onNavigateTab && onNavigateTab(0)}
                className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-xs border border-white/20 transition-all cursor-pointer space-y-1.5 group"
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/30 text-white flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4 text-blue-200" />
                  </div>
                  <span className="text-xs font-black tracking-wider uppercase text-white group-hover:text-amber-200 transition-colors">
                    READ
                  </span>
                </div>
                <p className="text-[11px] text-blue-100/90 leading-relaxed font-normal">
                  Curated news from The Hindu, PIB and Indian Express.
                </p>
              </div>

              {/* Card 2: UNDERSTAND */}
              <div
                onClick={() => onNavigateTab && onNavigateTab(1)}
                className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-xs border border-white/20 transition-all cursor-pointer space-y-1.5 group"
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-purple-500/30 text-white flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4 text-purple-200" />
                  </div>
                  <span className="text-xs font-black tracking-wider uppercase text-white group-hover:text-amber-200 transition-colors">
                    UNDERSTAND
                  </span>
                </div>
                <p className="text-[11px] text-blue-100/90 leading-relaxed font-normal">
                  Context, key concepts and UPSC syllabus relevance.
                </p>
              </div>

              {/* Card 3: PRACTICE */}
              <div
                onClick={() => onNavigateTab && onNavigateTab(2)}
                className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-xs border border-white/20 transition-all cursor-pointer space-y-1.5 group"
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/30 text-white flex items-center justify-center shrink-0">
                    <Target className="w-4 h-4 text-emerald-200" />
                  </div>
                  <span className="text-xs font-black tracking-wider uppercase text-white group-hover:text-amber-200 transition-colors">
                    PRACTICE
                  </span>
                </div>
                <p className="text-[11px] text-blue-100/90 leading-relaxed font-normal">
                  MCQs and analysis-based high-yield questions.
                </p>
              </div>
            </div>
          </div>

          {/* Right Separate Date Card (4 cols) */}
          <div className="lg:col-span-4 bg-white/15 backdrop-blur-md rounded-2xl p-5 border border-white/25 shadow-md space-y-2">
            <div className="flex items-center gap-2 text-blue-200 text-xs font-bold">
              <Calendar className="w-4 h-4 text-amber-300" />
              <span>{todayDisplayDate}</span>
            </div>

            <h2 className="text-lg sm:text-xl font-black text-white">
              Today&apos;s Current Affairs
            </h2>

            <p className="text-xs text-blue-100 leading-relaxed font-normal">
              Top news, analysis, concepts and practice for UPSC CSE.
            </p>

            <div className="pt-2 border-t border-white/20 flex items-center justify-between text-[11px] text-blue-200 font-semibold">
              <span>Updated daily at 06:00 AM</span>
              <span className="text-emerald-300 font-bold">• Active Edition</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
