import React, { useState, useEffect } from 'react';
import {
  Search,
  Bell,
  Timer,
  Sparkles,
  Shield,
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

      {/* 3. RIGHT CONTROLS: FOCUS TIMER + NOTIFICATIONS */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Admin Dashboard Switcher */}
        {onOpenAdminDashboard && (
          <button
            type="button"
            onClick={onOpenAdminDashboard}
            className="inline-flex items-center gap-1.5 px-3 h-8 sm:h-9 rounded-full bg-[#0A2540] hover:bg-[#153a5e] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-95"
            title="Open Academy Admin Panel"
          >
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Admin Panel</span>
            <span className="sm:hidden">Admin</span>
          </button>
        )}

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
      </div>
    </header>
  );
};