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
        className="w-full max-w-xl bg-white rounded-xl border border-[#E8EAF0] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#E8EAF0] flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#2563EB]">
              Connected to Study Plan Module
            </div>
            <h3 className="text-base font-bold text-[#202124]">
              Today&apos;s Scheduled Study Plan
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#747B86] font-medium font-mono tabular-nums">
              {completedCount} / {tasks.length} Completed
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
          {/* Progress Banner */}
          <div className="p-3 rounded-lg bg-[#F7F8FA] border border-[#E8EAF0] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-[#747B86]">
              <Clock className="w-4 h-4 text-[#2563EB]" />
              <span>Total Planned: <strong className="text-[#202124]">{(totalMinutes / 60).toFixed(1)} hrs</strong></span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
              {Math.round((completedCount / (tasks.length || 1)) * 100)}% Reached
            </span>
          </div>

          {/* Actual Tasks from Study Plan */}
          <div className="space-y-2">
            {tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                className={`p-3 rounded-lg border transition-all cursor-pointer flex items-start gap-3 ${
                  task.completed
                    ? 'bg-[#FAFBFC] border-[#E8EAF0] opacity-80'
                    : 'bg-white border-[#E8EAF0] hover:border-blue-300 shadow-2xs'
                }`}
              >
                <button
                  className="mt-0.5 text-blue-600 shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleTask(task.id);
                  }}
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#A0A6B2] hover:text-[#2563EB]" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div
                    className={`text-xs font-semibold leading-snug ${
                      task.completed ? 'line-through text-[#747B86]' : 'text-[#202124]'
                    }`}
                  >
                    {task.topic}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-[#747B86]">
                    <span className="font-medium text-[#202124]">{task.subject}</span>
                    <span>·</span>
                    <span className="font-semibold text-[#2563EB]">{task.paper}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">{task.timeSlot}</span>
                    <span>·</span>
                    <span>{task.estimatedMinutes}m</span>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded shrink-0 ${
                    task.completed
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {task.completed ? 'Done' : 'Active'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#F7F8FA] border-t border-[#E8EAF0] flex items-center justify-between">
          <span className="text-[11px] text-[#747B86]">
            Shared directly with Study Plan module. No duplicate data.
          </span>
          <button
            onClick={() => {
              onClose();
              onNavigateToStudyPlan();
            }}
            className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            Open Full Timetable
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
