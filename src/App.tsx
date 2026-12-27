import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Lock, AlertCircle, Clock, ArrowLeft, Users2, Compass } from 'lucide-react';
import { apiClient } from './services/apiClient';
import {
  NavigationModuleId,
  AspirantProfile,
  TodayTask,
  CourseItem,
  NotebookEntry,
  NotificationItem,
  StatusUpdate,
  CartItem,
  HabitItem,
  SkillItem,
  JournalEntry,
} from './types';
import {
  mockProfile,
  initialTasks,
  mockCourses,
  mockNotebookEntries,
  mockNotifications,
  initialStatusUpdates,
  initialCartItems,
  initialHabits,
  initialSkills,
  initialJournalEntries,
} from './data/mockData';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from './assets';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { PlatformBroadcastTicker } from './components/layout/PlatformBroadcastTicker';
import { RightContextualPanel } from './components/layout/RightContextualPanel';
import { WorkspaceCosmicBackdrop } from './components/layout/WorkspaceCosmicBackdrop';
import { MobileAppShell } from './components/mobile/MobileAppShell';
import { MobileSprintHome } from './components/mobile/MobileSprintHome';
import { MobileAuthScreen } from './components/mobile/MobileAuthScreen';
import { MobileMentorView } from './components/mobile/MobileMentorView';
import { MobilePracticeAssessmentView } from './components/mobile/practice/MobilePracticeAssessmentView';
import { MobileProgressView } from './components/mobile/MobileProgressView';
import { MobileProfileView } from './components/mobile/MobileProfileView';
import { AppLaunchIntro } from './components/mobile/AppLaunchIntro';
import { useIsMobileShell } from './components/mobile/useIsMobileShell';
import { GlobalSearchModal } from './components/modals/GlobalSearchModal';
import { PomodoroModal } from './components/modals/PomodoroModal';
import { NotificationsPopover } from './components/modals/NotificationsPopover';
import { ProfileDropdown } from './components/modals/ProfileDropdown';
import { SettingsModal } from './components/modals/SettingsModal';
import { CartDrawer } from './components/modals/CartDrawer';
import { UpgradePlanModal } from './components/modals/UpgradePlanModal';
import { LegalDocsModal } from './components/modals/LegalDocsModal';
import { LogoutModal } from './components/modals/LogoutModal';
import { SoftwareForceUpdateModal } from './components/modals/SoftwareForceUpdateModal';
import { HabitsTrackerModal } from './components/home/HabitsTrackerModal';
import { SkillsManagerModal } from './components/home/SkillsManagerModal';
import { TodaysPlanModal } from './components/home/TodaysPlanModal';
import { PrivateJournalModal } from './components/home/PrivateJournalModal';
import { AdminDashboard } from './components/admin/AdminDashboard';

// Views
import { HomeDashboard } from './components/views/HomeDashboard';
import { StudyPlanView } from './components/views/StudyPlanView';
import { UPSCDownloadsView } from './components/views/study-plan/UPSCDownloadsView';
import { NotebookView } from './components/views/NotebookView';
import { NotutorrCoursesView } from './components/views/NotutorrCoursesView';
import { CurrentAffairsView } from './components/views/CurrentAffairsView';
import { PYQsView } from './components/views/PYQsView';
import { TestSeriesView } from './components/views/TestSeriesView';
import { PerformanceView } from './components/views/PerformanceView';
import { PracticeAssessmentView } from './components/views/PracticeAssessmentView';
import { HelpDeskView } from './components/views/HelpDeskView';
import { AskAITutorView } from './components/views/AskAITutorView';
import { MyProfileView } from './components/views/MyProfileView';
import { SettingsView } from './components/views/SettingsView';
import { HabitTrackerView } from './components/views/HabitTrackerView';
import { SkillMatrixView } from './components/views/SkillMatrixView';
import { PrivateJournalView } from './components/views/PrivateJournalView';
import { StudyVerseModule } from './components/studyverse/StudyVerseModule';
import { FiveAmClubModule } from './components/five-am-club/FiveAmClubModule';
import { PlanAccessGate } from './components/common/PlanAccessGate';
import { courseService } from './services/courseService';
import { CourseStorageService } from './services/courseStorage';
import { notebookStorage } from './services/notebookStorage';
import { myPlanStorage } from './services/myPlanStorage';
import { studentAuthService } from './services/studentAuthService';
import { StudentAuthScreen } from './components/auth/StudentAuthScreen';
import { ExaminationSelectionScreen, ExamSelectionChoice } from './components/auth/ExaminationSelectionScreen';
import { ExamProvider, useExam } from './context/ExamContext';
import { hasPlanAccess, getRequiredPlanForModule, PlanTier } from './services/subscriptionService';
import { adminService, ADMIN_UPDATE_EVENT } from './services/adminService';
import {
  focusTimerApi,
  FOCUS_TIMER_CONFIG_UPDATED_EVENT,
} from './services/focusTimerApi';
import {
  FOCUS_SETTINGS_STORAGE_KEY,
  FocusRuntimeSnapshot,
  computeNextTransition,
  computeSecondsLeft,
  createInitialRuntimeSnapshot,
  getPhaseDurationSeconds,
  loadPersistedRuntime,
  playFocusChime,
  savePersistedRuntime,
  triggerDesktopFocusNotification,
} from './services/focusTimerEngine';
import type {
  FocusSessionRecord,
  FocusTimerAdminConfig,
  FocusTimerDailySummary,
  FocusTimerPreset,
  FocusTimerSettings,
} from './types/focusTimer';

