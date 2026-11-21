import React from 'react';
import {
  Home,
  CalendarCheck2,
  GraduationCap,
  BookOpen,
  Newspaper,
  FileQuestion,
  CheckSquare,
  LineChart,
  Users2,
  Sparkles,
  LifeBuoy,
  Crown,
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

export interface PixarNavItemConfig extends NavItemConfig {
  bubbleColor: string;
  activeBg: string;
  activeColor: string;
}

// Exactly the 11 items requested by the student in precise order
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
    label: 'learning place',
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
    id: 'aspirants-performance',
    label: 'Performance',
    iconName: 'LineChart',
    shortcut: '8',
    bubbleColor: 'bg-teal-100 text-teal-600',
    activeBg: 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'group-discussions',
    label: 'Group Discussions',
    iconName: 'Users2',
    shortcut: '9',
    bubbleColor: 'bg-violet-100 text-violet-600',
    activeBg: 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-md shadow-violet-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'ask-ai-tutor',
    label: 'AI professor',
    iconName: 'Sparkles',
    badge: 'AI',
    shortcut: '0',
    bubbleColor: 'bg-amber-100 text-amber-600',
    activeBg: 'bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 text-white shadow-md shadow-amber-500/25',
    activeColor: 'text-white',
  },
  {
    id: 'help-desk',
    label: 'Help desk',
    iconName: 'LifeBuoy',
    shortcut: 'H',
    bubbleColor: 'bg-slate-100 text-slate-600',
    activeBg: 'bg-gradient-to-r from-slate-600 to-slate-800 text-white shadow-md shadow-slate-600/25',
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
    case 'Users2':
      return <Users2 {...iconProps} />;
    case 'Sparkles':
      return <Sparkles {...iconProps} />;
    case 'LifeBuoy':
      return <LifeBuoy {...iconProps} />;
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
  const [isAccountMenuOpen, setIsAccountMenuOpen] = React.useState(false);

  const renderNavItem = (item: PixarNavItemConfig) => {
    const isActive = activeModule === item.id;
    return (
      <button
        key={item.id}
        onClick={() => onSelectModule(item.id)}
        title={collapsed ? `${item.label} (${item.shortcut})` : undefined}
        className={`w-full group relative flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-semibold transition-all duration-200 cursor-pointer select-none active:scale-[0.98] ${
          isActive
            ? `${item.activeBg} font-bold`
            : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-xs'
        } ${collapsed ? 'justify-center px-0' : 'justify-start'}`}
      >
        {/* Soft-Bubble 3D Icon Container */}
        <div
          className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 shadow-2xs ${
            isActive
              ? 'bg-white/20 text-white'
              : `${item.bubbleColor} group-hover:scale-105`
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
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 shadow-2xs ${
              isActive
                ? 'bg-white text-amber-600'
                : 'bg-amber-100 text-amber-700 border border-amber-200'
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
      className={`relative flex flex-col h-screen select-none shrink-0 border-r border-[#E7E5E0] bg-[#FAF8F5]/90 backdrop-blur-md transition-all duration-300 ease-in-out ${
        collapsed ? 'w-[72px]' : 'w-[252px]'
      }`}
      aria-label="Application Navigation"
    >
      {/* 1. PIXAR BRAND HEADER */}
      <div
        className={`flex items-center justify-between border-b border-[#EBE8E1] px-4 h-16 shrink-0 ${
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
              {/* 3D Soft-Bubble Logo Frame */}
              <div className="w-10 h-10 rounded-2xl p-1.5 bg-gradient-to-br from-amber-100 via-orange-50 to-white border-2 border-white shadow-[0_4px_12px_rgba(255,158,27,0.2),inset_0_2px_4px_rgba(255,255,255,0.9)] flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:rotate-1 transition-all duration-300">
                <img
                  src={NOTUTORR_LOGO}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
                  }}
                  alt="NOTUTORR Scholar Logo"
                  className="w-full h-full object-contain filter drop-shadow-xs"
                />
              </div>

              <div className="flex flex-col min-w-0 justify-center">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black tracking-wide text-slate-800 leading-tight group-hover:text-blue-600 transition-colors">
                    NOTUTORR
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200 animate-pulse" />
                </div>
                <span className="text-[11px] font-semibold text-amber-700/80 leading-normal truncate">
                  UPSC CSE 2027
                </span>
              </div>
            </button>

            <button
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="flex items-center justify-center w-8 h-8 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-white hover:shadow-xs transition-all shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="relative group w-full flex items-center justify-center">
            <button
              onClick={() => onSelectModule('home')}
              className="w-10 h-10 rounded-2xl p-1.5 bg-gradient-to-br from-amber-100 to-white border-2 border-white shadow-[0_4px_12px_rgba(255,158,27,0.2)] flex items-center justify-center shrink-0 hover:scale-105 transition-all cursor-pointer"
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
              className="absolute -right-3 top-2 w-5 h-6 rounded-r-xl bg-white border border-l-0 border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 shadow-xs cursor-pointer"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* 2. THE 11 REQUESTED NAVIGATION ITEMS */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1 custom-scrollbar">
        {pixarNavigationItems.map(renderNavItem)}
      </nav>

      {/* 3. UNDER THAT: UPGRADE TO ADVANCED - MEMBERSHIP PLANS */}
      <div className="p-3 pt-1 shrink-0">
        {!collapsed ? (
          <div
            onClick={onOpenUpgradePlan}
            className="group relative overflow-hidden rounded-2xl p-3.5 bg-gradient-to-br from-[#FFB733] via-[#FF9F1A] to-[#F58700] text-white shadow-[0_10px_24px_-4px_rgba(245,135,0,0.38),inset_0_2px_4px_rgba(255,255,255,0.6)] cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
            title="Upgrade to advanced - membership plans"
          >
            {/* Soft decorative sparkle orbs */}
            <div className="absolute -right-3 -top-3 w-16 h-16 rounded-full bg-white/20 blur-md pointer-events-none" />
            <div className="absolute -left-2 -bottom-2 w-12 h-12 rounded-full bg-amber-300/30 blur-sm pointer-events-none" />

            <div className="relative flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/25 backdrop-blur-xs flex items-center justify-center shadow-inner shrink-0 group-hover:rotate-6 transition-transform">
                <Crown className="w-5 h-5 text-white drop-shadow-xs" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black tracking-tight text-white drop-shadow-xs">
                    Upgrade to Advanced
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-yellow-200 animate-spin" style={{ animationDuration: '6s' }} />
                </div>
                <p className="text-[10px] font-semibold text-amber-100 truncate mt-0.5">
                  Membership Plans & Mentorship
                </p>
              </div>
            </div>

            <div className="mt-2.5 pt-2 border-t border-white/20 flex items-center justify-between text-[10px] font-bold">
              <span className="text-amber-100">Get 1-on-1 AI Mentor</span>
              <span className="px-2 py-0.5 rounded-full bg-white text-amber-700 shadow-2xs group-hover:bg-amber-50">
                Explore →
              </span>
            </div>
          </div>
        ) : (
          <button
            onClick={onOpenUpgradePlan}
            className="w-full h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white shadow-md shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            title="Upgrade to advanced - membership plans"
          >
            <Crown className="w-5 h-5 drop-shadow-xs" />
          </button>
        )}
      </div>

      {/* 4. FOOTER ACCOUNT PILL */}
      <div className="p-3 border-t border-[#EBE8E1] bg-white/50 shrink-0">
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
            className={`w-full flex items-center gap-3 p-2 rounded-2xl border transition-all text-left cursor-pointer group select-none ${
              isAccountMenuOpen
                ? 'bg-blue-50 border-blue-200 shadow-2xs'
                : 'bg-white border-[#E8E5DF] hover:bg-slate-50 hover:border-slate-300'
            }`}
            title="Account Menu"
            aria-expanded={isAccountMenuOpen}
          >
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-white shadow-xs shrink-0"
            />

            <div className="flex-1 min-w-0">
              <span className="text-xs font-bold text-slate-800 truncate block leading-tight">
                {profile.name}
              </span>
              <span className="text-[10px] font-medium text-slate-500 truncate block mt-0.5">
                {profile.examTarget || 'UPSC CSE 2027'}
              </span>
            </div>

            <ChevronUp
              className={`w-4 h-4 text-slate-400 group-hover:text-slate-700 transition-transform duration-200 shrink-0 ${
                isAccountMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        ) : (
          <div className="flex justify-center">
            <button
              onClick={() => setIsAccountMenuOpen((prev) => !prev)}
              className="w-9 h-9 rounded-full ring-2 ring-amber-400/80 hover:ring-amber-500 transition-all cursor-pointer overflow-hidden shadow-xs"
              title={`${profile.name} · UPSC CSE 2027`}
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
