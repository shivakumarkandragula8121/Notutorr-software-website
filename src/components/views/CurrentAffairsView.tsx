import React from 'react';
import { Newspaper, Sparkles } from 'lucide-react';
import { ModuleHeaderBanner } from '../layout/ModuleHeaderBanner';
import { HOME_BANNER_1920X800, HOME_BANNER_1920X800_PUBLIC } from '../../assets';

export const CurrentAffairsView: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col items-center overflow-hidden select-none animate-in fade-in duration-200">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <ModuleHeaderBanner
        title="Current Affairs"
        badgeText="UPSC CSE 2027 · Daily Editorial & News Analysis"
        badgeIcon={Newspaper}
        badgeTextColor="text-rose-800"
        subtitle="Daily editorial mindmaps, The Hindu & Indian Express briefs, and monthly roundups."
        bannerImage={HOME_BANNER_1920X800}
        fallbackImage={HOME_BANNER_1920X800_PUBLIC}
        imageAlt="Current Affairs Banner"
      />

      {/* 2. MAIN WORKSPACE CANVAS AREA */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1 flex flex-col justify-center items-center">
        <div className="w-full max-w-2xl rounded-3xl p-8 sm:p-10 bg-white border border-[#E8E5DF] shadow-[0_10px_25px_-5px_rgba(100,116,139,0.06),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3 shadow-inner">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
            Current Affairs Canvas Ready
          </h2>
          <p className="text-xs text-slate-500 max-w-md mt-1.5 leading-relaxed font-medium">
            This module is ready to build. Tell me your vision for the editorial digest, news feeds, and daily quiz cards to build it next!
          </p>
        </div>
      </div>
    </div>
  );
};
