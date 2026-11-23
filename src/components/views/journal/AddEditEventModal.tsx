import React, { useState, useEffect } from 'react';
import { X, Calendar, Bell } from 'lucide-react';
import { JournalEvent, EventCategory } from '../../../types/journal';
import { EVENT_CATEGORIES, getCategoryIcon } from '../../../utils/journalUtils';

interface AddEditEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (eventData: Partial<JournalEvent>) => void;
  editingEvent?: JournalEvent | null;
  defaultDate?: string;
}

export const AddEditEventModal: React.FC<AddEditEventModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingEvent,
  defaultDate,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => defaultDate || new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<EventCategory>('Education');
  const [coverImage, setCoverImage] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingEvent) {
      setTitle(editingEvent.title);
      setDate(editingEvent.date);
      setTime(editingEvent.time || '');
      setDescription(editingEvent.description || '');
      setCategory(editingEvent.category);
      setCoverImage(editingEvent.coverImage || '');
      setWebsiteUrl(editingEvent.websiteUrl || '');
      setReminderEnabled(editingEvent.reminderEnabled ?? true);
    } else {
      setTitle('');
      setDate(defaultDate || new Date().toISOString().split('T')[0]);
      setTime('');
      setDescription('');
      setCategory('Education');
      setCoverImage('');
      setWebsiteUrl('');
      setReminderEnabled(true);
    }
    setError('');
  }, [editingEvent, defaultDate, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Event title is required.');
      return;
    }
    if (!date) {
      setError('Event date is required.');
      return;
    }

    onSave({
      title: title.trim(),
      date,
      time: time.trim() || undefined,
      description: description.trim() || undefined,
      category,
      coverImage: coverImage.trim() || undefined,
      websiteUrl: websiteUrl.trim() || undefined,
      reminderEnabled,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg bg-[#FAF8F5] rounded-3xl shadow-2xl border border-[#EAE5E0] overflow-hidden my-8 transform transition-all animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE5E0] bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#EDE0D4] text-[#80563E] flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-[#262321]">
                {editingEvent ? 'Edit Important Event' : 'Add Important Event'}
              </h3>
              <p className="text-[11px] text-[#89837D]">
                Mark milestones, exams, anniversaries, and family dates.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-2.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">
              Event Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. UPSC CSE 2027 Prelims Exam"
              className="w-full h-10 px-3 text-sm rounded-xl border border-[#EAE5E0] bg-white text-[#262321] focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E]"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#262321] mb-1.5">
                Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-[#EAE5E0] bg-white text-[#262321] focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E] cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#262321] mb-1.5">
                Time <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-[#EAE5E0] bg-white text-[#262321] focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E] cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">Category</label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {EVENT_CATEGORIES.map((cat) => {
                const isSelected = category === cat;
                return (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer truncate ${
                      isSelected
                        ? 'border-[#80563E] bg-[#EDE0D4] text-[#80563E] font-bold shadow-2xs'
                        : 'border-[#EAE5E0] bg-white text-[#89837D] hover:bg-slate-50'
                    }`}
                  >
                    <span>{getCategoryIcon(cat)}</span>
                    <span className="truncate">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">
              Description <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Location, details, or preparation checklist..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#EAE5E0] bg-white text-[#262321] placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">
              Cover Image URL <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full h-9 px-3 text-xs rounded-xl border border-[#EAE5E0] bg-white text-[#262321] focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">
              Website / Official Link <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-9 px-3 text-xs rounded-xl border border-[#EAE5E0] bg-white text-[#262321] focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E]"
            />
          </div>

          <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-[#EAE5E0]">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#80563E]" />
              <span className="text-xs font-semibold text-[#262321]">Enable Reminder Countdown</span>
            </div>
            <input
              type="checkbox"
              checked={reminderEnabled}
              onChange={(e) => setReminderEnabled(e.target.checked)}
              className="w-4 h-4 text-[#80563E] rounded border-slate-300 focus:ring-[#80563E] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EAE5E0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#89837D] hover:bg-slate-200/50 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-[#80563E] hover:bg-[#6e4833] rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {editingEvent ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
