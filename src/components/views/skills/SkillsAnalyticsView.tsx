import React, { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import type { PracticeSession, SkillItem } from '../../../types/skillsWorkspace';
import { PROFICIENCY_LEVELS } from '../../../services/skillsService';

interface SkillsAnalyticsViewProps {
  skills: SkillItem[];
  practiceSessions: PracticeSession[];
}

export const SkillsAnalyticsView: React.FC<SkillsAnalyticsViewProps> = ({
  skills,
  practiceSessions,
}) => {
  const activeSkills = useMemo(() => skills.filter((s) => !s.isArchived), [skills]);

  const metrics = useMemo(() => {
    const totalCreated = activeSkills.length;
    const currentlyLearning = activeSkills.filter((s) => s.status === 'in_progress').length;
    const completed = activeSkills.filter((s) => s.status === 'completed').length;
    const totalMinutes = practiceSessions.reduce((a, s) => a + s.durationMinutes, 0);
    const totalHours = (totalMinutes / 60).toFixed(1);
    const totalSessions = practiceSessions.length;

    const allMilestones = activeSkills.flatMap((s) => s.milestones);
    const completedMilestones = allMilestones.filter((m) => m.isCompleted).length;
    const milestoneRate =
      allMilestones.length > 0
        ? Math.round((completedMilestones / allMilestones.length) * 100)
        : 0;

    const sessionDates = new Set(practiceSessions.map((s) => s.practiceDate));
    let activeDaysLast7 = 0;
    let activeDaysLast30 = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      if (sessionDates.has(key)) {
        if (i < 7) activeDaysLast7 += 1;
        activeDaysLast30 += 1;
      }
    }

    return {
      totalCreated,
      currentlyLearning,
      completed,
      totalHours,
      totalSessions,
      milestoneRate,
      weeklyConsistency: Math.round((activeDaysLast7 / 7) * 100),
      monthlyConsistency: Math.round((activeDaysLast30 / 30) * 100),
    };
  }, [activeSkills, practiceSessions]);

  const weeklyBars = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toISOString().split('T')[0];
      const mins = practiceSessions
        .filter((s) => s.practiceDate === key)
        .reduce((a, s) => a + s.durationMinutes, 0);
      return {
        key,
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        mins,
      };
    });
  }, [practiceSessions]);

  const maxWeeklyMins = Math.max(30, ...weeklyBars.map((b) => b.mins));

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
            Real Activity Metrics
          </span>
          <h1 className="text-2xl font-bold text-[#F4F7FC] mt-0.5">Progress &amp; Analytics</h1>
          <p className="text-xs text-[#A6B1C2] mt-0.5">
            Every metric below is calculated directly from your recorded skills, milestones, and practice sessions.
          </p>
        </div>

        {/* Summary KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Skills', value: metrics.totalCreated },
            { label: 'Learning', value: metrics.currentlyLearning },
            { label: 'Completed', value: metrics.completed },
            { label: 'Total Hours', value: `${metrics.totalHours}h` },
            { label: 'Practice Sessions', value: metrics.totalSessions },
            { label: 'Weekly Consistency', value: `${metrics.weeklyConsistency}%` },
            { label: 'Monthly Consistency', value: `${metrics.monthlyConsistency}%` },
            { label: 'Milestone Rate', value: `${metrics.milestoneRate}%` },
          ].map((k) => (
            <div
              key={k.label}
              className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 space-y-1"
            >
              <span className="text-[11px] text-[#A6B1C2]">{k.label}</span>
              <div className="text-xl font-bold text-[#F4F7FC]">{k.value}</div>
            </div>
          ))}
        </div>

        {activeSkills.length === 0 && practiceSessions.length === 0 ? (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-12 text-center space-y-2">
            <BarChart3 className="w-9 h-9 text-[#3294FF] mx-auto" />
            <h3 className="text-base font-bold text-[#F4F7FC]">No analytics data yet</h3>
            <p className="text-xs text-[#A6B1C2]">
              Create a skill and log your first practice session to see your real progress charts.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Activity Graph */}
            <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-[#F4F7FC]">Weekly Activity (Minutes)</h3>
              <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
                {weeklyBars.map((b) => (
                  <div key={b.key} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[10px] text-[#A6B1C2]">{b.mins}m</span>
                    <div
                      className="w-full max-w-[34px] rounded-t-lg bg-[#1677F8]"
                      style={{
                        height: `${Math.max(4, Math.round((b.mins / maxWeeklyMins) * 100))}%`,
                      }}
                    />
                    <span className="text-[11px] font-semibold text-[#A6B1C2]">{b.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Skill-wise Progress Comparison */}
            <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-[#F4F7FC]">Skill-Wise Progress</h3>
              <div className="space-y-3">
                {activeSkills.slice(0, 6).map((s) => (
                  <div key={s.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F4F7FC] truncate">
                        {s.icon} {s.name}
                      </span>
                      <span className="font-bold text-[#3294FF]">{s.progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#101319] overflow-hidden">
                      <div
                        className="h-full bg-[#1677F8] rounded-full"
                        style={{ width: `${s.progressPercent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Proficiency Distribution */}
            <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3 lg:col-span-2">
              <h3 className="text-sm font-bold text-[#F4F7FC]">Proficiency Distribution</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {PROFICIENCY_LEVELS.map((lvl) => {
                  const count = activeSkills.filter((s) => s.currentLevel === lvl).length;
                  return (
                    <div
                      key={lvl}
                      className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52] text-center"
                    >
                      <div className="text-lg font-bold text-[#F4F7FC]">{count}</div>
                      <div className="text-[11px] text-[#A6B1C2] mt-0.5">{lvl}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
