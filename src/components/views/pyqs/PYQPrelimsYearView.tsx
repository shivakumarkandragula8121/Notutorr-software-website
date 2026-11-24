import React, { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, BookOpen, Layers, CheckCircle2 } from 'lucide-react';
import { PrelimsPaperType, PYQPrelimsMCQ } from '../../../types/pyqs';
import { getYearPrelimsQuestions, computeThematicDistribution } from '../../../data/pyqQuestionsData';
import { PYQThematicBarChart } from './PYQThematicBarChart';
import { PYQInteractiveMCQCard } from './PYQInteractiveMCQCard';
import { UPSC_LIBRARY_BANNER, UPSC_LIBRARY_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { adminService } from '../../../services/adminService';

interface PYQPrelimsYearViewProps {
  year: number;
  paperType: PrelimsPaperType;
  onBack: () => void;
}

export const PYQPrelimsYearView: React.FC<PYQPrelimsYearViewProps> = ({
  year,
  paperType,
  onBack,
}) => {
  const [adminTick, setAdminTick] = useState(0);
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.pyqs || UPSC_LIBRARY_BANNER;
  });

  useEffect(() => {
    const handleUpdate = () => {
      const cfg = adminService.getConfig();
      setBannerUrl(cfg.pageBanners?.pyqs || UPSC_LIBRARY_BANNER);
      setAdminTick((t) => t + 1);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  // Fetch questions for this year & paper
  const questions: PYQPrelimsMCQ[] = useMemo(() => {
    const baseQuestions = getYearPrelimsQuestions(year, paperType);
    const adminPYQs = adminService.getConfig().pyqs || [];
    const adminFiltered = adminPYQs
      .filter((p) => p.year === year && (paperType === 'general-studies' ? (!p.paper || p.paper.includes('GS')) : p.paper?.includes('CSAT')))
      .map((p, idx) => {
        const optionKeys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
        const chosenKey = optionKeys[p.correctOptionIndex ?? 1] || 'B';
        return {
          id: p.id,
          year: p.year,
          paperType,
          questionNumber: baseQuestions.length + idx + 1,
          serialNo: `Q.${baseQuestions.length + idx + 1}`,
          subject: p.subject || 'Polity',
          topic: p.topic || 'General',
          difficulty: 'Medium' as const,
          questionText: p.questionText,
          options: [
            { key: 'A' as const, text: p.options?.[0] || 'Option A' },
            { key: 'B' as const, text: p.options?.[1] || 'Option B' },
            { key: 'C' as const, text: p.options?.[2] || 'Option C' },
            { key: 'D' as const, text: p.options?.[3] || 'Option D' },
          ],
          correctOption: chosenKey,
          explanation: `${p.modelAnswerEnglish || ''}${p.modelAnswerTelugu ? `\n\n[తెలుగు వివరణ]: ${p.modelAnswerTelugu}` : ''}${p.modelAnswerHindi ? `\n\n[हिंदी विवरण]: ${p.modelAnswerHindi}` : ''}`,
        };
      });

    return [...baseQuestions, ...adminFiltered];
  }, [year, paperType, adminTick]);

  // Compute thematic distribution dynamically
  const thematicData = useMemo(() => {
    return computeThematicDistribution(questions);
  }, [questions]);

  // Selected subject filter: 'all' or subject name
  const [selectedSubject, setSelectedSubject] = useState<string>('all');

  // Available subjects present in this year's questions
  const availableSubjects = useMemo(() => {
    const list = Array.from(new Set(questions.map((q) => q.subject)));
    return ['all', ...list];
  }, [questions]);

  // Filtered questions
  const filteredQuestions = useMemo(() => {
    if (selectedSubject === 'all') return questions;
    return questions.filter((q) => q.subject.toLowerCase() === selectedSubject.toLowerCase());
  }, [questions, selectedSubject]);

  const paperName = paperType === 'general-studies' ? 'General Studies (Paper I)' : 'CSAT (Paper II)';

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Prelims Year Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={bannerUrl}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = UPSC_LIBRARY_BANNER_PUBLIC;
          }}
          alt="UPSC Prelims Banner"
          className="w-full h-full object-cover object-center"
          width={1920}
          height={800}
          loading="eager"
        />

        {/* Ambient Scrim & Integrated Navigation */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-black/30 flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          {/* Back Button to Prelims Landing */}
          <div className="absolute top-4 left-4 sm:top-5 sm:left-6">
            <button
              type="button"
              onClick={onBack}
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-800 text-xs font-bold shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer backdrop-blur-md active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-slate-600" />
              <span>Back to Prelims</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-sky-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
            <Layers className="w-3 h-3 text-sky-600" />
            <span>UPSC CSE {year} · {paperName}</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            Prelims {year} Questions
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Subject-wise MCQs, official answers, and dynamic thematic question distribution.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE CONTAINER */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* A. DYNAMIC BAR DIAGRAM (AUTOMATIC THEMATIC DISTRIBUTION) */}
        <PYQThematicBarChart
          data={thematicData}
          year={year}
          totalQuestions={questions.length}
          selectedSubject={selectedSubject === 'all' ? undefined : selectedSubject}
          onSelectSubject={(subj) => setSelectedSubject(subj)}
        />

        {/* B. SUBJECT-WISE BUTTONS BAR */}
        <div className="w-full bg-white rounded-2xl p-3 border border-[#E8E5DF] shadow-xs">
          <div className="flex items-center gap-2 mb-2 px-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Filter by Subject:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {availableSubjects.map((subject) => {
              const isSelected = selectedSubject.toLowerCase() === subject.toLowerCase();
              const label = subject === 'all' ? 'All Subjects' : subject;
              const count =
                subject === 'all'
                  ? questions.length
                  : questions.filter((q) => q.subject.toLowerCase() === subject.toLowerCase()).length;

              return (
                <button
                  key={subject}
                  type="button"
                  onClick={() => setSelectedSubject(subject)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* C. SUBJECT-WISE MCQS LIST */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-slate-900">
              Showing {filteredQuestions.length} Questions {selectedSubject !== 'all' && `in ${selectedSubject}`}
            </h3>
            {selectedSubject !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedSubject('all')}
                className="text-xs text-sky-600 font-bold hover:underline cursor-pointer"
              >
                Clear Filter
              </button>
            )}
          </div>

          {filteredQuestions.map((q) => (
            <PYQInteractiveMCQCard key={q.id} question={q} />
          ))}
        </div>
      </main>

      {/* NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-8"
        text={`Notutorr IAS Academy · CSE ${year} ${paperType === 'general-studies' ? 'GS' : 'CSAT'} Prelims PYQ Repository`}
      />
    </div>
  );
};
