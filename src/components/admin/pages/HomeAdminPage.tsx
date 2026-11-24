import React, { useState, useRef } from 'react';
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
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Trash2,
} from 'lucide-react';

interface HomeAdminPageProps {
  onPreviewStudentPage?: () => void;
}

export const HomeAdminPage: React.FC<HomeAdminPageProps> = ({
  onPreviewStudentPage,
}) => {
  const [config, setConfig] = useState<HomePageConfig>(() => adminService.getConfig().homePage);
  const [saveToast, setSaveToast] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const BANNER_PRESETS = [
    { label: 'Notutorr Official Hero (1920×800)', url: HOME_BANNER_1920X800 },
    { label: 'UPSC Archive Library', url: UPSC_LIBRARY_BANNER },
    { label: 'Study Plan Classroom', url: STUDY_PLAN_BANNER },
    { label: 'Learning Space Study Room', url: LEARNING_SPACE_BANNER },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Image size exceeds 10MB limit. Please upload an image under 10MB.');
      setUploadSuccess(null);
      return;
    }

    // Validate image MIME type
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, or WEBP).');
      setUploadSuccess(null);
      return;
    }

    setUploadError(null);
    setUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const base64Url = uploadEvent.target?.result as string;
      if (base64Url) {
        setConfig((prev) => ({
          ...prev,
          heroBannerUrl: base64Url,
        }));
        setUploadSuccess(`✓ "${file.name}" loaded into preview! Click "Save Changes" to publish live.`);
        setTimeout(() => setUploadSuccess(null), 4500);
      }
    };
    reader.onerror = () => {
      setUploadError('Failed to read the image file from your computer. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e?: React.FormEvent) => {
    e?.preventDefault();
    adminService.updateHomePage(config);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2500);
  };

  const handleReset = () => {
    const fresh = adminService.resetToDefaults().homePage;
    setConfig(fresh);
    setUploadedFileName(null);
    setUploadError(null);
    setUploadSuccess(null);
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

          {/* UPLOAD BANNER FROM COMPUTER WITH RESOLUTION SPEC */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload Image Banner</span>
                </button>

                {/* Banner Resolution Specification Directly Next to Upload Button */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Banner Resolution:
                  </span>
                  <span className="text-[12px] font-black font-mono text-[#0052CC] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    1920 × 800 px
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium hidden md:inline">
                    (Aspect Ratio 2.4 : 1 · Ultra-Wide HD)
                  </span>
                </div>
              </div>

              {uploadedFileName && (
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate max-w-[180px]" title={uploadedFileName}>
                    {uploadedFileName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedFileName(null);
                      setConfig({ ...config, heroBannerUrl: HOME_BANNER_1920X800 });
                    }}
                    className="text-slate-400 hover:text-rose-600 ml-1 font-bold text-sm cursor-pointer"
                    title="Remove uploaded image"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 gap-1">
              <span>Supports JPG, PNG, WEBP · Uploads directly from your PC and loads into live preview</span>
              <span className="text-slate-400 font-medium">Max Size: 10MB</span>
            </div>

            {uploadError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {uploadSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{uploadSuccess}</span>
              </div>
            )}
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
