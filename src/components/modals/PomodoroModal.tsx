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
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div
        className="w-full max-w-sm bg-[#172235] rounded-[16px] border border-[#293A52] shadow-2xl overflow-hidden p-6 relative text-[#F4F7FC]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-md text-[#778397] hover:text-[#F4F7FC] hover:bg-[#1B293D]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#3294FF]">
            Deep Focus Study Session
          </div>
          <h3 className="text-base font-bold text-[#F4F7FC] mt-1">
            UPSC Pomodoro Timer
          </h3>

          {/* Quick preset tabs */}
          <div className="flex items-center justify-center gap-1.5 mt-4 p-1 bg-[#141B26] rounded-[10px] border border-[#293A52] text-xs">
            <button
              onClick={() => onResetTimer(25)}
              className="px-3 py-1 rounded-[6px] font-medium text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] transition-colors"
            >
              25m Standard
            </button>
            <button
              onClick={() => onResetTimer(50)}
              className="px-3 py-1 rounded-[6px] font-medium text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] transition-colors"
            >
              50m Mains Deep
            </button>
            <button
              onClick={() => onResetTimer(5)}
              className="px-3 py-1 rounded-[6px] font-medium text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] transition-colors flex items-center gap-1"
            >
              <Coffee className="w-3 h-3 text-amber-400" />
              5m Break
            </button>
          </div>

          {/* Big Digital Display */}
          <div className="my-8">
            <span className="text-6xl font-mono font-bold tracking-tight text-[#F4F7FC] tabular-nums">
              {formattedTime}
            </span>
            <div className="text-xs text-[#A6B1C2] mt-2 flex items-center justify-center gap-2">
              <BellRing className="w-3 h-3 text-[#3294FF]" />
              <span>Completed Sessions Today: <strong className="text-[#F4F7FC]">{sessionCount}</strong></span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => onResetTimer()}
              className="p-3 rounded-full border border-[#293A52] bg-[#141B26] text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D] transition-colors"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={onToggleTimer}
              className={`px-6 py-3 rounded-full font-semibold text-sm flex items-center gap-2 shadow-md transition-all ${
                isRunning
                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                  : 'bg-[#1677F8] hover:bg-[#3294FF] text-white shadow-blue-500/25'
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

          <p className="text-[11px] text-[#778397] mt-6">
            Tip: 50-minute blocks with 10-minute active recall breaks provide peak retention for GS Paper 1-4 syllabus.
          </p>
        </div>
      </div>
    </div>
  );
};
