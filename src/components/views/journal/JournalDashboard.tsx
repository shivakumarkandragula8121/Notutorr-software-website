import React, { useMemo, useState } from 'react';
import {
  Plus,
  PenTool,
  BookOpen,
  Star,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  ArrowRight,
  Lock,
} from 'lucide-react';
import type { DigitalJournal, DigitalJournalEntry } from '../../../types/journal';

interface JournalDashboardProps {
  userName?: string;
  journals: DigitalJournal[];
  entries: DigitalJournalEntry[];
  onCreateJournal: () => void;
  onContinueWriting: (entryId: string) => void;
  onOpenJournal: (journalId: string) => void;
  onOpenEntry: (entryId: string) => void;
  onOpenCalendar: (dateStr?: string) => void;
  onOpenExplore: () => void;
  onOpenMyJournals: () => void;
  onQuickCapture: (journalId: string, title: string, text: string) => void;
}

export const JournalDashboard: React.FC<JournalDashboardProps> = ({
  userName = 'Aspirant',
  journals,
  entries,
  onCreateJournal,
  onContinueWriting,
  onOpenJournal,
  onOpenEntry,
  onOpenCalendar,
  onOpenExplore,
  onOpenMyJournals,
  onQuickCapture,
}) => {
  const activeJournals = useMemo(
    () => journals.filter((j) => !j.isArchived && !j.isDeleted),
    [journals]
  );
  const activeEntries = useMemo(
    () => entries.filter((e) => !e.isArchived && !e.isDeleted),
    [entries]
  );

  const [quickJournalId, setQuickJournalId] = useState<string>(() => activeJournals[0]?.id || '');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickText, setQuickText] = useState('');
  const [calendarDate, setCalendarDate] = useState(() => new Date());

  const effectiveQuickJournalId =
    activeJournals.some((j) => j.id === quickJournalId)
      ? quickJournalId
      : activeJournals[0]?.id || '';

  const recentEntries = useMemo(
    () =>
      [...activeEntries]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 4),
    [activeEntries]
  );

  const recentOpenedJournals = useMemo(
    () =>
      [...activeJournals]
        .sort((a, b) => new Date(b.lastOpenedAt).getTime() - new Date(a.lastOpenedAt).getTime())
        .slice(0, 4),
    [activeJournals]
  );

  const latestEntry = recentEntries[0];

  // Writing Activity (last 14 days)
  const activityDays = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const e of activeEntries) {
      counts[e.entryDate] = (counts[e.entryDate] || 0) + 1;
    }
    const list: Array<{ dateStr: string; label: string; count: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      list.push({
        dateStr,
        label: d.toLocaleDateString(undefined, { weekday: 'narrow' }),
        count: counts[dateStr] || 0,
      });
    }
    return list;
  }, [activeEntries]);

  // Mini Calendar Matrix
  const todayStr = new Date().toISOString().split('T')[0];
  const calendarMatrix = useMemo(() => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = firstDay.getDay();
    const totalDays = lastDay.getDate();
    const entryDates = new Set(activeEntries.map((e) => e.entryDate));
    const days = [];
    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      days.push({ dayNum: i, dateStr, hasEntry: entryDates.has(dateStr) });
    }
    return { startOffset, days };
  }, [calendarDate, activeEntries]);

  const handleQuickSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveQuickJournalId || (!quickTitle.trim() && !quickText.trim())) return;
    onQuickCapture(
      effectiveQuickJournalId,
      quickTitle.trim() || 'Quick Note',
      quickText.trim()
    );
    setQuickTitle('');
    setQuickText('');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#141B26] border border-[#293A52] rounded-3xl p-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#3294FF]">
              Private Digital Library
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#F4F7FC] mt-1">
              Welcome back, {userName}
            </h1>
            <p className="text-xs sm:text-sm text-[#A6B1C2] mt-1">
              {activeJournals.length} {activeJournals.length === 1 ? 'journal' : 'journals'} ·{' '}
              {activeEntries.length} {activeEntries.length === 1 ? 'entry' : 'entries'} preserved privately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {latestEntry && (
              <button
                type="button"
                onClick={() => onContinueWriting(latestEntry.id)}
                className="px-4 py-2.5 rounded-xl border border-[#293A52] bg-[#172235] hover:bg-[#1B293D] text-xs font-bold text-[#F4F7FC] flex items-center gap-2 transition-colors cursor-pointer"
              >
                <PenTool className="w-3.5 h-3.5 text-[#3294FF]" />
                <span>Continue Writing</span>
              </button>
            )}
            <button
              type="button"
              onClick={onCreateJournal}
              className="px-4 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Journal</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT / MAIN 2 COLUMNS */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Capture */}
            <form
              onSubmit={handleQuickSave}
              className="bg-[#141B26] border border-[#293A52] rounded-3xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#3294FF]" />
                  <h2 className="font-serif text-base font-bold text-[#F4F7FC]">Quick Capture</h2>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={effectiveQuickJournalId}
                    onChange={(e) => setQuickJournalId(e.target.value)}
                    className="h-8 px-2.5 rounded-xl bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#F4F7FC] focus:outline-hidden cursor-pointer"
                  >
                    {activeJournals.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.icon} {j.name}
                      </option>
                    ))}
                  </select>
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold text-[#3294FF] bg-[#1677F8]/15 px-2 py-1 rounded-full">
                    <Lock className="w-2.5 h-2.5" /> Private
                  </span>
                </div>
              </div>

              <input
                type="text"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="Entry title (optional)..."
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:border-[#1677F8]"
              />

              <textarea
                rows={3}
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                placeholder="Write a quick thought, observation, or memory..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#101319] border border-[#293A52] text-sm text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:border-[#1677F8] resize-none"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!effectiveQuickJournalId || (!quickTitle.trim() && !quickText.trim())}
                  className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] disabled:opacity-40 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  Save Quick Note
                </button>
              </div>
            </form>

            {/* My Journals / Recently Opened */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-[#F4F7FC]">Recently Opened Journals</h2>
                <button
                  type="button"
                  onClick={onOpenMyJournals}
                  className="text-xs font-bold text-[#3294FF] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>All Journals</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {recentOpenedJournals.length === 0 ? (
                <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-8 text-center">
                  <BookOpen className="w-8 h-8 text-[#778397] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#F4F7FC]">No journals yet</p>
                  <p className="text-xs text-[#A6B1C2] mt-1 mb-4">
                    Create your first personal journal to start writing.
                  </p>
                  <button
                    type="button"
                    onClick={onCreateJournal}
                    className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
                  >
                    Create Journal
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {recentOpenedJournals.map((journal) => {
                    const count = activeEntries.filter((e) => e.journalId === journal.id).length;
                    return (
                      <div
                        key={journal.id}
                        onClick={() => onOpenJournal(journal.id)}
                        className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-2xl overflow-hidden cursor-pointer transition-all group"
                      >
                        {journal.coverImage ? (
                          <div className="h-24 w-full overflow-hidden relative bg-[#101319]">
                            <img
                              src={journal.coverImage}
                              alt={journal.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#141B26] via-transparent to-transparent" />
                          </div>
                        ) : (
                          <div className="h-10 w-full bg-[#172235]" />
                        )}
                        <div className="p-4 pt-2 flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{journal.icon}</span>
                              <h3 className="font-serif text-sm font-bold text-[#F4F7FC] group-hover:text-[#3294FF] truncate">
                                {journal.name}
                              </h3>
                            </div>
                            <p className="text-[11px] text-[#A6B1C2] line-clamp-1 mt-1">
                              {journal.description || `${count} ${count === 1 ? 'entry' : 'entries'}`}
                            </p>
                          </div>
                          {journal.isFavourite && (
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0 mt-1" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recently Edited Entries */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-[#F4F7FC]">Recently Edited Entries</h2>
                <button
                  type="button"
                  onClick={onOpenExplore}
                  className="text-xs font-bold text-[#3294FF] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Explore All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2.5">
                {recentEntries.map((entry) => {
                  const journal = journals.find((j) => j.id === entry.journalId);
                  return (
                    <div
                      key={entry.id}
                      onClick={() => onOpenEntry(entry.id)}
                      className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-2xl p-4 cursor-pointer transition-all flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 text-[11px] text-[#A6B1C2]">
                          {journal && (
                            <span className="font-semibold text-[#3294FF]">
                              {journal.icon} {journal.name}
                            </span>
                          )}
                          <span>•</span>
                          <span>{entry.entryDate}</span>
                        </div>
                        <h3 className="font-serif text-sm font-bold text-[#F4F7FC] truncate">
                          {entry.title}
                        </h3>
                        <p className="text-xs text-[#A6B1C2] line-clamp-1">
                          {entry.contentText || 'Empty entry...'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {entry.isFavourite && (
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        )}
                        <Clock className="w-3.5 h-3.5 text-[#778397]" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Calendar Preview & Writing Activity */}
          <div className="space-y-6">
            {/* Calendar Preview */}
            <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="font-serif text-sm font-bold text-[#F4F7FC]">
                  {calendarDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
                    }
                    className="w-7 h-7 rounded-lg hover:bg-[#172235] text-[#A6B1C2] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
                    }
                    className="w-7 h-7 rounded-lg hover:bg-[#172235] text-[#A6B1C2] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 text-center text-[10px] font-bold text-[#778397] mb-1.5">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: calendarMatrix.startOffset }).map((_, i) => (
                  <div key={`e-${i}`} className="h-8" />
                ))}
                {calendarMatrix.days.map((day) => {
                  const isToday = day.dateStr === todayStr;
                  return (
                    <button
                      type="button"
                      key={day.dateStr}
                      onClick={() => onOpenCalendar(day.dateStr)}
                      className={`h-8 rounded-xl text-xs font-semibold flex flex-col items-center justify-center relative transition-colors cursor-pointer ${
                        isToday
                          ? 'bg-[#1677F8] text-white font-bold'
                          : 'text-[#F4F7FC] hover:bg-[#172235]'
                      }`}
                    >
                      <span>{day.dayNum}</span>
                      {day.hasEntry && (
                        <span
                          className={`w-1 h-1 rounded-full absolute bottom-1 ${
                            isToday ? 'bg-white' : 'bg-[#3294FF]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onOpenCalendar()}
                className="w-full mt-4 py-2 rounded-xl border border-[#293A52] bg-[#101319] hover:bg-[#172235] text-xs font-bold text-[#3294FF] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>Open Full Calendar</span>
              </button>
            </div>

            {/* Writing Activity */}
            <div className="bg-[#141B26] border border-[#293A52] rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-sm font-bold text-[#F4F7FC]">Writing Activity</h3>
                <span className="text-[10px] font-semibold text-[#A6B1C2]">Last 14 days</span>
              </div>
              <div className="grid grid-cols-14 gap-1 items-end h-16 pt-2">
                {activityDays.map((d) => (
                  <div key={d.dateStr} className="flex flex-col items-center gap-1 h-full justify-end">
                    <div
                      title={`${d.dateStr}: ${d.count} entries`}
                      className={`w-full rounded-sm transition-all ${
                        d.count === 0
                          ? 'h-2 bg-[#172235]'
                          : d.count === 1
                          ? 'h-7 bg-[#1677F8]/60'
                          : 'h-11 bg-[#1677F8]'
                      }`}
                    />
                    <span className="text-[9px] text-[#778397]">{d.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
