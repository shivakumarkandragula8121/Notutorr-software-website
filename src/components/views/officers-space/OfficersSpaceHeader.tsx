import React, { useState, useRef, useEffect } from 'react';
import {
  Shield,
  Bell,
  Settings,
  Search,
  BookOpen,
  LogOut,
  Star,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { OfficerAvatarAccount, OfficerNotification } from '../../../types/officersSpace';
import { AVATAR_PRESETS } from '../../../data/officersSpaceData';

interface OfficersSpaceHeaderProps {
  avatarAccount: OfficerAvatarAccount;
  notifications: OfficerNotification[];
  onOpenCharter: () => void;
  onOpenSettings: () => void;
  onExitSpace: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const OfficersSpaceHeader: React.FC<OfficersSpaceHeaderProps> = ({
  avatarAccount,
  notifications,
  onOpenCharter,
  onOpenSettings,
  onExitSpace,
  searchQuery,
  onSearchChange,
}) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifs(false);
      }
    }
    if (showNotifs) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifs]);

  const preset = AVATAR_PRESETS.find((p) => p.id === avatarAccount.avatarPic) || AVATAR_PRESETS[0];

  return (
    <header className="w-full shrink-0 bg-white border-b border-[#E8E5DF] shadow-[0_4px_12px_-2px_rgba(100,116,139,0.04)] px-4 sm:px-6 py-3 select-none sticky top-0 z-30">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* LEFT: BRANDING & EQUALITY MOTTO */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-600 to-yellow-600 text-white flex items-center justify-center shadow-sm">
              <Shield className="w-5 h-5 text-amber-100" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-extrabold text-slate-900 tracking-tight">
                  Officers Space
                </h1>
                <span className="text-[10px] font-black text-amber-700 bg-amber-100/70 px-1.5 py-0.2 rounded font-mono uppercase">
                  UPSC CSE
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                No masters · No juniors · Everyone equal
              </p>
            </div>
          </div>

          {/* Mobile exit/settings */}
          <div className="flex sm:hidden items-center gap-2">
            <button
              type="button"
              onClick={onOpenSettings}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onExitSpace}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* CENTER: SEARCH BAR */}
        <div className="w-full sm:max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search discussions, case studies, or @officer..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-2xl bg-slate-100/80 border border-slate-200/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition-all font-medium text-slate-800 placeholder:text-slate-400"
          />
        </div>

        {/* RIGHT: USER PROFILE, NOTIFICATIONS & CONTROLS */}
        <div className="hidden sm:flex items-center gap-3">
          {/* Integrity Charter Button */}
          <button
            type="button"
            onClick={onOpenCharter}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100/70 border border-amber-200/70 text-amber-800 text-xs font-bold transition-colors shadow-2xs"
            title="View Officer Integrity Charter"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-700" />
            <span>Officer Charter</span>
          </button>

          {/* Notifications Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setShowNotifs(!showNotifs)}
              className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-800">Officer Notifications</span>
                  <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                    {unreadCount} New
                  </span>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-2.5 hover:bg-slate-50 transition-colors text-left">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{n.title}</span>
                        <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 font-medium leading-snug">
                        {n.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Avatar Badge */}
          <div
            onClick={onOpenSettings}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 cursor-pointer transition-all"
            title="Click to view Avatar details & settings"
          >
            <div
              className={`w-7 h-7 rounded-xl bg-gradient-to-br ${preset.bgGradient} flex items-center justify-center text-sm shadow-xs`}
            >
              {preset.symbol}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold text-slate-800 leading-none">
                  {avatarAccount.avatarName}
                </span>
                <span className="text-[10px] font-bold text-amber-600 flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
                  {avatarAccount.starsReceived}
                </span>
              </div>
              <span className="text-[10px] font-medium text-slate-500 font-mono leading-none">
                {avatarAccount.avatarUserId}
              </span>
            </div>
          </div>

          {/* Settings Icon */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
            title="Avatar Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Exit / Gate Button */}
          <button
            type="button"
            onClick={onExitSpace}
            className="p-2 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            title="Exit Officers Space"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
