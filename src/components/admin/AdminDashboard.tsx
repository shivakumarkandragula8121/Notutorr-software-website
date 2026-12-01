import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { AdminPageId, AdminNavItem } from '../../types/admin';
import { HomeAdminPage } from './pages/HomeAdminPage';
import { StudyPlanAdminPage } from './pages/StudyPlanAdminPage';
import { CoursesAdminPage } from './pages/CoursesAdminPage';
import { NotebookAdminPage } from './pages/NotebookAdminPage';
import { CurrentAffairsAdminPage } from './pages/CurrentAffairsAdminPage';
import { PYQsAdminPage } from './pages/PYQsAdminPage';
import { TestSeriesAdminPage } from './pages/TestSeriesAdminPage';
import { PerformanceAdminPage } from './pages/PerformanceAdminPage';
import { OfficersSpaceAdminPage } from './pages/OfficersSpaceAdminPage';
import { HelpDeskAdminPage } from './pages/HelpDeskAdminPage';
import { AskAiAdminPage } from './pages/AskAiAdminPage';
import { AspirantsAdminPage } from './pages/AspirantsAdminPage';
import { SubscriptionsAdminPage } from './pages/SubscriptionsAdminPage';
import { LegalAdminPage } from './pages/LegalAdminPage';
import { BroadcastsAdminPage } from './pages/BroadcastsAdminPage';
import { MediaBannersAdminPage } from './pages/MediaBannersAdminPage';
import { NotificationsAdminPage } from './pages/NotificationsAdminPage';
import { SettingsAdminPage } from './pages/SettingsAdminPage';
import { SoftwareUpdateAdminPage } from './pages/SoftwareUpdateAdminPage';
import { WebsiteAdminPage } from './pages/WebsiteAdminPage';

interface AdminDashboardProps {
  onClose: () => void;
  initialPageId?: AdminPageId;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose, initialPageId = 'home' }) => {
  const [authStatus, setAuthStatus] = useState<'checking' | 'authenticated' | 'unauthenticated'>('checking');
  const [loginUsername, setLoginUsername] = useState('admin');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [activePageId, setActivePageId] = useState<AdminPageId>(initialPageId);
  const [sidebarOpen, setSidebarOpen] = useState(false);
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
        const res = await fetch('/api/admin/session', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setAuthStatus('authenticated');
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
      const res = await fetch('/api/admin/login', {
        method: 'POST',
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
      }
    } catch {
      setLoginError('Unable to reach backend server.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminLogout = () => {
    window.localStorage.removeItem('notutorr_admin_token');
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
    return () => window.removeEventListener('notutorr:admin_updated', updateStats);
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
      id: 'aspirants-directory',
      label: 'Aspirants Directory',
      badge: `${stats.totalUsers} users`,
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      description: 'Manage registered users, UPSC track records, plans & mentorship',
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
      description: 'Tiers (Free, Basic ₹99, Pro ₹249, Premium ₹499)',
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
      label: 'Ask AI Tutorr',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      description: 'AI model parameters, system prompt, tier daily quotas',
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
      description: 'Control company website copy, prices, and review student inquiries',
    },
    {
      id: 'software-update',
      label: 'Software Update',
      badge: stats.currentAppVersion,
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      ),
      description: 'Version deployment, force update switch, user metrics & bug feedback',
    },
  ];

  const renderActivePage = () => {
    switch (activePageId) {
      case 'home':
        return <HomeAdminPage />;
      case 'study-plan':
        return <StudyPlanAdminPage />;
      case 'current-affairs':
        return <CurrentAffairsAdminPage />;
      case 'pyqs':
        return <PYQsAdminPage />;
      case 'test-series':
        return <TestSeriesAdminPage />;
      case 'aspirants-directory':
      case 'users-data':
        return <AspirantsAdminPage />;
      case 'notifications':
        return <NotificationsAdminPage />;
      case 'subscription-plans':
      case 'subscriptions':
        return <SubscriptionsAdminPage />;
      case 'notebook':
        return <NotebookAdminPage />;
      case 'help-desk':
        return <HelpDeskAdminPage />;
      case 'ask-ai-tutor':
        return <AskAiAdminPage />;
      case 'group-discussions':
      case 'officers-space':
        return <OfficersSpaceAdminPage />;
      case 'broadcasts':
        return <BroadcastsAdminPage />;
      case 'legal-policies':
        return <LegalAdminPage />;
      case 'settings':
        return <SettingsAdminPage onNavigateToPage={(id) => setActivePageId(id)} />;
      case 'website-manager':
        return <WebsiteAdminPage />;
      case 'software-update':
        return <SoftwareUpdateAdminPage />;
      // Backwards-compatible routes
      case 'notutorr-courses':
        return <CoursesAdminPage />;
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
              16 Modules
            </span>
          </div>
          <div className="space-y-1">
            {navItems.map((item) => {
              const isActive =
                activePageId === item.id ||
                (item.id === 'aspirants-directory' && activePageId === 'users-data') ||
                (item.id === 'group-discussions' && activePageId === 'officers-space') ||
                (item.id === 'subscription-plans' && activePageId === 'subscriptions');

              return (
                <button
                  key={item.id}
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
              <span className="font-semibold text-[#F4F7FC]">{activeItem?.label || 'Management'}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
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
      </div>
    </div>
  );
};
