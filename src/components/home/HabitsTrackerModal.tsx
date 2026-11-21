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
        className="w-full max-w-xl bg-white rounded-xl border border-[#E8EAF0] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#E8EAF0] flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#2563EB]">
              Personal Preparation Routine
            </div>
            <h3 className="text-base font-bold text-[#202124]">
              Habits Tracker
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#747B86] font-medium">
              {completedCount} / {habits.length} Completed Today
            </span>
            <button
              onClick={onClose}
              className="p-1 rounded text-[#747B86] hover:text-[#202124] hover:bg-[#F7F8FA]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          {/* Add Habit Form */}
          {isAdding ? (
            <form onSubmit={handleCreate} className="p-3 rounded-lg border border-blue-200 bg-blue-50/30 space-y-2.5">
              <div className="text-xs font-semibold text-[#202124]">Add New Daily Habit</div>
              <input
                type="text"
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. 45-min Geography Optional Map Practice..."
                className="w-full p-2 text-xs bg-white border border-[#E8EAF0] rounded-md focus:outline-none focus:border-[#2563EB]"
              />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="p-1.5 bg-white border border-[#E8EAF0] rounded-md"
                >
                  <option>Current Affairs</option>
                  <option>Mains Practice</option>
                  <option>Revision</option>
                  <option>CSAT</option>
                  <option>Physical & Focus</option>
                </select>
                <select
                  value={newFrequency}
                  onChange={(e) => setNewFrequency(e.target.value as any)}
                  className="p-1.5 bg-white border border-[#E8EAF0] rounded-md"
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekdays">Weekdays</option>
                  <option value="Weekly">Weekly</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1 text-xs text-[#747B86] hover:bg-white rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded shadow-xs"
                >
                  Save Habit
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full py-2 border border-dashed border-[#D8DCE3] hover:border-[#2563EB] hover:bg-[#F7F8FA] rounded-lg text-xs font-medium text-[#2563EB] flex items-center justify-center gap-1.5 transition-colors"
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
                className={`p-3 rounded-lg border transition-all flex items-center justify-between gap-3 ${
                  habit.completedToday
                    ? 'bg-[#FAFBFC] border-[#E8EAF0]'
                    : 'bg-white border-[#E8EAF0] hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    onClick={() => onToggleHabit(habit.id)}
                    className="shrink-0 text-blue-600 focus:outline-none"
                    title={habit.completedToday ? 'Mark as incomplete' : 'Mark as completed'}
                  >
                    {habit.completedToday ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#A0A6B2] hover:text-[#2563EB]" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    {editingId === habit.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="flex-1 p-1 text-xs border border-[#2563EB] rounded focus:outline-none"
                        />
                        <button
                          onClick={() => handleSaveEdit(habit.id)}
                          className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div
                          className={`text-xs font-medium truncate ${
                            habit.completedToday ? 'line-through text-[#747B86]' : 'text-[#202124]'
                          }`}
                        >
                          {habit.name}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-[#747B86] mt-0.5">
                          <span>{habit.category}</span>
                          <span>·</span>
                          <span>{habit.frequency}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="flex items-center gap-1 text-[11px] font-mono text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                    <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                    {habit.streak}d
                  </span>

                  <button
                    onClick={() => {
                      setEditingId(habit.id);
                      setEditingName(habit.name);
                    }}
                    className="p-1 text-[#747B86] hover:text-[#202124] rounded"
                    title="Edit habit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onDeleteHabit(habit.id)}
                    className="p-1 text-[#747B86] hover:text-red-600 rounded"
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
