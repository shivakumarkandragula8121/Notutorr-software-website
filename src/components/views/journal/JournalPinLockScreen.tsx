import React, { useState } from 'react';
import { Lock, KeyRound, Unlock, ShieldCheck } from 'lucide-react';

interface JournalPinLockScreenProps {
  onUnlock: (enteredPin: string) => boolean;
  onForgotPin?: () => void;
}

export const JournalPinLockScreen: React.FC<JournalPinLockScreenProps> = ({
  onUnlock,
  onForgotPin,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setError(false);

      if (nextPin.length === 4) {
        setTimeout(() => {
          const success = onUnlock(nextPin);
          if (!success) {
            setError(true);
            setPin('');
          }
        }, 100);
      }
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  return (
    <div className="w-full min-h-[600px] flex items-center justify-center p-6 bg-[#FAF8F5]">
      <div className="w-full max-w-sm bg-white rounded-3xl border border-[#EAE5E0] shadow-xl p-8 text-center animate-in zoom-in-95 duration-200">
        <div className="w-16 h-16 rounded-2xl bg-[#EDE0D4] text-[#80563E] flex items-center justify-center mx-auto mb-4 shadow-xs border border-[#EAE5E0]">
          <Lock className="w-8 h-8" />
        </div>

        <h2 className="font-serif text-xl font-black text-[#262321] tracking-tight">
          Private Journal
        </h2>
        <p className="text-xs text-[#89837D] mt-1 mb-6">
          Enter your 4-digit security PIN to unlock your personal thoughts and memories.
        </p>

        {/* PIN Dots */}
        <div className="flex items-center justify-center gap-3 mb-6">
          {[0, 1, 2, 3].map((index) => {
            const filled = pin.length > index;
            return (
              <div
                key={index}
                className={`w-3.5 h-3.5 rounded-full transition-all duration-200 ${
                  error
                    ? 'bg-rose-500 scale-110'
                    : filled
                    ? 'bg-[#80563E] scale-110 shadow-xs'
                    : 'bg-[#EDE0D4]'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <p className="text-xs font-semibold text-rose-600 mb-4 animate-shake">
            Incorrect PIN. Please try again.
          </p>
        )}

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              type="button"
              key={d}
              onClick={() => handleDigit(d)}
              className="h-12 rounded-2xl bg-[#FAF8F5] hover:bg-[#EDE0D4] text-base font-bold text-[#262321] active:scale-95 transition-all shadow-2xs border border-[#EAE5E0] cursor-pointer"
            >
              {d}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-12 rounded-2xl bg-[#FAF8F5] hover:bg-[#EDE0D4] text-base font-bold text-[#262321] active:scale-95 transition-all shadow-2xs border border-[#EAE5E0] cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="h-12 rounded-2xl bg-[#FAF8F5] hover:bg-rose-50 text-xs font-bold text-slate-500 hover:text-rose-600 active:scale-95 transition-all shadow-2xs border border-[#EAE5E0] cursor-pointer flex items-center justify-center"
          >
            Delete
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#89837D]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#5B8266]" />
          <span>Private &amp; locally encrypted</span>
        </div>
      </div>
    </div>
  );
};
