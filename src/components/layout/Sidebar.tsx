import React from 'react';
import {
  Home,
  CalendarCheck2,
  Download,
  GraduationCap,
  BookOpen,
  Newspaper,
  FileQuestion,
  CheckSquare,
  LineChart,
  ClipboardCheck,
  Users2,
  Sun,
  Compass,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { NavigationModuleId, NavItemConfig, AspirantProfile } from '../../types';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK, SIDEBAR_ADMIN_BUILDING } from '../../assets';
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
  onOpenPerformance: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  onOpenAdminDashboard?: () => void;
  onLogOut: () => void;
}

export interface PixarNavItemConfig extends NavItemConfig {
  bubbleColor: string;
  activeBg: string;
  activeColor: string;
}

// Navigation items shown in the left sidebar (Notutorr AI is accessible via the floating launcher button)
export const pixarNavigationItems: PixarNavItemConfig[] = [
  {
    id: 'home',
    label: 'Home',
    iconName: 'Home',
    shortcut: '1',
    bubbleColor: 'bg-blue-100 text-blue-600',
    activeBg: 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'study-plan',
    label: 'Study plan',
    iconName: 'CalendarCheck2',
    shortcut: '2',
    bubbleColor: 'bg-emerald-100 text-emerald-600',
    activeBg: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'notutorr-courses',
    label: 'Learning Space',
    iconName: 'GraduationCap',
    shortcut: '3',
    bubbleColor: 'bg-amber-100 text-amber-600',
    activeBg: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'notebook',
    label: 'Notebook',
    iconName: 'BookOpen',
    shortcut: '4',
    bubbleColor: 'bg-indigo-100 text-indigo-600',
    activeBg: 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'current-affairs',
    label: 'Current Affairs',
    iconName: 'Newspaper',
    shortcut: '5',
    bubbleColor: 'bg-rose-100 text-rose-600',
    activeBg: 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'pyqs',
    label: 'Pyqs',
    iconName: 'FileQuestion',
    shortcut: '6',
    bubbleColor: 'bg-sky-100 text-sky-600',
    activeBg: 'bg-gradient-to-r from-sky-500 to-cyan-600 text-white shadow-md shadow-sky-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'test-series',
    label: 'Test series',
    iconName: 'CheckSquare',
    shortcut: '7',
    bubbleColor: 'bg-purple-100 text-purple-600',
    activeBg: 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md shadow-purple-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'practice-assessment',
    label: 'Practice & Assessment',
    iconName: 'ClipboardCheck',
    shortcut: '8',
    bubbleColor: 'bg-sky-100 text-sky-600',
    activeBg: 'bg-gradient-to-r from-[#1677F8] to-[#008C95] text-white shadow-md shadow-blue-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'group-discussions',
    label: 'Officers Space',
    iconName: 'Users2',
    shortcut: '9',
    badge: 'Soon',
    bubbleColor: 'bg-violet-100 text-violet-600',
    activeBg: 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-md shadow-violet-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'studyverse',
    label: 'StudyVerse',
    iconName: 'Compass',
    badge: 'Live',
    bubbleColor: 'bg-sky-100 text-sky-600',
    activeBg: 'bg-gradient-to-r from-[#0284C7] to-[#0D9488] text-white shadow-md shadow-sky-500/25',
    activeColor: 'text-white',
  },
];

