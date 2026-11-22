import React from 'react';
import { Home, Sparkles } from 'lucide-react';
import { AspirantProfile, TodayTask, NavigationModuleId } from '../../types';

interface HomeDashboardProps {
  profile?: AspirantProfile;
  tasks?: TodayTask[];
  onToggleTask?: (taskId: string) => void;
  onNavigate?: (module: NavigationModuleId, detail?: string) => void;
  onOpenHabits?: () => void;
  onOpenSkills?: () => void;
  onOpenJournal?: () => void;
  onOpenPlan?: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = () => {
  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6 animate-in fade-in duration-200">
      {/* Pixar Soft-Bubble Header */}
      <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-50/80 via-white to-sky-50/60 rounded-3xl border-2 border-white shadow-[0_10px_25px_-4px_rgba(59,130,246,0.12),inset_0_2px_4px_rgba(255,255,255,0.95)]">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-sky-600 text-white flex items-center justify-center shadow-md shadow-blue-500/25">
            <Home className="w-7 h-7 drop-shadow-xs" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-800 tracking-tight">
                Home
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                Pristine Canvas
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Main dashboard hub for UPSC preparation.
            </p>
          </div>
        </div>
      </div>

      {/* Clean Soft-Bubble Workspace Canvas */}
      <div className="min-h-[420px] rounded-3xl p-10 bg-white border-2 border-white shadow-[0_12px_28px_-6px_rgba(100,116,139,0.1),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 shadow-inner">
          <Sparkles className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-black text-slate-800 tracking-tight">
          Home Canvas Ready
        </h3>
        <p className="text-xs text-slate-500 max-w-md mt-1 leading-relaxed">
          The Home page has been completely cleared. Tell me what sections, widgets, or components you would like on your Home dashboard, and we will build it from scratch!
        </p>
      </div>
    </div>
  );
};
