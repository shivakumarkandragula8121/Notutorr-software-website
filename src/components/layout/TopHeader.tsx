import React, { useState, useEffect } from 'react';
import {
  Search,
  Bell,
  Timer,
  Sparkles,
  Shield,
  Globe,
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
  onOpenAdminDashboard?: () => void;
  onNavigateToWebsite?: (path?: string) => void;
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
  onOpenAdminDashboard,
  onNavigateToWebsite,
}) => {
  const [isMaximized, setIsMaximized] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return Boolean(document.fullscreenElement);
    }
    return false;
  });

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

  return (
    <header className="h-16 bg-[#101319] px-4 sm:px-6 flex items-center justify-between shrink-0 select-none sticky top-0 z-20">
      {/* 1. MODULE TITLE & UPSC TAG */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1677F8] shadow-[0_0_8px_rgba(22,119,248,0.8)]" />
          <h1 className="text-base font-bold text-[#F4F7FC] tracking-tight capitalize truncate">
            {moduleTitle || 'Home'}
          </h1>
        </div>
        <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#172235] text-[#3294FF]">
          {profile.examTarget || 'UPSC CSE 2027'}
        </span>
      </div>

      {/* 2. CENTER: ANTIGRAVITY ROUNDED SEARCH BAR */}
      <div className="flex-1 max-w-md mx-4">
        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full h-10 px-4 rounded-full bg-[#172235] shadow-xs hover:bg-[#1B293D] flex items-center justify-between transition-all duration-200 group cursor-pointer"
          title="Search anything (Ctrl+K)"
        >
          <div className="flex items-center gap-2.5 text-[#778397] group-hover:text-[#3294FF] transition-colors">
            <Search className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
            <span className="text-xs font-medium text-[#778397] group-hover:text-[#F4F7FC] truncate">
              Search chapters, PYQs, topics...
            </span>
          </div>

          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono font-medium text-[#778397] bg-[#141B26] rounded-full group-hover:text-[#3294FF] transition-colors">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* 3. RIGHT CONTROLS: FOCUS TIMER + NOTIFICATIONS */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Company Website Link */}
        {onNavigateToWebsite && (
          <button
            type="button"
            onClick={() => onNavigateToWebsite('/')}
            className="inline-flex items-center gap-1.5 px-3 h-8 sm:h-9 rounded-full bg-[#141B26] hover:bg-[#1B293D] text-[#38BDF8] hover:text-white text-xs font-semibold border border-[#1F2C3F] transition-all cursor-pointer active:scale-95"
            title="Open Notutorr Company Website"
          >
            <Globe className="w-3.5 h-3.5 text-[#008C95]" />
            <span className="hidden sm:inline">Company Website</span>
            <span className="sm:hidden">Site</span>
          </button>
        )}

        {/* Admin Dashboard Switcher */}
        {onOpenAdminDashboard && (
          <button
            type="button"
            onClick={onOpenAdminDashboard}
            className="inline-flex items-center gap-1.5 px-3.5 h-8 sm:h-9 rounded-full bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold shadow-md shadow-blue-500/25 transition-all cursor-pointer active:scale-95"
            title="Open Academy Admin Panel"
          >
            <Shield className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Admin Panel</span>
            <span className="sm:hidden">Admin</span>
          </button>
        )}

        {/* Active Focus Timer Bubble */}
        {isPomodoroRunning ? (
          <button
            type="button"
            onClick={onOpenPomodoro}
            className="h-9 px-3.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white flex items-center gap-2 transition-all cursor-pointer text-xs font-bold shadow-[0_4px_14px_rgba(244,63,94,0.4)] hover:scale-105 active:scale-95 animate-pulse"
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
            className="hidden sm:flex h-9 px-3 rounded-full bg-[#172235] text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D] items-center gap-1.5 transition-all cursor-pointer text-xs font-medium shadow-xs active:scale-95"
            title="Start Pomodoro Focus Timer"
          >
            <Timer className="w-4 h-4 text-[#3294FF]" />
            <span>Focus</span>
          </button>
        )}

        {/* NOTIFICATIONS BUTTON */}
        <button
          type="button"
          onClick={onOpenNotifications}
          className="relative w-10 h-10 rounded-full bg-[#172235] text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D] flex items-center justify-center transition-all duration-200 cursor-pointer shadow-xs active:scale-95"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 text-[#A6B1C2]" />

          {/* Unread Badge */}
          {unreadNotificationsCount > 0 ? (
            <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#1677F8] text-white text-[10px] font-black flex items-center justify-center ring-2 ring-[#101319] shadow-sm leading-none">
              {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
            </span>
          ) : hasUnviewedStatusUpdates ? (
            <span
              className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#008C95] ring-2 ring-[#101319]"
              title="New updates"
            />
          ) : null}
        </button>

        {/* Fullscreen soft toggle */}
        <button
          type="button"
          onClick={handleToggleMaximize}
          className="hidden lg:flex w-8 h-8 rounded-full text-[#778397] hover:text-[#F4F7FC] hover:bg-[#172235] items-center justify-center transition-all cursor-pointer"
          title={isMaximized ? 'Exit Fullscreen' : 'Enter Fullscreen'}
        >
          <Sparkles className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};