function AppInner({ onNavigateToWebsite }: { onNavigateToWebsite?: () => void } = {}) {
  const { syncFromServerPreferences } = useExam();
  const isMobileShell = useIsMobileShell();
  // Navigation & Shell State
  const [activeModule, setActiveModule] = useState<NavigationModuleId>('home');
  const [selectedItemDetail, setSelectedItemDetail] = useState<string | undefined>(undefined);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [contentWidth, setContentWidth] = useState<'default' | 'wide' | 'full'>('default');

  // Modals & Popovers
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPomodoroModalOpen, setIsPomodoroModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Fixed Account Menu & Shared Interest Modals
  const [isUpgradePlanOpen, setIsUpgradePlanOpen] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<'terms' | 'privacy'>('terms');
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [initialAuth] = useState(() => studentAuthService.checkSession());
  const [isLoggedOut, setIsLoggedOut] = useState(!initialAuth.valid);
  const [showColdLaunchIntro, setShowColdLaunchIntro] = useState(
    () => initialAuth.valid && isMobileShell
  );
  const [mobileKeyboardOpen, setMobileKeyboardOpen] = useState(false);
  const [mobileExamFullScreen, setMobileExamFullScreen] = useState(false);
  const [expiredByInactivity, setExpiredByInactivity] = useState(initialAuth.expiredByInactivity);
  const [isAdminPortalOpen, setIsAdminPortalOpen] = useState(false);
  const [activeInterestModal, setActiveInterestModal] = useState<
    'habits' | 'skills' | 'journal' | 'plan' | null
  >(null);

  // App Data States
  const [profile, setProfile] = useState<AspirantProfile>(() => {
    const saved = localStorage.getItem('notutorr_user_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return mockProfile;
  });
  const [tasks, setTasks] = useState<TodayTask[]>(initialTasks);
  const [courses, setCourses] = useState<CourseItem[]>(mockCourses);
  const [notebookEntries, setNotebookEntries] = useState<NotebookEntry[]>(mockNotebookEntries);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    let savedReadSet = new Set<string>();
    try {
      const raw = localStorage.getItem('notutorr_read_notification_ids');
      if (raw) savedReadSet = new Set(JSON.parse(raw));
    } catch {}
    const push = adminService.getPushNotifications().filter((p) => p.isActive);
    return push.map((p) => ({
      id: p.id,
      title: p.title,
      message: p.message,
      timestamp: new Date(p.createdAt).toLocaleDateString(),
      read: savedReadSet.has(p.id),
      category: (p.category as any) || 'announcement',
      targetModule: (p.actionUrl as any) || 'home',
    }));
  });
  const [statusUpdates, setStatusUpdates] = useState<StatusUpdate[]>(() => {
    let savedViewedSet = new Set<string>();
    try {
      const raw = localStorage.getItem('notutorr_viewed_status_ids');
      if (raw) savedViewedSet = new Set(JSON.parse(raw));
    } catch {}
    return adminService.getStatusUpdates().map((s) => ({
      ...s,
      viewed: Boolean(s.viewed || savedViewedSet.has(s.id)),
    }));
  });
  const [cartItems, setCartItems] = useState<CartItem[]>(initialCartItems);

  // Shared Student Records (Used by both Home shortcuts & Profile Menu)
  const [habits, setHabits] = useState<HabitItem[]>(() => {
    const saved = localStorage.getItem('notutorr_user_habits');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return initialHabits;
  });

  const [skills, setSkills] = useState<SkillItem[]>(() => {
    const saved = localStorage.getItem('notutorr_user_skills');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return initialSkills;
  });

  const [journalEntries, setJournalEntries] = useState<Record<string, JournalEntry>>(() => {
    const saved = localStorage.getItem('notutorr_user_journal');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return initialJournalEntries;
  });

  // Hydrate Courses, Student Notebooks & Active Study Plan from Supabase backend on startup (when signed in)
  useEffect(() => {
    if (isLoggedOut) return;
    CourseStorageService.hydrateFromBackend();
    notebookStorage.hydrateFromBackend();
    myPlanStorage.hydrateFromBackend();
    studentAuthService.refreshProfile().then((fresh) => {
      if (fresh) {
        setProfile(fresh);
        syncFromServerPreferences(fresh.examPreferences, fresh.targetExam);
      }
    });
  }, [isLoggedOut]);

  // Track user activity & enforce 7-day inactivity auto-logout
  useEffect(() => {
    if (isLoggedOut) return;
    studentAuthService.touchActivity();
    const onActivity = () => studentAuthService.touchActivity();
    window.addEventListener('mousedown', onActivity, { passive: true });
    window.addEventListener('keydown', onActivity, { passive: true });
    window.addEventListener('focus', onActivity, { passive: true });

    const onSessionInvalid = () => {
      studentAuthService.logout();
      setExpiredByInactivity(false);
      setIsLoggedOut(true);
    };

    const interval = setInterval(() => {
      const check = studentAuthService.checkSession();
      if (!check.valid) {
        setExpiredByInactivity(check.expiredByInactivity);
        setIsLoggedOut(true);
      }
    }, 60_000);

    window.addEventListener('notutorr:student_auth_invalid', onSessionInvalid);
    return () => {
      window.removeEventListener('mousedown', onActivity);
      window.removeEventListener('keydown', onActivity);
      window.removeEventListener('focus', onActivity);
      window.removeEventListener('notutorr:student_auth_invalid', onSessionInvalid);
      clearInterval(interval);
    };
  }, [isLoggedOut]);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('notutorr_user_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('notutorr_user_skills', JSON.stringify(skills));
  }, [skills]);

  useEffect(() => {
    localStorage.setItem('notutorr_user_journal', JSON.stringify(journalEntries));
  }, [journalEntries]);

  // Listen for candidate registration / active session profile updates
  useEffect(() => {
    const handleProfileUpdate = () => {
      try {
        const saved = localStorage.getItem('notutorr_user_profile');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.name) {
            setProfile(parsed);
          }
        }
      } catch (e) {}
    };
    window.addEventListener('notutorr:profile_updated', handleProfileUpdate);
    window.addEventListener('storage', handleProfileUpdate);
    return () => {
      window.removeEventListener('notutorr:profile_updated', handleProfileUpdate);
      window.removeEventListener('storage', handleProfileUpdate);
    };
  }, []);

  // Sync admin platform config & live SSE/online updates across Web App & Desktop Software
  const [, setPlanLockRevision] = useState(0);
  useEffect(() => {
    adminService.syncFromBackend().catch(() => {});
    const stopLiveSync = adminService.startLiveSync();

    const handleOnlineSync = () => {
      adminService.hydrateFromServer(true).catch(() => {});
      if (!isLoggedOut) {
        CourseStorageService.hydrateFromBackend().catch(() => {});
        notebookStorage.hydrateFromBackend().catch(() => {});
        myPlanStorage.hydrateFromBackend().catch(() => {});
        studentAuthService.refreshProfile().catch(() => {});
      }
      window.dispatchEvent(new Event('notutorr:website_updated'));
    };

    const onAdminUpdate = () => {
      setPlanLockRevision((v) => v + 1);
      if (!isLoggedOut) {
        CourseStorageService.hydrateFromBackend().catch(() => {});
        myPlanStorage.hydrateFromBackend().catch(() => {});
      }
    };

    window.addEventListener(ADMIN_UPDATE_EVENT, onAdminUpdate);
    window.addEventListener('online', handleOnlineSync);
    return () => {
      stopLiveSync();
      window.removeEventListener(ADMIN_UPDATE_EVENT, onAdminUpdate);
      window.removeEventListener('online', handleOnlineSync);
    };
  }, [isLoggedOut]);

  // Customizable Deep Focus Timer State (wall-clock timestamp accurate in background tabs)
  const [focusAdminConfig, setFocusAdminConfig] = useState<FocusTimerAdminConfig>({
    id: 'default',
    isEnabled: true,
    allowStudentCustomization: true,
    defaultSettings: {
      studyHours: 0,
      studyMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      sessionsBeforeLongBreak: 4,
      totalSessions: 4,
      isIndefinite: false,
      autoTransition: true,
      soundEnabled: true,
      browserNotificationsEnabled: false,
      activePresetId: 'preset-25-5',
    },
    durationLimits: {
      minStudyMinutes: 1,
      maxStudyMinutes: 359,
      minShortBreakMinutes: 1,
      maxShortBreakMinutes: 30,
      minLongBreakMinutes: 1,
      maxLongBreakMinutes: 60,
    },
    presets: [
      {
        id: 'preset-25-5',
        label: '25 min Study / 5 min Break',
        studyMinutes: 25,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        sessionsBeforeLongBreak: 4,
        isPublished: true,
        isSystemDefault: true,
      },
      {
        id: 'preset-50-10',
        label: '50 min Study / 10 min Break',
        studyMinutes: 50,
        shortBreakMinutes: 10,
        longBreakMinutes: 20,
        sessionsBeforeLongBreak: 4,
        isPublished: true,
        isSystemDefault: true,
      },
      {
        id: 'preset-90-15',
        label: '90 min Study / 15 min Break',
        studyMinutes: 90,
        shortBreakMinutes: 15,
        longBreakMinutes: 30,
        sessionsBeforeLongBreak: 3,
        isPublished: true,
        isSystemDefault: true,
      },
    ],
    updatedAt: '',
  });

  const [focusSettings, setFocusSettings] = useState<FocusTimerSettings>(() => {
    try {
      const saved = localStorage.getItem(FOCUS_SETTINGS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      studyHours: 0,
      studyMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      sessionsBeforeLongBreak: 4,
      totalSessions: 4,
      isIndefinite: false,
      autoTransition: true,
      soundEnabled: true,
      browserNotificationsEnabled: false,
      activePresetId: 'preset-25-5',
    };
  });

  const [focusRuntime, setFocusRuntime] = useState<FocusRuntimeSnapshot>(() =>
    loadPersistedRuntime(focusSettings)
  );
  const [focusSecondsLeft, setFocusSecondsLeft] = useState<number>(() =>
    computeSecondsLeft(focusRuntime)
  );
  const [focusSummary, setFocusSummary] = useState<FocusTimerDailySummary>({
    todayFocusedSeconds: 0,
    todayCompletedSessions: 0,
    todayBreaksTaken: 0,
    totalFocusedSeconds: 0,
    totalCompletedSessions: 0,
    totalBreaksTaken: 0,
  });
  const [focusHistory, setFocusHistory] = useState<FocusSessionRecord[]>([]);
  const [focusCompletionBanner, setFocusCompletionBanner] = useState<string | null>(null);
  const focusRuntimeRef = useRef<FocusRuntimeSnapshot>(focusRuntime);
  const focusSettingsRef = useRef<FocusTimerSettings>(focusSettings);
  const completingPhaseRef = useRef(false);

  useEffect(() => {
    focusRuntimeRef.current = focusRuntime;
    savePersistedRuntime(focusRuntime);
    setFocusSecondsLeft(computeSecondsLeft(focusRuntime));
  }, [focusRuntime]);

  useEffect(() => {
    focusSettingsRef.current = focusSettings;
    try {
      localStorage.setItem(FOCUS_SETTINGS_STORAGE_KEY, JSON.stringify(focusSettings));
    } catch {}
  }, [focusSettings]);

  // Sync Focus Timer admin rules, user settings, and daily study history from backend
  useEffect(() => {
    if (isLoggedOut) return;
    let active = true;
    const loadFocusRuntime = () => {
      focusTimerApi.getStudentRuntime().then((payload) => {
        if (!active || !payload) return;
        setFocusAdminConfig(payload.adminConfig);
        setFocusSettings(payload.userSettings);
        setFocusSummary(payload.summary);
        setFocusHistory(payload.recentHistory);

        // If timer is idle and untouched, keep remaining duration synced with user settings
        const cur = focusRuntimeRef.current;
        if (!cur.isRunning && !cur.hasStartedCurrentPhase && cur.phase === 'study') {
          const fresh = createInitialRuntimeSnapshot(payload.userSettings);
          setFocusRuntime(fresh);
        }
      });
    };
    loadFocusRuntime();
    window.addEventListener(FOCUS_TIMER_CONFIG_UPDATED_EVENT, loadFocusRuntime);
    window.addEventListener(ADMIN_UPDATE_EVENT, loadFocusRuntime);
    return () => {
      active = false;
      window.removeEventListener(FOCUS_TIMER_CONFIG_UPDATED_EVENT, loadFocusRuntime);
      window.removeEventListener(ADMIN_UPDATE_EVENT, loadFocusRuntime);
    };
  }, [isLoggedOut]);

  const finalizeAndAdvancePhase = async (
    snapshot: FocusRuntimeSnapshot,
    wasCompletedNaturally: boolean
  ) => {
    if (completingPhaseRef.current) return;
    completingPhaseRef.current = true;
    try {
      const cfg = focusSettingsRef.current;
      const nowIso = new Date().toISOString();
      const totalSec = Math.round(snapshot.sessionDurationMs / 1000);
      const remainingSec = wasCompletedNaturally ? 0 : computeSecondsLeft(snapshot);
      const actualSec = wasCompletedNaturally
        ? totalSec
        : Math.max(0, totalSec - remainingSec);

      if (wasCompletedNaturally) {
        if (cfg.soundEnabled) playFocusChime();
        const phaseLabel =
          snapshot.phase === 'study'
            ? 'Study Session Complete!'
            : snapshot.phase === 'long_break'
              ? 'Long Break Complete!'
              : 'Short Break Complete!';
        if (cfg.browserNotificationsEnabled) {
          triggerDesktopFocusNotification(
            phaseLabel,
            snapshot.phase === 'study'
              ? 'Great work! Time for your scheduled break.'
              : 'Ready for the next Deep Focus session.'
          );
        }
      }

      if (wasCompletedNaturally || (snapshot.hasStartedCurrentPhase && actualSec >= 5)) {
        const recorded = await focusTimerApi.recordSession({
          sessionType: snapshot.phase,
          startedAt: snapshot.startedAtIso || nowIso,
          endedAt: nowIso,
          actualFocusedSeconds: actualSec,
          completionStatus: wasCompletedNaturally ? 'completed' : 'skipped',
        });
        if (recorded) {
          setFocusSummary(recorded.summary);
          setFocusHistory(recorded.recentHistory);
        }
      }

      const { next, cycleSeriesFinished } = computeNextTransition(snapshot, cfg, {
        autoStart: cfg.autoTransition,
        wasCompletedNaturally,
      });
      setFocusRuntime(next);

      if (wasCompletedNaturally) {
        const msg = cycleSeriesFinished
          ? `All ${cfg.totalSessions} study cycles completed!`
          : next.phase === 'long_break'
            ? 'Study completed — Long Break ready'
            : next.phase === 'short_break'
              ? 'Study completed — Short Break ready'
              : 'Break finished — Next study session ready';
        setFocusCompletionBanner(msg);
        setTimeout(() => setFocusCompletionBanner(null), 6000);
      }
    } finally {
      completingPhaseRef.current = false;
    }
  };

  // Wall-clock timestamp countdown loop + background tab recovery
  useEffect(() => {
    const syncTick = () => {
      const cur = focusRuntimeRef.current;
      if (!cur.isRunning || !cur.targetEndAtMs) {
        setFocusSecondsLeft(computeSecondsLeft(cur));
        return;
      }
      const leftMs = cur.targetEndAtMs - Date.now();
      if (leftMs <= 0) {
        setFocusSecondsLeft(0);
        finalizeAndAdvancePhase(cur, true);
      } else {
        setFocusSecondsLeft(Math.ceil(leftMs / 1000));
      }
    };

    syncTick();
    const id = window.setInterval(syncTick, 250);
    const onWake = () => syncTick();
    document.addEventListener('visibilitychange', onWake);
    window.addEventListener('focus', onWake);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onWake);
      window.removeEventListener('focus', onWake);
    };
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in input or textarea
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      // Cmd+K or Ctrl+K -> Search
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }

      // Cmd+\ or Ctrl+\ -> Collapse Sidebar
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        setSidebarCollapsed((prev) => !prev);
      }

      // Ctrl+Shift+A -> Toggle Academy Admin Dashboard
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setIsAdminPortalOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // When switching to Notebook, auto-hide right panel to give full distraction-free focus
  const handleSelectModule = (id: NavigationModuleId) => {
    setActiveModule(id);
    setSelectedItemDetail(undefined);
    if (id === 'notebook') {
      setIsRightPanelOpen(false);
    }
  };

  const handleNavigateWithDetail = (moduleId: NavigationModuleId, detail?: string) => {
    setActiveModule(moduleId);
    setSelectedItemDetail(detail);
    if (moduleId === 'notebook') {
      setIsRightPanelOpen(false);
    }
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleAddTask = (newTask: Omit<TodayTask, 'id' | 'completed'>) => {
    const task: TodayTask = {
      ...newTask,
      id: `task-${Date.now()}`,
      completed: false,
    };
    setTasks((prev) => [task, ...prev]);
  };

  // Shared Habit Handlers
  const handleToggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === id) {
          const willComplete = !h.completedToday;
          return {
            ...h,
            completedToday: willComplete,
            streak: willComplete ? h.streak + 1 : Math.max(0, h.streak - 1),
          };
        }
        return h;
      })
    );
  };

  const handleAddHabit = (newH: Omit<HabitItem, 'id' | 'streak' | 'completedToday'>) => {
    const created: HabitItem = {
      ...newH,
      id: `h-${Date.now()}`,
      streak: 1,
      completedToday: false,
    };
    setHabits((prev) => [...prev, created]);
  };

  const handleEditHabit = (id: string, updated: Partial<HabitItem>) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...updated } : h)));
  };

  const handleDeleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  // Shared Skill Handlers
  const handleAddSkill = (newS: Omit<SkillItem, 'id'>) => {
    const created: SkillItem = {
      ...newS,
      id: `sk-${Date.now()}`,
    };
    setSkills((prev) => [...prev, created]);
  };

  const handleEditSkill = (id: string, updated: Partial<SkillItem>) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, ...updated } : s)));
  };

  const handleDeleteSkill = (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
  };

  // Shared Journal Handler
  const handleSaveJournalEntry = (date: string, entry: JournalEntry) => {
    setJournalEntries((prev) => ({
      ...prev,
      [date]: entry,
    }));
  };

  // Profile Update Handlers
  const handleUpdateProfile = (updated: Partial<AspirantProfile>) => {
    const next = { ...profile, ...updated };
    setProfile(next);
    try {
      localStorage.setItem('notutorr_user_profile', JSON.stringify(next));
    } catch (e) {}
    const payload = { ...next, id: next.aspirantId };
    apiClient
      .put<{ success?: boolean; student?: any }>('/student/profile', payload)
      .then((res) => {
        if (res?.success && res?.student) {
          const synced: AspirantProfile = {
            ...next,
            registrationCode: res.student.registrationCode || res.student.uniqueUserCode || next.registrationCode,
          };
          setProfile(synced);
          try {
            localStorage.setItem('notutorr_user_profile', JSON.stringify(synced));
          } catch (e) {}
        }
      })
      .catch(() => {});
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
      const studentToken = window.localStorage.getItem('notutorr_student_token');
      fetch('https://www.notutorr.com/api/student/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(studentToken ? { Authorization: `Bearer ${studentToken}` } : {}),
        },
        body: JSON.stringify(payload),
      }).catch(() => {});
    }
  };

  const handleUpgradePlan = (newPlan: string) => {
    handleUpdateProfile({ planName: newPlan });
  };

  useEffect(() => {
    const openUpgrade = () => setIsUpgradePlanOpen(true);
    window.addEventListener('notutorr:open_upgrade_plan', openUpgrade);
    return () => window.removeEventListener('notutorr:open_upgrade_plan', openUpgrade);
  }, []);

  // Logout Handlers
  const handleConfirmLogout = () => {
    studentAuthService.logout();
    setExpiredByInactivity(false);
    setIsLogoutModalOpen(false);
    setIsLoggedOut(true);
  };

  const handleAuthenticated = (authProfile: AspirantProfile) => {
    setProfile(authProfile);
    syncFromServerPreferences(authProfile.examPreferences, authProfile.targetExam);
    setActiveModule('home');
    setExpiredByInactivity(false);
    setIsLoggedOut(false);
  };

  // Forced password update state (after Forgot Password recovery login)
  const [forcedPwd, setForcedPwd] = useState('');
  const [forcedPwdConfirm, setForcedPwdConfirm] = useState('');
  const [forcedPwdError, setForcedPwdError] = useState<string | null>(null);
  const [forcedPwdSaving, setForcedPwdSaving] = useState(false);

  const handleForcedPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForcedPwdError(null);
    if (forcedPwd.length < 6) {
      setForcedPwdError('New password must be at least 6 characters.');
      return;
    }
    if (forcedPwd !== forcedPwdConfirm) {
      setForcedPwdError('Passwords do not match.');
      return;
    }
    setForcedPwdSaving(true);
    try {
      await studentAuthService.changePassword({ newPassword: forcedPwd });
      setForcedPwd('');
      setForcedPwdConfirm('');
      setProfile((prev) => ({ ...prev, mustChangePassword: false }));
    } catch (err: any) {
      setForcedPwdError(err?.message || 'Unable to update password.');
    } finally {
      setForcedPwdSaving(false);
    }
  };

  const handleToggleContentWidth = () => {
    setContentWidth((prev) => {
      if (prev === 'default') return 'wide';
      if (prev === 'wide') return 'full';
      return 'default';
    });
  };

  const handleStartOrResumeFocus = () => {
    setFocusRuntime((prev) => {
      const baseMs =
        prev.remainingMs > 0
          ? prev.remainingMs
          : getPhaseDurationSeconds(prev.phase, focusSettings) * 1000;
      const now = Date.now();
      return {
        ...prev,
        isRunning: true,
        hasStartedCurrentPhase: true,
        startedAtIso: prev.startedAtIso || new Date(now).toISOString(),
        remainingMs: baseMs,
        targetEndAtMs: now + baseMs,
      };
    });
  };

  const handlePauseFocus = () => {
    setFocusRuntime((prev) => {
      const rem = prev.targetEndAtMs ? Math.max(0, prev.targetEndAtMs - Date.now()) : prev.remainingMs;
      return {
        ...prev,
        isRunning: false,
        targetEndAtMs: null,
        remainingMs: rem,
      };
    });
  };

  const handleResetFocusCurrent = () => {
    setFocusRuntime((prev) => {
      const fullMs = getPhaseDurationSeconds(prev.phase, focusSettings) * 1000;
      return {
        ...prev,
        isRunning: false,
        hasStartedCurrentPhase: false,
        startedAtIso: null,
        targetEndAtMs: null,
        remainingMs: fullMs,
        sessionDurationMs: fullMs,
      };
    });
  };

  const handleSkipFocusSession = () => {
    finalizeAndAdvancePhase(focusRuntimeRef.current, false);
  };

  const handleApplyFocusPreset = async (preset: FocusTimerPreset) => {
    if (!focusAdminConfig.allowStudentCustomization || focusRuntime.isRunning) return;
    const nextSettings: FocusTimerSettings = {
      ...focusSettings,
      studyHours: Math.floor(preset.studyMinutes / 60),
      studyMinutes: preset.studyMinutes % 60,
      shortBreakMinutes: preset.shortBreakMinutes,
      longBreakMinutes: preset.longBreakMinutes,
      sessionsBeforeLongBreak: preset.sessionsBeforeLongBreak,
      activePresetId: preset.id,
    };
    setFocusSettings(nextSettings);
    setFocusRuntime(createInitialRuntimeSnapshot(nextSettings));
    try {
      const saved = await focusTimerApi.saveStudentSettings(nextSettings);
      if (saved) setFocusSettings(saved);
    } catch {
      // keep local custom state if offline
    }
  };

  const handleSaveFocusSettings = async (nextSettings: FocusTimerSettings) => {
    const saved = await focusTimerApi.saveStudentSettings(nextSettings);
    const effective = saved || nextSettings;
    setFocusSettings(effective);
    setFocusRuntime((prev) => {
      if (prev.isRunning) return prev;
      return createInitialRuntimeSnapshot(effective);
    });
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      try {
        localStorage.setItem(
          'notutorr_read_notification_ids',
          JSON.stringify(next.map((n) => n.id))
        );
      } catch {}
      return next;
    });
  };

  const handleMarkStatusAsViewed = (id: string) => {
    setStatusUpdates((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, viewed: true } : s));
      try {
        localStorage.setItem(
          'notutorr_viewed_status_ids',
          JSON.stringify(next.filter((s) => s.viewed).map((s) => s.id))
        );
      } catch {}
      return next;
    });
  };

  const handleAddStatusUpdate = (
    newStatus: Omit<StatusUpdate, 'id' | 'likesCount' | 'viewed'>
  ) => {
    const created = adminService.addStatusUpdate(newStatus);
    setStatusUpdates((prev) => [created, ...prev]);
  };

  useEffect(() => {
    const syncNotifs = () => {
      let persistedRead = new Set<string>();
      let persistedViewed = new Set<string>();
      try {
        const rawRead = localStorage.getItem('notutorr_read_notification_ids');
        if (rawRead) persistedRead = new Set(JSON.parse(rawRead));
        const rawViewed = localStorage.getItem('notutorr_viewed_status_ids');
        if (rawViewed) persistedViewed = new Set(JSON.parse(rawViewed));
      } catch {}

      const push = adminService.getPushNotifications().filter((p) => p.isActive);
      setNotifications((prev) => {
        const readSet = new Set([
          ...persistedRead,
          ...prev.filter((n) => n.read).map((n) => n.id),
        ]);
        return push.map((p) => ({
          id: p.id,
          title: p.title,
          message: p.message,
          timestamp: new Date(p.createdAt).toLocaleDateString(),
          read: readSet.has(p.id),
          category: (p.category as any) || 'announcement',
          targetModule: (p.actionUrl as any) || 'home',
        }));
      });

      setStatusUpdates((prev) => {
        const viewedSet = new Set([
          ...persistedViewed,
          ...prev.filter((s) => s.viewed).map((s) => s.id),
        ]);
        return adminService.getStatusUpdates().map((s) => ({
          ...s,
          viewed: Boolean(s.viewed || viewedSet.has(s.id)),
        }));
      });
    };

    syncNotifs();
    const stopLiveSync = adminService.startLiveSync();
    adminService.hydrateFromServer().then(syncNotifs).catch(() => {});
    window.addEventListener(ADMIN_UPDATE_EVENT, syncNotifs);
    return () => {
      window.removeEventListener(ADMIN_UPDATE_EVENT, syncNotifs);
      stopLiveSync();
    };
  }, []);

  const handleAddToCart = (item: CartItem) => {
    setCartItems((prev) => {
      if (prev.some((c) => c.courseId === item.courseId)) return prev;
      return [...prev, item];
    });
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleCheckoutSuccess = (enrolledCourseIds: string[]) => {
    courseService.enrollMultipleCourses(enrolledCourseIds);
    setCartItems([]);
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;
  const unviewedStatusCount = statusUpdates.filter((s) => !s.viewed).length;
  const hasUnviewedStatusUpdates = unviewedStatusCount > 0;

  const getModuleTitle = (mod: NavigationModuleId): string => {
    switch (mod) {
      case 'home':
        return 'Home';
      case 'study-plan':
        return 'Study Plan';
      case 'upsc-downloads':
        return 'Notutorr Digital Library';
      case 'notebook':
        return 'Notebook';
      case 'notutorr-courses':
        return 'Learning Space';
      case 'current-affairs':
        return 'Current Affairs';
      case 'pyqs':
        return 'PYQs';
      case 'test-series':
        return 'Test Series';
      case 'aspirants-performance':
        return 'Aspirants Performance';
      case 'practice-assessment':
        return 'Practice & Assessment';
      case 'group-discussions':
        return 'Officers Space';
      case 'studyverse':
      case 'the-5am-club':
        return 'StudyVerse';
      case 'help-desk':
        return 'Help Desk';
      case 'ask-ai-tutor':
        return 'Notutorr Mentor';
      case 'my-profile':
        return 'My Profile';
      case 'settings':
        return 'Settings';
      case 'habits':
        return 'Habit Tracker';
      case 'skills':
        return 'Skill Matrix';
      case 'journal':
        return 'Private Journal';
      default:
        return 'Workspace';
    }
  };

  // Content width classes
  const getContentContainerClass = () => {
    if (activeModule === 'notebook' || activeModule === 'studyverse' || activeModule === 'the-5am-club') {
      return 'w-full h-full';
    }
    if (activeModule === 'home') {
      return 'w-full h-full max-w-5xl mx-auto flex flex-col overflow-hidden px-4 sm:px-6';
    }
    if (activeModule === 'help-desk') {
      return 'w-full h-full max-w-7xl mx-auto flex flex-col overflow-hidden';
    }
    if (activeModule === 'habits') {
      return 'w-full max-w-4xl mx-auto';
    }
    if (activeModule === 'skills') {
      return 'w-full max-w-6xl mx-auto';
    }
    if (activeModule === 'journal') {
      return 'w-full h-full flex flex-col overflow-hidden';
    }
    if (
      activeModule === 'study-plan' ||
      activeModule === 'upsc-downloads' ||
      activeModule === 'notutorr-courses' ||
      activeModule === 'practice-assessment' ||
      activeModule === 'group-discussions' ||
      activeModule === 'aspirants-performance'
    ) {
      return 'w-full max-w-7xl mx-auto';
    }
    if (contentWidth === 'full') {
      return 'w-full max-w-none';
    }
    if (contentWidth === 'wide') {
      return 'max-w-7xl mx-auto w-full';
    }
    return 'max-w-6xl mx-auto w-full';
  };

  const [examOnboardSaving, setExamOnboardSaving] = useState(false);
  const [examOnboardError, setExamOnboardError] = useState<string | null>(null);

  if (isLoggedOut) {
    if (isMobileShell) {
      return (
        <MobileAuthScreen
          expiredByInactivity={expiredByInactivity}
          onAuthenticated={handleAuthenticated}
        />
      );
    }
    return (
      <StudentAuthScreen
        expiredByInactivity={expiredByInactivity}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  if (profile.needsExamSelection) {
    const handleFinishFirstLoginExam = async (choice: ExamSelectionChoice) => {
      setExamOnboardSaving(true);
      setExamOnboardError(null);
      try {
        const updated = await studentAuthService.updateExamPreference(choice.examId);
        const nextProfile: AspirantProfile = updated || {
          ...profile,
          targetExam: choice.shortCode,
          needsExamSelection: false,
          examPreferences: {
            activeExam: choice.examId,
            prepMode: 'single',
            enrolledExams: [choice.examId],
          },
        };
        setProfile(nextProfile);
        syncFromServerPreferences(nextProfile.examPreferences, nextProfile.targetExam);
      } catch (err: any) {
        setExamOnboardError(err?.message || 'Unable to save examination selection.');
      } finally {
        setExamOnboardSaving(false);
      }
    };

    return (
      <ExaminationSelectionScreen
        candidateName={profile.name}
        title="Choose Your Target Examination"
        subtitle="Select ONE examination track to initialize your personalized Learning Space, Study Plan, Current Affairs, and Practice modules."
        isLoading={examOnboardSaving}
        errorMsg={examOnboardError}
        continueLabel="Continue to Study Space"
        backLabel="Sign Out"
        onBack={() => handleConfirmLogout()}
        onContinue={handleFinishFirstLoginExam}
      />
    );
  }

  const renderActiveModuleViews = () => (
    <>
      {/* Dynamic Views for All 12 Sidebar Modules */}
      {activeModule === 'home' &&
        (isMobileShell ? (
          <MobileSprintHome
            profile={profile}
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onSelectModule={handleSelectModule}
            onOpenPomodoro={() => setIsPomodoroModalOpen(true)}
            onOpenPlan={() => setActiveInterestModal('plan')}
            onOpenUpgradePlan={() => setIsUpgradePlanOpen(true)}
          />
        ) : (
          <HomeDashboard
            profile={profile}
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onNavigate={handleNavigateWithDetail}
            onOpenHabits={() => handleSelectModule('habits')}
            onOpenSkills={() => handleSelectModule('skills')}
            onOpenJournal={() => handleSelectModule('journal')}
            onOpenPlan={() => setActiveInterestModal('plan')}
          />
        ))}

              {activeModule === 'study-plan' && (
                <StudyPlanView
                  tasks={tasks}
                  onToggleTask={handleToggleTask}
                  onAddTask={handleAddTask}
                  onOpenPomodoro={() => setIsPomodoroModalOpen(true)}
                />
              )}

              {activeModule === 'upsc-downloads' && <UPSCDownloadsView />}

              {activeModule === 'notebook' && (
                <NotebookView
                  entries={notebookEntries}
                  selectedNoteId={selectedItemDetail}
                  onOpenUpgradeModal={() => setIsUpgradePlanOpen(true)}
                />
              )}

              {activeModule === 'notutorr-courses' && (
                <NotutorrCoursesView
                  userPlan={profile.planName}
                  onOpenUpgradePlan={() => setIsUpgradePlanOpen(true)}
                  onInstantUnlock={(tier) => handleUpgradePlan(tier)}
                />
              )}

              {activeModule === 'current-affairs' && <CurrentAffairsView />}

              {activeModule === 'pyqs' && <PYQsView />}

              {activeModule === 'test-series' && (
                hasPlanAccess(profile.planName, 'Pro') ? (
                  <TestSeriesView />
                ) : (
                  <PlanAccessGate
                    moduleName="Test Series Simulator"
                    requiredPlan="Pro"
                    currentPlan={profile.planName}
                    onOpenUpgradeModal={() => setIsUpgradePlanOpen(true)}
                    onInstantUnlock={(tier) => handleUpgradePlan(tier)}
                    headline="Test Series Simulator is Unlocked on Pro Plan (₹249)"
                    subheadline="Real examination simulator for UPSC CSE. Includes 120-minute timed Prelims with negative marking and 3-hour Mains with 20-minute answer sheet upload & AI evaluation."
                    featureBenefits={[
                      '120-min Prelims Real Exam Simulator with negative marking (-0.66)',
                      '3-Hour Mains Exam Simulator with 20-min Camera Answer Sheet Upload',
                      '6-Parameter AI Paper Valuation & Detailed Score Report Card',
                      'Complete Learning Space study material across all 19 subjects',
                      'Topic-wise PYQs with model explanations & MCQ test engines',
                    ]}
                  />
                )
              )}

              {activeModule === 'aspirants-performance' &&
                (isMobileShell ? (
                  <MobileProgressView
                    profile={profile}
                    tasks={tasks}
                    onSelectModule={handleSelectModule}
                  />
                ) : (
                  <PerformanceView />
                ))}

              {activeModule === 'practice-assessment' &&
                (isMobileShell ? (
                  <MobilePracticeAssessmentView
                    profile={profile}
                    onFullScreenChange={setMobileExamFullScreen}
                  />
                ) : (
                  <PracticeAssessmentView
                    profile={profile}
                    onGoHome={() => handleSelectModule('home')}
                  />
                ))}

              {(activeModule === 'studyverse' || activeModule === 'the-5am-club') && (
                false ? (
                  <StudyVerseModule
                    studentName={profile.name}
                    studentId={profile.id}
                    activeExamId={profile.examPreferences?.activeExam || 'UPSC'}
                    stateName={profile.state || ''}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-4 sm:p-6 select-none animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl bg-[#141B26]/92 backdrop-blur-md border border-[#293A52] shadow-2xl p-7 sm:p-8 text-center space-y-5">
                      <div className="mx-auto w-14 h-14 rounded-2xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-[#3294FF] shadow-lg shadow-blue-950/40">
                        <Compass className="w-7 h-7" />
                      </div>

                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Coming Soon · Not Accessible</span>
                      </div>

                      <div className="space-y-2">
                        <h2 className="text-xl sm:text-2xl font-bold text-[#F4F7FC] tracking-tight">
                          StudyVerse is Coming Soon
                        </h2>
                        <p className="text-xs sm:text-sm text-[#A6B1C2] leading-relaxed">
                          We are preparing Notutorr StudyVerse—India&apos;s virtual reading community with IST study rooms, live group chat, focus timers, and progress tracking—to release in the next version alongside Officers Space. This module is currently unavailable.
                        </p>
                      </div>

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => handleSelectModule('home')}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold shadow-md shadow-blue-500/25 transition-all cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Back to Home</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              )}

              {activeModule === 'group-discussions' && (
                <div className="w-full h-full flex items-center justify-center p-4 sm:p-6 select-none animate-in fade-in duration-200">
                  <div className="w-full max-w-lg rounded-2xl bg-[#141B26]/92 backdrop-blur-md border border-[#293A52] shadow-2xl p-7 sm:p-8 text-center space-y-5">
                    <div className="mx-auto w-14 h-14 rounded-2xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-[#3294FF] shadow-lg shadow-blue-950/40">
                      <Users2 className="w-7 h-7" />
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Coming Soon · Not Accessible</span>
                    </div>

                    <div className="space-y-2">
                      <h2 className="text-xl sm:text-2xl font-bold text-[#F4F7FC] tracking-tight">
                        Officers Space is Coming Soon
                      </h2>
                      <p className="text-xs sm:text-sm text-[#A6B1C2] leading-relaxed">
                        We are carefully preparing Officers Space—peer debate chambers, Officer Charter rooms, and civil services aspirant discussions—to launch soon. This module is currently unavailable.
                      </p>
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => handleSelectModule('home')}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold shadow-md shadow-blue-500/25 transition-all cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Home</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeModule === 'help-desk' && <HelpDeskView />}

              {activeModule === 'ask-ai-tutor' &&
                (isMobileShell ? (
                  <MobileMentorView
                    profile={profile}
                    onSelectModule={handleSelectModule}
                    onOpenProfile={() => handleSelectModule('my-profile')}
                    onKeyboardVisibilityChange={setMobileKeyboardOpen}
                  />
                ) : (
                  <AskAITutorView />
                ))}

              {activeModule === 'my-profile' &&
                (isMobileShell ? (
                  <MobileProfileView
                    profile={profile}
                    onSelectModule={handleSelectModule}
                    onOpenUpgradePlan={() => setIsUpgradePlanOpen(true)}
                    onOpenTerms={() => {
                      setLegalModalTab('terms');
                      setIsLegalModalOpen(true);
                    }}
                    onLogOut={() => setIsLogoutModalOpen(true)}
                  />
                ) : (
                  <MyProfileView
                    profile={profile}
                    onUpdateProfile={handleUpdateProfile}
                    onOpenUpgradePlan={() => setIsUpgradePlanOpen(true)}
                    onOpenPerformance={() => handleSelectModule('aspirants-performance')}
                  />
                ))}

              {activeModule === 'settings' && (
                <SettingsView
                  profile={profile}
                  onUpdateProfile={handleUpdateProfile}
                  onConfirmLogout={handleConfirmLogout}
                />
              )}

              {activeModule === 'habits' && (
                <HabitTrackerView
                  onSyncWithHome={(updatedHabits) => setHabits(updatedHabits)}
                />
              )}

              {activeModule === 'skills' && (
                <SkillMatrixView />
              )}

      {activeModule === 'journal' && (
        <PrivateJournalView />
      )}
    </>
  );

  return (
    <div
      className={`flex h-screen w-screen overflow-hidden antialiased select-none font-sans ${
        isMobileShell
          ? 'notutorr-mobile-light bg-[#F8FAFC] text-[#0F172A]'
          : 'notutorr-app-shell bg-[#101319] text-[#F4F7FC]'
      }`}
    >
      {showColdLaunchIntro && (
        <AppLaunchIntro onComplete={() => setShowColdLaunchIntro(false)} />
      )}
      {isMobileShell ? (
        <MobileAppShell
          activeModule={activeModule}
          moduleTitle={getModuleTitle(activeModule)}
          profile={profile}
          unreadNotificationsCount={unreadNotificationsCount}
          pomodoroSecondsLeft={focusSecondsLeft}
          isPomodoroRunning={focusRuntime.isRunning}
          focusTimerEnabled={focusAdminConfig.isEnabled}
          hideBottomDock={mobileKeyboardOpen}
          fullScreenContent={mobileExamFullScreen}
          onSelectModule={handleSelectModule}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenNotifications={() => {
            setIsNotificationsOpen(true);
            adminService.syncIfStale().catch(() => {});
          }}
          onOpenPomodoro={() => setIsPomodoroModalOpen(true)}
          onOpenUpgradePlan={() => setIsUpgradePlanOpen(true)}
          onLogOut={() => setIsLogoutModalOpen(true)}
        >
          {renderActiveModuleViews()}
        </MobileAppShell>
      ) : (
        <>
          {/* A. LEFT SIDEBAR (Fixed width 250px / 64px collapsed, 12 modules in exact order) */}
          <Sidebar
            activeModule={activeModule}
            onSelectModule={handleSelectModule}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
            profile={profile}
            onOpenSettings={() => handleSelectModule('settings')}
            onOpenHelpDesk={() => handleSelectModule('help-desk')}
            onOpenUpgradePlan={() => setIsUpgradePlanOpen(true)}
            onOpenHabits={() => handleSelectModule('habits')}
            onOpenSkills={() => handleSelectModule('skills')}
            onOpenJournal={() => handleSelectModule('journal')}
            onOpenPerformance={() => handleSelectModule('aspirants-performance')}
            onOpenTerms={() => {
              setLegalModalTab('terms');
              setIsLegalModalOpen(true);
            }}
            onOpenPrivacy={() => {
              setLegalModalTab('privacy');
              setIsLegalModalOpen(true);
            }}
            onOpenAdminDashboard={() => setIsAdminPortalOpen(true)}
            onLogOut={() => setIsLogoutModalOpen(true)}
          />

          {/* CENTRAL AREA & RIGHT CONTEXTUAL PANEL */}
          <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-[#101319]">
            {/* Top Header Bar */}
            <TopHeader
              activeModule={activeModule}
              moduleTitle={getModuleTitle(activeModule)}
              onOpenSearch={() => setIsSearchOpen(true)}
              onOpenNotifications={() => {
                setIsNotificationsOpen(true);
                adminService.syncIfStale().catch(() => {});
              }}
              unreadNotificationsCount={unreadNotificationsCount}
              hasUnviewedStatusUpdates={hasUnviewedStatusUpdates}
              profile={profile}
              onOpenPomodoro={() => setIsPomodoroModalOpen(true)}
              pomodoroSecondsLeft={focusSecondsLeft}
              isPomodoroRunning={focusRuntime.isRunning}
              focusTimerEnabled={focusAdminConfig.isEnabled}
              focusPhase={focusRuntime.phase}
              onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
              sidebarCollapsed={sidebarCollapsed}
              onNavigateHome={() => handleSelectModule('home')}
              onOpenAdminDashboard={() => setIsAdminPortalOpen(true)}
              onNavigateToWebsite={onNavigateToWebsite}
            />

            {/* Global Platform Broadcast Ticker (Live from Admin Panel) */}
            <PlatformBroadcastTicker />

            {/* Central Content Area + Optional Right Panel: Seamless Borderless Workspace */}
            <div className="flex-1 flex overflow-hidden min-w-0">
              {/* Main Workspace Viewport: seamless #080C13 canvas with Milky Way cosmic ambient depth */}
              <main className="ag-workspace flex-1 overflow-hidden select-text bg-[#080C13] flex flex-col h-full min-w-0 relative">
                {activeModule !== 'ask-ai-tutor' && <WorkspaceCosmicBackdrop />}
                <div
                  className={`relative z-10 w-full flex flex-col ${
                    activeModule === 'home' || activeModule === 'group-discussions' || activeModule === 'help-desk' || activeModule === 'journal' || activeModule === 'notebook' || activeModule === 'ask-ai-tutor'
                      ? 'h-full overflow-hidden'
                      : activeModule === 'studyverse' || activeModule === 'the-5am-club'
                      ? 'h-full overflow-y-auto lg:overflow-hidden'
                      : 'h-full overflow-y-auto'
                  }`}
                >
                  {renderActiveModuleViews()}
                </div>
              </main>

              {/* C. RIGHT CONTEXTUAL PANEL (Collapsible, hidden by default in Notebook) */}
              <RightContextualPanel
                isOpen={isRightPanelOpen}
                onClose={() => setIsRightPanelOpen(false)}
                tasks={tasks}
                onToggleTask={handleToggleTask}
                onNavigateToModule={handleSelectModule}
              />
            </div>
          </div>
        </>
      )}

      {/* Modals & Dialogs */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectResult={(moduleId, detail) => {
          handleNavigateWithDetail(moduleId, detail);
          setIsSearchOpen(false);
        }}
      />

      <PomodoroModal
        isOpen={isPomodoroModalOpen}
        onClose={() => setIsPomodoroModalOpen(false)}
        runtime={focusRuntime}
        secondsLeft={focusSecondsLeft}
        settings={focusSettings}
        adminConfig={focusAdminConfig}
        summary={focusSummary}
        recentHistory={focusHistory}
        completionBanner={focusCompletionBanner}
        onStartOrResume={handleStartOrResumeFocus}
        onPause={handlePauseFocus}
        onResetCurrent={handleResetFocusCurrent}
        onSkipSession={handleSkipFocusSession}
        onApplyPreset={handleApplyFocusPreset}
        onSaveSettings={handleSaveFocusSettings}
      />

      <NotificationsPopover
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAllAsRead={handleMarkAllNotificationsRead}
        onNotificationClick={(notif) => {
          setNotifications((prev) => {
            const next = prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n));
            try {
              localStorage.setItem(
                'notutorr_read_notification_ids',
                JSON.stringify(next.filter((n) => n.read).map((n) => n.id))
              );
            } catch {}
            return next;
          });
          if (notif.targetModule && notif.targetModule !== 'home') {
            if (typeof notif.targetModule === 'string' && notif.targetModule.startsWith('http')) {
              window.open(notif.targetModule, '_blank', 'noopener,noreferrer');
            } else {
              handleSelectModule(notif.targetModule);
            }
          } else {
            if (notif.category === 'evaluation') handleSelectModule('test-series');
            if (notif.category === 'daily') handleSelectModule('current-affairs');
          }
          setIsNotificationsOpen(false);
        }}
        statusUpdates={statusUpdates}
        onMarkStatusAsViewed={handleMarkStatusAsViewed}
        onAddStatusUpdate={handleAddStatusUpdate}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onCheckoutSuccess={handleCheckoutSuccess}
        onNavigate={(mod) => handleSelectModule(mod)}
      />

      <ProfileDropdown
        isOpen={isProfileDropdownOpen}
        onClose={() => setIsProfileDropdownOpen(false)}
        profile={profile}
        onNavigate={(mod) => {
          handleSelectModule(mod);
          setIsProfileDropdownOpen(false);
        }}
        onOpenSettings={() => {
          handleSelectModule('settings');
          setIsProfileDropdownOpen(false);
        }}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSavePreferences={(updated) => {
          if (updated.examYear) {
            setProfile((p) => ({ ...p, examTarget: `UPSC CSE ${updated.examYear}` }));
          }
          if (updated.optionalSubject) {
            setProfile((p) => ({ ...p, optionalSubject: `${updated.optionalSubject} Optional` }));
          }
        }}
      />

      {/* Shared Interest Modals (Shared across Home buttons & Profile Menu) */}
      <HabitsTrackerModal
        isOpen={activeInterestModal === 'habits'}
        onClose={() => setActiveInterestModal(null)}
        habits={habits}
        onToggleHabit={handleToggleHabit}
        onAddHabit={handleAddHabit}
        onEditHabit={handleEditHabit}
        onDeleteHabit={handleDeleteHabit}
      />

      <SkillsManagerModal
        isOpen={activeInterestModal === 'skills'}
        onClose={() => setActiveInterestModal(null)}
        skills={skills}
        onAddSkill={handleAddSkill}
        onEditSkill={handleEditSkill}
        onDeleteSkill={handleDeleteSkill}
      />

      <TodaysPlanModal
        isOpen={activeInterestModal === 'plan'}
        onClose={() => setActiveInterestModal(null)}
        tasks={tasks}
        onToggleTask={handleToggleTask}
        onNavigateToStudyPlan={() => {
          setActiveInterestModal(null);
          handleSelectModule('study-plan');
        }}
      />

      <PrivateJournalModal
        isOpen={activeInterestModal === 'journal'}
        onClose={() => setActiveInterestModal(null)}
        entries={journalEntries}
        onSaveEntry={handleSaveJournalEntry}
      />

      {/* Account Menu Modals */}
      <UpgradePlanModal
        isOpen={isUpgradePlanOpen}
        onClose={() => setIsUpgradePlanOpen(false)}
        currentPlan={profile.planName || 'Essential Plan'}
        onSelectPlan={handleUpgradePlan}
        profile={profile}
      />

      <LegalDocsModal
        isOpen={isLegalModalOpen}
        onClose={() => setIsLegalModalOpen(false)}
        defaultTab={legalModalTab}
      />

      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirmLogout={handleConfirmLogout}
        profile={profile}
      />

      {/* Floating Notutorr Mentor Assistant Button (hidden on Ask AI, Mobile bottom dock & StudyVerse so chat/inputs stay unobstructed) */}
      {activeModule !== 'ask-ai-tutor' && activeModule !== 'studyverse' && activeModule !== 'the-5am-club' && !isMobileShell && (
        <button
          type="button"
          onClick={() => handleSelectModule('ask-ai-tutor')}
          title="Open Notutorr Mentor — Your UPSC Preparation Assistant"
          aria-label="Open Notutorr Mentor"
          className="fixed bottom-6 right-6 z-40 group inline-flex items-center justify-center h-[46px] min-w-[46px] p-0 rounded-full overflow-hidden text-white bg-[#09192F] bg-[radial-gradient(circle_at_85%_85%,rgba(0,140,149,0.28),transparent_65%)] border border-[#008C95]/45 shadow-[0_8px_22px_-6px_rgba(2,10,24,0.75),0_0_0_1px_rgba(0,140,149,0.12)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[linear-gradient(135deg,#0B1D36_0%,#09273D_55%,rgba(0,140,149,0.88)_100%)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#008C95]/85 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_10px_28px_-6px_rgba(0,140,149,0.45),0_0_18px_rgba(0,140,149,0.22)] transition-all duration-[220ms] ease-out active:scale-95 cursor-pointer"
        >
          <span className="flex h-[44px] w-[44px] shrink-0 items-center justify-center text-white">
            <Sparkles className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </span>
          <span className="hidden [@media(hover:hover)_and_(pointer:fine)]:inline-block max-w-0 overflow-hidden whitespace-nowrap text-[13px] font-medium tracking-[0.01em] text-white opacity-0 transition-all duration-[220ms] ease-out group-hover:max-w-[140px] group-hover:-ml-1 group-hover:pr-4 group-hover:opacity-100">
            Notutorr Mentor
          </span>
        </button>
      )}

      {/* Global Focus Session Completion Notification (when modal is closed) */}
      {focusCompletionBanner && !isPomodoroModalOpen && (
        <div
          onClick={() => setIsPomodoroModalOpen(true)}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#172235] border border-emerald-500/40 text-emerald-300 text-xs font-semibold shadow-2xl cursor-pointer flex items-center gap-2"
        >
          <span>{focusCompletionBanner}</span>
        </div>
      )}

      {/* Mandatory Software Force Update Modal */}
      <SoftwareForceUpdateModal />

      {/* Forced Password Reset Modal after Temporary Recovery Credential Sign-In */}
      {profile.mustChangePassword && (
        <div className="fixed inset-0 z-50 bg-[#040B1A]/85 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleForcedPasswordSubmit}
            className="w-full max-w-md bg-[#091429]/95 rounded-2xl border border-[#3294FF]/40 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1677F8]/15 border border-[#3294FF]/40 flex items-center justify-center text-[#38BDF8] shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#F4F7FC]">Create Your New Password</h3>
                <p className="text-[11px] text-[#A9BEDB]">
                  You signed in using a temporary recovery password. Please set a new permanent password before continuing.
                </p>
              </div>
            </div>

            {forcedPwdError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{forcedPwdError}</span>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-[#B4C6DF] mb-1">
                New Password (min 6 chars)
              </label>
              <input
                type="password"
                value={forcedPwd}
                onChange={(e) => setForcedPwd(e.target.value)}
                placeholder="Enter new permanent password"
                required
                autoFocus
                className="w-full px-3.5 py-2.5 bg-[#0C1932] border border-[#3294FF]/30 rounded-xl text-xs text-[#F4F7FC] placeholder-[#7388A8] focus:outline-none focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#B4C6DF] mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={forcedPwdConfirm}
                onChange={(e) => setForcedPwdConfirm(e.target.value)}
                placeholder="Re-enter new permanent password"
                required
                className="w-full px-3.5 py-2.5 bg-[#0C1932] border border-[#3294FF]/30 rounded-xl text-xs text-[#F4F7FC] placeholder-[#7388A8] focus:outline-none focus:border-[#38BDF8]"
              />
            </div>

            <button
              type="submit"
              disabled={forcedPwdSaving}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-[#1677F8] to-[#0EA5E9] hover:from-[#2684FF] hover:to-[#22D3EE] disabled:opacity-60 text-white rounded-xl text-xs font-semibold shadow-md transition-all cursor-pointer"
            >
              {forcedPwdSaving ? 'Saving New Password...' : 'Save New Password & Continue'}
            </button>
          </form>
        </div>
      )}

      {/* Academy Admin Dashboard Portal */}
      {isAdminPortalOpen && (
        <AdminDashboard onClose={() => setIsAdminPortalOpen(false)} />
      )}
    </div>
  );
}

export default function App(props: { onNavigateToWebsite?: () => void } = {}) {
  return (
    <ExamProvider>
      <AppInner {...props} />
    </ExamProvider>
  );
}
