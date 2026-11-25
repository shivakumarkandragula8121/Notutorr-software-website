import React, { useState, useEffect } from 'react';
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
import { NotebookView } from './components/views/NotebookView';
import { NotutorrCoursesView } from './components/views/NotutorrCoursesView';
import { CurrentAffairsView } from './components/views/CurrentAffairsView';
import { PYQsView } from './components/views/PYQsView';
import { TestSeriesView } from './components/views/TestSeriesView';
import { PerformanceView } from './components/views/PerformanceView';
import { GroupDiscussionsView } from './components/views/GroupDiscussionsView';
import { HelpDeskView } from './components/views/HelpDeskView';
import { AskAITutorView } from './components/views/AskAITutorView';
import { MyProfileView } from './components/views/MyProfileView';
import { SettingsView } from './components/views/SettingsView';
import { HabitTrackerView } from './components/views/HabitTrackerView';
import { SkillMatrixView } from './components/views/SkillMatrixView';
import { PrivateJournalView } from './components/views/PrivateJournalView';
import { PlanAccessGate } from './components/common/PlanAccessGate';
import { courseService } from './services/courseService';
import { hasPlanAccess, getRequiredPlanForModule, PlanTier } from './services/subscriptionService';

export default function App() {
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
  const [isLoggedOut, setIsLoggedOut] = useState(false);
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
  const [notifications, setNotifications] = useState<NotificationItem[]>(mockNotifications);
  const [statusUpdates, setStatusUpdates] = useState<StatusUpdate[]>(initialStatusUpdates);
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

  // Pomodoro Timer State
  const [pomodoroSecondsLeft, setPomodoroSecondsLeft] = useState(25 * 60);
  const [isPomodoroRunning, setIsPomodoroRunning] = useState(false);
  const [pomodoroSessionCount, setPomodoroSessionCount] = useState(3);

  // Timer interval
  useEffect(() => {
    let interval: any = null;
    if (isPomodoroRunning && pomodoroSecondsLeft > 0) {
      interval = setInterval(() => {
        setPomodoroSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (pomodoroSecondsLeft === 0 && isPomodoroRunning) {
      setIsPomodoroRunning(false);
      setPomodoroSessionCount((prev) => prev + 1);
      setPomodoroSecondsLeft(5 * 60); // 5 min break
    }
    return () => clearInterval(interval);
  }, [isPomodoroRunning, pomodoroSecondsLeft]);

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
    setProfile((prev) => {
      const next = { ...prev, ...updated };
      try {
        localStorage.setItem('notutorr_user_profile', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const handleUpgradePlan = (newPlan: string) => {
    handleUpdateProfile({ planName: newPlan });
  };

  // Logout Handlers
  const handleConfirmLogout = () => {
    setIsLogoutModalOpen(false);
    setIsLoggedOut(true);
  };

  const handleReLogin = () => {
    setIsLoggedOut(false);
  };

  const handleToggleContentWidth = () => {
    setContentWidth((prev) => {
      if (prev === 'default') return 'wide';
      if (prev === 'wide') return 'full';
      return 'default';
    });
  };

  const handleTogglePomodoro = () => {
    setIsPomodoroRunning((prev) => !prev);
  };

  const handleResetPomodoro = (durationMinutes = 25) => {
    setIsPomodoroRunning(false);
    setPomodoroSecondsLeft(durationMinutes * 60);
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleMarkStatusAsViewed = (id: string) => {
    setStatusUpdates((prev) =>
      prev.map((s) => (s.id === id ? { ...s, viewed: true } : s))
    );
  };

  const handleAddStatusUpdate = (
    newStatus: Omit<StatusUpdate, 'id' | 'likesCount' | 'viewed'>
  ) => {
    const status: StatusUpdate = {
      ...newStatus,
      id: `status-${Date.now()}`,
      viewed: false,
      likesCount: 1,
    };
    setStatusUpdates((prev) => [status, ...prev]);
  };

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
      case 'group-discussions':
        return 'Officers Space';
      case 'help-desk':
        return 'Help Desk';
      case 'ask-ai-tutor':
        return 'Ask AI Tutor 24/7';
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
    if (activeModule === 'notebook') {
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
      activeModule === 'notutorr-courses' ||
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

  if (isLoggedOut) {
    return (
      <div className="min-h-screen w-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4 antialiased select-none animate-in fade-in duration-200">
        <div className="w-full max-w-sm bg-white rounded-2xl border border-[#E8EAF0] shadow-xl p-6 sm:p-8 text-center animate-in zoom-in-95 duration-200">
          <div className="w-14 h-14 rounded-2xl border border-[#E8EAF0] p-1.5 bg-white flex items-center justify-center mx-auto mb-4 shadow-2xs">
            <img
              src={NOTUTORR_LOGO}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
              }}
              alt="NOTUTORR Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#0F172A]">
            NOTUTORR IAS
          </h1>
          <p className="text-xs text-[#64748B] mt-1 mb-6">
            Aspirants Workspace · You have logged out safely
          </p>

          <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E8EAF0] flex items-center gap-3 mb-6 text-left">
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-10 h-10 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-[#0F172A] truncate block">
                {profile.name}
              </span>
              <span className="text-[11px] text-[#64748B] truncate block">
                {profile.email}
              </span>
            </div>
          </div>

          <button
            onClick={handleReLogin}
            className="w-full py-2.5 px-4 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-98"
          >
            Sign in as {profile.name}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#FAFCFF] text-[#191919] antialiased select-none font-sans">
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
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header Bar */}
        <TopHeader
          activeModule={activeModule}
          moduleTitle={getModuleTitle(activeModule)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          unreadNotificationsCount={unreadNotificationsCount}
          hasUnviewedStatusUpdates={hasUnviewedStatusUpdates}
          profile={profile}
          onOpenPomodoro={() => setIsPomodoroModalOpen(true)}
          pomodoroSecondsLeft={pomodoroSecondsLeft}
          isPomodoroRunning={isPomodoroRunning}
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          sidebarCollapsed={sidebarCollapsed}
          onNavigateHome={() => handleSelectModule('home')}
          onOpenAdminDashboard={() => setIsAdminPortalOpen(true)}
        />

        {/* Global Platform Broadcast Ticker (Live from Admin Panel) */}
        <PlatformBroadcastTicker />

        {/* Central Content Area + Optional Right Panel */}
        <div className="flex-1 flex overflow-hidden">
          {/* Main Workspace Viewport */}
          <main
            className={
              activeModule === 'home' || activeModule === 'group-discussions' || activeModule === 'help-desk' || activeModule === 'journal' || activeModule === 'notebook'
                ? 'flex-1 overflow-hidden p-0 select-text bg-[#FAF8F5] flex flex-col h-full'
                : 'flex-1 overflow-y-auto p-0 select-text bg-[#FAF8F5] flex flex-col h-full'
            }
          >
            <div
              className={`w-full flex flex-col ${
                activeModule === 'home' || activeModule === 'group-discussions' || activeModule === 'help-desk' || activeModule === 'journal' || activeModule === 'notebook'
                  ? 'h-full overflow-hidden'
                  : 'min-h-full'
              }`}
            >
              {/* Dynamic Views for All 12 Sidebar Modules */}
              {activeModule === 'home' && (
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
              )}

              {activeModule === 'study-plan' && (
                <StudyPlanView
                  tasks={tasks}
                  onToggleTask={handleToggleTask}
                  onAddTask={handleAddTask}
                  onOpenPomodoro={() => setIsPomodoroModalOpen(true)}
                />
              )}

              {activeModule === 'notebook' && (
                hasPlanAccess(profile.planName, 'Basic') ? (
                  <NotebookView
                    entries={notebookEntries}
                    selectedNoteId={selectedItemDetail}
                  />
                ) : (
                  <PlanAccessGate
                    moduleName="Notebook"
                    requiredPlan="Basic"
                    currentPlan={profile.planName}
                    onOpenUpgradeModal={() => setIsUpgradePlanOpen(true)}
                    onInstantUnlock={(tier) => handleUpgradePlan(tier)}
                    headline="Notebook is Unlocked on Basic Plan (₹99)"
                    subheadline="Organize your UPSC CSE preparation with Notion-style digital binders, syllabus-mapped notes, and high-yield revision dossiers."
                    featureBenefits={[
                      'Smart Notebook: Notion-style block editor & subject binders',
                      'Subject-wise organization for GS Papers 1–4, Essay & Optionals',
                      '24/7 AI Professor syllabus mentor and concept clarity',
                      'Personal preparation dossier & cloud synchronization',
                    ]}
                  />
                )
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

              {activeModule === 'aspirants-performance' && <PerformanceView />}

              {activeModule === 'group-discussions' && (
                hasPlanAccess(profile.planName, 'Premium') ? (
                  <GroupDiscussionsView />
                ) : (
                  <PlanAccessGate
                    moduleName="Officers Space"
                    requiredPlan="Premium"
                    currentPlan={profile.planName}
                    onOpenUpgradeModal={() => setIsUpgradePlanOpen(true)}
                    onInstantUnlock={(tier) => handleUpgradePlan(tier)}
                    headline="Officers Space is Unlocked on Premium Plan (₹499)"
                    subheadline="India's most elite civil service aspirant discussion space. Engage in peer debates, exchange insights, and collaborate under the Officer Charter."
                    featureBenefits={[
                      "Officers Space: India’s premier civil service aspirant community",
                      "Exclusive Live Debate Rooms with real-time participation & peer stars",
                      "Full Course Lecture Video Classes across all 19 subjects",
                      "Everything included in Pro Plan (Notes, Test Series, AI Professor, etc.)",
                      "Officer Charter standing & priority academic grievance redressal",
                    ]}
                  />
                )
              )}

              {activeModule === 'help-desk' && <HelpDeskView />}

              {activeModule === 'ask-ai-tutor' && (
                hasPlanAccess(profile.planName, 'Basic') ? (
                  <AskAITutorView />
                ) : (
                  <PlanAccessGate
                    moduleName="AI Professor"
                    requiredPlan="Basic"
                    currentPlan={profile.planName}
                    onOpenUpgradeModal={() => setIsUpgradePlanOpen(true)}
                    onInstantUnlock={(tier) => handleUpgradePlan(tier)}
                    headline="AI Professor is Unlocked on Basic Plan (₹99)"
                    subheadline="Ask anything 24/7 to India’s most specialized AI Professor for UPSC CSE syllabus, PYQ breakdowns, and model answers."
                    featureBenefits={[
                      '24/7 instant UPSC mentor & syllabus doubt solver',
                      'Model answer evaluation & concept breakdowns',
                      'Contextual questioning on Current Affairs & PYQs',
                      'Smart Notebook access to save AI insights directly to your binders',
                    ]}
                  />
                )
              )}

              {activeModule === 'my-profile' && (
                <MyProfileView
                  profile={profile}
                  onUpdateProfile={handleUpdateProfile}
                  onOpenUpgradePlan={() => setIsUpgradePlanOpen(true)}
                />
              )}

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
        secondsLeft={pomodoroSecondsLeft}
        isRunning={isPomodoroRunning}
        onToggleTimer={handleTogglePomodoro}
        onResetTimer={handleResetPomodoro}
        sessionCount={pomodoroSessionCount}
      />

      <NotificationsPopover
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAllAsRead={handleMarkAllNotificationsRead}
        onNotificationClick={(notif) => {
          if (notif.category === 'evaluation') handleSelectModule('test-series');
          if (notif.category === 'daily') handleSelectModule('current-affairs');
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

      {/* Mandatory Software Force Update Modal */}
      <SoftwareForceUpdateModal />

      {/* Academy Admin Dashboard Portal */}
      {isAdminPortalOpen && (
        <AdminDashboard onClose={() => setIsAdminPortalOpen(false)} />
      )}
    </div>
  );
}
