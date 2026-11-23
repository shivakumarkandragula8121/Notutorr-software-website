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
} from 'lucide-react';
import { AspirantProfile } from '../../types';

interface SidebarAccountMenuProps {
  isOpen: boolean;
  onClose: () => void;
  profile: AspirantProfile;
  collapsed: boolean;
  onOpenSettings: () => void;
  onOpenHelpDesk: () => void;
  onOpenUpgradePlan: () => void;
  onOpenHabits: () => void;
  onOpenSkills: () => void;
  onOpenJournal: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  onLogOut: () => void;
}

export const SidebarAccountMenu: React.FC<SidebarAccountMenuProps> = ({
  isOpen,
  onClose,
  profile,
  collapsed,
  onOpenSettings,
  onOpenHelpDesk,
  onOpenUpgradePlan,
  onOpenHabits,
  onOpenSkills,
  onOpenJournal,
  onOpenTerms,
  onOpenPrivacy,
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
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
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
      className={`absolute z-50 bg-[#FFFFFF] rounded-[22px] border border-[#E8EBF0] shadow-[0_12px_36px_-6px_rgba(37,122,243,0.12)] p-2 transition-all animate-in fade-in zoom-in-95 duration-150 select-none ${
        collapsed
          ? 'bottom-2 left-[68px] w-64'
          : 'bottom-[calc(100%+10px)] left-2 right-2'
      }`}
      style={{ maxHeight: 'calc(100vh - 80px)', overflowY: 'auto' }}
      role="menu"
      aria-label="Account Menu"
    >
      {/* 1. ACCOUNT INFORMATION */}
      <div className="p-3 rounded-2xl bg-[#E7EFFC]/60 border border-[#E8EBF0] mb-2 flex items-center gap-2.5">
        <img
          src={profile.avatarUrl}
          alt={profile.name}
          className="w-9 h-9 rounded-full object-cover ring-2 ring-white shrink-0 shadow-2xs"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-bold text-[#191919] truncate">
              {profile.name}
            </span>
            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${getPlanBadgeClass(displayPlan)}`}>
              {displayPlan}
            </span>
          </div>
          <span className="text-[11px] text-[#858A91] truncate block mt-0.5">
            {profile.email}
          </span>
        </div>
      </div>

      {/* 2. ACCOUNT MENU */}
      <div className="py-1">
        <span className="text-[10px] font-bold text-[#858A91] uppercase tracking-wider px-2.5 py-1 block">
          Account Menu
        </span>

        <button
          onClick={() => handleAction(onOpenSettings)}
          className="w-full h-8.5 px-2.5 rounded-xl text-xs font-medium text-[#191919] hover:bg-[#F0F1F4] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <Settings className="w-3.5 h-3.5 text-[#858A91] group-hover:text-[#257AF3] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Settings</span>
        </button>

        <button
          onClick={() => handleAction(onOpenHelpDesk)}
          className="w-full h-8.5 px-2.5 rounded-xl text-xs font-medium text-[#191919] hover:bg-[#F0F1F4] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <LifeBuoy className="w-3.5 h-3.5 text-[#858A91] group-hover:text-[#257AF3] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Help Desk</span>
        </button>

        <button
          onClick={() => handleAction(onOpenUpgradePlan)}
          className="w-full h-8.5 px-2.5 rounded-xl text-xs font-medium text-[#257AF3] bg-[#E7EFFC]/40 hover:bg-[#E7EFFC] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#257AF3] shrink-0" />
          <span className="flex-1 text-left font-bold truncate">Upgrade Plan</span>
          <span className="text-[10px] font-bold text-[#257AF3] bg-white px-2 py-0.5 rounded-full border border-[#257AF3]/20 shadow-2xs">
            Save 40%
          </span>
        </button>
      </div>

      {/* Separator */}
      <div className="h-px bg-[#E8EBF0] my-1 mx-1" />

      {/* 3. MY INTERESTS */}
      <div className="py-1">
        <span className="text-[10px] font-bold text-[#858A91] uppercase tracking-wider px-2.5 py-1 block">
          My Interests
        </span>

        <button
          onClick={() => handleAction(onOpenHabits)}
          className="w-full h-8.5 px-2.5 rounded-xl text-xs font-medium text-[#191919] hover:bg-[#EFF6E9] hover:text-[#79B44B] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <Repeat className="w-3.5 h-3.5 text-[#858A91] group-hover:text-[#79B44B] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Habits</span>
        </button>

        <button
          onClick={() => handleAction(onOpenSkills)}
          className="w-full h-8.5 px-2.5 rounded-xl text-xs font-medium text-[#191919] hover:bg-[#FFF3E3] hover:text-[#E18D30] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <Lightbulb className="w-3.5 h-3.5 text-[#858A91] group-hover:text-[#E18D30] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Skills</span>
        </button>

        <button
          onClick={() => handleAction(onOpenJournal)}
          className="w-full h-8.5 px-2.5 rounded-xl text-xs font-medium text-[#191919] hover:bg-[#F0EBFC] hover:text-[#7046DC] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#858A91] group-hover:text-[#7046DC] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Journal</span>
        </button>
      </div>

      {/* Separator */}
      <div className="h-px bg-[#E8EBF0] my-1 mx-1" />

      {/* 4. LEGAL */}
      <div className="py-1">
        <span className="text-[10px] font-bold text-[#858A91] uppercase tracking-wider px-2.5 py-1 block">
          Legal
        </span>

        <button
          onClick={() => handleAction(onOpenTerms)}
          className="w-full h-8.5 px-2.5 rounded-xl text-xs font-medium text-[#191919] hover:bg-[#F0F1F4] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <FileText className="w-3.5 h-3.5 text-[#858A91] group-hover:text-[#191919] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Terms &amp; Conditions</span>
        </button>

        <button
          onClick={() => handleAction(onOpenPrivacy)}
          className="w-full h-8.5 px-2.5 rounded-xl text-xs font-medium text-[#191919] hover:bg-[#F0F1F4] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#858A91] group-hover:text-[#191919] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Privacy Policy</span>
        </button>
      </div>

      {/* Separator */}
      <div className="h-px bg-[#E8EBF0] my-1 mx-1" />

      {/* 5. ACCOUNT ACTION */}
      <div className="pt-0.5 pb-0.5">
        <button
          onClick={() => handleAction(onLogOut)}
          className="w-full h-8.5 px-2.5 rounded-xl text-xs font-semibold text-[#A43B4C] hover:bg-[#F6E7F1] flex items-center gap-2.5 transition-all cursor-pointer group"
          role="menuitem"
        >
          <LogOut className="w-3.5 h-3.5 text-[#A43B4C] transition-colors shrink-0" />
          <span className="flex-1 text-left truncate">Log Out</span>
        </button>
      </div>
    </div>
  );
};
