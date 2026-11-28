import React from 'react';
import { X, CheckCircle2, Circle, Clock, ArrowRight, Calendar } from 'lucide-react';
import { TodayTask, NavigationModuleId } from '../../types';

interface TodaysPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: TodayTask[];
  onToggleTask: (taskId: string) => void;
  onNavigateToStudyPlan: () => void;
}

export const TodaysPlanModal: React.FC<TodaysPlanModalProps> = ({
  isOpen,
  onClose,
  tasks,
  onToggleTask,
  onNavigateToStudyPlan,
}) => {
  if (!isOpen) return null;

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalMinutes = tasks.reduce((sum, t) => sum + t.estimatedMinutes, 0);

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
              Connected to Study Plan Module
            </div>
            <h3 className="text-base font-bold text-[#F4F7FC]">
              Today&apos;s Scheduled Study Plan
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#A6B1C2] font-medium font-mono tabular-nums">
              {completedCount} / {tasks.length} Completed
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
          {/* Progress Banner */}
          <div className="p-3 rounded-[12px] bg-[#172235] border border-[#293A52] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-[#A6B1C2]">
              <Clock className="w-4 h-4 text-[#3294FF]" />
              <span>Total Planned: <strong className="text-[#F4F7FC]">{(totalMinutes / 60).toFixed(1)} hrs</strong></span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-lg">
              {Math.round((completedCount / (tasks.length || 1)) * 100)}% Reached
            </span>
          </div>

          {/* Actual Tasks from Study Plan */}
          <div className="space-y-2">
            {tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                className={`p-3 rounded-[12px] border transition-all cursor-pointer flex items-start gap-3 ${
                  task.completed
                    ? 'bg-[#101319]/80 border-[#293A52]/70 opacity-70'
                    : 'bg-[#172235] border-[#293A52] hover:border-[#3294FF]/60 shadow-sm'
                }`}
              >
                <button
                  className="mt-0.5 text-[#1677F8] shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleTask(task.id);
                  }}
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#778397] hover:text-[#3294FF]" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div
                    className={`text-xs font-semibold leading-snug ${
                      task.completed ? 'line-through text-[#778397]' : 'text-[#F4F7FC]'
                    }`}
                  >
                    {task.topic}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-[#A6B1C2]">
                    <span className="font-medium text-[#F4F7FC]">{task.subject}</span>
                    <span>·</span>
                    <span className="font-semibold text-[#3294FF]">{task.paper}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">{task.timeSlot}</span>
                    <span>·</span>
                    <span>{task.estimatedMinutes}m</span>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg shrink-0 ${
                    task.completed
                      ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-800/40'
                      : 'bg-amber-950/50 text-amber-400 border border-amber-800/40'
                  }`}
                >
                  {task.completed ? 'Done' : 'Active'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#101319] border-t border-[#293A52] flex items-center justify-between">
          <span className="text-[11px] text-[#A6B1C2]">
            Shared directly with Study Plan module. No duplicate data.
          </span>
          <button
            onClick={() => {
              onClose();
              onNavigateToStudyPlan();
            }}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#1677F8] hover:bg-[#3294FF] flex items-center gap-1.5 transition-colors shadow-sm"
          >
            Open Full Timetable
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
