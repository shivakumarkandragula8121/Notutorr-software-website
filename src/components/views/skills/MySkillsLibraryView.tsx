import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  MoreVertical,
  FolderOpen,
  Edit2,
  Copy,
  Archive,
  Trash2,
  Clock,
  Layers,
} from 'lucide-react';
import type { SkillItem } from '../../../types/skillsWorkspace';

type FilterTab = 'all' | 'in_progress' | 'not_started' | 'completed' | 'archived';
type SortOption = 'recent' | 'practised' | 'progress' | 'alphabetical';

interface MySkillsLibraryViewProps {
  skills: SkillItem[];
  onCreateSkill: () => void;
  onOpenSkill: (skillId: string) => void;
  onEditSkill: (skill: SkillItem) => void;
  onDuplicateSkill: (skill: SkillItem) => void;
  onArchiveSkill: (skillId: string) => void;
  onDeleteSkill: (skillId: string) => void;
}

export const MySkillsLibraryView: React.FC<MySkillsLibraryViewProps> = ({
  skills,
  onCreateSkill,
  onOpenSkill,
  onEditSkill,
  onDuplicateSkill,
  onArchiveSkill,
  onDeleteSkill,
}) => {
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  const filteredSkills = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return skills
      .filter((s) => {
        if (filterTab === 'archived') return s.isArchived;
        if (s.isArchived) return false;
        if (filterTab === 'in_progress') return s.status === 'in_progress';
        if (filterTab === 'not_started') return s.status === 'not_started';
        if (filterTab === 'completed') return s.status === 'completed';
        return true;
      })
      .filter((s) => {
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'practised') return b.totalPracticeMinutes - a.totalPracticeMinutes;
        if (sortBy === 'progress') return b.progressPercent - a.progressPercent;
        if (sortBy === 'alphabetical') return a.name.localeCompare(b.name);
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [skills, filterTab, sortBy, searchQuery]);

  const filterTabs: Array<{ id: FilterTab; label: string }> = [
    { id: 'all', label: 'All Skills' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'not_started', label: 'Not Started' },
    { id: 'completed', label: 'Completed' },
    { id: 'archived', label: 'Archived' },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#141B26] border border-[#293A52] rounded-2xl p-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
              Capability Library
            </span>
            <h1 className="text-2xl font-bold text-[#F4F7FC] mt-0.5">My Skills</h1>
            <p className="text-xs text-[#A6B1C2] mt-0.5">
              Organize, practise, and track every capability you are building.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateSkill}
            className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Skill</span>
          </button>
        </div>

        {/* Filter, Search, Sort & View Controls */}
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#778397] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skills by name or category..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:border-[#1677F8]"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#F4F7FC] cursor-pointer"
              >
                <option value="recent">Recently Updated</option>
                <option value="practised">Most Practised</option>
                <option value="progress">Highest Progress</option>
                <option value="alphabetical">Alphabetical</option>
              </select>

              <div className="flex items-center bg-[#101319] border border-[#293A52] rounded-xl p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg cursor-pointer ${
                    viewMode === 'grid' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2]'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg cursor-pointer ${
                    viewMode === 'list' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2]'
                  }`}
                  title="List View"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {filterTabs.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setFilterTab(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border shrink-0 cursor-pointer ${
                  filterTab === t.id
                    ? 'bg-[#1677F8] text-white border-[#1677F8]'
                    : 'bg-[#101319] text-[#A6B1C2] border-[#293A52] hover:text-[#F4F7FC]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Empty State or Skill Grid/List */}
        {filteredSkills.length === 0 ? (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-12 text-center space-y-3">
            <Layers className="w-9 h-9 text-[#3294FF] mx-auto opacity-80" />
            <h3 className="text-base font-bold text-[#F4F7FC]">
              You haven&apos;t added any skills yet
            </h3>
            <p className="text-xs text-[#A6B1C2] max-w-md mx-auto">
              Start building your personal development journey. Create a custom skill or adjust your filters.
            </p>
            <button
              type="button"
              onClick={onCreateSkill}
              className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
            >
              + Create New Skill
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSkills.map((skill) => {
              const nextMilestone = skill.milestones.find((m) => !m.isCompleted);
              const hours = (skill.totalPracticeMinutes / 60).toFixed(1);
              return (
                <div
                  key={skill.id}
                  onClick={() => onOpenSkill(skill.id)}
                  className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between gap-4 relative"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-lg shrink-0">
                          {skill.icon}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#F4F7FC] truncate">
                            {skill.name}
                          </h3>
                          <span className="text-[11px] text-[#A6B1C2] truncate block">
                            {skill.category}
                          </span>
                        </div>
                      </div>

                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() =>
                            setMenuOpenId(menuOpenId === skill.id ? null : skill.id)
                          }
                          className="w-7 h-7 rounded-lg hover:bg-[#172235] text-[#A6B1C2] flex items-center justify-center cursor-pointer"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {menuOpenId === skill.id && (
                          <div className="absolute right-0 top-8 w-40 bg-[#101319] border border-[#293A52] rounded-xl shadow-xl py-1 z-20">
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                onOpenSkill(skill.id);
                              }}
                              className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                            >
                              <FolderOpen className="w-3.5 h-3.5" />
                              <span>Open Skill</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                onEditSkill(skill);
                              }}
                              className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Edit Skill</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                onDuplicateSkill(skill);
                              }}
                              className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>Duplicate Skill</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                onArchiveSkill(skill.id);
                              }}
                              className="w-full px-3 py-1.5 text-left text-xs text-[#F4F7FC] hover:bg-[#172235] flex items-center gap-2 cursor-pointer"
                            >
                              <Archive className="w-3.5 h-3.5" />
                              <span>{skill.isArchived ? 'Unarchive' : 'Archive Skill'}</span>
                            </button>
                            <div className="h-px bg-[#293A52] my-1" />
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                onDeleteSkill(skill.id);
                              }}
                              className="w-full px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-rose-500/15 flex items-center gap-2 cursor-pointer font-semibold"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Skill</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-[#1677F8]/15 text-[#3294FF] font-semibold">
                        {skill.currentLevel}
                      </span>
                      <span className="text-[#A6B1C2] flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {hours}h
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#A6B1C2]">Completion</span>
                        <span className="font-bold text-[#F4F7FC]">{skill.progressPercent}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#101319] overflow-hidden">
                        <div
                          className="h-full bg-[#1677F8] rounded-full"
                          style={{ width: `${skill.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-[11px] text-[#778397] space-y-0.5">
                      <div className="truncate">
                        Next: {nextMilestone ? nextMilestone.stageTitle : 'All milestones done'}
                      </div>
                      <div>
                        Last practised:{' '}
                        {skill.lastPracticedAt
                          ? new Date(skill.lastPracticedAt).toLocaleDateString()
                          : 'Not yet'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenSkill(skill.id);
                    }}
                    className="w-full py-2 rounded-xl bg-[#172235] hover:bg-[#1677F8] text-xs font-bold text-[#F4F7FC] transition-colors cursor-pointer"
                  >
                    Continue Learning
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredSkills.map((skill) => {
              const hours = (skill.totalPracticeMinutes / 60).toFixed(1);
              return (
                <div
                  key={skill.id}
                  onClick={() => onOpenSkill(skill.id)}
                  className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-2xl p-4 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-lg shrink-0">
                      {skill.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#F4F7FC] truncate">{skill.name}</h3>
                      <p className="text-xs text-[#A6B1C2] truncate">
                        {skill.category} · {skill.currentLevel} · {hours}h practised
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <div className="w-28 h-1.5 rounded-full bg-[#101319] overflow-hidden">
                      <div
                        className="h-full bg-[#1677F8]"
                        style={{ width: `${skill.progressPercent}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[#F4F7FC] w-9 text-right">
                      {skill.progressPercent}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenSkill(skill.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
                    >
                      Open
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
