import React, { useState } from 'react';
import {
  User,
  Settings,
  HelpCircle,
  LogOut,
  Sparkles,
  Award,
  BookOpen,
  GraduationCap,
  Sliders,
  ShieldCheck,
  Check,
  Mail,
  Fingerprint,
} from 'lucide-react';
import { AspirantProfile, NavigationModuleId } from '../../types';

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  profile: AspirantProfile;
  onNavigate: (module: NavigationModuleId) => void;
  onOpenSettings: () => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  isOpen,
  onClose,
  profile,
  onNavigate,
  onOpenSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'menu' | 'personal' | 'exam' | 'preferences'>('menu');
  const [loggedOut, setLoggedOut] = useState(false);

  if (!isOpen) return null;

  const handleLogout = () => {
    setLoggedOut(true);
    setTimeout(() => {
      setLoggedOut(false);
      onClose();
    }, 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-end p-4 pt-16 sm:pr-8 bg-black/15 backdrop-blur-2xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-2xl border border-[#E8EAF0] shadow-2xl overflow-hidden py-2 animate-in slide-in-from-top-2 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {loggedOut ? (
          <div className="p-6 text-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-blue-50 text-[#2563EB] mx-auto flex items-center justify-center">
              <LogOut className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-[#202124]">Session Securely Closed</h4>
            <p className="text-xs text-[#747B86]">
              All local progress and offline notes for {profile.name} are saved.
            </p>
          </div>
        ) : (
          <>
            {/* User Card with dynamic avatar */}
            <div className="px-4 py-3 border-b border-[#E8EAF0] flex items-center gap-3 bg-white">
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="w-11 h-11 rounded-full object-cover border border-[#E8EAF0] shadow-2xs"
              />
              <div className="min-w-0 flex-1">
                <h5 className="text-sm font-bold text-[#202124] truncate">
                  {profile.name}
                </h5>
                <p className="text-[11px] text-[#747B86] truncate flex items-center gap-1.5 mt-0.5">
                  <Mail className="w-3 h-3 text-[#A0A6B2]" />
                  <span>{profile.email}</span>
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-semibold text-[#2563EB] bg-blue-50 px-2 py-0.2 rounded border border-blue-100">
                    {profile.aspirantId}
                  </span>
                  <span className="text-[10px] text-[#747B86]">
                    {profile.attemptTarget}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Tabs for Personal Info, Exam Details, Preferences */}
            <div className="grid grid-cols-3 border-b border-[#E8EAF0] text-[11px] bg-[#F8FAFC]">
              <button
                onClick={() => setActiveTab('menu')}
                className={`py-2 font-medium text-center transition-colors border-b-2 ${
                  activeTab === 'menu'
                    ? 'border-[#2563EB] text-[#2563EB] bg-white font-semibold'
                    : 'border-transparent text-[#747B86] hover:text-[#202124]'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('exam')}
                className={`py-2 font-medium text-center transition-colors border-b-2 ${
                  activeTab === 'exam'
                    ? 'border-[#2563EB] text-[#2563EB] bg-white font-semibold'
                    : 'border-transparent text-[#747B86] hover:text-[#202124]'
                }`}
              >
                Exam Details
              </button>
              <button
                onClick={() => setActiveTab('preferences')}
                className={`py-2 font-medium text-center transition-colors border-b-2 ${
                  activeTab === 'preferences'
                    ? 'border-[#2563EB] text-[#2563EB] bg-white font-semibold'
                    : 'border-transparent text-[#747B86] hover:text-[#202124]'
                }`}
              >
                Preferences
              </button>
            </div>

            {/* Tab 1: Overview Menu */}
            {activeTab === 'menu' && (
              <div className="py-1 text-xs text-[#202124]">
                <button
                  onClick={() => {
                    onNavigate('my-profile');
                    onClose();
                  }}
                  className="w-full px-4 py-2 hover:bg-[#F7F8FA] flex items-center justify-between text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <User className="w-4 h-4 text-[#2563EB]" />
                    <span className="font-medium">Personal Information Profile</span>
                  </div>
                  <span className="text-[10px] text-[#747B86]">View &rarr;</span>
                </button>

                <button
                  onClick={() => {
                    onOpenSettings();
                    onClose();
                  }}
                  className="w-full px-4 py-2 hover:bg-[#F7F8FA] flex items-center justify-between text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Settings className="w-4 h-4 text-[#747B86]" />
                    <span>Account Preferences &amp; Target Year</span>
                  </div>
                  <span className="text-[10px] text-[#747B86]">Edit &rarr;</span>
                </button>

                <button
                  onClick={() => {
                    onNavigate('notebook');
                    onClose();
                  }}
                  className="w-full px-4 py-2 hover:bg-[#F7F8FA] flex items-center gap-2.5 text-left transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-[#747B86]" />
                  <span>Personal Study Notebook</span>
                </button>

                <button
                  onClick={() => {
                    onNavigate('ask-ai-tutor');
                    onClose();
                  }}
                  className="w-full px-4 py-2 hover:bg-[#F7F8FA] flex items-center gap-2.5 text-left transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Notutorr Mentor (24/7 UPSC)</span>
                </button>

                <button
                  onClick={() => {
                    onNavigate('help-desk');
                    onClose();
                  }}
                  className="w-full px-4 py-2 hover:bg-[#F7F8FA] flex items-center gap-2.5 text-left transition-colors"
                >
                  <HelpCircle className="w-4 h-4 text-[#747B86]" />
                  <span>Help Desk &amp; Mentor Office Hours</span>
                </button>
              </div>
            )}

            {/* Tab 2: Examination Details */}
            {activeTab === 'exam' && (
              <div className="p-4 space-y-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-[#F7F8FA] border border-[#E8EAF0] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#747B86]">Target Examination</span>
                    <strong className="text-[#202124]">{profile.examTarget}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#747B86]">Optional Subject</span>
                    <strong className="text-[#2563EB]">{profile.optionalSubject}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#747B86]">Attempt Goal</span>
                    <span className="text-[#202124] font-medium">{profile.attemptTarget}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#747B86]">Assigned IAS Mentor</span>
                    <span className="text-[#202124] font-medium">{profile.mentorName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#747B86]">Current Streak</span>
                    <span className="text-emerald-600 font-bold">{profile.currentStreakDays} Days Active</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onOpenSettings();
                    onClose();
                  }}
                  className="w-full py-1.5 text-xs text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-lg font-medium transition-colors text-center"
                >
                  Modify Examination Target
                </button>
              </div>
            )}

            {/* Tab 3: Account Preferences */}
            {activeTab === 'preferences' && (
              <div className="p-4 space-y-2.5 text-xs">
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#F7F8FA] border border-[#E8EAF0]">
                    <span className="text-[#202124] font-medium">Daily Study Target</span>
                    <span className="font-bold text-[#2563EB]">8.0 Hours / Day</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#F7F8FA] border border-[#E8EAF0]">
                    <span className="text-[#202124] font-medium">Email Digest Alerts</span>
                    <span className="text-emerald-600 font-semibold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Enabled
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#F7F8FA] border border-[#E8EAF0]">
                    <span className="text-[#202124] font-medium">Desktop Notification Sound</span>
                    <span className="text-emerald-600 font-semibold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Enabled
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onOpenSettings();
                    onClose();
                  }}
                  className="w-full py-1.5 text-xs text-[#202124] bg-[#F7F8FA] hover:bg-[#EEF0F4] border border-[#E8EAF0] rounded-lg font-medium transition-colors text-center"
                >
                  Configure Advanced Settings
                </button>
              </div>
            )}

            {/* Footer / Logout */}
            <div className="pt-2 border-t border-[#E8EAF0] px-4 py-2 bg-[#F8FAFC] flex items-center justify-between">
              <button
                onClick={handleLogout}
                className="text-xs text-[#DC2626] hover:underline flex items-center gap-1.5 font-medium cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
              <span className="text-[10px] text-[#A0A6B2]">Notutorr v2.4 (Desktop)</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
