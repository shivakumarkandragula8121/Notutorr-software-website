import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Flame,
  Download,
  CheckCircle2,
  Target,
  ChevronDown,
  Sparkles,
  TrendingUp,
  Award,
  Sun,
  Sunset,
  BookOpen,
} from 'lucide-react';
import { TIMETABLE_PERFORMANCE_STATS, downloadPerformanceReportPDF } from '../../../data/performanceData';
import { STUDY_PLAN_BANNER, STUDY_PLAN_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { ReportPeriod } from '../../../types/performance';
import { useExam } from '../../../context/ExamContext';

interface TimeTablePerformanceViewProps {
  onBack: () => void;
}

export const TimeTablePerformanceView: React.FC<TimeTablePerformanceViewProps> = ({ onBack }) => {
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const stats = TIMETABLE_PERFORMANCE_STATS;

  const handleDownload = (period: ReportPeriod) => {
    downloadPerformanceReportPDF(period);
    setIsDownloadOpen(false);
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Time Table Performance Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={STUDY_PLAN_BANNER}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = STUDY_PLAN_BANNER_PUBLIC;
          }}
          alt="Time Table Performance Banner"
          className="w-full h-full object-cover object-center"
          width={1920}
          height={800}
          loading="eager"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-black/30 flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="absolute top-4 left-4 sm:top-5 sm:left-6">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-semibold border border-white/25 transition-all shadow-sm active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Performance</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-white/40 shadow-sm mb-2">
            <Calendar className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-[11px] font-bold tracking-wide uppercase text-amber-800">
              {useExam().activeMeta.headerBadge} · Time Table &amp; Study Completion Analytics
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">
            Time Table Performance
          </h1>

          <p className="text-xs sm:text-sm text-slate-200 font-medium max-w-xl mt-1 line-clamp-1 drop-shadow">
            Recorded daily study completion, target vs actual study hours, slot adherence, and active discipline streaks.
          </p>

          <div className="absolute top-4 right-4 sm:top-5 sm:right-6">
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDownloadOpen(!isDownloadOpen)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold border border-slate-200 transition-all shadow-md active:scale-95"
              >
                <Download className="w-3.5 h-3.5 text-amber-600" />
                <span>Download Report PDF</span>
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </button>

              {isDownloadOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl p-1.5 z-50 text-left animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    Select Report Interval
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownload('daily')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-700 transition-colors flex items-center justify-between"
                  >
                    <span>Day Progress Report</span>
                    <span className="text-[10px] font-bold text-amber-600 bg-amber-100/60 px-1.5 py-0.5 rounded">Today</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload('weekly')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-700 transition-colors flex items-center justify-between"
                  >
                    <span>Weekly Adherence Report</span>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">7 Days</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload('monthly')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-700 transition-colors flex items-center justify-between"
                  >
                    <span>Monthly Progress Report</span>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">30 Days</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload('overall')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-700 transition-colors flex items-center justify-between"
                  >
                    <span>Overall Target Progress</span>
                    <span className="text-[10px] font-bold text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded">Master</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. MAIN CONTENT AREA */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 flex flex-col gap-6">
        {/* TOP SUMMARY STATS GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {/* Card 1: Daily Target */}
          <div className="rounded-2xl p-4 bg-white border border-[#E8E5DF] shadow-[0_4px_12px_-2px_rgba(100,116,139,0.05),inset_0_1px_2px_rgba(255,255,255,0.9)] flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Daily Target</span>
            <span className="text-xl sm:text-2xl font-black text-slate-800 mt-1">{stats.dailyTargetHours}h</span>
            <span className="text-[11px] font-semibold text-slate-500 mt-0.5">Assigned per day</span>
          </div>

          {/* Card 2: Actual Daily Average */}
          <div className="rounded-2xl p-4 bg-white border border-[#E8E5DF] shadow-[0_4px_12px_-2px_rgba(100,116,139,0.05),inset_0_1px_2px_rgba(255,255,255,0.9)] flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Actual Daily Avg</span>
            <span className="text-xl sm:text-2xl font-black text-amber-600 mt-1">{stats.averageCompletedDailyHours}h</span>
            <span className="text-[11px] font-semibold text-emerald-600 mt-0.5">95.3% of target</span>
          </div>

          {/* Card 3: Weekly Adherence */}
          <div className="rounded-2xl p-4 bg-white border border-[#E8E5DF] shadow-[0_4px_12px_-2px_rgba(100,116,139,0.05),inset_0_1px_2px_rgba(255,255,255,0.9)] flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Weekly Adherence</span>
            <span className="text-xl sm:text-2xl font-black text-emerald-600 mt-1">{stats.weeklyAdherencePercentage}%</span>
            <span className="text-[11px] font-semibold text-slate-500 mt-0.5">High consistency</span>
          </div>

          {/* Card 4: Monthly Adherence */}
          <div className="rounded-2xl p-4 bg-white border border-[#E8E5DF] shadow-[0_4px_12px_-2px_rgba(100,116,139,0.05),inset_0_1px_2px_rgba(255,255,255,0.9)] flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Monthly Adherence</span>
            <span className="text-xl sm:text-2xl font-black text-indigo-600 mt-1">{stats.monthlyAdherencePercentage}%</span>
            <span className="text-[11px] font-semibold text-slate-500 mt-0.5">30-day baseline</span>
          </div>

          {/* Card 5: Active Study Streak */}
          <div className="rounded-2xl p-4 bg-white border border-[#E8E5DF] shadow-[0_4px_12px_-2px_rgba(100,116,139,0.05),inset_0_1px_2px_rgba(255,255,255,0.9)] flex flex-col">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Streak</span>
              <Flame className="w-3.5 h-3.5 text-orange-500" />
            </div>
            <span className="text-xl sm:text-2xl font-black text-orange-600 mt-1">{stats.activeStudyStreakDays} Days</span>
            <span className="text-[11px] font-semibold text-slate-500 mt-0.5">Record: {stats.longestStreakDays} days</span>
          </div>

          {/* Card 6: Total Monthly Hours */}
          <div className="rounded-2xl p-4 bg-white border border-[#E8E5DF] shadow-[0_4px_12px_-2px_rgba(100,116,139,0.05),inset_0_1px_2px_rgba(255,255,255,0.9)] flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Hours Logged</span>
            <span className="text-xl sm:text-2xl font-black text-teal-600 mt-1">{stats.totalLoggedHoursMonth}h</span>
            <span className="text-[11px] font-semibold text-slate-500 mt-0.5">This month so far</span>
          </div>
        </div>

        {/* SECTION 1: 7-DAY DAY-BY-DAY RECORDED COMPLETION LOGS */}
        <div className="rounded-3xl p-6 bg-white border border-[#E8E5DF] shadow-[0_10px_25px_-5px_rgba(100,116,139,0.06),inset_0_2px_4px_rgba(255,255,255,0.95)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <h3 className="text-base font-bold text-slate-800">
                  Daily Study Completion Log (Past 7 Days)
                </h3>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Every study session, topic reading, and mock practice recorded against your daily target.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Target Discipline: 94.2%</span>
            </div>
          </div>

          {/* Day-by-Day Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 mt-4">
            {stats.last7Days.map((day, idx) => (
              <div
                key={day.date}
                className={`rounded-2xl p-3.5 flex flex-col justify-between border transition-all ${
                  idx === 0
                    ? 'bg-amber-50/70 border-amber-300 shadow-sm'
                    : 'bg-slate-50/80 border-slate-200/90 hover:bg-white hover:shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-800">{day.dayName}</span>
                    <span className="text-[10px] font-bold text-slate-400">{day.date}</span>
                  </div>

                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-lg font-black text-slate-800">{day.completedHours}h</span>
                    <span className="text-xs font-semibold text-slate-400">/ {day.targetHours}h</span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        day.adherencePercentage >= 95
                          ? 'bg-emerald-500'
                          : day.adherencePercentage >= 85
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.min(100, day.adherencePercentage)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-600">{day.topicsCompletedCount} topics</span>
                  <span
                    className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                      day.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {day.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Time Table Summary Footnote */}
          <div className="mt-5 p-3 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 leading-relaxed font-medium">
              <strong className="text-slate-800">Automated Completion Verification:</strong> Study completion is automatically tracked through time spent in the Learning Space, notes reviewed, PYQ sets submitted, and scheduled timetable timer check-ins. Consistent adherence ensures 100% syllabus coverage 45 days before UPSC Prelims 2027.
            </div>
          </div>
        </div>

        {/* SECTION 2: STUDY SLOTS COMPLIANCE & ACCURACY */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Slot Adherence Cards */}
          <div className="rounded-3xl p-6 bg-white border border-[#E8E5DF] shadow-[0_10px_25px_-5px_rgba(100,116,139,0.06),inset_0_2px_4px_rgba(255,255,255,0.95)]">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Target className="w-4 h-4 text-indigo-600" />
              <h3 className="text-base font-bold text-slate-800">
                Study Slot Adherence Breakdown
              </h3>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1 mb-4">
              Punctuality and completion consistency across your 4 primary daily study blocks.
            </p>

            <div className="space-y-3.5">
              {stats.slotAdherence.map((slot, idx) => (
                <div
                  key={slot.slotName}
                  className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-slate-300 transition-all shadow-[0_2px_8px_-2px_rgba(100,116,139,0.04)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {idx === 0 && <Sun className="w-4 h-4 text-amber-500" />}
                      {idx === 1 && <BookOpen className="w-4 h-4 text-blue-500" />}
                      {idx === 2 && <TrendingUp className="w-4 h-4 text-emerald-500" />}
                      {idx === 3 && <Sunset className="w-4 h-4 text-purple-500" />}
                      <span className="text-xs font-bold text-slate-800">{slot.slotName}</span>
                    </div>
                    <span className="text-xs font-black text-indigo-600">{slot.adherencePercentage}%</span>
                  </div>

                  <div className="flex items-center justify-between mt-1 text-[11px] text-slate-500 font-medium">
                    <span>{slot.timing}</span>
                    <span className="text-slate-600 font-semibold">{slot.assignedTask}</span>
                  </div>

                  <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2.5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${slot.adherencePercentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Target Milestone Progress Card */}
          <div className="rounded-3xl p-6 bg-white border border-[#E8E5DF] shadow-[0_10px_25px_-5px_rgba(100,116,139,0.06),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Award className="w-4 h-4 text-teal-600" />
                <h3 className="text-base font-bold text-slate-800">
                  Target Completion Goals (CSE 2027 Road Map)
                </h3>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-1 mb-4">
                Milestones achieved based on your daily study completion velocity.
              </p>

              <div className="space-y-3">
                {/* Milestone 1 */}
                <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200/80">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-900">Phase 1: Core GS Foundational Reading</span>
                    <span className="text-xs font-extrabold text-emerald-700">100% Completed</span>
                  </div>
                  <div className="w-full bg-emerald-200/60 rounded-full h-1.5 mt-2">
                    <div className="h-full rounded-full bg-emerald-600 w-full" />
                  </div>
                  <span className="text-[10px] text-emerald-700 font-medium mt-1 block">
                    Polity, Modern History, Physical Geography & Macroeconomics covered.
                  </span>
                </div>

                {/* Milestone 2 */}
                <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-200/80">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-900">Phase 2: Comprehensive Advanced & Optional</span>
                    <span className="text-xs font-extrabold text-amber-700">74.2% In Progress</span>
                  </div>
                  <div className="w-full bg-amber-200/60 rounded-full h-1.5 mt-2">
                    <div className="h-full rounded-full bg-amber-600" style={{ width: '74.2%' }} />
                  </div>
                  <span className="text-[10px] text-amber-700 font-medium mt-1 block">
                    Ethics Case Studies, Optional Paper 1, Governance & Environment ongoing.
                  </span>
                </div>

                {/* Milestone 3 */}
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Phase 3: High-Yield Revision & Full Mock Drills</span>
                    <span className="text-xs font-extrabold text-slate-500">Upcoming (Jan 2027)</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                    <div className="h-full rounded-full bg-slate-400" style={{ width: '20%' }} />
                  </div>
                  <span className="text-[10px] text-slate-500 font-medium mt-1 block">
                    Full-length exam simulations, Mains answer writing marathons.
                  </span>
                </div>
              </div>
            </div>

            {/* Quick action buttons */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Need diagnostic report?</span>
              <button
                type="button"
                onClick={() => handleDownload('weekly')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-sm active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Weekly PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter text="Notutorr IAS Academy · Daily Study Schedule & Timetable Adherence Performance" />
    </div>
  );
};
