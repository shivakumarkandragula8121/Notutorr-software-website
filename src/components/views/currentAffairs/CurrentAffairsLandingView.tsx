import React, { useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  BookOpen,
  ArrowRight,
  Layers,
  Sparkles,
} from 'lucide-react';
import { CurrentAffairsCalendarModal } from './CurrentAffairsCalendarModal';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../../assets';
import { adminService } from '../../../services/adminService';
import { useExam } from '../../../context/ExamContext';

interface CurrentAffairsLandingViewProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void;
  onOpenDatePage: (dateStr: string) => void;
  onChangeDateDelta: (deltaDays: number) => void;
}

export const CurrentAffairsLandingView: React.FC<CurrentAffairsLandingViewProps> = ({
  selectedDate,
  onSelectDate,
  onOpenDatePage,
  onChangeDateDelta,
}) => {
  const { activeExam, activeMeta } = useExam();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.currentAffairs || HOME_BANNER_1920X800;
  });

  React.useEffect(() => {
    const handleUpdate = () => {
      const cfg = adminService.getConfig();
      setBannerUrl(cfg.pageBanners?.currentAffairs || HOME_BANNER_1920X800);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  // Format the selected date for the center broad button
  const dateObj = new Date(selectedDate || '2026-10-21');
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const dayName = dayNames[dateObj.getDay()];
  const dayNumber = dateObj.getDate();
  const monthName = monthNames[dateObj.getMonth()];
  const yearNumber = dateObj.getFullYear();
  const formattedButtonDate = `${dayName}, ${dayNumber < 10 ? '0' + dayNumber : dayNumber} ${monthName} ${yearNumber}`;

  const handleCalendarPick = (newDateStr: string) => {
    setIsCalendarOpen(false);
    onSelectDate(newDateStr);
    onOpenDatePage(newDateStr);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between items-center overflow-hidden select-none animate-in fade-in duration-200 bg-[#080C13] text-[#F4F7FC]">
      {/* 1. TOP ATTACHED HERO BANNER (ESTABLISHED 175px STANDARD HEIGHT) */}
      <section
        aria-label="Current Affairs Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b border-[#293A52] bg-[#141B26]"
      >
        <img
          src={bannerUrl || HOME_BANNER_1920X800}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
          }}
          alt="Current Affairs Desk Banner"
          className="w-full h-full object-cover object-center opacity-85"
          width={1920}
          height={800}
          loading="eager"
        />

        {/* Ambient Scrim & Integrated Playfair Heading */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080C13] via-[#080C13]/60 to-black/30 flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#172235]/90 backdrop-blur-md shadow-xs text-[#3294FF] text-[11px] font-bold mb-2 border border-[#293A52]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3294FF] animate-pulse" />
            <Newspaper className="w-3 h-3 text-[#3294FF]" />
            <span>
              {activeExam === 'UPSC_CSE'
                ? 'UPSC CSE 2027 · Daily Editorial & News Analysis'
                : `${activeMeta.headerBadge} · National, International & ${activeMeta.stateName} Affairs`}
            </span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-[#F4F7FC] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] tracking-tight">
            Current Affairs
          </h1>

          <p className="text-[11px] sm:text-xs text-[#A6B1C2] font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Curated daily editorial dossiers from The Hindu, The Indian Express, and PIB for Prelims and Mains.
          </p>
        </div>
      </section>

      {/* 2. MAIN CENTER CONTENT WORKSPACE */}
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 flex-1 flex flex-col items-center justify-center py-2 sm:py-3">
        {/* A. DATE SELECTOR CONTROL BAR: [ < Reverse ] [ 📅 Center Broad Button ] [ Forward > ] */}
        <div className="w-full max-w-2xl flex items-center justify-center gap-2.5 sm:gap-4 mb-3.5 sm:mb-5">
          {/* Left Side: Reverse button for back dates */}
          <button
            type="button"
            onClick={() => onChangeDateDelta(-1)}
            aria-label="Previous Date"
            title="Go to previous date"
            className="group w-10 h-10 sm:w-11 sm:h-11 rounded-[12px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF] hover:bg-[#1B293D] active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer text-[#A6B1C2] hover:text-[#F4F7FC] shrink-0"
          >
            <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 text-[#A6B1C2] group-hover:text-white" />
          </button>

          {/* Center Broad Button with Today's Date and Calendar Icon */}
          <button
            type="button"
            onClick={() => setIsCalendarOpen(true)}
            aria-label="Select Date from Calendar"
            title="Click to open calendar or view today's current affairs"
            className="group flex-1 max-w-md min-h-[42px] sm:min-h-[46px] px-3.5 sm:px-5 py-2 rounded-[14px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF] hover:bg-[#1B293D] hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 cursor-pointer flex items-center justify-between gap-2.5 text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Calendar Icon */}
              <div className="w-8 h-8 rounded-[10px] bg-[#141B26] border border-[#293A52] text-[#3294FF] flex items-center justify-center shrink-0 shadow-xs group-hover:bg-[#1677F8] group-hover:text-white transition-all duration-200">
                <CalendarDays className="w-4 h-4" />
              </div>

              {/* Date Text */}
              <div className="min-w-0">
                <span className="block text-xs sm:text-sm font-bold text-[#F4F7FC] group-hover:text-white transition-colors tracking-tight truncate">
                  {formattedButtonDate}
                </span>
                <span className="block text-[10px] text-[#778397] font-medium">
                  Click to open calendar & pick date
                </span>
              </div>
            </div>

            {/* Quick Action indicator */}
            <div className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#141B26] border border-[#293A52] group-hover:bg-[#1677F8] group-hover:border-[#1677F8] text-[#3294FF] group-hover:text-white transition-all text-[11px] font-bold shadow-xs">
              <span className="hidden sm:inline">Open</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          {/* Right Side: Forward button for front dates */}
          <button
            type="button"
            onClick={() => onChangeDateDelta(1)}
            aria-label="Next Date"
            title="Go to next date"
            className="group w-10 h-10 sm:w-11 sm:h-11 rounded-[12px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF] hover:bg-[#1B293D] active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer text-[#A6B1C2] hover:text-[#F4F7FC] shrink-0"
          >
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 text-[#A6B1C2] group-hover:text-white" />
          </button>
        </div>

        {/* B. 4 SIDES CURVED RECTANGULAR BOX */}
        <div className="w-full max-w-2xl rounded-[16px] py-4 px-5 sm:py-5 sm:px-8 bg-[#172235] border border-[#293A52] shadow-xl flex flex-col items-center justify-center text-center transition-all duration-200">
          {/* Subtle Icon Badge */}
          <div className="w-9 h-9 rounded-[10px] bg-[#141B26] text-[#3294FF] border border-[#293A52] flex items-center justify-center mb-2 shadow-inner">
            <Newspaper className="w-4 h-4" />
          </div>

          <h2 className="text-xs sm:text-sm lg:text-[15px] font-bold text-[#F4F7FC] tracking-tight max-w-md leading-snug">
            {activeExam === 'UPSC_CSE'
              ? 'Daily UPSC CSE current affairs for the prelims and mains examination from the Newspapers , PIB and other sources.'
              : `Daily ${activeMeta.name} & National current affairs covering ${activeMeta.stateName} schemes, state budget, economic survey, and MCQs.`}
          </h2>

          {/* Source Tags Badges */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2.5 mb-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#141B26] border border-[#293A52] text-[#A6B1C2] text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1677F8]" />
              The Hindu
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#141B26] border border-[#293A52] text-[#A6B1C2] text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              The Indian Express
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#141B26] border border-[#293A52] text-[#A6B1C2] text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#008C95]" />
              PIB (Press Information Bureau)
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#141B26] border border-[#293A52] text-[#A6B1C2] text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
              Yojana & Kurukshetra
            </span>
          </div>

          {/* Action Button: Directly Enter Date's Current Affairs */}
          <button
            type="button"
            onClick={() => onOpenDatePage(selectedDate)}
            className="group flex items-center gap-2 px-5 py-2 rounded-[10px] bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold shadow-md shadow-blue-500/25 hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Read Current Affairs for {formattedButtonDate.split(',')[1] || formattedButtonDate}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Generous breathing room under the box so user clearly sees the page end */}
        <div className="w-full h-6 sm:h-10 lg:h-12 pointer-events-none" />
      </div>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER (PREVENTS SCROLL, BALANCES SPACING) */}
      <NotutorrWatermarkFooter text="Notutorr IAS Academy · CSE 2027 Daily Current Affairs Ecosystem · Prelims & Mains Standard" />

      {/* Interactive Calendar Modal */}
      <CurrentAffairsCalendarModal
        isOpen={isCalendarOpen}
        selectedDate={selectedDate}
        onClose={() => setIsCalendarOpen(false)}
        onSelectDate={handleCalendarPick}
      />
    </div>
  );
};
