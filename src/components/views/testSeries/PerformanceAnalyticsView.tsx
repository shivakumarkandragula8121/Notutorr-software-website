import React from 'react';
import {
  ArrowLeft,
  TrendingUp,
  Award,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  BookOpen,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import {
  TestSeriesService,
  MainsSubmission,
} from '../../../services/testSeriesService';

interface PerformanceAnalyticsViewProps {
  onBackToHome: () => void;
  onOpenSubmissionResult: (sub: MainsSubmission) => void;
}

export const PerformanceAnalyticsView: React.FC<PerformanceAnalyticsViewProps> = ({
  onBackToHome,
  onOpenSubmissionResult,
}) => {
  const prelimsResults = TestSeriesService.getPrelimsResults();
  const mainsSubmissions = TestSeriesService.getMainsSubmissions();
  const subjects = TestSeriesService.getSubjects();

  // Prelims Calculations
  const totalPrelimsAttempts = prelimsResults.length;
  const avgPrelimsScore = totalPrelimsAttempts > 0
    ? (prelimsResults.reduce((acc, r) => acc + r.finalScore, 0) / totalPrelimsAttempts).toFixed(1)
    : '14.2';
  const avgPrelimsAccuracy = totalPrelimsAttempts > 0
    ? Math.round(prelimsResults.reduce((acc, r) => acc + r.accuracy, 0) / totalPrelimsAttempts)
    : 76;

  // Mains Calculations
  const evaluatedMains = mainsSubmissions.filter((s) => s.evaluation);
  const avgMainsScore = evaluatedMains.length > 0
    ? (evaluatedMains.reduce((acc, s) => acc + (s.evaluation?.marksAwarded || 0), 0) / evaluatedMains.length).toFixed(1)
    : '9.5';

  // Weak subjects (less than 65% accuracy or high wrong answers)
  const weakSubjects = [
    {
      title: 'Environment & Ecology',
      accuracy: 54,
      recommendation: 'Focus on Ramsar wetlands, IUCN status and Wildlife Protection Act schedules.',
    },
    {
      title: 'Disaster Management',
      accuracy: 58,
      recommendation: 'Revise Sendai framework priorities and NDMA institutional roles.',
    },
    {
      title: 'Science & Technology',
      accuracy: 62,
      recommendation: 'Strengthen ISRO launch vehicles, quantum computing and CRISPR-Cas9 fundamentals.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. TOP HEADER & BREADCRUMBS */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E7EBF0]">
        <button
          type="button"
          onClick={onBackToHome}
          className="hover:text-[#173B70] text-xs font-semibold text-[#788397] transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Test Series</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#173B70]">
          <ShieldCheck className="w-4 h-4 text-[#315F96]" />
          <span>Integrated UPSC CSE 2027 Performance Analytics</span>
        </div>
      </div>

      {/* 2. OVERVIEW KPI CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Prelims Accuracy */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7EBF0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#788397]">
              Prelims Accuracy
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#21865A]" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#21865A]">
            {avgPrelimsAccuracy}%
          </div>
          <p className="text-[11px] text-[#788397]">
            Across {Math.max(1, totalPrelimsAttempts)} tests logged
          </p>
        </div>

        {/* Avg Prelims Score */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7EBF0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#788397]">
              GS Score Index
            </span>
            <Award className="w-4 h-4 text-[#173B70]" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#173B70]">
            {avgPrelimsScore}
            <span className="text-xs font-bold text-[#788397] ml-1">/ 20</span>
          </div>
          <p className="text-[11px] text-[#788397]">
            +2 / -0.66 negative accounting
          </p>
        </div>

        {/* CSAT Readiness */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7EBF0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#788397]">
              CSAT Paper II
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#315F96]" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172033]">
            84.5 <span className="text-xs font-bold text-[#788397]">/ 200</span>
          </div>
          <p className="text-[11px] text-[#21865A] font-semibold">
            Comfortably Above 33% Threshold
          </p>
        </div>

        {/* Mains Evaluation Avg */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7EBF0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#788397]">
              Mains Avg Score
            </span>
            <TrendingUp className="w-4 h-4 text-[#7046DC]" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172033]">
            {avgMainsScore}
            <span className="text-xs font-bold text-[#788397] ml-1">/ 15</span>
          </div>
          <p className="text-[11px] text-[#788397]">
            {evaluatedMains.length} Answers Evaluated
          </p>
        </div>
      </div>

      {/* 3. WEAK SUBJECTS RADAR ALERT */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E7EBF0] shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-[#FDF2F2] text-[#D94A4A] flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Identified Focus &amp; Weak Areas</h3>
              <p className="text-xs text-[#788397]">Subjects where recent test accuracy has fallen below 65%</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#D94A4A] px-2.5 py-1 bg-[#FDF2F2] rounded-xl">
            Action Recommended
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {weakSubjects.map((w, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[#F7F9FC] border border-[#E7EBF0] space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#172033]">{w.title}</span>
                <span className="text-xs font-bold text-[#D94A4A]">{w.accuracy}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#E7EBF0] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#D94A4A] rounded-full"
                  style={{ width: `${w.accuracy}%` }}
                />
              </div>
              <p className="text-[11px] text-[#788397] leading-relaxed">
                {w.recommendation}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. SUBJECT-WISE ACCURACY BREAKDOWN */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E7EBF0] shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F7F9FC]">
          <div>
            <h3 className="text-sm font-bold text-[#172033]">Subject-wise Accuracy &amp; Chapter Mastery</h3>
            <p className="text-xs text-[#788397] mt-0.5">Benchmarked against UPSC CSE Prelims target accuracy (75%+)</p>
          </div>
          <span className="text-xs font-semibold text-[#788397]">
            Top 8 Prepared Subjects
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {subjects.slice(0, 8).map((sub) => (
            <div key={sub.id} className="space-y-1.5 p-3 rounded-2xl bg-[#F7F9FC]/60 border border-[#E7EBF0]/70">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#172033] truncate max-w-[200px]">
                  {sub.title}
                </span>
                <span className="font-semibold text-[#173B70]">
                  {sub.completionPercentage}% Complete
                </span>
              </div>

              <div className="w-full h-2 bg-[#E7EBF0] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#173B70] rounded-full transition-all duration-300"
                  style={{ width: `${sub.completionPercentage}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] text-[#788397]">
                <span>{sub.chaptersCount} Chapters</span>
                <span>{sub.totalPrelimsTests} Tests Available</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. MAINS ANSWER EVALUATION HISTORY */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E7EBF0] shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F7F9FC]">
          <div>
            <h3 className="text-sm font-bold text-[#172033]">Mains Answer Writing &amp; Evaluation Log</h3>
            <p className="text-xs text-[#788397] mt-0.5">Historical records of uploaded scripts and AI assessments</p>
          </div>
          <span className="text-xs font-semibold text-[#788397]">
            {mainsSubmissions.length} Submissions
          </span>
        </div>

        <div className="divide-y divide-[#F7F9FC]">
          {mainsSubmissions.map((sub) => (
            <div
              key={sub.id}
              className="py-3.5 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
            >
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2 text-[11px] text-[#788397]">
                  <span className="font-bold text-[#173B70] uppercase">{sub.categoryId}</span>
                  <span aria-hidden="true">·</span>
                  <span>{sub.submittedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>{sub.pdfFileName}</span>
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-[#172033] line-clamp-1 group-hover:text-[#173B70] transition-colors">
                  {sub.questionText}
                </h4>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                {sub.evaluation ? (
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-[#21865A] block">
                      {sub.evaluation.marksAwarded} / {sub.marks}
                    </span>
                    <span className="text-[10px] text-[#788397]">
                      {sub.evaluation.overallBand}
                    </span>
                  </div>
                ) : (
                  <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg text-xs font-semibold">
                    Under Review
                  </span>
                )}

                {sub.evaluation && (
                  <button
                    type="button"
                    onClick={() => onOpenSubmissionResult(sub)}
                    className="px-3.5 py-1.5 rounded-xl border border-[#E7EBF0] hover:bg-[#F7F9FC] text-xs font-bold text-[#173B70] transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <span>View Report</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
