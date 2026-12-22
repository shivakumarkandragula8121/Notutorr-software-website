import React, { useState } from 'react';
import { Plus, Route, Trash2, CheckCircle2, Circle } from 'lucide-react';
import type { LearningPath, SkillItem } from '../../../types/skillsWorkspace';

interface LearningPathsViewProps {
  paths: LearningPath[];
  skills: SkillItem[];
  userId: string;
  onSavePath: (path: LearningPath) => void;
  onDeletePath: (pathId: string) => void;
  onOpenSkill: (skillId: string) => void;
}

export const LearningPathsView: React.FC<LearningPathsViewProps> = ({
  paths,
  skills,
  userId,
  onSavePath,
  onDeletePath,
  onOpenSkill,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const [addSkillSelections, setAddSkillSelections] = useState<
    Record<string, { skillId: string; phaseLabel: string; note: string }>
  >({});

  const activeSkills = skills.filter((s) => !s.isArchived);

  const handleCreatePath = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const now = new Date().toISOString();
    onSavePath({
      id: `lp-${Date.now()}`,
      userId,
      title: title.trim(),
      description: description.trim(),
      items: [],
      createdAt: now,
      updatedAt: now,
    });
    setTitle('');
    setDescription('');
    setShowCreate(false);
  };

  const handleAddSkillToPath = (path: LearningPath) => {
    const sel = addSkillSelections[path.id];
    const skillId = sel?.skillId || activeSkills[0]?.id;
    if (!skillId) return;
    const phaseLabel = sel?.phaseLabel?.trim() || 'Month 1';
    const next: LearningPath = {
      ...path,
      updatedAt: new Date().toISOString(),
      items: [
        ...path.items,
        {
          id: `lps-${Date.now()}`,
          pathId: path.id,
          skillId,
          phaseLabel,
          sortOrder: path.items.length,
          milestoneNote: sel?.note?.trim() || '',
          isCompleted: false,
        },
      ],
    };
    onSavePath(next);
    setAddSkillSelections((p) => ({
      ...p,
      [path.id]: { skillId, phaseLabel, note: '' },
    }));
  };

  const handleToggleItem = (path: LearningPath, itemId: string) => {
    onSavePath({
      ...path,
      updatedAt: new Date().toISOString(),
      items: path.items.map((it) =>
        it.id === itemId ? { ...it, isCompleted: !it.isCompleted } : it
      ),
    });
  };

  const handleRemoveItem = (path: LearningPath, itemId: string) => {
    onSavePath({
      ...path,
      updatedAt: new Date().toISOString(),
      items: path.items.filter((it) => it.id !== itemId),
    });
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
              Long-Term Roadmaps
            </span>
            <h1 className="text-2xl font-bold text-[#F4F7FC] mt-0.5">Learning Paths</h1>
            <p className="text-xs text-[#A6B1C2] mt-0.5">
              Organize multiple skills into a personal multi-month development roadmap.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>New Learning Path</span>
          </button>
        </div>

        {showCreate && (
          <form
            onSubmit={handleCreatePath}
            className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3"
          >
            <h3 className="text-sm font-bold text-[#F4F7FC]">Create Custom Learning Path</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. My Personal Development Path"
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description (optional)..."
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-3 py-1.5 text-xs text-[#A6B1C2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
              >
                Create Path
              </button>
            </div>
          </form>
        )}

        {paths.length === 0 ? (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-12 text-center space-y-3">
            <Route className="w-9 h-9 text-[#3294FF] mx-auto" />
            <h3 className="text-base font-bold text-[#F4F7FC]">
              Create a learning path to organize your long-term development goals
            </h3>
            <p className="text-xs text-[#A6B1C2] max-w-md mx-auto">
              Group your skills across Month 1, Month 2, or custom phases at your own pace.
            </p>
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
            >
              + Create Learning Path
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {paths.map((lp) => {
              const completedCount = lp.items.filter((i) => i.isCompleted).length;
              const pct =
                lp.items.length > 0 ? Math.round((completedCount / lp.items.length) * 100) : 0;

              // Group items by phaseLabel
              const phases = Array.from(new Set(lp.items.map((i) => i.phaseLabel)));
              const sel = addSkillSelections[lp.id] || {
                skillId: activeSkills[0]?.id || '',
                phaseLabel: 'Month 1',
                note: '',
              };

              return (
                <div
                  key={lp.id}
                  className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-[#F4F7FC]">{lp.title}</h2>
                      {lp.description && (
                        <p className="text-xs text-[#A6B1C2] mt-0.5">{lp.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-[#2DD4BF]">{pct}% complete</span>
                      <button
                        type="button"
                        onClick={() => onDeletePath(lp.id)}
                        className="p-1.5 text-[#A6B1C2] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {phases.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {phases.map((phase) => (
                        <div
                          key={phase}
                          className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52] space-y-2"
                        >
                          <div className="text-xs font-bold text-[#3294FF]">{phase}</div>
                          {lp.items
                            .filter((i) => i.phaseLabel === phase)
                            .map((item) => {
                              const sk = skills.find((s) => s.id === item.skillId);
                              return (
                                <div
                                  key={item.id}
                                  className="flex items-center justify-between gap-2 text-xs"
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleToggleItem(lp, item.id)}
                                    className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
                                  >
                                    {item.isCompleted ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
                                    ) : (
                                      <Circle className="w-3.5 h-3.5 text-[#778397] shrink-0" />
                                    )}
                                    <span
                                      onClick={(e) => {
                                        if (sk) {
                                          e.stopPropagation();
                                          onOpenSkill(sk.id);
                                        }
                                      }}
                                      className={`truncate hover:underline ${
                                        item.isCompleted
                                          ? 'line-through text-[#778397]'
                                          : 'text-[#F4F7FC]'
                                      }`}
                                    >
                                      {sk ? `${sk.icon} ${sk.name}` : 'Skill'}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveItem(lp, item.id)}
                                    className="text-[#778397] hover:text-rose-400 cursor-pointer"
                                  >
                                    ×
                                  </button>
                                </div>
                              );
                            })}
                        </div>
                      ))}
                    </div>
                  )}

                  {activeSkills.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#293A52]">
                      <select
                        value={sel.skillId}
                        onChange={(e) =>
                          setAddSkillSelections((p) => ({
                            ...p,
                            [lp.id]: { ...sel, skillId: e.target.value },
                          }))
                        }
                        className="h-8 px-2.5 rounded-lg bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                      >
                        {activeSkills.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.icon} {s.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={sel.phaseLabel}
                        onChange={(e) =>
                          setAddSkillSelections((p) => ({
                            ...p,
                            [lp.id]: { ...sel, phaseLabel: e.target.value },
                          }))
                        }
                        placeholder="Phase (e.g. Month 1)"
                        className="h-8 w-32 px-2.5 rounded-lg bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSkillToPath(lp)}
                        className="px-3 h-8 rounded-lg bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#3294FF] cursor-pointer"
                      >
                        + Add to Path
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
