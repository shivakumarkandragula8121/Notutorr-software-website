import React from 'react';
import { Target, CheckCircle2, Flame, AlertCircle } from 'lucide-react';
import { StudyPlanMetrics } from '../../types/studyPlan';

interface StudyPlanGlobalProgressProps {
  metrics: StudyPlanMetrics;
  onOpenPomodoro?: () => void;
  onNavigateToTab?: (tab: any) => void;
}

export const StudyPlanGlobalProgress: React.FC<StudyPlanGlobalProgressProps> = ({
  metrics,
  onOpenPomodoro,
  onNavigateToTab,
}) => {
  return (
    <div className="w-full bg-white rounded-xl border border-[#E8EAF0] p-4 sm:p-5 select-none shadow-2xs">
      {/* Top row with quick title and actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-4 border-b border-[#F1F3F7]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold text-xs">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
              Aspirant Preparation Index
            </h3>
            <p className="text-[11px] text-[#64748B]">
              Real-time syllabus completion across Prelims, Mains & Optional
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {metrics.pendingBacklogsCount > 0 && (
            <button
              onClick={() => onNavigateToTab && onNavigateToTab('personalized')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-medium transition-colors cursor-pointer"
            >
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              <span>{metrics.pendingBacklogsCount} Backlog Topics</span>
            </button>
          )}

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs text-[#0F172A] font-mono">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            <span>Today: {metrics.dailyCompletedHours}h / {metrics.dailyPlannedHours}h</span>
          </div>
        </div>
      </div>

      {/* Grid of 4 key progress indicators */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Overall Syllabus */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748B] font-medium">Overall Syllabus</span>
            <span className="font-bold font-mono text-[#0F172A]">{metrics.overallCompletionPercent}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, metrics.overallCompletionPercent)}%` }}
            />
          </div>
          <p className="text-[10px] text-[#94A3B8]">10-Month Integrated Plan</p>
        </div>

        {/* Prelims Preparedness */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748B] font-medium">Prelims Coverage</span>
            <span className="font-bold font-mono text-emerald-700">{metrics.prelimsProgressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, metrics.prelimsProgressPercent)}%` }}
            />
          </div>
          <p className="text-[10px] text-[#94A3B8]">GS Paper 1 + CSAT</p>
        </div>

        {/* Mains Preparedness */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748B] font-medium">Mains Answer Writing</span>
            <span className="font-bold font-mono text-purple-700">{metrics.mainsProgressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-600 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, metrics.mainsProgressPercent)}%` }}
            />
          </div>
          <p className="text-[10px] text-[#94A3B8]">GS 1-4 + Essay</p>
        </div>

        {/* Optional Subject */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748B] font-medium">Optional Subject</span>
            <span className="font-bold font-mono text-indigo-700">{metrics.optionalProgressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, metrics.optionalProgressPercent)}%` }}
            />
          </div>
          <p className="text-[10px] text-[#94A3B8]">Paper 1 & Paper 2 (500 Marks)</p>
        </div>
      </div>
    </div>
  );
};
