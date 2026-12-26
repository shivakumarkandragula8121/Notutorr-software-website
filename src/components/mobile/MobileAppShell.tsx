import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Home,
  BookOpen,
  GraduationCap,
  FileText,
  Newspaper,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  Search,
  Bell,
  Clock,
  X,
  Zap,
  BarChart3,
  Trophy,
  Flame,
  HelpCircle,
  Award,
  CalendarDays,
  Download,
  Users,
  CheckSquare,
  Compass,
  BookMarked,
  Settings,
  LifeBuoy,
  LogOut,
} from 'lucide-react';
import { AspirantProfile, NavigationModuleId } from '../../types';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from '../../assets';
import { hapticTap } from '../../utils/mobileNative';
import { MobileModuleHero } from './MobileModuleHero';

interface MobileAppShellProps {
  activeModule: NavigationModuleId;
  moduleTitle: string;
  profile: AspirantProfile;
  unreadNotificationsCount: number;
  pomodoroSecondsLeft: number;
  isPomodoroRunning: boolean;
  focusTimerEnabled: boolean;
  hideBottomDock?: boolean;
  fullScreenContent?: boolean;
  onSelectModule: (id: NavigationModuleId) => void;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  onOpenPomodoro: () => void;
  onOpenUpgradePlan: () => void;
  onLogOut: () => void;
  children: React.ReactNode;
}

const BOTTOM_TABS: Array<{
  id: NavigationModuleId | 'more';
  label: string;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'notutorr-courses', label: 'Study', icon: BookOpen },
  { id: 'ask-ai-tutor', label: 'Mentor', icon: GraduationCap },
  { id: 'practice-assessment', label: 'Practice', icon: BarChart3 },
  { id: 'more', label: 'More', icon: LayoutGrid },
];

