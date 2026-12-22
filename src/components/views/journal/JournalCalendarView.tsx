import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Star,
  BookOpen,
} from 'lucide-react';
import type { DigitalJournal, DigitalJournalEntry } from '../../../types/journal';

interface JournalCalendarViewProps {
  journals: DigitalJournal[];
  entries: DigitalJournalEntry[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onOpenEntry: (entryId: string) => void;
  onNewEntry: (journalId: string, date: string) => void;
}

type CalendarMode = 'month' | 'week' | 'day';

export const JournalCalendarView: React.FC<JournalCalendarViewProps> = ({
  journals,
  entries,
  selectedDate,
  onSelectDate,
  onOpenEntry,
  onNewEntry,
}) => {
  const [mode, setMode] = useState<CalendarMode>('month');
  const [journalFilter, setJournalFilter] = useState<string>('all');
  const [cursorDate, setCursorDate] = useState(() => new Date(selectedDate || Date.now()));

  const activeJournals = useMemo(
    () => journals.filter((j) => !j.isArchived && !j.isDeleted),
    [journals]
  );

  const filteredEntries = useMemo(
    () =>
      entries
        .filter((e) => !e.isArchived && !e.isDeleted)
        .filter((e) => (journalFilter === 'all' ? true : e.journalId === journalFilter)),
    [entries, journalFilter]
  );

  const year = cursorDate.getFullYear();
  const month = cursorDate.getMonth();
  const monthName = cursorDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const monthMatrix = useMemo(() => {
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const startOffset = first.getDay();
    const total = last.getDate();
    const days = [];
    for (let i = 1; i <= total; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      days.push({
        dayNum: i,
        dateStr,
        items: filteredEntries.filter((e) => e.entryDate === dateStr),
      });
    }
    return { startOffset, days };
  }, [year, month, filteredEntries]);

  const weekDays = useMemo(() => {
    const base = new Date(selectedDate || cursorDate);
    const startOfWeek = new Date(base);
    startOfWeek.setDate(base.getDate() - base.getDay());
    return Array.from({ length: 7 }).map((_, idx) => {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + idx);
      const dateStr = d.toISOString().split('T')[0];
      return {
        dateStr,
        label: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
        items: filteredEntries.filter((e) => e.entryDate === dateStr),
      };
    });
  }, [selectedDate, cursorDate, filteredEntries]);

  const selectedDayEntries = useMemo(
    () => filteredEntries.filter((e) => e.entryDate === selectedDate),
    [filteredEntries, selectedDate]
  );

