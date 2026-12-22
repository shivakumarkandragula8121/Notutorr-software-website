import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  GraduationCap,
  Clock,
  Award,
  ChevronDown,
  Sparkles,
  FileCheck2,
  Play,
  AlertCircle,
} from 'lucide-react';
import { OptionalSubjectInfo, MainsSubjectInfo } from '../../../types/testSeries';
import { OPTIONAL_TEST_SUBJECTS } from '../../../data/testSeriesData';
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { AdminMockTest } from '../../../types/admin';
import { fetchMergedMockTests, mapAdminQuestionsToMains } from '../../../utils/testSeriesHelpers';

interface OptionalTestLandingViewProps {
  onBack: () => void;
  onStartOptionalTest: (paper: MainsSubjectInfo, optionalName: string) => void;
}

export const OptionalTestLandingView: React.FC<OptionalTestLandingViewProps> = ({
  onBack,
  onStartOptionalTest,
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('sociology');
  const [selectedPaper, setSelectedPaper] = useState<'paper-1' | 'paper-2'>('paper-1');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [adminOptionalTests, setAdminOptionalTests] = useState<AdminMockTest[]>([]);

  useEffect(() => {
    let active = true;
    fetchMergedMockTests({ category: 'Optional', onlyLive: true }).then((list) => {
      if (active) setAdminOptionalTests(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const currentSubject =
    OPTIONAL_TEST_SUBJECTS.find((s) => s.id === selectedSubjectId) || OPTIONAL_TEST_SUBJECTS[1];

  const handleStartExam = (adminTest?: AdminMockTest) => {
    const paperLabel = selectedPaper === 'paper-1' ? 'Paper 1' : 'Paper 2';
    const customQs = adminTest ? mapAdminQuestionsToMains(adminTest, 'gs-1') : undefined;
    const mockMainsInfo: MainsSubjectInfo = {
      id: 'gs-1',
      name: adminTest ? adminTest.title : `${currentSubject.name} (${paperLabel})`,
      code: `${currentSubject.code}-${selectedPaper === 'paper-1' ? 'P1' : 'P2'}`,
      questionCount: customQs?.length || adminTest?.totalQuestions || 20,
      maxMarks: adminTest?.totalMarks || 250,
      durationMinutes: adminTest?.durationMinutes || 180,
      uploadBufferMinutes: 20,
      description: currentSubject.description,
      subTopics: ['Foundational Concepts', 'Classical Theories', 'Applied Dimensions'],
      optionalSubjectName: currentSubject.name,
      customMainsQuestions: customQs && customQs.length > 0 ? customQs : undefined,
    };

    onStartOptionalTest(mockMainsInfo, currentSubject.name);
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13] text-[#F4F7FC]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Optional Test Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b border-[#293A52] bg-[#141B26]"
      >
        <img
          src={HOME_BANNER_1920X800}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
          }}
          alt="Optional Test Banner"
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
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-purple-400" />
              <span>Back to Test Series</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#141B26]/90 backdrop-blur-md shadow-sm text-purple-300 text-[11px] font-bold mb-2 border border-[#293A52]">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            <GraduationCap className="w-3 h-3 text-purple-400" />
            <span>Optional Subjects 500-Marks Examination Simulator</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-[#F4F7FC] drop-shadow-md tracking-tight">
            Optional Subject Mock Tests
          </h1>

          <p className="text-[11px] sm:text-xs text-[#A6B1C2] font-medium max-w-md mt-1 leading-normal">
            Paper 1 & Paper 2 real-time 3-hour tests (250 Marks) with 20-min PDF upload & criteria evaluation.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 flex-1 flex flex-col justify-start">
        {/* A. DROPDOWN TO SELECT OPTIONAL SUBJECT */}
        <div className="w-full relative">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-bold text-[#CBD5E1] uppercase tracking-wide flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-purple-400" />
              <span>1. Select Optional Subject:</span>
            </span>
            <span className="text-[11px] text-purple-300 font-bold">
              Choose from 6+ UPSC Disciplines
            </span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="w-full p-4 rounded-2xl bg-[#172235] border border-[#293A52] flex items-center justify-between cursor-pointer hover:border-purple-400/60 transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center justify-center font-bold text-xs">
                  {currentSubject.code}
                </div>
                <div>
                  <span className="block text-xs sm:text-sm font-bold text-[#F4F7FC]">
                    {currentSubject.name}
                  </span>
                  <span className="block text-[11px] text-[#A6B1C2]">
                    {currentSubject.description}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                  Select Subject
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#A6B1C2] shrink-0 transition-transform duration-200 ${
                    isDropdownOpen ? 'rotate-180 text-purple-400' : ''
                  }`}
                />
              </div>
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 z-30 bg-[#141B26] rounded-2xl border border-[#293A52] shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-150">
                {OPTIONAL_TEST_SUBJECTS.map((subj) => (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => {
                      setSelectedSubjectId(subj.id);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      selectedSubjectId === subj.id
                        ? 'bg-purple-500/20 text-purple-200 font-bold'
                        : 'text-[#CBD5E1] hover:bg-[#1B293D]'
                    }`}
                  >
                    <span>{subj.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#172235] text-[#A6B1C2] font-mono border border-[#293A52]">
                      {subj.code}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* B. TWO BUTTONS: PAPER 1 & PAPER 2 */}
        <div className="w-full">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-bold text-[#CBD5E1] uppercase tracking-wide">
              2. Select Examination Paper:
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSelectedPaper('paper-1')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 text-left ${
                selectedPaper === 'paper-1'
                  ? 'bg-purple-600 border-purple-400 text-white shadow-lg shadow-purple-600/25 scale-[1.01]'
                  : 'bg-[#172235] border-[#293A52] text-[#F4F7FC] hover:border-purple-400/60 hover:bg-[#1B293D]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                  selectedPaper === 'paper-1'
                    ? 'bg-white/20 text-white'
                    : 'bg-purple-500/15 text-purple-300'
                }`}
              >
                P.1
              </div>
              <div>
                <span className="block text-xs sm:text-sm font-bold tracking-tight">Paper 1</span>
                <span
                  className={`block text-[11px] ${
                    selectedPaper === 'paper-1' ? 'text-white/85' : 'text-[#A6B1C2]'
                  }`}
                >
                  Foundations & Theoretical Thinkers (250 Marks)
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedPaper('paper-2')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 text-left ${
                selectedPaper === 'paper-2'
                  ? 'bg-purple-600 border-purple-400 text-white shadow-lg shadow-purple-600/25 scale-[1.01]'
                  : 'bg-[#172235] border-[#293A52] text-[#F4F7FC] hover:border-purple-400/60 hover:bg-[#1B293D]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                  selectedPaper === 'paper-2'
                    ? 'bg-white/20 text-white'
                    : 'bg-purple-500/15 text-purple-300'
                }`}
              >
                P.2
              </div>
              <div>
                <span className="block text-xs sm:text-sm font-bold tracking-tight">Paper 2</span>
                <span
                  className={`block text-[11px] ${
                    selectedPaper === 'paper-2' ? 'text-white/85' : 'text-[#A6B1C2]'
                  }`}
                >
                  Indian Context, Applications & Case Studies (250 Marks)
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* C. TEST SUMMARY & START BUTTON */}
        <div className="bg-[#172235] rounded-3xl border border-[#293A52] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-[#F4F7FC]">
              {currentSubject.name} · {selectedPaper === 'paper-1' ? 'Paper 1' : 'Paper 2'}
            </h3>
            <p className="text-xs text-[#A6B1C2]">
              20 Questions · 250 Marks · 3 Hours Writing + 20-Minute PDF Upload Buffer
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleStartExam()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/20 transition-all cursor-pointer active:scale-95 shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start 3-Hour Optional Exam</span>
          </button>
        </div>

        {adminOptionalTests.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#CBD5E1] uppercase tracking-wide px-1">
              Official Published Optional Mock Papers ({adminOptionalTests.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {adminOptionalTests.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-2xl bg-[#172235] border border-[#293A52] hover:border-purple-400/60 transition-all flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                      {t.subject || t.paperType} · {t.totalMarks || 250} Marks
                    </span>
                    <h4 className="text-sm font-bold text-[#F4F7FC] mt-1.5 truncate">{t.title}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStartExam(t)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · CSE 2027 Optional Subject Real-Time Examination Simulator"
      />
    </div>
  );
};
