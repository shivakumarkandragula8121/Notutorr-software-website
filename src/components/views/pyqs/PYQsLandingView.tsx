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
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.pyqs || UPSC_LIBRARY_BANNER;
  });

  useEffect(() => {
    const handleUpdate = () => {
      const cfg = adminService.getConfig();
      setBannerUrl(cfg.pageBanners?.pyqs || UPSC_LIBRARY_BANNER);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  return (
    <div className="w-full h-full flex flex-col justify-between items-center overflow-hidden select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER (175px ESTABLISHED HEIGHT) */}
      <section
        aria-label="PYQs Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
      >
        <img
          src={bannerUrl}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = UPSC_LIBRARY_BANNER_PUBLIC;
          }}
          alt="PYQs Banner"
          className="w-full h-full object-cover object-center"
          width={1920}
          height={800}
          loading="eager"
        />

        {/* Soft Ambient Scrim & Integrated Playfair Heading */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-black/25 flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-sky-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
            <FileQuestion className="w-3 h-3 text-sky-600" />
            <span>UPSC CSE 2027 · 10-Year Question Bank</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            Previous Year Questions
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Topic-wise Prelims, Mains, Optional, and Languages PYQs with model solutions, trend analysis, and tagging.
          </p>
        </div>
      </section>

      {/* 2. EXACTLY FOUR NAVIGATION BUTTONS (STATIC ZERO-SCROLL RESPONSIVE LAYOUT) */}
      {/* 1- Prelims, 2- Mains, 3- Optional Subjects, 4- Languages */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 flex-1 flex flex-col justify-center items-center py-6 sm:py-8">
        <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {/* Button 1: Prelims */}
          <button
            type="button"
            onClick={onSelectPrelims}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-sky-300 hover:shadow-[0_8px_20px_rgba(2,132,199,0.08)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center"
          >
            <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 group-hover:bg-sky-100 transition-all duration-200">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-slate-800 group-hover:text-sky-700 transition-colors tracking-tight">
                Prelims
              </span>
              <span className="block text-[11px] text-slate-400 mt-0.5 font-medium">
                GS & CSAT · 2017-2026
              </span>
            </div>
          </button>

          {/* Button 2: Mains */}
          <button
            type="button"
            onClick={onSelectMains}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-amber-300 hover:shadow-[0_8px_20px_rgba(217,119,6,0.08)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center"
          >
            <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 group-hover:bg-amber-100 transition-all duration-200">
              <PenTool className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-slate-800 group-hover:text-amber-800 transition-colors tracking-tight">
                Mains
              </span>
              <span className="block text-[11px] text-slate-400 mt-0.5 font-medium">
                Essay & GS 1 to 4
              </span>
            </div>
          </button>

          {/* Button 3: Optional Subjects (Direct page entry, no dropdown on card) */}
          <button
            type="button"
            onClick={onSelectOptional}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-purple-300 hover:shadow-[0_8px_20px_rgba(147,51,234,0.08)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center"
          >
            <div className="w-11 h-11 rounded-2xl bg-purple-50 border border-purple-200/80 text-purple-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 group-hover:bg-purple-100 transition-all duration-200">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-slate-800 group-hover:text-purple-700 transition-colors tracking-tight">
                Optional Subjects
              </span>
              <span className="block text-[11px] text-slate-400 mt-0.5 font-medium">
                Paper 1 & Paper 2
              </span>
            </div>
          </button>

          {/* Button 4: Languages (4th button: Opens Languages page) */}
          <button
            type="button"
            onClick={onSelectLanguages}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-emerald-300 hover:shadow-[0_8px_20px_rgba(16,185,129,0.08)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center"
          >
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 group-hover:bg-emerald-100 transition-all duration-200">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-slate-800 group-hover:text-emerald-700 transition-colors tracking-tight">
                Languages
              </span>
              <span className="block text-[11px] text-slate-400 mt-0.5 font-medium">
                Literature & Compulsory
              </span>
            </div>
          </button>
        </div>

        {/* Generous breathing room underneath the 4 buttons */}
        <div className="w-full h-8 sm:h-12 pointer-events-none" />
      </div>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter text="Notutorr IAS Academy · CSE 2027 Previous Year Questions Ecosystem" />
    </div>
  );
};

