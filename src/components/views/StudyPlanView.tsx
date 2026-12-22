import React, { useState, useEffect } from 'react';
import {
  Bell,
  BookOpen,
  Lightbulb,
  Compass,
  CalendarDays,
  Trophy,
  CalendarCheck2,
  Library,
} from 'lucide-react';
import { TodayTask } from '../../types';
import { STUDY_PLAN_BANNER, STUDY_PLAN_BANNER_PUBLIC } from '../../assets';
import { adminService } from '../../services/adminService';

// Sub-module placeholder views
import { UPSCNotificationsView } from './study-plan/UPSCNotificationsView';
import { UPSCSyllabusView } from './study-plan/UPSCSyllabusView';
import { UPSCStrategyView } from './study-plan/UPSCStrategyView';
import { MyPlanView } from './study-plan/MyPlanView';
import { UPSCToppersView } from './study-plan/UPSCToppersView';
import { UPSCDownloadsView } from './study-plan/UPSCDownloadsView';
import { ExamSyllabusView } from './study-plan/ExamSyllabusView';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';
import { useExam } from '../../context/ExamContext';
import { isCoreStateExam } from '../../types/examination';

export type StudyPlanRoute =
  | 'upsc-notifications'
  | 'upsc-syllabus'
  | 'upsc-strategy'
  | 'my-plan'
  | 'upsc-toppers'
  | 'upsc-downloads';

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
    id: 'my-plan',
    name: 'Notutorr Plan',
    icon: Compass,
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
  },
  {
    id: 'upsc-toppers',
    name: 'UPSC Toppers',
    icon: Trophy,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
  },
  {
    id: 'upsc-downloads',
    name: 'Digital Library',
    icon: Library,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-700',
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
  const { activeExam, activeMeta, prepMode, secondaryExam } = useExam();
  const [activeRoute, setActiveRoute] = useState<StudyPlanRoute | null>(() => {
    if (initialRoute) return initialRoute;
    try {
      const pending = localStorage.getItem('notutorr_study_plan_initial_route') as StudyPlanRoute | null;
      if (pending) {
        localStorage.removeItem('notutorr_study_plan_initial_route');
        return pending;
      }
    } catch {}
    return null;
  });
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    try {
      return adminService.getConfig().studyPlan.bannerUrl || STUDY_PLAN_BANNER;
    } catch (e) {
      return STUDY_PLAN_BANNER;
    }
  });

  useEffect(() => {
    const handleUpdate = () => {
      try {
        setBannerUrl(adminService.getConfig().studyPlan.bannerUrl || STUDY_PLAN_BANNER);
      } catch (e) {}
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const handleBackToLanding = () => {
    setActiveRoute(null);
  };

  const renderSubRoute = () => {
    if (activeRoute === 'upsc-notifications') return <UPSCNotificationsView onBack={handleBackToLanding} />;
    if (activeRoute === 'upsc-syllabus') {
      if (isCoreStateExam(activeExam)) {
        return <ExamSyllabusView examId={activeExam} onBack={handleBackToLanding} />;
      }
      return <UPSCSyllabusView onBack={handleBackToLanding} />;
    }
    if (activeRoute === 'upsc-strategy') return <UPSCStrategyView onBack={handleBackToLanding} />;
    if (activeRoute === 'my-plan') return <MyPlanView onBack={handleBackToLanding} />;
    if (activeRoute === 'upsc-toppers') return <UPSCToppersView onBack={handleBackToLanding} />;
    if (activeRoute === 'upsc-downloads') return <UPSCDownloadsView onBack={handleBackToLanding} />;
    return null;
  };

  const getExamNavTitle = (item: StudyPlanNavItem): string => {
    if (activeExam === 'UPSC_CSE') return item.name;
    const code = activeMeta.code;
    if (item.id === 'upsc-notifications') return `${code} Notifications`;
    if (item.id === 'upsc-syllabus') return `${code} Syllabus`;
    if (item.id === 'upsc-strategy') return `${code} Strategy`;
    if (item.id === 'upsc-toppers') return `${code} Toppers`;
    return item.name;
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-transparent">
      {/* 1. COMPACT TOP ATTACHED HERO BANNER (REDUCED SLEEK HEIGHT) */}
      <section
        aria-label="Study Plan Header Banner"
        className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b border-[#293A52] bg-[#141B26]"
      >
        <img
          src={bannerUrl}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = STUDY_PLAN_BANNER_PUBLIC;
          }}
          alt="Study Plan Desk Banner"
          className="w-full h-full object-cover object-center opacity-85"
          width={1920}
          height={800}
          loading="eager"
        />

        {/* Soft Ambient Scrim & Integrated Playfair Heading */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080C13] via-[#101319]/60 to-transparent flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#141B26]/90 backdrop-blur-md shadow-sm text-[#3294FF] text-[11px] font-bold mb-2 border border-[#293A52]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <CalendarCheck2 className="w-3 h-3 text-[#3294FF]" />
            <span>
              {activeExam === 'UPSC_CSE'
                ? 'UPSC CSE 2027 · Master Blueprint'
                : `${activeMeta.headerBadge} · Master Blueprint`}
              {prepMode === 'combined' && secondaryExam ? ` (Combined)` : ''}
            </span>
          </div>

          <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-[#F4F7FC] drop-shadow-md tracking-tight">
            Study Plan
          </h1>

          <p className="text-[11px] sm:text-xs text-[#A6B1C2] font-medium max-w-md mt-1 leading-normal">
            Organize daily syllabus targets, revision orbits, and exam milestone schedules.
          </p>
        </div>
      </section>

      {activeRoute ? (
        <div className="w-full flex-1 flex flex-col items-center">
          {renderSubRoute()}
        </div>
      ) : (
        <>
          {/* 2. SIX NAVIGATION BUTTONS (COMPACT, PROFESSIONAL, MORE WHITE SPACE) */}
          <section
            aria-label="Study Plan Navigation Modules"
            className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 lg:pt-12 pb-6 flex-1 flex flex-col justify-start"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {studyPlanNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveRoute(item.id)}
                    className="group flex items-center gap-3 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-[14px] bg-[#172235] border border-[#293A52] shadow-sm hover:border-[#3294FF]/60 hover:bg-[#1B293D] hover:scale-[1.015] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left"
                  >
                    <div
                      className="w-9 h-9 rounded-xl bg-[#141B26] border border-[#293A52] text-[#3294FF] flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 group-hover:border-[#1677F8] transition-all duration-200"
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-[#F4F7FC] group-hover:text-[#3294FF] transition-colors tracking-tight">
                      {getExamNavTitle(item)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
          <NotutorrWatermarkFooter
            text={
              activeExam === 'UPSC_CSE'
                ? 'Notutorr IAS Academy · CSE 2027 Master Blueprint Ecosystem'
                : `Notutorr Academy · ${activeMeta.name} Master Blueprint Ecosystem`
            }
          />
        </>
      )}
    </div>
  );
};
