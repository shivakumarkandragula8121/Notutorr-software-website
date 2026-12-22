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
    <div className="w-full min-h-[600px] flex items-center justify-center p-6 bg-[#080C13]">
      <div className="w-full max-w-sm bg-[#141B26] rounded-3xl border border-[#293A52] shadow-xl p-8 text-center animate-in zoom-in-95 duration-200">
        <div className="w-16 h-16 rounded-2xl bg-[#172235] text-[#3294FF] flex items-center justify-center mx-auto mb-4 shadow-xs border border-[#293A52]">
          <Lock className="w-8 h-8" />
        </div>

        <h2 className="font-serif text-xl font-black text-[#F4F7FC] tracking-tight">
          Private Journal
        </h2>
        <p className="text-xs text-[#A6B1C2] mt-1 mb-6">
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
                    ? 'bg-[#1677F8] scale-110 shadow-xs'
                    : 'bg-[#293A52]'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <p className="text-xs font-semibold text-rose-400 mb-4 animate-shake">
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
              className="h-12 rounded-2xl bg-[#101319] hover:bg-[#172235] text-base font-bold text-[#F4F7FC] active:scale-95 transition-all shadow-2xs border border-[#293A52] cursor-pointer"
            >
              {d}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-12 rounded-2xl bg-[#101319] hover:bg-[#172235] text-base font-bold text-[#F4F7FC] active:scale-95 transition-all shadow-2xs border border-[#293A52] cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="h-12 rounded-2xl bg-[#101319] hover:bg-rose-500/15 text-xs font-bold text-[#A6B1C2] hover:text-rose-400 active:scale-95 transition-all shadow-2xs border border-[#293A52] cursor-pointer flex items-center justify-center"
          >
            Delete
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#A6B1C2]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Private &amp; locally encrypted</span>
        </div>
      </div>
    </div>
  );
};
