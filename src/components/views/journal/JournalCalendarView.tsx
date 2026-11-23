import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Plus,
  BookOpen,
  Sparkles,
  Camera,
  Edit,
  Trash2,
  Clock,
} from 'lucide-react';
import {
  JournalEntryFull,
  JournalEvent,
  MemoryItem,
} from '../../../types/journal';
import {
  formatDateHeading,
  formatDateShort,
  getCategoryIcon,
  MOOD_META,
} from '../../../utils/journalUtils';

interface JournalCalendarViewProps {
  entries: JournalEntryFull[];
  events: JournalEvent[];
  memories: MemoryItem[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onOpenEditor: (date: string) => void;
  onOpenEntry: (entryId: string) => void;
  onDeleteEntry: (entryId: string) => void;
  onAddNewEvent: (date?: string) => void;
}

export const JournalCalendarView: React.FC<JournalCalendarViewProps> = ({
  entries,
  events,
  memories,
  selectedDate,
  onSelectDate,
  onOpenEditor,
  onOpenEntry,
  onDeleteEntry,
  onAddNewEvent,
}) => {
  const [currentDate, setCurrentDate] = useState(() => new Date(selectedDate || Date.now()));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const prevYear = () => {
    setCurrentDate(new Date(year - 1, month, 1));
  };

  const nextYear = () => {
    setCurrentDate(new Date(year + 1, month, 1));
  };

  // Matrix
  const calendarData = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startOffset = firstDay.getDay(); // Sunday = 0
    const totalDays = lastDay.getDate();

    const days = [];
    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayEntries = entries.filter((e) => e.date === dateStr);
      const dayEvents = events.filter((ev) => ev.date === dateStr);
      const dayMemories = memories.filter((m) => m.date === dateStr);

      days.push({
        dayNum: i,
        dateStr,
        dayEntries,
        dayEvents,
        dayMemories,
      });
    }