  const defaultCreateJournalId =
    journalFilter !== 'all' ? journalFilter : activeJournals[0]?.id || '';

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#080C13]">
      <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
        {/* Header & Controls */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-[#141B26] border border-[#293A52] rounded-3xl p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#3294FF]">
              Calendar Timeline
            </span>
            <h1 className="font-serif text-2xl font-bold text-[#F4F7FC] mt-0.5">{monthName}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Journal Filter */}
            <select
              value={journalFilter}
              onChange={(e) => setJournalFilter(e.target.value)}
              className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#F4F7FC] cursor-pointer"
            >
              <option value="all">All Journals</option>
              {activeJournals.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.icon} {j.name}
                </option>
              ))}
            </select>

            {/* View Switcher: Month / Week / Day */}
            <div className="flex items-center bg-[#101319] border border-[#293A52] rounded-xl p-0.5 text-xs font-semibold">
              {(['month', 'week', 'day'] as CalendarMode[]).map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-3 py-1.5 rounded-lg capitalize cursor-pointer ${
                    mode === m ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Month / Year Nav */}
            <div className="flex items-center bg-[#101319] border border-[#293A52] rounded-xl p-1">
              <button
                type="button"
                onClick={() => setCursorDate(new Date(year - 1, month, 1))}
                className="px-2 py-1 text-xs font-bold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
              >
                &laquo; {year - 1}
              </button>
              <button
                type="button"
                onClick={() => setCursorDate(new Date(year, month - 1, 1))}
                className="p-1 text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCursorDate(new Date(year, month + 1, 1))}
                className="p-1 text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCursorDate(new Date(year + 1, month, 1))}
                className="px-2 py-1 text-xs font-bold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
              >
                {year + 1} &raquo;
              </button>
            </div>
          </div>
        </div>

        {/* MONTH VIEW */}
        {mode === 'month' && (
          <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-4 sm:p-6">
            <div className="grid grid-cols-7 text-center text-xs font-bold text-[#A6B1C2] pb-3 border-b border-[#293A52]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2 pt-3">
              {Array.from({ length: monthMatrix.startOffset }).map((_, i) => (
                <div key={`o-${i}`} className="min-h-[78px] rounded-2xl bg-[#101319]/40" />
              ))}
              {monthMatrix.days.map((day) => {
                const isSelected = day.dateStr === selectedDate;
                return (
                  <div
                    key={day.dateStr}
                    onClick={() => onSelectDate(day.dateStr)}
                    className={`min-h-[78px] p-2 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#1677F8] bg-[#172235] ring-2 ring-[#1677F8]/30'
                        : 'border-[#293A52] bg-[#101319]/60 hover:border-[#3294FF]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                          isSelected ? 'bg-[#1677F8] text-white' : 'text-[#F4F7FC]'
                        }`}
                      >
                        {day.dayNum}
                      </span>
                      {day.items.length > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#1677F8]/20 text-[#3294FF]">
                          {day.items.length}
                        </span>
                      )}
                    </div>
                    <div className="space-y-1 mt-1">
                      {day.items.slice(0, 2).map((item) => (
                        <div
                          key={item.id}
                          className="text-[10px] font-medium text-[#3294FF] bg-[#1677F8]/10 px-1.5 py-0.5 rounded truncate"
                        >
                          {item.title}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* WEEK VIEW */}
        {mode === 'week' && (
          <div className="grid grid-cols-1 sm:grid-cols-7 gap-3">
            {weekDays.map((wd) => {
              const isSelected = wd.dateStr === selectedDate;
              return (
                <div
                  key={wd.dateStr}
                  onClick={() => onSelectDate(wd.dateStr)}
                  className={`bg-[#141B26] border rounded-2xl p-3 min-h-[220px] cursor-pointer space-y-2 ${
                    isSelected ? 'border-[#1677F8]' : 'border-[#293A52]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#F4F7FC] pb-2 border-b border-[#293A52]">
                    {wd.label}
                  </div>
                  {wd.items.length === 0 ? (
                    <p className="text-[11px] text-[#778397] italic">No entries</p>
                  ) : (
                    wd.items.map((item) => (
                      <div
                        key={item.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenEntry(item.id);
                        }}
                        className="p-2 rounded-xl bg-[#101319] border border-[#293A52] hover:border-[#1677F8] text-xs font-semibold text-[#F4F7FC] truncate"
                      >
                        {item.title}
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* DAY VIEW */}
        {mode === 'day' && (
          <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#293A52] pb-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#F4F7FC]">{selectedDate}</h2>
                <p className="text-xs text-[#A6B1C2]">
                  {selectedDayEntries.length} {selectedDayEntries.length === 1 ? 'entry' : 'entries'} on this day
                </p>
              </div>
              {defaultCreateJournalId && (
                <button
                  type="button"
                  onClick={() => onNewEntry(defaultCreateJournalId, selectedDate)}
                  className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Write Entry</span>
                </button>
              )}
            </div>

            {selectedDayEntries.length === 0 ? (
              <p className="text-xs text-[#778397] italic py-8 text-center">
                No entries written on this date.
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDayEntries.map((e) => {
                  const j = journals.find((x) => x.id === e.journalId);
                  return (
                    <div
                      key={e.id}
                      onClick={() => onOpenEntry(e.id)}
                      className="p-4 rounded-2xl bg-[#101319] border border-[#293A52] hover:border-[#1677F8] cursor-pointer space-y-1"
                    >
                      <div className="text-[11px] font-semibold text-[#3294FF]">
                        {j ? `${j.icon} ${j.name}` : 'Journal'}
                      </div>
                      <h3 className="font-serif text-base font-bold text-[#F4F7FC]">{e.title}</h3>
                      <p className="text-xs text-[#A6B1C2] line-clamp-2">{e.contentText}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected Day Drawer */}
      <aside className="w-full lg:w-88 bg-[#141B26] border-t lg:border-t-0 lg:border-l border-[#293A52] p-5 space-y-5 overflow-y-auto shrink-0">
        <div className="border-b border-[#293A52] pb-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#3294FF]">
            Selected Date
          </span>
          <h3 className="font-serif text-lg font-bold text-[#F4F7FC] mt-0.5">{selectedDate}</h3>
          {defaultCreateJournalId && (
            <button
              type="button"
              onClick={() => onNewEntry(defaultCreateJournalId, selectedDate)}
              className="w-full mt-3 py-2 px-3 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Write Entry for {selectedDate}</span>
            </button>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#F4F7FC]">
            <BookOpen className="w-4 h-4 text-[#3294FF]" />
            <span>Entries ({selectedDayEntries.length})</span>
          </div>

          {selectedDayEntries.length === 0 ? (
            <p className="text-xs text-[#778397] italic">No entries recorded on this date.</p>
          ) : (
            <div className="space-y-2.5">
              {selectedDayEntries.map((e) => {
                const j = journals.find((x) => x.id === e.journalId);
                return (
                  <div
                    key={e.id}
                    onClick={() => onOpenEntry(e.id)}
                    className="p-3.5 rounded-2xl bg-[#101319] border border-[#293A52] hover:border-[#1677F8] cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] text-[#3294FF] font-semibold">
                      <span>{j ? `${j.icon} ${j.name}` : 'Journal'}</span>
                      {e.isFavourite && (
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      )}
                    </div>
                    <h4 className="font-serif text-xs font-bold text-[#F4F7FC] line-clamp-1">
                      {e.title}
                    </h4>
                    <p className="text-[11px] text-[#A6B1C2] line-clamp-2">{e.contentText}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
