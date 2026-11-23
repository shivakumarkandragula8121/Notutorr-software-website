import React, { useState, useEffect } from 'react';
import { X, Sparkles, Plus } from 'lucide-react';
import {
  Skill,
  ProficiencyLevel,
  SkillStatus,
} from '../../../types/skillMatrix';
import {
  PROFICIENCY_LEVELS,
  PREDEFINED_CATEGORIES,
} from '../../../utils/skillUtils';

interface AddEditSkillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (skillData: Partial<Skill>) => void;
  editingSkill?: Skill | null;
  existingCategories: string[];
}

const COMMON_EMOJIS = ['🎯', '🏛️', '✍️', '🗺️', '⚖️', '💼', '💻', '🗣️', '🎨', '📈', '🌱', '🌐', '📚', '⚡', '💡', '🔍'];

export const AddEditSkillModal: React.FC<AddEditSkillModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingSkill,
  existingCategories,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Academic');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [iconEmoji, setIconEmoji] = useState('🎯');
  const [currentProficiency, setCurrentProficiency] = useState<ProficiencyLevel>('Beginner');
  const [targetProficiency, setTargetProficiency] = useState<ProficiencyLevel>('Mastery');
  const [learningGoal, setLearningGoal] = useState('');
  const [startDate, setStartDate] = useState('');
  const [targetCompletionDate, setTargetCompletionDate] = useState('');
  const [weeklyPracticeHours, setWeeklyPracticeHours] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<SkillStatus>('Active');
  const [error, setError] = useState('');

  // Combine predefined with user-existing categories
  const allCategoryOptions = Array.from(
    new Set([...PREDEFINED_CATEGORIES, ...existingCategories])
  );

  useEffect(() => {
    if (editingSkill) {
      setName(editingSkill.name);
      setDescription(editingSkill.description || '');
      setIconEmoji(editingSkill.iconEmoji || '🎯');
      setCategory(editingSkill.category);
      setCurrentProficiency(editingSkill.currentProficiency);
      setTargetProficiency(editingSkill.targetProficiency);
      setLearningGoal(editingSkill.learningGoal || '');
      setStartDate(editingSkill.startDate || '');
      setTargetCompletionDate(editingSkill.targetCompletionDate || '');
      setWeeklyPracticeHours(
        editingSkill.weeklyPracticeHours !== undefined
          ? editingSkill.weeklyPracticeHours
          : ''
      );
      setNotes(editingSkill.notes || '');
      setStatus(editingSkill.status || 'Active');
      setIsCustomCategory(false);
      setCustomCategoryInput('');
    } else {
      setName('');
      setDescription('');
      setIconEmoji('🎯');
      setCategory('Academic');
      setCurrentProficiency('Beginner');
      setTargetProficiency('Mastery');
      setLearningGoal('');
      setStartDate(new Date().toISOString().split('T')[0]);
      setTargetCompletionDate('');
      setWeeklyPracticeHours('');
      setNotes('');
      setStatus('Active');
      setIsCustomCategory(false);
      setCustomCategoryInput('');
    }
    setError('');
  }, [editingSkill, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Skill Name is required.');
      return;
    }

    const finalCategory = isCustomCategory
      ? customCategoryInput.trim() || 'Other'
      : category;

    onSave({
      name: name.trim(),
      description: description.trim() || undefined,
      category: finalCategory,
      iconEmoji,
      currentProficiency,
      targetProficiency,
      learningGoal: learningGoal.trim() || undefined,
      startDate: startDate || undefined,
      targetCompletionDate: targetCompletionDate || undefined,
      weeklyPracticeHours:
        weeklyPracticeHours !== '' ? Number(weeklyPracticeHours) : undefined,
      notes: notes.trim() || undefined,
      status,
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8 transform transition-all animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {editingSkill ? 'Edit Skill' : 'Add New Skill'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Define your skill, target proficiency and practice goals.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              {error}
            </div>
          )}

          {/* Skill Name & Emoji Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Skill Name <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <div className="relative group">
                <input
                  type="text"
                  value={iconEmoji}
                  onChange={(e) => setIconEmoji(e.target.value.slice(0, 2))}
                  className="w-11 h-10 text-center text-lg rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                  title="Icon or Emoji"
                />
              </div>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Constitutional Landmark Judgments, Mains Answer Writing"
                className="flex-1 h-10 px-3 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 placeholder-slate-400 transition-all"
                autoFocus
              />
            </div>

            {/* Quick emoji palette */}
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="text-[10px] font-medium text-slate-400 mr-1">Choose icon:</span>
              {COMMON_EMOJIS.map((emoji) => (
                <button
                  type="button"
                  key={emoji}
                  onClick={() => setIconEmoji(emoji)}
                  className={`w-7 h-7 text-xs rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                    iconEmoji === emoji
                      ? 'bg-blue-100 ring-1 ring-blue-400 shadow-2xs scale-105'
                      : 'hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Description <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of what this skill encompasses..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 placeholder-slate-400 transition-all"
            />
          </div>

          {/* Category Selection or Custom Category */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">Category</label>
              <button
                type="button"
                onClick={() => setIsCustomCategory(!isCustomCategory)}
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
              >
                {isCustomCategory ? 'Choose from list' : '+ Add custom category'}
              </button>
            </div>

            {isCustomCategory ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customCategoryInput}
                  onChange={(e) => setCustomCategoryInput(e.target.value)}
                  placeholder="Enter custom category name..."
                  className="flex-1 h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800"
                  autoFocus
                />
              </div>
            ) : (
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 cursor-pointer"
              >
                {allCategoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Proficiency Levels: Current & Target */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Current Proficiency
              </label>
              <select
                value={currentProficiency}
                onChange={(e) => setCurrentProficiency(e.target.value as ProficiencyLevel)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 cursor-pointer"
              >
                {PROFICIENCY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Target Proficiency
              </label>
              <select
                value={targetProficiency}
                onChange={(e) => setTargetProficiency(e.target.value as ProficiencyLevel)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 cursor-pointer"
              >
                {PROFICIENCY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Learning Goal */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Learning Goal <span className="text-slate-400 font-normal">(User-defined)</span>
            </label>
            <textarea
              rows={2}
              value={learningGoal}
              onChange={(e) => setLearningGoal(e.target.value)}
              placeholder="What specifically do you want to accomplish or master with this skill?"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 placeholder-slate-400 transition-all"
            />
          </div>

          {/* Start Date & Target Completion Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Start Date <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Target Completion Date <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="date"
                value={targetCompletionDate}
                onChange={(e) => setTargetCompletionDate(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 cursor-pointer"
              />
            </div>
          </div>

          {/* Weekly Practice Target & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Weekly Practice Target (Hours)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={weeklyPracticeHours}
                onChange={(e) =>
                  setWeeklyPracticeHours(e.target.value === '' ? '' : Number(e.target.value))
                }
                placeholder="e.g. 5"
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Initial Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SkillStatus)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 cursor-pointer"
              >
                <option value="Active">Active</option>
                <option value="Not Started">Not Started</option>
                <option value="Paused">Paused</option>
                <option value="Mastered">Mastered</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Personal Notes <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional context, strategy, or reminders..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 placeholder-slate-400 transition-all"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {editingSkill ? 'Save Changes' : 'Create Skill'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
