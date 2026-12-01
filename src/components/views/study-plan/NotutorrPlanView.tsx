import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Compass,
  Calendar,
  Clock,
  Target,
  CheckCircle2,
  ChevronRight,
  BookOpen,
  Award,
  Layers,
  Sparkles,
} from 'lucide-react';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { adminService } from '../../../services/adminService';
import { StudyPlanConfig } from '../../../types/admin';

interface NotutorrPlanViewProps {
  onBack: () => void;
}

export const NotutorrPlanView: React.FC<NotutorrPlanViewProps> = ({ onBack }) => {
  const [studyPlanConfig, setStudyPlanConfig] = useState<StudyPlanConfig>(() => {
    try {
      return adminService.getConfig().studyPlan;
    } catch (e) {
      return {
        planTitle: '365-Day UPSC CSE 2027 Comprehensive Master Plan',
        prelimsTargetDate: '2027-05-23',
        mainsTargetDate: '2027-09-17',
        dailyRecommendedHours: 7,
        bannerUrl: '',
        notifications: [],
      } as StudyPlanConfig;
    }
  });

  const [activePhase, setActivePhase] = useState<number>(1);

  useEffect(() => {
    const handleSync = () => {
      try {
        setStudyPlanConfig(adminService.getConfig().studyPlan);
      } catch (e) {}
    };
    window.addEventListener('notutorr:admin_updated', handleSync);
    return () => window.removeEventListener('notutorr:admin_updated', handleSync);
  }, []);

  const calculateDaysRemaining = (targetDateStr: string) => {
    try {
      const target = new Date(targetDateStr).getTime();
      const now = new Date().getTime();
      const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
      return diff > 0 ? diff : 0;
    } catch (e) {
      return 180;
    }
  };

  const prelimsDays = calculateDaysRemaining(studyPlanConfig.prelimsTargetDate);
  const mainsDays = calculateDaysRemaining(studyPlanConfig.mainsTargetDate);

  const roadmapPhases = [
    {
      phaseNumber: 1,
      title: 'Phase 1: Conceptual Foundation & Core GS',
      duration: 'Months 1 to 4',
      badge: 'Foundation',
      status: 'Current Active Phase',
      focusAreas: [
        'NCERT Standard Texts (Class 6 to 12 across History, Geography, Polity, Economy)',
        'Indian Polity - Constitutional Framework, Fundamental Rights & DPSP',
        'Physical & Human Geography - Geomorphology, Climatology & Indian Geography',
        'Daily Current Affairs analysis & monthly summary compilations',
      ],
      milestones: [
        'Complete 100% of NCERT foundational summaries',
        'Attempt 5 Sectional Prelims Mini-Tests',
        'Establish consistent 7 hrs/day study routine',
      ],
    },
    {
      phaseNumber: 2,
      title: 'Phase 2: Mains Answer Writing & Optional Subject',
      duration: 'Months 5 to 8',
      badge: 'Core Mains',
      status: 'Upcoming Milestone',
      focusAreas: [
        'Optional Subject Paper 1 & 2 complete syllabus coverage',
        'Ethics, Integrity & Aptitude (GS-4) Case Study Frameworks',
        'Economy - Union Budget, Economic Survey & Macroeconomic Stability',
        'Daily 2 Questions Mains Answer Writing with peer review',
      ],
      milestones: [
        'Solve 15 years of Optional Subject PYQs',
        'Write 2 Full-length 3-hour Mains mock papers',
        'Build personal high-yield revision dossiers in Notebook',
      ],
    },
    {
      phaseNumber: 3,
      title: 'Phase 3: High-Yield Revision & Full Exam Simulation',
      duration: 'Months 9 to 12',
      badge: 'Sprint Simulator',
      status: 'Final Sprint',
      focusAreas: [
        'Full 120-minute Prelims GS Paper 1 simulations with negative marking',
        'CSAT Paper-2 Quantitative Aptitude & Critical Reading Comprehension',
        'Targeted revision of Constitutional amendments, environmental reports & maps',
        '3-hour Mains timed answer sheet upload & AI mentor evaluations',
      ],
      milestones: [
        'Attempt 25+ Full-length Prelims Mock Tests',
        'Qualify CSAT benchmark (>80 marks safely above 66.7)',
        'Revise personal formula sheets, case studies & quotes 3 times',
      ],
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in duration-200 select-none">
      {/* Top Navigation & Breadcrumb */}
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
          Academy Master Curriculum
        </span>
      </div>

      {/* Official Plan Title Header Card */}
      <div className="p-6 sm:p-7 bg-white rounded-3xl border border-[#E8E5DF] shadow-[0_4px_16px_rgba(0,0,0,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0052CC] text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/20">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0052CC] bg-[#EBF3FF] px-2.5 py-0.5 rounded-full">
                365-Day Master Roadmap
              </span>
              <span className="text-xs text-slate-400">Target Year 2027</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0A2540] mt-1">
              {studyPlanConfig.planTitle}
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Curated strategic milestones, daily study quotas, and syllabus phases designed to guide you systematically from foundational clarity to All-India examination readiness.
            </p>
          </div>
        </div>
      </div>

      {/* Target Exam Countdown Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Prelims Countdown */}
        <div className="p-5 bg-white rounded-2xl border border-[#E8E5DF] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Prelims Target
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-slate-900">{prelimsDays}</span>
              <span className="text-xs text-slate-500 font-medium">Days Remaining</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">
              Exam: {studyPlanConfig.prelimsTargetDate}
            </span>
          </div>
        </div>

        {/* Mains Countdown */}
        <div className="p-5 bg-white rounded-2xl border border-[#E8E5DF] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Mains Target
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-slate-900">{mainsDays}</span>
              <span className="text-xs text-slate-500 font-medium">Days Remaining</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">
              Exam: {studyPlanConfig.mainsTargetDate}
            </span>
          </div>
        </div>

        {/* Recommended Daily Study Hours */}
        <div className="p-5 bg-white rounded-2xl border border-[#E8E5DF] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Daily Target Quota
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-emerald-700">
                {studyPlanConfig.dailyRecommendedHours}
              </span>
              <span className="text-xs text-slate-500 font-medium">Hours / Day</span>
            </div>
            <span className="text-[10px] text-emerald-600 font-medium">
              Academy Benchmark
            </span>
          </div>
        </div>
      </div>

      {/* Phase Roadmap Tabs */}
      <div className="flex border-b border-slate-200 gap-4 sm:gap-8">
        {roadmapPhases.map((phase) => (
          <button
            key={phase.phaseNumber}
            type="button"
            onClick={() => setActivePhase(phase.phaseNumber)}
            className={`pb-3 text-xs sm:text-sm font-bold transition-all relative ${
              activePhase === phase.phaseNumber
                ? 'text-[#0052CC]'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Phase {phase.phaseNumber}: {phase.duration}
            {activePhase === phase.phaseNumber && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052CC] rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Active Phase Card */}
      {(() => {
        const current = roadmapPhases.find((p) => p.phaseNumber === activePhase) || roadmapPhases[0];
        return (
          <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-100 text-blue-800">
                    {current.badge}
                  </span>
                  <span className="text-xs font-semibold text-emerald-600">
                    ● {current.status}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  {current.title}
                </h2>
                <span className="text-xs text-slate-500">Duration: {current.duration}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Focus Areas */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider">
                  <BookOpen className="w-4 h-4 text-[#0052CC]" />
                  <span>Syllabus Coverage Pillars</span>
                </div>
                <ul className="space-y-2.5">
                  {current.focusAreas.map((area, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed bg-[#F8FAFC] p-3 rounded-xl border border-slate-100">
                      <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Milestone Checklist */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider">
                  <Target className="w-4 h-4 text-emerald-600" />
                  <span>Phase Deliverables & Checkpoints</span>
                </div>
                <ul className="space-y-2.5">
                  {current.milestones.map((milestone, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed bg-[#F0FDF4]/70 p-3 rounded-xl border border-emerald-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="font-medium">{milestone}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Watermark Footer */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · Curated 365-Day Master Study Roadmap"
      />
    </div>
  );
};
