import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  PenTool,
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { MainsPaperType, PYQMainsQuestionItem } from '../../../types/pyqs';
import { PYQ_YEARS_10, getMainsQuestionsByPaperAndYear } from '../../../data/pyqQuestionsData';
import { UPSC_LIBRARY_BANNER, UPSC_LIBRARY_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { adminService } from '../../../services/adminService';
import { useExam } from '../../../context/ExamContext';

interface PYQMainsViewProps {
  onBack: () => void;
}

export const PYQMainsView: React.FC<PYQMainsViewProps> = ({ onBack }) => {
  const { activeExam } = useExam();
  // 5 Buttons: Essay, GS1, GS2, GS3, GS4
  const [selectedPaper, setSelectedPaper] = useState<MainsPaperType>('gs-1');
  // Selected Year: defaults to 2026
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  // Expanded question IDs for model answers
  const [expandedQuestionIds, setExpandedQuestionIds] = useState<string[]>([]);
  const [adminTick, setAdminTick] = useState(0);

  useEffect(() => {
    const handleUpdate = () => setAdminTick((t) => t + 1);
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    void adminService.syncFromBackend();
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const availableYears = useMemo(() => {
    const tax = adminService.getPYQTaxonomy();
    if (tax && Array.isArray(tax.years) && tax.years.length > 0) {
      return [...tax.years].sort((a: number, b: number) => b - a);
    }
    return PYQ_YEARS_10;
  }, [adminTick]);

  const papersConfig: { id: MainsPaperType; name: string; tag: string }[] = [
    { id: 'essay', name: 'Essay', tag: 'Paper I · 250 Marks' },
    { id: 'gs-1', name: 'GS 1', tag: 'Heritage, History, Geo, Society' },
    { id: 'gs-2', name: 'GS 2', tag: 'Governance, Constitution, Polity, IR' },
    { id: 'gs-3', name: 'GS 3', tag: 'Economy, S&T, Bio, Security, DM' },
    { id: 'gs-4', name: 'GS 4', tag: 'Ethics, Integrity & Aptitude' },
  ];

  const questions: PYQMainsQuestionItem[] = useMemo(() => {
    return getMainsQuestionsByPaperAndYear(selectedPaper, selectedYear, activeExam);
  }, [selectedPaper, selectedYear, activeExam, adminTick]);

  const toggleQuestion = (id: string) => {
    setExpandedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activePaperLabel = papersConfig.find((p) => p.id === selectedPaper)?.name || 'GS 1';

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Mains Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={UPSC_LIBRARY_BANNER}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = UPSC_LIBRARY_BANNER_PUBLIC;
          }}
          alt="UPSC Mains Banner"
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
              <span>Back to PYQs</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-amber-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <PenTool className="w-3 h-3 text-amber-600" />
            <span>UPSC Mains · Descriptive Question Bank</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            UPSC Mains Previous Year Questions
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Organized paper-wise and year-wise with marks, word counts, and structured answering frameworks.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* A. 5 PAPERS BUTTONS: 1- Essay, 2- GS1, 3- GS2, 4- GS3, 5- GS4 */}
        <div className="w-full">
          <div className="flex items-center gap-2 mb-2 px-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Select Examination Paper:
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {papersConfig.map((p) => {
              const isSelected = selectedPaper === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPaper(p.id)}
                  className={`group p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col items-start justify-between text-left ${
                    isSelected
                      ? 'bg-amber-600 border-amber-600 text-white shadow-md shadow-amber-600/20 scale-[1.02]'
                      : 'bg-white border-[#E8E5DF] text-slate-800 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  <span className="text-sm font-black tracking-tight">{p.name}</span>
                  <span
                    className={`text-[10px] truncate max-w-full mt-1 ${
                      isSelected ? 'text-white/80' : 'text-slate-400'
                    }`}
                  >
                    {p.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* B. 10 YEAR BUTTONS UNDER THE PAPER BUTTONS */}
        <div className="w-full bg-white rounded-2xl p-4 border border-[#E8E5DF] shadow-xs">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>Select Year ({activePaperLabel}):</span>
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              10 Cycles (2017 – 2026)
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {availableYears.map((year) => {
              const isSelected = selectedYear === year;
              return (
                <button
                  key={year}
                  type="button"
                  onClick={() => setSelectedYear(year)}
                  className={`py-2 px-1 rounded-xl text-xs font-bold transition-all cursor-pointer text-center ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-xs font-black scale-105'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {year}
                </button>
              );
            })}
          </div>
        </div>

        {/* C. QUESTIONS IN ROW MANNER (ONE ROW PER QUESTION) */}
        {/* Left side: serial number, question, paper, subject, no of words, no of marks */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-slate-900">
              {activePaperLabel} Questions · UPSC CSE {selectedYear} ({questions.length} Questions)
            </h3>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E8E5DF] p-8 sm:p-10 text-center shadow-xs">
              <BookOpen className="w-8 h-8 text-amber-500 mx-auto mb-3 opacity-80" />
              <h4 className="text-sm font-bold text-slate-900">
                No {activePaperLabel} Questions Uploaded for {selectedYear}
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1.5 leading-relaxed">
                Questions uploaded under Mains ({activePaperLabel}) for {selectedYear} in the Admin Panel PYQ Manager will appear here immediately.
              </p>
            </div>
          ) : (
            questions.map((q) => {
            const isExpanded = expandedQuestionIds.includes(q.id);

            return (
              <div key={q.id} className="w-full transition-all">
                {/* QUESTION ROW */}
                <div
                  onClick={() => toggleQuestion(q.id)}
                  className={`group w-full p-4 sm:p-5 rounded-2xl bg-white border transition-all cursor-pointer ${
                    isExpanded
                      ? 'border-amber-400 shadow-[0_6px_20px_rgba(217,119,6,0.08)] bg-gradient-to-r from-amber-50/20 via-white to-white'
                      : 'border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-slate-300 hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* LEFT SIDE: Serial number, Question, Paper, Subject, No of words, No of marks */}
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      {/* Serial Number Badge */}
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs sm:text-sm shadow-2xs ${
                          isExpanded
                            ? 'bg-amber-600 text-white'
                            : 'bg-amber-50 border border-amber-200/80 text-amber-700 group-hover:bg-amber-100'
                        }`}
                      >
                        {q.serialNo}
                      </div>

                      <div className="min-w-0 flex-1">
                        {/* Badges Strip: Paper, Subject, Words, Marks */}
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200">
                            {q.paperLabel}
                          </span>

                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-semibold border border-emerald-200">
                            {q.subject}
                          </span>

                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[10px] font-bold border border-purple-200">
                            {q.wordLimit} Words
                          </span>

                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200">
                            {q.marks} Marks
                          </span>
                        </div>

                        {/* Question Text */}
                        <p className="text-xs sm:text-sm font-serif font-bold text-slate-900 group-hover:text-amber-800 transition-colors leading-relaxed">
                          &ldquo;{q.questionText}&rdquo;
                        </p>
                      </div>
                    </div>

                    {/* RIGHT SIDE: Dropdown Toggle Button */}
                    <div className="shrink-0 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleQuestion(q.id);
                        }}
                        className={`group/btn flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          isExpanded
                            ? 'bg-amber-600 border-amber-600 text-white shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                        title={isExpanded ? 'Hide Answer Framework' : 'View Answer Framework'}
                      >
                        <FileText className="w-3.5 h-3.5 hidden sm:inline-block" />
                        <span className="hidden sm:inline">
                          {isExpanded ? 'Hide Solution' : 'Model Answer'}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* EXPANDED MODEL ANSWER FRAMEWORK */}
                {isExpanded && q.framework && (
                  <div className="w-full mt-2.5 mb-5 p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-md animate-in fade-in duration-200 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-xs font-bold text-amber-900 uppercase tracking-wide flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>Notutorr Structured Model Answering Framework</span>
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        Target: {q.wordLimit} Words · {q.marks} Marks
                      </span>
                    </div>

                    <div className="text-xs font-sans space-y-2.5 text-slate-700">
                      {q.framework.introduction && (
                        <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-200/60">
                          <strong className="text-amber-900 block mb-0.5">1. Introduction:</strong>
                          <p className="font-serif leading-relaxed text-slate-800 whitespace-pre-wrap">{q.framework.introduction}</p>
                        </div>
                      )}

                      {q.framework.bodyDimensions.length > 0 && (
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                          <strong className="text-slate-900 block mb-1">Model Answer & Core Dimensions:</strong>
                          <ul className="list-disc pl-4 space-y-2 font-serif text-slate-800">
                            {q.framework.bodyDimensions.map((dim, dIdx) => (
                              <li key={dIdx} className="whitespace-pre-wrap leading-relaxed">{dim}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {q.framework.conclusion && (
                        <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-200/60">
                          <strong className="text-emerald-900 block mb-0.5">Conclusion / Way Forward:</strong>
                          <p className="font-serif leading-relaxed text-slate-800 whitespace-pre-wrap">{q.framework.conclusion}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
          )}
        </div>
      </main>

      {/* NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-8"
        text={`Notutorr IAS Academy · CSE ${selectedYear} Mains Question Bank`}
      />
    </div>
  );
};
