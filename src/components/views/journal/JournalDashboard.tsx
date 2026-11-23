import React, { useState, useMemo } from 'react';
import {
  Search,
  Bell,
  Lock,
  PenTool,
  Image as ImageIcon,
  Video,
  Link2,
  Smile,
  Sparkles,
  Paperclip,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  Heart,
  Eye,
  Trash2,
  Copy,
  Edit,
  ExternalLink,
} from 'lucide-react';
import {
  JournalEntryFull,
  JournalEvent,
  MemoryItem,
  JournalCollection,
} from '../../../types/journal';
import {
  formatDateHeading,
  formatDateShort,
  getDaysRemaining,
  getCategoryIcon,
  MOOD_META,
} from '../../../utils/journalUtils';

interface JournalDashboardProps {
  entries: JournalEntryFull[];
  events: JournalEvent[];
  memories: MemoryItem[];
  collections: JournalCollection[];
  onOpenEditor: (date?: string, initialDraft?: string) => void;
  onOpenEntry: (entryId: string) => void;
  onDeleteEntry: (entryId: string) => void;
  onDuplicateEntry: (entry: JournalEntryFull) => void;
  onOpenCalendar: (selectedDate?: string) => void;
  onOpenEvents: () => void;
  onOpenMemories: () => void;
  onOpenArchive: () => void;
  onAddNewEvent: () => void;
  onSelectDate: (dateStr: string) => void;
  selectedDate: string;
}

