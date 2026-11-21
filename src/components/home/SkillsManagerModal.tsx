import React, { useState } from 'react';
import { X, Plus, Star, Trash2, Edit3, Check, Award } from 'lucide-react';
import { SkillItem } from '../../types';

interface SkillsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  skills: SkillItem[];
  onAddSkill: (skill: Omit<SkillItem, 'id'>) => void;
  onEditSkill: (id: string, updated: Partial<SkillItem>) => void;
  onDeleteSkill: (id: string) => void;
}

export const SkillsManagerModal: React.FC<SkillsManagerModalProps> = ({
  isOpen,
  onClose,
  skills,
  onAddSkill,
  onEditSkill,
  onDeleteSkill,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<SkillItem['category']>('Prelims GS');
  const [newLevel, setNewLevel] = useState(3);
  const [newNotes, setNewNotes] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLevel, setEditingLevel] = useState(3);
  const [editingNotes, setEditingNotes] = useState('');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddSkill({
      name: newName.trim(),
      category: newCategory,
      level: newLevel,
      notes: newNotes.trim() || undefined,
      lastPracticed: 'Just now',
    });
    setNewName('');
    setNewNotes('');
    setIsAdding(false);
  };

  const handleSaveEdit = (id: string) => {
    onEditSkill(id, {
      level: editingLevel,
      notes: editingNotes.trim(),
      lastPracticed: 'Today',
    });
    setEditingId(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-2xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-xl border border-[#E8EAF0] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#E8EAF0] flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#2563EB]">
              Syllabus Competency Matrix
            </div>
            <h3 className="text-base font-bold text-[#202124]">
              Skills & Mastery Manager
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#747B86] font-medium">
              {skills.length} Tracked Skills
            </span>
            <button
              onClick={onClose}
              className="p-1 rounded text-[#747B86] hover:text-[#202124] hover:bg-[#F7F8FA]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          {/* Add Skill Form */}
          {isAdding ? (
            <form onSubmit={handleCreate} className="p-3 rounded-lg border border-blue-200 bg-blue-50/30 space-y-2.5">
              <div className="text-xs font-semibold text-[#202124]">Track New UPSC Competency</div>
              <input
                type="text"
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Economic Survey Data Interpretation..."
                className="w-full p-2 text-xs bg-white border border-[#E8EAF0] rounded-md focus:outline-none focus:border-[#2563EB]"
              />

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] text-[#747B86] mb-1">Domain</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full p-1.5 bg-white border border-[#E8EAF0] rounded-md"
                  >
                    <option value="Prelims GS">Prelims GS</option>
                    <option value="Mains Writing">Mains Writing</option>
                    <option value="Optional Mastery">Optional Mastery</option>
                    <option value="Interview & Ethics">Interview & Ethics</option>
                    <option value="CSAT Quant">CSAT Quant</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-[#747B86] mb-1">Proficiency Level (1-5)</label>
                  <div className="flex items-center gap-1 mt-1">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <button
                        type="button"
                        key={lvl}
                        onClick={() => setNewLevel(lvl)}
                        className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold transition-colors ${
                          newLevel >= lvl
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-white border border-[#E8EAF0] text-[#747B86]'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Notes, references, or weak spots to focus on..."
                  className="w-full p-2 text-xs bg-white border border-[#E8EAF0] rounded-md"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1 text-xs text-[#747B86] hover:bg-white rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded shadow-xs"
                >
                  Save Skill
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full py-2 border border-dashed border-[#D8DCE3] hover:border-[#2563EB] hover:bg-[#F7F8FA] rounded-lg text-xs font-medium text-[#2563EB] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Skill or Competency
            </button>
          )}

          {/* Skills List */}
          <div className="space-y-2">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="p-3 rounded-lg border border-[#E8EAF0] bg-white hover:border-slate-300 transition-all space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#202124] truncate">
                        {skill.name}
                      </span>
                      <span className="text-[10px] text-[#2563EB] bg-blue-50 px-1.5 py-0.2 rounded font-medium">
                        {skill.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {editingId === skill.id ? (
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <button
                            type="button"
                            key={lvl}
                            onClick={() => setEditingLevel(lvl)}
                            className={`w-5 h-5 rounded text-[10px] font-bold ${
                              editingLevel >= lvl ? 'bg-[#2563EB] text-white' : 'bg-slate-100'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                        <button
                          onClick={() => handleSaveEdit(skill.id)}
                          className="p-1 text-emerald-600 hover:bg-emerald-50 rounded ml-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-0.5 mr-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                skill.level >= s
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-slate-200'
                              }`}
                            />
                          ))}
                        </div>

                        <button
                          onClick={() => {
                            setEditingId(skill.id);
                            setEditingLevel(skill.level);
                            setEditingNotes(skill.notes || '');
                          }}
                          className="p-1 text-[#747B86] hover:text-[#202124] rounded"
                          title="Edit level"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onDeleteSkill(skill.id)}
                          className="p-1 text-[#747B86] hover:text-red-600 rounded"
                          title="Delete skill"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {skill.notes && (
                  <p className="text-[11px] text-[#747B86] line-clamp-1 leading-snug">
                    {skill.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
