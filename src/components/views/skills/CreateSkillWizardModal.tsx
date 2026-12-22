import React, { useEffect, useState } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
} from 'lucide-react';
import type {
  ProficiencyLevel,
  SkillCategory,
  SkillItem,
  SkillMilestone,
} from '../../../types/skillsWorkspace';
import {
  PROFICIENCY_LEVELS,
  SKILL_CATEGORIES,
  SKILL_ICON_PRESETS,
  generateSuggestedMilestones,
  recalculateSkillProgress,
} from '../../../services/skillsService';

interface CreateSkillWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  editingSkill?: SkillItem | null;
  initialName?: string;
  onSaveSkill: (skill: SkillItem) => void;
}

export const CreateSkillWizardModal: React.FC<CreateSkillWizardModalProps> = ({
  isOpen,
  onClose,
  userId,
  editingSkill,
  initialName,
  onSaveSkill,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [skillId, setSkillId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Communication Skills');
  const [icon, setIcon] = useState('🎯');
  const [whyLearn, setWhyLearn] = useState('');
  const [currentLevel, setCurrentLevel] = useState<ProficiencyLevel>('Beginner');

  const [targetLevel, setTargetLevel] = useState<ProficiencyLevel>('Advanced');
  const [targetDate, setTargetDate] = useState('');
  const [weeklyHours, setWeeklyHours] = useState(4);
  const [dailyMinutes, setDailyMinutes] = useState(30);
  const [learningObjective, setLearningObjective] = useState('');

  const [milestones, setMilestones] = useState<SkillMilestone[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setError('');
    if (editingSkill) {
      setSkillId(editingSkill.id);
      setName(editingSkill.name);
      setDescription(editingSkill.description);
      setCategory(editingSkill.category);
      setIcon(editingSkill.icon);
      setWhyLearn(editingSkill.whyLearn);
      setCurrentLevel(editingSkill.currentLevel);
      setTargetLevel(editingSkill.targetLevel);
      setTargetDate(editingSkill.targetDate || '');
      setWeeklyHours(editingSkill.weeklyHours);
      setDailyMinutes(editingSkill.dailyMinutes);
      setLearningObjective(editingSkill.learningObjective);
      setMilestones(editingSkill.milestones);
    } else {
      setSkillId(`sk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
      setName(initialName || '');
      setDescription('');
      setCategory('Communication Skills');
      setIcon('🎯');
      setWhyLearn('');
      setCurrentLevel('Beginner');
      setTargetLevel('Advanced');
      setTargetDate('');
      setWeeklyHours(4);
      setDailyMinutes(30);
      setLearningObjective('');
      setMilestones([]);
    }
  }, [isOpen, editingSkill, initialName]);

  if (!isOpen) return null;

  const handleAddMilestone = () => {
    const idx = milestones.length;
    const mId = `sm-${Date.now()}-${idx}`;
    setMilestones((prev) => [
      ...prev,
      {
        id: mId,
        skillId,
        stageTitle: `Stage ${idx + 1}`,
        description: '',
        sortOrder: idx,
        isCompleted: false,
        tasks: [],
      },
    ]);
  };

  const handleMoveMilestone = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= milestones.length) return;
    setMilestones((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next.map((m, i) => ({ ...m, sortOrder: i }));
    });
  };

  const handleSave = (asDraft: boolean) => {
    if (!name.trim()) {
      setError('Skill name is required.');
      setStep(1);
      return;
    }
    const now = new Date().toISOString();
    const base: SkillItem = {
      id: skillId,
      userId,
      name: name.trim(),
      description: description.trim(),
      category,
      icon,
      whyLearn: whyLearn.trim(),
      currentLevel,
      targetLevel,
      targetDate: targetDate || undefined,
      weeklyHours: Number(weeklyHours) || 3,
      dailyMinutes: Number(dailyMinutes) || 30,
      learningObjective: learningObjective.trim(),
      status: editingSkill?.status || 'not_started',
      progressPercent: editingSkill?.progressPercent || 0,
      totalPracticeMinutes: editingSkill?.totalPracticeMinutes || 0,
      lastPracticedAt: editingSkill?.lastPracticedAt,
      isArchived: editingSkill?.isArchived || false,
      isDraft: asDraft,
      milestones,
      createdAt: editingSkill?.createdAt || now,
      updatedAt: now,
    };
    onSaveSkill(recalculateSkillProgress(base));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#101319] rounded-2xl border border-[#293A52] shadow-2xl overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#293A52] bg-[#141B26]">
          <div>
            <h3 className="text-base font-bold text-[#F4F7FC]">
              {editingSkill ? 'Edit Skill' : 'Create New Skill'}
            </h3>
            <p className="text-[11px] text-[#A6B1C2]">
              Step {step} of 4 ·{' '}
              {step === 1
                ? 'Skill Information'
                : step === 2
                ? 'Set Learning Goals'
                : step === 3
                ? 'Build Learning Plan'
                : 'Review & Create'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-4 gap-1 px-6 pt-3 bg-[#101319]">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1 rounded-full transition-colors ${
                s <= step ? 'bg-[#1677F8]' : 'bg-[#293A52]'
              }`}
            />
          ))}
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[68vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-semibold">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                    Skill Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError('');
                    }}
                    placeholder="e.g. Public Speaking"
                    className="w-full h-10 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-sm text-[#F4F7FC]"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SkillCategory)}
                    className="w-full h-10 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs font-semibold text-[#F4F7FC]"
                  >
                    {SKILL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What capability are you building?"
                  className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">Skill Icon</label>
                <div className="flex flex-wrap gap-1.5">
                  {SKILL_ICON_PRESETS.map((em) => (
                    <button
                      type="button"
                      key={em}
                      onClick={() => setIcon(em)}
                      className={`w-9 h-9 rounded-xl text-lg border flex items-center justify-center cursor-pointer ${
                        icon === em
                          ? 'bg-[#1677F8]/20 border-[#1677F8]'
                          : 'bg-[#141B26] border-[#293A52]'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                  Why do you want to learn this skill?
                </label>
                <textarea
                  rows={2}
                  value={whyLearn}
                  onChange={(e) => setWhyLearn(e.target.value)}
                  placeholder="Connect this skill to your preparation or personal growth..."
                  className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                  Current Proficiency Level
                </label>
                <select
                  value={currentLevel}
                  onChange={(e) => setCurrentLevel(e.target.value as ProficiencyLevel)}
                  className="w-full h-9 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs font-semibold text-[#F4F7FC]"
                >
                  {PROFICIENCY_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                    Target Proficiency Level
                  </label>
                  <select
                    value={targetLevel}
                    onChange={(e) => setTargetLevel(e.target.value as ProficiencyLevel)}
                    className="w-full h-10 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs font-semibold text-[#F4F7FC]"
                  >
                    {PROFICIENCY_LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                    Target Completion Date
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                    Weekly Learning Hours
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={weeklyHours}
                    onChange={(e) => setWeeklyHours(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                    Daily Practice Duration (mins)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={240}
                    value={dailyMinutes}
                    onChange={(e) => setDailyMinutes(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F4F7FC] mb-1">
                  Personal Learning Objective
                </label>
                <textarea
                  rows={3}
                  value={learningObjective}
                  onChange={(e) => setLearningObjective(e.target.value)}
                  placeholder="What concrete outcome defines success for you?"
                  className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#F4F7FC]">
                  Milestones &amp; Learning Stages
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setMilestones(generateSuggestedMilestones(skillId, name, category))
                    }
                    className="px-3 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#2DD4BF] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Suggested Plan</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddMilestone}
                    className="px-3 py-1.5 rounded-xl bg-[#1677F8] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Stage</span>
                  </button>
                </div>
              </div>

              {milestones.length === 0 ? (
                <div className="p-6 rounded-2xl bg-[#141B26] border border-[#293A52] text-center text-xs text-[#A6B1C2]">
                  Add your own milestones or click &ldquo;Generate Suggested Plan&rdquo; to start with editable stages.
                </div>
              ) : (
                <div className="space-y-3">
                  {milestones.map((m, idx) => (
                    <div
                      key={m.id}
                      className="p-4 rounded-2xl bg-[#141B26] border border-[#293A52] space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={m.stageTitle}
                          onChange={(e) =>
                            setMilestones((prev) =>
                              prev.map((x) =>
                                x.id === m.id ? { ...x, stageTitle: e.target.value } : x
                              )
                            )
                          }
                          className="flex-1 h-8 px-2.5 rounded-lg bg-[#101319] border border-[#293A52] text-xs font-bold text-[#F4F7FC]"
                        />
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveMilestone(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 text-[#A6B1C2] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveMilestone(idx, 1)}
                            disabled={idx === milestones.length - 1}
                            className="p-1 text-[#A6B1C2] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setMilestones((prev) => prev.filter((x) => x.id !== m.id))
                            }
                            className="p-1 text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Tasks */}
                      <div className="space-y-1.5 pl-2">
                        {m.tasks.map((t) => (
                          <div key={t.id} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={t.title}
                              onChange={(e) =>
                                setMilestones((prev) =>
                                  prev.map((x) =>
                                    x.id === m.id
                                      ? {
                                          ...x,
                                          tasks: x.tasks.map((tk) =>
                                            tk.id === t.id ? { ...tk, title: e.target.value } : tk
                                          ),
                                        }
                                      : x
                                  )
                                )
                              }
                              className="flex-1 h-7 px-2.5 rounded-lg bg-[#101319] border border-[#293A52] text-[11px] text-[#F4F7FC]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setMilestones((prev) =>
                                  prev.map((x) =>
                                    x.id === m.id
                                      ? {
                                          ...x,
                                          tasks: x.tasks.filter((tk) => tk.id !== t.id),
                                        }
                                      : x
                                  )
                                )
                              }
                              className="text-rose-400 text-xs px-1 cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            setMilestones((prev) =>
                              prev.map((x) =>
                                x.id === m.id
                                  ? {
                                      ...x,
                                      tasks: [
                                        ...x.tasks,
                                        {
                                          id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                                          milestoneId: m.id,
                                          skillId,
                                          title: 'New practice task',
                                          isCompleted: false,
                                          sortOrder: x.tasks.length,
                                        },
                                      ],
                                    }
                                  : x
                              )
                            )
                          }
                          className="text-[11px] font-semibold text-[#3294FF] hover:underline cursor-pointer"
                        >
                          + Add Task
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{icon}</span>
                <div>
                  <h4 className="text-base font-bold text-[#F4F7FC]">{name || 'Untitled Skill'}</h4>
                  <p className="text-xs text-[#3294FF]">{category}</p>
                </div>
              </div>
              {description && <p className="text-xs text-[#A6B1C2]">{description}</p>}
              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#293A52]">
                <div>
                  <span className="text-[#778397]">Level:</span>{' '}
                  <span className="text-[#F4F7FC] font-semibold">
                    {currentLevel} &rarr; {targetLevel}
                  </span>
                </div>
                <div>
                  <span className="text-[#778397]">Commitment:</span>{' '}
                  <span className="text-[#F4F7FC] font-semibold">
                    {weeklyHours}h/wk · {dailyMinutes}m/day
                  </span>
                </div>
                <div>
                  <span className="text-[#778397]">Stages:</span>{' '}
                  <span className="text-[#F4F7FC] font-semibold">{milestones.length}</span>
                </div>
                {targetDate && (
                  <div>
                    <span className="text-[#778397]">Target Date:</span>{' '}
                    <span className="text-[#F4F7FC] font-semibold">{targetDate}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#293A52] bg-[#141B26]">
          <button
            type="button"
            onClick={() => handleSave(true)}
            className="px-3.5 py-2 rounded-xl border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
          >
            Save as Draft
          </button>

          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                className="px-3.5 py-2 rounded-xl border border-[#293A52] text-xs font-semibold text-[#F4F7FC] flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}
            {step < 4 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 1 && !name.trim()) {
                    setError('Skill name is required.');
                    return;
                  }
                  setStep((s) => (s + 1) as 1 | 2 | 3 | 4);
                }}
                className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSave(false)}
                className="px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{editingSkill ? 'Save Skill' : 'Create My Skill'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
