import React from 'react';
import { X, Trash2, AlertTriangle } from 'lucide-react';
import { HabitTrackerItem } from '../../../types/habitTracker';

interface DeleteHabitModalProps {
  habit: HabitTrackerItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (habitId: string) => void;
}

export const DeleteHabitModal: React.FC<DeleteHabitModalProps> = ({
  habit,
  isOpen,
  onClose,
  onConfirm,
}) => {
  if (!isOpen || !habit) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden p-6 text-center space-y-4 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100 shadow-inner">
          <Trash2 className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">
            Delete Habit?
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Are you sure you want to delete <strong className="text-slate-800">"{habit.name}"</strong>? Your historical streak and completion records will be archived safely.
          </p>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(habit.id);
              onClose();
            }}
            className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
          >
            Delete Habit
          </button>
        </div>
      </div>
    </div>
  );
};
