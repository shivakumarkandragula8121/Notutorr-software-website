import React from 'react';
import { Users2, Sparkles } from 'lucide-react';
import { ModuleHeaderBanner } from '../layout/ModuleHeaderBanner';
import { LEARNING_SPACE_BANNER, LEARNING_SPACE_BANNER_PUBLIC } from '../../assets';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';

export const GroupDiscussionsView: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col items-center overflow-hidden select-none animate-in fade-in duration-200">
      {/* 1. TOP ATTACHED HERO BANNER */}
      <ModuleHeaderBanner
        title="Group Discussions"
        badgeText="UPSC CSE 2027 · Aspirants Peer Study Circle"
        badgeIcon={Users2}
        badgeTextColor="text-violet-800"
        subtitle="Peer study rooms, collaborative answer evaluation circles, and moderated debate threads."
        bannerImage={LEARNING_SPACE_BANNER}
        fallbackImage={LEARNING_SPACE_BANNER_PUBLIC}
        imageAlt="Group Discussions Banner"
      />

      {/* 2. MAIN WORKSPACE CANVAS AREA */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1 flex flex-col justify-center items-center">
        <div className="w-full max-w-2xl rounded-3xl p-8 sm:p-10 bg-white border border-[#E8E5DF] shadow-[0_10px_25px_-5px_rgba(100,116,139,0.06),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mb-3 shadow-inner">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
            Group Discussions Canvas Ready
          </h2>
          <p className="text-xs text-slate-500 max-w-md mt-1.5 leading-relaxed font-medium">
            This module is ready to build. Tell me your vision for study circles, peer debate rooms, and answer grading queues to build it next!
          </p>
        </div>
      </div>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter text="Notutorr IAS Academy · CSE 2027 Aspirants Peer Study Circle" />
    </div>
  );
};
