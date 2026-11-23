import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Sparkles,
  Layers,
  Award,
  Clock,
  Filter,
  CheckCircle2,
  AlertCircle,
  ArrowUpDown,
  BookOpen,
} from 'lucide-react';
import {
  Skill,
  SkillStatus,
  SkillSortOption,
  SkillFilterStatus,
} from '../../types/skillMatrix';
import {
  PREDEFINED_CATEGORIES,
  calculateTotalStats,
  filterAndSortSkills,
} from '../../utils/skillUtils';
import { sampleSkills } from '../../data/skillMatrixData';
import { SkillCard } from './skills/SkillCard';
import { SkillDetailWorkspace } from './skills/SkillDetailWorkspace';
import { AddEditSkillModal } from './skills/AddEditSkillModal';
import { DeleteConfirmModal } from './skills/DeleteConfirmModal';

interface SkillMatrixViewProps {
  onSyncWithHome?: (skills: Skill[]) => void;
}

const STORAGE_KEY = 'notutorr_skill_matrix_v1';
const LEGACY_STORAGE_KEY = 'notutorr_user_skills';

export const SkillMatrixView: React.FC<SkillMatrixViewProps> = ({ onSyncWithHome }) => {
  // Load initial skills
  const [skills, setSkills] = useState<Skill[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }

      // Check if user has legacy skills in localStorage
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        if (Array.isArray(parsedLegacy) && parsedLegacy.length > 0) {
          // Check if it's already in new format or convert
          if (parsedLegacy[0]?.phases !== undefined) {
            return parsedLegacy;
          }
        }
      }

      // Default: clean empty state as required by rule 9 ("Your growth starts here.")
      // However, if no skills, return empty array
      return [];
    } catch {
      return [];
    }
  });

  // Active view: List vs Detail Workspace
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null);

  // Search, Filter, Sort, View
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<SkillFilterStatus>('all');
  const [sortBy, setSortBy] = useState<SkillSortOption>('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Modals
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [deleteConfirmConfig, setDeleteConfirmConfig] = useState<{
    isOpen: boolean;
    skillId: string;
    skillName: string;
  }>({
    isOpen: false,
    skillId: '',
    skillName: '',
  });

  // Save to localStorage whenever skills change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
      if (onSyncWithHome) {
        onSyncWithHome(skills);
      }
    } catch (err) {
      console.error('Failed to save skills to localStorage', err);
    }
  }, [skills, onSyncWithHome]);

  // Derive unique categories from existing skills + predefined
  const existingCategories = useMemo(() => {
    const customCats = skills.map((s) => s.category).filter(Boolean);
    return Array.from(new Set([...PREDEFINED_CATEGORIES, ...customCats]));
  }, [skills]);

  // Calculate high-level statistics from real saved records
  const stats = useMemo(() => calculateTotalStats(skills), [skills]);

  // Filtered and sorted skills
  const filteredSkills = useMemo(() => {
    return filterAndSortSkills(skills, searchQuery, selectedCategory, selectedStatus, sortBy);
  }, [skills, searchQuery, selectedCategory, selectedStatus, sortBy]);

  // Active skill for detail view
  const activeSkill = useMemo(() => {
    if (!activeSkillId) return null;
    return skills.find((s) => s.id === activeSkillId) || null;
  }, [skills, activeSkillId]);

  // --- Handlers ---
  const handleSaveSkill = (skillData: Partial<Skill>) => {
    if (editingSkill) {
      // Edit
      setSkills((prev) =>
        prev.map((s) =>
          s.id === editingSkill.id
            ? {
                ...s,
                ...skillData,
                updatedAt: new Date().toISOString(),
              }
            : s
        )
      );
    } else {
      // Create new skill
      const newSkill: Skill = {
        id: `skill-${Date.now()}`,
        name: skillData.name || '',
        description: skillData.description,
        category: skillData.category || 'Academic',
        iconEmoji: skillData.iconEmoji || '🎯',
        currentProficiency: skillData.currentProficiency || 'Beginner',
        targetProficiency: skillData.targetProficiency || 'Mastery',
        learningGoal: skillData.learningGoal,
        startDate: skillData.startDate,
        targetCompletionDate: skillData.targetCompletionDate,
        weeklyPracticeHours: skillData.weeklyPracticeHours,
        notes: skillData.notes,
        status: skillData.status || 'Active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        phases: [],
        practiceSessions: [],
        resources: [],
        journalEntries: [],
        proficiencyHistory: [
          {
            id: `prof-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            toLevel: skillData.currentProficiency || 'Beginner',
            notes: 'Skill initiated.',
          },
        ],
      };
      setSkills((prev) => [newSkill, ...prev]);
    }
    setEditingSkill(null);
  };

  const handleToggleSkillStatus = (skillId: string) => {
    setSkills((prev) =>
      prev.map((s) => {
        if (s.id === skillId) {
          const nextStatus: SkillStatus = s.status === 'Active' ? 'Paused' : 'Active';
          return { ...s, status: nextStatus, updatedAt: new Date().toISOString() };
        }
        return s;
      })
    );
  };

  const handleDeleteSkill = (skillId: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== skillId));
    if (activeSkillId === skillId) {
      setActiveSkillId(null);
    }
  };

  const handleLoadSampleSkills = () => {
    setSkills(sampleSkills);
  };

  // If user is inside an individual skill workspace
  if (activeSkill) {
    return (
      <div className="w-full">
        <SkillDetailWorkspace
          skill={activeSkill}
          onBack={() => setActiveSkillId(null)}
          onUpdateSkill={(updated) => {
            setSkills((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
          }}
          onDeleteSkill={(id) => {
            handleDeleteSkill(id);
            setActiveSkillId(null);
          }}
          onOpenEditSkill={() => {
            setEditingSkill(activeSkill);
            setIsAddEditModalOpen(true);
          }}
        />

        <AddEditSkillModal
          isOpen={isAddEditModalOpen}
          onClose={() => {
            setIsAddEditModalOpen(false);
            setEditingSkill(null);
          }}
          onSave={handleSaveSkill}
          editingSkill={editingSkill}
          existingCategories={existingCategories}
        />
      </div>
    );
  }

  return (
    <div className="w-full pb-16 animate-in fade-in duration-200">
      {/* 1. HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>My Skills</span>
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            Build skills. Track progress. Master what matters.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {skills.length === 0 && (
            <button
              type="button"
              onClick={handleLoadSampleSkills}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
              title="Explore realistic UPSC skill matrices"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Load Sample Skills</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setEditingSkill(null);
              setIsAddEditModalOpen(true);
            }}
            className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs hover:shadow transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add New Skill</span>
          </button>
        </div>
      </div>

      {/* 2. OVERVIEW STATISTICS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Total Skills
            </span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Layers className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">{stats.totalSkills}</div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">User-managed skills</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Active Skills
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-600">{stats.activeSkills}</div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Currently in progress</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Skills Mastered
            </span>
            <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Award className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-purple-600">{stats.masteredSkills}</div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Reached top proficiency</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Total Practice
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-amber-600">{stats.totalPracticeHours}</div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Calculated from logged time</span>
        </div>
      </div>

      {/* 3. SEARCH, FILTERS, SORTS & VIEW CONTROLS */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 mb-6 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills by name, description, or goal..."
              className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 placeholder-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                Clear
              </button>
            )}
          </div>

          {/* Right Controls: Status Filter, Sort By, View Toggle */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-400">Status:</span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as SkillFilterStatus)}
                className="h-8 px-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-hidden cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Paused">Paused</option>
                <option value="Mastered">Mastered</option>
                <option value="Not Started">Not Started</option>
              </select>
            </div>

            {/* Sort Options */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-400">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SkillSortOption)}
                className="h-8 px-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-hidden cursor-pointer"
              >
                <option value="recent">Recently Added</option>
                <option value="alpha">Alphabetical</option>
                <option value="most_practiced">Most Practised</option>
                <option value="highest_progress">Highest Progress</option>
                <option value="lowest_progress">Lowest Progress</option>
                <option value="target_date">Target Date</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/80">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-blue-600 shadow-2xs font-bold'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white text-blue-600 shadow-2xs font-bold'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
                title="List View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100 select-none pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1 text-[11px] rounded-xl font-semibold transition-all cursor-pointer shrink-0 border ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100'
            }`}
          >
            All Categories
          </button>
          {existingCategories.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 text-[11px] rounded-xl font-semibold transition-all cursor-pointer shrink-0 border ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 4. MAIN CONTENT / SKILLS LIST */}
      {skills.length === 0 ? (
        /* Empty State for Brand New User (Rule 9) */
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-100 shadow-xs">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight">
            Your growth starts here.
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1.5 mb-6 leading-relaxed">
            Add your first skill and start building something meaningful. Define custom roadmaps, track practice sessions, and command your proficiency.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingSkill(null);
                setIsAddEditModalOpen(true);
              }}
              className="px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs hover:shadow transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>+ Add Your First Skill</span>
            </button>
            <button
              type="button"
              onClick={handleLoadSampleSkills}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
            >
              Explore Sample Skills
            </button>
          </div>
        </div>
      ) : filteredSkills.length === 0 ? (
        /* Empty search/filter result */
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-800">No skills match your filters</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Try adjusting your search query, status, or category selection.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedStatus('all');
            }}
            className="px-3.5 py-1.5 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-xl border border-blue-200 transition-colors cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        /* Skill Cards Grid / List */
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
              : 'flex flex-col gap-3'
          }
        >
          {filteredSkills.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              onOpen={() => setActiveSkillId(skill.id)}
              onEdit={() => {
                setEditingSkill(skill);
                setIsAddEditModalOpen(true);
              }}
              onToggleStatus={() => handleToggleSkillStatus(skill.id)}
              onDelete={() => {
                setDeleteConfirmConfig({
                  isOpen: true,
                  skillId: skill.id,
                  skillName: skill.name,
                });
              }}
              viewMode={viewMode}
            />
          ))}
        </div>
      )}

      {/* MODALS */}
      <AddEditSkillModal
        isOpen={isAddEditModalOpen}
        onClose={() => {
          setIsAddEditModalOpen(false);
          setEditingSkill(null);
        }}
        onSave={handleSaveSkill}
        editingSkill={editingSkill}
        existingCategories={existingCategories}
      />

      <DeleteConfirmModal
        isOpen={deleteConfirmConfig.isOpen}
        onClose={() =>
          setDeleteConfirmConfig((prev) => ({ ...prev, isOpen: false }))
        }
        onConfirm={() => {
          handleDeleteSkill(deleteConfirmConfig.skillId);
        }}
        title={`Delete "${deleteConfirmConfig.skillName}"?`}
        message="Deleting this skill will permanently remove all associated roadmap phases, milestones, practice logs, resources, and journal entries. This action cannot be undone."
      />
    </div>
  );
};
