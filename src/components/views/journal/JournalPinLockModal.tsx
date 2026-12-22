import React, { useState } from 'react';
import { Lock, KeyRound, Check, ShieldAlert, X } from 'lucide-react';

interface JournalPinLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSavePin: (pin: string | null) => void;
  isCurrentlyLocked: boolean;
}

export const JournalPinLockModal: React.FC<JournalPinLockModalProps> = ({
  isOpen,
  onClose,
  onSavePin,
  isCurrentlyLocked,
}) => {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4 || !/^\d+$/.test(pin)) {
      setError('PIN must be exactly 4 digits.');
      return;
    }
    if (pin !== confirmPin) {
      setError('PINs do not match.');
      return;
    }

    onSavePin(pin);
    onClose();
  };

  const handleRemovePin = () => {
    onSavePin(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-sm bg-[#101319] rounded-3xl shadow-2xl border border-[#293A52] overflow-hidden transform transition-all animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#293A52] bg-[#141B26]">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#3294FF]" />
            <h3 className="font-serif text-base font-bold text-[#F4F7FC]">
              Journal Privacy &amp; Lock
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          <p className="text-xs text-[#A6B1C2] leading-relaxed">
            Set an optional 4-digit security PIN to lock your personal journal and thoughts.
          </p>

          {error && (
            <div className="p-2.5 text-xs font-semibold text-rose-400 bg-rose-500/15 border border-rose-500/30 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">
              Enter 4-Digit PIN
            </label>
            <input
              type="password"
              maxLength={4}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, ''));
                if (error) setError('');
              }}
              placeholder="••••"
              className="w-full h-11 text-center text-xl tracking-widest font-mono rounded-xl border border-[#293A52] bg-[#141B26] text-[#F4F7FC] focus:outline-hidden focus:ring-2 focus:ring-[#1677F8]/30 focus:border-[#1677F8]"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">
              Confirm 4-Digit PIN
            </label>
            <input
              type="password"
              maxLength={4}
              value={confirmPin}
              onChange={(e) => {
                setConfirmPin(e.target.value.replace(/\D/g, ''));
                if (error) setError('');
              }}
              placeholder="••••"
              className="w-full h-11 text-center text-xl tracking-widest font-mono rounded-xl border border-[#293A52] bg-[#141B26] text-[#F4F7FC] focus:outline-hidden focus:ring-2 focus:ring-[#1677F8]/30 focus:border-[#1677F8]"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {isCurrentlyLocked ? (
              <button
                type="button"
                onClick={handleRemovePin}
                className="text-xs font-bold text-rose-400 hover:underline cursor-pointer"
              >
                Disable PIN Lock
              </button>
            ) : <span />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-semibold text-[#A6B1C2] hover:bg-[#172235] rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-[#1677F8] hover:bg-[#1365D6] rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Set PIN
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
