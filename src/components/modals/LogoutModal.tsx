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
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-[#172235] rounded-[16px] border border-[#293A52] shadow-2xl p-6 text-center animate-in zoom-in-95 duration-150 text-[#F4F7FC]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-full bg-[#251820] text-rose-400 flex items-center justify-center mx-auto mb-4 border border-rose-500/40">
          <LogOut className="w-6 h-6" />
        </div>

        <h3 className="text-base font-bold text-[#F4F7FC]">
          Log Out of NOTUTORR IAS?
        </h3>
        <p className="text-xs text-[#A6B1C2] mt-2 leading-relaxed">
          You are currently signed in as <span className="font-semibold text-[#F4F7FC]">{profile.name}</span> ({profile.email}). Your study timer and unsaved notes will be safely preserved.
        </p>

        <div className="mt-6 flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 px-3 border border-[#293A52] rounded-[10px] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirmLogout}
            className="flex-1 py-2 px-3 bg-rose-600 hover:bg-rose-500 text-white rounded-[10px] text-xs font-semibold shadow-md transition-colors cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};
