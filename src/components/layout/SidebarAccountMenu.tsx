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
      className={`absolute z-50 bg-[#FFFFFF] rounded-[22px] border border-[#E8EBF0] shadow-[0_16px_40px_-6px_rgba(30,41,59,0.18)] p-2 transition-all animate-in fade-in zoom-in-95 duration-150 select-none ${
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
        className="w-full p-2.5 rounded-2xl bg-slate-50 hover:bg-blue-50/70 border border-slate-100 hover:border-blue-200 mb-2 flex items-center gap-2.5 transition-all text-left group cursor-pointer shadow-2xs"
        title="View Full Aspirant Profile"
      >
        <img
          src={profile.avatarUrl}
          alt={profile.name}
          className="w-10 h-10 rounded-full object-cover ring-2 ring-white shrink-0 shadow-xs"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-black text-slate-800 group-hover:text-blue-600 transition-colors truncate">
              {profile.name}
            </span>
            <span
              className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full shrink-0 ${getPlanBadgeClass(
                displayPlan
              )}`}
            >
              {displayPlan}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 truncate block mt-0.5">
            {profile.email}
          </span>
          <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-blue-600 group-hover:translate-x-0.5 transition-transform">
            <User className="w-3 h-3" />
            <span>View Aspirant Profile &rarr;</span>
          </div>
        </div>
      </button>

      {/* 2. EXACT TOP-TO-DOWN ORDER:
          1. Upgrade Plan
          2. under: Get Help
          3. under: Settings
          4. under: Logout */}
      <div className="space-y-1 py-0.5">
        {/* 1. UPGRADE PLAN (Top) */}
        <button
          onClick={() => handleAction(onOpenUpgradePlan)}
          className="w-full h-9 px-3 rounded-xl text-xs font-bold text-amber-800 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-200/80 flex items-center gap-2.5 transition-all cursor-pointer group shadow-2xs active:scale-[0.98]"
          role="menuitem"
        >
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0 group-hover:scale-110 transition-transform" />
          <span className="flex-1 text-left truncate">Upgrade Plan</span>
          <span className="text-[10px] font-black text-white bg-gradient-to-r from-amber-500 to-orange-500 px-2 py-0.5 rounded-full shadow-2xs">
            {displayPlan === 'Free' ? 'Unlock Pro' : 'Change Plan'}
          </span>
        </button>

        {/* 2. UNDER: GET HELP */}
        <button
          onClick={() => handleAction(onOpenHelpDesk)}
          className="w-full h-9 px-3 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 flex items-center gap-2.5 transition-all cursor-pointer group active:scale-[0.98]"
          role="menuitem"
        >
          <LifeBuoy className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Get Help</span>
          <span className="text-[10px] text-slate-400 font-medium">24/7 Desk</span>
        </button>

        {/* 3. UNDER: SETTINGS */}
        <button
          onClick={() => handleAction(onOpenSettings)}
          className="w-full h-9 px-3 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 flex items-center gap-2.5 transition-all cursor-pointer group active:scale-[0.98]"
          role="menuitem"
        >
          <Settings className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Settings</span>
        </button>

        {/* 3.1. ADMIN DASHBOARD */}
        {onOpenAdminDashboard && (
          <button
            onClick={() => handleAction(onOpenAdminDashboard)}
            className="w-full h-9 px-3 rounded-xl text-xs font-semibold text-[#0052CC] hover:bg-blue-50 flex items-center gap-2.5 transition-all cursor-pointer group active:scale-[0.98]"
            role="menuitem"
          >
            <Shield className="w-4 h-4 text-[#0052CC] shrink-0" />
            <span className="flex-1 text-left truncate">Admin Dashboard</span>
            <span className="text-[10px] font-bold bg-[#EBF3FF] text-[#0052CC] px-1.5 py-0.5 rounded">
              Portal
            </span>
          </button>
        )}

        {/* 4. UNDER: LOGOUT */}
        <button
          onClick={() => handleAction(onLogOut)}
          className="w-full h-9 px-3 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 flex items-center gap-2.5 transition-all cursor-pointer group active:scale-[0.98]"
          role="menuitem"
        >
          <LogOut className="w-4 h-4 text-rose-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
          <span className="flex-1 text-left truncate">Logout</span>
        </button>
      </div>

      {/* Separator */}
      <div className="h-px bg-slate-100 my-1 mx-1" />

      {/* 3. QUICK STUDY TOOLS */}
      <div className="py-1">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2.5 py-0.5 block">
          My Interests
        </span>

        <button
          onClick={() => handleAction(onOpenHabits)}
          className="w-full h-8 px-2.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-[#EFF6E9] hover:text-[#79B44B] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <Repeat className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#79B44B] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Habits Tracker</span>
        </button>

        <button
          onClick={() => handleAction(onOpenSkills)}
          className="w-full h-8 px-2.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-[#FFF3E3] hover:text-[#E18D30] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <Lightbulb className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#E18D30] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Skills Matrix</span>
        </button>

        <button
          onClick={() => handleAction(onOpenJournal)}
          className="w-full h-8 px-2.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-[#F0EBFC] hover:text-[#7046DC] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <BookOpen className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#7046DC] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Private Journal</span>
        </button>
      </div>

      {/* Separator */}
      <div className="h-px bg-slate-100 my-1 mx-1" />

      {/* 4. LEGAL */}
      <div className="py-1">
        <button
          onClick={() => handleAction(onOpenTerms)}
          className="w-full h-8 px-2.5 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <FileText className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-800 transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Terms &amp; Conditions</span>
        </button>

        <button
          onClick={() => handleAction(onOpenPrivacy)}
          className="w-full h-8 px-2.5 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-800 transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Privacy Policy</span>
        </button>
      </div>
    </div>
  );
};