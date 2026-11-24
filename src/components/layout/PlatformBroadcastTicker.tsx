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
        setActiveBroadcast(found);
        setIsDismissed(false);
      } catch (e) {}
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  if (!activeBroadcast || isDismissed) return null;

  const getStyle = () => {
    switch (activeBroadcast.type) {
      case 'urgent':
        return {
          bg: 'bg-rose-600 text-white',
          icon: <AlertCircle className="w-4 h-4 shrink-0 text-white" />,
        };
      case 'warning':
        return {
          bg: 'bg-amber-500 text-slate-950 font-medium',
          icon: <AlertTriangle className="w-4 h-4 shrink-0 text-slate-950" />,
        };
      case 'success':
        return {
          bg: 'bg-emerald-600 text-white',
          icon: <CheckCircle className="w-4 h-4 shrink-0 text-white" />,
        };
      default:
        return {
          bg: 'bg-[#0052CC] text-white',
          icon: <Info className="w-4 h-4 shrink-0 text-blue-200" />,
        };
    }
  };

  const style = getStyle();

  return (
    <div
      className={`w-full px-4 py-2 text-xs flex items-center justify-between gap-3 shadow-xs shrink-0 select-none transition-all ${style.bg}`}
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
            className="underline font-bold hover:opacity-80 shrink-0 ml-1 inline-flex items-center gap-1"
          >
            {activeBroadcast.linkLabel || 'View details'} →
          </a>
        )}
      </div>

      <button
        type="button"
        onClick={() => setIsDismissed(true)}
        className="p-1 rounded hover:bg-black/10 transition-colors shrink-0"
        title="Dismiss announcement"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
