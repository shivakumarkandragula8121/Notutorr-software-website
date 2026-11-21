import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  MessageCircleQuestion,
  Lightbulb,
  Heart,
  Flame,
  Volume2,
} from 'lucide-react';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from '../../assets';

interface PixarOwlMascotProps {
  studentName: string;
  currentStreakDays: number;
  isPomodoroActive: boolean;
  onAskDoubt: () => void;
  onOpenStudyPlan: () => void;
}

export type MascotMood = 'cheerful' | 'focused' | 'thinking' | 'celebrating';

const mascotQuotes = [
  "\"Consistency is the quiet superpower that turns ordinary aspirants into IAS officers!\"",
  "\"Revise your Article 32 writs today—High Court vs Supreme Court jurisdiction is a classic UPSC trap!\"",
  "\"Take a deep breath. One chapter at a time, one revision at a time. You've got this!\"",
  "\"The difference between dreamers and achievers is the discipline to sit at the desk when you don't feel like it.\"",
  "\"Remember: Prelims tests your breadth, Mains tests your depth, and Interview tests your character!\"",
];

export const PixarOwlMascot: React.FC<PixarOwlMascotProps> = ({
  studentName,
  currentStreakDays,
  isPomodoroActive,
  onAskDoubt,
  onOpenStudyPlan,
}) => {
  const [mood, setMood] = useState<MascotMood>('cheerful');
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [isWaving, setIsWaving] = useState(false);

  useEffect(() => {
    if (isPomodoroActive) {
      setMood('focused');
    } else if (currentStreakDays >= 7) {
      setMood('celebrating');
    } else {
      setMood('cheerful');
    }
  }, [isPomodoroActive, currentStreakDays]);

  const handleNextTip = () => {
    setMood('thinking');
    setTimeout(() => {
      setQuoteIndex((prev) => (prev + 1) % mascotQuotes.length);
      setMood('cheerful');
    }, 300);
  };

  const handleMascotClick = () => {
    setIsWaving(true);
    setTimeout(() => setIsWaving(false), 1200);
  };

  return (
    <div className="relative group overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-amber-50 via-white to-orange-50/60 border-2 border-white shadow-[0_12px_28px_-6px_rgba(245,158,11,0.15),inset_0_2px_4px_rgba(255,255,255,0.9)] flex flex-col justify-between transition-all duration-300">
      {/* Decorative ambient bubble glows */}
      <div className="absolute -right-4 -top-4 w-28 h-28 rounded-full bg-amber-200/30 blur-xl pointer-events-none" />
      <div className="absolute -left-6 -bottom-6 w-24 h-24 rounded-full bg-orange-200/25 blur-lg pointer-events-none" />

      {/* Top Bar: Mascot Name & Status Pill */}
      <div className="relative flex items-center justify-between mb-3 z-10">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-200 animate-pulse" />
          <span className="text-xs font-black text-amber-900 tracking-wide">
            PROFESSOR HOOT
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 shadow-2xs">
            {mood === 'focused' ? '🤫 In Focus Mode' : '🦉 Your 24/7 AI Buddy'}
          </span>
        </div>

        <button
          onClick={handleNextTip}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-amber-200 text-amber-700 hover:bg-amber-50 text-[11px] font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
          title="Get a new tip"
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          <span>New Tip</span>
        </button>
      </div>

      {/* Middle Centerpiece: 3D Mascot Character & Speech Bubble */}
      <div className="relative flex items-center gap-4 my-1 z-10">
        {/* Animated 3D Pixar Owl Bubble */}
        <div
          onClick={handleMascotClick}
          className={`relative cursor-pointer select-none shrink-0 transition-transform duration-300 ${
            isWaving ? 'scale-110 rotate-3' : 'animate-pixar-float hover:scale-105'
          }`}
          title="Click to interact with Professor Hoot!"
        >
          <div className="w-20 h-20 rounded-3xl p-2 bg-gradient-to-br from-amber-200 via-orange-100 to-white border-2 border-white shadow-[0_8px_20px_rgba(245,158,11,0.25),inset_0_2px_5px_rgba(255,255,255,1)] flex items-center justify-center">
            <img
              src={NOTUTORR_LOGO}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
              }}
              alt="Professor Hoot"
              className="w-full h-full object-contain filter drop-shadow-md"
            />
          </div>

          {/* Floating Mood Badge on Avatar */}
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white border border-amber-200 shadow-xs flex items-center justify-center text-xs">
            {mood === 'focused' ? '👓' : mood === 'celebrating' ? '🎉' : '✨'}
          </div>
        </div>

        {/* Squishy Speech Bubble */}
        <div className="flex-1 relative bg-white/95 backdrop-blur-xs p-3.5 rounded-2xl rounded-tl-sm border border-amber-200/70 shadow-[0_4px_16px_rgba(245,158,11,0.08),inset_0_1.5px_3px_rgba(255,255,255,0.9)] text-slate-800">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[11px] font-bold text-slate-500">
              {mood === 'focused'
                ? `Shh! ${studentName} is in deep study!`
                : `Hey ${studentName}!`}
            </span>
            {currentStreakDays > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-orange-600 bg-orange-50 px-1.5 py-0.2 rounded-full border border-orange-200">
                <Flame className="w-3 h-3 fill-orange-500 text-orange-500" />
                {currentStreakDays}-day streak!
              </span>
            )}
          </div>

          <p className="text-xs font-medium text-slate-700 leading-relaxed italic">
            {mascotQuotes[quoteIndex]}
          </p>
        </div>
      </div>

      {/* Bottom Action Pills: One-Click Quick Triggers */}
      <div className="relative flex items-center gap-2 mt-3 pt-3 border-t border-amber-100 z-10">
        <button
          onClick={onAskDoubt}
          className="flex-1 h-9 px-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-xs font-bold shadow-[0_4px_12px_rgba(59,130,246,0.25),inset_0_1.5px_2px_rgba(255,255,255,0.4)] flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
        >
          <MessageCircleQuestion className="w-3.5 h-3.5" />
          <span>Ask Doubt to Hoot</span>
        </button>

        <button
          onClick={onOpenStudyPlan}
          className="h-9 px-3 rounded-full bg-white hover:bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold shadow-2xs flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>My 10M Plan</span>
        </button>
      </div>
    </div>
  );
};
