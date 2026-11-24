import React, { useState, useEffect } from 'react';
import { AdminPageId, AdminNavItem } from '../../types/admin';
import { adminService } from '../../services/adminService';

// Page components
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

interface AdminDashboardProps {
  onClose: () => void;
  initialPageId?: AdminPageId;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onClose,
  initialPageId = 'home',
}) => {
  const [activePageId, setActivePageId] = useState<AdminPageId>(initialPageId);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({
    openTickets: 0,
    totalCourses: 0,
    totalTests: 0,
    totalUsers: 0,
  });

  useEffect(() => {
    const updateStats = () => {
      const cfg = adminService.getConfig();
      setStats({
        openTickets: cfg.tickets.filter((t) => t.status === 'Open' || t.status === 'In Progress').length,
        totalCourses: cfg.courses.length,
        totalTests: cfg.testSeries.length,
        totalUsers: (cfg.aspirants && cfg.aspirants.length) || adminService.getAspirants().length,
      });
    };
    updateStats();
    window.addEventListener('notutorr:admin_updated', updateStats);
    return () => window.removeEventListener('notutorr:admin_updated', updateStats);
  }, []);

  const navItems: AdminNavItem[] = [
    // Software Pages (mirroring student navigation)
    {
      id: 'home',
      label: 'Home Dashboard',
      category: 'Software Pages',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      description: 'Hero banner, quote of the day, top announcements',
    },
    {
      id: 'study-plan',
      label: '365-Day Study Plan',
      category: 'Software Pages',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      description: 'Milestone dates, daily study hours, header banner',
    },
    {
      id: 'notutorr-courses',
      label: 'Notutorr Courses',
      category: 'Software Pages',
      badge: `${stats.totalCourses}`,
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      description: 'Course curriculum, video lectures, PDF notes',
    },
    {
      id: 'notebook',
      label: 'Open Canvas Notebook',
      category: 'Software Pages',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      description: 'Official answer frameworks & storage quotas',
    },
    {
      id: 'current-affairs',
      label: 'Current Affairs 360',
      category: 'Software Pages',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
      ),
      description: 'Daily news capsules, GS papers 1-4, key facts',
    },
    {
      id: 'pyqs',
      label: 'UPSC PYQs Archive',
      category: 'Software Pages',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      description: '15-Year questions with English, Telugu & Hindi solutions',
    },
    {
      id: 'test-series',
      label: 'Mock Test Series',
      category: 'Software Pages',
      badge: `${stats.totalTests}`,
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
      description: 'Prelims MCQs and Mains full-length papers',
    },
    {
      id: 'aspirants-performance',
      label: 'Performance Benchmarks',
      category: 'Software Pages',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      description: 'Cohort score cutoffs, rankings, analytics calibration',
    },
    {
      id: 'group-discussions',
      label: 'Officers Space Rooms',
      category: 'Software Pages',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
        </svg>
      ),
      description: 'Discussion forums, pinned mentor alerts, lock status',
    },
    {
      id: 'help-desk',
      label: 'Help Desk Tickets',
      category: 'Software Pages',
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
      label: 'Ask AI Tutor Settings',
      category: 'Software Pages',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      description: 'AI model parameters, system prompt, tier daily quotas',
    },
    {
      id: 'users-data',
      label: 'Users Data',
      category: 'Software Pages',
      badge: `${stats.totalUsers} users`,
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      description: 'Manage registered users, UPSC track records, plans & mentorship',
    },

    // Commerce & Operations
    {
      id: 'subscription-plans',
      label: 'Subscription Plans',
      category: 'Commerce & Operations',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
      description: 'Tiers (Free, Basic ₹99, Pro ₹249, Premium ₹499)',
    },
    {
      id: 'legal-policies',
      label: 'Legal & Policies',
      category: 'Commerce & Operations',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      description: 'Terms & Conditions, Privacy Policy, DPDP Act 2023',
    },
    {
      id: 'broadcasts',
      label: 'Global Broadcasts',
      category: 'Commerce & Operations',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
        </svg>
      ),
      description: 'Push tickers, urgent exam alerts, cohort messages',
    },
    {
      id: 'media-banners',
      label: 'Software Banners Hub',
      category: 'Commerce & Operations',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      description: 'Manage banners across all 8 pages of the software',
    },
  ];

  const softwarePageItems = navItems.filter((i) => i.category === 'Software Pages');
  const commercePageItems = navItems.filter((i) => i.category === 'Commerce & Operations');

  const renderActivePage = () => {
    switch (activePageId) {
      case 'home':
        return <HomeAdminPage />;
      case 'study-plan':
        return <StudyPlanAdminPage />;
      case 'notutorr-courses':
        return <CoursesAdminPage />;
      case 'notebook':
        return <NotebookAdminPage />;
      case 'current-affairs':
        return <CurrentAffairsAdminPage />;
      case 'pyqs':
        return <PYQsAdminPage />;
      case 'test-series':
        return <TestSeriesAdminPage />;
      case 'aspirants-performance':
        return <PerformanceAdminPage />;
      case 'group-discussions':
        return <OfficersSpaceAdminPage />;
      case 'help-desk':
        return <HelpDeskAdminPage />;
      case 'ask-ai-tutor':
        return <AskAiAdminPage />;
      case 'users-data':
      case 'aspirants-directory':
        return <AspirantsAdminPage />;
      case 'subscription-plans':
        return <SubscriptionsAdminPage />;
      case 'legal-policies':
        return <LegalAdminPage />;
      case 'broadcasts':
        return <BroadcastsAdminPage />;
      case 'media-banners':
        return <MediaBannersAdminPage />;
      default:
        return <HomeAdminPage />;
    }
  };

  const activeItem = navItems.find((i) => i.id === activePageId);

  return (
    <div className="fixed inset-0 z-50 flex bg-[#F8FAFC] text-[#0A2540] overflow-hidden antialiased">
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Navigation Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white border-r border-[#EAEAEA] flex flex-col transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-[#EAEAEA] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0052CC] flex items-center justify-center text-white font-bold text-[15px] shadow-sm">
              N
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[14px] text-[#0A2540] tracking-tight">NOTUTORR IAS</span>
                <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase bg-amber-100 text-amber-900 rounded">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-[#6B7280]">Central Operations Portal</p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-gray-400 hover:text-gray-600 rounded-md"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Live Sync Status indicator */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-[#EAEAEA] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-semibold text-slate-700">Live Sync Active</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">v2.5</span>
        </div>

        {/* Navigation Items (Page by Page) */}
        <div className="flex-1 overflow-y-auto p-3 space-y-6">
          {/* Software Pages Group */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold text-[#89837D] uppercase tracking-wider">
              Software Pages (Daily Operations)
            </div>
            <div className="space-y-1">
              {softwarePageItems.map((item) => {
                const isActive = activePageId === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActivePageId(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-all text-[13px] ${
                      isActive
                        ? 'bg-[#EBF3FF] text-[#0052CC] font-semibold shadow-xs'
                        : 'text-[#475569] hover:bg-slate-50 hover:text-[#0A2540] font-normal'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={isActive ? 'text-[#0052CC]' : 'text-slate-400'}>{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          item.badge.includes('open')
                            ? 'bg-rose-100 text-rose-800'
                            : isActive
                            ? 'bg-blue-200 text-[#0052CC]'
                            : 'bg-slate-100 text-slate-600'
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

          {/* Commerce & Operations Group */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold text-[#89837D] uppercase tracking-wider">
              Commerce & Governance
            </div>
            <div className="space-y-1">
              {commercePageItems.map((item) => {
                const isActive = activePageId === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActivePageId(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-all text-[13px] ${
                      isActive
                        ? 'bg-[#EBF3FF] text-[#0052CC] font-semibold shadow-xs'
                        : 'text-[#475569] hover:bg-slate-50 hover:text-[#0A2540] font-normal'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={isActive ? 'text-[#0052CC]' : 'text-slate-400'}>{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer: Quick Back To Student App Button */}
        <div className="p-4 border-t border-[#EAEAEA] bg-slate-50/70">
          <button
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-white hover:bg-slate-100 border border-[#D1D5DB] text-[#0A2540] text-[13px] font-medium rounded-lg shadow-2xs transition-all"
          >
            <svg className="w-4 h-4 text-[#0052CC]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Return to Student App
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-[#EAEAEA] px-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-slate-100"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-[13px]">
              <span className="text-[#6B7280]">Admin Dashboard</span>
              <span className="text-[#9CA3AF]">/</span>
              <span className="font-semibold text-[#0A2540]">{activeItem?.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Direct Return Button in Header */}
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#EBF3FF] hover:bg-[#DEEBFF] text-[#0052CC] text-[12px] font-semibold rounded-lg transition-all"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span>Back to Student App</span>
            </button>

            {/* Admin Profile */}
            <div className="flex items-center gap-2 pl-2 border-l border-[#EAEAEA]">
              <div className="w-8 h-8 rounded-full bg-[#0A2540] text-white flex items-center justify-center font-bold text-[12px]">
                AD
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-[12px] font-bold text-[#0A2540] leading-none">Academy Admin</div>
                <div className="text-[10px] text-[#6B7280] leading-tight mt-0.5">Director of Academics</div>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="mx-auto max-w-6xl">{renderActivePage()}</div>
        </main>
      </div>
    </div>
  );
};
