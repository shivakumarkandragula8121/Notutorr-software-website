import React, { useState } from 'react';
import {
  HomePageConfig,
} from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import {
  HOME_BANNER_1920X800,
  LEARNING_SPACE_BANNER,
  STUDY_PLAN_BANNER,
  UPSC_LIBRARY_BANNER,
} from '../../../assets';
import {
  Image as ImageIcon,
  Quote,
  Megaphone,
  Check,
  RefreshCw,
  ExternalLink,
  Sparkles,
  Save,
  RotateCcw,
} from 'lucide-react';

interface HomeAdminPageProps {
  onPreviewStudentPage?: () => void;
}

export const HomeAdminPage: React.FC<HomeAdminPageProps> = ({
  onPreviewStudentPage,
}) => {
  const [config, setConfig] = useState<HomePageConfig>(() => adminService.getConfig().homePage);
  const [saveToast, setSaveToast] = useState(false);

  const BANNER_PRESETS = [
    { label: 'Notutorr Official Hero (1920×800)', url: HOME_BANNER_1920X800 },
    { label: 'UPSC Archive Library', url: UPSC_LIBRARY_BANNER },
    { label: 'Study Plan Classroom', url: STUDY_PLAN_BANNER },
    { label: 'Learning Space Study Room', url: LEARNING_SPACE_BANNER },
  ];

  const handleSave = (e?: React.FormEvent) => {
    e?.preventDefault();
    adminService.updateHomePage(config);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2500);
  };

  const handleReset = () => {
    const fresh = adminService.resetToDefaults().homePage;
    setConfig(fresh);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2500);
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🏠</span>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">Home Page Manager</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage the hero banner, daily motivation quote, syllabus highlights, and announcement alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset Defaults</span>
          </button>

          {onPreviewStudentPage && (
            <button
              type="button"
              onClick={onPreviewStudentPage}
              className="px-3.5 py-1.5 rounded-xl border border-blue-200 bg-blue-50 text-[#2563EB] hover:bg-blue-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview on Student Home</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* SECTION 1: HERO BANNER MANAGER */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-800">Hero Banner & Visual Identity</h2>
                <p className="text-[11px] text-slate-400">Desktop 1920×800 aspect ratio banner displayed on the top of the Home Dashboard</p>
              </div>
            </div>
            <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
              Live Responsive
            </span>
          </div>

          {/* Banner Live Preview */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 h-52 sm:h-64 bg-slate-900 group">
            <img
              src={config.heroBannerUrl}
              alt="Home Hero Banner"
              className="w-full h-full object-cover opacity-90 transition-opacity"
            />
            {/* Live Overlay Preview of Text */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6 text-white">
              <span className="inline-block text-[10px] font-bold tracking-wider uppercase bg-white/20 backdrop-blur-xs px-2.5 py-0.5 rounded-full w-fit mb-2 text-blue-200">
                {config.badgeText || 'UPSC CSE 2027'}
              </span>
              <h3 className="text-lg sm:text-2xl font-bold">{config.headline}</h3>
              <p className="text-xs text-slate-200 max-w-xl mt-1">{config.subtitle}</p>
            </div>
          </div>

          {/* Presets and URL Input */}
          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Choose Academy Preset Banner
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {BANNER_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setConfig({ ...config, heroBannerUrl: preset.url })}
                    className={`p-2 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      config.heroBannerUrl === preset.url
                        ? 'border-[#2563EB] bg-blue-50/60 ring-2 ring-blue-200'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="h-12 rounded-lg bg-cover bg-center mb-1.5 border border-slate-200" style={{ backgroundImage: `url(${preset.url})` }} />
                    <span className="font-semibold text-slate-800 text-[11px] line-clamp-1">{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Custom Banner Image URL
              </label>
              <input
                type="text"
                value={config.heroBannerUrl}
                onChange={(e) => setConfig({ ...config, heroBannerUrl: e.target.value })}
                placeholder="https://... or /assets/images/banner.jpg"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-[#FAFBFD] focus:bg-white focus:border-[#2563EB] outline-none"
              />
            </div>
          </div>

          {/* Headline & Subtitle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Badge Text (Top Pill)
              </label>
              <input
                type="text"
                value={config.badgeText}
                onChange={(e) => setConfig({ ...config, badgeText: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-[#FAFBFD] focus:bg-white focus:border-[#2563EB] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Greeting Headline
              </label>
              <input
                type="text"
                value={config.headline}
                onChange={(e) => setConfig({ ...config, headline: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-[#FAFBFD] focus:bg-white focus:border-[#2563EB] outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subtitle Description
              </label>
              <input
                type="text"
                value={config.subtitle}
                onChange={(e) => setConfig({ ...config, subtitle: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-[#FAFBFD] focus:bg-white focus:border-[#2563EB] outline-none"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: DAILY MOTIVATION & QUOTE OF THE DAY */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Quote className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800">Daily Motivation & Quote of the Day</h2>
              <p className="text-[11px] text-slate-400">Displayed prominently on the student dashboard every morning</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Quote of the Day Text
              </label>
              <textarea
                rows={2}
                value={config.quoteOfTheDay}
                onChange={(e) => setConfig({ ...config, quoteOfTheDay: e.target.value })}
                className="w-full text-xs p-3 border border-slate-200 rounded-xl bg-[#FAFBFD] focus:bg-white focus:border-[#2563EB] outline-none font-serif italic text-slate-800"
              />
            </div>

            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Author / Citation
              </label>
              <input
                type="text"
                value={config.quoteAuthor}
                onChange={(e) => setConfig({ ...config, quoteAuthor: e.target.value })}
                placeholder="e.g. Dr. A.P.J. Abdul Kalam"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-[#FAFBFD] focus:bg-white focus:border-[#2563EB] outline-none"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: TOP ANNOUNCEMENT PILL */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Megaphone className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-800">Daily Top Announcement Pill</h2>
                <p className="text-[11px] text-slate-400">High-priority live alert chip displayed at the top of the workspace</p>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <span className="text-xs font-semibold text-slate-600">Active</span>
              <input
                type="checkbox"
                checked={config.isAnnouncementActive}
                onChange={(e) => setConfig({ ...config, isAnnouncementActive: e.target.checked })}
                className="w-4 h-4 accent-[#2563EB] cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Badge Label
              </label>
              <input
                type="text"
                value={config.announcementBadge}
                onChange={(e) => setConfig({ ...config, announcementBadge: e.target.value })}
                placeholder="e.g. NEW BATCH"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-[#FAFBFD] focus:bg-white focus:border-[#2563EB] outline-none font-bold text-purple-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Announcement Message
              </label>
              <input
                type="text"
                value={config.announcementPillText}
                onChange={(e) => setConfig({ ...config, announcementPillText: e.target.value })}
                placeholder="e.g. All-India Prelims Mock Test 1 Registration closes at 6 PM"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl bg-[#FAFBFD] focus:bg-white focus:border-[#2563EB] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Footer Save Action */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Publish Home Page Updates</span>
          </button>
        </div>
      </form>

      {/* Confirmation Toast */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Home Page configuration saved and live on student dashboard!</span>
        </div>
      )}
    </div>
  );
};
