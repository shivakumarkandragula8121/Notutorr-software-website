import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Calendar as CalendarIcon, Check } from 'lucide-react';

interface CurrentAffairsCalendarModalProps {
  isOpen: boolean;
  selectedDate: string; // YYYY-MM-DD
  onClose: () => void;
  onSelectDate: (dateStr: string) => void;
}

export const CurrentAffairsCalendarModal: React.FC<CurrentAffairsCalendarModalProps> = ({
  isOpen,
  selectedDate,
  onClose,
  onSelectDate,
}) => {
  if (!isOpen) return null;

  // Selected date components
  const initialDate = new Date(selectedDate || '2026-11-22');
  const [currentYear, setCurrentYear] = useState<number>(initialDate.getFullYear() || 2026);
  const [currentMonth, setCurrentMonth] = useState<number>(initialDate.getMonth() ?? 10); // 0-indexed (10 = November)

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

  const handlePrevMonth = () => {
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
    onSelectDate(dateStr);
  };

  const handleSelectToday = () => {
    onSelectDate('2026-11-22');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-white border border-[#E8E5DF] shadow-[0_20px_50px_rgba(0,0,0,0.15)] p-5 animate-in zoom-in-95 duration-150"
      >
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900">Select Date</h3>
              <p className="text-[10px] text-slate-500">Pick any date to view Current Affairs</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* MONTH SWITCHER */}
        <div className="flex items-center justify-between mb-3 px-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="w-8 h-8 rounded-xl hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-bold text-slate-800">
            {monthNames[currentMonth]} {currentYear}
          </span>

          <button
            type="button"
            onClick={handleNextMonth}
            className="w-8 h-8 rounded-xl hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* WEEKDAYS HEADER */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
            <span key={d} className="text-[11px] font-bold text-slate-400 py-1">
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

            const isSelected = dayDateStr === selectedDate;
            const isToday = dayDateStr === '2026-11-22';
            const hasPrecurated =
              dayDateStr === '2026-11-22' ||
              dayDateStr === '2026-11-21' ||
              dayDateStr === '2026-11-20' ||
              dayDateStr === '2026-11-02' ||
              dayDateStr === '2026-11-01';

            return (
              <button
                key={`day-${day}`}
                type="button"
                onClick={() => handleDayClick(day)}
                className={`relative h-8 rounded-xl text-xs font-semibold flex items-center justify-center cursor-pointer transition-all duration-150 ${
                  isSelected
                    ? 'bg-rose-600 text-white shadow-xs font-bold'
                    : isToday
                    ? 'bg-rose-50 text-rose-700 border border-rose-200 font-bold hover:bg-rose-100'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{day}</span>
                {/* Dot indicator for dates with special content */}
                {hasPrecurated && !isSelected && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full bg-rose-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* FOOTER ACTIONS */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={handleSelectToday}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            Today (22 Nov)
          </button>

          <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
            <Check className="w-3 h-3 text-emerald-500" />
            Click day to open
          </span>
        </div>
      </div>
    </div>
  );
};
