import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  Clock,
  Play,
  Pause,
  Image,
  Video,
  FileText,
  Sparkles,
} from 'lucide-react';
import { StatusUpdate } from '../../types';

interface StatusViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  statusList: StatusUpdate[];
  initialIndex?: number;
  onMarkAsViewed: (id: string) => void;
}

export const StatusViewerModal: React.FC<StatusViewerModalProps> = ({
  isOpen,
  onClose,
  statusList,
  initialIndex = 0,
  onMarkAsViewed,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hasLiked, setHasLiked] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex);
      setProgress(0);
      setHasLiked(false);
    }
  }, [isOpen, initialIndex]);

  const currentStatus = statusList[currentIndex];

  useEffect(() => {
    if (!isOpen || !currentStatus) return;

    onMarkAsViewed(currentStatus.id);

    if (isPaused) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentIndex < statusList.length - 1) {
            setCurrentIndex((c) => c + 1);
            return 0;
          } else {
            onClose();
            return 100;
          }
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isOpen, currentIndex, isPaused, currentStatus, statusList.length, onClose, onMarkAsViewed]);

  if (!isOpen || !currentStatus) return null;

  const handleNext = () => {
    if (currentIndex < statusList.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setProgress(0);
      setHasLiked(false);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setProgress(0);
      setHasLiked(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md h-[580px] bg-slate-950 rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex flex-col justify-between text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Progress Bars (WhatsApp / Story style) */}
        <div className="absolute top-3 inset-x-3 z-30 flex items-center gap-1.5">
          {statusList.map((st, i) => (
            <div key={st.id} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-100 ease-linear rounded-full"
                style={{
                  width:
                    i < currentIndex ? '100%' : i === currentIndex ? `${progress}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>

        {/* Top Header Author Row */}
        <div className="absolute top-6 inset-x-4 z-30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full ring-2 ring-[#2563EB] ring-offset-2 ring-offset-black overflow-hidden bg-slate-800">
              <img
                src={currentStatus.avatarUrl}
                alt={currentStatus.author}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold leading-none text-white">
                  {currentStatus.author}
                </span>
                <span className="text-[10px] bg-blue-500/30 text-blue-300 px-1.5 py-0.2 rounded border border-blue-400/20">
                  {currentStatus.authorRole}
                </span>
              </div>
              <span className="text-[10px] text-slate-300 mt-0.5 block">
                {currentStatus.timestamp}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              title={isPaused ? 'Resume' : 'Pause'}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="relative flex-1 flex flex-col justify-center items-center p-6 text-center z-10 overflow-hidden">
          {currentStatus.type === 'image' && currentStatus.mediaUrl && (
            <div className="absolute inset-0">
              <img
                src={currentStatus.mediaUrl}
                alt={currentStatus.title}
                className="w-full h-full object-cover filter brightness-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/60" />
            </div>
          )}

          {currentStatus.type === 'video' && (
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-950 via-slate-900 to-black flex items-center justify-center">
              {currentStatus.mediaUrl ? (
                <>
                  <img
                    src={currentStatus.mediaUrl}
                    alt={currentStatus.title}
                    className="w-full h-full object-cover opacity-40 filter blur-xs"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-[#2563EB]/80 border border-white/30 flex items-center justify-center text-white shadow-xl animate-pulse cursor-pointer">
                      <Play className="w-7 h-7 ml-1" />
                    </div>
                    <span className="text-xs font-medium text-slate-200 mt-2 bg-black/60 px-3 py-1 rounded-full">
                      Video Lesson Clip (00:58)
                    </span>
                  </div>
                </>
              ) : null}
            </div>
          )}

          {currentStatus.type === 'text' && (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-indigo-950 to-slate-950" />
          )}

          {/* Foreground Text & Card */}
          <div className="relative z-20 max-w-sm px-4 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-blue-200">
              {currentStatus.type === 'image' && <Image className="w-3 h-3" />}
              {currentStatus.type === 'video' && <Video className="w-3 h-3" />}
              {currentStatus.type === 'text' && <FileText className="w-3 h-3" />}
              <span className="capitalize">{currentStatus.type} Status</span>
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-white leading-snug drop-shadow-md">
              {currentStatus.title}
            </h3>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-normal bg-black/40 backdrop-blur-xs p-3.5 rounded-xl border border-white/10">
              {currentStatus.content}
            </p>
          </div>
        </div>

        {/* Navigation tap targets */}
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-black/40 text-white/80 hover:text-white hover:bg-black/60 disabled:opacity-0 transition-opacity"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={handleNext}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-black/40 text-white/80 hover:text-white hover:bg-black/60 transition-opacity"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Footer Interaction Bar */}
        <div className="relative z-30 p-3.5 bg-black/60 backdrop-blur-md border-t border-white/10 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setHasLiked(!hasLiked)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors ${
                hasLiked
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${hasLiked ? 'fill-rose-400' : ''}`} />
              <span>{(currentStatus.likesCount || 0) + (hasLiked ? 1 : 0)}</span>
            </button>
            <span className="text-[11px] text-slate-300">
              Story {currentIndex + 1} of {statusList.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-blue-300 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-500/30">
              Admin Verified
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
