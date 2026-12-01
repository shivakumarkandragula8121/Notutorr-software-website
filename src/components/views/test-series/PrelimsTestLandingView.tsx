import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Clock,
  Award,
  AlertCircle,
  Play,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { PrelimsPaperCategory, PrelimsSubjectInfo } from '../../../types/testSeries';
import { PRELIMS_GS_SUBJECTS, PRELIMS_CSAT_SUBJECTS } from '../../../data/testSeriesData';
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { adminService } from '../../../services/adminService';

interface PrelimsTestLandingViewProps {
  onBack: () => void;
  onStartTest: (subject: PrelimsSubjectInfo) => void;
}

export const PrelimsTestLandingView: React.FC<PrelimsTestLandingViewProps> = ({
  onBack,
  onStartTest,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PrelimsPaperCategory>('general-studies');
  const [adminTick, setAdminTick] = useState(0);
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.testSeries || HOME_BANNER_1920X800;
  });

  useEffect(() => {
    const handleUpdate = () => {
      const cfg = adminService.getConfig();
      setBannerUrl(cfg.pageBanners?.testSeries || HOME_BANNER_1920X800);
      setAdminTick((t) => t + 1);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const currentSubjects = useMemo(() => {
    const baseSubjects =
      selectedCategory === 'general-studies' ? PRELIMS_GS_SUBJECTS : PRELIMS_CSAT_SUBJECTS;
    
    // Merge tests created in Admin Dashboard
    const adminTests = adminService.getConfig().testSeries || [];
    const adminMapped: PrelimsSubjectInfo[] = adminTests
      .filter((t) => t.isLive && (selectedCategory === 'general-studies' ? t.paperType.includes('GS') : t.paperType.includes('CSAT')))
      .map((t) => ({
        id: t.id,
        name: t.title,
        paperCategory: selectedCategory,
        badgeText: 'text-emerald-700',
        badgeBg: 'bg-emerald-50',
        questionCount: t.totalQuestions || 50,
        timeMinutes: t.durationMinutes || 60,
        durationMinutes: t.durationMinutes || 60,
        maxMarks: t.totalMarks || 100,
        correctMarks: 2,
        negativeDeduction: t.negativeMarksPerWrong || 0.66,
        color: 'emerald',
        description: `Official academy mock paper scheduled for ${t.scheduledDate}. Features negative marking of -${t.negativeMarksPerWrong || 0.66}.`,
        chapters: [
          {
            id: `${t.id}-c1`,
            chapterNumber: 1,
            title: 'Full Length Examination Section',
            questionCount: t.totalQuestions || 50,
            status: 'unlocked',
          },
        ],
      }));

    return [...baseSubjects, ...adminMapped];
  }, [selectedCategory, adminTick]);

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Prelims Test Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={bannerUrl}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
          }}
          alt="Prelims Test Series Banner"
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
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-800 text-xs font-bold shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer backdrop-blur-md active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-slate-600" />
              <span>Back to Test Series</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-sky-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
            <Award className="w-3 h-3 text-sky-600" />
            <span>Prelims Real-Time Examination Simulator</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            UPSC Prelims Mock Tests
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Timed 120-minute simulated papers with negative marking, official answer keys & accuracy analytics.
          </p>
        </div>
      </section>

      {/* 2. MAIN CONTENT AREA */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 flex-1 flex flex-col justify-start">
        {/* A. TWO MAIN BUTTONS: 1- GENERAL STUDIES, 2- CSAT */}
        <div className="w-full max-w-xl mx-auto grid grid-cols-2 gap-3 sm:gap-4">
          {/* Button 1: General Studies */}
          <button
            type="button"
            onClick={() => setSelectedCategory('general-studies')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-center gap-3 text-center ${
              selectedCategory === 'general-studies'
                ? 'bg-sky-600 border-sky-600 text-white shadow-md shadow-sky-600/20 scale-[1.02]'
                : 'bg-white border-[#E8E5DF] text-slate-800 hover:border-slate-300 hover:shadow-xs'
            }`}
          >
            <BookOpen className="w-5 h-5 shrink-0" />
            <div>
              <span className="block text-sm sm:text-base font-bold tracking-tight">
                General Studies
              </span>
              <span
                className={`block text-[11px] ${
                  selectedCategory === 'general-studies' ? 'text-white/80' : 'text-slate-400'
                }`}
              >
                100 Qs · 120 Mins · +2 / -0.66
              </span>
            </div>
          </button>

          {/* Button 2: CSAT */}
          <button
            type="button"
            onClick={() => setSelectedCategory('csat')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-center gap-3 text-center ${
              selectedCategory === 'csat'
                ? 'bg-amber-600 border-amber-600 text-white shadow-md shadow-amber-600/20 scale-[1.02]'
                : 'bg-white border-[#E8E5DF] text-slate-800 hover:border-slate-300 hover:shadow-xs'
            }`}
          >
            <Calculator className="w-5 h-5 shrink-0" />
            <div>
              <span className="block text-sm sm:text-base font-bold tracking-tight">
                CSAT
              </span>
              <span
                className={`block text-[11px] ${
                  selectedCategory === 'csat' ? 'text-white/80' : 'text-slate-400'
                }`}
              >
                80 Qs · 120 Mins · +2.5 / -0.833
              </span>
            </div>
          </button>
        </div>

        {/* B. TEST PROTOCOL RULES BANNER */}
        <div className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-600">
          <AlertCircle className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold text-slate-900 block">
              Official UPSC Marking Scheme & Timing Protocols:
            </span>
            <p className="leading-relaxed">
              {selectedCategory === 'general-studies'
                ? 'Each GS paper contains 100 questions (200 marks). Correct answers award +2 marks. Incorrect answers penalize 1/3rd (0.66 marks). Test auto-closes at 120 minutes.'
                : 'Each CSAT paper contains 80 questions (200 marks). Correct answers award +2.5 marks. Incorrect answers penalize 1/3rd (0.833 marks). Minimum 33% (66.67 marks) needed to qualify.'}
            </p>
          </div>
        </div>

        {/* C. SUBJECTS LIST BUTTONS / CARDS */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Available {selectedCategory === 'general-studies' ? 'General Studies' : 'CSAT'} Tests ({currentSubjects.length}):
            </h3>
            <span className="text-[11px] text-slate-400">
              Click a subject to launch real exam interface
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {currentSubjects.map((subject) => (
              <div
                key={subject.id}
                className="group p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-sky-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${subject.badgeBg} ${subject.badgeText} border border-current/20`}
                    >
                      {subject.questionCount} Questions · 120 Mins
                    </span>
                    <span className="text-[11px] font-mono text-slate-400 font-semibold">
                      Max: {subject.maxMarks} Marks
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                    {subject.name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {subject.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Real-time Timer</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartTest(subject)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-xs hover:shadow-md transition-all cursor-pointer active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Test</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · CSE 2027 Prelims Real-Time Examination Simulator"
      />
    </div>
  );
};
