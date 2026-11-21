import React, { useState } from 'react';
import {
  Home,
  CalendarCheck2,
  BookOpen,
  GraduationCap,
  Newspaper,
  FileQuestion,
  CheckSquare,
  LineChart,
  Users2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from 'lucide-react';
import { NavigationModuleId, NavItemConfig, AspirantProfile } from '../../types';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from '../../assets';
import { SidebarAccountMenu } from './SidebarAccountMenu';

interface SidebarProps {
  activeModule: NavigationModuleId;
  onSelectModule: (id: NavigationModuleId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  profile: AspirantProfile;
  onOpenSettings: () => void;
  onOpenHelpDesk: () => void;
  onOpenUpgradePlan: () => void;
  onOpenHabits: () => void;
  onOpenSkills: () => void;
  onOpenJournal: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  onLogOut: () => void;
}

export const coreNavigationItems: NavItemConfig[] = [
  { id: 'home', label: 'Home', iconName: 'Home', shortcut: '1' },
  { id: 'study-plan', label: 'Study Plan', iconName: 'CalendarCheck2', shortcut: '2' },
  { id: 'notebook', label: 'Notebook', iconName: 'BookOpen', shortcut: '3' },
  { id: 'notutorr-courses', label: 'Learning Space', iconName: 'GraduationCap', shortcut: '4' },
];

export const examNavigationItems: NavItemConfig[] = [
  { id: 'current-affairs', label: 'Current Affairs', iconName: 'Newspaper', shortcut: '5' },
  { id: 'pyqs', label: 'PYQs', iconName: 'FileQuestion', shortcut: '6' },
  { id: 'test-series', label: 'Test Series', iconName: 'CheckSquare', shortcut: '7' },
  { id: 'aspirants-performance', label: 'Aspirants Performance', iconName: 'LineChart', shortcut: '8' },
  { id: 'group-discussions', label: 'Group Discussions', iconName: 'Users2', shortcut: '9' },
  { id: 'ask-ai-tutor', label: 'Ask AI Tutor 24/7', iconName: 'Sparkles', badge: 'AI', shortcut: '0' },
];

export const navigationItems: NavItemConfig[] = [
  ...coreNavigationItems,
  ...examNavigationItems,
];

export const getNavIcon = (iconName: string) => {
  const iconProps = { className: 'w-4 h-4 shrink-0 transition-colors', strokeWidth: 1.75 };
  switch (iconName) {
    case 'Home':
      return <Home {...iconProps} />;
    case 'CalendarCheck2':
      return <CalendarCheck2 {...iconProps} />;
    case 'BookOpen':
      return <BookOpen {...iconProps} />;
    case 'GraduationCap':
      return <GraduationCap {...iconProps} />;
    case 'Newspaper':
      return <Newspaper {...iconProps} />;
    case 'FileQuestion':
      return <FileQuestion {...iconProps} />;
    case 'CheckSquare':
      return <CheckSquare {...iconProps} />;
    case 'LineChart':
      return <LineChart {...iconProps} />;
    case 'Users2':
      return <Users2 {...iconProps} />;
    case 'Sparkles':
      return <Sparkles {...iconProps} />;
    default:
      return <BookOpen {...iconProps} />;
  }
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  collapsed,
  onToggleCollapse,
  profile,
  onOpenSettings,
  onOpenHelpDesk,
  onOpenUpgradePlan,
  onOpenHabits,
  onOpenSkills,
  onOpenJournal,
  onOpenTerms,
  onOpenPrivacy,
  onLogOut,
}) => {
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);

  const renderNavItem = (item: NavItemConfig) => {
    const isActive = activeModule === item.id;
    return (
      <button
        key={item.id}
        onClick={() => onSelectModule(item.id)}
        title={collapsed ? `${item.label} (${item.shortcut})` : undefined}
        className={`w-full h-9 px-2.5 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-all duration-150 relative group cursor-pointer ${
          isActive
            ? 'bg-[#EDF3FA] text-[#173B70] font-semibold'
            : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
        } ${collapsed ? 'justify-center px-0' : 'justify-start'}`}
      >
        {/* Subtle active state left bar indicator */}
        {isActive && (
          <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-[#173B70] rounded-r" />
        )}

        <span
          className={`transition-colors ${
            isActive ? 'text-[#173B70]' : 'text-[#64748B] group-hover:text-[#0F172A]'
          }`}
        >
          {getNavIcon(item.iconName)}
        </span>

        {!collapsed && (
          <span className="truncate flex-1 text-left tracking-tight">
            {item.label}
          </span>
        )}

        {!collapsed && item.badge && (
          <span className="text-[10px] font-semibold px-1.5 py-0.2 text-[#173B70] bg-[#EDF3FA] border border-[#BFDBFE]/60 rounded">
            {item.badge}
          </span>
        )}

        {!collapsed && item.shortcut && !item.badge && (
          <span className="text-[10px] font-mono text-[#94A3B8] opacity-0 group-hover:opacity-100 transition-opacity">
            {item.shortcut}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside
      className={`relative flex flex-col h-screen select-none shrink-0 border-r border-[#E7EBF0] bg-[#FFFFFF] transition-all duration-200 ease-in-out ${
        collapsed ? 'w-[64px]' : 'w-[240px]'
      }`}
      aria-label="Application Navigation"
    >
      {/* 1. BRAND HEADER */}
      <div
        className={`flex items-center justify-between border-b border-[#E7EBF0] px-3.5 h-14 bg-[#FFFFFF] shrink-0 ${
          collapsed ? 'justify-center px-2' : ''
        }`}
      >
        {!collapsed ? (
          <>
            <button
              onClick={() => onSelectModule('home')}
              className="flex items-center gap-2.5 overflow-hidden text-left focus:outline-none group cursor-pointer min-w-0 flex-1 mr-1"
              title="NOTUTORR - Return to Home"
            >
              <div className="w-8 h-8 rounded-lg border border-[#E7EBF0] p-1 bg-white flex items-center justify-center shrink-0 group-hover:border-[#173B70]/40 group-hover:shadow-2xs transition-all">
                <img
                  src={NOTUTORR_LOGO}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
                  }}
                  alt="NOTUTORR Scholar Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col min-w-0 justify-center">
                <span className="text-xs font-bold tracking-wider text-[#0F172A] leading-tight truncate group-hover:text-[#173B70] transition-colors">
                  NOTUTORR
                </span>
                <span className="text-[10px] text-[#64748B] font-normal leading-normal truncate">
                  UPSC CSE 2027
                </span>
              </div>
            </button>

            <button
              onClick={onToggleCollapse}
              title="Collapse sidebar (Ctrl+\)"
              aria-label="Collapse sidebar"
              className="flex items-center justify-center w-7 h-7 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="relative group w-full flex items-center justify-center">
            <button
              onClick={() => onSelectModule('home')}
              className="w-8 h-8 rounded-lg border border-[#E7EBF0] p-1 bg-white flex items-center justify-center shrink-0 hover:border-[#173B70]/40 hover:shadow-2xs transition-all cursor-pointer"
              title="NOTUTORR - Go to Home"
            >
              <img
                src={NOTUTORR_LOGO}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
                }}
                alt="NOTUTORR Scholar Logo"
                className="w-full h-full object-contain"
              />
            </button>
            <button
              onClick={onToggleCollapse}
              title="Expand sidebar (Ctrl+\)"
              aria-label="Expand sidebar"
              className="absolute -right-2 top-1.5 w-4 h-5 rounded-r bg-white border border-l-0 border-[#E7EBF0] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] shadow-2xs cursor-pointer"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* 2. NAVIGATION LIST */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-2">
        <div className="space-y-0.5">
          {coreNavigationItems.map(renderNavItem)}
        </div>

        <div className="border-t border-[#F1F5F9] my-1.5" />

        <div className="space-y-0.5">
          {examNavigationItems.map(renderNavItem)}
        </div>
      </nav>

      {/* 3. FIXED BOTTOM ACCOUNT PANEL */}
      <div className="relative p-2.5 border-t border-[#E7EBF0] bg-[#FFFFFF] shrink-0">
        <SidebarAccountMenu
          isOpen={isAccountMenuOpen}
          onClose={() => setIsAccountMenuOpen(false)}
          profile={profile}
          collapsed={collapsed}
          onOpenSettings={onOpenSettings}
          onOpenHelpDesk={onOpenHelpDesk}
          onOpenUpgradePlan={onOpenUpgradePlan}
          onOpenHabits={onOpenHabits}
          onOpenSkills={onOpenSkills}
          onOpenJournal={onOpenJournal}
          onOpenTerms={onOpenTerms}
          onOpenPrivacy={onOpenPrivacy}
          onLogOut={onLogOut}
        />

        {!collapsed ? (
          <button
            onClick={() => setIsAccountMenuOpen((prev) => !prev)}
            className={`w-full flex items-center gap-2.5 p-2 rounded-xl border transition-all text-left cursor-pointer group select-none ${
              isAccountMenuOpen
                ? 'bg-[#EDF3FA] border-[#BFDBFE] shadow-2xs'
                : 'bg-[#F8FAFC] border-[#E7EBF0] hover:bg-[#F1F5F9] hover:border-[#CBD5E1]'
            }`}
            title="Account Menu"
            aria-expanded={isAccountMenuOpen}
            aria-haspopup="menu"
          >
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-7 h-7 rounded-full object-cover ring-1 ring-[#CBD5E1] shrink-0"
            />

            <div className="flex-1 min-w-0">
              <span className="text-xs font-semibold text-[#0F172A] truncate block leading-tight group-hover:text-[#173B70] transition-colors">
                {profile.name}
              </span>
              <span className="text-[10px] text-[#64748B] font-normal truncate block mt-0.5">
                UPSC CSE 2027
              </span>
            </div>

            <ChevronUp
              className={`w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#0F172A] transition-transform duration-200 shrink-0 ${
                isAccountMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        ) : (
          <div className="flex justify-center">
            <button
              onClick={() => setIsAccountMenuOpen((prev) => !prev)}
              className="w-8 h-8 rounded-full ring-1 ring-[#CBD5E1] hover:ring-[#173B70] transition-all cursor-pointer overflow-hidden"
              title={`${profile.name} · UPSC CSE 2027`}
              aria-expanded={isAccountMenuOpen}
              aria-haspopup="menu"
            >
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
