import React, { useState, useEffect } from 'react';
import { adminService } from '../../../services/adminService';
import { AdminBroadcast } from '../../../types/admin';

export const BroadcastsAdminPage: React.FC = () => {
  const [broadcasts, setBroadcasts] = useState<AdminBroadcast[]>(() => adminService.getConfig().broadcasts);
  const [isCreating, setIsCreating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<AdminBroadcast, 'id' | 'createdAt'>>({
    title: '',
    message: '',
    type: 'info',
    linkUrl: '',
    linkLabel: '',
    targetPlan: 'all',
    isActive: true,
  });

  useEffect(() => {
    const handleUpdate = () => {
      setBroadcasts(adminService.getConfig().broadcasts);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.message) return;

    adminService.addBroadcast(formData);
    setStatusMessage('Global broadcast successfully announced!');
    setIsCreating(false);
    setFormData({
      title: '',
      message: '',
      type: 'info',
      linkUrl: '',
      linkLabel: '',
      targetPlan: 'all',
      isActive: true,
    });
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const handleToggleActive = (id: string, currentActive: boolean) => {
    const config = adminService.getConfig();
    const idx = config.broadcasts.findIndex((b) => b.id === id);
    if (idx !== -1) {
      config.broadcasts[idx].isActive = !currentActive;
      adminService.saveConfig(config);
      setStatusMessage(`Broadcast ${!currentActive ? 'activated' : 'paused'} successfully.`);
      setTimeout(() => setStatusMessage(null), 2500);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this broadcast alert?')) {
      adminService.deleteBroadcast(id);
      setStatusMessage('Broadcast deleted.');
      setTimeout(() => setStatusMessage(null), 2500);
    }
  };

  const getTypeBadge = (type: AdminBroadcast['type']) => {
    switch (type) {
      case 'urgent':
        return <span className="px-2 py-0.5 text-[11px] font-semibold bg-rose-100 text-rose-800 rounded">Urgent</span>;
      case 'warning':
        return <span className="px-2 py-0.5 text-[11px] font-semibold bg-amber-100 text-amber-800 rounded">Warning</span>;
      case 'success':
        return <span className="px-2 py-0.5 text-[11px] font-semibold bg-emerald-100 text-emerald-800 rounded">Success</span>;
      default:
        return <span className="px-2 py-0.5 text-[11px] font-semibold bg-blue-100 text-blue-800 rounded">Info</span>;
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="border-b border-[#EAEAEA] pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#0A2540] text-white rounded">
              COMMUNICATIONS & BROADCASTS
            </span>
            <span className="text-[12px] text-[#6B7280]">All Enrolled Cohorts</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0A2540] tracking-tight">Platform Broadcasts & Push Banners</h2>
          <p className="text-[13px] text-[#6B7280] mt-1">
            Publish real-time announcements, exam registration deadlines, batch updates, and emergency alerts.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(!isCreating)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm transition-all self-start md:self-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isCreating ? 'M6 18L18 6M6 6l12 12' : 'M12 4v16m8-8H4'} />
          </svg>
          {isCreating ? 'Cancel Broadcast' : 'Create New Broadcast'}
        </button>
      </div>

      {statusMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-[13px] flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Creator Form */}
      {isCreating && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl border border-[#0052CC]/30 p-6 shadow-sm space-y-5 animate-in fade-in duration-200">
          <div className="border-b border-[#F0F0F0] pb-3 flex items-center justify-between">
            <h3 className="text-[15px] font-semibold text-[#0A2540]">Compose Global Broadcast Notice</h3>
            <span className="text-[11px] font-medium text-[#0052CC] bg-[#EBF3FF] px-2 py-0.5 rounded">
              Pushes directly to student top ticker
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Broadcast Headline / Title
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-medium"
                placeholder="e.g. UPSC CSE 2027 Prelims Notification Released · Final Date to Apply"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Broadcast Message Body
              </label>
              <textarea
                rows={3}
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white"
                placeholder="Provide detailed instructions or academic context for aspirants..."
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Alert Severity Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as AdminBroadcast['type'] })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-medium"
              >
                <option value="info">Info (Blue)</option>
                <option value="success">Success / Milestone (Green)</option>
                <option value="warning">Important Notice (Amber)</option>
                <option value="urgent">Urgent / Action Required (Red)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Target Audience Cohort
              </label>
              <select
                value={formData.targetPlan}
                onChange={(e) => setFormData({ ...formData, targetPlan: e.target.value as AdminBroadcast['targetPlan'] })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-medium"
              >
                <option value="all">All Registered Students</option>
                <option value="free">Free Tier Only (e.g. Upgrade prompts)</option>
                <option value="basic">Basic Tier Students</option>
                <option value="pro">Pro Tier Students</option>
                <option value="premium">Premium 1-on-1 Mentorship Cohort</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Action Link URL (Optional)
              </label>
              <input
                type="text"
                value={formData.linkUrl}
                onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-mono"
                placeholder="https://... or #test-series"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Link Button Label (Optional)
              </label>
              <input
                type="text"
                value={formData.linkLabel}
                onChange={(e) => setFormData({ ...formData, linkLabel: e.target.value })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white"
                placeholder="e.g. View Guidelines →"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#F0F0F0]">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-4 py-2 text-[13px] text-[#6B7280] hover:text-[#1E293B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm"
            >
              Transmit Broadcast Live
            </button>
          </div>
        </form>
      )}

      {/* Broadcasts List */}
      <div className="space-y-4">
        <h3 className="text-[15px] font-semibold text-[#0A2540]">
          Active & Historical Broadcasts ({broadcasts.length})
        </h3>

        {broadcasts.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#EAEAEA] p-12 text-center text-[#6B7280]">
            No broadcasts created yet. Click "Create New Broadcast" to send a platform alert.
          </div>
        ) : (
          <div className="space-y-3">
            {broadcasts.map((b) => (
              <div
                key={b.id}
                className={`bg-white rounded-xl border p-5 transition-all shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  b.isActive ? 'border-[#EAEAEA]' : 'border-dashed border-[#D1D5DB] bg-slate-50/60 opacity-70'
                }`}
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getTypeBadge(b.type)}
                    <span className="px-2 py-0.5 text-[11px] font-medium bg-slate-100 text-[#475569] rounded">
                      Audience: {b.targetPlan?.toUpperCase()}
                    </span>
                    <span className="text-[11px] text-[#9CA3AF]">
                      {new Date(b.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    {b.isActive ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Live on Platform
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        Paused
                      </span>
                    )}
                  </div>

                  <h4 className="text-[14px] font-bold text-[#0A2540]">{b.title}</h4>
                  <p className="text-[13px] text-[#4B5563] leading-relaxed">{b.message}</p>

                  {b.linkUrl && (
                    <div className="pt-1">
                      <a
                        href={b.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[12px] font-medium text-[#0052CC] hover:underline inline-flex items-center gap-1"
                      >
                        {b.linkLabel || 'Learn more'} →
                      </a>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  <button
                    onClick={() => handleToggleActive(b.id, b.isActive)}
                    className={`px-3 py-1.5 text-[12px] font-medium rounded-lg border transition-all ${
                      b.isActive
                        ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                        : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    {b.isActive ? 'Pause' : 'Activate'}
                  </button>

                  <button
                    onClick={() => handleDelete(b.id)}
                    className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all"
                    title="Delete broadcast"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
