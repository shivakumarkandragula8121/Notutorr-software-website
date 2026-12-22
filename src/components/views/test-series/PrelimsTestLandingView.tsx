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
import { useExam } from '../../../context/ExamContext';
import { AdminMockTest } from '../../../types/admin';
import { fetchMergedMockTests, mapAdminQuestionsToPrelims } from '../../../utils/testSeriesHelpers';

interface PrelimsTestLandingViewProps {
  onBack: () => void;
  onStartTest: (subject: PrelimsSubjectInfo) => void;
}

export const PrelimsTestLandingView: React.FC<PrelimsTestLandingViewProps> = ({
  onBack,
  onStartTest,
}) => {
  const { activeExam, activeMeta } = useExam();
  const [selectedCategory, setSelectedCategory] = useState<PrelimsPaperCategory>('general-studies');
  const [adminTick, setAdminTick] = useState(0);
  const [remoteTests, setRemoteTests] = useState<AdminMockTest[]>([]);
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.testSeries || HOME_BANNER_1920X800;
  });

  useEffect(() => {
    let active = true;
    fetchMergedMockTests({ category: 'Prelims', examId: activeExam, onlyLive: true }).then((list) => {
      if (active) setRemoteTests(list);
    });
    return () => {
      active = false;
    };
  }, [activeExam, adminTick]);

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

    // Merge tests fetched from /api/test-series + Admin Dashboard
    const adminMapped: PrelimsSubjectInfo[] = remoteTests
      .filter((t) => {
        if (!t.isLive) return false;
        if (t.prelimsType) {
          return selectedCategory === 'general-studies'
            ? t.prelimsType === 'GS'
            : t.prelimsType === 'CSAT';
        }
        return selectedCategory === 'general-studies'
          ? (t.paperType || '').toUpperCase().includes('GS')
          : (t.paperType || '').toUpperCase().includes('CSAT');
      })
      .map((t) => {
        const mappedQuestions = mapAdminQuestionsToPrelims(t, selectedCategory);
        const qCount = mappedQuestions.length > 0 ? mappedQuestions.length : t.totalQuestions || 50;
        return {
          id: t.id,
          name: t.title,
          paperCategory: selectedCategory,
          badgeText: 'text-emerald-300',
          badgeBg: 'bg-emerald-500/15',
          questionCount: qCount,
          durationMinutes: t.durationMinutes || 120,
          maxMarks: t.totalMarks || (selectedCategory === 'general-studies' ? qCount * 2 : qCount * 2.5),
          correctMarks: selectedCategory === 'general-studies' ? 2 : 2.5,
          negativeDeduction: t.negativeMarksPerWrong || (selectedCategory === 'general-studies' ? 0.66 : 0.833),
          color: 'emerald',
          description: `Published ${t.year || 2027} academy mock (${t.subject || t.paperType}). Features ${qCount} questions & -${t.negativeMarksPerWrong || 0.66} negative marking.`,
          source: 'admin' as const,
          customQuestions: mappedQuestions.length > 0 ? mappedQuestions : undefined,
        };
      });

    return [...adminMapped, ...baseSubjects];
  }, [selectedCategory, remoteTests]);

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13] text-[#F4F7FC]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Prelims Test Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b border-[#293A52] bg-[#141B26]"
      >
        <img
          src={bannerUrl}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
          }}
          alt="Prelims Test Series Banner"
          className="w-full h-full object-cover object-center opacity-85"
          width={1920}
          height={800}
          loading="eager"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#080C13] via-[#101319]/65 to-transparent flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="absolute top-4 left-4 sm:top-5 sm:left-6">
            <button
              type="button"
              onClick={onBack}
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#141B26]/90 hover:bg-[#1B293D] text-[#F4F7FC] border border-[#293A52] text-xs font-bold shadow-sm transition-all duration-200 cursor-pointer backdrop-blur-md active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-[#3294FF]" />
              <span>Back to Test Series</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#141B26]/90 backdrop-blur-md shadow-sm text-[#3294FF] text-[11px] font-bold mb-2 border border-[#293A52]">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
            <Award className="w-3 h-3 text-[#3294FF]" />
            <span>{activeMeta.headerBadge} · Prelims Examination Simulator</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-[#F4F7FC] drop-shadow-md tracking-tight">
            {activeExam === 'UPSC_CSE' ? 'UPSC Prelims Mock Tests' : `${activeMeta.name} Prelims Mock Tests`}
          </h1>

          <p className="text-[11px] sm:text-xs text-[#A6B1C2] font-medium max-w-md mt-1 leading-normal">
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
                ? 'bg-[#1677F8] border-[#3294FF] text-white shadow-lg shadow-sky-600/25 scale-[1.02]'
                : 'bg-[#172235] border-[#293A52] text-[#F4F7FC] hover:border-[#3294FF]/60 hover:bg-[#1B293D]'
            }`}
          >
            <BookOpen className="w-5 h-5 shrink-0" />
            <div>
              <span className="block text-sm sm:text-base font-bold tracking-tight">
                General Studies
              </span>
              <span
                className={`block text-[11px] ${
                  selectedCategory === 'general-studies' ? 'text-white/85' : 'text-[#A6B1C2]'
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
                ? 'bg-amber-600 border-amber-400 text-white shadow-lg shadow-amber-600/25 scale-[1.02]'
                : 'bg-[#172235] border-[#293A52] text-[#F4F7FC] hover:border-amber-400/60 hover:bg-[#1B293D]'
            }`}
          >
            <Calculator className="w-5 h-5 shrink-0" />
            <div>
              <span className="block text-sm sm:text-base font-bold tracking-tight">
                CSAT
              </span>
              <span
                className={`block text-[11px] ${
                  selectedCategory === 'csat' ? 'text-white/85' : 'text-[#A6B1C2]'
                }`}
              >
                80 Qs · 120 Mins · +2.5 / -0.833
              </span>
            </div>
          </button>
        </div>

        {/* B. TEST PROTOCOL RULES BANNER */}
        <div className="w-full bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex items-start gap-3 text-xs text-[#A6B1C2]">
          <AlertCircle className="w-4 h-4 text-[#3294FF] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold text-[#F4F7FC] block">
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
            <h3 className="text-xs font-bold text-[#CBD5E1] uppercase tracking-wide">
              Available {selectedCategory === 'general-studies' ? 'General Studies' : 'CSAT'} Tests ({currentSubjects.length}):
            </h3>
            <span className="text-[11px] text-[#778397]">
              Click a test to launch real exam interface
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {currentSubjects.map((subject) => (
              <div
                key={subject.id}
                className="group p-4 sm:p-5 rounded-2xl bg-[#172235] border border-[#293A52] hover:border-[#3294FF]/60 hover:bg-[#1B293D] transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-current/25 ${
                        subject.source === 'admin'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-[#141B26] text-[#3294FF]'
                      }`}
                    >
                      {subject.source === 'admin' ? 'Official Mock · ' : ''}
                      {subject.questionCount} Questions · {subject.durationMinutes} Mins
                    </span>
                    <span className="text-[11px] font-mono text-[#A6B1C2] font-semibold">
                      Max: {subject.maxMarks} Marks
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-[#3294FF] transition-colors">
                    {subject.name}
                  </h4>
                  <p className="text-xs text-[#A6B1C2] mt-1 leading-relaxed">
                    {subject.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#293A52] flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[11px] text-[#A6B1C2]">
                    <Clock className="w-3.5 h-3.5 text-[#3294FF]" />
                    <span>Real-time Timer</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartTest(subject)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#1677F8] hover:bg-[#2563EB] text-white shadow-sm transition-all cursor-pointer active:scale-95"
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
