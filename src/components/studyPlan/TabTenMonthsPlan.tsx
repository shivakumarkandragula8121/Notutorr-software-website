import React, { useState } from 'react';
import {
  Compass,
  CheckCircle2,
  Circle,
  Clock,
  ChevronDown,
  ChevronRight,
  Filter,
  Search,
  BookOpen,
  Calendar,
  Sparkles,
  Award,
} from 'lucide-react';
import { NOTUTORR_10_MONTHS_PLAN, studyPlanStorage } from '../../services/studyPlanStorage';
import { RoadmapMonth, RoadmapTopic } from '../../types/studyPlan';

interface TabTenMonthsPlanProps {
  completedTopicIds: string[];
  onToggleTopic: (topicId: string) => void;
  onOpenPomodoro: () => void;
}

export const TabTenMonthsPlan: React.FC<TabTenMonthsPlanProps> = ({
  completedTopicIds,
  onToggleTopic,
  onOpenPomodoro,
}) => {
  const [selectedPhase, setSelectedPhase] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedMonths, setExpandedMonths] = useState<number[]>([1]);

  const toggleMonthExpand = (monthNum: number) => {
    setExpandedMonths((prev) =>
      prev.includes(monthNum) ? prev.filter((m) => m !== monthNum) : [...prev, monthNum]
    );
  };

  const expandAll = () => {
    setExpandedMonths(NOTUTORR_10_MONTHS_PLAN.map((m) => m.monthNumber));
  };

  const collapseAll = () => {
    setExpandedMonths([]);
  };

  const filteredMonths = NOTUTORR_10_MONTHS_PLAN.filter((month) => {
    if (selectedPhase !== 'all' && month.phaseNumber !== selectedPhase) return false;
    if (!searchQuery.trim()) return true;

    const query = searchQuery.toLowerCase();
    const matchesMonth =
      month.monthTitle.toLowerCase().includes(query) ||
      month.theme.toLowerCase().includes(query) ||
      month.description.toLowerCase().includes(query);

    const matchesTopics = month.weeks.some((w) =>
      w.topics.some(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.subject.toLowerCase().includes(query) ||
          t.paper.toLowerCase().includes(query)
      )
    );

    return matchesMonth || matchesTopics;
  });

  // Calculate statistics
  const totalTopicsCount = NOTUTORR_10_MONTHS_PLAN.reduce(
    (acc, m) => acc + m.weeks.reduce((wAcc, w) => wAcc + w.topics.length, 0),
    0
  );

  const completedCount = completedTopicIds.length;
  const overallPercentage = Math.round((completedCount / (totalTopicsCount || 1)) * 100);

  return (
    <div className="space-y-6 select-none">
      {/* Header Controls & Filter Strip */}
      <div className="bg-white rounded-xl border border-[#E8EAF0] p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold text-xs">
                <Compass className="w-3.5 h-3.5" />
              </span>
              <h3 className="text-sm font-bold text-[#0F172A]">
                Notutorr Signature 10-Month Integrated Roadmap
              </h3>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Structured week-by-week curriculum integrating NCERT foundations, GS 1-4, Optionals and Prelims intensive test drills.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={expandAll}
              className="text-xs px-2.5 py-1 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
            >
              Expand All
            </button>
            <button
              onClick={collapseAll}
              className="text-xs px-2.5 py-1 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
            >
              Collapse All
            </button>
          </div>
        </div>

        {/* Phase selector tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => setSelectedPhase('all')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
              selectedPhase === 'all'
                ? 'bg-[#2563EB] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All 10 Months ({overallPercentage}%)
          </button>
          {[
            { phase: 1, label: 'Phase 1: Foundation (M1-2)' },
            { phase: 2, label: 'Phase 2: Core GS (M3-5)' },
            { phase: 3, label: 'Phase 3: Optional & Ethics (M6-7)' },
            { phase: 4, label: 'Phase 4: Prelims Intensive (M8-9)' },
            { phase: 5, label: 'Phase 5: Final Lap (M10)' },
          ].map((p) => (
            <button
              key={p.phase}
              onClick={() => setSelectedPhase(p.phase)}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedPhase === p.phase
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Search bar inside roadmap */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search topics in roadmap (e.g., Fundamental Rights, Monsoons, Ethics case studies, CSAT)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-[#E8EAF0] rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* List of Months */}
      <div className="space-y-4">
        {filteredMonths.map((month) => {
          const isExpanded = expandedMonths.includes(month.monthNumber);

          // Calculate month completion
          const monthTopicIds = month.weeks.flatMap((w) => w.topics.map((t) => t.id));
          const monthCompletedCount = monthTopicIds.filter((id) => completedTopicIds.includes(id)).length;
          const monthPercent = Math.round((monthCompletedCount / (monthTopicIds.length || 1)) * 100);

          return (
            <div
              key={month.monthNumber}
              className="bg-white rounded-xl border border-[#E8EAF0] overflow-hidden shadow-2xs transition-all"
            >
              {/* Month Card Header */}
              <div
                onClick={() => toggleMonthExpand(month.monthNumber)}
                className="p-4 sm:p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                      monthPercent === 100
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : monthPercent > 0
                        ? 'bg-blue-50 text-[#2563EB] border-blue-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    M{month.monthNumber}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                        {month.phaseName}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        ~{month.estimatedHours} Study Hours
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-[#0F172A] mt-1 truncate">
                      {month.monthTitle}
                    </h4>
                    <p className="text-xs text-[#64748B] line-clamp-1 mt-0.5">
                      {month.theme} · {month.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 ml-3">
                  <div className="hidden sm:flex flex-col items-end">
                    <span className="text-xs font-mono font-bold text-[#0F172A]">
                      {monthCompletedCount}/{monthTopicIds.length} Done ({monthPercent}%)
                    </span>
                    <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-200"
                        style={{ width: `${monthPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="w-7 h-7 rounded-md bg-slate-100 flex items-center justify-center text-slate-500">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </div>
                </div>
              </div>

              {/* Month Detailed Weeks & Topics */}
              {isExpanded && (
                <div className="border-t border-slate-100 bg-[#FAFAFC] p-4 sm:p-6 space-y-5 animate-in fade-in duration-150">
                  {month.weeks.map((week) => (
                    <div
                      key={week.weekNumber}
                      className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-2xs"
                    >
                      {/* Week Header */}
                      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#0F172A]">
                              {week.title}
                            </span>
                            <span className="text-[11px] text-[#64748B]">· {week.focus}</span>
                          </div>
                        </div>

                        <div className="text-[11px] text-blue-700 font-medium bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200 shrink-0">
                          🎯 Milestone: {week.milestone}
                        </div>
                      </div>

                      {/* Week's Daily Topics */}
                      <div className="divide-y divide-slate-100">
                        {week.topics.map((topic) => {
                          const isTopicDone = completedTopicIds.includes(topic.id);

                          return (
                            <div
                              key={topic.id}
                              onClick={() => onToggleTopic(topic.id)}
                              className={`p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 transition-colors ${
                                isTopicDone ? 'bg-slate-50/50' : ''
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onToggleTopic(topic.id);
                                  }}
                                  className="shrink-0"
                                >
                                  {isTopicDone ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                  ) : (
                                    <Circle className="w-5 h-5 text-slate-300 hover:text-blue-600" />
                                  )}
                                </button>

                                <div className="min-w-0">
                                  <div
                                    className={`text-xs sm:text-sm font-semibold ${
                                      isTopicDone
                                        ? 'line-through text-slate-400'
                                        : 'text-[#0F172A]'
                                    }`}
                                  >
                                    {topic.title}
                                  </div>

                                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 flex-wrap">
                                    <span className="font-medium text-slate-700">{topic.subject}</span>
                                    <span>·</span>
                                    <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 font-mono text-[10px]">
                                      {topic.paper}
                                    </span>
                                    <span>·</span>
                                    <span className="font-mono text-slate-600">
                                      {topic.durationMinutes} mins
                                    </span>
                                    {topic.resources && (
                                      <>
                                        <span>·</span>
                                        <span className="text-blue-600">📖 {topic.resources}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="shrink-0 flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenPomodoro();
                                  }}
                                  title="Study this topic with Pomodoro"
                                  className="p-1.5 rounded-md hover:bg-slate-200/70 text-slate-500 hover:text-blue-600 transition-colors"
                                >
                                  <Clock className="w-3.5 h-3.5" />
                                </button>
                                <span
                                  className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                                    isTopicDone
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {isTopicDone ? 'Completed' : 'Pending'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
