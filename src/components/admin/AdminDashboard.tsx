import React, { useState, useEffect } from 'react';
import { adminService, ADMIN_SAVE_STATE_EVENT } from '../../services/adminService';
import { getApiBase } from '../../services/apiClient';
import { AdminPageId, AdminNavItem } from '../../types/admin';
import { GraduationCap } from 'lucide-react';
import { AdminExamProvider, AdminExamScope, useAdminExam } from '../../context/AdminExamContext';
import {
  EXAM_CATALOG_UPDATED_EVENT,
  fetchPublicExamCatalog,
  getCachedEnabledExamsSync,
} from '../../services/examCatalogService';
import { ExamManagementAdminPage } from './pages/ExamManagementAdminPage';
import { HomeAdminPage } from './pages/HomeAdminPage';
import { StudyPlanAdminPage } from './pages/StudyPlanAdminPage';
import { DownloadsAdminPage } from './pages/DownloadsAdminPage';
import { ToppersAdminPage } from './pages/ToppersAdminPage';
import { CoursesAdminPage } from './pages/CoursesAdminPage';
import { LearningSpaceAdminPage } from './pages/LearningSpaceAdminPage';
import { PracticeAssessmentAdminPage } from './pages/practice-cms/PracticeAssessmentAdminPage';
import { NotebookAdminPage } from './pages/NotebookAdminPage';
import { FocusTimerAdminPage } from './pages/FocusTimerAdminPage';
import { CurrentAffairsAdminPage } from './pages/CurrentAffairsAdminPage';
import { PYQsAdminPage } from './pages/PYQsAdminPage';
import { TestSeriesAdminPage } from './pages/TestSeriesAdminPage';
import { AllIndiaLiveTestsAdminPage } from './pages/AllIndiaLiveTestsAdminPage';
import { PerformanceAdminPage } from './pages/PerformanceAdminPage';
import { OfficersSpaceAdminPage } from './pages/OfficersSpaceAdminPage';
import { FiveAmClubAdminPage } from './pages/FiveAmClubAdminPage';
import { StudyVerseAdminPage } from './pages/StudyVerseAdminPage';
import { HelpDeskAdminPage } from './pages/HelpDeskAdminPage';
import { NotutorrAiManagementPage } from './pages/NotutorrAiManagementPage';
import { NotutorrAgentsAdminPage } from './pages/NotutorrAgentsAdminPage';
import { UserManagementAdminPage } from './pages/UserManagementAdminPage';
import { SubscriptionsAdminPage } from './pages/SubscriptionsAdminPage';
import { LegalAdminPage } from './pages/LegalAdminPage';
import { BroadcastsAdminPage } from './pages/BroadcastsAdminPage';
import { MediaBannersAdminPage } from './pages/MediaBannersAdminPage';
import { NotificationsAdminPage } from './pages/NotificationsAdminPage';
import { SettingsAdminPage } from './pages/SettingsAdminPage';
import { WebsiteAdminPage } from './pages/WebsiteAdminPage';
import { EventCelebrationsAdminPage } from './pages/EventCelebrationsAdminPage';
import { DoodleEventsAdminPage } from './pages/DoodleEventsAdminPage';

interface AdminDashboardProps {
  onClose: () => void;
  initialPageId?: AdminPageId;
}

