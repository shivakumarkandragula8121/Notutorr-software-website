import React, { useState } from 'react';
import { X, Lock, Download, Trash2, Shield, Check } from 'lucide-react';
import type { JournalSettings } from '../../../types/journal';

interface JournalSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: JournalSettings;
  onSavePin: (pin: string | null) => void;
  onExportData: () => void;
  onDeleteAllData: () => void;
}

export const JournalSettingsModal: React.FC<JournalSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSavePin,
  onExportData,
  onDeleteAllData,
}) => {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [confirmDeleteText, setConfirmDeleteText] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!isOpen) return null;

  const handleSetPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pin)) {
      setPinError('PIN must be exactly 4 digits.');
      return;
    }
    if (pin !== confirmPin) {
      setPinError('PINs do not match.');
      return;
    }
    onSavePin(pin);
    setPin('');
    setConfirmPin('');
    setPinError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#101319] rounded-3xl border border-[#293A52] shadow-2xl overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#293A52] bg-[#141B26]">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#3294FF]" />
            <h3 className="font-serif text-base font-bold text-[#F4F7FC]">
              Privacy, Security &amp; Data
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          {/* PIN Protection */}
          <form onSubmit={handleSetPin} className="space-y-3 bg-[#141B26] border border-[#293A52] rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#3294FF]" />
                <span className="text-xs font-bold text-[#F4F7FC]">4-Digit Journal PIN Lock</span>
              </div>
              {settings.isPinLocked && (
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Check className="w-3 h-3" /> Active
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#A6B1C2]">
              Require a 4-digit PIN before opening your private journals.
            </p>
            {pinError && (
              <div className="text-xs text-rose-400 font-semibold bg-rose-500/15 px-3 py-1.5 rounded-lg">
                {pinError}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <input
                type="password"
                maxLength={4}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, ''));
                  setPinError('');
                }}
                placeholder="New PIN"
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-center text-sm font-mono text-[#F4F7FC]"
              />
              <input
                type="password"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => {
                  setConfirmPin(e.target.value.replace(/\D/g, ''));
                  setPinError('');
                }}
                placeholder="Confirm"
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-center text-sm font-mono text-[#F4F7FC]"
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              {settings.isPinLocked ? (
                <button
                  type="button"
                  onClick={() => onSavePin(null)}
                  className="text-xs font-bold text-rose-400 hover:underline cursor-pointer"
                >
                  Disable PIN Lock
                </button>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white cursor-pointer"
              >
                {settings.isPinLocked ? 'Update PIN' : 'Enable PIN'}
              </button>
            </div>
          </form>

          {/* Data Export */}
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-xs font-bold text-[#F4F7FC]">Export Personal Archive</h4>
              <p className="text-[11px] text-[#A6B1C2] mt-0.5">
                Download all your journals, folders, and entries as a JSON backup.
              </p>
            </div>
            <button
              type="button"
              onClick={onExportData}
              className="px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-bold text-[#3294FF] flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </div>

          {/* Delete Account Journal Data */}
          <div className="bg-rose-500/5 border border-rose-500/25 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-rose-400">Delete All Journal Data</h4>
                <p className="text-[11px] text-[#A6B1C2] mt-0.5">
                  Permanently remove all journals, folders, and entries from your account.
                </p>
              </div>
              {!showDeleteConfirm && (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-3 py-1.5 rounded-xl border border-rose-500/40 text-xs font-bold text-rose-400 hover:bg-rose-500/15 shrink-0 cursor-pointer"
                >
                  Delete Data
                </button>
              )}
            </div>

            {showDeleteConfirm && (
              <div className="space-y-2 pt-2 border-t border-rose-500/20">
                <p className="text-[11px] text-rose-300 font-medium">
                  Type <strong>DELETE</strong> to confirm permanent removal:
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={confirmDeleteText}
                    onChange={(e) => setConfirmDeleteText(e.target.value)}
                    placeholder="DELETE"
                    className="flex-1 h-8 px-3 rounded-lg bg-[#101319] border border-rose-500/30 text-xs text-[#F4F7FC]"
                  />
                  <button
                    type="button"
                    disabled={confirmDeleteText !== 'DELETE'}
                    onClick={() => {
                      onDeleteAllData();
                      setShowDeleteConfirm(false);
                      setConfirmDeleteText('');
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirm</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
