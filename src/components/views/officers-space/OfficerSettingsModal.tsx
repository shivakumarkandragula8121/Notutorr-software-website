import React, { useState } from 'react';
import {
  Settings,
  X,
  Lock,
  KeyRound,
  Shield,
  CheckCircle2,
  AlertTriangle,
  User,
} from 'lucide-react';
import { OfficerAvatarAccount } from '../../../types/officersSpace';
import { AVATAR_PRESETS } from '../../../data/officersSpaceData';

interface OfficerSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  avatarAccount: OfficerAvatarAccount;
  onUpdateAvatarPic: (picId: string) => void;
  onUpdatePassword: (newPass: string) => void;
}

export const OfficerSettingsModal: React.FC<OfficerSettingsModalProps> = ({
  isOpen,
  onClose,
  avatarAccount,
  onUpdateAvatarPic,
  onUpdatePassword,
}) => {
  const [selectedPic, setSelectedPic] = useState(avatarAccount.avatarPic);
  const [newPassword, setNewPassword] = useState('');
  const [passSaved, setPassSaved] = useState(false);
  const [passError, setPassError] = useState('');

  if (!isOpen) return null;

  const handleSavePic = (picId: string) => {
    setSelectedPic(picId);
    onUpdateAvatarPic(picId);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    if (!newPassword.trim() || newPassword.length < 4) {
      setPassError('Password must be at least 4 characters.');
      return;
    }
    onUpdatePassword(newPassword);
    setPassSaved(true);
    setNewPassword('');
    setTimeout(() => setPassSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg max-h-[90vh] rounded-3xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white tracking-wide uppercase">
                Officer Avatar Settings
              </h3>
              <p className="text-[11px] text-slate-300 font-medium">
                Manage your credentials, emblem, and security
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-left">
          {/* Lifetime Locked Box */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 leading-relaxed font-medium">
              <span className="font-bold text-slate-900 block mb-0.5">Permanent Lifetime Identity:</span>
              Avatar Name: <strong className="text-slate-800">{avatarAccount.avatarName}</strong> · Handle:{' '}
              <strong className="text-amber-700 font-mono">{avatarAccount.avatarUserId}</strong> ({avatarAccount.cadre}).
              <span className="block text-[10px] text-slate-400 mt-1">
                These credentials cannot be modified lifetime. Only your emblem and password can be updated.
              </span>
            </div>
          </div>

          {/* 1. Change Profile Pic */}
          <div>
            <label className="text-xs font-bold text-slate-800 block mb-2">
              Update Officer Emblem (Profile Picture):
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {AVATAR_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSavePic(p.id)}
                  className={`p-2.5 rounded-2xl flex flex-col items-center justify-center transition-all ${
                    selectedPic === p.id
                      ? 'bg-amber-50 border-2 border-amber-500 shadow-md scale-105'
                      : 'bg-slate-50 border border-slate-200 hover:bg-white'
                  }`}
                  title={p.name}
                >
                  <span className="text-2xl">{p.symbol}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Change Password */}
          <div>
            <label className="text-xs font-bold text-slate-800 block mb-1">
              Change Security Password:
            </label>
            <form onSubmit={handleSavePassword} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new private password"
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-xs"
                >
                  Update
                </button>
              </div>
              {passError && <span className="text-xs text-rose-600 font-semibold">{passError}</span>}
              {passSaved && (
                <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Password updated successfully.
                </span>
              )}
            </form>
          </div>

          {/* 3. Account Status & Moderation Standing */}
          <div className="pt-2 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-800 block mb-2">
              Disciplinary & Standing Record:
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Reports Against Account</span>
                <span className="text-base font-extrabold text-slate-800 mt-0.5 block">
                  {avatarAccount.reportsReceived} / 10
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  10 reports = Automated Suspension
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">False Reporting Notices</span>
                <span className="text-base font-extrabold text-slate-800 mt-0.5 block">
                  {avatarAccount.noticesReceived} / 5
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  5 notices = Account on Hold
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
