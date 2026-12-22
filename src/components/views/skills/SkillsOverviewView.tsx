import React, { useMemo } from 'react';
import {
  Plus,
  Compass,
  Layers,
  CheckCircle2,
  Clock,
  TrendingUp,
  ArrowRight,
  Timer,
  Bell,
} from 'lucide-react';
import type { PracticeSession, SkillItem, SkillReminder } from '../../../types/skillsWorkspace';

interface SkillsOverviewViewProps {
  skills: SkillItem[];
  practiceSessions: PracticeSession[];
  reminders: SkillReminder[];
  onCreateSkill: () => void;
  onExploreSkills: () => void;
  onOpenSkill: (skillId: string) => void;
  onGoToMySkills: () => void;
  onGoToPractice: () => void;
  onDismissReminder: (reminderId: string) => void;
}

export const SkillsOverviewView: React.FC<SkillsOverviewViewProps> = ({
  skills,
  practiceSessions,
  reminders,
  onCreateSkill,
  onExploreSkills,
  onOpenSkill,
  onGoToMySkills,
  onGoToPractice,
  onDismissReminder,
}) => {
  const activeSkills = useMemo(
    () => skills.filter((s) => !s.isArchived && !s.isDraft),
    [skills]
  );

  const stats = useMemo(() => {
    const learningCount = activeSkills.filter((s) => s.status === 'in_progress').length;
    const completedCount = activeSkills.filter((s) => s.status === 'completed').length;
    const totalMinutes = practiceSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const totalHours = (totalMinutes / 60).toFixed(1);
    const overallProgress =
      activeSkills.length > 0
        ? Math.round(
            activeSkills.reduce((acc, s) => acc + s.progressPercent, 0) / activeSkills.length
          )
        : 0;
    return { learningCount, completedCount, totalHours, overallProgress };
  }, [activeSkills, practiceSessions]);

  const featuredSkills = useMemo(
    () =>
      [...activeSkills]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 6),
    [activeSkills]
  );

  const activeReminders = useMemo(
    () => reminders.filter((r) => r.isEnabled && !r.isDismissed).slice(0, 4),
    [reminders]
  );

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#141B26] border border-[#293A52] rounded-2xl p-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#2DD4BF]">
              Notutorr Skill Development
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F4F7FC] mt-1">My Skills</h1>
            <p className="text-xs sm:text-sm text-[#A6B1C2] mt-1">
              Build the abilities that make you a better learner, thinker and future professional.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExploreSkills}
              className="px-4 py-2.5 rounded-xl border border-[#293A52] bg-[#172235] hover:bg-[#1B293D] text-xs font-bold text-[#F4F7FC] flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#2DD4BF]" />
              <span>Explore Skills</span>
            </button>
            <button
              type="button"
              onClick={onCreateSkill}
              className="px-4 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Skill</span>
            </button>
          </div>
        </div>

        {/* Four Analytical Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#A6B1C2]">Active Skills</span>
              <Layers className="w-4 h-4 text-[#3294FF]" />
            </div>
            <div className="text-2xl font-bold text-[#F4F7FC]">{stats.learningCount}</div>
            <p className="text-[11px] text-[#778397]">Currently in progress</p>
          </div>

          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#A6B1C2]">Completed Skills</span>
              <CheckCircle2 className="w-4 h-4 text-[#2DD4BF]" />
            </div>
            <div className="text-2xl font-bold text-[#F4F7FC]">{stats.completedCount}</div>
            <p className="text-[11px] text-[#778397]">Milestones mastered</p>
          </div>

          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#A6B1C2]">Practice Hours</span>
              <Clock className="w-4 h-4 text-[#3294FF]" />
            </div>
            <div className="text-2xl font-bold text-[#F4F7FC]">{stats.totalHours}h</div>
            <p className="text-[11px] text-[#778397]">Cumulative logged time</p>
          </div>

          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#A6B1C2]">Overall Progress</span>
              <TrendingUp className="w-4 h-4 text-[#2DD4BF]" />
            </div>
            <div className="text-2xl font-bold text-[#F4F7FC]">{stats.overallProgress}%</div>
            <div className="w-full h-1.5 rounded-full bg-[#101319] overflow-hidden">
              <div
                className="h-full bg-[#1677F8] rounded-full transition-all"
                style={{ width: `${stats.overallProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Optional Reminders Strip */}
        {activeReminders.length > 0 && (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#2DD4BF]">
              <Bell className="w-3.5 h-3.5" />
              <span>Upcoming Reminders</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {activeReminders.map((rm) => (
                <div
                  key={rm.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#293A52]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#F4F7FC] truncate">{rm.title}</div>
                    {rm.dueDate && (
                      <div className="text-[10px] text-[#A6B1C2]">Due {rm.dueDate}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDismissReminder(rm.id)}
                    className="text-[11px] font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Skills Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#F4F7FC]">My Current Skills</h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onGoToPractice}
                className="text-xs font-semibold text-[#2DD4BF] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Timer className="w-3.5 h-3.5" />
                <span>Start Practice</span>
              </button>
              <button
                type="button"
                onClick={onGoToMySkills}
                className="text-xs font-bold text-[#3294FF] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View Library</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {featuredSkills.length === 0 ? (
            <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-10 text-center space-y-3">
              <Layers className="w-9 h-9 text-[#3294FF] mx-auto opacity-80" />
              <h3 className="text-base font-bold text-[#F4F7FC]">
                You haven&apos;t added any skills yet
              </h3>
              <p className="text-xs text-[#A6B1C2] max-w-md mx-auto">
                Start building your personal development journey. Choose from curated capabilities or create your own custom skill plan.
              </p>
              <div className="flex items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onCreateSkill}
                  className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white cursor-pointer"
                >
                  + Create New Skill
                </button>
                <button
                  type="button"
                  onClick={onExploreSkills}
                  className="px-4 py-2 rounded-xl border border-[#293A52] bg-[#172235] text-xs font-bold text-[#F4F7FC] cursor-pointer"
                >
                  Explore Skills
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredSkills.map((skill) => {
                const nextMilestone = skill.milestones.find((m) => !m.isCompleted);
                const hrs = (skill.totalPracticeMinutes / 60).toFixed(1);
                return (
                  <div
                    key={skill.id}
                    onClick={() => onOpenSkill(skill.id)}
                    className="bg-[#141B26] border border-[#293A52] hover:border-[#1677F8] rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-lg shrink-0">
                            {skill.icon}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-[#F4F7FC] truncate">
                              {skill.name}
                            </h3>
                            <span className="text-[11px] text-[#A6B1C2] truncate block">
                              {skill.category}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1677F8]/15 text-[#3294FF] shrink-0">
                          {skill.currentLevel}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#A6B1C2]">Progress</span>
                          <span className="font-bold text-[#F4F7FC]">{skill.progressPercent}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#101319] overflow-hidden">
                          <div
                            className="h-full bg-[#1677F8] rounded-full transition-all"
                            style={{ width: `${skill.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#293A52] flex items-center justify-between text-[11px] text-[#A6B1C2]">
                      <span className="truncate max-w-[160px]">
                        {nextMilestone ? `Next: ${nextMilestone.stageTitle}` : `${hrs}h practised`}
                      </span>
                      <span className="font-bold text-[#3294FF] shrink-0">
                        Continue &rarr;
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
