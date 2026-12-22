import React, { useEffect, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import type {
  HabitFrequency,
  HabitPreferredTime,
  HabitRecord,
  HabitTargetType,
} from '../../../types/habitsWorkspace';
import {
  HABIT_ICON_PRESETS,
  getLocalDateStr,
  type HabitLibraryTemplate,
} from '../../../services/habitsService';

interface CreateHabitWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  categories: string[];
  onCreateCategory: (name: string) => void;
  editingHabit?: HabitRecord | null;
  templatePreset?: HabitLibraryTemplate | null;
  onSaveHabit: (habit: HabitRecord) => void;
}

const WEEKDAY_LABELS = [
  { idx: 1, label: 'Mon' },
  { idx: 2, label: 'Tue' },
  { idx: 3, label: 'Wed' },
  { idx: 4, label: 'Thu' },
  { idx: 5, label: 'Fri' },
  { idx: 6, label: 'Sat' },
  { idx: 0, label: 'Sun' },
];

export const CreateHabitWizardModal: React.FC<CreateHabitWizardModalProps> = ({
  isOpen,
  onClose,
  userId,
  categories,
  onCreateCategory,
  editingHabit,
  templatePreset,
  onSaveHabit,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [whyBuild, setWhyBuild] = useState('');
  const [category, setCategory] = useState('Study & Learning');
  const [customCatInput, setCustomCatInput] = useState('');
  const [icon, setIcon] = useState('🎯');

  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [scheduledDays, setScheduledDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [startDate, setStartDate] = useState(() => getLocalDateStr());
  const [endDate, setEndDate] = useState('');
  const [preferredTime, setPreferredTime] = useState<HabitPreferredTime>('morning');
  const [scheduledTimeLabel, setScheduledTimeLabel] = useState('07:00 AM');

  const [targetType, setTargetType] = useState<HabitTargetType>('completion');
  const [targetValue, setTargetValue] = useState(1);
  const [targetUnit, setTargetUnit] = useState('');
  const [minimumTarget, setMinimumTarget] = useState<string>('');

  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('07:00');
  const [reminderFrequency, setReminderFrequency] = useState('daily');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setError('');
    if (editingHabit) {
      setName(editingHabit.name);
      setDescription(editingHabit.description);
      setWhyBuild(editingHabit.whyBuild);
      setCategory(editingHabit.category);
      setIcon(editingHabit.icon);
      setFrequency(editingHabit.frequency);
      setScheduledDays(editingHabit.scheduledDays);
      setStartDate(editingHabit.startDate);
      setEndDate(editingHabit.endDate || '');
      setPreferredTime(editingHabit.preferredTime);
      setScheduledTimeLabel(editingHabit.scheduledTimeLabel);
      setTargetType(editingHabit.targetType);
      setTargetValue(editingHabit.targetValue);
      setTargetUnit(editingHabit.targetUnit);
      setMinimumTarget(editingHabit.minimumTarget !== undefined ? String(editingHabit.minimumTarget) : '');
      setReminderEnabled(editingHabit.reminderEnabled);
      setReminderTime(editingHabit.reminderTime);
      setReminderFrequency(editingHabit.reminderFrequency);
    } else if (templatePreset) {
      setName(templatePreset.name);
      setDescription(templatePreset.description);
      setWhyBuild('');
      setCategory(templatePreset.category);
      setIcon(templatePreset.icon);
      setFrequency(templatePreset.frequency);
      setScheduledDays(templatePreset.scheduledDays);
      setStartDate(getLocalDateStr());
      setEndDate('');
      setPreferredTime(templatePreset.preferredTime);
      setScheduledTimeLabel('');
      setTargetType(templatePreset.targetType);
      setTargetValue(templatePreset.targetValue);
      setTargetUnit(templatePreset.targetUnit);
      setMinimumTarget('');
      setReminderEnabled(false);
      setReminderTime('07:00');
      setReminderFrequency('daily');
    } else {
      setName('');
      setDescription('');
      setWhyBuild('');
      setCategory('Study & Learning');
      setIcon('🎯');
      setFrequency('daily');
      setScheduledDays([0, 1, 2, 3, 4, 5, 6]);
      setStartDate(getLocalDateStr());
      setEndDate('');
      setPreferredTime('morning');
      setScheduledTimeLabel('07:00 AM');
      setTargetType('completion');
      setTargetValue(1);
      setTargetUnit('');
      setMinimumTarget('');
      setReminderEnabled(false);
      setReminderTime('07:00');
      setReminderFrequency('daily');
    }
  }, [isOpen, editingHabit, templatePreset]);

  if (!isOpen) return null;

  const toggleDay = (dow: number) => {
    setScheduledDays((prev) =>
      prev.includes(dow) ? prev.filter((d) => d !== dow) : [...prev, dow]
    );
  };

  const handleCreate = () => {
    if (!name.trim()) {
      setError('Habit name is required.');
      setStep(1);
      return;
    }
    const now = new Date().toISOString();
    const record: HabitRecord = {
      id: editingHabit?.id || `hb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      name: name.trim(),
      description: description.trim(),
      whyBuild: whyBuild.trim(),
      category,
      icon,
      targetType,
      targetValue: targetType === 'completion' ? 1 : Math.max(1, Number(targetValue) || 1),
      targetUnit: targetType === 'completion' ? '' : targetUnit.trim() || (targetType === 'duration' ? 'mins' : 'units'),
      minimumTarget: minimumTarget ? Number(minimumTarget) : undefined,
      frequency,
      scheduledDays:
        frequency === 'daily'
          ? [0, 1, 2, 3, 4, 5, 6]
          : frequency === 'weekdays'
          ? [1, 2, 3, 4, 5]
          : frequency === 'weekends'
          ? [0, 6]
          : scheduledDays.length > 0
          ? scheduledDays
          : [1, 2, 3, 4, 5],
      preferredTime,
      scheduledTimeLabel: scheduledTimeLabel.trim(),
      startDate,
      endDate: endDate || undefined,
      reminderEnabled,
      reminderTime,
      reminderFrequency,
      status: editingHabit?.status || 'active',
      notes: editingHabit?.notes || '',
      createdAt: editingHabit?.createdAt || now,
      updatedAt: now,
    };
    onSaveHabit(record);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#101319] rounded-2xl border border-[#293A52] shadow-2xl overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#293A52] bg-[#141B26]">
          <div>
            <h3 className="text-base font-bold text-[#F4F7FC]">
              {editingHabit ? 'Edit Habit' : 'Create New Habit'}
            </h3>
            <p className="text-[11px] text-[#A6B1C2]">
              Step {step} of 5 ·{' '}
              {step === 1
                ? 'Basic Information'
                : step === 2
                ? 'Habit Schedule'
                : step === 3
                ? 'Set Your Target'
                : step === 4
                ? 'Reminders'
                : 'Review & Create'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-6 pt-3">
          {[1, 2, 3, 4, 5].map((s) => (
            <div
              key={s}
              className={`h-1 rounded-full ${s <= step ? 'bg-[#1677F8]' : 'bg-[#293A52]'}`}
            />
          ))}
        </div>

        <div className="p-6 space-y-4 max-h-[68vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-semibold">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                  Habit Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g. Daily Newspaper Reading"
                  className="w-full h-10 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-sm text-[#F4F7FC]"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F4F7FC] mb-1">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What does this habit involve?"
                  className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                    Add Custom Category
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={customCatInput}
                      onChange={(e) => setCustomCatInput(e.target.value)}
                      placeholder="New category..."
                      className="flex-1 h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (customCatInput.trim()) {
                          onCreateCategory(customCatInput.trim());
                          setCategory(customCatInput.trim());
                          setCustomCatInput('');
                        }
                      }}
                      className="px-2.5 h-9 rounded-xl bg-[#172235] border border-[#293A52] text-xs text-[#3294FF] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">Icon</label>
                <div className="flex flex-wrap gap-1.5">
                  {HABIT_ICON_PRESETS.map((em) => (
                    <button
                      type="button"
                      key={em}
                      onClick={() => setIcon(em)}
                      className={`w-9 h-9 rounded-xl text-lg border flex items-center justify-center cursor-pointer ${
                        icon === em
                          ? 'bg-[#1677F8]/20 border-[#1677F8]'
                          : 'bg-[#141B26] border-[#293A52]'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                  Why do you want to build this habit?
                </label>
                <textarea
                  rows={2}
                  value={whyBuild}
                  onChange={(e) => setWhyBuild(e.target.value)}
                  placeholder="Your personal reason for staying consistent..."
                  className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">Frequency</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'daily', label: 'Every Day' },
                      { id: 'weekdays', label: 'Weekdays' },
                      { id: 'weekends', label: 'Weekends' },
                      { id: 'specific_days', label: 'Specific Days' },
                      { id: 'custom', label: 'Custom Schedule' },
                    ] as Array<{ id: HabitFrequency; label: string }>
                  ).map((f) => (
                    <button
                      type="button"
                      key={f.id}
                      onClick={() => setFrequency(f.id)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                        frequency === f.id
                          ? 'bg-[#1677F8]/15 border-[#1677F8] text-[#3294FF]'
                          : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {(frequency === 'specific_days' || frequency === 'custom') && (
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">
                    Select Weekdays
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {WEEKDAY_LABELS.map((d) => (
                      <button
                        type="button"
                        key={d.idx}
                        onClick={() => toggleDay(d.idx)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                          scheduledDays.includes(d.idx)
                            ? 'bg-[#1677F8] border-[#1677F8] text-white'
                            : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2]'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                    End Date <span className="text-[#778397] font-normal">(Optional)</span>
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                    Routine Classification
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value as HabitPreferredTime)}
                    className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                  >
                    <option value="morning">Morning Routine</option>
                    <option value="afternoon">Study Routine (Afternoon)</option>
                    <option value="evening">Evening Routine</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                    Preferred Time Label
                  </label>
                  <input
                    type="text"
                    value={scheduledTimeLabel}
                    onChange={(e) => setScheduledTimeLabel(e.target.value)}
                    placeholder="e.g. 07:00 AM"
                    className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">Target Type</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'completion', title: 'Completion Based', desc: 'Complete once daily' },
                      { id: 'duration', title: 'Duration Based', desc: 'Minutes of practice' },
                      { id: 'quantity', title: 'Quantity Based', desc: 'Pages, MCQs, litres' },
                    ] as Array<{ id: HabitTargetType; title: string; desc: string }>
                  ).map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setTargetType(t.id)}
                      className={`p-3 rounded-xl border text-left cursor-pointer ${
                        targetType === t.id
                          ? 'bg-[#1677F8]/15 border-[#1677F8]'
                          : 'bg-[#141B26] border-[#293A52]'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#F4F7FC]">{t.title}</div>
                      <div className="text-[11px] text-[#A6B1C2] mt-0.5">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {targetType !== 'completion' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                      Daily Target
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={targetValue}
                      onChange={(e) => setTargetValue(Number(e.target.value))}
                      className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#F4F7FC] mb-1">Unit</label>
                    <input
                      type="text"
                      value={targetUnit}
                      onChange={(e) => setTargetUnit(e.target.value)}
                      placeholder={targetType === 'duration' ? 'mins' : 'pages / MCQs'}
                      className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                      Min Acceptable (Opt)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={minimumTarget}
                      onChange={(e) => setMinimumTarget(e.target.value)}
                      placeholder="Optional"
                      className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-[#141B26] border border-[#293A52]">
                <div>
                  <div className="text-xs font-bold text-[#F4F7FC]">Enable Daily Reminder</div>
                  <div className="text-[11px] text-[#A6B1C2]">
                    Gentle prompt to check in on your scheduled routine.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                />
              </div>

              {reminderEnabled && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                      Reminder Time
                    </label>
                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                      Reminder Frequency
                    </label>
                    <select
                      value={reminderFrequency}
                      onChange={(e) => setReminderFrequency(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                    >
                      <option value="daily">On Scheduled Days</option>
                      <option value="weekdays">Weekdays Only</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{icon}</span>
                <div>
                  <h4 className="text-base font-bold text-[#F4F7FC]">{name}</h4>
                  <p className="text-xs text-[#2DD4BF]">{category}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#293A52]">
                <div>
                  <span className="text-[#778397]">Schedule:</span>{' '}
                  <span className="text-[#F4F7FC] font-semibold capitalize">
                    {frequency} ({preferredTime})
                  </span>
                </div>
                <div>
                  <span className="text-[#778397]">Target:</span>{' '}
                  <span className="text-[#F4F7FC] font-semibold">
                    {targetType === 'completion'
                      ? 'Complete once daily'
                      : `${targetValue} ${targetUnit}`}
                  </span>
                </div>
                <div>
                  <span className="text-[#778397]">Starts:</span>{' '}
                  <span className="text-[#F4F7FC] font-semibold">{startDate}</span>
                </div>
                <div>
                  <span className="text-[#778397]">Reminder:</span>{' '}
                  <span className="text-[#F4F7FC] font-semibold">
                    {reminderEnabled ? reminderTime : 'Off'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-[#293A52] bg-[#141B26]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#293A52] text-xs font-semibold text-[#A6B1C2] cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5)}
                className="px-3.5 py-2 rounded-xl border border-[#293A52] text-xs font-semibold text-[#F4F7FC] flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}
            {step < 5 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 1 && !name.trim()) {
                    setError('Habit name is required.');
                    return;
                  }
                  setStep((s) => (s + 1) as 1 | 2 | 3 | 4 | 5);
                }}
                className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCreate}
                className="px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{editingHabit ? 'Save Habit' : 'Create My Habit'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
