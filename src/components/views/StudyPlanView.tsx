import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Lightbulb,
  Compass,
  CalendarDays,
  Trophy,
  CalendarCheck2,
} from 'lucide-react';
import { TodayTask } from '../../types';
import { STUDY_PLAN_BANNER, STUDY_PLAN_BANNER_PUBLIC } from '../../assets';

// Sub-module placeholder views
import { UPSCNotificationsView } from './study-plan/UPSCNotificationsView';
import { UPSCSyllabusView } from './study-plan/UPSCSyllabusView';
import { UPSCStrategyView } from './study-plan/UPSCStrategyView';
import { NotutorrPlanView } from './study-plan/NotutorrPlanView';
import { MyPlanView } from './study-plan/MyPlanView';
import { UPSCToppersView } from './study-plan/UPSCToppersView';

export type StudyPlanRoute =
  | 'upsc-notifications'
  | 'upsc-syllabus'
  | 'upsc-strategy'
  | 'notutorr-plan'
  | 'my-plan'
  | 'upsc-toppers';

interface StudyPlanNavItem {
  id: StudyPlanRoute;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
}

// Exactly the six buttons requested in precise order
const studyPlanNavItems: StudyPlanNavItem[] = [
  {
    id: 'upsc-notifications',
    name: 'UPSC Notifications',
    icon: Bell,
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600',
  },
  {
    id: 'upsc-syllabus',
    name: 'UPSC Syllabus',
    icon: BookOpen,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  {
    id: 'upsc-strategy',
    name: 'UPSC Strategy',
    icon: Lightbulb,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
  },
  {
    id: 'notutorr-plan',
    name: 'Notutorr Plan',
    icon: Compass,
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
  },
  {
    id: 'my-plan',
    name: 'My Plan',
    icon: CalendarDays,
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
  },
  {
    id: 'upsc-toppers',
    name: 'UPSC Toppers',
    icon: Trophy,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
  },
];

interface StudyPlanViewProps {
  tasks?: TodayTask[];
  onToggleTask?: (taskId: string) => void;
  onAddTask?: (task: Omit<TodayTask, 'id' | 'completed'>) => void;
  onOpenPomodoro?: () => void;
  initialRoute?: StudyPlanRoute | null;
}

export const StudyPlanView: React.FC<StudyPlanViewProps> = ({ initialRoute = null }) => {
  const [activeRoute, setActiveRoute] = useState<StudyPlanRoute | null>(initialRoute);

  const handleBackToLanding = () => {
    setActiveRoute(null);
  };

  // Render individual sub-module routes if selected
  if (activeRoute === 'upsc-notifications') {
    return <UPSCNotificationsView onBack={handleBackToLanding} />;
  }
  if (activeRoute === 'upsc-syllabus') {
    return <UPSCSyllabusView onBack={handleBackToLanding} />;
  }
  if (activeRoute === 'upsc-strategy') {
    return <UPSCStrategyView onBack={handleBackToLanding} />;
  }
  if (activeRoute === 'notutorr-plan') {
    return <NotutorrPlanView onBack={handleBackToLanding} />;
  }
  if (activeRoute === 'my-plan') {
    return <MyPlanView onBack={handleBackToLanding} />;
  }
  if (activeRoute === 'upsc-toppers') {
    return <UPSCToppersView onBack={handleBackToLanding} />;
  }

  // Default: Study Plan Landing Page
  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-200">
      {/* 1. TOP ATTACHED HERO BANNER WITH INTEGRATED STUDY PLAN HEADING */}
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

      {/* 2. SIX NAVIGATION BUTTONS (EXACT ORDER, MINIMALIST UI) */}
      <section
        aria-label="Study Plan Navigation Modules"
        className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {studyPlanNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveRoute(item.id)}
                className="group flex items-center gap-4 p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_4px_14px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-slate-300 hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left"
              >
                <div
                  className={`w-11 h-11 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform duration-200`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-sm sm:text-base font-bold text-slate-800 group-hover:text-slate-950 transition-colors">
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