const ALL_MODULES_DRAWER: Array<{
  id: NavigationModuleId;
  label: string;
  icon: React.FC<{ className?: string }>;
  color: string;
  bg: string;
}> = [
  { id: 'current-affairs', label: 'Daily News', icon: Newspaper, color: 'text-[#BE123C]', bg: 'bg-[#FEF2F2]' },
  { id: 'study-plan', label: 'Study Plan', icon: CalendarDays, color: 'text-[#16A34A]', bg: 'bg-[#F0FDF4]' },
  { id: 'pyqs', label: 'PYQs Bank', icon: HelpCircle, color: 'text-[#0D9488]', bg: 'bg-[#F0FDFA]' },
  { id: 'test-series', label: 'Test Series', icon: Award, color: 'text-[#D97706]', bg: 'bg-[#FFFBEB]' },
  { id: 'upsc-downloads', label: 'Library', icon: Download, color: 'text-[#EA580C]', bg: 'bg-[#FFF7ED]' },
  { id: 'notebook', label: 'Notebook', icon: FileText, color: 'text-[#0284C7]', bg: 'bg-[#F0F9FF]' },
  { id: 'group-discussions', label: "Officers'", icon: Users, color: 'text-[#2563EB]', bg: 'bg-[#EFF6FF]' },
  { id: 'studyverse', label: 'StudyVerse', icon: Compass, color: 'text-[#0D9488]', bg: 'bg-[#F0FDFA]' },
  { id: 'habits', label: 'Habits', icon: CheckSquare, color: 'text-[#16A34A]', bg: 'bg-[#F0FDF4]' },
  { id: 'skills', label: 'Skills', icon: Compass, color: 'text-[#0284C7]', bg: 'bg-[#F0F9FF]' },
  { id: 'journal', label: 'Journal', icon: BookMarked, color: 'text-[#DB2777]', bg: 'bg-[#FDF2F8]' },
];

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MobileAppShell: React.FC<MobileAppShellProps> = ({
  activeModule,
  moduleTitle,
  profile,
  unreadNotificationsCount,
  pomodoroSecondsLeft,
  isPomodoroRunning,
  focusTimerEnabled,
  hideBottomDock = false,
  fullScreenContent = false,
  onSelectModule,
  onOpenSearch,
  onOpenNotifications,
  onOpenPomodoro,
  onOpenUpgradePlan,
  onLogOut,
  children,
}) => {
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);

  const isMentorScreen = activeModule === 'ask-ai-tutor';
  const hideShellHeader = isMentorScreen || fullScreenContent;
  const hideShellHero =
    activeModule === 'home' ||
    isMentorScreen ||
    activeModule === 'practice-assessment' ||
    fullScreenContent;
  const isPrimaryDockTab =
    activeModule === 'home' ||
    activeModule === 'notutorr-courses' ||
    activeModule === 'ask-ai-tutor' ||
    activeModule === 'practice-assessment';

  const handleTabPress = (tabId: NavigationModuleId | 'more') => {
    hapticTap('light');
    if (tabId === 'more') {
      setIsProfileDrawerOpen((prev) => !prev);
      return;
    }
    setIsProfileDrawerOpen(false);
    onSelectModule(tabId);
  };

  const handlePickFromDrawer = (moduleId: NavigationModuleId) => {
    hapticTap('light');
    setIsProfileDrawerOpen(false);
    onSelectModule(moduleId);
  };

  return (
    <div className="notutorr-mobile-light mobile-edtech-grid flex flex-col h-[100dvh] w-screen overflow-hidden antialiased mobile-touch-surface text-[#0F172A]">
      {/* CRISP WHITE TOP HEADER (Hidden on Mentor & Fullscreen Exam) */}
      {!hideShellHeader && (
        <header className="pt-safe shrink-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xl text-[#0F172A]">
        <div className="flex h-14 items-center justify-between px-4 gap-2">
          {activeModule === 'home' ? (
            <>
              {/* Left: Avatar + Purple PRO pill */}
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    hapticTap('light');
                    setIsProfileDrawerOpen(true);
                  }}
                  aria-label="Open Profile & All Modules"
                  className="sprint-press relative h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] shadow-xs"
                >
                  <img
                    src={profile.avatarUrl || NOTUTORR_LOGO}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
                    }}
                    alt={profile.name || 'Profile'}
                    className="h-full w-full object-cover"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    hapticTap('light');
                    onOpenUpgradePlan();
                  }}
                  className="sprint-press inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] px-3 py-1.5 text-[12px] font-extrabold tracking-wide text-white shadow-[0_4px_12px_rgba(109,40,217,0.3)]"
                >
                  <Zap className="h-3.5 w-3.5 fill-white text-white" />
                  {profile.planName && profile.planName !== 'Free'
                    ? profile.planName.toUpperCase()
                    : 'SUPER'}
                </button>
              </div>

              {/* Right: Gamified Progress, Trophy, Streak Pills */}
              <div className="flex items-center gap-1.5 shrink-0">
                {focusTimerEnabled && isPomodoroRunning && (
                  <button
                    type="button"
                    onClick={() => {
                      hapticTap('light');
                      onOpenPomodoro();
                    }}
                    className="sprint-press inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1.5 text-[11px] font-bold text-[#2563EB] tabular-nums"
                  >
                    <Clock className="h-3 w-3" />
                    {formatTimer(pomodoroSecondsLeft)}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleTabPress('aspirants-performance')}
                  aria-label="My Progress"
                  className="sprint-press flex h-9 w-10 items-center justify-center rounded-full bg-[#F1F5F9] text-[#2563EB]"
                >
                  <BarChart3 className="h-4.5 w-4.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleTabPress('test-series')}
                  aria-label="Leaderboard & Tests"
                  className="sprint-press flex h-9 w-10 items-center justify-center rounded-full bg-[#F1F5F9] text-[#D97706]"
                >
                  <Trophy className="h-4.5 w-4.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleTabPress('habits')}
                  aria-label="Study Streak"
                  className="sprint-press inline-flex h-9 items-center gap-1 rounded-full bg-[#F1F5F9] px-3 text-[13px] font-extrabold text-[#334155] tabular-nums"
                >
                  <Flame className="h-4 w-4 text-[#F97316] fill-[#F97316]" />
                  {profile.currentStreakDays || 1}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => handleTabPress('home')}
                  aria-label="Back to Home"
                  className="sprint-press flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#0F172A]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <h1 className="sprint-heading text-[16.5px] font-extrabold text-[#0F172A] truncate">
                  {moduleTitle}
                </h1>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    hapticTap('light');
                    onOpenSearch();
                  }}
                  aria-label="Search"
                  className="sprint-press flex h-9 w-9 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#334155]"
                >
                  <Search className="h-4.5 w-4.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    hapticTap('light');
                    onOpenNotifications();
                  }}
                  aria-label="Notifications"
                  className="sprint-press relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#334155]"
                >
                  <Bell className="h-4.5 w-4.5" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-white" />
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </header>
      )}

      {/* ANIMATED MAIN VIEWPORT */}
      <main className="relative flex-1 min-h-0 overflow-hidden mobile-edtech-grid">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeModule}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`h-full w-full overflow-x-hidden ${
              isMentorScreen || fullScreenContent
                ? 'overflow-hidden'
                : 'overflow-y-auto mobile-scroll pb-28'
            }`}
          >
            {!hideShellHero && (
              <MobileModuleHero moduleId={activeModule} />
            )}
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* FLOATING TRANSLUCENT WHITE PILL BOTTOM DOCK */}
      {!hideBottomDock && !fullScreenContent && (
        <div className="pb-safe fixed bottom-0 left-0 right-0 z-40 pointer-events-none px-3 pb-2.5">
          <nav className="pointer-events-auto mx-auto max-w-md rounded-[28px] border border-[#E9ECF5] bg-white/92 backdrop-blur-xl px-2 py-1.5 shadow-[0_12px_32px_-8px_rgba(23,38,74,0.16)]">
            <div className="grid grid-cols-5 items-center">
              {BOTTOM_TABS.map((tab) => {
                const Icon = tab.icon;
                const active =
                  tab.id === 'more'
                    ? isProfileDrawerOpen || !isPrimaryDockTab
                    : !isProfileDrawerOpen && activeModule === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabPress(tab.id)}
                    className="sprint-press relative flex flex-col items-center justify-center py-1 gap-0.5"
                  >
                    <span
                      className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                        active ? 'text-[#3567FF]' : 'text-[#77819A]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="mentor-dock-active"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#EEF0FF]"
                        />
                      )}
                      <Icon className="relative z-10 h-5 w-5" strokeWidth={active ? 2 : 1.75} />
                    </span>
                    <span
                      className={`text-[10.5px] leading-none transition-colors ${
                        active ? 'font-bold text-[#3567FF]' : 'font-medium text-[#77819A]'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      )}

      {/* PROFILE & ALL-MODULES DRAWER (SuperKalam Profile Screen style!) */}
      <AnimatePresence>
        {isProfileDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setIsProfileDrawerOpen(false)}
              className="fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="pt-safe pb-safe fixed inset-y-0 left-0 z-50 w-[88vw] max-w-[360px] flex flex-col bg-[#F8FAFC] text-[#0F172A] shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E2E8F0]">
                <h2 className="sprint-heading text-[18px] font-extrabold text-[#0F172A]">
                  Profile &amp; Workspace
                </h2>
                <button
                  type="button"
                  onClick={() => setIsProfileDrawerOpen(false)}
                  aria-label="Close"
                  className="sprint-press flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto mobile-scroll px-4 py-4 space-y-4">
                {/* Profile Card + Purple Join SUPER strip */}
                <div className="overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-white shadow-xs">
                  <button
                    type="button"
                    onClick={() => handlePickFromDrawer('my-profile')}
                    className="sprint-press flex w-full items-center gap-3.5 p-4 text-left"
                  >
                    <img
                      src={profile.avatarUrl || NOTUTORR_LOGO}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
                      }}
                      alt={profile.name || 'Profile'}
                      className="h-14 w-14 rounded-2xl object-cover border border-[#E2E8F0]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="sprint-heading text-[18px] font-extrabold text-[#0F172A] truncate">
                        {profile.name || 'Aspirant'}
                      </p>
                      <p className="text-[13px] font-medium text-[#64748B] inline-flex items-center gap-1">
                        Edit Profile <ChevronRight className="h-3.5 w-3.5" />
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      hapticTap('light');
                      setIsProfileDrawerOpen(false);
                      onOpenUpgradePlan();
                    }}
                    className="sprint-press flex w-full items-center justify-between bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] px-4 py-3 text-white"
                  >
                    <span className="inline-flex items-center gap-2 sprint-heading text-[14.5px] font-bold">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#7C3AED]">
                        <Zap className="h-3.5 w-3.5 fill-[#7C3AED]" />
                      </span>
                      {profile.planName && profile.planName !== 'Free'
                        ? `${profile.planName} Plan Active`
                        : 'Join SUPER / Pro'}
                    </span>
                    <ChevronRight className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* My Progress Shortcut */}
                <button
                  type="button"
                  onClick={() => handlePickFromDrawer('aspirants-performance')}
                  className="sprint-press mobile-card-elevated flex w-full items-center justify-between px-4 py-3.5"
                >
                  <span className="inline-flex items-center gap-3 sprint-heading text-[15px] font-bold text-[#0F172A]">
                    <BarChart3 className="h-5 w-5 text-[#2563EB]" />
                    My Progress
                  </span>
                  <ChevronRight className="h-4.5 w-4.5 text-[#64748B]" />
                </button>

                {/* All Notutorr Modules Grid */}
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#64748B] px-1">
                    ALL NOTUTORR MODULES
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {ALL_MODULES_DRAWER.map((mod) => {
                      const Icon = mod.icon;
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => handlePickFromDrawer(mod.id)}
                          className="sprint-press mobile-card-elevated flex flex-col items-center justify-center gap-1.5 py-3 px-1.5 text-center"
                        >
                          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${mod.bg} ${mod.color}`}>
                            <Icon className="h-4.5 w-4.5" />
                          </div>
                          <span className="text-[11px] font-bold text-[#334155] leading-tight">
                            {mod.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Settings & Support List */}
                <div className="mobile-card-elevated divide-y divide-[#F1F5F9] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => handlePickFromDrawer('settings')}
                    className="sprint-press flex w-full items-center gap-3 px-4 py-3.5 text-left text-[14.5px] font-semibold text-[#0F172A]"
                  >
                    <Settings className="h-4.5 w-4.5 text-[#475569]" />
                    Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePickFromDrawer('help-desk')}
                    className="sprint-press flex w-full items-center gap-3 px-4 py-3.5 text-left text-[14.5px] font-semibold text-[#0F172A]"
                  >
                    <LifeBuoy className="h-4.5 w-4.5 text-[#475569]" />
                    Help &amp; Support
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      hapticTap('medium');
                      setIsProfileDrawerOpen(false);
                      onLogOut();
                    }}
                    className="sprint-press flex w-full items-center gap-3 px-4 py-3.5 text-left text-[14.5px] font-semibold text-[#DC2626]"
                  >
                    <LogOut className="h-4.5 w-4.5 text-[#DC2626]" />
                    Log Out
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
