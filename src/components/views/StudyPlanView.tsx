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
import { UPSCNotificationsSection } from './study-plan/UPSCNotificationsSection';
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

  const handleNavClick = (id: StudyPlanRoute) => {
    if (id === 'upsc-notifications') {
      setActiveRoute((prev) => (prev === 'upsc-notifications' ? null : 'upsc-notifications'));
    } else {
      setActiveRoute(id);
    }
  };

  // Render individual sub-module routes if selected (except upsc-notifications which stays embedded below the buttons)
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
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200">
      {/* 1. COMPACT TOP ATTACHED HERO BANNER (REDUCED SLEEK HEIGHT) */}
      <section
        aria-label="Study Plan Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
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

        {/* Soft Ambient Scrim & Integrated Playfair Heading */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-black/20 flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-md shadow-2xs text-emerald-800 text-[11px] font-bold mb-2 border border-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <CalendarCheck2 className="w-3 h-3 text-emerald-600" />
            <span>UPSC CSE 2027 · Master Blueprint</span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
            Study Plan
          </h1>

          <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
            Organize daily syllabus targets, revision orbits, and exam milestone schedules.
          </p>
        </div>
      </section>

      {/* 2. SIX NAVIGATION BUTTONS (COMPACT, PROFESSIONAL, MORE WHITE SPACE) */}
      <section
        aria-label="Study Plan Navigation Modules"
        className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 lg:pt-12 pb-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {studyPlanNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`group flex items-center gap-3 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl border transition-all duration-200 cursor-pointer text-left ${
                  isActive
                    ? 'bg-rose-50/70 border-rose-300 shadow-[0_4px_16px_rgba(244,63,94,0.12)] ring-2 ring-rose-200/80 scale-[1.01]'
                    : 'bg-white border-[#E8E5DF] shadow-[0_3px_10px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] hover:border-slate-300 hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] hover:scale-[1.015] active:scale-[0.98]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform duration-200 ${
                    isActive ? 'ring-2 ring-rose-300/60 shadow-xs' : ''
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`text-xs sm:text-sm tracking-tight transition-colors ${
                    isActive
                      ? 'text-rose-950 font-extrabold'
                      : 'font-bold text-slate-800 group-hover:text-slate-950'
                  }`}
                >
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. UPSC NOTIFICATIONS EMBEDDED SECTION (OPENED BELOW THE SIX BUTTONS) */}
      {activeRoute === 'upsc-notifications' && (
        <UPSCNotificationsSection />
      )}
    </div>
  );
};
