import React from 'react';
import { Play, Pause, RotateCcw, X, BellRing, Check, Coffee } from 'lucide-react';

interface PomodoroModalProps {
  isOpen: boolean;
  onClose: () => void;
  secondsLeft: number;
  isRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: (durationMinutes?: number) => void;
  sessionCount: number;
}

export const PomodoroModal: React.FC<PomodoroModalProps> = ({
  isOpen,
  onClose,
  secondsLeft,
  isRunning,
  onToggleTimer,
  onResetTimer,
  sessionCount,
}) => {
  if (!isOpen) return null;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div
        className="w-full max-w-sm bg-white rounded-xl border border-[#E8EAF0] shadow-xl overflow-hidden p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-md text-[#747B86] hover:text-[#202124] hover:bg-[#F7F8FA]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#747B86]">
            Deep Focus Study Session
          </div>
          <h3 className="text-base font-bold text-[#202124] mt-1">
            UPSC Pomodoro Timer
          </h3>

          {/* Quick preset tabs */}
          <div className="flex items-center justify-center gap-1.5 mt-4 p-1 bg-[#F7F8FA] rounded-lg border border-[#E8EAF0] text-xs">
            <button
              onClick={() => onResetTimer(25)}
              className="px-3 py-1 rounded-md font-medium text-[#202124] hover:bg-white transition-colors"
            >
              25m Standard
            </button>
            <button
              onClick={() => onResetTimer(50)}
              className="px-3 py-1 rounded-md font-medium text-[#202124] hover:bg-white transition-colors"
            >
              50m Mains Deep
            </button>
            <button
              onClick={() => onResetTimer(5)}
              className="px-3 py-1 rounded-md font-medium text-[#202124] hover:bg-white transition-colors flex items-center gap-1"
            >
              <Coffee className="w-3 h-3 text-amber-600" />
              5m Break
            </button>
          </div>

          {/* Big Digital Display */}
          <div className="my-8">
            <span className="text-6xl font-mono font-bold tracking-tight text-[#202124] tabular-nums">
              {formattedTime}
            </span>
            <div className="text-xs text-[#747B86] mt-2 flex items-center justify-center gap-2">
              <BellRing className="w-3 h-3 text-[#2563EB]" />
              <span>Completed Sessions Today: <strong className="text-[#202124]">{sessionCount}</strong></span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => onResetTimer()}
              className="p-3 rounded-full border border-[#E8EAF0] text-[#747B86] hover:text-[#202124] hover:bg-[#F7F8FA] transition-colors"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={onToggleTimer}
              className={`px-6 py-3 rounded-full font-medium text-sm flex items-center gap-2 shadow-sm transition-all ${
                isRunning
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-[#2563EB] hover:bg-blue-700 text-white'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4 fill-white" />
                  Pause Focus
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  Start Focus
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-[#A0A6B2] mt-6">
            Tip: 50-minute blocks with 10-minute active recall breaks provide peak retention for GS Paper 1-4 syllabus.
          </p>
        </div>
      </div>
    </div>
  );
};
