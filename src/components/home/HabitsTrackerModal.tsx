import React, { useState } from 'react';
import { X, Plus, CheckCircle2, Circle, Flame, Trash2, Edit3, Check } from 'lucide-react';
import { HabitItem } from '../../types';

interface HabitsTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  habits: HabitItem[];
  onToggleHabit: (id: string) => void;
  onAddHabit: (habit: Omit<HabitItem, 'id' | 'streak' | 'completedToday'>) => void;
  onEditHabit: (id: string, updated: Partial<HabitItem>) => void;
  onDeleteHabit: (id: string) => void;
}

export const HabitsTrackerModal: React.FC<HabitsTrackerModalProps> = ({
  isOpen,
  onClose,
  habits,
  onToggleHabit,
  onAddHabit,
  onEditHabit,
  onDeleteHabit,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Current Affairs');
  const [newFrequency, setNewFrequency] = useState<'Daily' | 'Weekdays' | 'Weekly'>('Daily');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddHabit({
      name: newName.trim(),
      category: newCategory,
      frequency: newFrequency,
    });
    setNewName('');
    setIsAdding(false);
  };

  const handleSaveEdit = (id: string) => {
    if (!editingName.trim()) return;
    onEditHabit(id, { name: editingName.trim() });
    setEditingId(null);
  };

  const completedCount = habits.filter((h) => h.completedToday).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-2xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#141B26] rounded-[16px] border border-[#293A52] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#293A52] flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#3294FF]">
              Personal Preparation Routine
            </div>
            <h3 className="text-base font-bold text-[#F4F7FC]">
              Habits Tracker
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#A6B1C2] font-medium font-mono tabular-nums">
              {completedCount} / {habits.length} Completed Today
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1 custom-scrollbar">
          {/* Add Habit Form */}
          {isAdding ? (
            <form onSubmit={handleCreate} className="p-3.5 rounded-[12px] border border-[#293A52] bg-[#172235] space-y-2.5">
              <div className="text-xs font-semibold text-[#F4F7FC]">Add New Daily Habit</div>
              <input
                type="text"
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. 45-min Geography Optional Map Practice..."
                className="w-full p-2.5 text-xs bg-[#101319] border border-[#293A52] text-[#F4F7FC] placeholder-[#778397] rounded-lg focus:outline-none focus:border-[#1677F8]"
              />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="p-2 bg-[#101319] border border-[#293A52] text-[#F4F7FC] rounded-lg focus:outline-none focus:border-[#1677F8]"
                >
                  <option className="bg-[#141B26]">Current Affairs</option>
                  <option className="bg-[#141B26]">Mains Practice</option>
                  <option className="bg-[#141B26]">Revision</option>
                  <option className="bg-[#141B26]">CSAT</option>
                  <option className="bg-[#141B26]">Physical & Focus</option>
                </select>
                <select
                  value={newFrequency}
                  onChange={(e) => setNewFrequency(e.target.value as any)}
                  className="p-2 bg-[#101319] border border-[#293A52] text-[#F4F7FC] rounded-lg focus:outline-none focus:border-[#1677F8]"
                >
                  <option className="bg-[#141B26]" value="Daily">Daily</option>
                  <option className="bg-[#141B26]" value="Weekdays">Weekdays</option>
                  <option className="bg-[#141B26]" value="Weekly">Weekly</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 text-xs text-[#A6B1C2] hover:bg-[#1B293D] rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1677F8] hover:bg-[#3294FF] rounded-lg shadow-sm transition-colors"
                >
                  Save Habit
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full py-2.5 border border-dashed border-[#293A52] hover:border-[#1677F8] hover:bg-[#172235] rounded-xl text-xs font-medium text-[#3294FF] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Habit
            </button>
          )}

          {/* Habits List */}
          <div className="space-y-2">
            {habits.map((habit) => (
              <div
                key={habit.id}
                className={`p-3 rounded-[12px] border transition-all flex items-center justify-between gap-3 ${
                  habit.completedToday
                    ? 'bg-[#101319]/80 border-[#293A52]/70 opacity-70'
                    : 'bg-[#172235] border-[#293A52] hover:border-[#3294FF]/60'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    onClick={() => onToggleHabit(habit.id)}
                    className="shrink-0 text-[#1677F8] focus:outline-none"
                    title={habit.completedToday ? 'Mark as incomplete' : 'Mark as completed'}
                  >
                    {habit.completedToday ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#778397] hover:text-[#3294FF]" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    {editingId === habit.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="flex-1 p-1.5 text-xs bg-[#101319] border border-[#1677F8] text-[#F4F7FC] rounded-lg focus:outline-none"
                        />
                        <button
                          onClick={() => handleSaveEdit(habit.id)}
                          className="p-1 text-emerald-400 hover:bg-[#101319] rounded"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div
                          className={`text-xs font-medium truncate ${
                            habit.completedToday ? 'line-through text-[#778397]' : 'text-[#F4F7FC]'
                          }`}
                        >
                          {habit.name}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-[#A6B1C2] mt-0.5">
                          <span>{habit.category}</span>
                          <span>·</span>
                          <span>{habit.frequency}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="flex items-center gap-1 text-[11px] font-mono text-amber-400 bg-amber-950/40 border border-amber-800/40 px-2 py-0.5 rounded-lg">
                    <Flame className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {habit.streak}d
                  </span>

                  <button
                    onClick={() => {
                      setEditingId(habit.id);
                      setEditingName(habit.name);
                    }}
                    className="p-1.5 text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D] rounded-lg transition-colors"
                    title="Edit habit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onDeleteHabit(habit.id)}
                    className="p-1.5 text-[#A6B1C2] hover:text-red-400 hover:bg-[#1B293D] rounded-lg transition-colors"
                    title="Delete habit"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
