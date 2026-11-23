import React, { useState, useRef, useEffect } from 'react';
import {
  MoreVertical,
  Clock,
  CheckCircle2,
  Calendar,
  Play,
  Pause,
  Award,
  Trash2,
  Edit,
  ExternalLink,
} from 'lucide-react';
import { Skill } from '../../../types/skillMatrix';
import {
  getCategoryEmoji,
  getProficiencyBadge,
  getStatusBadge,
  calculateSkillProgress,
  calculateSkillPracticeMinutes,
  formatPracticeDuration,
  getMilestoneCounts,
  getLastPracticedDate,
} from '../../../utils/skillUtils';

interface SkillCardProps {
  skill: Skill;
  onOpen: () => void;
  onEdit: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
  viewMode: 'grid' | 'list';
}

export const SkillCard: React.FC<SkillCardProps> = ({
  skill,
  onOpen,
  onEdit,
  onToggleStatus,
  onDelete,
  viewMode,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const progress = calculateSkillProgress(skill);
  const practiceMinutes = calculateSkillPracticeMinutes(skill);
  const formattedPracticeTime = formatPracticeDuration(practiceMinutes);
  const { total: totalMilestones, completed: completedMilestones } = getMilestoneCounts(skill);
  const lastPracticed = getLastPracticedDate(skill);

  const currentProfBadge = getProficiencyBadge(skill.currentProficiency);
  const targetProfBadge = getProficiencyBadge(skill.targetProficiency);
  const statusBadge = getStatusBadge(skill.status);
  const emoji = getCategoryEmoji(skill.category, skill.iconEmoji);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  // Render List View
  if (viewMode === 'list') {
    return (
      <div
        onClick={onOpen}
        className="w-full bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md transition-all p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer group select-none"
      >
        {/* Left: Icon, Name, Category */}
        <div className="flex items-center gap-3.5 min-w-[280px] flex-1">
          <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-xl shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
            {emoji}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                {skill.name}
              </h3>
              <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200/60 shrink-0">
                {skill.category}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 shrink-0 ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`} />
                {skill.status}
              </span>
            </div>
            {skill.description && (
              <p className="text-xs text-slate-500 truncate mt-0.5 max-w-xl">
                {skill.description}
              </p>
            )}
          </div>
        </div>

        {/* Center: Proficiency & Progress */}
        <div className="flex items-center gap-6 shrink-0">
          {/* Proficiency */}
          <div className="flex flex-col text-left">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Proficiency
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${currentProfBadge.bg} ${currentProfBadge.text} ${currentProfBadge.border}`}
              >
                {skill.currentProficiency}
              </span>
              <span className="text-slate-400 text-xs">&rarr;</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${targetProfBadge.bg} ${targetProfBadge.text} ${targetProfBadge.border}`}
              >
                {skill.targetProficiency}
              </span>
            </div>
          </div>

          {/* Progress Bar & Milestones */}
          <div className="w-36 flex flex-col">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
              <span>{progress}%</span>
              <span className="text-slate-400 font-normal text-[10px]">
                {completedMilestones}/{totalMilestones} done
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Practice Time */}
          <div className="flex flex-col min-w-[70px]">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Practice
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-slate-800 mt-0.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{formattedPracticeTime}</span>
            </div>
          </div>
        </div>

        {/* Right: Actions Menu */}
        <div className="relative shrink-0 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={onOpen}
            className="px-3 py-1.5 text-xs font-bold text-blue-600 hover:text-white hover:bg-blue-600 rounded-xl border border-blue-200 transition-colors cursor-pointer"
          >
            Open
          </button>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="More actions"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-9 w-44 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-20 animate-in fade-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpen();
                  }}
                  className="w-full px-3 py-1.5 text-xs text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  Open Workspace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit();
                  }}
                  className="w-full px-3 py-1.5 text-xs text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                >
                  <Edit className="w-3.5 h-3.5 text-slate-400" />
                  Edit Skill Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleStatus();
                  }}
                  className="w-full px-3 py-1.5 text-xs text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                >
                  {skill.status === 'Active' ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-amber-500" />
                      Pause Skill
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-emerald-500" />
                      Resume Skill
                    </>
                  )}
                </button>
                <div className="h-px bg-slate-100 my-1" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete();
                  }}
                  className="w-full px-3 py-1.5 text-xs text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  Delete Skill
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Render Grid View
  return (
    <div
      onClick={onOpen}
      className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4 cursor-pointer group select-none relative"
    >
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
            {emoji}
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 shrink-0 ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`} />
              {skill.status}
            </span>

            <div ref={menuRef} className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="More actions"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-8 w-44 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-20 animate-in fade-in zoom-in-95 duration-100">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpen();
                    }}
                    className="w-full px-3 py-1.5 text-xs text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    Open Workspace
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit();
                    }}
                    className="w-full px-3 py-1.5 text-xs text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                  >
                    <Edit className="w-3.5 h-3.5 text-slate-400" />
                    Edit Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleStatus();
                    }}
                    className="w-full px-3 py-1.5 text-xs text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                  >
                    {skill.status === 'Active' ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-amber-500" />
                        Pause Skill
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-emerald-500" />
                        Resume Skill
                      </>
                    )}
                  </button>
                  <div className="h-px bg-slate-100 my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete();
                    }}
                    className="w-full px-3 py-1.5 text-xs text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    Delete Skill
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Skill Title & Category */}
        <div className="mt-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200/60">
              {skill.category}
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors mt-1.5 line-clamp-1">
            {skill.name}
          </h3>
          {skill.description ? (
            <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
              {skill.description}
            </p>
          ) : (
            <p className="text-xs text-slate-400 italic mt-1">No description provided.</p>
          )}
        </div>
      </div>

      {/* Middle: Proficiency Track */}
      <div className="pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between text-[11px] mb-1.5">
          <span className="text-slate-400 font-medium">Proficiency</span>
          <div className="flex items-center gap-1 font-bold text-[10px]">
            <span
              className={`px-1.5 py-0.5 rounded-md border ${currentProfBadge.bg} ${currentProfBadge.text} ${currentProfBadge.border}`}
            >
              {skill.currentProficiency}
            </span>
            <span className="text-slate-400">&rarr;</span>
            <span
              className={`px-1.5 py-0.5 rounded-md border ${targetProfBadge.bg} ${targetProfBadge.text} ${targetProfBadge.border}`}
            >
              {skill.targetProficiency}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-600">
            <span>Roadmap Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Footer Metrics */}
      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center gap-1 font-medium" title="Completed Milestones">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          <span>
            {completedMilestones}/{totalMilestones}
          </span>
        </div>

        <div className="flex items-center gap-1 font-medium" title="Total Practice Time">
          <Clock className="w-3.5 h-3.5 text-blue-500" />
          <span>{formattedPracticeTime}</span>
        </div>

        <div className="flex items-center gap-1 font-medium" title="Last Practiced">
          <Calendar className="w-3.5 h-3.5 text-purple-500" />
          <span>{lastPracticed}</span>
        </div>
      </div>
    </div>
  );
};
