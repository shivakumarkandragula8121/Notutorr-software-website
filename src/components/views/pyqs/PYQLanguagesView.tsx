import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Languages,
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { LanguagePaperType, PYQLanguageQuestionItem, PYQLanguageMeta } from '../../../types/pyqs';
import {
  PYQ_YEARS_10,
  getLanguageQuestionsByLangPaperYear,
} from '../../../data/pyqQuestionsData';
import { pyqLanguagesService } from '../../../services/pyqLanguagesService';
import { adminService } from '../../../services/adminService';
import { UPSC_LIBRARY_BANNER, UPSC_LIBRARY_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { useExam } from '../../../context/ExamContext';

interface PYQLanguagesViewProps {
  initialLanguageId?: string;
  onBack: () => void;
}

export const PYQLanguagesView: React.FC<PYQLanguagesViewProps> = ({
  initialLanguageId = 'hindi-literature',
  onBack,
}) => {
  const { activeExam } = useExam();
  // Dynamic list of languages managed via service + Admin taxonomy
  const [languagesList, setLanguagesList] = useState<PYQLanguageMeta[]>(() =>
    pyqLanguagesService.getLanguages()
  );
  const [adminTick, setAdminTick] = useState(0);

  useEffect(() => {
    const syncLanguages = () => {
      const base = pyqLanguagesService.getLanguages();
      const tax = adminService.getPYQTaxonomy();
      const adminLangs: string[] = tax?.Languages?.subjects || [];
      const merged = [...base];
      adminLangs.forEach((name) => {
        const norm = name.toLowerCase().trim();
        const exists = merged.some(
          (l) => l.name.toLowerCase() === norm || l.id.toLowerCase() === norm || l.name.toLowerCase().includes(norm)
        );
        if (!exists && norm) {
          merged.push({
            id: norm.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
            name,
            code: name.slice(0, 6).toUpperCase(),
            category: norm.includes('compulsory') || norm.includes('english') ? 'compulsory' : 'literature',
            description: `${name} archive managed via Admin Panel.`,
          });
        }
      });
      setLanguagesList(merged);
      setAdminTick((t) => t + 1);
    };
    const unsubscribe = pyqLanguagesService.subscribe(syncLanguages);
    window.addEventListener('notutorr:admin_updated', syncLanguages);
    void adminService.syncFromBackend();
    syncLanguages();
    return () => {
      unsubscribe();
      window.removeEventListener('notutorr:admin_updated', syncLanguages);
    };
  }, []);

  const availableYears = useMemo(() => {
    const tax = adminService.getPYQTaxonomy();
    if (tax && Array.isArray(tax.years) && tax.years.length > 0) {
      return [...tax.years].sort((a: number, b: number) => b - a);
    }
    return PYQ_YEARS_10;
  }, [adminTick]);

  // Selected Language
  const [selectedLanguageId, setSelectedLanguageId] = useState<string>(initialLanguageId);
  // Two buttons: Paper 1, Paper 2
  const [selectedPaper, setSelectedPaper] = useState<LanguagePaperType>('paper-1');
  // Selected Year: defaults to 2026
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  // Expanded question IDs
  const [expandedQuestionIds, setExpandedQuestionIds] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const currentLanguage =
    languagesList.find((l) => l.id === selectedLanguageId) || languagesList[0];

  const questions: PYQLanguageQuestionItem[] = useMemo(() => {
    return getLanguageQuestionsByLangPaperYear(
      selectedLanguageId,
      selectedPaper,
      selectedYear,
      languagesList,
      activeExam
    );
  }, [selectedLanguageId, selectedPaper, selectedYear, languagesList, activeExam, adminTick]);

  const toggleQuestion = (id: string) => {
    setExpandedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectLanguage = (id: string) => {
    setSelectedLanguageId(id);
    setIsDropdownOpen(false);
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Languages Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={UPSC_LIBRARY_BANNER}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = UPSC_LIBRARY_BANNER_PUBLIC;
          }}
          alt="UPSC Languages Banner"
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

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-emerald-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <Languages className="w-3 h-3 text-emerald-600" />
            <span>Languages & Literature · 500 Marks Domain Bank</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            {currentLanguage?.name || 'Languages'}
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Year-wise questions for Paper 1 and Paper 2 with topic tags, word limits, and model frameworks.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* A. DROPDOWN & QUICK BUTTONS TO SELECT LANGUAGE */}
        <div className="w-full relative" ref={dropdownRef}>
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-emerald-600" />
              <span>Select Language Paper:</span>
            </span>
            <span className="text-[11px] text-emerald-600 font-bold">
              {languagesList.length} Languages Configured
            </span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="w-full p-3.5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)] flex items-center justify-between cursor-pointer hover:border-emerald-300 hover:shadow-xs transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="min-w-[44px] h-10 px-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center font-bold text-xs shadow-2xs shrink-0 whitespace-nowrap">
                  {currentLanguage?.code || 'LANG'}
                </div>
                <div>
                  <span className="block text-xs sm:text-sm font-bold text-slate-900">
                    {currentLanguage?.name}
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    {currentLanguage?.description}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                  Select Language
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    isDropdownOpen ? 'rotate-180 text-emerald-600' : ''
                  }`}
                />
              </div>
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 z-30 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 animate-in fade-in zoom-in-95 duration-150 max-h-72 overflow-y-auto">
                <div className="px-2 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1">
                  Available Language Options ({languagesList.length})
                </div>
                {languagesList.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => handleSelectLanguage(lang.id)}
                    className={`w-full p-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      selectedLanguageId === lang.id
                        ? 'bg-emerald-50 text-emerald-900 font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>{lang.name}</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 font-mono">
                      {lang.code}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Language Selector Buttons Row */}
          <div className="mt-3 flex flex-wrap items-center gap-2 pb-1">
            {languagesList.map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => setSelectedLanguageId(lang.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  selectedLanguageId === lang.id
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white border border-[#E8E5DF] text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {lang.name.replace(' Literature', '').replace(' (Compulsory Paper)', '')}
              </button>
            ))}
          </div>
        </div>

        {/* B. TWO BUTTONS: PAPER 1 & PAPER 2 */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setSelectedPaper('paper-1')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 text-left ${
              selectedPaper === 'paper-1'
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/20 scale-[1.01]'
                : 'bg-white border-[#E8E5DF] text-slate-800 hover:border-slate-300 hover:shadow-xs'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                selectedPaper === 'paper-1' ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700'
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
                Linguistic History & Grammar
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedPaper('paper-2')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 text-left ${
              selectedPaper === 'paper-2'
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/20 scale-[1.01]'
                : 'bg-white border-[#E8E5DF] text-slate-800 hover:border-slate-300 hover:shadow-xs'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                selectedPaper === 'paper-2' ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700'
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
                Textual Interpretation & Poetry
              </span>
            </div>
          </button>
        </div>

        {/* C. 10 YEAR SELECTION BUTTONS */}
        <div className="w-full">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span>Select Year:</span>
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              Showing CSE {selectedYear}
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {availableYears.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => setSelectedYear(year)}
                className={`py-2 px-2 rounded-xl text-xs font-bold text-center transition-all cursor-pointer ${
                  selectedYear === year
                    ? 'bg-emerald-600 border border-emerald-500 text-white shadow-sm'
                    : 'bg-white border border-[#E8E5DF] text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {year}
              </button>
            ))}
          </div>
        </div>

        {/* D. QUESTIONS IN ROWS */}
        {/* "each row serial number, question, topic, no of words, no of marks" */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              {currentLanguage?.name} · {selectedPaper === 'paper-1' ? 'Paper 1' : 'Paper 2'} ({selectedYear}) — {questions.length} Questions
            </h3>
            <span className="text-[11px] text-slate-400">
              Click &quot;Framework&quot; to review answer framework
            </span>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E8E5DF] p-8 sm:p-10 text-center shadow-xs">
              <Languages className="w-8 h-8 text-emerald-500 mx-auto mb-3 opacity-80" />
              <h4 className="text-sm font-bold text-slate-900">
                No {currentLanguage?.name || 'Language'} · {selectedPaper === 'paper-1' ? 'Paper 1' : 'Paper 2'} Questions Uploaded for {selectedYear}
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1.5 leading-relaxed">
                Questions uploaded under Languages ({currentLanguage?.name}) for {selectedYear} in the Admin Panel PYQ Manager will appear here immediately.
              </p>
            </div>
          ) : (
            questions.map((q) => {
            const isExpanded = expandedQuestionIds.includes(q.id);

            return (
              <div
                key={q.id}
                className="bg-white rounded-2xl border border-[#E8E5DF] shadow-[0_2px_8px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)] overflow-hidden transition-all duration-200"
              >
                {/* QUESTION ROW */}
                <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    {/* Serial Number */}
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-800 flex items-center justify-center shrink-0 font-bold text-xs shadow-2xs">
                      {q.serialNo}
                    </div>

                    {/* Question Content & Meta Tags */}
                    <div className="space-y-2 flex-1 min-w-0">
                      {/* Meta Tags: Paper, Language, Topic, Word Limit, Marks */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold border border-emerald-200/60">
                          {q.paperLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold">
                          {q.languageName}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-semibold">
                          Topic: {q.topic}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono font-medium">
                          {q.wordLimit} Words
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-bold border border-amber-200/60">
                          {q.marks} Marks
                        </span>
                      </div>

                      {/* Question Text */}
                      <p className="text-xs sm:text-sm font-serif font-medium text-slate-900 leading-relaxed">
                        {q.questionText}
                      </p>
                    </div>
                  </div>

                  {/* Right Side: Toggle Framework Button */}
                  <div className="shrink-0 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => toggleQuestion(q.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isExpanded
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/60'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isExpanded ? 'Hide Solution' : 'Model Answer'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* EXPANDABLE MODEL ANSWER FRAMEWORK */}
                {isExpanded && q.framework && (
                  <div className="bg-[#FAF8F5]/80 border-t border-[#E8E5DF] p-4 sm:p-5 animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Recommended Answer Framework & Dimensions</span>
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {q.wordLimit} Words · {q.marks} Marks
                      </span>
                    </div>

                    <div className="text-xs font-sans space-y-2.5 text-slate-700">
                      {q.framework.introduction && (
                        <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-200/60">
                          <strong className="text-emerald-900 block mb-0.5">
                            1. Introduction & Contextual Background:
                          </strong>
                          <p className="font-serif leading-relaxed text-slate-800 whitespace-pre-wrap">
                            {q.framework.introduction}
                          </p>
                        </div>
                      )}

                      {q.framework.bodyDimensions.length > 0 && (
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                          <strong className="text-slate-900 block mb-1">
                            Model Answer & Linguistic Dimensions:
                          </strong>
                          <ul className="list-disc pl-4 space-y-2 font-serif text-slate-800">
                            {q.framework.bodyDimensions.map((dim, dIdx) => (
                              <li key={dIdx} className="whitespace-pre-wrap leading-relaxed">{dim}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {q.framework.conclusion && (
                        <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-200/60">
                          <strong className="text-amber-900 block mb-0.5">
                            Critical Synthesis & Conclusion:
                          </strong>
                          <p className="font-serif leading-relaxed text-slate-800 whitespace-pre-wrap">
                            {q.framework.conclusion}
                          </p>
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

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-8"
        text={`Notutorr IAS Academy · ${currentLanguage?.name || 'Languages'} · ${
          selectedPaper === 'paper-1' ? 'Paper 1' : 'Paper 2'
        } (${selectedYear})`}
      />
    </div>
  );
};
