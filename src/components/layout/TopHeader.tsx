import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Bell,
  Timer,
  Sparkles,
  ChevronDown,
  LifeBuoy,
  Settings,
  LogOut,
  User,
  ShieldCheck,
} from 'lucide-react';
import { NavigationModuleId, AspirantProfile } from '../../types';

interface TopHeaderProps {
  activeModule: NavigationModuleId;
  moduleTitle: string;
  onOpenSearch?: () => void;
  onOpenNotifications: () => void;
  unreadNotificationsCount: number;
  hasUnviewedStatusUpdates: boolean;
  profile: AspirantProfile;
  onOpenPomodoro: () => void;
  pomodoroSecondsLeft: number;
  isPomodoroRunning: boolean;
  onToggleSidebar?: () => void;
  sidebarCollapsed?: boolean;
  onNavigateHome?: () => void;
  onNavigate?: (module: NavigationModuleId) => void;
  onOpenUpgradePlan?: () => void;
  onOpenSettings?: () => void;
  onOpenHelpDesk?: () => void;
  onLogOut?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeModule,
  moduleTitle,
  onOpenSearch,
  onOpenNotifications,
  unreadNotificationsCount,
  hasUnviewedStatusUpdates,
  profile,
  onOpenPomodoro,
  pomodoroSecondsLeft,
  isPomodoroRunning,
  onNavigate,
  onOpenUpgradePlan,
  onOpenSettings,
  onOpenHelpDesk,
  onLogOut,
}) => {
  const [isMaximized, setIsMaximized] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return Boolean(document.fullscreenElement);
    }
    return false;
  });

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Close profile dropdown on outside click or escape
  useEffect(() => {
    if (!isProfileOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileOpen]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsMaximized(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleToggleMaximize = async () => {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        setIsMaximized(true);
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
        setIsMaximized(false);
      }
    } catch (e) {
      setIsMaximized((prev) => !prev);
    }
  };

  // Derive plan tier name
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

  // Badge styling for Free, Basic, Pro, Premium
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

  return (
    <header className="h-16 border-b border-[#E2E8F0] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.03)] px-4 sm:px-6 flex items-center justify-between shrink-0 select-none sticky top-0 z-20">
      {/* 1. MODULE TITLE & UPSC TAG */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
          <h1 className="text-base font-black text-slate-800 tracking-tight capitalize truncate">
            {moduleTitle || 'Home'}
          </h1>
        </div>
        <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100/80 text-amber-800 border border-amber-200/60 shadow-2xs">
          {profile.examTarget || 'UPSC CSE 2027'}
        </span>
      </div>

      {/* 2. CENTER: DISNEY PIXAR SOFT-BUBBLE SEARCH BAR */}
      <div className="flex-1 max-w-md mx-4">
        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full h-10 px-4 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] hover:border-blue-400 hover:bg-white hover:shadow-[0_4px_16px_rgba(59,130,246,0.12)] flex items-center justify-between transition-all duration-200 group cursor-pointer"
          title="Search anything (Ctrl+K)"
        >
          <div className="flex items-center gap-2.5 text-slate-400 group-hover:text-blue-500 transition-colors">
            <Search className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
            <span className="text-xs font-medium text-slate-500 group-hover:text-slate-800 truncate">
              Search chapters, PYQs, topics...
            </span>
          </div>

          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono font-bold text-slate-400 bg-slate-100 rounded-full border border-slate-200 group-hover:border-blue-200 group-hover:text-blue-600 transition-colors">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* 3. RIGHT CONTROLS: FOCUS TIMER + NOTIFICATIONS + MY PROFILE */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Active Focus Timer Bubble */}
        {isPomodoroRunning ? (
          <button
            type="button"
            onClick={onOpenPomodoro}
            className="h-9 px-3.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white flex items-center gap-2 transition-all cursor-pointer text-xs font-bold shadow-[0_4px_14px_rgba(244,63,94,0.35),inset_0_2px_4px_rgba(255,255,255,0.4)] hover:scale-105 active:scale-95 animate-pulse"
            title={`Focus Session: ${formatTime(pomodoroSecondsLeft)}`}
          >
            <Timer className="w-4 h-4" />
            <span className="tabular-nums font-mono">
              {formatTime(pomodoroSecondsLeft)}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenPomodoro}
            className="hidden sm:flex h-9 px-3 rounded-full bg-white border border-[#E4E1D8] text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:shadow-xs items-center gap-1.5 transition-all cursor-pointer text-xs font-semibold shadow-2xs active:scale-95"
            title="Start Pomodoro Focus Timer"
          >
            <Timer className="w-4 h-4 text-amber-500" />
            <span>Focus</span>
          </button>
        )}

        {/* NOTIFICATIONS SOFT-BUBBLE BUTTON */}
        <button
          type="button"
          onClick={onOpenNotifications}
          className="relative w-10 h-10 rounded-full bg-white border border-[#E4E1D8] text-slate-600 hover:text-slate-900 hover:border-blue-300 hover:shadow-[0_4px_12px_rgba(59,130,246,0.15)] flex items-center justify-center transition-all duration-200 cursor-pointer shadow-2xs active:scale-95"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 text-slate-600" />

          {/* Unread Squishy Badge */}
          {unreadNotificationsCount > 0 ? (
            <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-white shadow-xs leading-none">
              {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
            </span>
          ) : hasUnviewedStatusUpdates ? (
            <span
              className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
              title="New updates"
            />
          ) : null}
        </button>

        {/* Fullscreen soft toggle */}
        <button
          type="button"
          onClick={handleToggleMaximize}
          className="hidden lg:flex w-8 h-8 rounded-full text-slate-400 hover:text-slate-700 hover:bg-white hover:shadow-2xs items-center justify-center transition-all cursor-pointer"
          title={isMaximized ? 'Exit Fullscreen' : 'Enter Fullscreen'}
        >
          <Sparkles className="w-3.5 h-3.5" />
        </button>

        {/* 4. MY PROFILE DROPDOWN BUTTON WITH PLAN BADGE (Free, Basic, Pro, Premium) */}
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            className={`h-10 pl-2 pr-3 rounded-full border transition-all duration-200 flex items-center gap-2 cursor-pointer group shadow-2xs select-none active:scale-95 ${
              isProfileOpen
                ? 'bg-blue-50/80 border-blue-400 ring-2 ring-blue-100 shadow-xs'
                : 'bg-white border-[#E4E1D8] hover:border-blue-300 hover:shadow-xs'
            }`}
            title="My Profile & Account Options"
            aria-expanded={isProfileOpen}
          >
            {/* User Avatar */}
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-7 h-7 rounded-full object-cover ring-2 ring-white shadow-xs shrink-0"
            />

            {/* My Profile Label */}
            <span className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors hidden md:inline-block max-w-[90px] truncate">
              My Profile
            </span>

            {/* Plan Badge on Right Side Inside the Button (Free / Basic / Pro / Premium) */}
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 transition-transform group-hover:scale-105 ${getPlanBadgeClass(
                displayPlan
              )}`}
            >
              {displayPlan}
            </span>

            {/* Dropdown Chevron */}
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 transition-transform duration-200 shrink-0 ${
                isProfileOpen ? 'rotate-180 text-blue-600' : ''
              }`}
            />
          </button>

          {/* MY PROFILE DROPDOWN MENU (Top to down: Upgrade Plan, Get Help, Settings, Logout) */}
          {isProfileOpen && (
            <div className="absolute right-0 top-[calc(100%+8px)] w-68 bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_16px_40px_-6px_rgba(30,41,59,0.18)] p-2 z-50 animate-in fade-in zoom-in-95 duration-150 select-none">
              {/* Aspirant Identity Card -> Click to open My Profile View */}
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(false);
                  onNavigate?.('my-profile');
                }}
                className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-100 hover:border-blue-200 flex items-center gap-2.5 transition-all text-left group mb-2 cursor-pointer shadow-2xs"
                title="View Full Aspirant Profile"
              >
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-white shrink-0 shadow-xs"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-black text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                      {profile.name}
                    </span>
                    <span
                      className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full ${getPlanBadgeClass(
                        displayPlan
                      )}`}
                    >
                      {displayPlan}
                    </span>
                  </div>
                  <span className="text-[10px] font-medium text-slate-500 truncate block mt-0.5">
                    {profile.email}
                  </span>
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] font-bold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                    <User className="w-3 h-3" />
                    <span>View Aspirant Profile &rarr;</span>
                  </div>
                </div>
              </button>

              {/* Exact Top-to-Down Menu Structure:
                  1. Upgrade Plan
                  2. Under: Get Help
                  3. Under: Settings
                  4. Under: Logout */}
              <div className="space-y-1">
                {/* 1. UPGRADE PLAN (Top) */}
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onOpenUpgradePlan?.();
                  }}
                  className="w-full h-9 px-3 rounded-xl text-xs font-bold text-amber-800 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-200/80 flex items-center gap-2.5 transition-all cursor-pointer group shadow-2xs active:scale-[0.98]"
                  role="menuitem"
                >
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0 group-hover:scale-110 transition-transform" />
                  <span className="flex-1 text-left truncate">Upgrade Plan</span>
                  <span className="text-[10px] font-black text-white bg-gradient-to-r from-amber-500 to-orange-500 px-2 py-0.5 rounded-full shadow-2xs">
                    {displayPlan === 'Free' ? 'Unlock Pro' : 'Change Plan'}
                  </span>
                </button>

                {/* 2. UNDER: GET HELP */}
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    if (onOpenHelpDesk) {
                      onOpenHelpDesk();
                    } else if (onNavigate) {
                      onNavigate('help-desk');
                    }
                  }}
                  className="w-full h-9 px-3 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 flex items-center gap-2.5 transition-all cursor-pointer group active:scale-[0.98]"
                  role="menuitem"
                >
                  <LifeBuoy className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
                  <span className="flex-1 text-left truncate">Get Help</span>
                  <span className="text-[10px] text-slate-400 font-medium">24/7 Desk</span>
                </button>

                {/* 3. UNDER: SETTINGS */}
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onOpenSettings?.();
                  }}
                  className="w-full h-9 px-3 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 flex items-center gap-2.5 transition-all cursor-pointer group active:scale-[0.98]"
                  role="menuitem"
                >
                  <Settings className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
                  <span className="flex-1 text-left truncate">Settings</span>
                </button>

                {/* Subtle Divider */}
                <div className="h-px bg-slate-100 my-1 mx-1" />

                {/* 4. UNDER: LOGOUT */}
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onLogOut?.();
                  }}
                  className="w-full h-9 px-3 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 flex items-center gap-2.5 transition-all cursor-pointer group active:scale-[0.98]"
                  role="menuitem"
                >
                  <LogOut className="w-4 h-4 text-rose-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  <span className="flex-1 text-left truncate">Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
