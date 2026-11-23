import React, { useState, useEffect } from 'react';
import { X, BookOpen } from 'lucide-react';
import { SkillJournalEntry } from '../../../types/skillMatrix';

interface AddEditJournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (journalData: Partial<SkillJournalEntry>) => void;
  editingEntry?: SkillJournalEntry | null;
  skillName: string;
}

export const AddEditJournalModal: React.FC<AddEditJournalModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingEntry,
  skillName,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [learned, setLearned] = useState('');
  const [difficulties, setDifficulties] = useState('');
  const [improvements, setImprovements] = useState('');
  const [achievements, setAchievements] = useState('');
  const [nextSteps, setNextSteps] = useState('');
  const [content, setContent] = useState('');
  const [showPromptHelpers, setShowPromptHelpers] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingEntry) {
      setTitle(editingEntry.title);
      setDate(editingEntry.date);
      setLearned(editingEntry.learned || '');
      setDifficulties(editingEntry.difficulties || '');
      setImprovements(editingEntry.improvements || '');
      setAchievements(editingEntry.achievements || '');
      setNextSteps(editingEntry.nextSteps || '');
      setContent(editingEntry.content || '');
      setShowPromptHelpers(
        Boolean(
          editingEntry.learned ||
            editingEntry.difficulties ||
            editingEntry.improvements ||
            editingEntry.achievements ||
            editingEntry.nextSteps
        )
      );
    } else {
      setTitle('');
      setDate(new Date().toISOString().split('T')[0]);
      setLearned('');
      setDifficulties('');
      setImprovements('');
      setAchievements('');
      setNextSteps('');
      setContent('');
      setShowPromptHelpers(false);
    }
    setError('');
  }, [editingEntry, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Entry title is required.');
      return;
    }
    if (!content.trim() && !learned.trim()) {
      setError('Please add your reflection notes or what you learned.');
      return;
    }

    onSave({
      title: title.trim(),
      date,
      learned: learned.trim() || undefined,
      difficulties: difficulties.trim() || undefined,
      improvements: improvements.trim() || undefined,
      achievements: achievements.trim() || undefined,
      nextSteps: nextSteps.trim() || undefined,
      content: content.trim() || learned.trim(),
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
        className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-8 transform transition-all animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {editingEntry ? 'Edit Journal Entry' : 'New Skill Reflection'}
              </h3>
              <p className="text-[11px] text-slate-500 truncate max-w-[300px]">
                {skillName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-2.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
              {error}
            </div>
          )}

          {/* Date and Title */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 cursor-pointer"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Entry Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Breakthrough in 15-Marker Introduction Speed"
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800"
                autoFocus
              />
            </div>
          </div>

          {/* Prompt Toggle */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-bold text-slate-700">Reflection Prompts</span>
            <button
              type="button"
              onClick={() => setShowPromptHelpers(!showPromptHelpers)}
              className="text-[11px] font-semibold text-purple-600 hover:text-purple-700 cursor-pointer"
            >
              {showPromptHelpers ? 'Hide guided prompts' : '+ Show guided prompts'}
            </button>
          </div>

          {showPromptHelpers && (
            <div className="space-y-3 p-3.5 bg-purple-50/50 rounded-xl border border-purple-100 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">What I learned</label>
                <input
                  type="text"
                  value={learned}
                  onChange={(e) => setLearned(e.target.value)}
                  placeholder="Key concepts or insights..."
                  className="w-full h-8 px-2.5 bg-white text-xs rounded-lg border border-purple-200 focus:outline-hidden text-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">What I found difficult</label>
                <input
                  type="text"
                  value={difficulties}
                  onChange={(e) => setDifficulties(e.target.value)}
                  placeholder="Obstacles or confusion points..."
                  className="w-full h-8 px-2.5 bg-white text-xs rounded-lg border border-purple-200 focus:outline-hidden text-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">What I need to improve</label>
                <input
                  type="text"
                  value={improvements}
                  onChange={(e) => setImprovements(e.target.value)}
                  placeholder="Techniques, speed, accuracy..."
                  className="w-full h-8 px-2.5 bg-white text-xs rounded-lg border border-purple-200 focus:outline-hidden text-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">My achievements</label>
                  <input
                    type="text"
                    value={achievements}
                    onChange={(e) => setAchievements(e.target.value)}
                    placeholder="Milestones or personal wins..."
                    className="w-full h-8 px-2.5 bg-white text-xs rounded-lg border border-purple-200 focus:outline-hidden text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Next steps</label>
                  <input
                    type="text"
                    value={nextSteps}
                    onChange={(e) => setNextSteps(e.target.value)}
                    placeholder="Immediate action item..."
                    className="w-full h-8 px-2.5 bg-white text-xs rounded-lg border border-purple-200 focus:outline-hidden text-slate-800"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Reflection Notes <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your personal observations, synthesis, and takeaways..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 placeholder-slate-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {editingEntry ? 'Save Changes' : 'Record Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
