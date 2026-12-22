import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  GraduationCap,
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  Sparkles,
} from 'lucide-react';
import { OptionalPaperType, PYQOptionalQuestionItem, OptionalSubjectMeta } from '../../../types/pyqs';
import {
  OPTIONAL_SUBJECTS_METAS,
  PYQ_YEARS_10,
  getOptionalQuestionsBySubjectPaperYear,
} from '../../../data/pyqQuestionsData';
import { UPSC_LIBRARY_BANNER, UPSC_LIBRARY_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { adminService } from '../../../services/adminService';

interface PYQOptionalViewProps {
  initialSubjectId?: string;
  onBack: () => void;
}

export const PYQOptionalView: React.FC<PYQOptionalViewProps> = ({
  initialSubjectId = 'sociology',
  onBack,
}) => {
  // Selected Optional Subject
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(initialSubjectId);
  // Two buttons: Paper 1, Paper 2
  const [selectedPaper, setSelectedPaper] = useState<OptionalPaperType>('paper-1');
  // Selected Year: defaults to 2026
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  // Expanded question IDs
  const [expandedQuestionIds, setExpandedQuestionIds] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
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

  const optionalSubjectsList: OptionalSubjectMeta[] = useMemo(() => {
    const tax = adminService.getPYQTaxonomy();
    const adminSubjects: string[] = tax?.Optional?.subjects || [];
    const merged = [...OPTIONAL_SUBJECTS_METAS];
    adminSubjects.forEach((name) => {
      const norm = name.toLowerCase().trim();
      const exists = merged.some(
        (m) => m.name.toLowerCase() === norm || m.code.toLowerCase() === norm || m.id.toLowerCase() === norm
      );
      if (!exists && norm) {
        const id = norm.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        merged.push({
          id,
          name,
          code: name.slice(0, 6).toUpperCase(),
          description: `${name} Paper 1 & Paper 2 archive managed via Admin Panel.`,
        });
      }
    });
    return merged;
  }, [adminTick]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const currentSubject =
    optionalSubjectsList.find((s) => s.id === selectedSubjectId) || optionalSubjectsList[0];

  const questions: PYQOptionalQuestionItem[] = useMemo(() => {
    return getOptionalQuestionsBySubjectPaperYear(
      selectedSubjectId,
      selectedPaper,
      selectedYear,
      optionalSubjectsList
    );
  }, [selectedSubjectId, selectedPaper, selectedYear, optionalSubjectsList, adminTick]);

  const toggleQuestion = (id: string) => {
    setExpandedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectSubject = (id: string) => {
    setSelectedSubjectId(id);
    setIsDropdownOpen(false);
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Optional Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={UPSC_LIBRARY_BANNER}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = UPSC_LIBRARY_BANNER_PUBLIC;
          }}
          alt="UPSC Optional Banner"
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

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-purple-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
            <GraduationCap className="w-3 h-3 text-purple-600" />
            <span>Optional Subjects · 500 Marks Domain Bank</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            {currentSubject.name}
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Year-wise questions for Paper 1 and Paper 2 with topic tags, word limits, and marks.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* A. DROPDOWN TO SELECT OPTIONAL SUBJECT */}
        <div className="w-full relative" ref={dropdownRef}>
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-purple-600" />
              <span>Select Optional Subject:</span>
            </span>
            <span className="text-[11px] text-purple-600 font-bold">
              Click below to choose from 6+ UPSC Optionals
            </span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="w-full p-3.5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)] flex items-center justify-between cursor-pointer hover:border-purple-300 hover:shadow-xs transition-all text-left"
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
                <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180 text-purple-600' : ''}`} />
              </div>
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 z-30 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 animate-in fade-in zoom-in-95 duration-150">
                {optionalSubjectsList.map((subj) => (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => handleSelectSubject(subj.id)}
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
        <div className="w-full grid grid-cols-2 gap-3 sm:gap-4">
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
                selectedPaper === 'paper-1' ? 'bg-white/20 text-white' : 'bg-purple-50 text-purple-700'
              }`}
            >
              P.1
            </div>
            <div>
              <span className="block text-xs sm:text-sm font-bold tracking-tight">Paper 1</span>
              <span className={`block text-[10px] ${selectedPaper === 'paper-1' ? 'text-white/80' : 'text-slate-400'}`}>
                Foundations, Core Theories & Thinkers · 250 Marks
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
                selectedPaper === 'paper-2' ? 'bg-white/20 text-white' : 'bg-purple-50 text-purple-700'
              }`}
            >
              P.2
            </div>
            <div>
              <span className="block text-xs sm:text-sm font-bold tracking-tight">Paper 2</span>
              <span className={`block text-[10px] ${selectedPaper === 'paper-2' ? 'text-white/80' : 'text-slate-400'}`}>
                Indian Context, Empirical Case Studies & Policy · 250 Marks
              </span>
            </div>
          </button>
        </div>

        {/* C. YEAR SELECTOR UNDER THE TWO BUTTONS */}
        <div className="w-full bg-white rounded-2xl p-4 border border-[#E8E5DF] shadow-xs">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-600" />
              <span>Select Year ({selectedPaper === 'paper-1' ? 'Paper 1' : 'Paper 2'}):</span>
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
                      ? 'bg-purple-700 text-white shadow-xs font-black scale-105'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {year}
                </button>
              );
            })}
          </div>
        </div>

        {/* D. YEAR-WISE QUESTIONS IN ROWS */}
        {/* Each row: serial number, question, topic, no of words, no of marks */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-slate-900">
              {currentSubject.name} · {selectedPaper === 'paper-1' ? 'Paper 1' : 'Paper 2'} ({selectedYear})
            </h3>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E8E5DF] p-8 sm:p-10 text-center shadow-xs">
              <GraduationCap className="w-8 h-8 text-purple-500 mx-auto mb-3 opacity-80" />
              <h4 className="text-sm font-bold text-slate-900">
                No {currentSubject.name} {selectedPaper === 'paper-1' ? 'Paper 1' : 'Paper 2'} Questions Uploaded for {selectedYear}
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1.5 leading-relaxed">
                Questions uploaded under Optional ({currentSubject.name}) for {selectedYear} in the Admin Panel PYQ Manager will appear here immediately.
              </p>
            </div>
          ) : (
            questions.map((q) => {
            const isExpanded = expandedQuestionIds.includes(q.id);

            return (
              <div key={q.id} className="w-full transition-all">
                {/* ROW ITEM */}
                <div
                  onClick={() => toggleQuestion(q.id)}
                  className={`group w-full p-4 sm:p-5 rounded-2xl bg-white border transition-all cursor-pointer ${
                    isExpanded
                      ? 'border-purple-400 shadow-[0_6px_20px_rgba(147,51,234,0.08)] bg-gradient-to-r from-purple-50/20 via-white to-white'
                      : 'border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-slate-300 hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* LEFT SIDE: Serial number, Question, Topic, No of words, No of marks */}
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      {/* Serial Number */}
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs sm:text-sm shadow-2xs ${
                          isExpanded
                            ? 'bg-purple-600 text-white'
                            : 'bg-purple-50 border border-purple-200/80 text-purple-700 group-hover:bg-purple-100'
                        }`}
                      >
                        {q.serialNo}
                      </div>

                      <div className="min-w-0 flex-1">
                        {/* Badges: Topic, Words, Marks */}
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 text-[10px] font-bold border border-purple-200">
                            Topic: {q.topic}
                          </span>

                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-semibold border border-blue-200">
                            {q.wordLimit} Words
                          </span>

                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200">
                            {q.marks} Marks
                          </span>
                        </div>

                        {/* Question Text */}
                        <p className="text-xs sm:text-sm font-serif font-bold text-slate-900 group-hover:text-purple-900 transition-colors leading-relaxed">
                          &ldquo;{q.questionText}&rdquo;
                        </p>
                      </div>
                    </div>

                    {/* RIGHT SIDE: View Framework toggle */}
                    <div className="shrink-0 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleQuestion(q.id);
                        }}
                        className={`group/btn flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          isExpanded
                            ? 'bg-purple-600 border-purple-600 text-white shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                        title={isExpanded ? 'Hide Solution' : 'View Framework'}
                      >
                        <FileText className="w-3.5 h-3.5 hidden sm:inline-block" />
                        <span className="hidden sm:inline">
                          {isExpanded ? 'Hide Framework' : 'Answer Framework'}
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

                {/* EXPANDED FRAMEWORK */}
                {isExpanded && q.framework && (
                  <div className="w-full mt-2.5 mb-5 p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-md animate-in fade-in duration-200 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-xs font-bold text-purple-900 uppercase tracking-wide flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                        <span>Optional Model Answer Framework ({currentSubject.code})</span>
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {q.wordLimit} Words · {q.marks} Marks
                      </span>
                    </div>

                    <div className="text-xs font-sans space-y-2.5 text-slate-700">
                      {q.framework.introduction && (
                        <div className="bg-purple-50/60 p-3 rounded-xl border border-purple-200/60">
                          <strong className="text-purple-900 block mb-0.5">1. Introduction:</strong>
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
                          <strong className="text-emerald-900 block mb-0.5">Synthesis & Conclusion:</strong>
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
        text={`Notutorr IAS Academy · ${currentSubject?.name || 'Optional'} · ${selectedPaper === 'paper-1' ? 'Paper 1' : 'Paper 2'} (${selectedYear})`}
      />
    </div>
  );
};
