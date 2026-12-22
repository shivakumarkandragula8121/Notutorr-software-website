import React, { useState, useEffect } from 'react';
import { FileDown, Bell, RefreshCw, ExternalLink } from 'lucide-react';
import { UPSCNotification } from '../../../types/studyPlan';
import { notificationStorage } from '../../../services/notificationStorage';
import { adminService } from '../../../services/adminService';

interface UPSCNotificationsSectionProps {
  onDataChanged?: () => void;
}

export const UPSCNotificationsSection: React.FC<UPSCNotificationsSectionProps> = ({
  onDataChanged,
}) => {
  const [notifications, setNotifications] = useState<UPSCNotification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const syncFromConfigCache = () => {
    const adminNotifs = adminService.getConfig().studyPlan?.notifications || [];
    const activeMapped: UPSCNotification[] = adminNotifs
      .filter((n) => n.isActive)
      .map((n, i) => ({
        id: n.id,
        serialNumber: i + 1,
        name: n.title,
        date: n.date,
        pdfFileName: `${n.title.slice(0, 40).replace(/[^a-zA-Z0-9]+/g, '_')}.pdf`,
        pdfFileSize: 380000,
        pdfDataUrl: n.pdfUrl || '',
        isPublished: true,
        createdAt: n.date,
        updatedAt: n.date,
      }));
    setNotifications(activeMapped);
  };

  const fetchPublishedNotifications = async () => {
    setLoading(true);
    try {
      await adminService.hydrateFromServer().catch(() => {});
      syncFromConfigCache();
    } catch (err) {
      console.error('Failed to load published notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublishedNotifications();
    const stopLiveSync = adminService.startLiveSync();
    const handleAdminUpdate = () => {
      syncFromConfigCache();
    };
    window.addEventListener('notutorr:admin_updated', handleAdminUpdate);
    return () => {
      window.removeEventListener('notutorr:admin_updated', handleAdminUpdate);
      stopLiveSync();
    };
  }, []);

  const handleViewPdf = (notif: UPSCNotification) => {
    const url = notif.pdfDataUrl || '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/api/')) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    notificationStorage.downloadNotificationPdf(notif);
  };

  const handleDownload = (notif: UPSCNotification) => {
    const url = notif.pdfDataUrl || '';
    if (url.startsWith('/api/') || url.startsWith('http://') || url.startsWith('https://')) {
      const a = document.createElement('a');
      a.href = url;
      a.download = notif.pdfFileName || `${notif.name.replace(/[^a-zA-Z0-9]+/g, '_')}.pdf`;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    notificationStorage.downloadNotificationPdf(notif);
  };

  const formatDisplayDate = (d: string): string => {
    if (!d) return '';
    if (d.includes('-')) {
      const parts = d.split('-');
      if (parts[0].length === 4) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }
    return d;
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-2 pb-14 animate-in fade-in slide-in-from-top-4 duration-300">
      {/* 1. SECTION HEADING */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E8E5DF] mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-2xs">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
              UPSC Notifications
            </h2>
          </div>
        </div>

        {/* Refresh Action */}
        <button
          type="button"
          onClick={fetchPublishedNotifications}
          title="Refresh notifications"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-rose-600' : ''}`} />
        </button>
      </div>

      {/* 2. EXACT FOUR-COLUMN TABLE: S.No. | Date | Title | PDF & Download */}
      <div className="w-full overflow-x-auto rounded-2xl bg-white border border-[#E8E5DF] shadow-[0_4px_16px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)]">
        <table className="w-full min-w-[620px] text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E8E5DF] bg-[#FAF8F5] text-slate-600 text-xs font-bold uppercase tracking-wider">
              <th scope="col" className="px-5 py-3.5 w-20 text-center">
                S.No.
              </th>
              <th scope="col" className="px-5 py-3.5 w-36 whitespace-nowrap">
                Date
              </th>
              <th scope="col" className="px-5 py-3.5">
                Title
              </th>
              <th scope="col" className="px-5 py-3.5 w-52 text-center whitespace-nowrap">
                PDF
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1EFE9]">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-xs font-semibold text-slate-500">
                  <div className="inline-flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-rose-600" />
                    <span>Loading official notifications...</span>
                  </div>
                </td>
              </tr>
            ) : notifications.length > 0 ? (
              notifications.map((notif) => (
                <tr
                  key={notif.id}
                  className="hover:bg-[#FAF8F5]/80 transition-colors duration-150"
                >
                  {/* Column 1: S.No. */}
                  <td className="px-5 py-4 text-xs font-bold text-slate-700 text-center">
                    {notif.serialNumber}
                  </td>

                  {/* Column 2: Date */}
                  <td className="px-5 py-4 text-xs font-medium text-slate-600 whitespace-nowrap">
                    {formatDisplayDate(notif.date)}
                  </td>

                  {/* Column 3: Title */}
                  <td className="px-5 py-4 text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
                    {notif.name}
                  </td>

                  {/* Column 4: PDF View + Download Buttons */}
                  <td className="px-5 py-4 text-center whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleViewPdf(notif)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition-all cursor-pointer"
                        title="View PDF"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownload(notif)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200/80 shadow-2xs hover:shadow-xs active:scale-95 transition-all cursor-pointer"
                        title={`Download ${notif.pdfFileName || 'PDF'}`}
                        aria-label={`Download ${notif.name} PDF`}
                      >
                        <FileDown className="w-3.5 h-3.5 text-rose-600" />
                        <span>Download</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              /* Empty state */
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-xs font-medium text-slate-500">
                  No notifications have been published yet. Published notifications will appear here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
