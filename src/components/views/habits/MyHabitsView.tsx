import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Flame,
  Pause,
  Play,
  Edit2,
  Trash2,
  Archive,
} from 'lucide-react';
import type { HabitLog, HabitRecord } from '../../../types/habitsWorkspace';
import { computeHabitStreaks } from '../../../services/habitsService';

type StatusFilter = 'all' | 'active' | 'paused' | 'completed' | 'archived';
type SortOption = 'created' | 'updated' | 'completion' | 'streak' | 'alphabetical';

interface MyHabitsViewProps {
  habits: HabitRecord[];
  logs: HabitLog[];
  categories: string[];
  onCreateHabit: () => void;
  onOpenHabit: (habitId: string) => void;
  onEditHabit: (habit: HabitRecord) => void;
  onTogglePause: (habitId: string) => void;
  onArchiveHabit: (habitId: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

export const MyHabitsView: React.FC<MyHabitsViewProps> = ({
  habits,
  logs,
  categories,
  onCreateHabit,
  onOpenHabit,
  onEditHabit,
  onTogglePause,
  onArchiveHabit,
  onDeleteHabit,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('updated');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const enriched = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return habits
      .filter((h) => {
        if (statusFilter === 'all') return h.status !== 'archived';
        return h.status === statusFilter;
      })
      .filter((h) => (categoryFilter === 'all' ? true : h.category === categoryFilter))
      .filter((h) =>
        q
          ? h.name.toLowerCase().includes(q) ||
            h.category.toLowerCase().includes(q) ||
            h.description.toLowerCase().includes(q)
          : true
      )
      .map((h) => {
        const stats = computeHabitStreaks(h, logs);
        const lastLog = logs
          .filter((l) => l.habitId === h.id && l.status === 'completed')
          .sort((a, b) => b.logDate.localeCompare(a.logDate))[0];
        return { habit: h, ...stats, lastCompletedDate: lastLog?.logDate };
      })
      .sort((a, b) => {
        if (sortBy === 'created')
          return new Date(b.habit.createdAt).getTime() - new Date(a.habit.createdAt).getTime();
        if (sortBy === 'completion') return b.completionRate - a.completionRate;
        if (sortBy === 'streak') return b.longestStreak - a.longestStreak;
        if (sortBy === 'alphabetical') return a.habit.name.localeCompare(b.habit.name);
        return new Date(b.habit.updatedAt).getTime() - new Date(a.habit.updatedAt).getTime();
      });
  }, [habits, logs, statusFilter, categoryFilter, sortBy, searchQuery]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
              Routine Directory
            </span>
            <h1 className="text-2xl font-bold text-[#F4F7FC] mt-0.5">My Habits</h1>
            <p className="text-xs text-[#A6B1C2] mt-0.5">
              Manage schedules, pause routines without losing history, and review consistency.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateHabit}
            className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Habit</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#778397] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search habits..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              >
                <option value="updated">Recently Updated</option>
                <option value="created">Recently Created</option>
                <option value="completion">Highest Completion</option>
                <option value="streak">Longest Streak</option>
                <option value="alphabetical">Alphabetical</option>
              </select>

              <div className="flex items-center bg-[#101319] border border-[#293A52] rounded-xl p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg cursor-pointer ${
                    viewMode === 'grid' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg cursor-pointer ${
                    viewMode === 'list' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2]'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: 'All Habits' },
                { id: 'active', label: 'Active' },
                { id: 'paused', label: 'Paused' },
                { id: 'completed', label: 'Completed' },
                { id: 'archived', label: 'Archived' },
              ] as Array<{ id: StatusFilter; label: string }>
            ).map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setStatusFilter(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border shrink-0 cursor-pointer ${
                  statusFilter === t.id
                    ? 'bg-[#1677F8] text-white border-[#1677F8]'
                    : 'bg-[#101319] text-[#A6B1C2] border-[#293A52]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {enriched.length === 0 ? (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-12 text-center space-y-3">
            <p className="text-base font-bold text-[#F4F7FC]">No habits match your filters</p>
            <button
              type="button"
              onClick={onCreateHabit}
              className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
            >
              + Create Habit
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enriched.map(({ habit, currentStreak, completionRate, lastCompletedDate }) => (
              <div
                key={habit.id}
                onClick={() => onOpenHabit(habit.id)}
                className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-2xl p-5 cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl">{habit.icon}</span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#F4F7FC] truncate">{habit.name}</h3>
                        <span className="text-[11px] text-[#A6B1C2] block truncate">
                          {habit.category} · {habit.frequency}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                        habit.status === 'active'
                          ? 'bg-[#2DD4BF]/15 text-[#2DD4BF]'
                          : 'bg-slate-700/50 text-[#A6B1C2]'
                      }`}
                    >
                      {habit.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#A6B1C2] flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-[#2DD4BF]" />
                      {currentStreak}d streak
                    </span>
                    <span className="font-bold text-[#3294FF]">{completionRate}% (30d)</span>
                  </div>

                  <div className="text-[11px] text-[#778397]">
                    Last completed: {lastCompletedDate || 'Not yet'}
                  </div>
                </div>

                <div
                  className="flex items-center justify-end gap-1.5 pt-3 border-t border-[#293A52]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onTogglePause(habit.id)}
                    className="p-1.5 rounded-lg hover:bg-[#172235] text-[#A6B1C2] cursor-pointer"
                    title={habit.status === 'paused' ? 'Resume' : 'Pause'}
                  >
                    {habit.status === 'paused' ? (
                      <Play className="w-3.5 h-3.5" />
                    ) : (
                      <Pause className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditHabit(habit)}
                    className="p-1.5 rounded-lg hover:bg-[#172235] text-[#A6B1C2] cursor-pointer"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onArchiveHabit(habit.id)}
                    className="p-1.5 rounded-lg hover:bg-[#172235] text-[#A6B1C2] cursor-pointer"
                    title="Archive"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteHabit(habit.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {enriched.map(({ habit, currentStreak, completionRate }) => (
              <div
                key={habit.id}
                onClick={() => onOpenHabit(habit.id)}
                className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-xl p-4 cursor-pointer flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xl">{habit.icon}</span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#F4F7FC] truncate">{habit.name}</h3>
                    <p className="text-xs text-[#A6B1C2] truncate">
                      {habit.category} · {habit.status}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs shrink-0">
                  <span className="text-[#2DD4BF] font-bold">{currentStreak}d</span>
                  <span className="text-[#3294FF] font-bold">{completionRate}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
