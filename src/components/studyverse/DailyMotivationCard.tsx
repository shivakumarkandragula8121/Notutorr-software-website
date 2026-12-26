import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Share2, Check, Sparkles } from 'lucide-react';
import type { DailyMotivationItem } from '../../types/studyverse';
import { studyverseService } from '../../services/studyverseService';

interface DailyMotivationCardProps {
  motivations: DailyMotivationItem[];
  initialIndex: number;
  onFavoriteToggled?: (id: string, isFavorite: boolean) => void;
}

export const DailyMotivationCard: React.FC<DailyMotivationCardProps> = ({
  motivations,
  initialIndex,
  onFavoriteToggled,
}) => {
  const [index, setIndex] = useState(initialIndex);
  const [copied, setCopied] = useState(false);
  const [busyFav, setBusyFav] = useState(false);

  if (!motivations || motivations.length === 0) {
    return null;
  }

  const safeIdx = ((index % motivations.length) + motivations.length) % motivations.length;
  const current = motivations[safeIdx];

  const handlePrev = () => setIndex((i) => i - 1);
  const handleNext = () => setIndex((i) => i + 1);

  const handleFav = async () => {
    if (busyFav) return;
    setBusyFav(true);
    try {
      const nextFav = await studyverseService.toggleMotivationFavorite(current.id);
      onFavoriteToggled?.(current.id, nextFav);
    } catch {
      // ignore error
    } finally {
      setBusyFav(false);
    }
  };

  const handleShare = async () => {
    const shareText = `"${current.quote}" — ${current.author || 'Notutorr StudyVerse'}\n(India’s Virtual Reading Community)`;
    try {
      if (navigator.share) {
        await navigator.share({ title: current.title, text: shareText });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // user cancelled
    }
  };

  return (
    <div className="shrink-0 bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col">
      <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between gap-2 bg-gradient-to-r from-sky-50/70 to-teal-50/60">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-teal-600 shrink-0" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#14234D] truncate">
            Today&apos;s Motivation
          </span>
        </div>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-sky-700 border border-sky-200/70 shrink-0">
          {current.theme}
        </span>
      </div>

      {/* Compact Motivational Visual Graphic */}
      <div className="relative h-20 bg-slate-50 overflow-hidden">
        <img
          src={current.imageUrl || '/assets/studyverse/motivation-1.svg'}
          alt={current.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-slate-900/50 to-transparent" />
        <span className="absolute bottom-1.5 left-3 text-[11px] font-bold text-white drop-shadow">
          {current.title}
        </span>
      </div>

      <div className="p-3 space-y-2">
        <blockquote className="text-xs font-medium text-[#14234D] leading-snug italic line-clamp-2">
          &ldquo;{current.quote}&rdquo;
        </blockquote>
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="truncate font-medium">— {current.author || 'Notutorr Editorial'}</span>
          <span className="shrink-0 text-[10px] font-semibold text-slate-400">
            {safeIdx + 1} / {motivations.length}
          </span>
        </div>

        {/* Actions */}
        <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous motivation"
              className="p-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#14234D] transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next motivation"
              className="p-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#14234D] transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={busyFav}
              onClick={handleFav}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                current.isFavorite
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-3 h-3 ${current.isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
              {current.isFavorite ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              {copied ? <Check className="w-3 h-3 text-teal-600" /> : <Share2 className="w-3 h-3" />}
              {copied ? 'Copied' : 'Share'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
