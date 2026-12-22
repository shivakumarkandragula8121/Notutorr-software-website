import React from 'react';
import {
  ChevronRight,
  Zap,
  BarChart3,
  Settings,
  Bookmark,
  LifeBuoy,
  FileText,
  CalendarDays,
  CheckSquare,
  Compass,
  BookMarked,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { AspirantProfile, NavigationModuleId } from '../../types';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from '../../assets';
import { hapticTap } from '../../utils/mobileNative';

interface MobileProfileViewProps {
  profile: AspirantProfile;
  onSelectModule: (id: NavigationModuleId) => void;
  onOpenUpgradePlan: () => void;
  onOpenTerms: () => void;
  onLogOut: () => void;
}

export const MobileProfileView: React.FC<MobileProfileViewProps> = ({
  profile,
  onSelectModule,
  onOpenUpgradePlan,
  onOpenTerms,
  onLogOut,
}) => {
  const completionFields = [
    profile.name,
    profile.email,
    profile.examTarget,
    profile.optionalSubject,
    profile.state,
    profile.phone,
  ];
  const filledCount = completionFields.filter((v) => Boolean(v && String(v).trim())).length;
  const completionPct = Math.round((filledCount / completionFields.length) * 100);

  const openModule = (id: NavigationModuleId) => {
    hapticTap('light');
    onSelectModule(id);
  };

  return (
    <div className="min-h-full mobile-edtech-grid pb-28">
      {/* Green Profile Completion Banner */}
      <div className="bg-[#ECFDF5] border-b border-[#A7F3D0]">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-[13.5px] font-semibold text-[#065F46]">
            Profile <span className="font-extrabold">{completionPct}%</span> complete
          </p>
          <button
            type="button"
            onClick={() => openModule('settings')}
            className="sprint-press inline-flex items-center gap-0.5 text-[13.5px] font-bold text-[#059669]"
          >
            Edit <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="h-1 w-full bg-[#D1FAE5]">
          <div
            className="h-full bg-[#10B981] transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* Profile Card + Purple Join SUPER Banner */}
        <div className="overflow-hidden rounded-[22px] border border-[#E2E8F0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
          <div className="flex items-center gap-4 p-4">
            <img
              src={profile.avatarUrl || NOTUTORR_LOGO}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
              }}
              alt={profile.name || 'Aspirant'}
              className="h-16 w-16 rounded-2xl object-cover border border-[#E2E8F0] shadow-xs"
            />
            <div className="min-w-0 flex-1">
              <h2 className="sprint-heading text-[20px] font-extrabold text-[#0F172A] truncate">
                {profile.name || 'Aspirant'}
              </h2>
              <p className="text-[12.5px] font-medium text-[#64748B] truncate">
                {profile.email || profile.examTarget || 'UPSC CSE Aspirant'}
              </p>
              {profile.registrationCode && (
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#2563EB]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  ID: {profile.registrationCode}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              hapticTap('light');
              onOpenUpgradePlan();
            }}
            className="mobile-keep-white sprint-press flex w-full items-center justify-between bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] px-4 py-3.5 text-white"
          >
            <span className="inline-flex items-center gap-2.5 sprint-heading text-[15px] font-bold text-white">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#7C3AED]">
                <Zap className="h-3.5 w-3.5 fill-[#7C3AED] text-[#7C3AED]" />
              </span>
              {profile.planName && profile.planName !== 'Free'
                ? `${profile.planName} Plan Active`
                : 'Join SUPER / Pro'}
            </span>
            <ChevronRight className="h-5 w-5 text-white" />
          </button>
        </div>

        {/* My Progress Card */}
        <button
          type="button"
          onClick={() => openModule('aspirants-performance')}
          className="sprint-press mobile-card-elevated flex w-full items-center justify-between px-4 py-4"
        >
          <span className="inline-flex items-center gap-3 sprint-heading text-[16px] font-bold text-[#0F172A]">
            <BarChart3 className="h-5 w-5 text-[#2563EB]" />
            My Progress
          </span>
          <ChevronRight className="h-5 w-5 text-[#64748B]" />
        </button>

        {/* Clean White Menu Card */}
        <div className="mobile-card-elevated divide-y divide-[#F1F5F9] overflow-hidden">
          {[
            { label: 'Study Plan', icon: CalendarDays, action: () => openModule('study-plan') },
            { label: 'My Notebook & Bookmarks', icon: Bookmark, action: () => openModule('notebook') },
            { label: 'Habit Tracker', icon: CheckSquare, action: () => openModule('habits') },
            { label: 'Skill Matrix', icon: Compass, action: () => openModule('skills') },
            { label: 'Private Journal', icon: BookMarked, action: () => openModule('journal') },
            { label: 'Settings', icon: Settings, action: () => openModule('settings') },
            { label: 'Help & Support', icon: LifeBuoy, action: () => openModule('help-desk') },
            { label: 'Terms & Privacy', icon: FileText, action: onOpenTerms },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  hapticTap('light');
                  item.action();
                }}
                className="sprint-press flex w-full items-center justify-between px-4 py-3.5 text-left"
              >
                <span className="inline-flex items-center gap-3.5 text-[15px] font-semibold text-[#0F172A]">
                  <Icon className="h-5 w-5 text-[#334155]" />
                  {item.label}
                </span>
                <ChevronRight className="h-4.5 w-4.5 text-[#94A3B8]" />
              </button>
            );
          })}
        </div>

        {/* Sign Out */}
        <button
          type="button"
          onClick={() => {
            hapticTap('medium');
            onLogOut();
          }}
          className="sprint-press mobile-card-elevated flex w-full items-center justify-center gap-2 py-3.5 text-[15px] font-bold text-[#DC2626]"
        >
          <LogOut className="h-4.5 w-4.5" />
          Log Out
        </button>
      </div>
    </div>
  );
};
