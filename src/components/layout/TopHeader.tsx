import React, { useState, useEffect } from 'react';
import {
  Bell,
  Timer,
  Minus,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import { NavigationModuleId, AspirantProfile } from '../../types';
import { useExam } from '../../context/ExamContext';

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
  focusTimerEnabled?: boolean;
  focusPhase?: 'study' | 'short_break' | 'long_break';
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
  focusTimerEnabled = true,
  focusPhase = 'study',
  onOpenAdminDashboard,
  onNavigateToWebsite,
}) => {
  // Enforce Dark Theme across the app and clear any previously saved light-theme flag
  useEffect(() => {
    document.documentElement.classList.remove('light-theme');
    try {
      localStorage.removeItem('notutorr_theme');
      localStorage.removeItem('notutorr_theme_v2');
    } catch {}
  }, []);

  const { activeMeta, isSwitchingExam } = useExam();

  const [isMaximized, setIsMaximized] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return Boolean(document.fullscreenElement);
    }
    return false;
  });

  useEffect(() => {
    const electronAPI = (window as any).electronAPI;
    if (electronAPI?.isWindowMaximized) {
      electronAPI.isWindowMaximized().then((val: boolean) => setIsMaximized(Boolean(val))).catch(() => {});
    }
    const unsubElectron = electronAPI?.onWindowMaximizedChange
      ? electronAPI.onWindowMaximizedChange((val: boolean) => setIsMaximized(Boolean(val)))
      : undefined;

    const handleFullscreenChange = () => {
      setIsMaximized(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      if (typeof unsubElectron === 'function') unsubElectron();
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  const formatTime = (secs: number) => {
    const safe = Math.max(0, Math.floor(secs));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleMinimizeWindow = () => {
    const electronAPI = (window as any).electronAPI;
    if (electronAPI?.minimizeWindow) {
      electronAPI.minimizeWindow();
    }
  };

  const handleToggleMaximize = async () => {
    const electronAPI = (window as any).electronAPI;
    if (electronAPI?.toggleMaximizeWindow) {
      electronAPI.toggleMaximizeWindow();
      return;
    }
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

  const handleCloseWindow = () => {
    const electronAPI = (window as any).electronAPI;
    if (electronAPI?.closeWindow) {
      electronAPI.closeWindow();
    }
  };

  return (
    <header
      className="h-16 bg-[#101319] px-4 sm:px-6 flex items-center justify-between shrink-0 select-none sticky top-0 z-20"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      {/* 1. MODULE TITLE & GLOBAL EXAMINATION SWITCHER */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: activeMeta.accentHex,
              boxShadow: `0 0 8px ${activeMeta.accentHex}cc`,
            }}
          />
          <h1 className="text-base font-bold text-[#F4F7FC] tracking-tight capitalize truncate">
            {moduleTitle || 'Home'}
          </h1>
        </div>

        {/* Active Examination Indicator Pill (One user -> One examination) */}
        <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#172235] text-[#3294FF] border border-[#293A52] shrink-0">
          {activeMeta.headerBadge}
        </span>
      </div>

      {/* Subtle top-header transition progress bar on examination switch */}
      {isSwitchingExam && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#1677F8] via-[#38BDF8] to-[#10B981] animate-pulse pointer-events-none"
        />
      )}

      {/* 2. RIGHT CONTROLS: FOCUS TIMER + NOTIFICATIONS + WINDOW CONTROLS */}
      <div
        className="flex items-center gap-2 sm:gap-3 shrink-0"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        {/* Active Focus Timer Bubble */}
        {focusTimerEnabled && (isPomodoroRunning ? (
          <button
            type="button"
            onClick={onOpenPomodoro}
            className={`h-9 px-3.5 rounded-full text-white flex items-center gap-2 transition-all cursor-pointer text-xs font-bold hover:scale-105 active:scale-95 ${
              focusPhase === 'study'
                ? 'bg-gradient-to-r from-[#1677F8] to-[#2563EB] shadow-[0_4px_14px_rgba(22,119,248,0.4)]'
                : 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-[0_4px_14px_rgba(16,185,129,0.4)]'
            }`}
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
            className="flex h-8 sm:h-9 px-2.5 sm:px-3 rounded-full bg-[#172235] text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D] items-center gap-1.5 transition-all cursor-pointer text-xs font-medium shadow-xs active:scale-95"
            title="Open Deep Focus Study Timer"
          >
            <Timer className="w-4 h-4 text-[#3294FF]" />
            <span className="hidden sm:inline">Focus</span>
          </button>
        ))}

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
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#008C95] ring-2 ring-[#101319]" />
          ) : null}
        </button>

        {/* Window Controls */}
        <div className="hidden sm:flex items-center gap-1 ml-1 pl-2 border-l border-[#293A52]/60">
          <button
            type="button"
            onClick={handleMinimizeWindow}
            className="w-8 h-8 rounded-full text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-center transition-colors cursor-pointer"
            title="Minimize"
            aria-label="Minimize"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleToggleMaximize}
            className="w-8 h-8 rounded-full text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-center transition-colors cursor-pointer"
            title={isMaximized ? 'Restore' : 'Maximize'}
            aria-label={isMaximized ? 'Restore' : 'Maximize'}
          >
            {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleCloseWindow}
            className="w-8 h-8 rounded-full text-[#A6B1C2] hover:text-rose-400 hover:bg-rose-950/40 flex items-center justify-center transition-colors cursor-pointer"
            title="Close"
            aria-label="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
