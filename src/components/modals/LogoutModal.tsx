import React from 'react';
import { LogOut, AlertTriangle, X } from 'lucide-react';
import { AspirantProfile } from '../../types';

interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmLogout: () => void;
  profile: AspirantProfile;
}

export const LogoutModal: React.FC<LogoutModalProps> = ({
  isOpen,
  onClose,
  onConfirmLogout,
  profile,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-2xl border border-[#E8EAF0] shadow-2xl p-6 text-center animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-100">
          <LogOut className="w-6 h-6" />
        </div>

        <h3 className="text-base font-bold text-[#0F172A]">
          Log Out of NOTUTORR IAS?
        </h3>
        <p className="text-xs text-[#64748B] mt-2 leading-relaxed">
          You are currently signed in as <span className="font-semibold text-[#0F172A]">{profile.name}</span> ({profile.email}). Your study timer and unsaved notes will be safely preserved.
        </p>

        <div className="mt-6 flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 px-3 border border-[#E8EAF0] rounded-lg text-xs font-semibold text-[#64748B] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirmLogout}
            className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};
