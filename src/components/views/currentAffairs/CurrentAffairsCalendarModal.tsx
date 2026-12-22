import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Calendar as CalendarIcon, Check } from 'lucide-react';

interface CurrentAffairsCalendarModalProps {
  isOpen: boolean;
  selectedDate: string; // YYYY-MM-DD
  onClose: () => void;
  onSelectDate: (dateStr: string) => void;
}

const MIN_CA_DATE = '2026-10-21';
const MIN_CA_YEAR = 2026;
const MIN_CA_MONTH = 9; // 0-indexed (9 = October)

export const CurrentAffairsCalendarModal: React.FC<CurrentAffairsCalendarModalProps> = ({
  isOpen,
  selectedDate,
  onClose,
  onSelectDate,
}) => {
  if (!isOpen) return null;

  // Selected date components
  const initialDate = new Date(selectedDate || MIN_CA_DATE);
  const [currentYear, setCurrentYear] = useState<number>(Math.max(MIN_CA_YEAR, initialDate.getFullYear() || MIN_CA_YEAR));
  const [currentMonth, setCurrentMonth] = useState<number>(
    initialDate.getFullYear() === MIN_CA_YEAR
      ? Math.max(MIN_CA_MONTH, initialDate.getMonth() ?? MIN_CA_MONTH)
      : initialDate.getMonth() ?? MIN_CA_MONTH
  );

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

  const isAtMinMonth = currentYear < MIN_CA_YEAR || (currentYear === MIN_CA_YEAR && currentMonth <= MIN_CA_MONTH);

  const handlePrevMonth = () => {
    if (isAtMinMonth) return;
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Days calculation
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday
  // Convert so Monday is 0:
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const handleDayClick = (day: number) => {
    const formattedMonth = String(currentMonth + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;
    if (dateStr < MIN_CA_DATE) return;
    onSelectDate(dateStr);
  };

  const todayIso = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  })();

  const todayLabel = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

  const handleSelectToday = () => {
    onSelectDate(todayIso);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-[#121D32] border border-[#293D5E] shadow-[0_24px_60px_rgba(0,0,0,0.6)] p-5 animate-in zoom-in-95 duration-150 text-[#F4F7FC]"
      >
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between pb-3 border-b border-[#243857] mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-400 flex items-center justify-center">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-[#F4F7FC]">Select Date</h3>
              <p className="text-[10px] text-[#8FA4C2]">Pick any date to view Current Affairs</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-[#1B2B45] text-[#8FA4C2] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* MONTH SWITCHER */}
        <div className="flex items-center justify-between mb-3 px-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={isAtMinMonth}
            className={`w-8 h-8 rounded-xl bg-[#0D1627] border border-[#243857] flex items-center justify-center transition-colors ${
              isAtMinMonth
                ? 'opacity-35 cursor-not-allowed text-[#64748b]'
                : 'hover:bg-[#1B2B45] text-[#CBD5E1] cursor-pointer'
            }`}
            title={isAtMinMonth ? 'Archive starts on 21 Oct 2026' : 'Previous Month'}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-bold text-[#F4F7FC]">
            {monthNames[currentMonth]} {currentYear}
          </span>

          <button
            type="button"
            onClick={handleNextMonth}
            className="w-8 h-8 rounded-xl bg-[#0D1627] border border-[#243857] hover:bg-[#1B2B45] text-[#CBD5E1] flex items-center justify-center cursor-pointer transition-colors"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* WEEKDAYS HEADER */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
            <span key={d} className="text-[11px] font-bold text-[#7F94B2] py-1">
              {d}
            </span>
          ))}
        </div>

        {/* DAYS GRID */}
        <div className="grid grid-cols-7 gap-1 text-center mb-4">
          {/* Empty offset days */}
          {Array.from({ length: startOffset }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-8" />
          ))}

          {/* Actual days in month */}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const formattedMonth = String(currentMonth + 1).padStart(2, '0');
            const formattedDay = String(day).padStart(2, '0');
            const dayDateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;

            const isBeforeMin = dayDateStr < MIN_CA_DATE;
            const isSelected = dayDateStr === selectedDate;
            const isToday = dayDateStr === todayIso;

            return (
              <button
                key={`day-${day}`}
                type="button"
                disabled={isBeforeMin}
                onClick={() => handleDayClick(day)}
                title={isBeforeMin ? 'Not available before 21 Oct 2026' : dayDateStr}
                className={`relative h-8 rounded-xl text-xs font-semibold flex items-center justify-center transition-all duration-150 ${
                  isBeforeMin
                    ? 'text-[#475569]/60 cursor-not-allowed opacity-40 line-through'
                    : isSelected
                    ? 'bg-[#1677F8] text-white shadow-sm font-bold cursor-pointer'
                    : isToday
                    ? 'bg-rose-500/15 text-rose-300 border border-rose-500/40 font-bold hover:bg-rose-500/25 cursor-pointer'
                    : 'text-[#CBD5E1] hover:bg-[#1B2B45] hover:text-white cursor-pointer'
                }`}
              >
                <span>{day}</span>
              </button>
            );
          })}
        </div>

        {/* FOOTER ACTIONS */}
        <div className="pt-3 border-t border-[#243857] flex items-center justify-between">
          <button
            type="button"
            onClick={handleSelectToday}
            className="px-3 py-1.5 rounded-xl bg-[#1677F8]/15 hover:bg-[#1677F8]/25 border border-[#3294FF]/35 text-[#60B0FF] text-xs font-bold transition-colors cursor-pointer"
          >
            Today ({todayLabel})
          </button>

          <span className="text-[10px] text-[#8FA4C2] font-medium flex items-center gap-1">
            <Check className="w-3 h-3 text-emerald-400" />
            From 21 Oct 2026 onward
          </span>
        </div>
      </div>
    </div>
  );
};
