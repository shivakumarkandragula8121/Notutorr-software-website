import React, { useState } from 'react';
import { X, ShieldCheck, QrCode, KeyRound, CheckCircle2 } from 'lucide-react';

interface TwoFactorModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEnabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export const TwoFactorModal: React.FC<TwoFactorModalProps> = ({
  isOpen,
  onClose,
  isEnabled,
  onToggle,
}) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!isEnabled) {
      if (code.trim().length !== 6) {
        setError('Please enter the 6-digit verification code from your authenticator app.');
        return;
      }
      onToggle(true);
    } else {
      onToggle(false);
    }
    setCode('');
    setError(null);
    onClose();
  };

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
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {isEnabled ? 'Disable Two-Factor Authentication' : 'Setup Two-Factor Authentication'}
              </h3>
              <p className="text-xs text-slate-500">Enhanced security for aspirant accounts</p>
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

        <div className="p-5 space-y-4">
          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          {!isEnabled ? (
            <>
              <p className="text-xs text-slate-600 leading-relaxed">
                Scan this QR code using Google Authenticator, Microsoft Authenticator, or 1Password to bind your account.
              </p>

              {/* QR Box */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center space-y-2">
                <div className="w-32 h-32 bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-center shadow-2xs">
                  <QrCode className="w-24 h-24 text-slate-800" />
                </div>
                <span className="text-[11px] font-mono font-bold text-slate-600 tracking-wider">
                  KEY: NT-UPSC-2027-AUTH-SEC
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Enter 6-Digit Authenticator Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full px-3 py-2 text-center tracking-widest font-mono text-sm font-bold rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </>
          ) : (
            <div className="py-2 space-y-2 text-xs text-slate-600 leading-relaxed">
              <p>
                Two-Factor Authentication is currently <strong className="text-emerald-700">active</strong> on your account.
              </p>
              <p>
                Disabling 2FA will reduce your account security against unauthorized sign-in attempts. Are you sure you wish to turn it off?
              </p>
            </div>
          )}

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
              onClick={handleConfirm}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95 ${
                isEnabled
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isEnabled ? 'Disable 2FA' : 'Verify & Enable 2FA'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
