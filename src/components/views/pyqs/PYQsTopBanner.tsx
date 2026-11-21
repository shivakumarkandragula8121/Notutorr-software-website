import React from 'react';
import { Award, Sparkles, BookOpen } from 'lucide-react';

export const PYQsTopBanner: React.FC = () => {
  return (
    <div className="relative w-full h-[150px] sm:h-[160px] rounded-2xl overflow-hidden shadow-xs border border-[#DFE7F3] bg-gradient-to-r from-[#0C2356] via-[#103E99] to-[#145BE8] text-white flex items-center justify-center text-center p-6 select-none">
      {/* Neoclassical Indian Architectural Colonnade & Parliament Dome Silhouette Vector */}
      <div className="absolute inset-0 opacity-15 pointer-events-none overflow-hidden flex items-end justify-center">
        <svg
          viewBox="0 0 1200 240"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Neoclassical Parliament Colonnade Pillars & Central Dome Silhouette */}
          <path
            d="M0 240 L1200 240 L1200 210 L0 210 Z"
            fill="#FFFFFF"
          />
          <path
            d="M50 210 L1150 210 L1150 195 L50 195 Z"
            fill="#FFFFFF"
          />
          {/* Central Dome */}
          <path
            d="M520 195 C520 110, 680 110, 680 195 Z"
            fill="#FFFFFF"
          />
          <path
            d="M585 105 L615 105 L600 70 Z"
            fill="#FFFFFF"
          />
          {/* Columns */}
          {Array.from({ length: 32 }).map((_, i) => (
            <rect
              key={i}
              x={80 + i * 33}
              y={130}
              width={14}
              height={65}
              rx={2}
              fill="#FFFFFF"
            />
          ))}
          {/* Top Architrave */}
          <path
            d="M70 130 L1130 130 L1130 115 L70 115 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      {/* Decorative ambient lighting */}
      <div className="absolute -top-12 -left-12 w-48 h-48 bg-blue-300/20 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 w-56 h-56 bg-sky-400/25 rounded-full blur-2xl pointer-events-none" />

      {/* Centred Text & Subtitle */}
      <div className="relative z-10 max-w-2xl mx-auto space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[11px] font-bold uppercase tracking-widest text-blue-100 border border-white/20">
          <Sparkles className="w-3 h-3 text-amber-300" />
          <span>Official UPSC CSE Question Bank</span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-wide text-white drop-shadow-xs">
          PREVIOUS YEAR QUESTIONS (PYQs)
        </h1>

        <p className="text-xs sm:text-sm font-medium text-blue-100 tracking-wider">
          Analyse • Practise • Learn • Improve
        </p>
      </div>
    </div>
  );
};
