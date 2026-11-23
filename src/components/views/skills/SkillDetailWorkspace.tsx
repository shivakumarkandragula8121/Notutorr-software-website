import React, { useState } from 'react';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Plus,
  Clock,
  CheckCircle2,
  Circle,
  Calendar,
  Layers,
  Award,
  Bookmark,
  BookOpen,
  BarChart3,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  AlertCircle,
  Play,
  Pause,
  Check,
} from 'lucide-react';
import {
  Skill,
  RoadmapPhase,
  Milestone,
  PracticeSession,
  SkillResource,
  SkillJournalEntry,
  ProficiencyLevel,
  SkillStatus,
  ResourceType,
} from '../../../types/skillMatrix';
import {
  PROFICIENCY_LEVELS,
  getCategoryEmoji,
  getProficiencyBadge,
  getStatusBadge,
  calculateSkillProgress,
  calculateSkillPracticeMinutes,
  formatPracticeDuration,
  getMilestoneCounts,
} from '../../../utils/skillUtils';
import { AddEditPhaseModal } from './AddEditPhaseModal';
import { AddEditMilestoneModal } from './AddEditMilestoneModal';
import { LogPracticeModal } from './LogPracticeModal';
import { AddEditResourceModal } from './AddEditResourceModal';
import { AddEditJournalModal } from './AddEditJournalModal';
import { ChangeProficiencyModal } from './ChangeProficiencyModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface SkillDetailWorkspaceProps {
  skill: Skill;
  onBack: () => void;
  onUpdateSkill: (updatedSkill: Skill) => void;
  onDeleteSkill: (skillId: string) => void;
  onOpenEditSkill: () => void;
}

type WorkspaceTab =
  | 'overview'
  | 'roadmap'
  | 'practice'
  | 'resources'
  | 'journal'
  | 'analytics';

