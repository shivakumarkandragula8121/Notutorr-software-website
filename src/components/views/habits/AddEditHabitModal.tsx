import React, { useState, useEffect } from 'react';
import { X, Sparkles, Clock, Calendar, Check, AlertCircle } from 'lucide-react';
import {
  HabitTrackerItem,
  HabitFrequencyType,
  HabitTimeOfDay,
} from '../../../types/habitTracker';
import { POPULAR_HABIT_EMOJIS } from '../../../data/habitTrackerData';
import { getTodayKey } from '../../../utils/habitUtils';

interface AddEditHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  habitToEdit?: HabitTrackerItem | null;
  onSave: (habit: HabitTrackerItem) => void;
}

const ALL_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const AddEditHabitModal: React.FC<AddEditHabitModalProps> = ({
  isOpen,
  onClose,
  habitToEdit,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📚');
  const [description, setDescription] = useState('');
  const [frequencyType, setFrequencyType] = useState<HabitFrequencyType>('daily');
  const [specificDays, setSpecificDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [weeklyTargetCount, setWeeklyTargetCount] = useState<number>(5);
  const [preferredTime, setPreferredTime] = useState<HabitTimeOfDay>('Any time');
  const [hasReminder, setHasReminder] = useState(false);
  const [reminderTime, setReminderTime] = useState('08:00');
  const [startDate, setStartDate] = useState(getTodayKey());
  const [error, setError] = useState<string | null>(null);

  // Sync when habitToEdit changes
  useEffect(() => {
    if (habitToEdit) {
      setName(habitToEdit.name);
      setIcon(habitToEdit.icon || '📚');
      setDescription(habitToEdit.description || '');
      setFrequencyType(habitToEdit.frequencyType || 'daily');
      setSpecificDays(habitToEdit.specificDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
      setWeeklyTargetCount(habitToEdit.weeklyTargetCount || 5);
      setPreferredTime(habitToEdit.preferredTime || 'Any time');
      setHasReminder(!!habitToEdit.reminderTime);
      setReminderTime(habitToEdit.reminderTime || '08:00');
      setStartDate(habitToEdit.startDate || getTodayKey());
    } else {
      setName('');
      setIcon('📚');
      setDescription('');
      setFrequencyType('daily');
      setSpecificDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
      setWeeklyTargetCount(5);
      setPreferredTime('Any time');
      setHasReminder(false);
      setReminderTime('08:00');
      setStartDate(getTodayKey());
    }
    setError(null);
  }, [habitToEdit, isOpen]);

  if (!isOpen) return null;

  const handleToggleDay = (day: string) => {
    setSpecificDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter a habit name.');
      return;
    }

    if (frequencyType === 'weekdays' && specificDays.length === 0) {
      setError('Please select at least one active weekday.');
      return;
    }

    const savedHabit: HabitTrackerItem = {
      id: habitToEdit ? habitToEdit.id : `habit-${Date.now()}`,
      name: name.trim(),
      icon,
      description: description.trim() || undefined,
      frequencyType,
      specificDays: frequencyType === 'weekdays' ? specificDays : undefined,
      weeklyTargetCount: frequencyType === 'custom-target' ? weeklyTargetCount : undefined,
      preferredTime,
      reminderTime: hasReminder ? reminderTime : undefined,
      startDate,
      isPaused: habitToEdit ? habitToEdit.isPaused : false,
      history: habitToEdit ? habitToEdit.history : {},
      currentStreak: habitToEdit ? habitToEdit.currentStreak : 0,
      longestStreak: habitToEdit ? habitToEdit.longestStreak : 0,
      totalCompletions: habitToEdit ? habitToEdit.totalCompletions : 0,
      createdAt: habitToEdit ? habitToEdit.createdAt : new Date().toISOString(),
    };

    onSave(savedHabit);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <span className="text-2xl p-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              {icon}
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                {habitToEdit ? 'Edit Habit' : 'Create New Habit'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Build consistency, one day at a time.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Habit Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Habit Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Read 2 Editorials & Make Notes"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* 2. Choose Icon / Emoji */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Choose Icon / Emoji
            </label>
            <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50/80 rounded-2xl border border-slate-200/80 max-h-24 overflow-y-auto">
              {POPULAR_HABIT_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setIcon(emoji)}
                  className={`w-8 h-8 rounded-xl text-base flex items-center justify-center transition-all cursor-pointer ${
                    icon === emoji
                      ? 'bg-blue-600 shadow-sm scale-110'
                      : 'hover:bg-white'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Description (Optional) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Target Description (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. 15 mins per Mains question format"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* 4. Frequency */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Frequency
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'daily' as const, label: 'Every day' },
                { id: 'weekdays' as const, label: 'Specific Days' },
                { id: 'custom-target' as const, label: 'Weekly Target' },
              ].map((freq) => (
                <button
                  key={freq.id}
                  type="button"
                  onClick={() => setFrequencyType(freq.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold text-center border transition-all cursor-pointer ${
                    frequencyType === freq.id
                      ? 'bg-blue-50 text-blue-700 border-blue-300 shadow-2xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {freq.label}
                </button>
              ))}
            </div>

            {/* Specific Weekdays Selector */}
            {frequencyType === 'weekdays' && (
              <div className="mt-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Select Active Days:
                </span>
                <div className="flex items-center justify-between gap-1">
                  {ALL_WEEKDAYS.map((d) => {
                    const active = specificDays.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => handleToggleDay(d)}
                        className={`w-9 h-9 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {d[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Weekly Target Selector */}
            {frequencyType === 'custom-target' && (
              <div className="mt-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Target completions per week:
                </span>
                <div className="flex items-center gap-2">
                  {[2, 3, 4, 5, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setWeeklyTargetCount(num)}
                      className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        weeklyTargetCount === num
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {num}x
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 5. Preferred Time */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Preferred Time of Day
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['Morning', 'Afternoon', 'Evening', 'Any time'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPreferredTime(t)}
                  className={`py-1.5 px-2 rounded-xl text-xs font-bold text-center border transition-all cursor-pointer ${
                    preferredTime === t
                      ? 'bg-blue-50 text-blue-700 border-blue-300 shadow-2xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* 6. Reminder & Start Date Row */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            {/* Reminder */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Reminder</span>
                <input
                  type="checkbox"
                  checked={hasReminder}
                  onChange={(e) => setHasReminder(e.target.checked)}
                  className="rounded text-blue-600 cursor-pointer"
                />
              </div>
              {hasReminder ? (
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 font-semibold"
                />
              ) : (
                <span className="text-[11px] text-slate-400 block">Optional notification</span>
              )}
            </div>

            {/* Start Date */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <span className="text-xs font-bold text-slate-700 block">Start Date</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 font-semibold"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
            >
              {habitToEdit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
