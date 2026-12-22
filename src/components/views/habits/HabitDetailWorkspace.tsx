import React, { useMemo, useState } from 'react';
import { ArrowLeft, Edit2, Flame, Pause, Play, Archive, Trash2 } from 'lucide-react';
import type { HabitLog, HabitRecord } from '../../../types/habitsWorkspace';
import { computeHabitStreaks } from '../../../services/habitsService';

interface HabitDetailWorkspaceProps {
  habit: HabitRecord;
  logs: HabitLog[];
  onBack: () => void;
  onEditHabit: () => void;
  onUpdateHabit: (habit: HabitRecord) => void;
  onTogglePause: () => void;
  onArchiveHabit: () => void;
  onDeleteHabit: () => void;
}

type DetailTab = 'overview' | 'history' | 'analytics' | 'notes' | 'settings';

export const HabitDetailWorkspace: React.FC<HabitDetailWorkspaceProps> = ({
  habit,
  logs,
  onBack,
  onEditHabit,
  onUpdateHabit,
  onTogglePause,
  onArchiveHabit,
  onDeleteHabit,
}) => {
  const [tab, setTab] = useState<DetailTab>('overview');
  const [historyDateFilter, setHistoryDateFilter] = useState('');
  const [notesDraft, setNotesDraft] = useState(habit.notes || '');

  const stats = useMemo(() => computeHabitStreaks(habit, logs), [habit, logs]);

  const habitLogs = useMemo(
    () =>
      logs
        .filter((l) => l.habitId === habit.id)
        .filter((l) => (historyDateFilter ? l.logDate === historyDateFilter : true))
        .sort((a, b) => b.logDate.localeCompare(a.logDate)),
    [logs, habit.id, historyDateFilter]
  );

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#080C13]">
      <div className="border-b border-[#293A52] bg-[#141B26] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 rounded-xl border border-[#293A52] bg-[#101319] hover:bg-[#172235] text-[#A6B1C2] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="text-2xl shrink-0">{habit.icon}</span>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-[#F4F7FC] truncate">{habit.name}</h1>
            <p className="text-xs text-[#A6B1C2] truncate">
              {habit.category} · {habit.frequency}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEditHabit}
          className="px-3.5 py-2 rounded-xl border border-[#293A52] bg-[#101319] text-xs font-semibold text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Edit2 className="w-3.5 h-3.5" />
          <span>Edit Habit</span>
        </button>
      </div>

      <div className="px-6 border-b border-[#293A52] bg-[#101319] flex items-center gap-1 overflow-x-auto shrink-0">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'history', label: 'History' },
            { id: 'analytics', label: 'Analytics' },
            { id: 'notes', label: 'Notes' },
            { id: 'settings', label: 'Settings' },
          ] as Array<{ id: DetailTab; label: string }>
        ).map((t) => (
          <button
            type="button"
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-3 text-xs font-bold border-b-2 shrink-0 cursor-pointer ${
              tab === t.id
                ? 'border-[#1677F8] text-[#3294FF]'
                : 'border-transparent text-[#A6B1C2] hover:text-[#F4F7FC]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5 sm:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {tab === 'overview' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4">
                  <span className="text-xs text-[#A6B1C2]">Current Streak</span>
                  <div className="text-2xl font-bold text-[#2DD4BF] mt-1 flex items-center gap-1.5">
                    <span>{stats.currentStreak}d</span>
                    <Flame className="w-5 h-5" />
                  </div>
                </div>
                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4">
                  <span className="text-xs text-[#A6B1C2]">Longest Streak</span>
                  <div className="text-2xl font-bold text-[#F4F7FC] mt-1">
                    {stats.longestStreak}d
                  </div>
                </div>
                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4">
                  <span className="text-xs text-[#A6B1C2]">30-Day Completion Rate</span>
                  <div className="text-2xl font-bold text-[#3294FF] mt-1">
                    {stats.completionRate}%
                  </div>
                </div>
              </div>

              <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#F4F7FC]">Details &amp; Motivation</h3>
                <p className="text-xs text-[#A6B1C2]">
                  {habit.description || 'No description provided.'}
                </p>
                {habit.whyBuild && (
                  <p className="text-xs text-[#A6B1C2] pt-2 border-t border-[#293A52]">
                    <strong className="text-[#2DD4BF]">Why:</strong> {habit.whyBuild}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#293A52]">
                  <div>
                    <span className="text-[#778397]">Target:</span>{' '}
                    <span className="text-[#F4F7FC] font-semibold">
                      {habit.targetType === 'completion'
                        ? 'Complete once daily'
                        : `${habit.targetValue} ${habit.targetUnit}`}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#778397]">Schedule:</span>{' '}
                    <span className="text-[#F4F7FC] font-semibold capitalize">
                      {habit.frequency} ({habit.preferredTime})
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#F4F7FC]">Chronological History</h3>
                <input
                  type="date"
                  value={historyDateFilter}
                  onChange={(e) => setHistoryDateFilter(e.target.value)}
                  className="h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
              </div>

              {habitLogs.length === 0 ? (
                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-8 text-center text-xs text-[#A6B1C2]">
                  No historical logs found.
                </div>
              ) : (
                <div className="space-y-2">
                  {habitLogs.map((l) => (
                    <div
                      key={l.id}
                      className="bg-[#141B26] border border-[#293A52] rounded-xl p-4 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#F4F7FC]">{l.logDate}</span>
                        {l.notes && <p className="text-[#A6B1C2] mt-0.5">{l.notes}</p>}
                      </div>
                      <span className="font-bold text-[#2DD4BF] capitalize">
                        {l.status} · {l.completionPercentage}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'analytics' && (
            <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-[#F4F7FC]">Actual vs Target Performance</h3>
              {habitLogs.length === 0 ? (
                <p className="text-xs text-[#A6B1C2]">
                  Log sessions to compare actual versus target performance.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {habitLogs.slice(0, 10).map((l) => (
                    <div key={l.id} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#A6B1C2]">{l.logDate}</span>
                        <span className="font-bold text-[#3294FF]">
                          {l.actualValue} / {l.targetValueSnapshot} ({l.completionPercentage}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#101319] overflow-hidden">
                        <div
                          className="h-full bg-[#1677F8]"
                          style={{ width: `${Math.min(100, l.completionPercentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'notes' && (
            <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#F4F7FC]">
                Observations, Challenges &amp; Reflections
              </h3>
              <textarea
                rows={6}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Record personal observations, friction points, or improvements..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onUpdateHabit({ ...habit, notes: notesDraft })}
                  className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
                >
                  Save Notes
                </button>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-[#F4F7FC]">Habit Controls</h3>
              <p className="text-xs text-[#A6B1C2]">
                Editing schedule or targets preserves all historical logs.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={onEditHabit}
                  className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-bold text-[#F4F7FC] cursor-pointer"
                >
                  Edit Schedule &amp; Target
                </button>
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-bold text-[#2DD4BF] flex items-center gap-1.5 cursor-pointer"
                >
                  {habit.status === 'paused' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  <span>{habit.status === 'paused' ? 'Resume Habit' : 'Pause Habit'}</span>
                </button>
                <button
                  type="button"
                  onClick={onArchiveHabit}
                  className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-bold text-[#A6B1C2] flex items-center gap-1.5 cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>Archive Habit</span>
                </button>
                <button
                  type="button"
                  onClick={onDeleteHabit}
                  className="px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-bold text-rose-400 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Habit</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