export const SkillDetailWorkspace: React.FC<SkillDetailWorkspaceProps> = ({
  skill,
  onBack,
  onUpdateSkill,
  onDeleteSkill,
  onOpenEditSkill,
}) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('roadmap');

  // Modals state
  const [isProficiencyModalOpen, setIsProficiencyModalOpen] = useState(false);

  // Phase modal
  const [isPhaseModalOpen, setIsPhaseModalOpen] = useState(false);
  const [editingPhase, setEditingPhase] = useState<RoadmapPhase | null>(null);

  // Milestone modal
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [activePhaseForMilestone, setActivePhaseForMilestone] = useState<RoadmapPhase | null>(null);
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);

  // Practice modal
  const [isPracticeModalOpen, setIsPracticeModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<PracticeSession | null>(null);

  // Resource modal
  const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<SkillResource | null>(null);
  const [selectedResourceTypeFilter, setSelectedResourceTypeFilter] = useState<string>('all');

  // Journal modal
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [editingJournal, setEditingJournal] = useState<SkillJournalEntry | null>(null);

  // Delete confirm modal
  const [deleteConfirmConfig, setDeleteConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const progress = calculateSkillProgress(skill);
  const totalPracticeMinutes = calculateSkillPracticeMinutes(skill);
  const formattedPracticeTime = formatPracticeDuration(totalPracticeMinutes);
  const { total: totalMilestones, completed: completedMilestones, remaining: remainingMilestones } =
    getMilestoneCounts(skill);

  const emoji = getCategoryEmoji(skill.category, skill.iconEmoji);
  const currentProfBadge = getProficiencyBadge(skill.currentProficiency);
  const targetProfBadge = getProficiencyBadge(skill.targetProficiency);
  const statusBadge = getStatusBadge(skill.status);

  // --- Handlers: Status & Proficiency ---
  const handleStatusChange = (newStatus: SkillStatus) => {
    onUpdateSkill({
      ...skill,
      status: newStatus,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleProficiencyUpdate = (newLevel: ProficiencyLevel, notes?: string) => {
    const today = new Date().toISOString().split('T')[0];
    const newLog = {
      id: `prof-${Date.now()}`,
      date: today,
      fromLevel: skill.currentProficiency,
      toLevel: newLevel,
      notes,
    };

    onUpdateSkill({
      ...skill,
      currentProficiency: newLevel,
      updatedAt: new Date().toISOString(),
      proficiencyHistory: [newLog, ...(skill.proficiencyHistory || [])],
    });
  };

  // --- Handlers: Phases & Milestones ---
  const handleSavePhase = (title: string) => {
    if (editingPhase) {
      const updatedPhases = (skill.phases || []).map((p) =>
        p.id === editingPhase.id ? { ...p, title } : p
      );
      onUpdateSkill({ ...skill, phases: updatedPhases, updatedAt: new Date().toISOString() });
    } else {
      const newPhase: RoadmapPhase = {
        id: `phase-${Date.now()}`,
        title,
        order: (skill.phases?.length || 0) + 1,
        milestones: [],
      };
      onUpdateSkill({
        ...skill,
        phases: [...(skill.phases || []), newPhase],
        updatedAt: new Date().toISOString(),
      });
    }
    setEditingPhase(null);
  };

  const handleDeletePhase = (phaseId: string) => {
    setDeleteConfirmConfig({
      isOpen: true,
      title: 'Delete Learning Phase?',
      message: 'Are you sure you want to delete this phase? All milestones under this phase will also be removed.',
      onConfirm: () => {
        const filtered = (skill.phases || []).filter((p) => p.id !== phaseId);
        onUpdateSkill({ ...skill, phases: filtered, updatedAt: new Date().toISOString() });
      },
    });
  };

  const handleMovePhase = (phaseIndex: number, direction: 'up' | 'down') => {
    const phases = [...(skill.phases || [])];
    const targetIndex = direction === 'up' ? phaseIndex - 1 : phaseIndex + 1;
    if (targetIndex < 0 || targetIndex >= phases.length) return;

    const temp = phases[phaseIndex];
    phases[phaseIndex] = phases[targetIndex];
    phases[targetIndex] = temp;

    // re-order
    phases.forEach((p, idx) => {
      p.order = idx + 1;
    });

    onUpdateSkill({ ...skill, phases, updatedAt: new Date().toISOString() });
  };

  const handleSaveMilestone = (data: Partial<Milestone>) => {
    if (!activePhaseForMilestone) return;

    if (editingMilestone) {
      const updatedPhases = (skill.phases || []).map((phase) => {
        if (phase.id === activePhaseForMilestone.id) {
          return {
            ...phase,
            milestones: (phase.milestones || []).map((m) =>
              m.id === editingMilestone.id ? { ...m, ...data } : m
            ),
          };
        }
        return phase;
      });
      onUpdateSkill({ ...skill, phases: updatedPhases, updatedAt: new Date().toISOString() });
    } else {
      const newM: Milestone = {
        id: `m-${Date.now()}`,
        title: data.title || '',
        description: data.description,
        targetDate: data.targetDate,
        completed: false,
        notes: data.notes,
      };

      const updatedPhases = (skill.phases || []).map((phase) => {
        if (phase.id === activePhaseForMilestone.id) {
          return {
            ...phase,
            milestones: [...(phase.milestones || []), newM],
          };
        }
        return phase;
      });
      onUpdateSkill({ ...skill, phases: updatedPhases, updatedAt: new Date().toISOString() });
    }

    setEditingMilestone(null);
    setActivePhaseForMilestone(null);
  };

  const handleToggleMilestone = (phaseId: string, milestoneId: string) => {
    const updatedPhases = (skill.phases || []).map((phase) => {
      if (phase.id === phaseId) {
        return {
          ...phase,
          milestones: (phase.milestones || []).map((m) => {
            if (m.id === milestoneId) {
              const nextCompleted = !m.completed;
              return {
                ...m,
                completed: nextCompleted,
                completedDate: nextCompleted
                  ? new Date().toISOString().split('T')[0]
                  : undefined,
              };
            }
            return m;
          }),
        };
      }
      return phase;
    });

    onUpdateSkill({ ...skill, phases: updatedPhases, updatedAt: new Date().toISOString() });
  };

  const handleDeleteMilestone = (phaseId: string, milestoneId: string) => {
    setDeleteConfirmConfig({
      isOpen: true,
      title: 'Delete Milestone?',
      message: 'Are you sure you want to delete this milestone from your roadmap?',
      onConfirm: () => {
        const updatedPhases = (skill.phases || []).map((phase) => {
          if (phase.id === phaseId) {
            return {
              ...phase,
              milestones: (phase.milestones || []).filter((m) => m.id !== milestoneId),
            };
          }
          return phase;
        });
        onUpdateSkill({ ...skill, phases: updatedPhases, updatedAt: new Date().toISOString() });
      },
    });
  };

  // --- Handlers: Practice Sessions ---
  const handleSavePractice = (data: Partial<PracticeSession>) => {
    if (editingSession) {
      const updated = (skill.practiceSessions || []).map((s) =>
        s.id === editingSession.id ? { ...s, ...data } : s
      );
      onUpdateSkill({ ...skill, practiceSessions: updated, updatedAt: new Date().toISOString() });
    } else {
      const newSess: PracticeSession = {
        id: `sess-${Date.now()}`,
        date: data.date || new Date().toISOString().split('T')[0],
        durationMinutes: data.durationMinutes || 60,
        activity: data.activity || '',
        whatILearned: data.whatILearned,
        personalObservations: data.personalObservations,
        notes: data.notes,
        createdAt: new Date().toISOString(),
      };
      onUpdateSkill({
        ...skill,
        practiceSessions: [newSess, ...(skill.practiceSessions || [])],
        updatedAt: new Date().toISOString(),
      });
    }
    setEditingSession(null);
  };

  const handleDeletePractice = (sessionId: string) => {
    setDeleteConfirmConfig({
      isOpen: true,
      title: 'Delete Practice Session?',
      message: 'Are you sure you want to delete this practice log? Your total practice time will update accordingly.',
      onConfirm: () => {
        const filtered = (skill.practiceSessions || []).filter((s) => s.id !== sessionId);
        onUpdateSkill({ ...skill, practiceSessions: filtered, updatedAt: new Date().toISOString() });
      },
    });
  };

  // --- Handlers: Resources ---
  const handleSaveResource = (data: Partial<SkillResource>) => {
    if (editingResource) {
      const updated = (skill.resources || []).map((r) =>
        r.id === editingResource.id ? { ...r, ...data } : r
      );
      onUpdateSkill({ ...skill, resources: updated, updatedAt: new Date().toISOString() });
    } else {
      const newRes: SkillResource = {
        id: `res-${Date.now()}`,
        title: data.title || '',
        type: data.type || 'Websites',
        url: data.url,
        description: data.description,
        notes: data.notes,
        createdAt: new Date().toISOString(),
      };
      onUpdateSkill({
        ...skill,
        resources: [newRes, ...(skill.resources || [])],
        updatedAt: new Date().toISOString(),
      });
    }
    setEditingResource(null);
  };

  const handleDeleteResource = (resourceId: string) => {
    setDeleteConfirmConfig({
      isOpen: true,
      title: 'Delete Resource?',
      message: 'Are you sure you want to remove this learning resource?',
      onConfirm: () => {
        const filtered = (skill.resources || []).filter((r) => r.id !== resourceId);
        onUpdateSkill({ ...skill, resources: filtered, updatedAt: new Date().toISOString() });
      },
    });
  };

  // --- Handlers: Journal ---
  const handleSaveJournal = (data: Partial<SkillJournalEntry>) => {
    if (editingJournal) {
      const updated = (skill.journalEntries || []).map((j) =>
        j.id === editingJournal.id ? { ...j, ...data } : j
      );
      onUpdateSkill({ ...skill, journalEntries: updated, updatedAt: new Date().toISOString() });
    } else {
      const newEntry: SkillJournalEntry = {
        id: `j-${Date.now()}`,
        title: data.title || '',
        date: data.date || new Date().toISOString().split('T')[0],
        learned: data.learned,
        difficulties: data.difficulties,
        improvements: data.improvements,
        achievements: data.achievements,
        nextSteps: data.nextSteps,
        content: data.content || '',
        createdAt: new Date().toISOString(),
      };
      onUpdateSkill({
        ...skill,
        journalEntries: [newEntry, ...(skill.journalEntries || [])],
        updatedAt: new Date().toISOString(),
      });
    }
    setEditingJournal(null);
  };

  const handleDeleteJournal = (journalId: string) => {
    setDeleteConfirmConfig({
      isOpen: true,
      title: 'Delete Journal Entry?',
      message: 'Are you sure you want to delete this reflection note?',
      onConfirm: () => {
        const filtered = (skill.journalEntries || []).filter((j) => j.id !== journalId);
        onUpdateSkill({ ...skill, journalEntries: filtered, updatedAt: new Date().toISOString() });
      },
    });
  };

  // --- Handler: Delete Entire Skill ---
  const handleTriggerDeleteSkill = () => {
    setDeleteConfirmConfig({
      isOpen: true,
      title: `Delete "${skill.name}"?`,
      message:
        'Deleting this skill will permanently remove all associated roadmap phases, milestones, practice logs, resources, and journal entries. This action cannot be undone.',
      onConfirm: () => {
        onDeleteSkill(skill.id);
      },
    });
  };

  return (
    <div className="w-full pb-16 animate-in fade-in duration-200">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200/80">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to My Skills</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Status selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400 font-medium">Status:</span>
            <select
              value={skill.status}
              onChange={(e) => handleStatusChange(e.target.value as SkillStatus)}
              className="h-8 px-2.5 text-xs font-bold rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-hidden cursor-pointer"
            >
              <option value="Active">Active</option>
              <option value="Not Started">Not Started</option>
              <option value="Paused">Paused</option>
              <option value="Mastered">Mastered</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenEditSkill}
            className="h-8 px-3 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5 text-slate-500" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={handleTriggerDeleteSkill}
            className="h-8 px-3 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Hero Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-3xl shrink-0 shadow-xs">
              {emoji}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  {skill.category}
                </span>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1.5 ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`} />
                  {skill.status}
                </span>
              </div>

              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                {skill.name}
              </h1>

              {skill.description && (
                <p className="text-xs md:text-sm text-slate-600 max-w-3xl leading-relaxed">
                  {skill.description}
                </p>
              )}
            </div>
          </div>

          {/* Quick Stats Pill */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:border-l md:border-slate-100 md:pl-6 shrink-0">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Proficiency
              </span>
              <span className="text-xs font-bold text-slate-800 block mt-1">
                {skill.currentProficiency}
              </span>
              <span className="text-[10px] text-slate-500 block">Goal: {skill.targetProficiency}</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Progress
              </span>
              <span className="text-xs font-bold text-blue-600 block mt-1">
                {progress}%
              </span>
              <span className="text-[10px] text-slate-500 block">
                {completedMilestones}/{totalMilestones} done
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Practice
              </span>
              <span className="text-xs font-bold text-slate-800 block mt-1">
                {formattedPracticeTime}
              </span>
              <span className="text-[10px] text-slate-500 block">
                {skill.practiceSessions?.length || 0} sessions
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Target Date
              </span>
              <span className="text-xs font-bold text-slate-800 block mt-1 truncate">
                {skill.targetCompletionDate || 'Not set'}
              </span>
              <span className="text-[10px] text-slate-500 block">
                {skill.weeklyPracticeHours ? `${skill.weeklyPracticeHours}h/wk target` : 'Self-paced'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-1 border-b border-slate-200 mb-6 overflow-x-auto select-none">
        <button
          type="button"
          onClick={() => setActiveTab('roadmap')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-colors cursor-pointer flex items-center gap-2 shrink-0 border-b-2 -mb-px ${
            activeTab === 'roadmap'
              ? 'border-blue-600 text-blue-600 bg-blue-50/40'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Learning Roadmap</span>
          <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded-full font-semibold">
            {completedMilestones}/{totalMilestones}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('practice')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-colors cursor-pointer flex items-center gap-2 shrink-0 border-b-2 -mb-px ${
            activeTab === 'practice'
              ? 'border-blue-600 text-blue-600 bg-blue-50/40'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Practice Log</span>
          <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded-full font-semibold">
            {skill.practiceSessions?.length || 0}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-colors cursor-pointer flex items-center gap-2 shrink-0 border-b-2 -mb-px ${
            activeTab === 'overview'
              ? 'border-blue-600 text-blue-600 bg-blue-50/40'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Proficiency &amp; Goals</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('resources')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-colors cursor-pointer flex items-center gap-2 shrink-0 border-b-2 -mb-px ${
            activeTab === 'resources'
              ? 'border-blue-600 text-blue-600 bg-blue-50/40'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>Resources</span>
          <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded-full font-semibold">
            {skill.resources?.length || 0}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('journal')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-colors cursor-pointer flex items-center gap-2 shrink-0 border-b-2 -mb-px ${
            activeTab === 'journal'
              ? 'border-blue-600 text-blue-600 bg-blue-50/40'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Skill Journal</span>
          <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded-full font-semibold">
            {skill.journalEntries?.length || 0}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-colors cursor-pointer flex items-center gap-2 shrink-0 border-b-2 -mb-px ${
            activeTab === 'analytics'
              ? 'border-blue-600 text-blue-600 bg-blue-50/40'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Analytics</span>
        </button>
      </div>

      {/* TAB 1: LEARNING ROADMAP */}
      {activeTab === 'roadmap' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Roadmap Progress</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {completedMilestones} of {totalMilestones} milestones completed ({progress}%)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingPhase(null);
                  setIsPhaseModalOpen(true);
                }}
                className="px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Phase</span>
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Phases list */}
          {(!skill.phases || skill.phases.length === 0) ? (
            <div className="text-center py-12 px-4 bg-white rounded-2xl border border-slate-200">
              <Layers className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-900">
                You haven&apos;t created a learning roadmap yet.
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                Break this skill into self-paced phases and actionable milestones. You are in total control.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingPhase(null);
                  setIsPhaseModalOpen(true);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add First Milestone / Phase</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {skill.phases.map((phase, pIndex) => (
                <div
                  key={phase.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs"
                >
                  {/* Phase Header */}
                  <div className="px-5 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0">
                        {pIndex + 1}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">{phase.title}</h3>
                      <span className="text-[11px] text-slate-400 font-medium">
                        ({(phase.milestones || []).filter((m) => m.completed).length}/
                        {(phase.milestones || []).length})
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleMovePhase(pIndex, 'up')}
                        disabled={pIndex === 0}
                        className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 disabled:opacity-30 disabled:hover:bg-transparent flex items-center justify-center transition-colors cursor-pointer"
                        title="Move Phase Up"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMovePhase(pIndex, 'down')}
                        disabled={pIndex === skill.phases.length - 1}
                        className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 disabled:opacity-30 disabled:hover:bg-transparent flex items-center justify-center transition-colors cursor-pointer"
                        title="Move Phase Down"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPhase(phase);
                          setIsPhaseModalOpen(true);
                        }}
                        className="px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePhase(phase.id)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActivePhaseForMilestone(phase);
                          setEditingMilestone(null);
                          setIsMilestoneModalOpen(true);
                        }}
                        className="px-3 py-1 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Milestone</span>
                      </button>
                    </div>
                  </div>

                  {/* Milestones in this phase */}
                  <div className="divide-y divide-slate-100">
                    {(!phase.milestones || phase.milestones.length === 0) ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        No milestones added to this phase yet.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setActivePhaseForMilestone(phase);
                            setEditingMilestone(null);
                            setIsMilestoneModalOpen(true);
                          }}
                          className="font-bold text-blue-600 hover:underline cursor-pointer"
                        >
                          + Add milestone
                        </button>
                      </div>
                    ) : (
                      phase.milestones.map((m) => (
                        <div
                          key={m.id}
                          className="p-4 hover:bg-slate-50/70 transition-colors flex items-start justify-between gap-3 group"
                        >
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() => handleToggleMilestone(phase.id, m.id)}
                              className="mt-0.5 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer shrink-0"
                              aria-label={m.completed ? 'Mark incomplete' : 'Mark complete'}
                            >
                              {m.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-50" />
                              ) : (
                                <Circle className="w-5 h-5 text-slate-300 hover:text-slate-400" />
                              )}
                            </button>

                            <div className="flex-1 min-w-0">
                              <h4
                                className={`text-xs font-bold text-slate-900 transition-all ${
                                  m.completed ? 'line-through text-slate-400 font-normal' : ''
                                }`}
                              >
                                {m.title}
                              </h4>
                              {m.description && (
                                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                                  {m.description}
                                </p>
                              )}
                              <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-400 flex-wrap">
                                {m.targetDate && (
                                  <span className="flex items-center gap-1 font-medium text-slate-500">
                                    <Calendar className="w-3 h-3 text-slate-400" />
                                    Target: {m.targetDate}
                                  </span>
                                )}
                                {m.completed && m.completedDate && (
                                  <span className="text-emerald-600 font-semibold">
                                    Done on {m.completedDate}
                                  </span>
                                )}
                                {m.notes && (
                                  <span className="italic bg-slate-100 px-1.5 py-0.2 rounded text-slate-500">
                                    {m.notes}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => {
                                setActivePhaseForMilestone(phase);
                                setEditingMilestone(m);
                                setIsMilestoneModalOpen(true);
                              }}
                              className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                              title="Edit Milestone"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMilestone(phase.id, m.id)}
                              className="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                              title="Delete Milestone"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PRACTICE TRACKER */}
      {activeTab === 'practice' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Practice Log</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Total Practice Time: <span className="font-bold text-slate-800">{formattedPracticeTime}</span> (
                {skill.practiceSessions?.length || 0} recorded sessions)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingSession(null);
                setIsPracticeModalOpen(true);
              }}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Log Practice Session</span>
            </button>
          </div>

          {(!skill.practiceSessions || skill.practiceSessions.length === 0) ? (
            <div className="text-center py-12 px-4 bg-white rounded-2xl border border-slate-200">
              <Clock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-900">
                Your practice history will appear here.
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                Record your practice sessions, time spent, and what you learned. All analytics are calculated from your real entries.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingSession(null);
                  setIsPracticeModalOpen(true);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Log Practice</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {skill.practiceSessions.map((session) => (
                <div
                  key={session.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">
                        {formatPracticeDuration(session.durationMinutes)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-xs font-bold text-slate-900">{session.activity}</h4>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {session.date}
                          </span>
                        </div>

                        {session.whatILearned && (
                          <div className="mt-1 text-xs text-slate-700">
                            <span className="font-semibold text-slate-900">Learned: </span>
                            {session.whatILearned}
                          </div>
                        )}

                        {session.personalObservations && (
                          <div className="mt-1 text-xs text-slate-600 italic">
                            <span className="font-semibold text-slate-700 not-italic">Observations: </span>
                            {session.personalObservations}
                          </div>
                        )}

                        {session.notes && (
                          <div className="mt-1 text-[11px] text-slate-500">
                            <span className="font-semibold">Notes: </span>
                            {session.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSession(session);
                          setIsPracticeModalOpen(true);
                        }}
                        className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                        title="Edit Session"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePractice(session.id)}
                        className="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                        title="Delete Session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: OVERVIEW & PROFICIENCY */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Proficiency Stepper */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Proficiency Level</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  100% user-controlled. Manually update your command level as you progress.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsProficiencyModalOpen(true)}
                className="px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer"
              >
                Update Proficiency
              </button>
            </div>

            {/* Stepper bar */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2">
              {PROFICIENCY_LEVELS.map((lvl, index) => {
                const isCurrent = skill.currentProficiency === lvl;
                const isTarget = skill.targetProficiency === lvl;
                const currentIndex = PROFICIENCY_LEVELS.indexOf(skill.currentProficiency);
                const isPast = index < currentIndex;

                return (
                  <div
                    key={lvl}
                    onClick={() => handleProficiencyUpdate(lvl)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isCurrent
                        ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-100 shadow-xs'
                        : isPast
                        ? 'border-slate-200 bg-slate-50/70 hover:bg-slate-100'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-slate-400">Step {index + 1}</span>
                      {isCurrent ? (
                        <span className="text-[9px] font-black uppercase tracking-wider text-blue-700 bg-blue-100 px-1.5 py-0.2 rounded-full">
                          Current
                        </span>
                      ) : isTarget ? (
                        <span className="text-[9px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.2 rounded-full">
                          Target
                        </span>
                      ) : null}
                    </div>
                    <div className="text-xs font-bold text-slate-900">{lvl}</div>
                  </div>
                );
              })}
            </div>

            {/* Proficiency History Log */}
            {skill.proficiencyHistory && skill.proficiencyHistory.length > 0 && (
              <div className="mt-6 pt-4 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Proficiency Change History
                </span>
                <div className="space-y-2">
                  {skill.proficiencyHistory.map((log) => (
                    <div
                      key={log.id}
                      className="text-xs text-slate-600 flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">{log.toLevel}</span>
                        {log.fromLevel && (
                          <span className="text-[10px] text-slate-400">
                            (was {log.fromLevel})
                          </span>
                        )}
                        {log.notes && <span className="text-slate-500 italic">— {log.notes}</span>}
                      </div>
                      <span className="text-[10px] text-slate-400">{log.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Goal & Strategy Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Learning Strategy &amp; Goals</h3>

            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Primary Goal
              </span>
              <p className="text-xs text-slate-700 leading-relaxed">
                {skill.learningGoal || 'No learning goal defined yet.'}
              </p>
            </div>

            {skill.notes && (
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Notes &amp; Strategy
                </span>
                <p className="text-xs text-slate-700 leading-relaxed">{skill.notes}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Start Date</span>
                <span className="font-semibold text-slate-800">{skill.startDate || 'Not specified'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Target Date</span>
                <span className="font-semibold text-slate-800">
                  {skill.targetCompletionDate || 'Not specified'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Weekly Target</span>
                <span className="font-semibold text-slate-800">
                  {skill.weeklyPracticeHours ? `${skill.weeklyPracticeHours} hours/week` : 'Flexible'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: RESOURCES */}
      {activeTab === 'resources' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Learning Resources</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Saved books, articles, video tutorials, and documentation for this skill.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingResource(null);
                setIsResourceModalOpen(true);
              }}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add Resource</span>
            </button>
          </div>

          {/* Type filter pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setSelectedResourceTypeFilter('all')}
              className={`px-2.5 py-1 text-xs rounded-xl font-semibold border transition-colors cursor-pointer ${
                selectedResourceTypeFilter === 'all'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              All Types
            </button>
            {['Books', 'Websites', 'YouTube videos', 'Online courses', 'Documents', 'Other links'].map(
              (t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setSelectedResourceTypeFilter(t)}
                  className={`px-2.5 py-1 text-xs rounded-xl font-semibold border transition-colors cursor-pointer ${
                    selectedResourceTypeFilter === t
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {t}
                </button>
              )
            )}
          </div>

          {/* Resources list */}
          {(!skill.resources || skill.resources.length === 0) ? (
            <div className="text-center py-12 px-4 bg-white rounded-2xl border border-slate-200">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-900">No learning resources added yet.</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                Bookmark textbooks, reference papers, mock platforms, or videos you use to practice.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingResource(null);
                  setIsResourceModalOpen(true);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Resource</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {skill.resources
                .filter(
                  (r) => selectedResourceTypeFilter === 'all' || r.type === selectedResourceTypeFilter
                )
                .map((res) => (
                  <div
                    key={res.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-slate-300 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                          {res.type}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingResource(res);
                              setIsResourceModalOpen(true);
                            }}
                            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                            title="Edit Resource"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteResource(res.id)}
                            className="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                            title="Delete Resource"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 mt-2">{res.title}</h4>

                      {res.description && (
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          {res.description}
                        </p>
                      )}

                      {res.notes && (
                        <p className="text-[10px] text-slate-400 italic mt-1.5">Note: {res.notes}</p>
                      )}
                    </div>

                    {res.url && (
                      <div className="mt-3 pt-2.5 border-t border-slate-100">
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
                        >
                          <span>Visit Resource</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: SKILL JOURNAL */}
      {activeTab === 'journal' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Skill Reflection Journal</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Personal notes on what you learned, obstacles faced, and next action items.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingJournal(null);
                setIsJournalModalOpen(true);
              }}
              className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>New Journal Entry</span>
            </button>
          </div>

          {(!skill.journalEntries || skill.journalEntries.length === 0) ? (
            <div className="text-center py-12 px-4 bg-white rounded-2xl border border-slate-200">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-900">No journal reflections logged yet.</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                Reflect on your breakthroughs, mistakes, and learning journey.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingJournal(null);
                  setIsJournalModalOpen(true);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Write First Entry</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {skill.journalEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md">
                          {entry.date}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">{entry.title}</h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingJournal(entry);
                          setIsJournalModalOpen(true);
                        }}
                        className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                        title="Edit Entry"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteJournal(entry.id)}
                        className="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                        title="Delete Entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 mt-2.5 leading-relaxed whitespace-pre-wrap">
                    {entry.content}
                  </p>

                  {(entry.learned ||
                    entry.difficulties ||
                    entry.improvements ||
                    entry.achievements ||
                    entry.nextSteps) && (
                    <div className="mt-3.5 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {entry.learned && (
                        <div className="p-2 bg-emerald-50/60 rounded-lg text-emerald-900 border border-emerald-100">
                          <span className="font-bold text-[10px] uppercase block text-emerald-700">
                            Learned
                          </span>
                          {entry.learned}
                        </div>
                      )}
                      {entry.difficulties && (
                        <div className="p-2 bg-rose-50/60 rounded-lg text-rose-900 border border-rose-100">
                          <span className="font-bold text-[10px] uppercase block text-rose-700">
                            Difficulties
                          </span>
                          {entry.difficulties}
                        </div>
                      )}
                      {entry.improvements && (
                        <div className="p-2 bg-blue-50/60 rounded-lg text-blue-900 border border-blue-100">
                          <span className="font-bold text-[10px] uppercase block text-blue-700">
                            To Improve
                          </span>
                          {entry.improvements}
                        </div>
                      )}
                      {entry.nextSteps && (
                        <div className="p-2 bg-purple-50/60 rounded-lg text-purple-900 border border-purple-100">
                          <span className="font-bold text-[10px] uppercase block text-purple-700">
                            Next Steps
                          </span>
                          {entry.nextSteps}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: SKILL ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <h2 className="text-sm font-bold text-slate-900">Skill Analytics</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Strictly calculated from your actual roadmap and practice logs.
            </p>
          </div>

          {/* 4 Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Practice
              </span>
              <span className="text-xl font-black text-slate-900 mt-1 block">
                {formattedPracticeTime}
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                Across {skill.practiceSessions?.length || 0} sessions
              </span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Completed Milestones
              </span>
              <span className="text-xl font-black text-emerald-600 mt-1 block">
                {completedMilestones}
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                {remainingMilestones} remaining
              </span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Current Command
              </span>
              <span className="text-base font-black text-blue-600 mt-1 block truncate">
                {skill.currentProficiency}
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                Target: {skill.targetProficiency}
              </span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Roadmap Completion
              </span>
              <span className="text-xl font-black text-purple-600 mt-1 block">
                {progress}%
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                {totalMilestones} total targets
              </span>
            </div>
          </div>

          {/* Practice Session Breakdown */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-2">Practice Session History</h3>
            {(!skill.practiceSessions || skill.practiceSessions.length === 0) ? (
              <p className="text-xs text-slate-400 italic">No practice logged yet.</p>
            ) : (
              <div className="space-y-2 mt-3">
                {skill.practiceSessions.slice(0, 7).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div>
                      <span className="font-bold text-slate-800">{s.activity}</span>
                      <span className="text-slate-400 text-[11px] block">{s.date}</span>
                    </div>
                    <span className="font-bold text-blue-700 bg-blue-100/70 px-2.5 py-1 rounded-lg">
                      {formatPracticeDuration(s.durationMinutes)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODALS */}
      <ChangeProficiencyModal
        isOpen={isProficiencyModalOpen}
        onClose={() => setIsProficiencyModalOpen(false)}
        onSave={handleProficiencyUpdate}
        currentLevel={skill.currentProficiency}
        skillName={skill.name}
      />

      <AddEditPhaseModal
        isOpen={isPhaseModalOpen}
        onClose={() => {
          setIsPhaseModalOpen(false);
          setEditingPhase(null);
        }}
        onSave={handleSavePhase}
        editingPhase={editingPhase}
      />

      <AddEditMilestoneModal
        isOpen={isMilestoneModalOpen}
        onClose={() => {
          setIsMilestoneModalOpen(false);
          setEditingMilestone(null);
          setActivePhaseForMilestone(null);
        }}
        onSave={handleSaveMilestone}
        editingMilestone={editingMilestone}
        phaseTitle={activePhaseForMilestone?.title}
      />

      <LogPracticeModal
        isOpen={isPracticeModalOpen}
        onClose={() => {
          setIsPracticeModalOpen(false);
          setEditingSession(null);
        }}
        onSave={handleSavePractice}
        editingSession={editingSession}
        skillName={skill.name}
      />

      <AddEditResourceModal
        isOpen={isResourceModalOpen}
        onClose={() => {
          setIsResourceModalOpen(false);
          setEditingResource(null);
        }}
        onSave={handleSaveResource}
        editingResource={editingResource}
        skillName={skill.name}
      />

      <AddEditJournalModal
        isOpen={isJournalModalOpen}
        onClose={() => {
          setIsJournalModalOpen(false);
          setEditingJournal(null);
        }}
        onSave={handleSaveJournal}
        editingEntry={editingJournal}
        skillName={skill.name}
      />

      <DeleteConfirmModal
        isOpen={deleteConfirmConfig.isOpen}
        onClose={() => setDeleteConfirmConfig((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={deleteConfirmConfig.onConfirm}
        title={deleteConfirmConfig.title}
        message={deleteConfirmConfig.message}
      />
    </div>
  );
};
