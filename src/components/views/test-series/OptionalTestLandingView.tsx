import React, { useState } from 'react';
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

  const currentSubject =
    OPTIONAL_TEST_SUBJECTS.find((s) => s.id === selectedSubjectId) || OPTIONAL_TEST_SUBJECTS[1];

  const handleStartExam = () => {
    // Map to MainsSubjectInfo format
    const mockMainsInfo: MainsSubjectInfo = {
      id: 'gs-1', // proxy category
      name: `${currentSubject.name} (${selectedPaper === 'paper-1' ? 'Paper 1' : 'Paper 2'})`,
      code: `${currentSubject.code}-${selectedPaper === 'paper-1' ? 'P1' : 'P2'}`,
      questionCount: 20,
      maxMarks: 250,
      durationMinutes: 180,
      uploadBufferMinutes: 20,
      description: currentSubject.description,
      subTopics: ['Foundational Concepts', 'Classical Theories', 'Applied Dimensions'],
    };

    onStartOptionalTest(mockMainsInfo, currentSubject.name);
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Optional Test Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={HOME_BANNER_1920X800}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
          }}
          alt="Optional Test Banner"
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

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-purple-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
            <GraduationCap className="w-3 h-3 text-purple-600" />
            <span>Optional Subjects 500-Marks Examination Simulator</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            Optional Subject Mock Tests
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Paper 1 & Paper 2 real-time 3-hour tests (250 Marks) with 20-min PDF upload & criteria evaluation.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 flex-1 flex flex-col justify-start">
        {/* A. DROPDOWN TO SELECT OPTIONAL SUBJECT */}
        <div className="w-full relative">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-purple-600" />
              <span>1. Select Optional Subject:</span>
            </span>
            <span className="text-[11px] text-purple-600 font-bold">
              Choose from 6+ UPSC Disciplines
            </span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="w-full p-4 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)] flex items-center justify-between cursor-pointer hover:border-purple-300 hover:shadow-xs transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 border border-purple-200/60 flex items-center justify-center font-bold text-xs shadow-2xs">
                  {currentSubject.code}
                </div>
                <div>
                  <span className="block text-xs sm:text-sm font-bold text-slate-900">
                    {currentSubject.name}
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    {currentSubject.description}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200/80">
                  Select Subject
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    isDropdownOpen ? 'rotate-180 text-purple-600' : ''
                  }`}
                />
              </div>
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 z-30 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 animate-in fade-in zoom-in-95 duration-150">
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
                        ? 'bg-purple-50 text-purple-900 font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{subj.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 font-mono">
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
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              2. Select Examination Paper:
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSelectedPaper('paper-1')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 text-left ${
                selectedPaper === 'paper-1'
                  ? 'bg-purple-600 border-purple-600 text-white shadow-md shadow-purple-600/20 scale-[1.01]'
                  : 'bg-white border-[#E8E5DF] text-slate-800 hover:border-slate-300 hover:shadow-xs'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                  selectedPaper === 'paper-1'
                    ? 'bg-white/20 text-white'
                    : 'bg-purple-50 text-purple-700'
                }`}
              >
                P.1
              </div>
              <div>
                <span className="block text-xs sm:text-sm font-bold tracking-tight">Paper 1</span>
                <span
                  className={`block text-[11px] ${
                    selectedPaper === 'paper-1' ? 'text-white/80' : 'text-slate-400'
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
                  ? 'bg-purple-600 border-purple-600 text-white shadow-md shadow-purple-600/20 scale-[1.01]'
                  : 'bg-white border-[#E8E5DF] text-slate-800 hover:border-slate-300 hover:shadow-xs'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                  selectedPaper === 'paper-2'
                    ? 'bg-white/20 text-white'
                    : 'bg-purple-50 text-purple-700'
                }`}
              >
                P.2
              </div>
              <div>
                <span className="block text-xs sm:text-sm font-bold tracking-tight">Paper 2</span>
                <span
                  className={`block text-[11px] ${
                    selectedPaper === 'paper-2' ? 'text-white/80' : 'text-slate-400'
                  }`}
                >
                  Indian Context, Applications & Case Studies (250 Marks)
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* C. TEST SUMMARY & START BUTTON */}
        <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-7 shadow-[0_4px_14px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              {currentSubject.name} · {selectedPaper === 'paper-1' ? 'Paper 1' : 'Paper 2'}
            </h3>
            <p className="text-xs text-slate-500">
              20 Questions · 250 Marks · 3 Hours Writing + 20-Minute PDF Upload Buffer
            </p>
          </div>

          <button
            type="button"
            onClick={handleStartExam}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/20 transition-all cursor-pointer active:scale-95 shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start 3-Hour Optional Exam</span>
          </button>
        </div>
      </main>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · CSE 2027 Optional Subject Real-Time Examination Simulator"
      />
    </div>
  );
};