export const getPixarNavIcon = (iconName: string) => {
  const iconProps = { className: 'w-4 h-4 shrink-0 transition-transform group-hover:scale-110 duration-200' };
  switch (iconName) {
    case 'Home':
      return <Home {...iconProps} />;
    case 'CalendarCheck2':
      return <CalendarCheck2 {...iconProps} />;
    case 'Download':
      return <Download {...iconProps} />;
    case 'GraduationCap':
      return <GraduationCap {...iconProps} />;
    case 'BookOpen':
      return <BookOpen {...iconProps} />;
    case 'Newspaper':
      return <Newspaper {...iconProps} />;
    case 'FileQuestion':
      return <FileQuestion {...iconProps} />;
    case 'CheckSquare':
      return <CheckSquare {...iconProps} />;
    case 'LineChart':
      return <LineChart {...iconProps} />;
    case 'ClipboardCheck':
      return <ClipboardCheck {...iconProps} />;
    case 'Sparkles':
      return <Sparkles {...iconProps} />;
    case 'Users2':
      return <Users2 {...iconProps} />;
    case 'Sun':
      return <Sun {...iconProps} />;
    case 'Compass':
      return <Compass {...iconProps} />;
    default:
      return <Home {...iconProps} />;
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
  onOpenPerformance,
  onOpenTerms,
  onOpenPrivacy,
  onOpenAdminDashboard,
  onLogOut,
}) => {
  const [isAccountMenuOpen, setIsAccountMenuOpen] = React.useState(false);

  // Derive plan name
  const getDisplayPlan = (planName?: string) => {
    if (!planName) return 'Free';
    const lower = planName.toLowerCase();
    if (lower.includes('premium')) return 'Premium';
    if (lower.includes('pro')) return 'Pro';
    if (lower.includes('basic')) return 'Basic';
    if (lower.includes('free')) return 'Free';
    return planName.replace(/ Plan/i, '');
  };

  const displayPlan = getDisplayPlan(profile.planName);

  const getPlanBadgeClass = (plan: string) => {
    switch (plan) {
      case 'Premium':
        return 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xs border border-amber-400/50';
      case 'Pro':
        return 'bg-purple-100 text-purple-700 border border-purple-200/80';
      case 'Basic':
        return 'bg-blue-100 text-blue-700 border border-blue-200/80';
      case 'Free':
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
  };

  const renderNavItem = (item: PixarNavItemConfig) => {
    const isActive = activeModule === item.id;

    return (
      <button
        key={item.id}
        onClick={() => onSelectModule(item.id)}
        title={collapsed ? `${item.label} (${item.shortcut})` : undefined}
        className={`w-full group relative flex items-center gap-3 px-3 py-2 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer select-none active:scale-[0.98] ${
          isActive
            ? 'bg-[#1677F8] text-[#F4F7FC] font-semibold shadow-[0_2px_12px_rgba(22,119,248,0.35)]'
            : 'text-[#A6B1C2] hover:bg-[#172235] hover:text-[#F4F7FC]'
        } ${collapsed ? 'justify-center px-0' : 'justify-start'}`}
      >
        {/* Antigravity Nav Icon Container */}
        <div
          className={`w-7 h-7 rounded-[8px] flex items-center justify-center shrink-0 transition-all duration-200 ${
            isActive
              ? 'bg-white/20 text-white'
              : 'bg-[#172235] text-[#3294FF] group-hover:bg-[#1B293D] group-hover:text-white'
          }`}
        >
          {getPixarNavIcon(item.iconName)}
        </div>

        {!collapsed && (
          <span className="truncate flex-1 text-left tracking-tight">
            {item.label}
          </span>
        )}

        {!collapsed && item.badge && (
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
              isActive
                ? 'bg-white text-[#1677F8]'
                : 'bg-[#172235] text-[#3294FF] border border-[#293A52]'
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside
      className={`relative flex flex-col h-screen select-none shrink-0 bg-[#141B26] overflow-hidden transition-all duration-300 ease-in-out ${
        collapsed ? 'w-[72px]' : 'w-[252px]'
      }`}
      aria-label="Application Navigation"
    >
      {/* Decorative Lower-Sidebar Administrative Building Backdrop (Expanded Only) */}
      {!collapsed && (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-[286px] z-0 overflow-hidden"
        >
          {/* Ambient radial indigo/cyan glow behind the dome and horizon */}
          <div
            className="absolute inset-x-0 bottom-0 h-[240px]"
            style={{
              background:
                'radial-gradient(ellipse 95% 70% at 50% 78%, rgba(22, 119, 248, 0.16) 0%, rgba(16, 48, 108, 0.10) 45%, rgba(20, 27, 38, 0) 80%)',
            }}
          />

          {/* Monument artwork framed above and behind the floating My Profile pill */}
          <img
            src={SIDEBAR_ADMIN_BUILDING}
            alt=""
            className="absolute left-1/2 -translate-x-1/2 bottom-[24px] w-[262px] max-w-none h-[210px] object-cover object-center opacity-[0.88]"
            style={{
              maskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 16%, rgba(0,0,0,0.98) 38%, rgba(0,0,0,0.95) 84%, rgba(0,0,0,0.35) 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 16%, rgba(0,0,0,0.98) 38%, rgba(0,0,0,0.95) 84%, rgba(0,0,0,0.35) 100%)',
            }}
          />

          {/* Soft top, bottom, and side vignette merge into #141B26 */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, #141B26 0%, rgba(20,27,38,0.82) 18%, rgba(20,27,38,0) 44%, rgba(20,27,38,0) 80%, rgba(20,27,38,0.72) 100%), linear-gradient(to right, rgba(20,27,38,0.65) 0%, transparent 14%, transparent 86%, rgba(20,27,38,0.65) 100%)',
            }}
          />
        </div>
      )}

      {/* 1. ANTIGRAVITY BRAND HEADER */}
      <div
        className={`relative z-10 flex items-center justify-between px-4 h-16 shrink-0 bg-[#141B26] ${
          collapsed ? 'justify-center px-2' : ''
        }`}
      >
        {!collapsed ? (
          <>
            <button
              onClick={() => onSelectModule('home')}
              className="flex items-center gap-3 overflow-hidden text-left focus:outline-none group cursor-pointer min-w-0 flex-1 mr-1"
              title="NOTUTORR - Return to Home"
            >
              {/* Brand Logo Frame */}
              <div className="w-11 h-11 rounded-[12px] p-0.5 bg-[#172235] border border-[#293A52]/80 shadow-md flex items-center justify-center shrink-0 group-hover:scale-105 transition-all duration-200 overflow-hidden">
                <img
                  src={NOTUTORR_LOGO}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
                  }}
                  alt="NOTUTORR Scholar Logo"
                  className="w-full h-full object-contain filter drop-shadow-sm"
                />
              </div>

              <div className="flex flex-col min-w-0 justify-center">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold tracking-wide text-[#F4F7FC] leading-tight group-hover:text-[#3294FF] transition-colors">
                    NOTUTORR
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#008C95] ring-2 ring-[#008C95]/30 animate-pulse" />
                </div>
                <span className="text-[11px] font-medium text-[#3294FF] leading-normal truncate">
                  The Learning Ecosystem
                </span>
              </div>
            </button>

            <button
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="flex items-center justify-center w-7 h-7 rounded-[8px] text-[#778397] hover:text-[#F4F7FC] hover:bg-[#172235] transition-all shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="relative group w-full flex items-center justify-center">
            <button
              onClick={() => onSelectModule('home')}
              className="w-11 h-11 rounded-[12px] p-0.5 bg-[#172235] border border-[#293A52]/80 shadow-md flex items-center justify-center shrink-0 hover:scale-105 transition-all cursor-pointer overflow-hidden"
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
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="absolute -right-3 top-2 w-5 h-6 rounded-r-[8px] bg-[#172235] flex items-center justify-center text-[#778397] hover:text-[#F4F7FC] cursor-pointer"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* 2. NAVIGATION ITEMS */}
      <nav className="relative z-10 flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {pixarNavigationItems.map(renderNavItem)}
      </nav>

      {/* 3. FOOTER ACCOUNT PILL -> MY PROFILE */}
      <div className={`relative z-20 p-3 shrink-0 ${collapsed ? 'bg-[#141B26]' : 'bg-transparent'}`}>
        <SidebarAccountMenu
          isOpen={isAccountMenuOpen}
          onClose={() => setIsAccountMenuOpen(false)}
          profile={profile}
          collapsed={collapsed}
          onNavigateToProfile={() => onSelectModule('my-profile')}
          onOpenSettings={onOpenSettings}
          onOpenHelpDesk={onOpenHelpDesk}
          onOpenUpgradePlan={onOpenUpgradePlan}
          onOpenHabits={onOpenHabits}
          onOpenSkills={onOpenSkills}
          onOpenJournal={onOpenJournal}
          onOpenPerformance={onOpenPerformance}
          onOpenTerms={onOpenTerms}
          onOpenPrivacy={onOpenPrivacy}
          onOpenAdminDashboard={onOpenAdminDashboard}
          onLogOut={onLogOut}
        />

        {!collapsed ? (
          <button
            type="button"
            onClick={() => setIsAccountMenuOpen((prev) => !prev)}
            className={`w-full flex items-center gap-2.5 p-2 rounded-[12px] transition-all text-left cursor-pointer group select-none active:scale-[0.98] backdrop-blur-md border shadow-[0_8px_24px_rgba(6,12,24,0.55)] ${
              isAccountMenuOpen
                ? 'bg-[#1B293D]/95 border-[#3294FF]/40'
                : 'bg-[#172235]/88 border-[#293A52]/70 hover:bg-[#1B293D]/95'
            }`}
            title="My Profile & Options"
            aria-expanded={isAccountMenuOpen}
          >
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-8 h-8 rounded-full object-cover ring-1 ring-[#293A52] shadow-xs shrink-0"
            />

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-[#F4F7FC] truncate block leading-tight group-hover:text-[#3294FF] transition-colors">
                  My Profile
                </span>
                <span
                  className="px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shrink-0 bg-[#1677F8] text-white"
                >
                  {displayPlan}
                </span>
              </div>
              <span className="text-[10px] font-medium text-[#778397] truncate block mt-0.5">
                {profile.name}
              </span>
            </div>

            <ChevronUp
              className={`w-4 h-4 text-[#778397] group-hover:text-[#F4F7FC] transition-transform duration-200 shrink-0 ${
                isAccountMenuOpen ? 'rotate-180 text-[#3294FF]' : ''
              }`}
            />
          </button>
        ) : (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setIsAccountMenuOpen((prev) => !prev)}
              className="w-9 h-9 rounded-full ring-2 ring-[#3294FF]/80 hover:ring-[#3294FF] transition-all cursor-pointer overflow-hidden shadow-xs"
              title={`My Profile (${displayPlan}) · ${profile.name}`}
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
