import React from 'react';
import { CalendarCheck2, Sparkles } from 'lucide-react';
import { TodayTask } from '../../types';
import { STUDY_PLAN_BANNER, STUDY_PLAN_BANNER_PUBLIC } from '../../assets';

interface StudyPlanViewProps {
  tasks?: TodayTask[];
  onToggleTask?: (taskId: string) => void;
  onAddTask?: (task: Omit<TodayTask, 'id' | 'completed'>) => void;
  onOpenPomodoro?: () => void;
}

export const StudyPlanView: React.FC<StudyPlanViewProps> = () => {
  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-200">
      {/* 1. TOP ATTACHED HERO BANNER WITH EMBEDDED STUDY PLAN HEADING */}
      <section
        aria-label="Study Plan Header Banner"
        className="w-full relative h-[230px] sm:h-[270px] lg:h-[300px] overflow-hidden border-b-2 border-white shadow-[0_12px_28px_-6px_rgba(100,116,139,0.12)] bg-[#F8FAFC]"
      >
        <img
          src={STUDY_PLAN_BANNER}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = STUDY_PLAN_BANNER_PUBLIC;
          }}
          alt="Study Plan Desk Banner"
          className="w-full h-full object-cover object-center"
          width={1920}
          height={800}
          loading="eager"
        />

        {/* Soft Ambient Cinematic Vignette & Pixar Heading Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-black/20 flex flex-col items-center justify-center text-center p-6 sm:p-8 select-none">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 backdrop-blur-md shadow-sm text-emerald-800 text-xs font-bold mb-3 border border-white/80">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <CalendarCheck2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>UPSC CSE 2027 · Master Blueprint</span>
          </div>

          <h1 className="font-playfair text-3xl sm:text-4xl lg:text-5xl font-black text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] tracking-tight">
            Study Plan
          </h1>

          <p className="text-xs sm:text-sm text-white/90 font-medium max-w-lg mt-2 drop-shadow-sm leading-relaxed">
            Organize daily syllabus targets, revision orbits, and exam milestone schedules.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE CANVAS AREA BELOW BANNER */}
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="min-h-[360px] rounded-3xl p-10 bg-white border-2 border-white shadow-[0_10px_25px_-5px_rgba(100,116,139,0.08),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 shadow-inner">
            <Sparkles className="w-7 h-7" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
            Top Banner Attached Successfully
          </h3>
          <p className="text-xs text-slate-500 max-w-md mt-1.5 leading-relaxed">
            Tell me the sections and widgets you want beneath this banner (e.g., Daily Schedule, Subject Timetable, Revision Tracker, Milestone Timeline).
          </p>
        </div>
      </div>
    </div>
  );
};
