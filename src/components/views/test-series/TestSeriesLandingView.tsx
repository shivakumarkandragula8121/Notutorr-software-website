import React, { useState, useEffect } from 'react';
import { Target, PenTool, GraduationCap, CheckSquare } from 'lucide-react';
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { adminService } from '../../../services/adminService';

interface TestSeriesLandingViewProps {
  onSelectPrelims: () => void;
  onSelectMains: () => void;
  onSelectOptional: () => void;
}

export const TestSeriesLandingView: React.FC<TestSeriesLandingViewProps> = ({
  onSelectPrelims,
  onSelectMains,
  onSelectOptional,
}) => {
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.testSeries || HOME_BANNER_1920X800;
  });

  useEffect(() => {
    const handleUpdate = () => {
      const cfg = adminService.getConfig();
      setBannerUrl(cfg.pageBanners?.testSeries || HOME_BANNER_1920X800);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  return (
    <div className="w-full h-full flex flex-col justify-between items-center overflow-hidden select-none animate-in fade-in duration-200 bg-[#080C13]">
      {/* 1. TOP ATTACHED HERO BANNER (175px ESTABLISHED HEIGHT) */}
      <section
        aria-label="Test Series Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b border-[#293A52] bg-[#141B26]"
      >
        <img
          src={bannerUrl}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
          }}
          alt="Test Series Banner"
          className="w-full h-full object-cover object-center opacity-85"
          width={1920}
          height={800}
          loading="eager"
        />

        {/* Soft Ambient Scrim & Integrated Playfair Heading */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080C13] via-[#101319]/60 to-transparent flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#141B26]/90 backdrop-blur-md shadow-sm text-[#3294FF] text-[11px] font-bold mb-2 border border-[#293A52]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <CheckSquare className="w-3 h-3 text-[#3294FF]" />
            <span>UPSC CSE 2027 · Real-Time Mock Test Engine</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-[#F4F7FC] drop-shadow-md tracking-tight">
            Test Series
          </h1>

          <p className="text-[11px] sm:text-xs text-[#A6B1C2] font-medium max-w-md mt-1 leading-normal">
            Simulated Prelims mock exams, timed test engine, and Mains answer evaluation.
          </p>
        </div>
      </section>

      {/* 2. EXACTLY THREE NAVIGATION BUTTONS (STATIC ZERO-SCROLL LAYOUT) */}
      {/* 1- Prelims, 2- Mains, 3- Optional */}
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 flex-1 flex flex-col justify-center items-center py-6 sm:py-8">
        <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 relative">
          {/* Button 1: Prelims */}
          <button
            type="button"
            onClick={onSelectPrelims}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-6 rounded-[16px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/60 hover:bg-[#1B293D] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center"
          >
            <div className="w-11 h-11 rounded-xl bg-[#141B26] border border-[#293A52] text-[#3294FF] flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 group-hover:border-[#1677F8] transition-all duration-200">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-[#3294FF] transition-colors tracking-tight">
                Prelims
              </span>
              <span className="block text-[11px] text-[#A6B1C2] mt-0.5 font-medium">
                GS & CSAT · 120 Mins
              </span>
            </div>
          </button>

          {/* Button 2: Mains */}
          <button
            type="button"
            onClick={onSelectMains}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-6 rounded-[16px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/60 hover:bg-[#1B293D] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center"
          >
            <div className="w-11 h-11 rounded-xl bg-[#141B26] border border-[#293A52] text-amber-400 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 group-hover:border-amber-400 transition-all duration-200">
              <PenTool className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-amber-400 transition-colors tracking-tight">
                Mains
              </span>
              <span className="block text-[11px] text-[#A6B1C2] mt-0.5 font-medium">
                Essay & GS 1 to 4 · 250 Marks
              </span>
            </div>
          </button>

          {/* Button 3: Optional */}
          <button
            type="button"
            onClick={onSelectOptional}
            className="group flex items-center sm:flex-col sm:justify-center gap-3 p-4 sm:p-6 rounded-[16px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/60 hover:bg-[#1B293D] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left sm:text-center"
          >
            <div className="w-11 h-11 rounded-xl bg-[#141B26] border border-[#293A52] text-purple-400 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 group-hover:border-purple-400 transition-all duration-200">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#F4F7FC] group-hover:text-purple-400 transition-colors tracking-tight">
                Optional
              </span>
              <span className="block text-[11px] text-[#A6B1C2] mt-0.5 font-medium">
                500 Marks Specialized Papers
              </span>
            </div>
          </button>
        </div>

        {/* Generous breathing room underneath the 3 buttons */}
        <div className="w-full h-8 sm:h-12 pointer-events-none" />
      </div>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter text="Notutorr IAS Academy · CSE 2027 Real-Time Mock Test Engine" />
    </div>
  );
};