    return { startOffset, days };
  }, [year, month, entries, events, memories]);

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  // Selected Date items
  const selectedEntries = entries.filter((e) => e.date === selectedDate);
  const selectedEvents = events.filter((ev) => ev.date === selectedDate);
  const selectedMemories = memories.filter((m) => m.date === selectedDate);

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#FAF8F5]">
      {/* Calendar Grid Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Month Navigation Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-[#EAE5E0] shadow-2xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#80563E] block">
              Interactive Calendar
            </span>
            <h2 className="font-serif text-2xl font-black text-[#262321] mt-0.5">
              {monthName}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#FAF8F5] p-1 rounded-2xl border border-[#EAE5E0]">
              <button
                type="button"
                onClick={prevYear}
                className="px-2 py-1 text-xs font-bold text-[#89837D] hover:text-[#262321] rounded-lg cursor-pointer"
                title="Previous Year"
              >
                &laquo; {year - 1}
              </button>
              <div className="w-px h-4 bg-[#EAE5E0] mx-1" />
              <button
                type="button"
                onClick={prevMonth}
                className="p-1 rounded-lg text-[#89837D] hover:text-[#262321] cursor-pointer"
                aria-label="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="p-1 rounded-lg text-[#89837D] hover:text-[#262321] cursor-pointer"
                aria-label="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="w-px h-4 bg-[#EAE5E0] mx-1" />
              <button
                type="button"
                onClick={nextYear}
                className="px-2 py-1 text-xs font-bold text-[#89837D] hover:text-[#262321] rounded-lg cursor-pointer"
                title="Next Year"
              >
                {year + 1} &raquo;
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenEditor(selectedDate)}
              className="px-4 py-2 text-xs font-bold text-white bg-[#80563E] hover:bg-[#6e4833] rounded-2xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Write Entry</span>
            </button>
          </div>
        </div>

        {/* Calendar Day Labels */}
        <div className="bg-white rounded-3xl border border-[#EAE5E0] p-4 sm:p-6 shadow-2xs">
          <div className="grid grid-cols-7 text-center text-xs font-bold text-[#89837D] pb-3 border-b border-[#EAE5E0]">
            {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => (
              <span key={d} className="hidden sm:inline">
                {d}
              </span>
            ))}
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d} className="sm:hidden">
                {d}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-2 pt-3">
            {Array.from({ length: calendarData.startOffset }).map((_, i) => (
              <div key={`offset-${i}`} className="min-h-[70px] sm:min-h-[90px] rounded-2xl bg-[#FAF8F5]/30 border border-transparent" />
            ))}

            {calendarData.days.map((day) => {
              const isSelected = selectedDate === day.dateStr;
              const hasItems = day.dayEntries.length > 0 || day.dayEvents.length > 0 || day.dayMemories.length > 0;

              return (
                <div
                  key={day.dateStr}
                  onClick={() => onSelectDate(day.dateStr)}
                  className={`min-h-[70px] sm:min-h-[90px] p-2 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#80563E] bg-[#EDE0D4]/30 ring-2 ring-[#80563E]/30 shadow-xs'
                      : 'border-[#EAE5E0] bg-white hover:border-[#80563E]/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                        isSelected
                          ? 'bg-[#80563E] text-white'
                          : 'text-[#262321]'
                      }`}
                    >
                      {day.dayNum}
                    </span>

                    {/* Small badges */}
                    <div className="flex items-center gap-1">
                      {day.dayEntries.length > 0 && (
                        <span className="w-2 h-2 rounded-full bg-[#80563E]" title="Journal Entry" />
                      )}
                      {day.dayEvents.length > 0 && (
                        <span className="w-2 h-2 rounded-full bg-rose-500" title="Important Event" />
                      )}
                      {day.dayMemories.length > 0 && (
                        <span className="w-2 h-2 rounded-full bg-amber-500" title="Photo Memory" />
                      )}
                    </div>
                  </div>

                  {/* Day items preview */}
                  <div className="space-y-1 mt-1 overflow-hidden">
                    {day.dayEntries.slice(0, 1).map((e) => (
                      <div
                        key={e.id}
                        className="text-[10px] font-semibold text-[#80563E] bg-[#FAF8F5] px-1.5 py-0.5 rounded truncate"
                      >
                        {e.title}
                      </div>
                    ))}
                    {day.dayEvents.slice(0, 1).map((ev) => (
                      <div
                        key={ev.id}
                        className="text-[10px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded truncate"
                      >
                        {ev.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Day Drawer / Side Inspector */}
      <aside className="w-full lg:w-88 bg-white border-l border-[#EAE5E0] p-5 space-y-6 overflow-y-auto shrink-0 select-none">
        <div className="border-b border-[#EAE5E0] pb-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#80563E] block">
            Selected Date
          </span>
          <h3 className="font-serif text-lg font-bold text-[#262321] mt-0.5">
            {formatDateHeading(selectedDate)}
          </h3>

          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              onClick={() => onOpenEditor(selectedDate)}
              className="flex-1 py-1.5 px-3 text-xs font-bold text-white bg-[#80563E] hover:bg-[#6e4833] rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Write Entry</span>
            </button>
            <button
              type="button"
              onClick={() => onAddNewEvent(selectedDate)}
              className="py-1.5 px-3 text-xs font-bold text-[#80563E] bg-[#EDE0D4]/70 hover:bg-[#EDE0D4] rounded-xl transition-colors cursor-pointer flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Add Event</span>
            </button>
          </div>
        </div>

        {/* Journal Entries for this Day */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#262321]">
            <BookOpen className="w-4 h-4 text-[#80563E]" />
            <span>Journal Entries ({selectedEntries.length})</span>
          </div>

          {selectedEntries.length === 0 ? (
            <p className="text-xs text-[#89837D] italic pl-6">No journal entries written for this day.</p>
          ) : (
            <div className="space-y-2">
              {selectedEntries.map((entry) => (
                <div
                  key={entry.id}
                  onClick={() => onOpenEntry(entry.id)}
                  className="p-3 rounded-2xl border border-[#EAE5E0] bg-[#FAF8F5] hover:border-[#80563E] transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="font-serif text-xs font-bold text-[#262321] group-hover:text-[#80563E] transition-colors line-clamp-1">
                      {entry.title}
                    </h5>
                    {entry.mood && (
                      <span className="text-xs">{MOOD_META[entry.mood].emoji}</span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#89837D] line-clamp-2 mt-1">
                    {entry.snippet || entry.blocks[0]?.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Events for this Day */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#262321]">
            <Sparkles className="w-4 h-4 text-rose-500" />
            <span>Important Events ({selectedEvents.length})</span>
          </div>

          {selectedEvents.length === 0 ? (
            <p className="text-xs text-[#89837D] italic pl-6">No events scheduled.</p>
          ) : (
            <div className="space-y-2">
              {selectedEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3 rounded-2xl border border-rose-100 bg-rose-50/50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-base">{getCategoryIcon(evt.category)}</span>
                    <div className="min-w-0">
                      <h5 className="text-xs font-bold text-slate-900 truncate">{evt.title}</h5>
                      {evt.time && <span className="text-[10px] text-slate-500">{evt.time}</span>}
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-rose-600 border border-rose-200">
                    {evt.category}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Memories for this Day */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#262321]">
            <Camera className="w-4 h-4 text-amber-500" />
            <span>Photo Memories ({selectedMemories.length})</span>
          </div>

          {selectedMemories.length === 0 ? (
            <p className="text-xs text-[#89837D] italic pl-6">No photos captured on this date.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {selectedMemories.map((mem) => (
                <div
                  key={mem.id}
                  className="rounded-xl overflow-hidden border border-[#EAE5E0] aspect-square relative"
                >
                  <img src={mem.imageUrl} alt={mem.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 p-1.5 flex flex-col justify-end text-white text-[10px] font-bold truncate">
                    {mem.title}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
