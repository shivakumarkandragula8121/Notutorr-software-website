import React from 'react';
import { X, LogOut, ShieldAlert } from 'lucide-react';

interface LogOutOtherDevicesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  otherDevicesCount: number;
}

export const LogOutOtherDevicesModal: React.FC<LogOutOtherDevicesModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  otherDevicesCount,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <LogOut className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Log Out Other Devices</h3>
              <p className="text-xs text-slate-500">Terminate active remote sessions</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to log out of all <strong className="text-slate-900">{otherDevicesCount} other active devices</strong>?
          </p>
          <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
            You will remain logged in on this current workstation. Any other phone, tablet, or secondary computer will require re-entering your credentials.
          </p>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
            >
              Log Out {otherDevicesCount} Devices
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