export const JournalDashboard: React.FC<JournalDashboardProps> = ({
  entries,
  events,
  memories,
  collections,
  onOpenEditor,
  onOpenEntry,
  onDeleteEntry,
  onDuplicateEntry,
  onOpenCalendar,
  onOpenEvents,
  onOpenMemories,
  onOpenArchive,
  onAddNewEvent,
  onSelectDate,
  selectedDate,
}) => {
  const [quickDraft, setQuickDraft] = useState('');
  const [entryMenuOpenId, setEntryMenuOpenId] = useState<string | null>(null);

  // Calendar State for Right Sidebar
  const [calendarDate, setCalendarDate] = useState(() => new Date());

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Today's Date Heading
  const formattedToday = useMemo(() => formatDateHeading(todayStr), [todayStr]);

  // Latest 3 entries
  const recentEntries = useMemo(() => {
    return [...entries]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
  }, [entries]);

  // Upcoming 3 events
  const upcomingEvents = useMemo(() => {
    return [...events]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 4);
  }, [events]);

  // Memory highlights (up to 4)
  const memoryHighlights = useMemo(() => {
    return [...memories]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 4);
  }, [memories]);

  // Mini Calendar Generation
  const calendarMatrix = useMemo(() => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startOffset = firstDay.getDay(); // 0 is Sunday
    const totalDays = lastDay.getDate();

    const days = [];
    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const hasEntry = entries.some((e) => e.date === dateStr);
      const hasEvent = events.some((ev) => ev.date === dateStr);
      const hasMemory = memories.some((m) => m.date === dateStr);
      days.push({
        dayNum: i,
        dateStr,
        hasEntry,
        hasEvent,
        hasMemory,
      });
    }

    return { startOffset, days };
  }, [calendarDate, entries, events, memories]);

  const monthName = calendarDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const prevMonth = () => {
    setCalendarDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCalendarDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#FAF8F5]">
      {/* ======================================================== */}
      {/* 1. CENTER CONTENT AREA                                   */}
      {/* ======================================================== */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-2">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-black text-[#262321] tracking-tight">
              My Journal
            </h1>
            <p className="text-xs sm:text-sm text-[#89837D] mt-0.5">
              Your thoughts. Your memories. Your story.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenArchive}
              className="w-9 h-9 rounded-2xl bg-white border border-[#EAE5E0] text-[#89837D] hover:text-[#262321] hover:border-[#80563E] flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
              title="Search Archive"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenEvents}
              className="w-9 h-9 rounded-2xl bg-white border border-[#EAE5E0] text-[#89837D] hover:text-[#262321] hover:border-[#80563E] flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
              title="Important Reminders"
            >
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden shadow-sm border border-[#EAE5E0] h-40 sm:h-48 group">
          <img
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1400&auto=format&fit=crop"
            alt="Serene Landscape"
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#262321]/80 via-[#262321]/50 to-transparent flex items-center p-6 sm:p-8">
            <div className="max-w-md text-white">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#EDE0D4] block mb-1">
                Reflective Space
              </span>
              <p className="font-serif text-lg sm:text-2xl font-bold leading-snug tracking-tight">
                “A space to write, reflect, remember and grow.”
              </p>
            </div>
          </div>
        </div>

        {/* Today's Journal Card */}
        <div className="bg-white rounded-3xl border border-[#EAE5E0] p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#EAE5E0] pb-3">
            <div>
              <span className="text-[11px] font-bold text-[#80563E] uppercase tracking-wider block">
                {formattedToday}
              </span>
              <h2 className="font-serif text-lg font-bold text-[#262321] mt-0.5">
                Today&apos;s Journal
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EDE0D4]/70 text-[#80563E] text-[10px] font-bold border border-[#EDE0D4]">
              <Lock className="w-3 h-3" />
              <span>Private</span>
            </span>
          </div>

          {/* Quick Writing Area */}
          <textarea
            rows={3}
            value={quickDraft}
            onChange={(e) => setQuickDraft(e.target.value)}
            placeholder="What would you like to write today? Record a thought, insight, or small gratitude..."
            className="w-full text-sm text-[#262321] placeholder-[#89837D] border-0 focus:outline-hidden resize-none leading-relaxed"
          />

          {/* Writing Toolbar & Primary Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#EAE5E0]">
            <div className="flex items-center gap-1 text-[#89837D] flex-wrap">
              <button
                type="button"
                onClick={() => onOpenEditor(todayStr, quickDraft)}
                className="p-1.5 rounded-lg hover:bg-[#FAF8F5] hover:text-[#80563E] transition-colors cursor-pointer"
                title="Format Text"
              >
                <PenTool className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenEditor(todayStr, quickDraft)}
                className="p-1.5 rounded-lg hover:bg-[#FAF8F5] hover:text-[#80563E] transition-colors cursor-pointer"
                title="Upload Photo"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenEditor(todayStr, quickDraft)}
                className="p-1.5 rounded-lg hover:bg-[#FAF8F5] hover:text-[#80563E] transition-colors cursor-pointer"
                title="Video Link"
              >
                <Video className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenEditor(todayStr, quickDraft)}
                className="p-1.5 rounded-lg hover:bg-[#FAF8F5] hover:text-[#80563E] transition-colors cursor-pointer"
                title="Website URL"
              >
                <Link2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenEditor(todayStr, quickDraft)}
                className="p-1.5 rounded-lg hover:bg-[#FAF8F5] hover:text-[#80563E] transition-colors cursor-pointer"
                title="Emoji & Mood"
              >
                <Smile className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenEditor(todayStr, quickDraft)}
                className="p-1.5 rounded-lg hover:bg-[#FAF8F5] hover:text-[#80563E] transition-colors cursor-pointer"
                title="Stickers & Tape"
              >
                <Sparkles className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenEditor(todayStr, quickDraft)}
                className="p-1.5 rounded-lg hover:bg-[#FAF8F5] hover:text-[#80563E] transition-colors cursor-pointer"
                title="Attachments"
              >
                <Paperclip className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] text-[#89837D] font-medium hidden sm:inline">
                Draft auto-saved
              </span>
              <button
                type="button"
                onClick={() => onOpenEditor(todayStr, quickDraft)}
                className="px-5 py-2 text-xs font-bold text-white bg-[#80563E] hover:bg-[#6e4833] active:bg-[#5b3b29] rounded-2xl shadow-xs transition-all flex items-center gap-2 cursor-pointer shrink-0"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Write Now</span>
              </button>
            </div>
          </div>
        </div>

        {/* Recent Entries */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-[#262321]">Recent Entries</h3>
            <button
              type="button"
              onClick={onOpenArchive}
              className="text-xs font-bold text-[#80563E] hover:underline cursor-pointer"
            >
              View All &rarr;
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentEntries.map((entry) => {
              const mood = entry.mood ? MOOD_META[entry.mood] : null;
              const photoCount = entry.blocks.filter((b) => b.type === 'image').length;

              return (
                <div
                  key={entry.id}
                  onClick={() => onOpenEntry(entry.id)}
                  className="bg-white rounded-3xl border border-[#EAE5E0] overflow-hidden hover:border-[#80563E] hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    {entry.coverImage ? (
                      <div className="h-32 w-full overflow-hidden bg-slate-100 relative">
                        <img
                          src={entry.coverImage}
                          alt={entry.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {mood && (
                          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-xs font-bold shadow-2xs border border-[#EAE5E0]">
                            {mood.emoji}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="h-12 w-full bg-gradient-to-r from-[#FAF8F5] to-[#EDE0D4] p-3 flex items-center justify-end">
                        {mood && (
                          <span className="text-base" title={mood.label}>
                            {mood.emoji}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="p-4 space-y-1.5">
                      <span className="text-[10px] font-bold text-[#80563E] block">
                        {formatDateShort(entry.date)}
                      </span>
                      <h4 className="font-serif text-sm font-bold text-[#262321] group-hover:text-[#80563E] transition-colors line-clamp-1">
                        {entry.title}
                      </h4>
                      <p className="text-xs text-[#89837D] line-clamp-2 leading-relaxed">
                        {entry.snippet || entry.blocks[0]?.content || 'Empty entry...'}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-[#EAE5E0] flex items-center justify-between text-[11px] text-[#89837D]">
                    <div className="flex items-center gap-2">
                      {photoCount > 0 && (
                        <span className="flex items-center gap-1 font-medium text-[#80563E]">
                          <ImageIcon className="w-3 h-3" />
                          <span>{photoCount}</span>
                        </span>
                      )}
                      <span>{entry.lastSavedAt}</span>
                    </div>

                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() =>
                          setEntryMenuOpenId(entryMenuOpenId === entry.id ? null : entry.id)
                        }
                        className="w-6 h-6 rounded-md hover:bg-[#FAF8F5] flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Options"
                      >
                        <MoreVertical className="w-3.5 h-3.5 text-[#89837D]" />
                      </button>

                      {entryMenuOpenId === entry.id && (
                        <div className="absolute right-0 bottom-7 w-36 bg-white rounded-xl shadow-lg border border-[#EAE5E0] py-1 z-20 animate-in zoom-in-95 duration-100">
                          <button
                            type="button"
                            onClick={() => {
                              setEntryMenuOpenId(null);
                              onOpenEntry(entry.id);
                            }}
                            className="w-full px-3 py-1.5 text-xs text-left text-[#262321] hover:bg-[#FAF8F5] flex items-center gap-2 cursor-pointer font-medium"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEntryMenuOpenId(null);
                              onDuplicateEntry(entry);
                            }}
                            className="w-full px-3 py-1.5 text-xs text-left text-[#262321] hover:bg-[#FAF8F5] flex items-center gap-2 cursor-pointer font-medium"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Duplicate</span>
                          </button>
                          <div className="h-px bg-[#EAE5E0] my-1" />
                          <button
                            type="button"
                            onClick={() => {
                              setEntryMenuOpenId(null);
                              onDeleteEntry(entry.id);
                            }}
                            className="w-full px-3 py-1.5 text-xs text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer font-bold"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. RIGHT SIDEBAR                                         */}
      {/* ======================================================== */}
      <aside className="w-full lg:w-80 bg-white border-l border-[#EAE5E0] p-5 space-y-6 overflow-y-auto shrink-0 select-none">
        {/* A. Monthly Calendar */}
        <div className="bg-[#FAF8F5] rounded-3xl border border-[#EAE5E0] p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="font-serif text-sm font-bold text-[#262321]">{monthName}</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={prevMonth}
                className="w-6 h-6 rounded-md hover:bg-white flex items-center justify-center text-[#89837D] hover:text-[#262321] cursor-pointer"
                aria-label="Previous Month"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="w-6 h-6 rounded-md hover:bg-white flex items-center justify-center text-[#89837D] hover:text-[#262321] cursor-pointer"
                aria-label="Next Month"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 text-center text-[10px] font-bold text-[#89837D] mb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: calendarMatrix.startOffset }).map((_, i) => (
              <div key={`empty-${i}`} className="h-7" />
            ))}
            {calendarMatrix.days.map((day) => {
              const isSelected = selectedDate === day.dateStr;
              const isToday = todayStr === day.dateStr;

              return (
                <button
                  type="button"
                  key={day.dateStr}
                  onClick={() => {
                    onSelectDate(day.dateStr);
                    onOpenCalendar(day.dateStr);
                  }}
                  className={`h-7 rounded-xl text-xs font-semibold flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#80563E] text-white font-bold shadow-2xs'
                      : isToday
                      ? 'bg-[#EDE0D4] text-[#80563E] font-bold'
                      : 'text-[#262321] hover:bg-white'
                  }`}
                >
                  <span>{day.dayNum}</span>
                  {/* Marker dots */}
                  <div className="flex items-center gap-0.5 absolute bottom-0.5">
                    {day.hasEntry && (
                      <span
                        className={`w-1 h-1 rounded-full ${
                          isSelected ? 'bg-white' : 'bg-[#80563E]'
                        }`}
                      />
                    )}
                    {day.hasEvent && (
                      <span className="w-1 h-1 rounded-full bg-rose-500" />
                    )}
                    {day.hasMemory && (
                      <span className="w-1 h-1 rounded-full bg-amber-500" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Marker legend */}
          <div className="flex items-center justify-center gap-3 mt-3 pt-2 border-t border-[#EAE5E0] text-[10px] text-[#89837D]">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#80563E]" /> Entry
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Event
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Memory
            </span>
          </div>
        </div>

        {/* B. Upcoming Events */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-bold text-[#262321]">Upcoming Events</h3>
            <button
              type="button"
              onClick={onAddNewEvent}
              className="text-xs font-bold text-[#80563E] hover:underline cursor-pointer flex items-center gap-0.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          <div className="space-y-2">
            {upcomingEvents.map((evt) => (
              <div
                key={evt.id}
                onClick={onOpenEvents}
                className="p-3 rounded-2xl border border-[#EAE5E0] bg-[#FAF8F5] hover:bg-white hover:border-[#80563E] transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-lg shrink-0">{getCategoryIcon(evt.category)}</span>
                  <div className="min-w-0">
                    <h5 className="text-xs font-bold text-[#262321] truncate">{evt.title}</h5>
                    <span className="text-[10px] text-[#89837D] block">{evt.date}</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#EDE0D4] text-[#80563E] shrink-0">
                  {getDaysRemaining(evt.date)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* C. Memory Highlights */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-sm font-bold text-[#262321]">Memory Highlights</h3>
            <button
              type="button"
              onClick={onOpenMemories}
              className="text-xs font-bold text-[#80563E] hover:underline cursor-pointer"
            >
              View All &rarr;
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {memoryHighlights.map((mem) => (
              <div
                key={mem.id}
                onClick={onOpenMemories}
                className="rounded-2xl overflow-hidden border border-[#EAE5E0] aspect-square relative group cursor-pointer shadow-2xs"
              >
                <img
                  src={mem.imageUrl}
                  alt={mem.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-2 opacity-90 group-hover:opacity-100">
                  <span className="text-[10px] font-bold text-white truncate drop-shadow-xs">
                    {mem.title}
                  </span>
                  <span className="text-[9px] text-[#EDE0D4] truncate">{mem.location}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
