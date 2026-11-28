import React from 'react';
import { Sparkles } from 'lucide-react';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';

export const AskAITutorView: React.FC = () => {
  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-6 animate-in fade-in duration-200">
      {/* Pixar Soft-Bubble Header */}
      <div className="flex items-center justify-between p-6 bg-[#141B26] rounded-[16px] border border-[#293A52] shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#1677F8] text-white flex items-center justify-center shadow-md shadow-[#1677F8]/25">
            <Sparkles className="w-7 h-7 drop-shadow-xs" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-[#F4F7FC] tracking-tight">
                AI professor
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1677F8]/20 text-[#3294FF] border border-[#1677F8]/30">
                Pristine Canvas
              </span>
            </div>
            <p className="text-xs text-[#A6B1C2] font-medium mt-1">
              24/7 intelligent UPSC mentor, instant concept clarity, and model answer critique.
            </p>
          </div>
        </div>
      </div>

      {/* Clean Soft-Bubble Workspace Canvas */}
      <div className="min-h-[420px] rounded-[16px] p-10 bg-[#172235] border border-[#293A52] shadow-xl flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#141B26] border border-[#293A52] text-[#3294FF] flex items-center justify-center mb-4 shadow-inner">
          <Sparkles className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-black text-[#F4F7FC] tracking-tight">
          AI Professor Canvas Ready
        </h3>
        <p className="text-xs text-[#A6B1C2] max-w-md mt-1 leading-relaxed">
          This page has been cleared. Tell me your vision for the AI Professor layout and features, and we will build it together from scratch!
        </p>
      </div>

      {/* NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · CSE 2027 24/7 Intelligent UPSC AI Professor"
      />
    </div>
  );
};
