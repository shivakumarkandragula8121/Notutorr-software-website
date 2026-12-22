import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { AdminBroadcast } from '../../types/admin';
import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from 'lucide-react';

export const PlatformBroadcastTicker: React.FC = () => {
  const [activeBroadcast, setActiveBroadcast] = useState<AdminBroadcast | null>(() => {
    try {
      const cfg = adminService.getConfig();
      return cfg.broadcasts.find((b) => b.isActive) || null;
    } catch (e) {
      return null;
    }
  });

  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const cfg = adminService.getConfig();
        const found = cfg.broadcasts.find((b) => b.isActive) || null;
        setActiveBroadcast((prev) => {
          if (
            prev?.id !== found?.id ||
            prev?.title !== found?.title ||
            prev?.message !== found?.message ||
            prev?.type !== found?.type
          ) {
            setIsDismissed(false);
          }
          return found;
        });
      } catch (e) {}
    };
    const stopLiveSync = adminService.startLiveSync();
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => {
      window.removeEventListener('notutorr:admin_updated', handleUpdate);
      stopLiveSync();
    };
  }, []);

  if (!activeBroadcast || isDismissed) return null;

  const getStyle = () => {
    switch (activeBroadcast.type) {
      case 'urgent':
        return {
          bg: 'bg-[#251820] text-rose-200',
          icon: <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />,
        };
      case 'warning':
        return {
          bg: 'bg-[#282116] text-amber-200',
          icon: <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />,
        };
      case 'success':
        return {
          bg: 'bg-[#12282B] text-teal-200',
          icon: <CheckCircle className="w-4 h-4 shrink-0 text-[#00C4D0]" />,
        };
      default:
        return {
          bg: 'bg-[#172235] text-[#F4F7FC]',
          icon: <Info className="w-4 h-4 shrink-0 text-[#3294FF]" />,
        };
    }
  };

  const style = getStyle();

  return (
    <div
      className={`w-full px-4 py-2 text-xs flex items-center justify-between gap-3 shadow-sm shrink-0 select-none transition-all ${style.bg}`}
      role="alert"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {style.icon}
        <span className="font-bold shrink-0">{activeBroadcast.title}:</span>
        <span className="truncate">{activeBroadcast.message}</span>

        {activeBroadcast.linkUrl && (
          <a
            href={activeBroadcast.linkUrl}
            target="_blank"
            rel="noreferrer"
            className="underline font-bold text-[#3294FF] hover:opacity-80 shrink-0 ml-1 inline-flex items-center gap-1"
          >
            {activeBroadcast.linkLabel || 'View details'} →
          </a>
        )}
      </div>

      <button
        type="button"
        onClick={() => setIsDismissed(true)}
        className="p-1 rounded hover:bg-white/10 transition-colors shrink-0 text-[#A6B1C2] hover:text-[#F4F7FC]"
        title="Dismiss announcement"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
