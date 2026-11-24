import React, { useState, useEffect } from 'react';
import { adminService } from '../../../services/adminService';
import { StudyPlanConfig, AdminUPSCNotification } from '../../../types/admin';
import { STUDY_PLAN_BANNER, HOME_BANNER_1920X800, LEARNING_SPACE_BANNER } from '../../../assets';

export const StudyPlanAdminPage: React.FC = () => {
  const [config, setConfig] = useState<StudyPlanConfig>(() => adminService.getConfig().studyPlan);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // New notification modal / form state
  const [isAddingNotif, setIsAddingNotif] = useState(false);
  const [newNotifTitle, setNewNotifTitle] = useState('');
  const [newNotifCircularNo, setNewNotifCircularNo] = useState('');
  const [newNotifDate, setNewNotifDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newNotifCategory, setNewNotifCategory] = useState<AdminUPSCNotification['category']>('Prelims');
  const [newNotifPdfUrl, setNewNotifPdfUrl] = useState('');
  const [newNotifIsImportant, setNewNotifIsImportant] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      setConfig(adminService.getConfig().studyPlan);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    adminService.updateStudyPlan(config);
    setSaveStatus('Study Plan settings successfully published live to all students!');
    setTimeout(() => setSaveStatus(null), 3500);
  };

  const handleAddNotificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotifTitle.trim()) return;

    const added = adminService.addUPSCNotification({
      title: newNotifTitle.trim(),
      circularNo: newNotifCircularNo.trim() || `UPSC/CSE/${new Date().getFullYear()}/${Date.now().toString().slice(-4)}`,
      date: newNotifDate,
      category: newNotifCategory,
      pdfUrl: newNotifPdfUrl.trim() || 'https://upsc.gov.in',
      isActive: true,
      isImportant: newNotifIsImportant,
    });

    setIsAddingNotif(false);
    setNewNotifTitle('');
    setNewNotifCircularNo('');
    setNewNotifPdfUrl('');
    setNewNotifIsImportant(false);
    setSaveStatus(`✓ Official notification "${added.title.slice(0, 40)}..." published live!`);
    setTimeout(() => setSaveStatus(null), 3500);
  };

  const handleDeleteNotification = (id: string) => {
    adminService.deleteUPSCNotification(id);
    setSaveStatus('Notification removed from student view.');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleToggleNotifStatus = (id: string, currentActive: boolean) => {
    adminService.updateUPSCNotification(id, { isActive: !currentActive });
  };

  const bannerPresets = [
    { label: 'Academic Classical Study Plan (Current)', url: STUDY_PLAN_BANNER },
    { label: 'UPSC Aspirant Strategy Desk', url: HOME_BANNER_1920X800 },
    { label: 'Modern Digital Learning Library', url: LEARNING_SPACE_BANNER },
    {
      label: 'National Archives & Polity Library',
      url: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1920&q=80',
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="border-b border-[#EAEAEA] pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#0A2540] text-white rounded">
              STUDY PLAN MANAGEMENT
            </span>
            <span className="text-[12px] text-[#6B7280]">Targeting UPSC CSE 2027</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0A2540] tracking-tight">365-Day Study Plan Controls</h2>
          <p className="text-[13px] text-[#6B7280] mt-1">
            Configure the academy's official curriculum timelines, target exam milestones, recommended study hours, and banner visuals.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm transition-all self-start md:self-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Publish Study Plan Settings
        </button>
      </div>

      {saveStatus && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-[13px] flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>{saveStatus}</span>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Banner Management */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-3">
            <div>
              <h3 className="text-[15px] font-semibold text-[#0A2540]">Study Plan Header Banner</h3>
              <p className="text-[12px] text-[#6B7280]">
                High-resolution banner displayed at the top of the student's Study Plan dashboard.
              </p>
            </div>
            <span className="text-[11px] font-medium text-[#0052CC] bg-[#EBF3FF] px-2.5 py-1 rounded">
              Recommended: 1920 × 500 px
            </span>
          </div>

          {/* Current Banner Preview */}
          <div className="relative rounded-lg overflow-hidden border border-[#E5E7EB] bg-slate-900 h-48 md:h-56">
            <img
              src={config.bannerUrl}
              alt="Study Plan Banner Preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = STUDY_PLAN_BANNER;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-5 text-white">
              <span className="text-[11px] font-medium tracking-wider uppercase text-blue-300">Live Preview</span>
              <h4 className="text-xl font-bold">{config.planTitle}</h4>
              <p className="text-xs text-white/80 mt-1">
                Target Prelims: {config.prelimsTargetDate} · Target Mains: {config.mainsTargetDate}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
              Banner Image URL
            </label>
            <input
              type="text"
              value={config.bannerUrl}
              onChange={(e) => setConfig({ ...config, bannerUrl: e.target.value })}
              className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-mono"
              placeholder="https://..."
            />
          </div>

          {/* Presets */}
          <div>
            <label className="block text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-2">
              Or Choose From Curated High-Yield Presets:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bannerPresets.map((preset, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setConfig({ ...config, bannerUrl: preset.url })}
                  className={`flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all ${
                    config.bannerUrl === preset.url
                      ? 'border-[#0052CC] bg-[#F4F8FD] ring-1 ring-[#0052CC]'
                      : 'border-[#EAEAEA] hover:border-[#D1D5DB] bg-white'
                  }`}
                >
                  <img src={preset.url} alt="" className="w-14 h-9 object-cover rounded flex-shrink-0" />
                  <span className="text-[12px] font-medium text-[#1E293B] line-clamp-1">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Master Milestones & Plan Meta */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-5">
          <div className="border-b border-[#F0F0F0] pb-3">
            <h3 className="text-[15px] font-semibold text-[#0A2540]">Curriculum Parameters & Milestones</h3>
            <p className="text-[12px] text-[#6B7280]">
              These dates and hour recommendations directly control the countdown meters and daily targets in the student app.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-[12px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Official Plan Title
              </label>
              <input
                type="text"
                value={config.planTitle}
                onChange={(e) => setConfig({ ...config, planTitle: e.target.value })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                UPSC Prelims Target Date
              </label>
              <input
                type="date"
                value={config.prelimsTargetDate}
                onChange={(e) => setConfig({ ...config, prelimsTargetDate: e.target.value })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-mono"
                required
              />
              <span className="text-[11px] text-[#6B7280] mt-1 block">
                Calculates live "Days Remaining" in student countdown widget.
              </span>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                UPSC Mains Target Date
              </label>
              <input
                type="date"
                value={config.mainsTargetDate}
                onChange={(e) => setConfig({ ...config, mainsTargetDate: e.target.value })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-mono"
                required
              />
              <span className="text-[11px] text-[#6B7280] mt-1 block">
                Controls Mains revision milestones and full syllabus completion phase.
              </span>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Academy Recommended Daily Study Hours
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="2"
                  max="16"
                  value={config.dailyRecommendedHours}
                  onChange={(e) => setConfig({ ...config, dailyRecommendedHours: Number(e.target.value) })}
                  className="w-32 px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-semibold"
                  required
                />
                <span className="text-[13px] text-[#4B5563]">Hours / Day</span>
              </div>
              <span className="text-[11px] text-[#6B7280] mt-1 block">
                Standard baseline used in student daily progress circles.
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm transition-all"
          >
            Save & Publish Study Plan
          </button>
        </div>
      </form>

      {/* Official UPSC Circulars & Notifications Manager */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#F0F0F0] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[16px] font-bold text-[#0A2540]">Official UPSC Circulars & Public Notices</h3>
              <span className="text-[11px] font-semibold bg-rose-100 text-rose-800 px-2 py-0.5 rounded">
                Live on Student App
              </span>
            </div>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Publish official examination gazettes, DAF instructions, and prelims/mains calendar notices.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddingNotif(!isAddingNotif)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0A2540] hover:bg-[#1E293B] text-white text-[12px] font-semibold rounded-lg shadow-2xs transition-all cursor-pointer self-start sm:self-auto"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>{isAddingNotif ? 'Cancel' : 'Publish New Circular'}</span>
          </button>
        </div>

        {/* Add Circular Inline Form */}
        {isAddingNotif && (
          <form
            onSubmit={handleAddNotificationSubmit}
            className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4 animate-in fade-in duration-200"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-[12px] font-bold text-slate-800 uppercase tracking-wider">
                New Official UPSC Circular Details
              </span>
              <span className="text-[11px] text-slate-500 font-medium">All fields synced to student view</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Circular Title / Gazette Heading *
                </label>
                <input
                  type="text"
                  value={newNotifTitle}
                  onChange={(e) => setNewNotifTitle(e.target.value)}
                  placeholder="e.g. Civil Services Examination 2027 – Official Notification (Prelims & Mains)"
                  className="w-full px-3.5 py-2 text-[13px] border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0052CC]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Circular / Gazette Ref No.
                </label>
                <input
                  type="text"
                  value={newNotifCircularNo}
                  onChange={(e) => setNewNotifCircularNo(e.target.value)}
                  placeholder="e.g. UPSC/CSE/2027/01"
                  className="w-full px-3.5 py-2 text-[13px] border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0052CC] font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Official Gazette Date
                </label>
                <input
                  type="date"
                  value={newNotifDate}
                  onChange={(e) => setNewNotifDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-[13px] border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0052CC] font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Examination Stage / Category
                </label>
                <select
                  value={newNotifCategory}
                  onChange={(e) => setNewNotifCategory(e.target.value as AdminUPSCNotification['category'])}
                  className="w-full px-3.5 py-2 text-[13px] border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0052CC]"
                >
                  <option value="Prelims">Prelims Examination</option>
                  <option value="Mains">Mains Examination & DAF</option>
                  <option value="Interview">Personality Test / Interview</option>
                  <option value="Corrigendum">Corrigendum / Addendum</option>
                  <option value="General">General UPSC Notice</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Official PDF Download URL
                </label>
                <input
                  type="text"
                  value={newNotifPdfUrl}
                  onChange={(e) => setNewNotifPdfUrl(e.target.value)}
                  placeholder="https://upsc.gov.in/sites/default/files/..."
                  className="w-full px-3.5 py-2 text-[13px] border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0052CC] font-mono text-xs"
                />
              </div>

              <div className="md:col-span-2 flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="notifImportant"
                  checked={newNotifIsImportant}
                  onChange={(e) => setNewNotifIsImportant(e.target.checked)}
                  className="w-4 h-4 text-[#0052CC] rounded border-slate-300 cursor-pointer"
                />
                <label htmlFor="notifImportant" className="text-[12px] font-medium text-slate-700 cursor-pointer">
                  Mark as High Priority / Urgent Notice (Displays prominent badge)
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsAddingNotif(false)}
                className="px-4 py-2 text-[12px] font-medium text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[12px] font-semibold rounded-lg shadow-xs cursor-pointer"
              >
                Publish to Students
              </button>
            </div>
          </form>
        )}

        {/* Existing Circulars List */}
        <div className="space-y-3">
          {(!config.notifications || config.notifications.length === 0) ? (
            <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl">
              <p className="text-[13px] text-slate-500 font-medium">No official circulars published yet.</p>
              <button
                type="button"
                onClick={() => setIsAddingNotif(true)}
                className="mt-2 text-[12px] text-[#0052CC] font-bold hover:underline"
              >
                + Publish your first UPSC circular
              </button>
            </div>
          ) : (
            config.notifications.map((notif, idx) => (
              <div
                key={notif.id}
                className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-white flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs transition-all"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 uppercase">
                        {notif.category}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        {notif.circularNo}
                      </span>
                      {notif.isImportant && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                          URGENT
                        </span>
                      )}
                    </div>
                    <h4 className="text-[14px] font-semibold text-slate-900 leading-snug truncate">
                      {notif.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Gazette Date: {notif.date} · PDF: <a href={notif.pdfUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline font-mono text-[10px] truncate">{notif.pdfUrl}</a>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleNotifStatus(notif.id, notif.isActive)}
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                      notif.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {notif.isActive ? 'Active Live' : 'Archived'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteNotification(notif.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete Notification"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
