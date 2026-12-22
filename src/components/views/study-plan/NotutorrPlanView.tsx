import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Compass,
  Calendar,
  Clock,
  CheckCircle2,
  Award,
  Trophy,
  FileCheck2,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from 'lucide-react';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { StudyPlanPageHeader } from './StudyPlanPageHeader';
import { adminService, buildDefault300DayMasterPlan } from '../../../services/adminService';
import { StudyPlanConfig, NotutorrMasterPlanConfig } from '../../../types/admin';

interface NotutorrPlanViewProps {
  onBack: () => void;
}

type PhaseFilter = 'all' | 'Phase 1 (Days 1-100)' | 'Phase 2 (Days 101-200)' | 'Phase 3 (Days 201-300)' | 'milestones';

export const NotutorrPlanView: React.FC<NotutorrPlanViewProps> = ({ onBack }) => {
  const getConfig = (): StudyPlanConfig => {
    try {
      const cfg = adminService.getConfig().studyPlan;
      return {
        ...cfg,
        masterPlan: cfg.masterPlan || buildDefault300DayMasterPlan(),
      };
    } catch {
      return {
        planTitle: '300-Day UPSC CSE Comprehensive Master Plan',
        prelimsTargetDate: '2027-05-23',
        mainsTargetDate: '2027-09-17',
        dailyRecommendedHours: 7,
        bannerUrl: '',
        notifications: [],
        masterPlan: buildDefault300DayMasterPlan(),
      };
    }
  };

  const [studyPlanConfig, setStudyPlanConfig] = useState<StudyPlanConfig>(() => getConfig());
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('all');
  const [expandedWeekId, setExpandedWeekId] = useState<string | null>('week-1');

  useEffect(() => {
    const handleSync = () => setStudyPlanConfig(getConfig());
    window.addEventListener('notutorr:admin_updated', handleSync);
    return () => window.removeEventListener('notutorr:admin_updated', handleSync);
  }, []);

  const calculateDaysRemaining = (targetDateStr: string) => {
    try {
      const target = new Date(targetDateStr).getTime();
      const now = new Date().getTime();
      const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
      return diff > 0 ? diff : 0;
    } catch {
      return 180;
    }
  };

  const prelimsDays = calculateDaysRemaining(studyPlanConfig.prelimsTargetDate);
  const mainsDays = calculateDaysRemaining(studyPlanConfig.mainsTargetDate);
  const masterPlan: NotutorrMasterPlanConfig = studyPlanConfig.masterPlan || buildDefault300DayMasterPlan();

  const filteredWeeks = masterPlan.weeks.filter((w) => {
    if (phaseFilter === 'all') return true;
    if (phaseFilter === 'milestones') return w.milestoneType !== 'none';
    return w.phase === phaseFilter;
  });

  const getMilestoneBadge = (type: string, label?: string) => {
    switch (type) {
      case 'grand_1':
      case 'grand_2':
      case 'grand_3':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Trophy className="w-3.5 h-3.5" />
            {label || 'Grand Test'}
          </span>
        );
      case 'full_test_series':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <Sparkles className="w-3.5 h-3.5" />
            {label || 'Full Test Series Unlocked'}
          </span>
        );
      case 'monthly':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-300">
            <FileCheck2 className="w-3.5 h-3.5" />
            {label || 'Monthly Test'}
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in duration-200">
      {/* Top Navigation */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <button
          type="button"
          onClick={onBack}
          className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E8E5DF] text-xs font-bold text-slate-700 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/50 shadow-2xs transition-all cursor-pointer active:scale-95"
          title="Return to Study Plan Landing Page"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Study Plan</span>
        </button>

        <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
          {masterPlan.totalDays}-Day Week-Wise Master Blueprint
        </span>
      </div>

      {/* Official Plan Title Header Card (Managed from Study Plan Admin Panel) */}
      <StudyPlanPageHeader
        pageKey="notutorr-plan"
        icon={<Compass className="w-6 h-6" />}
        iconBgClass="bg-[#0052CC] text-white"
      />

      {/* Target Exam & Plan KPI Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#E8E5DF] shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Prelims Target</span>
            <div className="text-xl font-black text-slate-900">{prelimsDays} Days</div>
            <span className="text-[10px] text-slate-400 font-mono">{studyPlanConfig.prelimsTargetDate}</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#E8E5DF] shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mains Target</span>
            <div className="text-xl font-black text-slate-900">{mainsDays} Days</div>
            <span className="text-[10px] text-slate-400 font-mono">{studyPlanConfig.mainsTargetDate}</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#E8E5DF] shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Daily Study Quota</span>
            <div className="text-xl font-black text-emerald-700">{studyPlanConfig.dailyRecommendedHours} Hrs / Day</div>
            <span className="text-[10px] text-emerald-600 font-medium">{masterPlan.totalDays}-Day Schedule</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#E8E5DF] shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Weekly Tests</span>
            <div className="text-xl font-black text-purple-700">{masterPlan.weeklyTestMarks} Marks</div>
            <span className="text-[10px] text-purple-600 font-medium">Full Test Series: Day {masterPlan.fullTestSeriesUnlockDay}+</span>
          </div>
        </div>
      </div>

      {/* Real Exam Pattern & Assessment Rules */}
      <div className="p-5 bg-white rounded-3xl border border-[#E8E5DF] shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <ShieldCheck className="w-4 h-4 text-[#0052CC]" />
          <span>Real UPSC Exam Pattern & Assessment Architecture</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-100 text-slate-700 leading-relaxed">
            <div className="font-bold text-blue-900 mb-1">Weekly & Monthly Tests</div>
            {masterPlan.weeklyTestRuleSummary}
          </div>
          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100 text-slate-700 leading-relaxed">
            <div className="font-bold text-amber-900 mb-1">Prelims Pattern</div>
            {masterPlan.prelimsPatternSummary}
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-slate-700 leading-relaxed">
            <div className="font-bold text-emerald-900 mb-1">Mains & Day {masterPlan.fullTestSeriesUnlockDay}+ Test Series</div>
            {masterPlan.mainsPatternSummary}
          </div>
        </div>

        {/* Major Milestone Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
            <div className="text-[10px] font-bold uppercase text-amber-700">3 Months (Week 13)</div>
            <div className="text-xs font-extrabold text-amber-950 mt-0.5">Grand Test 1</div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
            <div className="text-[10px] font-bold uppercase text-emerald-700">After Day {masterPlan.fullTestSeriesUnlockDay}</div>
            <div className="text-xs font-extrabold text-emerald-950 mt-0.5">Full Test Series Unlocked</div>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
            <div className="text-[10px] font-bold uppercase text-amber-700">6 Months (Week 26)</div>
            <div className="text-xs font-extrabold text-amber-950 mt-0.5">Grand Test 2</div>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
            <div className="text-[10px] font-bold uppercase text-amber-700">9 Months (Week 39)</div>
            <div className="text-xs font-extrabold text-amber-950 mt-0.5">Grand Test 3</div>
          </div>
        </div>
      </div>

      {/* Phase / Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `All Weeks (${masterPlan.weeks.length})` },
            { id: 'Phase 1 (Days 1-100)', label: 'Phase 1 (Days 1–100)' },
            { id: 'Phase 2 (Days 101-200)', label: 'Phase 2 (Days 101–200 · Test Series Active)' },
            { id: 'Phase 3 (Days 201-300)', label: 'Phase 3 (Days 201–300 · Grand Sprint)' },
            { id: 'milestones', label: 'Monthly & Grand Tests Only' },
          ] as Array<{ id: PhaseFilter; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPhaseFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              phaseFilter === tab.id
                ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-sm'
                : 'bg-white text-slate-700 border-[#E8E5DF] hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Week-by-Week Schedule Cards (Click any week to expand day-by-day reading) */}
      <div className="space-y-3">
        {filteredWeeks.map((week) => {
          const isExpanded = expandedWeekId === week.id;
          const days = week.dailyReadings && week.dailyReadings.length > 0 ? week.dailyReadings : [];
          return (
            <div
              key={week.id}
              className={`rounded-2xl border transition-all bg-white shadow-2xs overflow-hidden ${
                week.milestoneType.startsWith('grand_')
                  ? 'border-amber-300 ring-1 ring-amber-200'
                  : week.milestoneType === 'full_test_series'
                  ? 'border-emerald-300 ring-1 ring-emerald-200'
                  : 'border-[#E8E5DF]'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedWeekId(isExpanded ? null : week.id)}
                className="w-full p-5 text-left flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    <div className="px-3 py-2 rounded-xl bg-[#0A2540] text-white text-center min-w-[84px]">
                      <div className="text-[10px] uppercase tracking-wider text-blue-200 font-semibold">Week</div>
                      <div className="text-lg font-black leading-tight">{week.weekNumber}</div>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#0052CC]">
                      <span>{isExpanded ? 'Hide Plan' : 'View Daily Plan'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </div>
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#0052CC] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                        {week.dayRange}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">{week.phase}</span>
                      {getMilestoneBadge(week.milestoneType, week.milestoneLabel)}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {week.subjectsAndTopics}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 pt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="font-semibold text-slate-800">{week.weeklyTestTitle}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[11px]">
                        {week.weeklyTestMarks} Marks
                      </span>
                      <span className="text-[11px] text-slate-500">· {week.weeklyTestPattern}</span>
                    </div>
                  </div>
                </div>

                {/* Right-side larger square/ad image block */}
                <div className="w-full sm:w-28 h-28 rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0 self-end md:self-center shadow-2xs">
                  {week.imageUrl ? (
                    <img
                      src={week.imageUrl}
                      alt={`Week ${week.weekNumber}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="w-7 h-7 text-slate-300" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-5 pb-5 pt-2 border-t border-slate-100 bg-slate-50/60 space-y-2 animate-in fade-in duration-150">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
                    <BookOpen className="w-3.5 h-3.5 text-[#0052CC]" />
                    <span>Day-by-Day Reading Schedule ({week.dayRange})</span>
                  </div>
                  {days.length === 0 ? (
                    <div className="text-xs text-slate-500 py-2">
                      No daily reading breakdown configured for this week yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      {days.map((d) => (
                        <div
                          key={d.dayNumber}
                          className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="flex items-start gap-3">
                            <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0052CC] border border-blue-100 text-xs font-extrabold shrink-0">
                              Day {d.dayNumber}
                            </span>
                            <div>
                              <div className="text-xs font-bold text-slate-900">{d.title}</div>
                              <div className="text-xs text-slate-600 mt-0.5">{d.readingTask}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                            {d.hours && (
                              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">
                                {d.hours} hrs
                              </span>
                            )}
                            <div className="w-14 h-14 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0">
                              {d.imageUrl ? (
                                <img
                                  src={d.imageUrl}
                                  alt={`Day ${d.dayNumber}`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <BookOpen className="w-4 h-4 text-slate-300" />
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · 300-Day Week-Wise UPSC Master Plan"
      />
    </div>
  );
};
