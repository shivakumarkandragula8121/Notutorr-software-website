import React, { useState, useEffect } from 'react';
import {
  FileQuestion,
  Target,
  PenTool,
  GraduationCap,
  Languages,
} from 'lucide-react';
import { UPSC_LIBRARY_BANNER, UPSC_LIBRARY_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { adminService } from '../../../services/adminService';
import { getPYQCountsByStage } from '../../../data/pyqQuestionsData';
import { useExam } from '../../../context/ExamContext';

interface PYQsLandingViewProps {
  onSelectPrelims: () => void;
  onSelectMains: () => void;
  onSelectOptional: () => void;
  onSelectLanguages: () => void;
}

export const PYQsLandingView: React.FC<PYQsLandingViewProps> = ({
  onSelectPrelims,
  onSelectMains,
  onSelectOptional,
  onSelectLanguages,
}) => {
  const { activeExam, activeMeta } = useExam();
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.pyqs || UPSC_LIBRARY_BANNER;
  });
  const [counts, setCounts] = useState(() => getPYQCountsByStage(activeExam));

  useEffect(() => {
    setCounts(getPYQCountsByStage(activeExam));
  }, [activeExam]);

  useEffect(() => {
    const handleUpdate = () => {
      const cfg = adminService.getConfig();
      setBannerUrl(cfg.pageBanners?.pyqs || UPSC_LIBRARY_BANNER);
      setCounts(getPYQCountsByStage(activeExam));
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    void adminService.syncFromBackend();
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, [activeExam]);

  return (
    <div className="w-full h-full flex flex-col justify-between items-center overflow-hidden select-none animate-in fade-in duration-200 bg-[#080C13] text-[#F4F7FC]">
      {/* 1. TOP ATTACHED HERO BANNER (175px ESTABLISHED HEIGHT) */}
      <section
        aria-label="PYQs Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b border-[#293A52] bg-[#141B26]"
      >
        <img
          src={bannerUrl}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = UPSC_LIBRARY_BANNER_PUBLIC;
          }}
          alt="PYQs Banner"
          className="w-full h-full object-cover object-center opacity-85"
          width={1920}
          height={800}
          loading="eager"
        />

        {/* Soft Ambient Scrim & Integrated Playfair Heading */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080C13] via-[#080C13]/60 to-black/30 flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#172235]/90 border border-[#293A52] backdrop-blur-md shadow-xs text-[#3294FF] text-[11px] font-bold mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3294FF] animate-pulse" />
            <FileQuestion className="w-3 h-3 text-[#3294FF]" />
            <span>
              {activeExam === 'UPSC_CSE'
                ? 'UPSC CSE 2027 · 10-Year Question Bank'
                : `${activeMeta.headerBadge} · Previous Year Question Bank`}
            </span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-[#F4F7FC] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] tracking-tight">
            Previous Year Questions
          </h1>

          <p className="text-[11px] sm:text-xs text-[#A6B1C2] font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            {activeExam === 'UPSC_CSE'
              ? 'Topic-wise Prelims, Mains, Optional, and Languages PYQs with model solutions, trend analysis, and tagging.'
              : `${activeMeta.name} Prelims, Mains, and Qualifying Language PYQs with solutions and explanations.`}
          </p>
        </div>
      </section>

      {/* 2. NAVIGATION BUTTONS (4 FOR UPSC, 3 FOR APPSC/TGPSC WITHOUT OPTIONAL) */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 flex-1 flex flex-col justify-center items-center py-6 sm:py-8">
        <div
          className={`w-full max-w-4xl grid grid-cols-1 sm:grid-cols-2 ${
            activeMeta.supportsOptional ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          } gap-3.5 sm:gap-4`}
        >
          {/* Button 1: Prelims */}
          <button
            type="button"
            onClick={onSelectPrelims}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-[16px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF] hover:bg-[#1B293D] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center text-[#F4F7FC]"
          >
            <div className="w-11 h-11 rounded-[12px] bg-[#141B26] border border-[#293A52] text-[#3294FF] flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 group-hover:bg-[#1677F8] group-hover:text-white transition-all duration-200">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-[#3294FF] transition-colors tracking-tight">
                Prelims
              </span>
              <span className="block text-[11px] text-[#A6B1C2] mt-0.5 font-medium">
                GS & CSAT · {counts.prelims} {counts.prelims === 1 ? 'Question' : 'Questions'}
              </span>
            </div>
          </button>

          {/* Button 2: Mains */}
          <button
            type="button"
            onClick={onSelectMains}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-[16px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF] hover:bg-[#1B293D] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center text-[#F4F7FC]"
          >
            <div className="w-11 h-11 rounded-[12px] bg-[#141B26] border border-[#293A52] text-amber-400 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 group-hover:bg-amber-500 group-hover:text-white transition-all duration-200">
              <PenTool className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-amber-400 transition-colors tracking-tight">
                Mains
              </span>
              <span className="block text-[11px] text-[#A6B1C2] mt-0.5 font-medium">
                Essay & GS 1–4 · {counts.mains} {counts.mains === 1 ? 'Question' : 'Questions'}
              </span>
            </div>
          </button>

          {/* Button 3: Optional Subjects (UPSC Only — omitted for APPSC & TGPSC) */}
          {activeMeta.supportsOptional && (
            <button
              type="button"
              onClick={onSelectOptional}
              className="relative group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-[16px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF] hover:bg-[#1B293D] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center text-[#F4F7FC]"
            >
              <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[9px] font-bold uppercase tracking-wider">
                Coming Soon
              </span>
              <div className="w-11 h-11 rounded-[12px] bg-[#141B26] border border-[#293A52] text-purple-400 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 group-hover:bg-purple-600 group-hover:text-white transition-all duration-200">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-purple-400 transition-colors tracking-tight">
                  Optional Subjects
                </span>
                <span className="block text-[11px] text-[#A6B1C2] mt-0.5 font-medium">
                  Paper 1 & 2 · {counts.optional} {counts.optional === 1 ? 'Question' : 'Questions'}
                </span>
              </div>
            </button>
          )}

          {/* Button 4: Languages */}
          <button
            type="button"
            onClick={onSelectLanguages}
            className="relative group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-[16px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF] hover:bg-[#1B293D] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center text-[#F4F7FC]"
          >
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[9px] font-bold uppercase tracking-wider">
              Coming Soon
            </span>
            <div className="w-11 h-11 rounded-[12px] bg-[#141B26] border border-[#293A52] text-[#00C4D0] flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 group-hover:bg-[#008C95] group-hover:text-white transition-all duration-200">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-[#00C4D0] transition-colors tracking-tight">
                Languages
              </span>
              <span className="block text-[11px] text-[#A6B1C2] mt-0.5 font-medium">
                Lit & Compulsory · {counts.languages} {counts.languages === 1 ? 'Question' : 'Questions'}
              </span>
            </div>
          </button>
        </div>

        {/* Generous breathing room underneath the 4 buttons */}
        <div className="w-full h-8 sm:h-12 pointer-events-none" />
      </div>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        text={
          activeExam === 'UPSC_CSE'
            ? 'Notutorr IAS Academy · CSE 2027 Previous Year Questions Ecosystem'
            : `Notutorr Academy · ${activeMeta.name} Previous Year Questions Ecosystem`
        }
      />
    </div>
  );
};

