import React, { useState, useEffect } from 'react';
import {
  Bell,
  Timer,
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
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  moduleTitle,
  onOpenNotifications,
  unreadNotificationsCount,
  hasUnviewedStatusUpdates,
  profile,
  onOpenPomodoro,
  pomodoroSecondsLeft,
  isPomodoroRunning,
}) => {
  const [isMaximized, setIsMaximized] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return Boolean(document.fullscreenElement);
    }
    return false;
  });

  // Track fullscreen / maximized changes across browsers and desktop wrappers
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

  // Window Controls - Desktop API integrations with graceful fallbacks
  const handleMinimize = () => {
    const win = window as any;
    if (win.electronAPI?.minimize) {
      win.electronAPI.minimize();
    } else if (win.ipcRenderer?.send) {
      win.ipcRenderer.send('window-minimize');
    } else if (win.__TAURI__?.window?.appWindow) {
      win.__TAURI__.window.appWindow.minimize();
    } else if (typeof win.minimize === 'function') {
      win.minimize();
    } else {
      try {
        window.blur();
      } catch (e) {
        // Safe fallback in restricted browser tab environments
      }
    }
  };

  const handleToggleMaximize = async () => {
    const win = window as any;
    if (win.electronAPI?.toggleMaximize) {
      win.electronAPI.toggleMaximize();
      setIsMaximized((prev) => !prev);
    } else if (win.electronAPI?.maximize && win.electronAPI?.unmaximize) {
      if (isMaximized) {
        win.electronAPI.unmaximize();
        setIsMaximized(false);
      } else {
        win.electronAPI.maximize();
        setIsMaximized(true);
      }
    } else if (win.ipcRenderer?.send) {
      win.ipcRenderer.send(isMaximized ? 'window-unmaximize' : 'window-maximize');
      setIsMaximized((prev) => !prev);
    } else if (win.__TAURI__?.window?.appWindow) {
      win.__TAURI__.window.appWindow.toggleMaximize();
      setIsMaximized((prev) => !prev);
    } else {
      // Standard Fullscreen API for web / PWA / desktop wrappers
      try {
        if (!document.fullscreenElement) {
          if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
          } else if ((document.documentElement as any).webkitRequestFullscreen) {
            await (document.documentElement as any).webkitRequestFullscreen();
          }
          setIsMaximized(true);
        } else {
          if (document.exitFullscreen) {
            await document.exitFullscreen();
          } else if ((document as any).webkitExitFullscreen) {
            await (document as any).webkitExitFullscreen();
          }
          setIsMaximized(false);
        }
      } catch (e) {
        setIsMaximized((prev) => !prev);
      }
    }
  };

  const handleClose = () => {
    const win = window as any;
    if (win.electronAPI?.close) {
      win.electronAPI.close();
    } else if (win.ipcRenderer?.send) {
      win.ipcRenderer.send('window-close');
    } else if (win.__TAURI__?.window?.appWindow) {
      win.__TAURI__.window.appWindow.close();
    } else {
      try {
        window.close();
      } catch (e) {
        // Ignored if window wasn't opened by script
      }
    }
  };

  return (
    <header className="h-14 border-b border-[#E8EAF0] bg-[#FFFFFF] px-4 sm:px-6 flex items-center justify-between shrink-0 select-none sticky top-0 z-20">
      {/* 1. HEADER LEFT SIDE: Active page name | UPSC CSE 2027 badge */}
      <div className="flex items-center gap-2.5 min-w-0">
        <h1 className="text-sm font-bold text-[#191919] tracking-tight truncate">
          {moduleTitle || 'Home'}
        </h1>
        <span className="text-[#E8EBF0] text-xs select-none" aria-hidden="true">
          |
        </span>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E7EFFC] text-[#257AF3] border border-[#257AF3]/20 shrink-0">
          {profile.examTarget || 'UPSC CSE 2027'}
        </span>
      </div>

      {/* 2. CENTRE: Generous empty white space (handled by flex justify-between) */}

      {/* 3. HEADER RIGHT SIDE: Utility icons + Divider + Desktop Window Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* 1. TIMER */}
        {isPomodoroRunning ? (
          <button
            type="button"
            onClick={onOpenPomodoro}
            className="h-8.5 px-3 rounded-xl bg-[#E7EFFC] hover:bg-[#D7E5FA] text-[#257AF3] flex items-center gap-1.5 transition-all cursor-pointer text-xs font-semibold shadow-2xs"
            title={`Timer: ${formatTime(pomodoroSecondsLeft)} (Active focus session)`}
            aria-label="Timer"
          >
            <Timer className="w-4 h-4 text-[#257AF3] animate-pulse" />
            <span className="font-mono text-xs tabular-nums text-[#257AF3]">
              {formatTime(pomodoroSecondsLeft)}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenPomodoro}
            className="w-8.5 h-8.5 rounded-xl text-[#858A91] hover:text-[#191919] hover:bg-[#F0F1F4] flex items-center justify-center transition-colors cursor-pointer"
            title={`Timer: Pomodoro study focus timer (${formatTime(pomodoroSecondsLeft)})`}
            aria-label="Timer"
          >
            <Timer className="w-[18px] h-[18px]" />
          </button>
        )}

        {/* 2. NOTIFICATIONS */}
        <button
          type="button"
          onClick={onOpenNotifications}
          className="relative w-8.5 h-8.5 rounded-xl text-[#858A91] hover:text-[#191919] hover:bg-[#F0F1F4] flex items-center justify-center transition-colors cursor-pointer"
          title="Notifications: Announcements, courses & status updates"
          aria-label="Notifications"
        >
          <Bell className="w-[18px] h-[18px]" />
          {hasUnviewedStatusUpdates && (
            <span
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#79B44B] ring-2 ring-white"
              title="New status updates available"
            />
          )}
          {unreadNotificationsCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#257AF3] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white leading-none">
              {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
            </span>
          )}
        </button>

        {/* SUBTLE VERTICAL DIVIDER */}
        <div
          className="h-4 w-px bg-[#E8EBF0] mx-1 sm:mx-1.5 shrink-0"
          aria-hidden="true"
        />

        {/* 4. DESKTOP WINDOW CONTROLS: Minimize | Restore/Maximize | Close */}
        <div className="flex items-center gap-0.5 shrink-0 -mr-1">
          {/* Minimize Button */}
          <button
            type="button"
            onClick={handleMinimize}
            className="w-8 h-8 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] flex items-center justify-center transition-colors cursor-pointer"
            title="Minimize"
            aria-label="Minimize application"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            >
              <line x1="3" y1="8" x2="13" y2="8" />
            </svg>
          </button>

          {/* Restore / Maximize Button */}
          <button
            type="button"
            onClick={handleToggleMaximize}
            className="w-8 h-8 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] flex items-center justify-center transition-colors cursor-pointer"
            title={isMaximized ? 'Restore' : 'Maximize'}
            aria-label={isMaximized ? 'Restore application window' : 'Maximize application window'}
          >
            {isMaximized ? (
              /* Restore overlapping square icon */
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              >
                <rect x="2.5" y="4.5" width="8" height="8" rx="1" />
                <path d="M5.5 2.5h7a1 1 0 0 1 1 1v7" />
              </svg>
            ) : (
              /* Maximize single square icon */
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="3" y="3" width="10" height="10" rx="1" />
              </svg>
            )}
          </button>

          {/* Close Button */}
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-md text-[#64748B] hover:text-white hover:bg-[#EF4444] flex items-center justify-center transition-colors cursor-pointer group"
            title="Close"
            aria-label="Close application"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            >
              <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" />
              <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};
