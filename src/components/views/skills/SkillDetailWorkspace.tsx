import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Edit2,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  ArrowUp,
  ArrowDown,
  Upload,
  Paperclip,
  ExternalLink,
  Search,
  Star,
  Clock,
} from 'lucide-react';
import type {
  PracticeEvidence,
  PracticeSession,
  SkillItem,
  SkillResource,
  SkillResourceType,
} from '../../../types/skillsWorkspace';
import { recalculateSkillProgress, skillsService } from '../../../services/skillsService';

interface SkillDetailWorkspaceProps {
  skill: SkillItem;
  practiceSessions: PracticeSession[];
  resources: SkillResource[];
  onBack: () => void;
  onEditSkill: () => void;
  onUpdateSkill: (skill: SkillItem) => void;
  onLogPractice: (session: PracticeSession) => void;
  onSaveResource: (res: SkillResource) => void;
  onDeleteResource: (resId: string) => void;
}

type DetailTab = 'overview' | 'plan' | 'practice' | 'resources' | 'analytics';

export const SkillDetailWorkspace: React.FC<SkillDetailWorkspaceProps> = ({
  skill,
  practiceSessions,
  resources,
  onBack,
  onEditSkill,
  onUpdateSkill,
  onLogPractice,
  onSaveResource,
  onDeleteResource,
}) => {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  // Learning Plan state
  const [newStageTitle, setNewStageTitle] = useState('');
  const [newTaskInputs, setNewTaskInputs] = useState<Record<string, string>>({});

  // Practice Log form state
  const [practiceDate, setPracticeDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [durationMinutes, setDurationMinutes] = useState(skill.dailyMinutes || 30);
  const [activity, setActivity] = useState('');
  const [learned, setLearned] = useState('');
  const [difficulties, setDifficulties] = useState('');
  const [selfRating, setSelfRating] = useState(4);
  const [notes, setNotes] = useState('');
  const [evidence, setEvidence] = useState<PracticeEvidence[]>([]);
  const evidenceInputRef = useRef<HTMLInputElement>(null);

  // Resource form & filter state
  const [resTitle, setResTitle] = useState('');
  const [resType, setResType] = useState<SkillResourceType>('youtube');
  const [resUrl, setResUrl] = useState('');
  const [resFolder, setResFolder] = useState('General');
  const [resTags, setResTags] = useState('');
  const [resNotes, setResNotes] = useState('');
  const [resSearch, setResSearch] = useState('');

  const skillSessions = useMemo(
    () =>
      practiceSessions
        .filter((s) => s.skillId === skill.id)
        .sort((a, b) => new Date(b.practiceDate).getTime() - new Date(a.practiceDate).getTime()),
    [practiceSessions, skill.id]
  );

  const skillResources = useMemo(() => {
    const q = resSearch.toLowerCase().trim();
    return resources
      .filter((r) => r.skillId === skill.id)
      .filter((r) =>
        q
          ? r.title.toLowerCase().includes(q) ||
            r.folderName.toLowerCase().includes(q) ||
            r.tags.some((t) => t.toLowerCase().includes(q))
          : true
      );
  }, [resources, skill.id, resSearch]);

  const nextMilestone = skill.milestones.find((m) => !m.isCompleted);
  const upcomingTask = nextMilestone?.tasks.find((t) => !t.isCompleted);

  // Learning Plan handlers
  const handleToggleTask = (milestoneId: string, taskId: string) => {
    const nextMilestones = skill.milestones.map((m) => {
      if (m.id !== milestoneId) return m;
      const nextTasks = m.tasks.map((t) =>
        t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
      );
      const allDone = nextTasks.length > 0 && nextTasks.every((t) => t.isCompleted);
      return {
        ...m,
        tasks: nextTasks,
        isCompleted: allDone || m.isCompleted,
      };
    });
    onUpdateSkill(recalculateSkillProgress({ ...skill, milestones: nextMilestones }));
  };

  const handleToggleMilestone = (milestoneId: string) => {
    const nextMilestones = skill.milestones.map((m) =>
      m.id === milestoneId
        ? {
            ...m,
            isCompleted: !m.isCompleted,
            completedAt: !m.isCompleted ? new Date().toISOString() : undefined,
          }
        : m
    );
    onUpdateSkill(recalculateSkillProgress({ ...skill, milestones: nextMilestones }));
  };

  const handleAddStage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStageTitle.trim()) return;
    const nextMilestones = [
      ...skill.milestones,
      {
        id: `sm-${Date.now()}`,
        skillId: skill.id,
        stageTitle: newStageTitle.trim(),
        description: '',
        sortOrder: skill.milestones.length,
        isCompleted: false,
        tasks: [],
      },
    ];
    onUpdateSkill(recalculateSkillProgress({ ...skill, milestones: nextMilestones }));
    setNewStageTitle('');
  };

  const handleAddTask = (milestoneId: string) => {
    const title = (newTaskInputs[milestoneId] || '').trim();
    if (!title) return;
    const nextMilestones = skill.milestones.map((m) =>
      m.id === milestoneId
        ? {
            ...m,
            tasks: [
              ...m.tasks,
              {
                id: `st-${Date.now()}`,
                milestoneId,
                skillId: skill.id,
                title,
                isCompleted: false,
                sortOrder: m.tasks.length,
              },
            ],
          }
        : m
    );
    onUpdateSkill(recalculateSkillProgress({ ...skill, milestones: nextMilestones }));
    setNewTaskInputs((p) => ({ ...p, [milestoneId]: '' }));
  };

  const handleMoveStage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= skill.milestones.length) return;
    const copy = [...skill.milestones];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    onUpdateSkill({
      ...skill,
      milestones: copy.map((m, i) => ({ ...m, sortOrder: i })),
    });
  };

  const handleDeleteStage = (milestoneId: string) => {
    onUpdateSkill(
      recalculateSkillProgress({
        ...skill,
        milestones: skill.milestones.filter((m) => m.id !== milestoneId),
      })
    );
  };

  // Practice Log handlers
  const handleUploadEvidence = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = await skillsService.uploadEvidenceFile(file);
    setEvidence((prev) => [
      ...prev,
      {
        id: `ev-${Date.now()}`,
        ...uploaded,
      },
    ]);
    e.target.value = '';
  };

  const handleSubmitPractice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity.trim()) return;
    onLogPractice({
      id: `ps-${Date.now()}`,
      skillId: skill.id,
      userId: skill.userId,
      practiceDate,
      durationMinutes: Number(durationMinutes) || 15,
      activity: activity.trim(),
      learned: learned.trim(),
      difficulties: difficulties.trim(),
      selfRating,
      notes: notes.trim(),
      evidence,
      createdAt: new Date().toISOString(),
    });
    setActivity('');
    setLearned('');
    setDifficulties('');
    setNotes('');
    setEvidence([]);
  };

  // Resource handler
  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim()) return;
    onSaveResource({
      id: `sr-${Date.now()}`,
      skillId: skill.id,
      userId: skill.userId,
      title: resTitle.trim(),
      resourceType: resType,
      url: resUrl.trim(),
      folderName: resFolder.trim() || 'General',
      tags: resTags
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter(Boolean),
      notes: resNotes.trim(),
      createdAt: new Date().toISOString(),
    });
    setResTitle('');
    setResUrl('');
    setResTags('');
    setResNotes('');
  };

  // Weekly practice chart (last 7 days)
  const last7Days = useMemo(() => {
    return Array.from({ length: 7 }).map((_, idx) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - idx));
      const dateStr = d.toISOString().split('T')[0];
      const mins = skillSessions
        .filter((s) => s.practiceDate === dateStr)
        .reduce((acc, s) => acc + s.durationMinutes, 0);
      return {
        dateStr,
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        mins,
      };
    });
  }, [skillSessions]);

  const maxDayMins = Math.max(30, ...last7Days.map((d) => d.mins));

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#080C13]">
      {/* Header */}
      <div className="border-b border-[#293A52] bg-[#141B26] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 rounded-xl border border-[#293A52] bg-[#101319] hover:bg-[#172235] text-[#A6B1C2] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-xl shrink-0">
            {skill.icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-[#F4F7FC] truncate">{skill.name}</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1677F8]/15 text-[#3294FF]">
                {skill.currentLevel}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2DD4BF]/15 text-[#2DD4BF]">
                {skill.progressPercent}% Complete
              </span>
            </div>
            <p className="text-xs text-[#A6B1C2] truncate">{skill.category}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEditSkill}
          className="px-3.5 py-2 rounded-xl border border-[#293A52] bg-[#101319] hover:bg-[#172235] text-xs font-semibold text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Edit2 className="w-3.5 h-3.5" />
          <span>Edit Skill</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="px-6 border-b border-[#293A52] bg-[#101319] flex items-center gap-1 overflow-x-auto shrink-0">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'plan', label: 'Learning Plan' },
            { id: 'practice', label: 'Practice Log' },
            { id: 'resources', label: 'Resources' },
            { id: 'analytics', label: 'Analytics' },
          ] as Array<{ id: DetailTab; label: string }>
        ).map((t) => (
          <button
            type="button"
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-colors shrink-0 cursor-pointer ${
              activeTab === t.id
                ? 'border-[#1677F8] text-[#3294FF]'
                : 'border-transparent text-[#A6B1C2] hover:text-[#F4F7FC]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-[#F4F7FC]">Skill Objective &amp; Purpose</h3>
                  <p className="text-xs text-[#A6B1C2] leading-relaxed">
                    {skill.learningObjective || skill.description || 'No objective set yet.'}
                  </p>
                  {skill.whyLearn && (
                    <div className="pt-3 border-t border-[#293A52]">
                      <span className="text-[11px] font-bold text-[#2DD4BF] block mb-1">
                        Why I am learning this
                      </span>
                      <p className="text-xs text-[#A6B1C2]">{skill.whyLearn}</p>
                    </div>
                  )}
                </div>

                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-[#F4F7FC]">Next Focus</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52]">
                      <span className="text-[10px] font-bold uppercase text-[#3294FF]">
                        Next Milestone
                      </span>
                      <p className="text-xs font-bold text-[#F4F7FC] mt-1">
                        {nextMilestone ? nextMilestone.stageTitle : 'All milestones completed'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52]">
                      <span className="text-[10px] font-bold uppercase text-[#2DD4BF]">
                        Upcoming Task
                      </span>
                      <p className="text-xs font-bold text-[#F4F7FC] mt-1">
                        {upcomingTask ? upcomingTask.title : 'Add or select a task in Learning Plan'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-[#F4F7FC]">Recent Practice Activity</h3>
                  {skillSessions.length === 0 ? (
                    <p className="text-xs text-[#778397]">No practice sessions recorded yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {skillSessions.slice(0, 4).map((s) => (
                        <div
                          key={s.id}
                          className="p-3 rounded-xl bg-[#101319] border border-[#293A52] flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#F4F7FC] truncate">
                              {s.activity}
                            </div>
                            <div className="text-[11px] text-[#A6B1C2]">{s.practiceDate}</div>
                          </div>
                          <span className="text-xs font-bold text-[#3294FF] shrink-0">
                            {s.durationMinutes}m
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-[#F4F7FC]">Proficiency &amp; Pace</h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#A6B1C2]">Current Level</span>
                      <span className="font-bold text-[#F4F7FC]">{skill.currentLevel}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A6B1C2]">Target Level</span>
                      <span className="font-bold text-[#2DD4BF]">{skill.targetLevel}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A6B1C2]">Total Practised</span>
                      <span className="font-bold text-[#F4F7FC]">
                        {(skill.totalPracticeMinutes / 60).toFixed(1)}h
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A6B1C2]">Sessions</span>
                      <span className="font-bold text-[#F4F7FC]">{skillSessions.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LEARNING PLAN */}
          {activeTab === 'plan' && (
            <div className="space-y-4">
              <form
                onSubmit={handleAddStage}
                className="flex items-center gap-2 bg-[#141B26] border border-[#293A52] rounded-2xl p-4"
              >
                <input
                  type="text"
                  value={newStageTitle}
                  onChange={(e) => setNewStageTitle(e.target.value)}
                  placeholder="Add new learning stage (e.g. Stage 1: Fundamentals)..."
                  className="flex-1 h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
                <button
                  type="submit"
                  className="px-4 h-9 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Stage</span>
                </button>
              </form>

              {skill.milestones.length === 0 ? (
                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-10 text-center text-xs text-[#A6B1C2]">
                  No learning stages yet. Add your first stage above.
                </div>
              ) : (
                <div className="space-y-3">
                  {skill.milestones.map((m, idx) => (
                    <div
                      key={m.id}
                      className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleMilestone(m.id)}
                          className="flex items-center gap-2.5 text-left cursor-pointer"
                        >
                          {m.isCompleted ? (
                            <CheckCircle2 className="w-5 h-5 text-[#2DD4BF] shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-[#778397] shrink-0" />
                          )}
                          <span
                            className={`text-sm font-bold ${
                              m.isCompleted ? 'line-through text-[#778397]' : 'text-[#F4F7FC]'
                            }`}
                          >
                            {m.stageTitle}
                          </span>
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveStage(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 text-[#A6B1C2] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveStage(idx, 1)}
                            disabled={idx === skill.milestones.length - 1}
                            className="p-1 text-[#A6B1C2] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteStage(m.id)}
                            className="p-1 text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5 pl-7">
                        {m.tasks.map((t) => (
                          <div key={t.id} className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleTask(m.id, t.id)}
                              className="flex items-center gap-2 text-left text-xs cursor-pointer"
                            >
                              {t.isCompleted ? (
                                <CheckCircle2 className="w-4 h-4 text-[#3294FF] shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-[#778397] shrink-0" />
                              )}
                              <span
                                className={
                                  t.isCompleted ? 'line-through text-[#778397]' : 'text-[#F4F7FC]'
                                }
                              >
                                {t.title}
                              </span>
                            </button>
                          </div>
                        ))}

                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={newTaskInputs[m.id] || ''}
                            onChange={(e) =>
                              setNewTaskInputs((p) => ({ ...p, [m.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddTask(m.id);
                              }
                            }}
                            placeholder="+ Add task..."
                            className="flex-1 h-8 px-2.5 rounded-lg bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddTask(m.id)}
                            className="px-3 h-8 rounded-lg bg-[#172235] text-xs font-semibold text-[#3294FF] cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PRACTICE LOG */}
          {activeTab === 'practice' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSubmitPractice}
                className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4"
              >
                <h3 className="text-sm font-bold text-[#F4F7FC]">Record Practice Session</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#A6B1C2] mb-1">Date</label>
                    <input
                      type="date"
                      value={practiceDate}
                      onChange={(e) => setPracticeDate(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#A6B1C2] mb-1">
                      Duration (minutes)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value))}
                      className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#A6B1C2] mb-1">
                      Self-Rating (1–5)
                    </label>
                    <div className="flex items-center gap-1 h-9">
                      {[1, 2, 3, 4, 5].map((r) => (
                        <button
                          type="button"
                          key={r}
                          onClick={() => setSelfRating(r)}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              r <= selfRating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-[#778397]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#A6B1C2] mb-1">
                    What did I practise? <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={activity}
                    onChange={(e) => setActivity(e.target.value)}
                    placeholder="e.g. Delivered a 5-minute impromptu speech on climate policy"
                    className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#A6B1C2] mb-1">
                      What did I learn?
                    </label>
                    <textarea
                      rows={2}
                      value={learned}
                      onChange={(e) => setLearned(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#A6B1C2] mb-1">
                      What difficulties did I face?
                    </label>
                    <textarea
                      rows={2}
                      value={difficulties}
                      onChange={(e) => setDifficulties(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#A6B1C2] mb-1">Notes</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Additional observations..."
                    className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => evidenceInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-xl bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Evidence</span>
                    </button>
                    <input
                      ref={evidenceInputRef}
                      type="file"
                      accept="image/*,audio/*,video/*,.pdf,.doc,.docx,.txt"
                      onChange={handleUploadEvidence}
                      className="hidden"
                    />
                    {evidence.map((ev) => (
                      <span
                        key={ev.id}
                        className="text-[11px] px-2 py-1 rounded-lg bg-[#172235] text-[#3294FF]"
                      >
                        {ev.fileName}
                      </span>
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white cursor-pointer"
                  >
                    Save Practice Record
                  </button>
                </div>
              </form>

              {/* Chronological Records */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#F4F7FC]">Practice History</h3>
                {skillSessions.length === 0 ? (
                  <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-8 text-center text-xs text-[#A6B1C2]">
                    No practice sessions logged yet.
                  </div>
                ) : (
                  skillSessions.map((s) => (
                    <div
                      key={s.id}
                      className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#3294FF]">{s.practiceDate}</span>
                        <div className="flex items-center gap-3 text-xs text-[#A6B1C2]">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {s.durationMinutes}m
                          </span>
                          <span>Rating: {s.selfRating}/5</span>
                        </div>
                      </div>
                      <h4 className="text-sm font-bold text-[#F4F7FC]">{s.activity}</h4>
                      {s.learned && (
                        <p className="text-xs text-[#A6B1C2]">
                          <strong className="text-[#2DD4BF]">Learned:</strong> {s.learned}
                        </p>
                      )}
                      {s.difficulties && (
                        <p className="text-xs text-[#A6B1C2]">
                          <strong className="text-amber-400">Difficulties:</strong> {s.difficulties}
                        </p>
                      )}
                      {s.evidence.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {s.evidence.map((ev) => (
                            <a
                              key={ev.id}
                              href={ev.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] px-2.5 py-1 rounded-lg bg-[#101319] border border-[#293A52] text-[#3294FF] flex items-center gap-1"
                            >
                              <Paperclip className="w-3 h-3" />
                              <span>{ev.fileName}</span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: RESOURCES */}
          {activeTab === 'resources' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddResource}
                className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3"
              >
                <h3 className="text-sm font-bold text-[#F4F7FC]">Add Learning Resource</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Resource title..."
                    className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                  <select
                    value={resType}
                    onChange={(e) => setResType(e.target.value as SkillResourceType)}
                    className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                  >
                    <option value="youtube">YouTube Link</option>
                    <option value="link">Website Link</option>
                    <option value="pdf">PDF</option>
                    <option value="document">Document</option>
                    <option value="video">Video</option>
                    <option value="book">Book</option>
                    <option value="note">Personal Note</option>
                  </select>
                  <input
                    type="text"
                    value={resFolder}
                    onChange={(e) => setResFolder(e.target.value)}
                    placeholder="Folder (e.g. General)"
                    className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="url"
                    value={resUrl}
                    onChange={(e) => setResUrl(e.target.value)}
                    placeholder="URL (https://...)"
                    className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                  <input
                    type="text"
                    value={resTags}
                    onChange={(e) => setResTags(e.target.value)}
                    placeholder="Tags (comma-separated)"
                    className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
                  >
                    Save Resource
                  </button>
                </div>
              </form>

              <div className="relative">
                <Search className="w-4 h-4 text-[#778397] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={resSearch}
                  onChange={(e) => setResSearch(e.target.value)}
                  placeholder="Search resources by title, folder, or tag..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
              </div>

              {skillResources.length === 0 ? (
                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-8 text-center text-xs text-[#A6B1C2]">
                  No resources saved for this skill yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {skillResources.map((r) => (
                    <div
                      key={r.id}
                      className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-[#2DD4BF]">
                          {r.resourceType} · {r.folderName}
                        </span>
                        <h4 className="text-sm font-bold text-[#F4F7FC] truncate">{r.title}</h4>
                        {r.url && (
                          <a
                            href={r.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-[#3294FF] hover:underline inline-flex items-center gap-1"
                          >
                            <span>Open Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteResource(r.id)}
                        className="p-1.5 text-[#A6B1C2] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5">
                  <span className="text-xs text-[#A6B1C2]">Completed Milestones</span>
                  <div className="text-2xl font-bold text-[#F4F7FC] mt-1">
                    {skill.milestones.filter((m) => m.isCompleted).length} /{' '}
                    {skill.milestones.length}
                  </div>
                </div>
                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5">
                  <span className="text-xs text-[#A6B1C2]">Total Practice Time</span>
                  <div className="text-2xl font-bold text-[#F4F7FC] mt-1">
                    {(skill.totalPracticeMinutes / 60).toFixed(1)}h
                  </div>
                </div>
                <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5">
                  <span className="text-xs text-[#A6B1C2]">Average Self-Rating</span>
                  <div className="text-2xl font-bold text-[#2DD4BF] mt-1">
                    {skillSessions.length > 0
                      ? (
                          skillSessions.reduce((a, s) => a + s.selfRating, 0) /
                          skillSessions.length
                        ).toFixed(1)
                      : '—'}{' '}
                    / 5
                  </div>
                </div>
              </div>

              <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-[#F4F7FC]">Weekly Practice Duration</h3>
                <div className="grid grid-cols-7 gap-3 items-end h-40 pt-4">
                  {last7Days.map((d) => (
                    <div key={d.dateStr} className="flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[10px] text-[#A6B1C2]">{d.mins}m</span>
                      <div
                        className="w-full max-w-[36px] rounded-t-lg bg-[#1677F8] transition-all"
                        style={{
                          height: `${Math.max(6, Math.round((d.mins / maxDayMins) * 100))}%`,
                        }}
                      />
                      <span className="text-[11px] font-semibold text-[#A6B1C2]">{d.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
