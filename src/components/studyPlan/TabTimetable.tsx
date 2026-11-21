import React, { useState } from 'react';
import {
  Clock,
  Plus,
  CheckCircle2,
  Circle,
  Calendar,
  Trash2,
  Sparkles,
  Flame,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { TimetableSession } from '../../types/studyPlan';
import { studyPlanStorage } from '../../services/studyPlanStorage';

interface TabTimetableProps {
  onOpenPomodoro: () => void;
}

export const TabTimetable: React.FC<TabTimetableProps> = ({ onOpenPomodoro }) => {
  const [sessions, setSessions] = useState<TimetableSession[]>(
    studyPlanStorage.getTimetableSessions()
  );
  const [activeDay, setActiveDay] = useState<
    'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'
  >('Monday');
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');

  const [isAdding, setIsAdding] = useState(false);
  const [newTimeSlot, setNewTimeSlot] = useState('14:00 - 15:30');
  const [newSubject, setNewSubject] = useState('Indian Polity & Governance');
  const [newPaper, setNewPaper] = useState('GS-2');
  const [newTopic, setNewTopic] = useState('');
  const [newBlockType, setNewBlockType] = useState<TimetableSession['blockType']>('Core GS');
  const [newMinutes, setNewMinutes] = useState('90');

  const daysOfWeek = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ] as const;

  const handleToggleSession = (id: string) => {
    const updated = sessions.map((s) =>
      s.id === id ? { ...s, completed: !s.completed } : s
    );
    setSessions(updated);
    studyPlanStorage.saveTimetableSessions(updated);
  };

  const handleDeleteSession = (id: string) => {
    const updated = sessions.filter((s) => s.id !== id);
    setSessions(updated);
    studyPlanStorage.saveTimetableSessions(updated);
  };

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;

    const newSession: TimetableSession = {
      id: `tt-${Date.now()}`,
      dayOfWeek: activeDay,
      timeSlot: newTimeSlot,
      subject: newSubject,
      paper: newPaper,
      topic: newTopic.trim(),
      durationMinutes: parseInt(newMinutes) || 90,
      completed: false,
      blockType: newBlockType,
    };

    const updated = [...sessions, newSession];
    setSessions(updated);
    studyPlanStorage.saveTimetableSessions(updated);
    setNewTopic('');
    setIsAdding(false);
  };

  const daySessions = sessions.filter((s) => s.dayOfWeek === activeDay);
  const plannedMinutes = daySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const completedMinutes = daySessions
    .filter((s) => s.completed)
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  const plannedHours = (plannedMinutes / 60).toFixed(1);
  const completedHours = (completedMinutes / 60).toFixed(1);
  const achievementRate = Math.round((completedMinutes / (plannedMinutes || 1)) * 100);

  return (
    <div className="space-y-6 select-none">
      {/* 1. Timetable Header & Hours Tracking Strip */}
      <div className="bg-white rounded-xl border border-[#E8EAF0] p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold text-xs">
                <Clock className="w-3.5 h-3.5" />
              </span>
              <h3 className="text-sm font-bold text-[#0F172A]">
                Disciplined Aspirant Timetable & Study Blocks
              </h3>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Structured time-blocking for Core GS, Optional, Daily Editorials, CSAT and Mains Answer Writing.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenPomodoro}
              className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-[#0F172A] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>Launch Focus Timer</span>
            </button>
            <button
              onClick={() => setIsAdding(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Schedule Session</span>
            </button>
          </div>
        </div>

        {/* Daily Actual vs Planned Hours Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
            <span className="text-slate-500 text-[11px]">Scheduled Hours ({activeDay})</span>
            <div className="text-base font-bold font-mono text-[#0F172A] mt-0.5">
              {plannedHours} Hours
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
            <span className="text-slate-500 text-[11px]">Completed Hours</span>
            <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">
              {completedHours} Hours
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
            <span className="text-slate-500 text-[11px]">Execution Rate</span>
            <div className="text-base font-bold font-mono text-blue-700 mt-0.5">
              {achievementRate}%
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
            <span className="text-slate-500 text-[11px]">Sessions Today</span>
            <div className="text-base font-bold text-[#0F172A] mt-0.5">
              {daySessions.filter((s) => s.completed).length} / {daySessions.length} Blocks Done
            </div>
          </div>
        </div>

        {/* Days of the Week Selector Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100 text-xs">
          {daysOfWeek.map((day) => {
            const count = sessions.filter((s) => s.dayOfWeek === day).length;
            const isDayActive = activeDay === day;

            return (
              <button
                key={day}
                onClick={() => setActiveDay(day)}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                  isDayActive
                    ? 'bg-[#2563EB] text-white shadow-2xs font-semibold'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/60'
                }`}
              >
                <span>{day}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    isDayActive ? 'bg-blue-400/30 text-white' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Add Session Inline Form */}
      {isAdding && (
        <form
          onSubmit={handleAddSession}
          className="p-5 rounded-xl border border-blue-200 bg-blue-50/20 space-y-3 animate-in fade-in duration-150"
        >
          <div className="flex items-center justify-between pb-2 border-b border-blue-100">
            <span className="text-xs font-bold text-[#0F172A]">
              Add Study Block to {activeDay} Schedule
            </span>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-xs text-slate-500 hover:text-slate-900"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block text-slate-600 mb-1 font-medium">Block Category</label>
              <select
                value={newBlockType}
                onChange={(e) => setNewBlockType(e.target.value as any)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
              >
                <option value="Core GS">Core GS</option>
                <option value="Optional">Optional Subject</option>
                <option value="Current Affairs">Current Affairs & Editorials</option>
                <option value="CSAT">CSAT Aptitude</option>
                <option value="Answer Writing">Mains Answer Writing</option>
                <option value="Revision">Active Recall & Revision</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-medium">Paper</label>
              <select
                value={newPaper}
                onChange={(e) => setNewPaper(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
              >
                <option value="GS-1">GS-1 (History & Geo)</option>
                <option value="GS-2">GS-2 (Polity & Governance)</option>
                <option value="GS-3">GS-3 (Economy & Environment)</option>
                <option value="GS-4">GS-4 (Ethics & Cases)</option>
                <option value="Optional">Optional</option>
                <option value="CSAT">CSAT</option>
                <option value="Essay">Essay</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-medium">Time Slot</label>
              <input
                type="text"
                placeholder="e.g. 14:00 - 15:30"
                value={newTimeSlot}
                onChange={(e) => setNewTimeSlot(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-medium">Duration (Minutes)</label>
              <input
                type="number"
                value={newMinutes}
                onChange={(e) => setNewMinutes(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-600 mb-1 font-medium">Subject / Section</label>
              <input
                type="text"
                placeholder="e.g. Indian Polity & Governance"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-medium">Topic / Target Chapter</label>
              <input
                type="text"
                placeholder="e.g. Finance Commission Art 280 & Devolution formula"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 text-xs">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3 py-1.5 text-slate-600 hover:bg-white rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#2563EB] text-white font-semibold rounded-md hover:bg-blue-700"
            >
              Add to Timetable
            </button>
          </div>
        </form>
      )}

      {/* 3. Daily Scheduled Sessions List */}
      <div className="bg-white rounded-xl border border-[#E8EAF0] overflow-hidden divide-y divide-[#E8EAF0] shadow-2xs">
        {daySessions.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#64748B]">
            No study sessions scheduled for {activeDay}. Click “Schedule Session” to add your time block.
          </div>
        ) : (
          daySessions.map((session) => (
            <div
              key={session.id}
              onClick={() => handleToggleSession(session.id)}
              className={`p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 transition-colors ${
                session.completed ? 'bg-slate-50/50' : ''
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleSession(session.id);
                  }}
                  className="shrink-0"
                >
                  {session.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 hover:text-blue-600" />
                  )}
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {session.timeSlot}
                    </span>
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {session.blockType}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {session.paper}
                    </span>
                  </div>

                  <div
                    className={`text-sm font-semibold ${
                      session.completed ? 'line-through text-slate-400' : 'text-[#0F172A]'
                    }`}
                  >
                    {session.topic}
                  </div>

                  <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                    <span>{session.subject}</span>
                    <span>·</span>
                    <span className="font-mono">{session.durationMinutes} mins</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenPomodoro();
                  }}
                  title="Launch Pomodoro for this block"
                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-md transition-colors"
                >
                  <Clock className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSession(session.id);
                  }}
                  title="Delete Block"
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-md hidden sm:inline-block ${
                    session.completed
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {session.completed ? 'Completed' : 'Pending'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
