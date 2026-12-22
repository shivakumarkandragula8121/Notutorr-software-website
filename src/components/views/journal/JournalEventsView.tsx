import React, { useState, useMemo } from 'react';
import {
  Plus,
  Sparkles,
  Calendar,
  Clock,
  ExternalLink,
  Edit,
  Trash2,
  Filter,
} from 'lucide-react';
import { JournalEvent, EventCategory } from '../../../types/journal';
import {
  EVENT_CATEGORIES,
  getCategoryIcon,
  getDaysRemaining,
  formatDateShort,
} from '../../../utils/journalUtils';

interface JournalEventsViewProps {
  events: JournalEvent[];
  onAddNewEvent: () => void;
  onEditEvent: (event: JournalEvent) => void;
  onDeleteEvent: (eventId: string) => void;
}

export const JournalEventsView: React.FC<JournalEventsViewProps> = ({
  events,
  onAddNewEvent,
  onEditEvent,
  onDeleteEvent,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredEvents = useMemo(() => {
    return events
      .filter((ev) => selectedCategory === 'all' || ev.category === selectedCategory)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [events, selectedCategory]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-[#080C13]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#141B26] p-5 rounded-3xl border border-[#293A52] shadow-2xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#3294FF] block">
            Milestones &amp; Life Events
          </span>
          <h2 className="font-serif text-2xl font-black text-[#F4F7FC] mt-0.5">
            Important Events
          </h2>
          <p className="text-xs text-[#A6B1C2] mt-0.5">
            Track exam dates, family celebrations, birthdays, and career milestones.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddNewEvent}
          className="px-4 py-2 text-xs font-bold text-white bg-[#1677F8] hover:bg-[#1365D6] rounded-2xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Event</span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 select-none">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-2xl text-xs font-semibold transition-colors cursor-pointer shrink-0 border ${
            selectedCategory === 'all'
              ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-2xs'
              : 'bg-[#141B26] text-[#A6B1C2] border-[#293A52] hover:bg-[#172235] hover:text-[#F4F7FC]'
          }`}
        >
          All Categories
        </button>
        {EVENT_CATEGORIES.map((cat) => (
          <button
            type="button"
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-2xl text-xs font-semibold transition-colors cursor-pointer shrink-0 border flex items-center gap-1 ${
              selectedCategory === cat
                ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-2xs'
                : 'bg-[#141B26] text-[#A6B1C2] border-[#293A52] hover:bg-[#172235] hover:text-[#F4F7FC]'
            }`}
          >
            <span>{getCategoryIcon(cat)}</span>
            <span>{cat}</span>
          </button>
        ))}
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 ? (
        <div className="bg-[#141B26] rounded-3xl border border-[#293A52] p-12 text-center">
          <Sparkles className="w-10 h-10 text-[#778397] mx-auto mb-3 opacity-50" />
          <h3 className="font-serif text-base font-bold text-[#F4F7FC]">No events found</h3>
          <p className="text-xs text-[#A6B1C2] max-w-sm mx-auto mt-1 mb-4">
            Mark important examinations, anniversaries, or milestones.
          </p>
          <button
            type="button"
            onClick={onAddNewEvent}
            className="px-4 py-2 text-xs font-bold text-white bg-[#1677F8] hover:bg-[#1365D6] rounded-2xl shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Your First Event</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEvents.map((evt) => {
            const countdown = getDaysRemaining(evt.date);
            const isToday = countdown === 'Today';

            return (
              <div
                key={evt.id}
                className="bg-[#141B26] rounded-3xl border border-[#293A52] p-5 shadow-2xs hover:border-[#1677F8] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl p-2 rounded-2xl bg-[#101319] border border-[#293A52]">
                        {getCategoryIcon(evt.category)}
                      </span>
                      <div>
                        <span className="text-[10px] font-bold text-[#3294FF] uppercase tracking-wider block">
                          {evt.category}
                        </span>
                        <h4 className="font-serif text-sm font-bold text-[#F4F7FC] line-clamp-1">
                          {evt.title}
                        </h4>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                        isToday
                          ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                          : 'bg-[#1677F8]/15 text-[#3294FF] border-[#1677F8]/30'
                      }`}
                    >
                      {countdown}
                    </span>
                  </div>

                  {evt.description && (
                    <p className="text-xs text-[#A6B1C2] mt-3 line-clamp-2 leading-relaxed">
                      {evt.description}
                    </p>
                  )}

                  <div className="flex items-center gap-4 mt-3 text-xs text-[#A6B1C2]">
                    <span className="flex items-center gap-1 font-medium text-[#F4F7FC]">
                      <Calendar className="w-3.5 h-3.5 text-[#3294FF]" />
                      <span>{formatDateShort(evt.date)}</span>
                    </span>
                    {evt.time && (
                      <span className="flex items-center gap-1 font-medium text-[#A6B1C2]">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{evt.time}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 mt-4 border-t border-[#293A52]">
                  {evt.websiteUrl ? (
                    <a
                      href={evt.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-[#3294FF] hover:underline flex items-center gap-1"
                    >
                      <span>Details</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <div />
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditEvent(evt)}
                      className="w-7 h-7 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-center transition-colors cursor-pointer"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(evt.id)}
                      className="w-7 h-7 rounded-lg text-[#A6B1C2] hover:text-rose-400 hover:bg-rose-500/15 flex items-center justify-center transition-colors cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
