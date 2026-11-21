import React, { useState } from 'react';
import {
  Compass,
  BookOpen,
  Award,
  Calendar,
  Layers,
  ArrowRight,
  CheckCircle2,
  Clock,
  BarChart3,
  Shield,
  FileText,
  Sparkles,
  Target,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  X,
  UserCheck,
  Check,
  Zap,
} from 'lucide-react';
import { AboutUpscFaqSection } from './AboutUpscFaqSection';

interface Upsc2027StudyDashboardProps {
  onNavigateToTab: (
    tabId: 'about-upsc' | 'ten-months-plan' | 'personal-plan' | 'pyq-analysis' | 'my-timetable' | 'resource-booklist',
    subTab?: string
  ) => void;
  onOpenPomodoro?: () => void;
}

export const Upsc2027StudyDashboard: React.FC<Upsc2027StudyDashboardProps> = ({
  onNavigateToTab,
}) => {
  // Modal states for deep-dive exploration
  const [activeModal, setActiveModal] = useState<
    'prelims' | 'mains' | 'interview' | 'syllabus' | 'eligibility' | 'calendar' | null
  >(null);

  return (
    <div className="w-full space-y-8 select-text animate-in fade-in duration-200">
      {/* ============================================================== */}
      {/* 2. MAIN HERO BANNER – UPSC CSE 2027                            */}
      {/* ============================================================== */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#071328] via-[#0B1E3B] to-[#0A1830] text-white border border-slate-800 shadow-[0_12px_32px_rgba(37,122,243,0.12)] p-6 sm:p-9">
        {/* Subtle geometric & academic background glow */}
        <div className="absolute -right-24 -top-24 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Abstract subtle academic grid vector illustration on right side */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 pointer-events-none opacity-10 hidden lg:block overflow-hidden">
          <svg className="w-full h-full" viewBox="0 0 400 400" fill="none" stroke="currentColor">
            <circle cx="200" cy="200" r="160" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="200" cy="200" r="120" strokeWidth="1" />
            <circle cx="200" cy="200" r="80" strokeWidth="1.5" />
            <path d="M 200 40 L 200 360 M 40 200 L 360 200" strokeWidth="1" strokeDasharray="2 2" />
            <polygon points="200,80 280,240 120,240" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            {/* Small Label */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-[11px] font-bold tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>YOUR CIVIL SERVICES JOURNEY</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              UPSC CSE 2027
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed max-w-xl">
              Your personalized roadmap to becoming a Civil Servant. Master the complete General Studies syllabus, analytical CSAT, and high-scoring Mains answer writing.
            </p>

            {/* Three Key Statistics */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-3 border-t border-slate-700/60 max-w-lg">
              <div>
                <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                  03
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 font-medium mt-0.5">
                  Examination Stages
                </div>
                <div className="text-[10px] text-blue-400 hidden sm:block">
                  Prelims · Mains · Interview
                </div>
              </div>

              <div>
                <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                  09
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 font-medium mt-0.5">
                  Mains Papers
                </div>
                <div className="text-[10px] text-blue-400 hidden sm:block">
                  1,750 Written Marks
                </div>
              </div>

              <div>
                <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                  10
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 font-medium mt-0.5">
                  Years of PYQ Analysis
                </div>
                <div className="text-[10px] text-blue-400 hidden sm:block">
                  Prelims &amp; Mains Trends
                </div>
              </div>
            </div>

            {/* Prominent Action Button */}
            <div className="pt-2">
              <button
                onClick={() => onNavigateToTab('ten-months-plan')}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-[18px] bg-[#257AF3] hover:bg-[#1C6DE6] text-white font-bold text-xs sm:text-sm transition-all shadow-[0_6px_18px_rgba(37,122,243,0.35)] active:scale-95 cursor-pointer"
              >
                <span>Explore Your Preparation Roadmap</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Academic Illustration Badge / Mini Summary Card on right */}
          <div className="hidden lg:flex flex-col gap-3 w-72 shrink-0 bg-white/5 backdrop-blur-xs border border-white/10 rounded-[22px] p-5 text-xs text-slate-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="font-semibold text-white">Target Batch 2027</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                Batch Active
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Total All-India Vacancies:</span>
                <span className="font-bold text-white">~1,050 Posts</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Prelims Qualifying Rate:</span>
                <span className="font-bold text-white">~2.2% of Candidates</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Final Interview Call:</span>
                <span className="font-bold text-white">~2.5x Vacancies</span>
              </div>
            </div>
            <div className="pt-2 border-t border-white/10 text-[11px] text-blue-300 flex items-center gap-1.5 font-medium">
              <Shield className="w-3.5 h-3.5 text-blue-400" />
              <span>Standard UPSC Syllabus Architecture</span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. THREE-STAGE EXAMINATION JOURNEY                             */}
      {/* ============================================================== */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#191919] tracking-tight">
            Three-Stage Examination Journey
          </h2>
          <p className="text-xs sm:text-sm text-[#858A91] mt-0.5 font-medium">
            The Civil Services Examination is conducted in three successive stages designed to test knowledge, analytical depth, and personality.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* CARD 1 – PRELIMINARY EXAMINATION */}
          <div className="bg-white hover:bg-[#FAFCFF] rounded-[22px] border border-[#E8EBF0] hover:border-[#257AF3]/40 p-6 flex flex-col justify-between transition-all duration-200 shadow-[0_4px_20px_rgba(37,122,243,0.04)] hover:shadow-[0_8px_24px_rgba(37,122,243,0.08)] group relative overflow-hidden">
            {/* Stage Watermark in top right */}
            <div className="absolute top-4 right-4 text-3xl font-extrabold text-slate-100 select-none group-hover:text-blue-100 transition-colors">
              01
            </div>

            <div className="space-y-3 relative z-10">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#E7EFFC] text-[#257AF3] font-bold text-[10px] tracking-wider uppercase">
                  Stage 01
                </span>
                <span className="text-[11px] font-semibold text-[#858A91]">
                  Objective Examination
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#191919] group-hover:text-[#257AF3] transition-colors">
                  Preliminary Examination
                </h3>
                <p className="text-xs text-[#858A91] mt-1 leading-relaxed">
                  Screening test consisting of two objective papers with negative marking (1/3rd penalty).
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E8EBF0] text-xs text-[#191919]">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#257AF3] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#191919]">General Studies Paper I</span>
                    <span className="block text-[11px] text-[#858A91]">100 Questions • 200 Marks (Cut-off determining)</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#257AF3] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#191919]">CSAT Paper II</span>
                    <span className="block text-[11px] text-[#858A91]">80 Questions • 200 Marks (Qualifying @ 33% / 66 marks)</span>
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3E3] text-[#E18D30] text-[11px] font-bold">
                <Clock className="w-3 h-3 text-[#E18D30]" />
                <span>Expected Period: May – June</span>
              </div>
            </div>

            <div className="pt-5 border-t border-[#E8EBF0] mt-4 relative z-10">
              <button
                onClick={() => setActiveModal('prelims')}
                className="w-full py-2.5 px-4 rounded-[16px] bg-[#E7EFFC] hover:bg-[#257AF3] text-[#257AF3] hover:text-white border border-transparent text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <span>Explore Prelims</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* CARD 2 – MAINS WRITTEN EXAMINATION */}
          <div className="bg-white hover:bg-[#FAFCFF] rounded-[22px] border border-[#E8EBF0] hover:border-[#7046DC]/40 p-6 flex flex-col justify-between transition-all duration-200 shadow-[0_4px_20px_rgba(37,122,243,0.04)] hover:shadow-[0_8px_24px_rgba(112,70,220,0.08)] group relative overflow-hidden">
            {/* Stage Watermark */}
            <div className="absolute top-4 right-4 text-3xl font-extrabold text-slate-100 select-none group-hover:text-purple-100 transition-colors">
              02
            </div>

            <div className="space-y-3 relative z-10">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#F0EBFC] text-[#7046DC] font-bold text-[10px] tracking-wider uppercase">
                  Stage 02
                </span>
                <span className="text-[11px] font-semibold text-[#858A91]">
                  Descriptive Examination
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#191919] group-hover:text-[#7046DC] transition-colors">
                  Mains Written Examination
                </h3>
                <p className="text-xs text-[#858A91] mt-1 leading-relaxed">
                  Rigorous descriptive written testing across 9 papers evaluating analytical depth and articulate expression.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E8EBF0] text-xs text-[#191919]">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#7046DC] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#191919]">9 Written Papers (1,750 Marks)</span>
                    <span className="block text-[11px] text-[#858A91]">
                      Essay, GS I, GS II, GS III, GS IV, Optional I &amp; II
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#7046DC] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#191919]">Qualifying Language Papers</span>
                    <span className="block text-[11px] text-[#858A91]">English &amp; Indian Language (300 Marks each @ 25%)</span>
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0EBFC] text-[#7046DC] text-[11px] font-bold">
                <Clock className="w-3 h-3 text-[#7046DC]" />
                <span>Expected Period: September</span>
              </div>
            </div>

            <div className="pt-5 border-t border-[#E8EBF0] mt-4 relative z-10">
              <button
                onClick={() => setActiveModal('mains')}
                className="w-full py-2.5 px-4 rounded-[16px] bg-[#F0EBFC] hover:bg-[#7046DC] text-[#7046DC] hover:text-white border border-transparent text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <span>Explore Mains</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* CARD 3 – PERSONALITY TEST */}
          <div className="bg-white hover:bg-[#FAFCFF] rounded-[22px] border border-[#E8EBF0] hover:border-[#79B44B]/40 p-6 flex flex-col justify-between transition-all duration-200 shadow-[0_4px_20px_rgba(37,122,243,0.04)] hover:shadow-[0_8px_24px_rgba(121,180,75,0.08)] group relative overflow-hidden">
            {/* Stage Watermark */}
            <div className="absolute top-4 right-4 text-3xl font-extrabold text-slate-100 select-none group-hover:text-emerald-100 transition-colors">
              03
            </div>

            <div className="space-y-3 relative z-10">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#EFF6E9] text-[#79B44B] font-bold text-[10px] tracking-wider uppercase">
                  Stage 03
                </span>
                <span className="text-[11px] font-semibold text-[#858A91]">
                  UPSC Interview
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#191919] group-hover:text-[#79B44B] transition-colors">
                  Personality Test (Interview)
                </h3>
                <p className="text-xs text-[#858A91] mt-1 leading-relaxed">
                  Competent and unbiased board interview at Dholpur House, New Delhi assessing administrative suitability.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E8EBF0] text-xs text-[#191919]">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#79B44B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#191919]">DAF Preparation &amp; Profiling</span>
                    <span className="block text-[11px] text-[#858A91]">Detailed Application Form scrutiny, hobby &amp; cadre choices</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#79B44B] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#191919]">Mock Interviews &amp; Development</span>
                    <span className="block text-[11px] text-[#858A91]">275 Marks evaluating composure, judgement, integrity</span>
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6E9] text-[#79B44B] text-[11px] font-bold">
                <Clock className="w-3 h-3 text-[#79B44B]" />
                <span>Expected Period: Jan – April</span>
              </div>
            </div>

            <div className="pt-5 border-t border-[#E8EBF0] mt-4 relative z-10">
              <button
                onClick={() => setActiveModal('interview')}
                className="w-full py-2.5 px-4 rounded-[16px] bg-[#EFF6E9] hover:bg-[#79B44B] text-[#79B44B] hover:text-white border border-transparent text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <span>Explore Interview</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3B. FREQUENTLY ASKED QUESTIONS (FAQ) DROPDOWN BUTTONS & MODELS */}
      {/* ============================================================== */}
      <AboutUpscFaqSection />

      {/* ============================================================== */}
      {/* 4. IMPORTANT EXAMINATION RESOURCES                            */}
      {/* ============================================================== */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#191919] tracking-tight">
            UPSC Examination Resources
          </h2>
          <p className="text-xs sm:text-sm text-[#858A91] mt-0.5 font-medium">
            Essential foundational documents, syllabus breakdowns, 10-year question trends, and official UPSC notifications.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Resource 1: Official UPSC Syllabus */}
          <div
            onClick={() => setActiveModal('syllabus')}
            className="bg-white rounded-[22px] border border-[#E8EBF0] p-5 hover:border-[#257AF3]/50 transition-all duration-200 shadow-[0_4px_16px_rgba(37,122,243,0.03)] hover:shadow-[0_8px_24px_rgba(37,122,243,0.08)] cursor-pointer flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-[16px] bg-[#E7EFFC] text-[#257AF3] flex items-center justify-center font-bold group-hover:bg-[#257AF3] group-hover:text-white transition-colors">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#191919] group-hover:text-[#257AF3] transition-colors">
                  Official UPSC Syllabus
                </h3>
                <p className="text-xs text-[#858A91] mt-1 leading-relaxed">
                  Complete syllabus with paper-wise topics and subject-wise breakdown.
                </p>
              </div>
              <ul className="text-[11px] text-[#858A91] space-y-1 pt-1 font-medium">
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#257AF3]" />
                  Complete syllabus document
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#257AF3]" />
                  Paper-wise topics (GS 1 to 4)
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#257AF3]" />
                  Subject-wise micro breakdown
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[#E8EBF0] mt-3 flex items-center justify-between text-xs font-bold text-[#257AF3]">
              <span>Explore Syllabus</span>
              <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Resource 2: 10 Years PYQ Analysis */}
          <div
            onClick={() => onNavigateToTab('pyq-analysis')}
            className="bg-white rounded-[22px] border border-[#E8EBF0] p-5 hover:border-[#E18D30]/50 transition-all duration-200 shadow-[0_4px_16px_rgba(37,122,243,0.03)] hover:shadow-[0_8px_24px_rgba(225,141,48,0.08)] cursor-pointer flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-[16px] bg-[#FFF3E3] text-[#E18D30] flex items-center justify-center font-bold group-hover:bg-[#E18D30] group-hover:text-white transition-colors">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#191919] group-hover:text-[#E18D30] transition-colors">
                  10 Years PYQ Analysis
                </h3>
                <p className="text-xs text-[#858A91] mt-1 leading-relaxed">
                  Deep analysis of questions from 2015 to 2024 to decode UPSC trends.
                </p>
              </div>
              <ul className="text-[11px] text-[#858A91] space-y-1 pt-1 font-medium">
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E18D30]" />
                  Prelims question analysis
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E18D30]" />
                  Mains question analysis
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E18D30]" />
                  Topic-wise weightage trends
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[#E8EBF0] mt-3 flex items-center justify-between text-xs font-bold text-[#E18D30]">
              <span>View PYQ Trends</span>
              <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Resource 3: Eligibility & Attempts */}
          <div
            onClick={() => setActiveModal('eligibility')}
            className="bg-white rounded-[22px] border border-[#E8EBF0] p-5 hover:border-[#79B44B]/50 transition-all duration-200 shadow-[0_4px_16px_rgba(37,122,243,0.03)] hover:shadow-[0_8px_24px_rgba(121,180,75,0.08)] cursor-pointer flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-[16px] bg-[#EFF6E9] text-[#79B44B] flex items-center justify-center font-bold group-hover:bg-[#79B44B] group-hover:text-white transition-colors">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#191919] group-hover:text-[#79B44B] transition-colors">
                  Eligibility &amp; Attempts
                </h3>
                <p className="text-xs text-[#858A91] mt-1 leading-relaxed">
                  Official notification guidelines on age, attempts, and reservations.
                </p>
              </div>
              <ul className="text-[11px] text-[#858A91] space-y-1 pt-1 font-medium">
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#79B44B]" />
                  Age criteria &amp; cut-off dates
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#79B44B]" />
                  Number of attempts by category
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#79B44B]" />
                  Category-wise reservation rules
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[#E8EBF0] mt-3 flex items-center justify-between text-xs font-bold text-[#79B44B]">
              <span>Check Eligibility</span>
              <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Resource 4: Official Exam Calendar */}
          <div
            onClick={() => setActiveModal('calendar')}
            className="bg-white rounded-[22px] border border-[#E8EBF0] p-5 hover:border-[#7046DC]/50 transition-all duration-200 shadow-[0_4px_16px_rgba(37,122,243,0.03)] hover:shadow-[0_8px_24px_rgba(112,70,220,0.08)] cursor-pointer flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-[16px] bg-[#F0EBFC] text-[#7046DC] flex items-center justify-center font-bold group-hover:bg-[#7046DC] group-hover:text-white transition-colors">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#191919] group-hover:text-[#7046DC] transition-colors">
                  Official Exam Calendar
                </h3>
                <p className="text-xs text-[#858A91] mt-1 leading-relaxed">
                  UPSC notification cycle, form fill-up dates, and examination calendar.
                </p>
              </div>
              <ul className="text-[11px] text-[#858A91] space-y-1 pt-1 font-medium">
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7046DC]" />
                  Notification release dates
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7046DC]" />
                  Prelims &amp; Mains exam schedule
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7046DC]" />
                  Important DAF filing deadlines
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[#E8EBF0] mt-3 flex items-center justify-between text-xs font-bold text-[#7046DC]">
              <span>View Exam Dates</span>
              <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. PERSONALIZED PREPARATION ROADMAP                            */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] border border-[#E8EBF0] p-6 sm:p-8 space-y-6 shadow-[0_4px_24px_rgba(37,122,243,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8EBF0] pb-5">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#191919] tracking-tight">
              Your 10-Month Preparation Roadmap
            </h2>
            <p className="text-xs sm:text-sm text-[#858A91] mt-0.5 font-medium">
              Structured preparation timeline integrating NCERT foundations, GS core, Optional mastery, and Prelims mock tests.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Progress summary indicator */}
            <div className="hidden sm:block text-right">
              <span className="text-[10px] uppercase font-bold text-[#858A91] tracking-wider">Overall Progress</span>
              <div className="text-xs font-extrabold text-[#191919]">Phase 01 Active • 32% Done</div>
            </div>
            <button
              onClick={() => onNavigateToTab('ten-months-plan')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[16px] bg-[#257AF3] hover:bg-[#1C6DE6] text-white font-bold text-xs transition-all shadow-[0_4px_12px_rgba(37,122,243,0.25)] active:scale-95 cursor-pointer"
            >
              <span>View Complete Study Plan</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Horizontal Preparation Milestones Timeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Phase 1 */}
          <div className="bg-[#FAFCFF] border border-[#E8EBF0] hover:border-[#257AF3]/40 rounded-[20px] p-4 space-y-2 relative transition-all duration-200">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#257AF3] bg-[#E7EFFC] px-2.5 py-0.5 rounded-lg text-[11px]">
                Months 1–3
              </span>
              <span className="text-[11px] font-bold text-[#79B44B] flex items-center gap-1">
                <Check className="w-3 h-3" /> In Progress
              </span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-[#191919]">
              Phase 1: Foundation &amp; Core Subjects
            </h4>
            <p className="text-xs text-[#858A91] leading-relaxed">
              NCERT base mastery, Indian Polity (Laxmikanth), Modern History (Spectrum), and starting Optional Subject Paper I.
            </p>
            <div className="pt-2 text-[11px] text-[#191919] font-semibold border-t border-[#E8EBF0]">
              Target: 50 Chapters + 500 MCQs
            </div>
          </div>

          {/* Phase 2 */}
          <div className="bg-[#FAFCFF] border border-[#E8EBF0] hover:border-[#7046DC]/40 rounded-[20px] p-4 space-y-2 relative transition-all duration-200">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#7046DC] bg-[#F0EBFC] px-2.5 py-0.5 rounded-lg text-[11px]">
                Months 4–6
              </span>
              <span className="text-[11px] font-bold text-[#858A91]">
                Upcoming
              </span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-[#191919]">
              Phase 2: Economy, Geography &amp; GS-4
            </h4>
            <p className="text-xs text-[#858A91] leading-relaxed">
              Macroeconomics, Environment (PMF/Shankar), Ethics Case Studies, and initiating daily 2 Mains answers.
            </p>
            <div className="pt-2 text-[11px] text-[#191919] font-semibold border-t border-[#E8EBF0]">
              Target: Optional Syllabus Completion
            </div>
          </div>

          {/* Phase 3 */}
          <div className="bg-[#FAFCFF] border border-[#E8EBF0] hover:border-[#E18D30]/40 rounded-[20px] p-4 space-y-2 relative transition-all duration-200">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#E18D30] bg-[#FFF3E3] px-2.5 py-0.5 rounded-lg text-[11px]">
                Months 7–8
              </span>
              <span className="text-[11px] font-bold text-[#858A91]">
                Mains Drill
              </span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-[#191919]">
              Phase 3: Integration &amp; Mains Tests
            </h4>
            <p className="text-xs text-[#858A91] leading-relaxed">
              Full-length GS 1–4 simulated tests, Essay writing drills, Economic Survey, Budget, and value-addition notes.
            </p>
            <div className="pt-2 text-[11px] text-[#191919] font-semibold border-t border-[#E8EBF0]">
              Target: 12 Full-Length Mains Tests
            </div>
          </div>

          {/* Phase 4 */}
          <div className="bg-[#FAFCFF] border border-[#E8EBF0] hover:border-[#79B44B]/40 rounded-[20px] p-4 space-y-2 relative transition-all duration-200">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#79B44B] bg-[#EFF6E9] px-2.5 py-0.5 rounded-lg text-[11px]">
                Months 9–10
              </span>
              <span className="text-[11px] font-bold text-[#858A91]">
                Prelims Sprint
              </span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-[#191919]">
              Phase 4: High-Yield Prelims Drills
            </h4>
            <p className="text-xs text-[#858A91] leading-relaxed">
              Exclusive Prelims focus: 30+ Mock tests, CSAT speed solving, 1-year current affairs compilations, and 10-year PYQ revisions.
            </p>
            <div className="pt-2 text-[11px] text-[#191919] font-semibold border-t border-[#E8EBF0]">
              Target: 3,500 MCQs Solved &amp; Analyzed
            </div>
          </div>
        </div>

        {/* Quick action bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E8EBF0] text-xs text-[#858A91]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#79B44B]" />
            <span className="font-medium text-[#191919]">Integrated Prelims-cum-Mains Study Track is currently active.</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigateToTab('personal-plan')}
              className="text-[#257AF3] hover:underline font-bold cursor-pointer"
            >
              Customize Targets in My Personal Plan
            </button>
            <span>•</span>
            <button
              onClick={() => onNavigateToTab('my-timetable')}
              className="text-[#257AF3] hover:underline font-bold cursor-pointer"
            >
              Open Daily Timetable
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* MODAL 1: PRELIMS DETAILED BREAKDOWN                            */}
      {/* ============================================================== */}
      {activeModal === 'prelims' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[24px] max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-[0_20px_60px_rgba(37,122,243,0.12)] border border-[#E8EBF0] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8EBF0] pb-4">
              <div>
                <span className="text-[10px] font-bold text-[#257AF3] uppercase tracking-widest">
                  Stage 01 Exploration
                </span>
                <h3 className="text-lg font-extrabold text-[#191919]">
                  UPSC Preliminary Examination Structure
                </h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-xl text-[#858A91] hover:text-[#191919] hover:bg-[#E7EFFC] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-[#191919]">
              <div className="p-4 bg-[#E7EFFC] rounded-[18px] border border-[#257AF3]/20 space-y-1">
                <div className="font-bold text-[#257AF3]">Screening Role &amp; Cut-Off Rules</div>
                <p className="text-[#191919]/80 font-medium leading-relaxed">
                  Prelims marks are NOT counted for final rank merit. Its sole purpose is qualifying candidates for the Mains Written Examination (roughly 12-14 times the number of vacancies).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] space-y-2">
                  <h4 className="font-bold text-[#191919] text-sm">GS Paper 1</h4>
                  <ul className="space-y-1 text-[11px] text-[#858A91] font-medium">
                    <li>• <strong className="text-[#191919]">100 Questions</strong> (2 marks each = 200 Marks)</li>
                    <li>• Negative Marking: <strong className="text-[#191919]">-0.66 marks</strong> per wrong response</li>
                    <li>• Duration: 2 Hours (9:30 AM to 11:30 AM)</li>
                    <li>• Merit Cut-off: Typically 85–92 Marks for General</li>
                  </ul>
                </div>

                <div className="p-4 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] space-y-2">
                  <h4 className="font-bold text-[#191919] text-sm">CSAT Paper 2</h4>
                  <ul className="space-y-1 text-[11px] text-[#858A91] font-medium">
                    <li>• <strong className="text-[#191919]">80 Questions</strong> (2.5 marks each = 200 Marks)</li>
                    <li>• Negative Marking: <strong className="text-[#191919]">-0.83 marks</strong> per wrong response</li>
                    <li>• Duration: 2 Hours (2:30 PM to 4:30 PM)</li>
                    <li>• Qualifying Threshold: <strong className="text-[#191919]">33% (66.67 Marks)</strong></li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8EBF0]">
              <button
                onClick={() => {
                  setActiveModal(null);
                  onNavigateToTab('pyq-analysis');
                }}
                className="px-5 py-2.5 rounded-[16px] bg-[#257AF3] hover:bg-[#1C6DE6] text-white font-bold text-xs shadow-xs cursor-pointer active:scale-95 transition-all"
              >
                Analyze Prelims PYQs
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 2: MAINS DETAILED BREAKDOWN                              */}
      {/* ============================================================== */}
      {activeModal === 'mains' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[24px] max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-[0_20px_60px_rgba(37,122,243,0.12)] border border-[#E8EBF0] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8EBF0] pb-4">
              <div>
                <span className="text-[10px] font-bold text-[#7046DC] uppercase tracking-widest">
                  Stage 02 Exploration
                </span>
                <h3 className="text-lg font-extrabold text-[#191919]">
                  UPSC Mains Written Examination Structure (9 Papers)
                </h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-xl text-[#858A91] hover:text-[#191919] hover:bg-[#F0EBFC] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#191919]">
              <p className="text-[#858A91] font-medium">
                The Mains stage consists of 9 subjective, descriptive written papers conducted over 5 days. Total merit is calculated out of <strong className="text-[#191919]">1,750 marks</strong>.
              </p>

              <div className="space-y-2">
                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">Paper 1: Essay</span>
                    <span className="block text-[11px] text-[#858A91]">Two sections (Section A &amp; B) with philosophical &amp; thematic essays</span>
                  </div>
                  <span className="font-bold text-[#191919] text-xs">250 Marks</span>
                </div>

                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">Paper 2–5: General Studies I to IV</span>
                    <span className="block text-[11px] text-[#858A91]">GS-1 (History/Geo/Society), GS-2 (Polity/IR), GS-3 (Economy/Env/Sci), GS-4 (Ethics)</span>
                  </div>
                  <span className="font-bold text-[#191919] text-xs">1,000 Marks (4 × 250m)</span>
                </div>

                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">Paper 6 &amp; 7: Optional Subject Paper I &amp; II</span>
                    <span className="block text-[11px] text-[#858A91]">Chosen discipline (e.g. PSIR, Sociology, Geography, History, Anthropology)</span>
                  </div>
                  <span className="font-bold text-[#191919] text-xs">500 Marks (2 × 250m)</span>
                </div>

                <div className="p-3.5 bg-[#E7EFFC] rounded-[18px] border border-[#257AF3]/20 flex justify-between items-center text-[#257AF3]">
                  <div>
                    <span className="font-bold">Paper A &amp; B: Qualifying Languages</span>
                    <span className="block text-[11px] text-[#257AF3]/80">Any 8th Schedule Indian Language + English (Qualifying @ 25% / 75 marks)</span>
                  </div>
                  <span className="font-bold text-xs">600 Marks (Not counted in merit)</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8EBF0]">
              <button
                onClick={() => {
                  setActiveModal(null);
                  onNavigateToTab('ten-months-plan');
                }}
                className="px-5 py-2.5 rounded-[16px] bg-[#257AF3] hover:bg-[#1C6DE6] text-white font-bold text-xs shadow-xs cursor-pointer active:scale-95 transition-all"
              >
                View Mains Roadmap
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 3: INTERVIEW DETAILED BREAKDOWN                          */}
      {/* ============================================================== */}
      {activeModal === 'interview' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[24px] max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-[0_20px_60px_rgba(37,122,243,0.12)] border border-[#E8EBF0] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8EBF0] pb-4">
              <div>
                <span className="text-[10px] font-bold text-[#79B44B] uppercase tracking-widest">
                  Stage 03 Exploration
                </span>
                <h3 className="text-lg font-extrabold text-[#191919]">
                  UPSC Personality Test (275 Marks)
                </h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-xl text-[#858A91] hover:text-[#191919] hover:bg-[#EFF6E9] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#191919]">
              <p className="text-[#858A91] font-medium leading-relaxed">
                The candidate will be interviewed by a Board of competent observers having a record of career performance. Total interview allocation is <strong className="text-[#191919]">275 marks</strong> with no minimum qualifying threshold.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-4 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] space-y-1.5">
                  <span className="font-bold text-[#191919] text-xs">Core Evaluated Traits</span>
                  <ul className="space-y-1 text-[11px] text-[#858A91] font-medium">
                    <li>• Mental alertness and critical powers of assimilation</li>
                    <li>• Clear and logical exposition</li>
                    <li>• Balance of judgement and intellectual integrity</li>
                    <li>• Depth of interest in current affairs</li>
                  </ul>
                </div>

                <div className="p-4 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] space-y-1.5">
                  <span className="font-bold text-[#191919] text-xs">DAF-I &amp; DAF-II Pillars</span>
                  <ul className="space-y-1 text-[11px] text-[#858A91] font-medium">
                    <li>• Home district, socio-economic context, education</li>
                    <li>• Cadre &amp; Service preference allocations</li>
                    <li>• Extracurricular hobbies and leadership roles</li>
                    <li>• Ethical situational dilemmas</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8EBF0]">
              <button
                onClick={() => setActiveModal(null)}
                className="px-5 py-2.5 rounded-[16px] bg-[#257AF3] hover:bg-[#1C6DE6] text-white font-bold text-xs shadow-xs cursor-pointer active:scale-95 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 4: SYLLABUS DETAIL EXPLORER                              */}
      {/* ============================================================== */}
      {activeModal === 'syllabus' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[24px] max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-[0_20px_60px_rgba(37,122,243,0.12)] border border-[#E8EBF0] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8EBF0] pb-4">
              <div>
                <span className="text-[10px] font-bold text-[#257AF3] uppercase tracking-widest">
                  Curriculum Overview
                </span>
                <h3 className="text-lg font-extrabold text-[#191919]">
                  Official UPSC CSE Syllabus Breakdown
                </h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-xl text-[#858A91] hover:text-[#191919] hover:bg-[#E7EFFC] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#191919]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0]">
                  <h4 className="font-bold text-[#191919]">GS Paper 1 (250 Marks)</h4>
                  <p className="text-[11px] text-[#858A91] mt-0.5 font-medium leading-relaxed">
                    Indian Heritage, Culture, Modern History, Post-Independence, World History, Physical &amp; Human Geography, Indian Society.
                  </p>
                </div>
                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0]">
                  <h4 className="font-bold text-[#191919]">GS Paper 2 (250 Marks)</h4>
                  <p className="text-[11px] text-[#858A91] mt-0.5 font-medium leading-relaxed">
                    Indian Constitution, Governance, Public Administration, Welfare Schemes, Judiciary, International Relations &amp; Global Gruopings.
                  </p>
                </div>
                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0]">
                  <h4 className="font-bold text-[#191919]">GS Paper 3 (250 Marks)</h4>
                  <p className="text-[11px] text-[#858A91] mt-0.5 font-medium leading-relaxed">
                    Economic Development, Agriculture &amp; Food Processing, Science &amp; Technology, Biodiversity, Environment, Internal Security, Disaster Management.
                  </p>
                </div>
                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0]">
                  <h4 className="font-bold text-[#191919]">GS Paper 4 (250 Marks)</h4>
                  <p className="text-[11px] text-[#858A91] mt-0.5 font-medium leading-relaxed">
                    Ethics, Integrity, Aptitude, Emotional Intelligence, Thinkers &amp; Philosophers, Public Service Values, and 120-Mark Case Studies.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8EBF0]">
              <button
                onClick={() => {
                  setActiveModal(null);
                  onNavigateToTab('resource-booklist');
                }}
                className="px-5 py-2.5 rounded-[16px] bg-[#257AF3] hover:bg-[#1C6DE6] text-white font-bold text-xs shadow-xs cursor-pointer active:scale-95 transition-all"
              >
                View Syllabus Booklist &amp; Resources
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 5: ELIGIBILITY & ATTEMPTS                                */}
      {/* ============================================================== */}
      {activeModal === 'eligibility' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[24px] max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-[0_20px_60px_rgba(37,122,243,0.12)] border border-[#E8EBF0] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8EBF0] pb-4">
              <div>
                <span className="text-[10px] font-bold text-[#79B44B] uppercase tracking-widest">
                  UPSC Criteria
                </span>
                <h3 className="text-lg font-extrabold text-[#191919]">
                  Eligibility Criteria &amp; Permissible Attempts
                </h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-xl text-[#858A91] hover:text-[#191919] hover:bg-[#EFF6E9] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#191919]">
              <div className="p-4 bg-[#EFF6E9] rounded-[18px] border border-[#79B44B]/20 space-y-1">
                <span className="font-bold text-[#79B44B]">Minimum Educational Qualification</span>
                <p className="text-[11px] text-[#191919]/80 font-medium leading-relaxed">
                  Candidate must hold a Graduate degree of any recognized university in India. Final year candidates appearing for degree exams are eligible to appear for Prelims.
                </p>
              </div>

              <div className="space-y-2">
                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">General Category / EWS</span>
                    <span className="block text-[11px] text-[#858A91]">Age 21 to 32 Years (as on August 1 of exam year)</span>
                  </div>
                  <span className="font-bold text-[#257AF3] text-xs">06 Attempts</span>
                </div>

                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">OBC Category (Non-Creamy Layer)</span>
                    <span className="block text-[11px] text-[#858A91]">Age 21 to 35 Years (+3 Years age relaxation)</span>
                  </div>
                  <span className="font-bold text-[#7046DC] text-xs">09 Attempts</span>
                </div>

                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">SC / ST Candidates</span>
                    <span className="block text-[11px] text-[#858A91]">Age 21 to 37 Years (+5 Years age relaxation)</span>
                  </div>
                  <span className="font-bold text-[#79B44B] text-xs">Unlimited Attempts</span>
                </div>

                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">PwBD Candidates</span>
                    <span className="block text-[11px] text-[#858A91]">Age 21 to 42 Years (+10 Years age relaxation)</span>
                  </div>
                  <span className="font-bold text-[#E18D30] text-xs">9 Attempts (Gen/OBC)</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8EBF0]">
              <button
                onClick={() => setActiveModal(null)}
                className="px-5 py-2.5 rounded-[16px] bg-[#257AF3] hover:bg-[#1C6DE6] text-white font-bold text-xs shadow-xs cursor-pointer active:scale-95 transition-all"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 6: OFFICIAL EXAM CALENDAR                                */}
      {/* ============================================================== */}
      {activeModal === 'calendar' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[24px] max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-[0_20px_60px_rgba(37,122,243,0.12)] border border-[#E8EBF0] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E8EBF0] pb-4">
              <div>
                <span className="text-[10px] font-bold text-[#7046DC] uppercase tracking-widest">
                  Examination Timeline
                </span>
                <h3 className="text-lg font-extrabold text-[#191919]">
                  UPSC CSE 2027 Official Schedule Milestones
                </h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-xl text-[#858A91] hover:text-[#191919] hover:bg-[#F0EBFC] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#191919]">
              <div className="space-y-2">
                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">Official Notification &amp; Application Release</span>
                    <span className="block text-[11px] text-[#858A91]">Online applications open on upsconline.nic.in for 21 days</span>
                  </div>
                  <span className="font-bold text-[#257AF3] text-xs">February 2027</span>
                </div>

                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">CSE Preliminary Examination (CS(P))</span>
                    <span className="block text-[11px] text-[#858A91]">Two sessions across 75+ nationwide exam centres</span>
                  </div>
                  <span className="font-bold text-[#7046DC] text-xs">Late May / June 2027</span>
                </div>

                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">Prelims Results &amp; DAF-I Filing</span>
                    <span className="block text-[11px] text-[#858A91]">Roll number list declared within 15 to 20 days</span>
                  </div>
                  <span className="font-bold text-[#E18D30] text-xs">June / July 2027</span>
                </div>

                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">CSE Mains Written Examination</span>
                    <span className="block text-[11px] text-[#858A91]">Conducted across two consecutive weekends</span>
                  </div>
                  <span className="font-bold text-[#79B44B] text-xs">September 2027</span>
                </div>

                <div className="p-3.5 bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[#191919]">Personality Test (Interviews) &amp; Final Ranks</span>
                    <span className="block text-[11px] text-[#858A91]">Dholpur House Board interviews, final allocation list published</span>
                  </div>
                  <span className="font-bold text-[#7046DC] text-xs">Jan – April 2028</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8EBF0]">
              <button
                onClick={() => setActiveModal(null)}
                className="px-5 py-2.5 rounded-[16px] bg-[#257AF3] hover:bg-[#1C6DE6] text-white font-bold text-xs shadow-xs cursor-pointer active:scale-95 transition-all"
              >
                Close Calendar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
