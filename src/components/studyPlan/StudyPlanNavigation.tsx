import React from 'react';
import { BookOpen, Compass, Sliders, BarChart3, Clock } from 'lucide-react';
import { StudyPlanTab } from '../../types/studyPlan';

interface StudyPlanNavigationProps {
  activeTab: StudyPlanTab;
  onTabChange: (tab: StudyPlanTab) => void;
  pendingBacklogsCount?: number;
}

export const StudyPlanNavigation: React.FC<StudyPlanNavigationProps> = ({
  activeTab,
  onTabChange,
  pendingBacklogsCount = 0,
}) => {
  const tabs = [
    {
      id: 'about' as StudyPlanTab,
      label: 'About UPSC CSE',
      icon: BookOpen,
      badge: null,
    },
    {
      id: 'ten-months' as StudyPlanTab,
      label: 'Notutorr 10 Months Plan',
      icon: Compass,
      badge: 'Core',
    },
    {
      id: 'personalized' as StudyPlanTab,
      label: 'Personalized Plan',
      icon: Sliders,
      badge: pendingBacklogsCount > 0 ? `${pendingBacklogsCount} Backlog` : null,
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      id: 'pyq-analysis' as StudyPlanTab,
      label: '10 Years PYQ Analysis',
      icon: BarChart3,
      badge: '2014-2024',
    },
    {
      id: 'timetable' as StudyPlanTab,
      label: 'Timetable',
      icon: Clock,
      badge: 'Daily',
    },
  ];

  return (
    <div className="w-full bg-white border-b border-[#E8EAF0] sticky top-0 z-20">
      <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`group relative flex items-center gap-2 px-3.5 sm:px-4 py-3 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer select-none ${
                isActive
                  ? 'text-[#2563EB] font-semibold'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50/70 rounded-lg'
              }`}
            >
              <Icon
                className={`w-4 h-4 transition-colors ${
                  isActive ? 'text-[#2563EB]' : 'text-[#64748B] group-hover:text-[#0F172A]'
                }`}
              />
              <span>{tab.label}</span>

              {tab.badge && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full border leading-none transition-colors ${
                    tab.badgeColor || (isActive
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200')
                  }`}
                >
                  {tab.badge}
                </span>
              )}

              {/* Active Bottom Indicator Pill */}
              {isActive && (
                <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#2563EB] rounded-full animate-in fade-in duration-150" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
