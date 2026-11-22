import React from 'react';
import { LineChart, Sparkles } from 'lucide-react';

export const PerformanceView: React.FC = () => {
  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6 animate-in fade-in duration-200">
      {/* Pixar Soft-Bubble Header */}
      <div className="flex items-center justify-between p-6 bg-gradient-to-r from-teal-50/80 via-white to-emerald-50/60 rounded-3xl border-2 border-white shadow-[0_10px_25px_-4px_rgba(20,184,166,0.12),inset_0_2px_4px_rgba(255,255,255,0.95)]">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-600 text-white flex items-center justify-center shadow-md shadow-teal-500/25">
            <LineChart className="w-7 h-7 drop-shadow-xs" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-800 tracking-tight">
                Performance
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100 text-teal-800 border border-teal-200">
                Pristine Canvas
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Subject-wise strengths, mock test accuracy, revision velocity, and weak area analysis.
            </p>
          </div>
        </div>
      </div>

      {/* Clean Soft-Bubble Workspace Canvas */}
      <div className="min-h-[420px] rounded-3xl p-10 bg-white border-2 border-white shadow-[0_12px_28px_-6px_rgba(100,116,139,0.1),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-3xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4 shadow-inner">
          <Sparkles className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-black text-slate-800 tracking-tight">
          Performance Canvas Ready
        </h3>
        <p className="text-xs text-slate-500 max-w-md mt-1 leading-relaxed">
          This page has been cleared. Tell me your vision for the Performance layout and features, and we will build it together from scratch!
        </p>
      </div>
    </div>
  );
};
