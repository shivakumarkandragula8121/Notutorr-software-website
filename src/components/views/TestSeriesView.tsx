import React from 'react';
import { CheckSquare, Sparkles } from 'lucide-react';
import { ModuleHeaderBanner } from '../layout/ModuleHeaderBanner';
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../assets';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';

export const TestSeriesView: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col items-center overflow-hidden select-none animate-in fade-in duration-200">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <ModuleHeaderBanner
        title="Test series"
        badgeText="UPSC CSE 2027 · Real-Time Mock Test Engine"
        badgeIcon={CheckSquare}
        badgeTextColor="text-purple-800"
        subtitle="Simulated Prelims mock exams, timed test engine, and Mains answer evaluation."
        bannerImage={HOME_BANNER_1920X800}
        fallbackImage={HOME_BANNER_1920X800_PUBLIC}
        imageAlt="Test Series Banner"
      />

      {/* 2. MAIN WORKSPACE CANVAS AREA */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1 flex flex-col justify-center items-center">
        <div className="w-full max-w-2xl rounded-3xl p-8 sm:p-10 bg-white border border-[#E8E5DF] shadow-[0_10px_25px_-5px_rgba(100,116,139,0.06),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3 shadow-inner">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
            Test Series Canvas Ready
          </h2>
          <p className="text-xs text-slate-500 max-w-md mt-1.5 leading-relaxed font-medium">
            This module is ready to build. Tell me your vision for sectional tests, full-length mocks, OMR sheets, and instant AI ranking to build it next!
          </p>
        </div>
      </div>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter text="Notutorr IAS Academy · CSE 2027 Real-Time Mock Test Engine" />
    </div>
  );
};
