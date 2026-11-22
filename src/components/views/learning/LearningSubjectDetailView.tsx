import React, { useState } from 'react';
import {
  ArrowLeft,
  GraduationCap,
  Play,
  FileText,
  CheckCircle2,
  Clock,
  BookOpen,
  Award,
  Sparkles,
  ChevronRight,
  Layers,
  LucideIcon,
} from 'lucide-react';
import { LearningSubjectItem } from '../../../types/learningSpace';
import { ModuleHeaderBanner } from '../../layout/ModuleHeaderBanner';
import { LEARNING_SPACE_BANNER, LEARNING_SPACE_BANNER_PUBLIC } from '../../../assets';

interface LearningSubjectDetailViewProps {
  subject: LearningSubjectItem;
  subjectIcon: LucideIcon;
  onBack: () => void;
}

export const LearningSubjectDetailView: React.FC<LearningSubjectDetailViewProps> = ({
  subject,
  subjectIcon: SubjectIcon,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'lectures' | 'notes' | 'pyqs'>('lectures');
  const [completedModules, setCompletedModules] = useState<string[]>(['mod-1']);

  const toggleModuleComplete = (id: string) => {
    setCompletedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const modules = [
    {
      id: 'mod-1',
      number: '01',
      title: `${subject.name} · Foundational Framework & Core Principles`,
      description: 'Historical genesis, fundamental theories, definitions, and constitutional/institutional base.',
      duration: '8.5 Hours',
      lectures: 6,
      level: 'Foundation',
    },
    {
      id: 'mod-2',
      number: '02',
      title: `${subject.name} · Advanced Thematic Deep Dive & Interlinkages`,
      description: 'Contemporary government schemes, landmark reports, case studies, and dynamic global dynamics.',
      duration: '12.0 Hours',
      lectures: 10,
      level: 'Advanced',
    },
    {
      id: 'mod-3',
      number: '03',
      title: `${subject.name} · Mains Answer-Writing Blueprint & Case Studies`,
      description: 'Structured introductions, multi-dimensional body points, flowcharts, and high-scoring conclusions.',
      duration: '6.5 Hours',
      lectures: 5,
      level: 'Mains High-Yield',
    },
    {
      id: 'mod-4',
      number: '04',
      title: `${subject.name} · PYQ Masterclass (2014 – 2024 Trends)`,
      description: 'Comprehensive line-by-line breakdown of previous 10 years Prelims and Mains questions.',
      duration: '5.0 Hours',
      lectures: 4,
      level: 'PYQs & Revision',
    },
  ];

  return (
    <div className="w-full min-h-full flex flex-col select-none animate-in fade-in duration-200 bg-[#FAF8F5]">
      {/* 1. TOP ATTACHED 175PX HERO BANNER WITH INTEGRATED BACK BUTTON */}
      <div className="relative w-full shrink-0">
        <ModuleHeaderBanner
          title={subject.name}
          badgeText={`UPSC CSE 2027 · ${subject.paperTag}`}
          badgeIcon={SubjectIcon || GraduationCap}
          badgeBgColor="bg-amber-50/95"
          badgeTextColor="text-amber-800"
          subtitle={subject.description}
          bannerImage={LEARNING_SPACE_BANNER}
          fallbackImage={LEARNING_SPACE_BANNER_PUBLIC}
          imageAlt={`${subject.name} Lecture Banner`}
        />

        {/* Back to Learning Space Navigation Button */}
        <div className="absolute top-4 left-4 sm:top-5 sm:left-6 z-10">
          <button
            type="button"
            onClick={onBack}
            className="group flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-slate-900 text-xs font-bold shadow-md hover:shadow-lg border border-white/80 backdrop-blur-md transition-all cursor-pointer active:scale-95"
            title="Return to Learning Space"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-slate-600 group-hover:text-slate-900" />
            <span>Back to Learning Space</span>
          </button>
        </div>
      </div>

      {/* 2. MAIN SUBJECT WORKSPACE */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Subject KPI Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.02)] flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${subject.iconBg} ${subject.iconColor} flex items-center justify-center shrink-0 shadow-2xs`}>
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Paper Tier</span>
              <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">{subject.paperCode}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.02)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 shadow-2xs">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Weightage</span>
              <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">{subject.weightage}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.02)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 shadow-2xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Lectures</span>
              <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">{subject.lecturesCount} Masterclasses</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.02)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 shadow-2xs">
              <Clock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Est. Duration</span>
              <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">{subject.estimatedHours} Hours</span>
            </div>
          </div>
        </div>

        {/* Section Heading & Interactive Filter Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#E8E5DF]">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>{subject.name} Curriculum & Modules</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                Active Batch 2027
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Structured step-by-step masterclasses designed to build core conceptual clarity.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl border border-[#E8E5DF] shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab('lectures')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'lectures'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Lectures
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('notes')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'notes'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Notes & Synopses
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pyqs')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'pyqs'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              PYQs Bank
            </button>
          </div>
        </div>

        {/* Modules List Cards */}
        <div className="space-y-3.5">
          {modules.map((m) => {
            const isCompleted = completedModules.includes(m.id);
            return (
              <div
                key={m.id}
                className="p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_12px_rgba(0,0,0,0.02)] hover:border-slate-300 hover:shadow-[0_6px_20px_rgba(0,0,0,0.05)] transition-all duration-200"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 text-xs font-black flex items-center justify-center shrink-0 border border-slate-200">
                      {m.number}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          {m.level}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {m.duration}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">
                          · {m.lectures} Lectures
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        {m.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {m.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 sm:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleModuleComplete(m.id)}
                      className={`p-2 rounded-xl border transition-all cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                          : 'bg-white text-slate-400 hover:text-slate-600 border-slate-200'
                      }`}
                      title={isCompleted ? 'Marked as Completed' : 'Mark as Complete'}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs hover:shadow-sm active:scale-95 transition-all cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Start Lecture</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Syllabus Coverage Tags */}
        <div className="p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              {subject.name} · High-Frequency Micro-Topics
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {subject.syllabusTopics.map((topic, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF8F5] text-slate-700 border border-[#E8E5DF] hover:border-slate-300 hover:bg-white transition-colors"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
