import React, { useState, useEffect } from 'react';
import { X, Award, Check } from 'lucide-react';
import { ProficiencyLevel } from '../../../types/skillMatrix';
import { PROFICIENCY_LEVELS, getProficiencyBadge } from '../../../utils/skillUtils';

interface ChangeProficiencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newLevel: ProficiencyLevel, notes?: string) => void;
  currentLevel: ProficiencyLevel;
  skillName: string;
}

const LEVEL_DESCRIPTIONS: Record<ProficiencyLevel, string> = {
  Beginner: 'Starting out. Learning basic definitions and core principles.',
  Developing: 'Gaining familiarity. Can solve straightforward problems with guidance.',
  Intermediate: 'Comfortable application. Can handle standard scenarios independently.',
  Advanced: 'High fluency. Strong synthesis, rapid execution, and deep conceptual command.',
  Mastery: 'Exceptional mastery. Can formulate original arguments, advise others, and hit top scores consistently.',
};

export const ChangeProficiencyModal: React.FC<ChangeProficiencyModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentLevel,
  skillName,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<ProficiencyLevel>(currentLevel);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setSelectedLevel(currentLevel);
    setNotes('');
  }, [currentLevel, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(selectedLevel, notes.trim() || undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden transform transition-all animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Update Proficiency</h3>
              <p className="text-[11px] text-slate-500 truncate max-w-[260px]">{skillName}</p>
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Select Your Proficiency Level
            </label>
            <div className="space-y-1.5">
              {PROFICIENCY_LEVELS.map((lvl) => {
                const isSelected = selectedLevel === lvl;
                const isCurrent = currentLevel === lvl;
                const badge = getProficiencyBadge(lvl);
                return (
                  <button
                    type="button"
                    key={lvl}
                    onClick={() => setSelectedLevel(lvl)}
                    className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                        isSelected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{lvl}</span>
                        {isCurrent && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        {LEVEL_DESCRIPTIONS[lvl]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Assessment Notes <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Why are you selecting this level? (e.g. Scored 65% in recent sectional test, solved 50 MCQs error-free)"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 placeholder-slate-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Confirm Proficiency
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
