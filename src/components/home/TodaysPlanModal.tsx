import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Circle,
  ArrowRight,
  Calendar,
  BookOpen,
  Sparkles,
  Target,
  PenTool,
  Repeat,
  ChevronLeft,
  ChevronRight,
  Clock,
  RefreshCw,
  Award,
  FileText,
} from 'lucide-react';
import { TodayTask } from '../../types';
import { SavedStudyPlan, DailySubTask } from '../../types/myPlan';
import { myPlanStorage, MY_PLAN_UPDATED_EVENT } from '../../services/myPlanStorage';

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
  onNavigateToStudyPlan,
}) => {
  const [activePlan, setActivePlan] = useState<SavedStudyPlan | null>(() => myPlanStorage.getActivePlan());
  const [dayIndex, setDayIndex] = useState<number>(() =>
    myPlanStorage.calculateCurrentStudyDayIndex(myPlanStorage.getActivePlan())
  );
  const [noteDraft, setNoteDraft] = useState<string>('');

  useEffect(() => {
    const sync = () => {
      const plan = myPlanStorage.getActivePlan();
      setActivePlan(plan);
      if (plan) {
        const idx = myPlanStorage.calculateCurrentStudyDayIndex(plan);
        setDayIndex((prev) => (prev >= plan.schedule.length ? idx : prev));
      }
    };
    window.addEventListener(MY_PLAN_UPDATED_EVENT, sync);
    return () => window.removeEventListener(MY_PLAN_UPDATED_EVENT, sync);
  }, []);

  const currentDay =
    activePlan && activePlan.schedule.length > 0
      ? activePlan.schedule[Math.min(dayIndex, activePlan.schedule.length - 1)]
      : null;

  useEffect(() => {
    if (activePlan && currentDay) {
      setNoteDraft(activePlan.personalNotes?.[currentDay.id] || '');
    } else {
      setNoteDraft('');
    }
  }, [activePlan?.id, currentDay?.id]);

  if (!isOpen) return null;

  const missedDaysCount = myPlanStorage.getMissedDaysCount(activePlan);
  const isPlanCompleted =
    Boolean(activePlan) &&
    activePlan!.schedule.length > 0 &&
    activePlan!.schedule.every((d) => d.completed);

  const subTasks = currentDay?.subTasks || [];
  const completedCount = subTasks.filter((t) => t.completed).length;
  const totalCount = subTasks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const displayDateStr = currentDay?.date
    ? new Date(`${currentDay.date}T00:00:00`).toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });

  const getSubTaskIcon = (type: DailySubTask['type']) => {
    switch (type) {
      case 'chapter':
        return <BookOpen className="w-3.5 h-3.5 text-[#3294FF]" />;
      case 'prelims_mcq':
        return <Target className="w-3.5 h-3.5 text-amber-400" />;
      case 'mains_answer':
      case 'essay':
        return <PenTool className="w-3.5 h-3.5 text-purple-400" />;
      case 'revision':
      default:
        return <Repeat className="w-3.5 h-3.5 text-emerald-400" />;
    }
  };

  const handleOpenMyPlan = () => {
    localStorage.setItem('notutorr_study_plan_initial_route', 'my-plan');
    onNavigateToStudyPlan();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#141B26] rounded-[16px] border border-[#293A52] shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-[#F4F7FC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#293A52] flex items-center justify-between bg-[#101319]/60">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#3294FF] flex items-center gap-1.5">
              <Calendar className="w-3 h-3" />
              <span>{displayDateStr}</span>
              {activePlan && currentDay && (
                <span className="px-2 py-0.5 rounded-full bg-[#172235] border border-[#293A52] text-[#F4F7FC]">
                  Study Day {currentDay.dayNumber} of {activePlan.totalDays}
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-[#F4F7FC] mt-0.5">
              Today&apos;s Scheduled Study Plan
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {activePlan && currentDay && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={dayIndex <= 0}
                  onClick={() => setDayIndex((i) => Math.max(0, i - 1))}
                  className="p-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] disabled:opacity-40 cursor-pointer"
                  title="Previous Day"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={dayIndex >= activePlan.schedule.length - 1}
                  onClick={() => setDayIndex((i) => Math.min(activePlan.schedule.length - 1, i + 1))}
                  className="p-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] disabled:opacity-40 cursor-pointer"
                  title="Next Day"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 custom-scrollbar">
          {!activePlan || !currentDay ? (
            <div className="py-10 px-4 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#172235] border border-[#293A52] text-[#3294FF] flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-[#F4F7FC]">
                  You haven&apos;t activated a study plan yet.
                </h4>
                <p className="text-xs text-[#A6B1C2] mt-1 max-w-sm mx-auto leading-relaxed">
                  Create a custom UPSC strategy or activate the Notutorr 10-Month Plan to see your daily chapters, MCQ targets, and answer writing goals here.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenMyPlan}
                className="px-6 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold inline-flex items-center gap-2 shadow-md cursor-pointer transition-all"
              >
                <span>Create Your Plan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              {/* Edge Case: Plan Completed */}
              {isPlanCompleted && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-200">
                  <Award className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>
                    <strong>Plan Completed!</strong> You have completed all scheduled days of {activePlan.name}.
                  </span>
                </div>
              )}

              {/* Edge Case: Missed Past-Due Days */}
              {missedDaysCount > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
                  <span>
                    You have <strong>{missedDaysCount}</strong> incomplete past day(s). Reschedule them into upcoming days?
                  </span>
                  <button
                    type="button"
                    onClick={() => myPlanStorage.rescheduleMissedTasks(activePlan.id)}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reschedule Missed</span>
                  </button>
                </div>
              )}

              {/* Daily Progress Indicator */}
              <div className="p-4 rounded-2xl bg-[#172235] border border-[#293A52] space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#F4F7FC]">
                    Day {currentDay.dayNumber} · {currentDay.subject}
                  </span>
                  <span className="font-bold text-[#00C4D0]">
                    {completedCount}/{totalCount} Tasks ({progressPct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#101319] overflow-hidden">
                  <div
                    className="h-full bg-[#1677F8] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#A6B1C2] flex-wrap gap-2">
                  <span>
                    Chapter: <strong className="text-[#F4F7FC]">{currentDay.chapterName}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#101319] border border-[#293A52] text-[10px] font-bold text-[#3294FF]">
                    {currentDay.category}
                  </span>
                </div>
              </div>

              {/* Today's Targets with Timings, Durations & Checkboxes */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#778397]">
                  Scheduled Tasks & Timings
                </div>
                {subTasks.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => myPlanStorage.toggleSubTask(activePlan.id, currentDay.id, st.id)}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      st.completed
                        ? 'bg-[#101319]/60 border-[#293A52]/60 opacity-80'
                        : 'bg-[#172235] border-[#293A52] hover:border-[#3294FF]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {st.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#778397] shrink-0" />
                      )}
                      {getSubTaskIcon(st.type)}
                      <span
                        className={`text-xs font-medium truncate ${
                          st.completed ? 'line-through text-[#64748B]' : 'text-[#F4F7FC]'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>

                    {(st.timeSlot || st.durationMinutes) && (
                      <div className="flex items-center gap-1.5 text-[10px] text-[#A6B1C2] shrink-0 font-mono">
                        <Clock className="w-3 h-3 text-[#3294FF]" />
                        <span>{st.timeSlot || `${st.durationMinutes}m`}</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Personal Notes for this Study Day */}
              <div className="space-y-2 pt-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#778397] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#3294FF]" />
                  <span>Personal Notes (Day {currentDay.dayNumber})</span>
                </label>
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNoteDraft(val);
                    myPlanStorage.saveDayNotes(activePlan.id, currentDay.id, val);
                  }}
                  placeholder="Write key takeaways, weak areas, or revision reminders for today..."
                  className="w-full p-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC] placeholder-[#64748B] focus:outline-none focus:border-[#1677F8]"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {activePlan && currentDay && (
          <div className="p-4 border-t border-[#293A52] bg-[#101319]/60 flex items-center justify-between">
            <span className="text-[11px] text-[#778397] truncate max-w-[260px]">
              Active Plan: {activePlan.name}
            </span>
            <button
              type="button"
              onClick={handleOpenMyPlan}
              className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Manage Notutorr Plan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
