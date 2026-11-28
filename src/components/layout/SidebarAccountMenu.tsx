import React, { useEffect, useRef } from 'react';
import {
  Settings,
  LifeBuoy,
  Sparkles,
  Repeat,
  Lightbulb,
  BookOpen,
  FileText,
  ShieldCheck,
  LogOut,
  User,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { AspirantProfile } from '../../types';

interface SidebarAccountMenuProps {
  isOpen: boolean;
  onClose: () => void;
  profile: AspirantProfile;
  collapsed: boolean;
  onNavigateToProfile: () => void;
  onOpenSettings: () => void;
  onOpenHelpDesk: () => void;
  onOpenUpgradePlan: () => void;
  onOpenHabits: () => void;
  onOpenSkills: () => void;
  onOpenJournal: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  onOpenAdminDashboard?: () => void;
  onLogOut: () => void;
}

export const SidebarAccountMenu: React.FC<SidebarAccountMenuProps> = ({
  isOpen,
  onClose,
  profile,
  collapsed,
  onNavigateToProfile,
  onOpenSettings,
  onOpenHelpDesk,
  onOpenUpgradePlan,
  onOpenHabits,
  onOpenSkills,
  onOpenJournal,
  onOpenTerms,
  onOpenPrivacy,
  onOpenAdminDashboard,
  onLogOut,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Derive normalized plan tier
  const getDisplayPlan = (planName?: string) => {
    if (!planName) return 'Free';
    const lower = planName.toLowerCase();
    if (lower.includes('premium')) return 'Premium';
    if (lower.includes('pro')) return 'Pro';
    if (lower.includes('basic')) return 'Basic';
    if (lower.includes('free')) return 'Free';
    return planName.replace(/ Plan/i, '');
  };

  const displayPlan = getDisplayPlan(profile.planName);

  const getPlanBadgeClass = (plan: string) => {
    switch (plan) {
      case 'Premium':
        return 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xs border border-amber-400/50';
      case 'Pro':
        return 'bg-purple-100 text-purple-700 border border-purple-200/80';
      case 'Basic':
        return 'bg-blue-100 text-blue-700 border border-blue-200/80';
      case 'Free':
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
  };

  // Close on outside click and Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (menuRef.current && menuRef.current.contains(target)) return;
      if (target && target.closest && target.closest('button[title*="My Profile"]')) return;
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAction = (callback: () => void) => {
    callback();
    onClose();
  };

  return (
    <div
      ref={menuRef}
      className={`absolute z-50 bg-[#172235] rounded-[16px] border border-[#293A52] shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-2 transition-all animate-in fade-in zoom-in-95 duration-150 select-none ${
        collapsed
          ? 'bottom-2 left-[68px] w-68'
          : 'bottom-[calc(100%+10px)] left-2 right-2'
      }`}
      style={{ maxHeight: 'calc(100vh - 80px)', overflowY: 'auto' }}
      role="menu"
      aria-label="My Profile Menu"
    >
      {/* 1. ASPIRANT PROFILE PREVIEW CARD (Click to View Full Profile) */}
      <button
        type="button"
        onClick={() => handleAction(onNavigateToProfile)}
        className="w-full p-2.5 rounded-[12px] bg-[#141B26] hover:bg-[#1B293D] border border-[#293A52] hover:border-[#3294FF] mb-2 flex items-center gap-2.5 transition-all text-left group cursor-pointer shadow-sm"
        title="View Full Aspirant Profile"
      >
        <img
          src={profile.avatarUrl}
          alt={profile.name}
          className="w-10 h-10 rounded-full object-cover ring-2 ring-[#293A52] shrink-0 shadow-xs"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-bold text-[#F4F7FC] group-hover:text-[#3294FF] transition-colors truncate">
              {profile.name}
            </span>
            <span
              className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full shrink-0 bg-[#1677F8] text-white"
            >
              {displayPlan}
            </span>
          </div>
          <span className="text-[10px] text-[#778397] truncate block mt-0.5">
            {profile.email}
          </span>
          <div className="flex items-center gap-1 mt-1 text-[10px] font-medium text-[#3294FF] group-hover:translate-x-0.5 transition-transform">
            <User className="w-3 h-3" />
            <span>View Aspirant Profile &rarr;</span>
          </div>
        </div>
      </button>

      {/* 2. EXACT TOP-TO-DOWN ORDER */}
      <div className="space-y-1 py-0.5">
        {/* 1. UPGRADE PLAN (Top) */}
        <button
          onClick={() => handleAction(onOpenUpgradePlan)}
          className="w-full h-9 px-3 rounded-[10px] text-xs font-semibold text-[#F4F7FC] bg-[#141B26] hover:bg-[#1B293D] border border-[#1677F8]/60 flex items-center gap-2.5 transition-all cursor-pointer group shadow-sm active:scale-[0.98]"
          role="menuitem"
        >
          <Sparkles className="w-4 h-4 text-[#3294FF] shrink-0 group-hover:scale-110 transition-transform" />
          <span className="flex-1 text-left truncate">Upgrade Plan</span>
          <span className="text-[10px] font-bold text-white bg-[#1677F8] px-2 py-0.5 rounded-full">
            {displayPlan === 'Free' ? 'Unlock Pro' : 'Change Plan'}
          </span>
        </button>

        {/* 2. UNDER: GET HELP */}
        <button
          onClick={() => handleAction(onOpenHelpDesk)}
          className="w-full h-9 px-3 rounded-[10px] text-xs font-medium text-[#A6B1C2] hover:bg-[#1B293D] hover:text-[#F4F7FC] flex items-center gap-2.5 transition-all cursor-pointer group active:scale-[0.98]"
          role="menuitem"
        >
          <LifeBuoy className="w-4 h-4 text-[#778397] group-hover:text-[#3294FF] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Get Help</span>
          <span className="text-[10px] text-[#778397]">24/7 Desk</span>
        </button>

        {/* 3. UNDER: SETTINGS */}
        <button
          onClick={() => handleAction(onOpenSettings)}
          className="w-full h-9 px-3 rounded-[10px] text-xs font-medium text-[#A6B1C2] hover:bg-[#1B293D] hover:text-[#F4F7FC] flex items-center gap-2.5 transition-all cursor-pointer group active:scale-[0.98]"
          role="menuitem"
        >
          <Settings className="w-4 h-4 text-[#778397] group-hover:text-[#3294FF] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Settings</span>
        </button>

        {/* 3.1. ADMIN DASHBOARD */}
        {onOpenAdminDashboard && (
          <button
            onClick={() => handleAction(onOpenAdminDashboard)}
            className="w-full h-9 px-3 rounded-[10px] text-xs font-semibold text-[#3294FF] hover:bg-[#1B293D] flex items-center gap-2.5 transition-all cursor-pointer group active:scale-[0.98]"
            role="menuitem"
          >
            <Shield className="w-4 h-4 text-[#3294FF] shrink-0" />
            <span className="flex-1 text-left truncate">Admin Dashboard</span>
            <span className="text-[10px] font-bold bg-[#141B26] border border-[#293A52] text-[#3294FF] px-1.5 py-0.5 rounded">
              Portal
            </span>
          </button>
        )}

        {/* 4. UNDER: LOGOUT */}
        <button
          onClick={() => handleAction(onLogOut)}
          className="w-full h-9 px-3 rounded-[10px] text-xs font-semibold text-rose-400 hover:bg-rose-950/30 hover:text-rose-300 flex items-center gap-2.5 transition-all cursor-pointer group active:scale-[0.98]"
          role="menuitem"
        >
          <LogOut className="w-4 h-4 text-rose-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
          <span className="flex-1 text-left truncate">Logout</span>
        </button>
      </div>

      {/* Separator */}
      <div className="h-px bg-[#293A52] my-1 mx-1" />

      {/* 3. QUICK STUDY TOOLS */}
      <div className="py-1">
        <span className="text-[10px] font-bold text-[#778397] uppercase tracking-wider px-2.5 py-0.5 block">
          My Interests
        </span>

        <button
          onClick={() => handleAction(onOpenHabits)}
          className="w-full h-8 px-2.5 rounded-[8px] text-xs font-medium text-[#A6B1C2] hover:bg-[#1B293D] hover:text-[#008C95] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <Repeat className="w-3.5 h-3.5 text-[#778397] group-hover:text-[#008C95] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Habits Tracker</span>
        </button>

        <button
          onClick={() => handleAction(onOpenSkills)}
          className="w-full h-8 px-2.5 rounded-[8px] text-xs font-medium text-[#A6B1C2] hover:bg-[#1B293D] hover:text-[#3294FF] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <Lightbulb className="w-3.5 h-3.5 text-[#778397] group-hover:text-[#3294FF] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Skills Matrix</span>
        </button>

        <button
          onClick={() => handleAction(onOpenJournal)}
          className="w-full h-8 px-2.5 rounded-[8px] text-xs font-medium text-[#A6B1C2] hover:bg-[#1B293D] hover:text-[#3294FF] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#778397] group-hover:text-[#3294FF] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Private Journal</span>
        </button>
      </div>

      {/* Separator */}
      <div className="h-px bg-[#293A52] my-1 mx-1" />

      {/* 4. LEGAL */}
      <div className="py-1">
        <button
          onClick={() => handleAction(onOpenTerms)}
          className="w-full h-8 px-2.5 rounded-[8px] text-xs font-medium text-[#778397] hover:bg-[#1B293D] hover:text-[#F4F7FC] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <FileText className="w-3.5 h-3.5 text-[#778397] group-hover:text-[#F4F7FC] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Terms &amp; Conditions</span>
        </button>

        <button
          onClick={() => handleAction(onOpenPrivacy)}
          className="w-full h-8 px-2.5 rounded-[8px] text-xs font-medium text-[#778397] hover:bg-[#1B293D] hover:text-[#F4F7FC] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#778397] group-hover:text-[#F4F7FC] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Privacy Policy</span>
        </button>
      </div>
    </div>
  );
};