import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, BookOpen, Calculator, Calendar, ChevronRight } from 'lucide-react';
import { PrelimsPaperType } from '../../../types/pyqs';
import { PYQ_YEARS_10, getYearPrelimsQuestions } from '../../../data/pyqQuestionsData';
import { UPSC_LIBRARY_BANNER, UPSC_LIBRARY_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { adminService } from '../../../services/adminService';

interface PYQPrelimsLandingViewProps {
  onBack: () => void;
  onSelectYear: (year: number, paperType: PrelimsPaperType) => void;
}

export const PYQPrelimsLandingView: React.FC<PYQPrelimsLandingViewProps> = ({
  onBack,
  onSelectYear,
}) => {
  // Active paper type: default to 'general-studies'
  const [selectedPaper, setSelectedPaper] = useState<PrelimsPaperType>('general-studies');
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

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <section
        aria-label="Prelims Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={UPSC_LIBRARY_BANNER}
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
          {/* Back Button to PYQs Landing */}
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

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            UPSC Prelims Previous Year Questions
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-lg mt-1.5 drop-shadow-xs leading-normal">
            Get UPSC Prelims Previous Year Question (PYQ) Papers with detailed explanations, mindmaps, organized year-wise and subject-wise.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE */}
      <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col items-center">
        {/* TEXT CALLOUT BOX WITH EXACT REQUESTED TEXT */}
        <div className="w-full max-w-2xl rounded-3xl p-6 sm:p-8 bg-white border border-[#E8E5DF] shadow-[0_10px_25px_-5px_rgba(100,116,139,0.06),inset_0_2px_4px_rgba(255,255,255,0.95)] text-center mb-8">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight mb-1">
            UPSC Prelims Previous Year Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed max-w-xl mx-auto">
            Get UPSC Prelims Previous Year Question (PYQ) Papers with detailed explanations, mindmaps, organized year-wise and subject-wise.
          </p>
        </div>

        {/* 2 BUTTONS: 1- General Studies, 2- CSAT */}
        <div className="w-full max-w-lg grid grid-cols-2 gap-3 sm:gap-4 mb-8">
          {/* Button 1: General Studies */}
          <button
            type="button"
            onClick={() => setSelectedPaper('general-studies')}
            className={`group p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 text-left ${
              selectedPaper === 'general-studies'
                ? 'bg-sky-600 border-sky-600 text-white shadow-md shadow-sky-600/20 scale-[1.02]'
                : 'bg-white border-[#E8E5DF] text-slate-800 hover:border-slate-300 hover:shadow-xs hover:scale-[1.01]'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${
                selectedPaper === 'general-studies'
                  ? 'bg-white/20 text-white'
                  : 'bg-sky-50 text-sky-600'
              }`}
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs sm:text-sm font-bold tracking-tight">
                General Studies
              </span>
              <span
                className={`block text-[10px] ${
                  selectedPaper === 'general-studies' ? 'text-white/80' : 'text-slate-400'
                }`}
              >
                Paper I · 100 MCQs
              </span>
            </div>
          </button>

          {/* Button 2: CSAT */}
          <button
            type="button"
            onClick={() => setSelectedPaper('csat')}
            className={`group p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 text-left ${
              selectedPaper === 'csat'
                ? 'bg-amber-600 border-amber-600 text-white shadow-md shadow-amber-600/20 scale-[1.02]'
                : 'bg-white border-[#E8E5DF] text-slate-800 hover:border-slate-300 hover:shadow-xs hover:scale-[1.01]'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${
                selectedPaper === 'csat'
                  ? 'bg-white/20 text-white'
                  : 'bg-amber-50 text-amber-600'
              }`}
            >
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs sm:text-sm font-bold tracking-tight">
                CSAT
              </span>
              <span
                className={`block text-[10px] ${
                  selectedPaper === 'csat' ? 'text-white/80' : 'text-slate-400'
                }`}
              >
                Paper II · Aptitude
              </span>
            </div>
          </button>
        </div>

        {/* 10 YEAR BUTTONS UNDER THE TWO BUTTONS */}
        {/* 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026 */}
        <div className="w-full max-w-3xl">
          <div className="flex items-center justify-between mb-4 px-1">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-sky-600" />
              <span>Select Examination Year ({selectedPaper === 'general-studies' ? 'General Studies' : 'CSAT'}):</span>
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              10 Cycles (2017 – 2026)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {availableYears.map((year) => {
              const count = getYearPrelimsQuestions(year, selectedPaper).length;
              return (
                <button
                  key={year}
                  type="button"
                  onClick={() => onSelectYear(year, selectedPaper)}
                  className="group relative flex flex-col items-center justify-center p-3.5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-sky-300 hover:shadow-[0_6px_16px_rgba(2,132,199,0.08)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span className="text-xs text-slate-400 font-medium">UPSC CSE</span>
                  <span className="text-base sm:text-lg font-black text-slate-800 group-hover:text-sky-600 transition-colors tracking-tight">
                    {year}
                  </span>
                  <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-sky-600">
                    <span>{count > 0 ? `${count} ${count === 1 ? 'Question' : 'Questions'}` : 'Open Archive'}</span>
                    <ChevronRight className="w-3 h-3" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · CSE 2027 Prelims PYQs 10-Year Archive"
      />
    </div>
  );
};