const AdminExamSwitcherBar: React.FC = () => {
  const { adminExam, setAdminExam } = useAdminExam();
  const [enabledExams, setEnabledExams] = useState(() => getCachedEnabledExamsSync());

  useEffect(() => {
    fetchPublicExamCatalog().then(({ enabledExams: list }) => setEnabledExams(list)).catch(() => {});
    const onUpdated = () => setEnabledExams(getCachedEnabledExamsSync());
    window.addEventListener(EXAM_CATALOG_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(EXAM_CATALOG_UPDATED_EVENT, onUpdated);
  }, []);

  const pills: Array<{ id: AdminExamScope; label: string; title: string }> = [
    ...enabledExams.map((e) => ({ id: e.id as AdminExamScope, label: e.code, title: e.name })),
    { id: 'SHARED', label: 'Shared', title: 'Shared across examinations' },
  ];

  return (
    <div
      className="hidden md:flex items-center gap-1 p-1 rounded-lg bg-[#080C13] border border-[#1E293B]"
      role="group"
      aria-label="Admin examination scope"
    >
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#778397] px-2">
        Exam
      </span>
      {pills.map((pill) => {
        const active = adminExam === pill.id;
        return (
          <button
            key={pill.id}
            type="button"
            title={pill.title}
            onClick={() => setAdminExam(pill.id)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
              active
                ? 'bg-[#1677F8] text-white shadow-sm'
                : 'text-[#A6B1C2] hover:text-white hover:bg-[#172235]'
            }`}
          >
            {pill.label}
          </button>
        );
      })}
    </div>
  );
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose, initialPageId = 'home' }) => {
  const [authStatus, setAuthStatus] = useState<'checking' | 'authenticated' | 'unauthenticated'>('checking');
  const [loginUsername, setLoginUsername] = useState('admin');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [activePageId, setActivePageId] = useState<AdminPageId>(initialPageId);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSaveToast, setGlobalSaveToast] = useState<{
    state: 'saving' | 'saved' | 'error';
    message: string;
  } | null>(null);
  const [stats, setStats] = useState({
    openTickets: 0,
    totalCourses: 0,
    totalTests: 0,
    totalUsers: 0,
    totalNotifications: 0,
    currentAppVersion: 'v2.5.0',
  });

  useEffect(() => {
    const verifySession = async () => {
      const token = window.localStorage.getItem('notutorr_admin_token');
      if (!token) {
        setAuthStatus('unauthenticated');
        return;
      }
      try {
        const res = await fetch(`${getApiBase()}/admin/session`, {
          credentials: 'include',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          setAuthStatus('authenticated');
          adminService.hydrateFromServer().catch(() => {});
        } else {
          window.localStorage.removeItem('notutorr_admin_token');
          setAuthStatus('unauthenticated');
        }
      } catch {
        setAuthStatus('unauthenticated');
      }
    };
    verifySession();
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await fetch(`${getApiBase()}/admin/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        setLoginError(data.message || 'Invalid credentials');
      } else {
        window.localStorage.setItem('notutorr_admin_token', data.token);
        setLoginPassword('');
        setAuthStatus('authenticated');
        adminService.hydrateFromServer().catch(() => {});
      }
    } catch {
      setLoginError('Unable to reach backend server.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminLogout = () => {
    window.localStorage.removeItem('notutorr_admin_token');
    fetch(`${getApiBase()}/admin/logout`, { method: 'POST', credentials: 'include' }).catch(() => {});
    setAuthStatus('unauthenticated');
  };

  useEffect(() => {
    const updateStats = () => {
      const cfg = adminService.getConfig();
      const upscCount = (cfg.studyPlan?.notifications || []).length;
      const pushCount = adminService.getPushNotifications().length;
      const softwareCfg = adminService.getSoftwareUpdateConfig();
      setStats({
        openTickets: cfg.tickets.filter((t) => t.status === 'Open' || t.status === 'In Progress').length,
        totalCourses: cfg.courses.length,
        totalTests: cfg.testSeries.length,
        totalUsers: (cfg.aspirants && cfg.aspirants.length) || adminService.getAspirants().length,
        totalNotifications: upscCount + pushCount,
        currentAppVersion: softwareCfg.currentVersion,
      });
    };
    updateStats();
    window.addEventListener('notutorr:admin_updated', updateStats);
    let hideTimer: any = null;
    const handleSaveState = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      if (!detail?.state) return;
      if (hideTimer) clearTimeout(hideTimer);
      setGlobalSaveToast({
        state: detail.state,
        message:
          detail.message ||
          (detail.state === 'saving'
            ? 'Saving changes...'
            : detail.state === 'saved'
            ? 'Changes saved to server'
            : 'Failed to save changes'),
      });
      if (detail.state !== 'saving') {
        hideTimer = setTimeout(() => setGlobalSaveToast(null), 3500);
      }
    };
    window.addEventListener(ADMIN_SAVE_STATE_EVENT, handleSaveState);
    return () => {
      if (hideTimer) clearTimeout(hideTimer);
      window.removeEventListener('notutorr:admin_updated', updateStats);
      window.removeEventListener(ADMIN_SAVE_STATE_EVENT, handleSaveState);
    };
  }, []);

  // Ordered strictly as requested by user:
  // 1. Home Management
  // 2. Studyplan Management
  // 3. Current Affairs management
  // 4. Pyqs
  // 5. Test Series
  // 6. Aspirants Directory
  // 7. Notifications
  // 8. Subscriptions
  // 9. Notebook
  // 10. Help Desk
  // 11. Ask AI Tutorr
  // 12. Officers Space
  // 13. Global Broadcasting
  // 14. Legal and Policy
  // 15. Settings
  const navItems: AdminNavItem[] = [
    {
      id: 'exam-management',
      label: 'Exam Management',
      icon: <GraduationCap className="w-4 h-4" />,
      description: 'Examination categories, ON/OFF availability & access controls',
    },
    {
      id: 'home',
      label: 'Home Management',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      description: 'Hero banner, quote of the day, top announcements',
    },
    {
      id: 'study-plan',
      label: 'Studyplan Management',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      description: 'Prelims/Mains target dates, daily study hours, header banner',
    },
    {
      id: 'notutorr-courses',
      label: 'Learning Space Management',
      badge: 'CMS',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      description: 'Subjects, paper weightage, modules, chapters, resources & entitlements',
    },
    {
      id: 'upsc-downloads',
      label: 'Digital Library Management',
      badge: 'Library',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
        </svg>
      ),
      description: 'Bookshelves, categories, nested folders, PDFs, bulk upload & recycle bin',
    },
    {
      id: 'current-affairs',
      label: 'Current Affairs Management',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
      ),
      description: 'Daily news capsules, GS papers 1-4, editorial facts',
    },
    {
      id: 'pyqs',
      label: 'Pyqs',
      badge: '15 Yrs',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      description: '15-Year questions with English, Telugu & Hindi solutions',
    },
    {
      id: 'test-series',
      label: 'Test Series',
      badge: `${stats.totalTests} tests`,
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
      description: 'Prelims MCQs and Mains full-length papers',
    },
    {
      id: 'all-india-live-tests',
      label: 'ALL INDIA LIVE TESTS',
      badge: 'LIVE',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      description: 'Weekly, Scholarship, Daily Series, Grand Tests & National Rankings',
    },
    {
      id: 'practice-assessment',
      label: 'PRACTICE & ASSESSMENT',
      badge: 'CMS',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      description: 'Prelims, 9 Mains papers, Daily AWP, timers, instructions & rubrics',
    },
    {
      id: 'user-management',
      label: 'User Management',
      badge: `${stats.totalUsers} users`,
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      description: 'Master users database, subscriptions, activity & audit logs',
    },
    {
      id: 'notifications',
      label: 'Notifications',
      badge: `${stats.totalNotifications} alerts`,
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      ),
      description: 'Official UPSC circulars, PDFs & push broadcast alerts',
    },
    {
      id: 'subscription-plans',
      label: 'Subscriptions',
      badge: '4 Plans',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
      description: 'Unified pricing, rich features, website cards & tier gates',
    },
    {
      id: 'notebook',
      label: 'Notebook',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      description: 'Official answer frameworks & storage quotas',
    },
    {
      id: 'focus-timer',
      label: 'Study Tools · Focus Timer',
      badge: 'Timer',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      description: 'Deep Focus defaults, duration bounds, presets & notifications',
    },
    {
      id: 'help-desk',
      label: 'Help Desk',
      badge: stats.openTickets > 0 ? `${stats.openTickets} open` : undefined,
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      description: 'Student support tickets, queries, and admin responses',
    },
    {
      id: 'ask-ai-tutor',
      label: 'Notutorr Mentor Management',
      badge: 'AI',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      description: 'Page settings, instructions, model config, usage limits & analytics',
    },
    {
      id: 'notutorr-agents',
      label: 'Notutorr Agents',
      badge: 'AI',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      description: 'AI agent workforce, Notutorr CA Agent, skills & human-in-the-loop approvals',
    },
    {
      id: 'group-discussions',
      label: 'Officers Space',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
        </svg>
      ),
      description: 'Discussion forums, pinned mentor alerts, lock status',
    },
    {
      id: 'studyverse',
      label: 'StudyVerse',
      badge: 'Soon',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2a10 10 0 100 20 10 10 0 000-20zm3.5 6.5l-2 5-5 2 2-5 5-2z" />
        </svg>
      ),
      description: 'IST Study Rooms, Live Chat, Daily Motivation, Leaderboard & Subscription Rules',
    },
    {
      id: 'broadcasts',
      label: 'Global Broadcasting',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
        </svg>
      ),
      description: 'Push tickers, urgent exam alerts, cohort messages',
    },
    {
      id: 'legal-policies',
      label: 'Legal and Policy',
      badge: 'DPDP',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      description: 'Terms & Conditions, Privacy Policy, DPDP Act 2023',
    },
    {
      id: 'settings',
      label: 'Settings',
      badge: 'Config',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      description: 'Academy branding, maintenance mode, backups & reset',
    },
    {
      id: 'website-manager',
      label: 'Website Manager',
      badge: 'Live',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
      ),
      description: 'Software uploads & live user updates, website copy, social links & inquiries',
    },
    {
      id: 'event-celebrations',
      label: 'Event Celebrations',
      badge: 'Banner',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      ),
      description: 'Seasonal animated homepage doodles, multi-layer scenes & event scheduling',
    },
    {
      id: 'doodle-events',
      label: 'Doodle Events',
      badge: 'Mascots',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      description: 'Permanent 3D Notutorr Mascots, New Year 2027, Rive/WebM & IST festival scheduler',
    },
  ];

  const renderActivePage = () => {
    switch (activePageId) {
      case 'exam-management':
        return <ExamManagementAdminPage />;
      case 'home':
        return <HomeAdminPage />;
      case 'study-plan':
        return <StudyPlanAdminPage />;
      case 'upsc-downloads':
        return <DownloadsAdminPage />;
      case 'upsc-toppers':
        return <ToppersAdminPage />;
      case 'current-affairs':
        return <CurrentAffairsAdminPage initialTab="articles" />;
      case 'current-affairs-synopsis':
        return <CurrentAffairsAdminPage initialTab="synopsis" />;
      case 'pyqs':
        return <PYQsAdminPage />;
      case 'test-series':
        return <TestSeriesAdminPage />;
      case 'all-india-live-tests':
        return <AllIndiaLiveTestsAdminPage />;
      case 'practice-assessment':
        return <PracticeAssessmentAdminPage />;
      case 'user-management':
        return <UserManagementAdminPage />;
      case 'notifications':
        return <NotificationsAdminPage />;
      case 'subscription-plans':
      case 'subscriptions':
        return <SubscriptionsAdminPage />;
      case 'notebook':
        return <NotebookAdminPage />;
      case 'focus-timer':
        return <FocusTimerAdminPage />;
      case 'help-desk':
        return <HelpDeskAdminPage />;
      case 'ask-ai-tutor':
        return <NotutorrAiManagementPage />;
      case 'notutorr-agents':
        return <NotutorrAgentsAdminPage />;
      case 'group-discussions':
      case 'officers-space':
        return <OfficersSpaceAdminPage />;
      case 'studyverse':
        return <StudyVerseAdminPage />;
      case 'the-5am-club':
        return <FiveAmClubAdminPage />;
      case 'broadcasts':
        return <BroadcastsAdminPage />;
      case 'legal-policies':
        return <LegalAdminPage />;
      case 'settings':
        return <SettingsAdminPage onNavigateToPage={(id) => setActivePageId(id)} />;
      case 'website-manager':
      case 'software-update':
        return <WebsiteAdminPage initialTab="software" />;
      case 'event-celebrations':
        return <EventCelebrationsAdminPage />;
      case 'doodle-events':
        return <DoodleEventsAdminPage />;
      // Backwards-compatible routes
      case 'notutorr-courses':
        return <LearningSpaceAdminPage />;
      case 'aspirants-performance':
        return <PerformanceAdminPage />;
      case 'media-banners':
        return <MediaBannersAdminPage />;
      default:
        return <HomeAdminPage />;
    }
  };

  const activeItem = navItems.find((i) => i.id === activePageId);

  if (authStatus === 'checking') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080C13] text-[#A6B1C2] text-sm">
        Verifying admin session...
      </div>
    );
  }

  if (authStatus === 'unauthenticated') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080C13] p-4 antialiased">
        <div className="w-full max-w-md bg-[#101319] border border-[#1E293B] rounded-2xl p-7 shadow-2xl">
          <div className="mb-6">
            <div className="text-[11px] font-bold tracking-wider uppercase text-[#3294FF] mb-1">
              Notutorr IAS Admin
            </div>
            <h1 className="text-xl font-bold text-[#F4F7FC]">Central Operations Sign In</h1>
            <p className="text-xs text-[#778397] mt-1">
              Enter your administrator credentials to manage courses, aspirants, and website settings.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#A6B1C2] mb-1.5">Username</label>
              <input
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#080C13] border border-[#1E293B] rounded-xl text-sm text-[#F4F7FC] focus:outline-none focus:border-[#3294FF]"
                placeholder="admin"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A6B1C2] mb-1.5">Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#080C13] border border-[#1E293B] rounded-xl text-sm text-[#F4F7FC] focus:outline-none focus:border-[#3294FF]"
                placeholder="••••••••••••"
              />
            </div>

            {loginError && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.5 rounded-xl bg-[#3294FF] hover:bg-[#1E7CE8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {loginLoading ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <button
            type="button"
            onClick={onClose}
            className="mt-4 w-full py-2 text-xs text-[#778397] hover:text-[#F4F7FC] transition-colors"
          >
            ← Return to Website
          </button>
        </div>
      </div>
    );
  }

  return (
    <AdminExamProvider>
    <div className="fixed inset-0 z-50 flex bg-[#101319] text-[#F4F7FC] overflow-hidden antialiased">
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Navigation Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-[#141B26] flex flex-col transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-[#1677F8] flex items-center justify-center text-white font-bold text-[15px] shadow-sm">
              N
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[14px] text-[#F4F7FC] tracking-tight">NOTUTORR IAS</span>
                <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase bg-[#1677F8]/20 text-[#3294FF] rounded">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-[#A6B1C2]">Central Operations Portal</p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Live Sync Status indicator */}
        <div className="px-5 py-2.5 bg-[#101319] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-semibold text-[#F4F7FC]">Live Sync Active</span>
          </div>
          <span className="text-[10px] text-[#A6B1C2] font-mono">v2.5</span>
        </div>

        {/* Navigation Items (Strict 16-Module Ordered List) */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
          <div className="px-3 pb-2 pt-1 flex items-center justify-between text-[10px] font-bold text-[#778397] uppercase tracking-wider">
            <span>Management Modules</span>
            <span className="font-mono text-[9px] bg-[#172235] text-[#A6B1C2] border border-[#293A52] px-1.5 py-0.5 rounded font-bold">
              {navItems.length} Modules
            </span>
          </div>
          <div className="space-y-1">
            {navItems.map((item) => {
              const isActive =
                activePageId === item.id ||
                (item.id === 'group-discussions' && activePageId === 'officers-space') ||
                (item.id === 'subscription-plans' && activePageId === 'subscriptions');

              return (
                <React.Fragment key={item.id}>
                <button
                  onClick={() => {
                    setActivePageId(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-[10px] text-left transition-all text-[13px] group ${
                    isActive
                      ? 'bg-[#1677F8] text-[#F4F7FC] font-semibold shadow-sm'
                      : 'text-[#A6B1C2] hover:bg-[#172235] hover:text-[#F4F7FC] font-normal'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={isActive ? 'text-white' : 'text-[#778397] group-hover:text-[#3294FF]'}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        item.badge.includes('open')
                          ? 'bg-rose-950/60 text-rose-300 border border-rose-800/50 animate-pulse'
                          : isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#101319] text-[#A6B1C2] border border-[#293A52]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
                {item.id === 'current-affairs' && (
                  <div className="pl-6 pr-1 pt-0.5 pb-1 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActivePageId('current-affairs-synopsis');
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-[8px] text-left transition-all text-[12px] border-l-2 ${
                        activePageId === 'current-affairs-synopsis'
                          ? 'border-[#3294FF] bg-[#1677F8]/15 text-[#60A5FA] font-semibold'
                          : 'border-[#293A52] text-[#94A3B8] hover:text-[#F4F7FC] hover:bg-[#172235]'
                      }`}
                    >
                      <span className="truncate">↳ Daily CA Synopsis</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#101319] text-[#38BDF8] border border-[#293A52]">
                        Synopsis
                      </span>
                    </button>
                  </div>
                )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Footer: Quick Back To Student App Button */}
        <div className="p-4 bg-[#101319]">
          <button
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-[#172235] hover:bg-[#1B293D] text-[#F4F7FC] text-[13px] font-medium rounded-xl shadow-xs transition-all"
          >
            <svg className="w-4 h-4 text-[#3294FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Return to Student App
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#101319]">
        {/* Top Header Bar */}
        <header className="h-16 bg-[#101319] px-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-[#A6B1C2] hover:text-[#F4F7FC] rounded-lg hover:bg-[#172235] transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-[13px]">
              <span className="text-[#778397]">Admin Dashboard</span>
              <span className="text-[#778397] opacity-40">/</span>
              <span className="font-semibold text-[#F4F7FC]">
                {activePageId === 'current-affairs-synopsis'
                  ? 'Content Management / Current Affairs / Daily CA Synopsis'
                  : activeItem?.label || 'Management'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <AdminExamSwitcherBar />

            {/* Direct Return Button in Header */}
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#172235] hover:bg-[#1B293D] text-[#3294FF] text-[12px] font-semibold rounded-lg transition-all"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span>Back to Student App</span>
            </button>

            {/* Admin Profile & Sign Out */}
            <div className="flex items-center gap-2 pl-2">
              <div className="w-8 h-8 rounded-full bg-[#172235] text-[#3294FF] flex items-center justify-center font-bold text-[12px]">
                AD
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-[12px] font-bold text-[#F4F7FC] leading-none">Academy Admin</div>
                <div className="text-[10px] text-[#778397] leading-tight mt-0.5">Director of Academics</div>
              </div>
              <button
                onClick={handleAdminLogout}
                className="ml-2 px-2.5 py-1.5 bg-[#172235] hover:bg-rose-500/20 text-[#A6B1C2] hover:text-rose-300 text-[11px] font-semibold rounded-lg transition-colors"
                title="Sign out of Admin Dashboard"
              >
                Sign Out
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Page Content inside Seamless Borderless Workspace */}
        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 bg-[#080C13] custom-scrollbar ag-workspace">
            <div className="max-w-7xl mx-auto">{renderActivePage()}</div>
          </main>
        </div>

        {/* Global Save / Sync Confidence Toast */}
        {globalSaveToast && (
          <div
            className={`fixed bottom-5 right-5 z-[100] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl border text-xs font-bold animate-in fade-in ${
              globalSaveToast.state === 'saving'
                ? 'bg-[#172235] border-[#3294FF]/60 text-[#F4F7FC]'
                : globalSaveToast.state === 'saved'
                ? 'bg-emerald-600 border-emerald-400 text-white'
                : 'bg-rose-600 border-rose-400 text-white'
            }`}
          >
            {globalSaveToast.state === 'saving' && (
              <span className="w-3.5 h-3.5 border-2 border-[#3294FF] border-t-transparent rounded-full animate-spin" />
            )}
            {globalSaveToast.state === 'saved' && (
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            )}
            <span>{globalSaveToast.message}</span>
          </div>
        )}
      </div>
    </div>
    </AdminExamProvider>
  );
};
