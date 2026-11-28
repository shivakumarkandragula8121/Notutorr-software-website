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
    <div className="relative group overflow-hidden rounded-[16px] p-5 bg-[#172235] border border-[#293A52] shadow-xl flex flex-col justify-between transition-all duration-300">
      {/* Decorative ambient bubble glows */}
      <div className="absolute -right-4 -top-4 w-28 h-28 rounded-full bg-[#1677F8]/10 blur-xl pointer-events-none" />
      <div className="absolute -left-6 -bottom-6 w-24 h-24 rounded-full bg-[#008C95]/10 blur-lg pointer-events-none" />

      {/* Top Bar: Mascot Name & Status Pill */}
      <div className="relative flex items-center justify-between mb-3 z-10">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-amber-950 animate-pulse" />
          <span className="text-xs font-black text-[#F4F7FC] tracking-wide">
            PROFESSOR HOOT
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#141B26] text-[#3294FF] border border-[#293A52] shadow-xs">
            {mood === 'focused' ? '🤫 In Focus Mode' : '🦉 Your 24/7 AI Buddy'}
          </span>
        </div>

        <button
          onClick={handleNextTip}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#141B26] border border-[#293A52] text-[#A6B1C2] hover:bg-[#1B293D] hover:text-[#F4F7FC] text-[11px] font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
          title="Get a new tip"
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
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
          <div className="w-20 h-20 rounded-2xl p-2 bg-[#141B26] border border-[#293A52] shadow-sm flex items-center justify-center">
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
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#172235] border border-[#293A52] shadow-xs flex items-center justify-center text-xs">
            {mood === 'focused' ? '👓' : mood === 'celebrating' ? '🎉' : '✨'}
          </div>
        </div>

        {/* Squishy Speech Bubble */}
        <div className="flex-1 relative bg-[#141B26] p-3.5 rounded-2xl rounded-tl-sm border border-[#293A52] shadow-sm text-[#F4F7FC]">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[11px] font-bold text-[#A6B1C2]">
              {mood === 'focused'
                ? `Shh! ${studentName} is in deep study!`
                : `Hey ${studentName}!`}
            </span>
            {currentStreakDays > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-amber-400 bg-amber-950/40 px-1.5 py-0.2 rounded-full border border-amber-800/40">
                <Flame className="w-3 h-3 fill-amber-400 text-amber-400" />
                {currentStreakDays}-day streak!
              </span>
            )}
          </div>

          <p className="text-xs font-medium text-[#A6B1C2] leading-relaxed italic">
            {mascotQuotes[quoteIndex]}
          </p>
        </div>
      </div>

      {/* Bottom Action Pills: One-Click Quick Triggers */}
      <div className="relative flex items-center gap-2 mt-3 pt-3 border-t border-[#293A52] z-10">
        <button
          onClick={onAskDoubt}
          className="flex-1 h-9 px-3 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
        >
          <MessageCircleQuestion className="w-3.5 h-3.5" />
          <span>Ask Doubt to Hoot</span>
        </button>

        <button
          onClick={onOpenStudyPlan}
          className="h-9 px-3 rounded-xl bg-[#141B26] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>My 10M Plan</span>
        </button>
      </div>
    </div>
  );
};
