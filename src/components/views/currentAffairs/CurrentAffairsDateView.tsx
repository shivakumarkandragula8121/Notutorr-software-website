import React, { useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { DailyCurrentAffairsCollection } from '../../../types/currentAffairs';
import { getDailyCurrentAffairsCollection } from '../../../data/currentAffairsDailyData';
import { CurrentAffairsTopicRow } from './CurrentAffairsTopicRow';
import { CurrentAffairsCalendarModal } from './CurrentAffairsCalendarModal';
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

interface CurrentAffairsDateViewProps {
  selectedDate: string; // YYYY-MM-DD
  onBack: () => void;
  onChangeDate: (newDateStr: string) => void;
}

export const CurrentAffairsDateView: React.FC<CurrentAffairsDateViewProps> = ({
  selectedDate,
  onBack,
  onChangeDate,
}) => {
  // Retrieve collection for selected date
  const collection: DailyCurrentAffairsCollection = getDailyCurrentAffairsCollection(selectedDate);

  // Expanded topics state (set of IDs)
  const [expandedTopicIds, setExpandedTopicIds] = useState<string[]>(['ca-2026-11-22-01']);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const toggleTopic = (id: string) => {
    setExpandedTopicIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Date increment/decrement handlers
  const handleShiftDate = (days: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    const y = current.getFullYear();
    const m = String(current.getMonth() + 1).padStart(2, '0');
    const d = String(current.getDate()).padStart(2, '0');
    onChangeDate(`${y}-${m}-${d}`);
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER (MATCHING ESTABLISHED 175px STANDARD) */}
      <section
        aria-label="Current Affairs Date Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={HOME_BANNER_1920X800}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
          }}
          alt="Current Affairs Banner"
          className="w-full h-full object-cover object-center"
          width={1920}
          height={800}
          loading="eager"
        />

        {/* Ambient Scrim & Integrated Navigation */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-black/30 flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          {/* Back Button to Current Affairs Landing */}
          <div className="absolute top-4 left-4 sm:top-5 sm:left-6">
            <button
              type="button"
              onClick={onBack}
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-800 text-xs font-bold shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer backdrop-blur-md active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-slate-600" />
              <span>Back to Current Affairs</span>
            </button>
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-rose-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            <Newspaper className="w-3 h-3 text-rose-600" />
            <span>Daily Editorial Analysis · {collection.formattedDate}</span>
          </div>

          {/* Page Heading: Date */}
          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            {collection.displayDate}
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-xl mt-1 drop-shadow-xs leading-normal">
            Verified Prelims & Mains topics curated from The Hindu, The Indian Express, and PIB.
          </p>
        </div>
      </section>

      {/* 2. DATE SWITCHER STRIP & METADATA BAR */}
      <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-3">
        <div className="w-full p-2.5 sm:px-4 sm:py-3 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-wrap items-center justify-between gap-3">
          {/* Quick Date Switcher Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleShiftDate(-1)}
              className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsCalendarOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 transition-colors cursor-pointer"
              title="Click to open calendar"
            >
              <CalendarDays className="w-4 h-4 text-rose-600" />
              <span>{collection.displayDate}</span>
            </button>

            <button
              type="button"
              onClick={() => handleShiftDate(1)}
              className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Topics Count & Protection Info */}
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 font-bold text-[11px] border border-rose-200">
              <BookOpen className="w-3 h-3" />
              {collection.topics.length} Editorial Topics
            </span>
            <span className="hidden sm:inline-block text-slate-300">|</span>
            <span className="hidden sm:inline-block text-[11px] text-slate-500">
              Click &quot;Read Document&quot; to expand Word-dossier & PDF download
            </span>
          </div>
        </div>
      </section>

      {/* 3. CURRENT AFFAIRS TOPICS LIST (ROWS ONE BY ONE) */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 pb-12 pt-2">
        <div className="space-y-3.5">
          {collection.topics.map((topic) => (
            <CurrentAffairsTopicRow
              key={topic.id}
              topic={topic}
              isExpanded={expandedTopicIds.includes(topic.id)}
              onToggle={() => toggleTopic(topic.id)}
            />
          ))}
        </div>
      </main>

      {/* Calendar Modal */}
      <CurrentAffairsCalendarModal
        isOpen={isCalendarOpen}
        selectedDate={selectedDate}
        onClose={() => setIsCalendarOpen(false)}
        onSelectDate={(newDate) => {
          onChangeDate(newDate);
          setIsCalendarOpen(false);
        }}
      />

      {/* NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text={`Notutorr IAS Academy · Daily Current Affairs · ${collection.displayDate}`}
      />
    </div>
  );
};
