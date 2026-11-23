import React, { useState, useEffect } from 'react';
import {
  Sliders,
  BookOpen,
  Bell,
  Shield,
  ShieldCheck,
  Sun,
  Moon,
  Laptop,
  Globe,
  Type,
  Eye,
  Clock,
  Calendar,
  Target,
  GraduationCap,
  Layers,
  CheckCircle2,
  Lock,
  Smartphone,
  LogOut,
  Download,
  Trash2,
  Check,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { AspirantProfile } from '../../types';
import {
  UserSettingsData,
  SettingsSectionId,
  ActiveSessionItem,
} from '../../types/settings';
import {
  DEFAULT_USER_SETTINGS,
  ALL_STUDY_DAYS,
  POPULAR_OPTIONALS,
  TARGET_YEARS,
} from '../../data/settingsData';
import { ChangePasswordModal } from './settings/ChangePasswordModal';
import { TwoFactorModal } from './settings/TwoFactorModal';
import { LogOutOtherDevicesModal } from './settings/LogOutOtherDevicesModal';
import { DeleteAccountModal } from './settings/DeleteAccountModal';
import { AdminLegalDocsModal } from '../modals/AdminLegalDocsModal';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';

interface SettingsViewProps {
  profile: AspirantProfile;
  onUpdateProfile: (updated: Partial<AspirantProfile>) => void;
  onConfirmLogout: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  onUpdateProfile,
  onConfirmLogout,
}) => {
  // 1. ACTIVE SECTION TAB STATE
  const [activeSection, setActiveSection] = useState<SettingsSectionId>('preferences');

  // 2. SETTINGS STATE (Persisted in localStorage)
  const [settings, setSettings] = useState<UserSettingsData>(() => {
    try {
      const saved = localStorage.getItem('notutorr_user_settings');
      if (saved) {
        return { ...DEFAULT_USER_SETTINGS, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Failed to parse settings', e);
    }
    return DEFAULT_USER_SETTINGS;
  });

  // 3. TOAST FEEDBACK
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // 4. PERSIST SETTINGS HELPER
  const updateSettings = (updater: (prev: UserSettingsData) => UserSettingsData) => {
    setSettings((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem('notutorr_user_settings', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
    showToast('Preference saved automatically');
  };

  // 5. MODAL STATES
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isTwoFactorModalOpen, setIsTwoFactorModalOpen] = useState(false);
  const [isLogOutDevicesOpen, setIsLogOutDevicesOpen] = useState(false);
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);
  const [isAdminLegalOpen, setIsAdminLegalOpen] = useState(false);

  // Sync examTarget and optionalSubject to profile when changed in study settings
  const handleUpdateStudyPreferences = (
    key: 'targetYear' | 'optionalSubject' | 'preparationMode' | 'prelimsPrep' | 'mainsPrep',
    value: any
  ) => {
    updateSettings((prev) => ({
      ...prev,
      learningPreferences: {
        ...prev.learningPreferences,
        [key]: value,
      },
    }));

    if (key === 'targetYear') {
      onUpdateProfile({ examTarget: `UPSC CSE ${value}` });
    }
    if (key === 'optionalSubject') {
      onUpdateProfile({ optionalSubject: value });
    }
  };

  // Toggle Day Chip
  const handleToggleStudyDay = (day: string) => {
    updateSettings((prev) => {
      const exists = prev.studySchedule.studyDays.includes(day);
      const nextDays = exists
        ? prev.studySchedule.studyDays.filter((d) => d !== day)
        : [...prev.studySchedule.studyDays, day];
      return {
        ...prev,
        studySchedule: {
          ...prev.studySchedule,
          studyDays: nextDays,
        },
      };
    });
  };

  // Toggle Individual Notification
  const handleToggleNotification = (key: keyof UserSettingsData['notifications']) => {
    updateSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }));
  };

  // Log Out Other Devices
  const handleConfirmLogOutOtherDevices = () => {
    updateSettings((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        activeSessions: prev.security.activeSessions.filter((s) => s.isCurrent),
      },
    }));
    showToast('Logged out of all remote sessions successfully');
  };

  // Export User Data
  const handleDownloadMyData = () => {
    const exportData = {
      aspirantProfile: profile,
      workspaceSettings: settings,
      exportTimestamp: new Date().toISOString(),
      platform: 'Notutorr IAS Academy Desktop v2.4',
    };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(exportData, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute(
      'download',
      `notutorr_data_backup_${profile.aspirantId || 'student'}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Preparation data dossier exported successfully');
  };

  const otherSessions = settings.security.activeSessions.filter((s) => !s.isCurrent);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in duration-200 select-none">
      {/* FLOATING SUCCESS TOAST */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2 animate-in slide-in-from-bottom-2 duration-150">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. MINIMAL NOTION/LINEAR HEADER */}
      <header className="border-b border-slate-200/80 pb-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Settings
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Manage your preferences and personalise your learning experience.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-400 hidden sm:inline">
              Auto-saved locally
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200 animate-pulse" />
          </div>
        </div>

        {/* 4 SECTION TABS (NOTION / LINEAR STYLE) */}
        <nav
          aria-label="Settings Sections"
          className="flex items-center gap-1.5 mt-5 border-t border-slate-100 pt-3 overflow-x-auto"
        >
          {[
            { id: 'preferences' as const, label: 'Preferences', icon: Sliders },
            { id: 'study' as const, label: 'Study Settings', icon: BookOpen },
            { id: 'notifications' as const, label: 'Notifications', icon: Bell },
            { id: 'security' as const, label: 'Privacy & Security', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* 2. SECTION ONE – PREFERENCES */}
      {activeSection === 'preferences' && (
        <section aria-label="Preferences" className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 shadow-xs">
            {/* Appearance */}
            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xs font-bold text-slate-900 tracking-tight">Appearance</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Select your interface color theme for day and night study.
                </p>
              </div>

              {/* Segmented Pill Control (Apple style) */}
              <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80">
                {[
                  { id: 'light' as const, label: 'Light', icon: Sun },
                  { id: 'dark' as const, label: 'Dark', icon: Moon },
                  { id: 'system' as const, label: 'System', icon: Laptop },
                ].map((mode) => {
                  const Icon = mode.icon;
                  const isSelected = settings.appearance === mode.id;

                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() =>
                        updateSettings((prev) => ({ ...prev, appearance: mode.id }))
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        isSelected
                          ? 'bg-white text-blue-700 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language */}
            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xs font-bold text-slate-900 tracking-tight">Language</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Select your preferred language for platform navigation and guides.
                </p>
              </div>

              <select
                value={settings.language}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    language: e.target.value as any,
                  }))
                }
                className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 min-w-[140px]"
              >
                <option value="English">English</option>
                <option value="Telugu">Telugu (తెలుగు)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
              </select>
            </div>

            {/* Font Size Accessibility */}
            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xs font-bold text-slate-900 tracking-tight">Accessibility Font Size</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Adjust notes and question text size for reading comfort.
                </p>
              </div>

              <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80">
                {[
                  { id: 'small' as const, label: 'Small' },
                  { id: 'medium' as const, label: 'Medium' },
                  { id: 'large' as const, label: 'Large' },
                ].map((sz) => {
                  const isSelected = settings.fontSize === sz.id;
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() =>
                        updateSettings((prev) => ({ ...prev, fontSize: sz.id }))
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-white text-blue-700 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {sz.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reading Comfort Toggle */}
            <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-xs font-bold text-slate-900 tracking-tight">Reading Comfort Mode</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Reduces blue light glare on syllabus notes during late-night study sessions.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings.readingComfort}
                onClick={() =>
                  updateSettings((prev) => ({
                    ...prev,
                    readingComfort: !prev.readingComfort,
                  }))
                }
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  settings.readingComfort ? 'bg-blue-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    settings.readingComfort ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 3. SECTION TWO – STUDY SETTINGS */}
      {activeSection === 'study' && (
        <section aria-label="Study Settings" className="space-y-6">
          {/* A. Study Schedule */}
          <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 shadow-xs">
            <div className="p-4 sm:p-5 bg-slate-50/60 rounded-t-2xl">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Study Schedule
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Define your daily timetable window and active study days.
              </p>
            </div>

            {/* Start & End Time */}
            <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Study Start Time
                </label>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="time"
                    value={settings.studySchedule.startTime}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        studySchedule: {
                          ...prev.studySchedule,
                          startTime: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Study End Time
                </label>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="time"
                    value={settings.studySchedule.endTime}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        studySchedule: {
                          ...prev.studySchedule,
                          endTime: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Active Study Days */}
            <div className="p-4 sm:p-5">
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Active Study Days
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {ALL_STUDY_DAYS.map((day) => {
                  const isSelected = settings.studySchedule.studyDays.includes(day);

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleToggleStudyDay(day)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* B. Daily Study Goals */}
          <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 shadow-xs">
            <div className="p-4 sm:p-5 bg-slate-50/60 rounded-t-2xl">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Daily Study Goals
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Set quantitative preparation benchmarks tracked on your Home dashboard.
              </p>
            </div>

            <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Daily Hours */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Daily Study Hours
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={16}
                    step={0.5}
                    value={settings.dailyGoals.dailyStudyHours}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        dailyGoals: {
                          ...prev.dailyGoals,
                          dailyStudyHours: parseFloat(e.target.value) || 6,
                        },
                      }))
                    }
                    className="w-full px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="text-xs font-semibold text-slate-400">Hrs</span>
                </div>
              </div>

              {/* Study Sessions */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Daily Study Sessions
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={settings.dailyGoals.dailyStudySessions}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        dailyGoals: {
                          ...prev.dailyGoals,
                          dailyStudySessions: parseInt(e.target.value, 10) || 3,
                        },
                      }))
                    }
                    className="w-full px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="text-xs font-semibold text-slate-400">Blocks</span>
                </div>
              </div>

              {/* Task Completion Target */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Daily Task Target
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={50}
                    max={100}
                    step={5}
                    value={settings.dailyGoals.dailyTaskTarget}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        dailyGoals: {
                          ...prev.dailyGoals,
                          dailyTaskTarget: parseInt(e.target.value, 10) || 80,
                        },
                      }))
                    }
                    className="w-full px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="text-xs font-semibold text-slate-400">%</span>
                </div>
              </div>
            </div>
          </div>

          {/* C. Learning Preferences */}
          <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 shadow-xs">
            <div className="p-4 sm:p-5 bg-slate-50/60 rounded-t-2xl">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Learning Preferences & Examination Scope
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Configures syllabus weighting, exam year timeline, and target modules.
              </p>
            </div>

            <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Target Year */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  UPSC Target Examination Year
                </label>
                <select
                  value={settings.learningPreferences.targetYear}
                  onChange={(e) =>
                    handleUpdateStudyPreferences('targetYear', e.target.value)
                  }
                  className="w-full px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  {TARGET_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      UPSC CSE {yr}
                    </option>
                  ))}
                </select>
              </div>

              {/* Optional Subject */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Optional Subject
                </label>
                <select
                  value={settings.learningPreferences.optionalSubject}
                  onChange={(e) =>
                    handleUpdateStudyPreferences('optionalSubject', e.target.value)
                  }
                  className="w-full px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  {POPULAR_OPTIONALS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Preparation Mode */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preparation Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    'Full-Time Aspirant',
                    'Working Professional',
                    'College Student',
                  ].map((mode) => {
                    const isSelected =
                      settings.learningPreferences.preparationMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() =>
                          handleUpdateStudyPreferences('preparationMode', mode)
                        }
                        className={`p-2.5 rounded-xl text-xs font-bold text-left border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 text-blue-700 border-blue-300 shadow-2xs'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Stage Toggles: Prelims & Mains */}
              <div className="sm:col-span-2 pt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-4">
                <div className="flex-1 flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Prelims Preparation Focus
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      Include Daily MCQs, CSAT drills, and Prelims test series
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.learningPreferences.prelimsPrep}
                    onClick={() =>
                      handleUpdateStudyPreferences(
                        'prelimsPrep',
                        !settings.learningPreferences.prelimsPrep
                      )
                    }
                    className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                      settings.learningPreferences.prelimsPrep ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                        settings.learningPreferences.prelimsPrep ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex-1 flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Mains Preparation Focus
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      Include Daily Answer Writing, Ethics case studies, and DAF
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.learningPreferences.mainsPrep}
                    onClick={() =>
                      handleUpdateStudyPreferences(
                        'mainsPrep',
                        !settings.learningPreferences.mainsPrep
                      )
                    }
                    className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                      settings.learningPreferences.mainsPrep ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                        settings.learningPreferences.mainsPrep ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. SECTION THREE – NOTIFICATIONS */}
      {activeSection === 'notifications' && (
        <section aria-label="Notifications" className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 shadow-xs">
            <div className="p-4 sm:p-5 bg-slate-50/60 rounded-t-2xl">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Notification Preferences
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Toggle individual alerts for study milestones, test papers, and current affairs.
              </p>
            </div>

            {[
              {
                key: 'pushNotifications' as const,
                title: 'Push Notifications',
                desc: 'Receive desktop and mobile notifications when tests and daily tasks begin.',
              },
              {
                key: 'emailNotifications' as const,
                title: 'Email Notifications',
                desc: 'Weekly preparation progress summaries and monthly valuation scorecards.',
              },
              {
                key: 'dailyStudyReminders' as const,
                title: 'Daily Study Reminders',
                desc: 'Timetable check-in nudges according to your preferred study hours.',
              },
              {
                key: 'currentAffairsAlerts' as const,
                title: 'Current Affairs Alerts',
                desc: 'Instant updates when the daily editorial brief and PDF dossier is published.',
              },
              {
                key: 'dailyMcqReminders' as const,
                title: 'Daily MCQ Reminders',
                desc: 'Morning reminder to practice the 10-Question Prelims practice bank.',
              },
              {
                key: 'mainsAnswerWritingReminders' as const,
                title: 'Mains Answer Writing Reminders',
                desc: 'Daily GS Paper question alert with model answer upload window.',
              },
              {
                key: 'testSeriesNotifications' as const,
                title: 'Test Series Notifications',
                desc: 'Reminders for scheduled full-length mock tests and AI scorecard readiness.',
              },
              {
                key: 'mentorshipUpdates' as const,
                title: 'Mentorship Updates',
                desc: 'Notices from your assigned mentor and evaluation faculty remarks.',
              },
              {
                key: 'platformAnnouncements' as const,
                title: 'Platform Announcements',
                desc: 'Syllabus additions, feature releases, and Notutorr Academy circulars.',
              },
            ].map((item) => {
              const isEnabled = settings.notifications[item.key];

              return (
                <div
                  key={item.key}
                  className="p-4 sm:p-5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-bold text-slate-900 tracking-tight">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 font-medium leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isEnabled}
                    onClick={() => handleToggleNotification(item.key)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isEnabled ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                        isEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. SECTION FOUR – PRIVACY & SECURITY */}
      {activeSection === 'security' && (
        <section aria-label="Privacy and Security" className="space-y-6">
          {/* Privacy */}
          <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 shadow-xs">
            <div className="p-4 sm:p-5 bg-slate-50/60 rounded-t-2xl">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Privacy Controls
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Control what information is visible to fellow aspirants on peer leaderboards.
              </p>
            </div>

            {/* Profile Visibility */}
            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xs font-bold text-slate-900 tracking-tight">Profile Visibility</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Control how your aspirant identity appears in community discussions.
                </p>
              </div>

              <select
                value={settings.privacy.profileVisibility}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    privacy: {
                      ...prev.privacy,
                      profileVisibility: e.target.value as any,
                    },
                  }))
                }
                className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 min-w-[180px]"
              >
                <option value="public">Public Cadre (Visible to all)</option>
                <option value="aspirants-only">Fellow Aspirants Only</option>
                <option value="private">Strictly Private (Anonymous)</option>
              </select>
            </div>

            {/* Learning Activity Visibility */}
            <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-xs font-bold text-slate-900 tracking-tight">Learning Activity Visibility</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Display your study streaks and test percentiles on cohort peer boards.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings.privacy.learningActivityVisibility}
                onClick={() =>
                  updateSettings((prev) => ({
                    ...prev,
                    privacy: {
                      ...prev.privacy,
                      learningActivityVisibility: !prev.privacy.learningActivityVisibility,
                    },
                  }))
                }
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  settings.privacy.learningActivityVisibility ? 'bg-blue-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    settings.privacy.learningActivityVisibility ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 shadow-xs">
            <div className="p-4 sm:p-5 bg-slate-50/60 rounded-t-2xl">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Security & Authentication
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Manage your login credentials, two-factor authentication, and connected devices.
              </p>
            </div>

            {/* Change Password */}
            <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-xs font-bold text-slate-900 tracking-tight">Account Password</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Last updated 3 weeks ago. Minimum 8 characters recommended.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(true)}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
              >
                Change Password
              </button>
            </div>

            {/* Two-Factor Authentication */}
            <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-slate-900 tracking-tight">Two-Factor Authentication (2FA)</h3>
                  {settings.security.twoFactorAuth && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <Check className="w-3 h-3" /> Enabled
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Require an authenticator code when signing in from an unrecognized device.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsTwoFactorModalOpen(true)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  settings.security.twoFactorAuth
                    ? 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                }`}
              >
                {settings.security.twoFactorAuth ? 'Configure 2FA' : 'Enable 2FA'}
              </button>
            </div>

            {/* Active Login Sessions */}
            <div className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 tracking-tight">Active Login Sessions</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Devices currently signed in to your Notutorr account.
                  </p>
                </div>

                {otherSessions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsLogOutDevicesOpen(true)}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 underline cursor-pointer"
                  >
                    Log Out Other Devices ({otherSessions.length})
                  </button>
                )}
              </div>

              <div className="space-y-2 pt-1">
                {settings.security.activeSessions.map((session) => (
                  <div
                    key={session.id}
                    className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 text-slate-600">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800 truncate">
                            {session.device}
                          </span>
                          {session.isCurrent && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800">
                              Current Device
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 block truncate mt-0.5">
                          {session.browser} · {session.location} ({session.ip})
                        </span>
                      </div>
                    </div>

                    <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                      {session.lastActive}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Academy Administration · Legal Policies Manager */}
          <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 shadow-xs">
            <div className="p-4 sm:p-5 bg-slate-50/60 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Academy Administration · Legal Policies Manager
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-100 text-blue-700 border border-blue-200">
                    Admin Only
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Update platform Terms &amp; Conditions and Privacy Policy. All changes take effect platform-wide immediately.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAdminLegalOpen(true)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0 self-start sm:self-auto flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5 text-blue-400" />
                <span>Open Admin Panel</span>
              </button>
            </div>
          </div>

          {/* Data Management & Danger Zone */}
          <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 shadow-xs">
            <div className="p-4 sm:p-5 bg-slate-50/60 rounded-t-2xl">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Data Management & Account Actions
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Download your complete preparation dossier or delete your account.
              </p>
            </div>

            {/* Download Data */}
            <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-xs font-bold text-slate-900 tracking-tight">Download My Data</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Export a structured JSON archive of your timetable, personal binders, and test scores.
                </p>
              </div>

              <button
                type="button"
                onClick={handleDownloadMyData}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Data</span>
              </button>
            </div>

            {/* Delete Account (Danger Zone) */}
            <div className="p-4 sm:p-5 flex items-center justify-between gap-4 bg-rose-50/30 rounded-b-2xl">
              <div>
                <h3 className="text-xs font-bold text-rose-900 tracking-tight">Delete My Account</h3>
                <p className="text-[11px] text-rose-700/80 mt-0.5">
                  Permanently erase your aspirant profile, streak records, and evaluation archive.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsDeleteAccountOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-xs font-bold text-rose-600 border border-rose-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Account</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 6. PINNED NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-8"
        text="Notutorr IAS Academy · Aspirant Workspace Preferences & System Configuration"
      />

      {/* 7. MODALS */}
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onSuccess={() => showToast('Password updated successfully')}
      />

      <TwoFactorModal
        isOpen={isTwoFactorModalOpen}
        onClose={() => setIsTwoFactorModalOpen(false)}
        isEnabled={settings.security.twoFactorAuth}
        onToggle={(enabled) => {
          updateSettings((prev) => ({
            ...prev,
            security: {
              ...prev.security,
              twoFactorAuth: enabled,
            },
          }));
          showToast(enabled ? 'Two-Factor Authentication enabled' : 'Two-Factor Authentication disabled');
        }}
      />

      <LogOutOtherDevicesModal
        isOpen={isLogOutDevicesOpen}
        onClose={() => setIsLogOutDevicesOpen(false)}
        onConfirm={handleConfirmLogOutOtherDevices}
        otherDevicesCount={otherSessions.length}
      />

      <DeleteAccountModal
        isOpen={isDeleteAccountOpen}
        onClose={() => setIsDeleteAccountOpen(false)}
        onConfirmDelete={() => {
          localStorage.clear();
          onConfirmLogout();
        }}
      />

      {/* Admin Panel for Legal Documents */}
      <AdminLegalDocsModal
        isOpen={isAdminLegalOpen}
        onClose={() => setIsAdminLegalOpen(false)}
        onSuccess={() => showToast('Legal policies published live')}
      />
    </div>
  );
};
