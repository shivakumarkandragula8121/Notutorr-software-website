import React, { useState, useRef } from 'react';
import {
  HomePageConfig,
  AdminBroadcast,
  HomeQuickWidget,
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
  User,
  Plus,
  LayoutGrid,
} from 'lucide-react';
import { AdminAspirantUser } from '../../../types/admin';
import { AspirantProfile } from '../../../types';

interface HomeAdminPageProps {
  onPreviewStudentPage?: () => void;
}

const DEFAULT_QUICK_WIDGETS: HomeQuickWidget[] = [
  { id: 'w-habits', label: 'Habits', actionType: 'modal', target: 'habits', iconName: 'Repeat', accentColor: 'teal', isEnabled: true },
  { id: 'w-skills', label: 'Skills', actionType: 'modal', target: 'skills', iconName: 'Lightbulb', accentColor: 'amber', isEnabled: true },
  { id: 'w-plan', label: 'Today plan', actionType: 'modal', target: 'plan', iconName: 'CalendarCheck2', accentColor: 'blue', isEnabled: true },
  { id: 'w-journal', label: 'Journal', actionType: 'modal', target: 'journal', iconName: 'BookMarked', accentColor: 'indigo', isEnabled: true },
];

export const HomeAdminPage: React.FC<HomeAdminPageProps> = ({
  onPreviewStudentPage,
}) => {
  const [config, setConfig] = useState<HomePageConfig>(() => {
    const raw = adminService.getConfig().homePage;
    return {
      ...raw,
      headline: raw.headline && raw.headline !== 'Welcome back, Shivakumar' ? raw.headline : 'Hi, {userName}',
      quickWidgets: raw.quickWidgets && raw.quickWidgets.length > 0 ? raw.quickWidgets : DEFAULT_QUICK_WIDGETS,
    };
  });
  const [newWidgetLabel, setNewWidgetLabel] = useState('');
  const [newWidgetActionType, setNewWidgetActionType] = useState<'modal' | 'module' | 'url'>('module');
  const [newWidgetTarget, setNewWidgetTarget] = useState('pyqs');
  const [newWidgetIcon, setNewWidgetIcon] = useState<HomeQuickWidget['iconName']>('BookOpen');
  const [newWidgetColor, setNewWidgetColor] = useState<HomeQuickWidget['accentColor']>('blue');
  const [activeHomeSection, setActiveHomeSection] = useState<'banner' | 'quote' | 'pushbar' | 'widgets'>('banner');
  const [pushBar, setPushBar] = useState<AdminBroadcast>(() => {
    const broadcasts = adminService.getConfig().broadcasts || [];
    return (
      broadcasts.find((b) => b.isActive) ||
      broadcasts[0] || {
        id: 'bcast-home-bar',
        title: 'Prelims 2027 Sprint Mock Test 1 Live This Sunday',
        message: 'All Pro and Premium enrolled aspirants can take the all-India simulated Prelims Mock 1.',
        type: 'info',
        linkUrl: '',
        linkLabel: 'Go to Test Series',
        targetPlan: 'all',
        isActive: true,
        createdAt: new Date().toISOString(),
      }
    );
  });
  const [saveToast, setSaveToast] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Candidate Dynamic Greeting State
  const [aspirantsList, setAspirantsList] = useState<AdminAspirantUser[]>(() =>
    adminService.getAspirants()
  );
  const [previewCandidateName, setPreviewCandidateName] = useState<string>(() => {
    const saved = localStorage.getItem('notutorr_user_profile');
    if (saved) {
      try {
        const p = JSON.parse(saved);
        if (p?.name) return p.name;
      } catch (e) {}
    }
    const all = adminService.getAspirants();
    return all[0]?.name || 'Shivakumar Kandragula';
  });

  const formatGreetingHeadline = (template: string, candidateName: string) => {
    const name = candidateName ? candidateName.trim() : 'Shivakumar';
    if (!template) return `Hi, ${name}`;
    if (template.includes('{userName}')) return template.replace(/{userName}/g, name);
    if (template.includes('{name}')) return template.replace(/{name}/g, name);
    if (template.includes('{username}')) return template.replace(/{username}/g, name);
    if (template.includes('[User Name]')) return template.replace(/\[User Name\]/g, name);
    if (template.includes('[Candidate Name]')) return template.replace(/\[Candidate Name\]/g, name);
    if (/^hi,?\s*$/i.test(template.trim())) return `Hi, ${name}`;
    if (/^hi,?\s+/i.test(template.trim())) return `Hi, ${name}`;
    return `${template} ${name}`;
  };

  const handleSetActiveStudent = (cand: AdminAspirantUser) => {
    setPreviewCandidateName(cand.name);
    const updatedProfile: AspirantProfile = {
      name: cand.name,
      avatarUrl: cand.avatarUrl || '/assets/images/logo.jpg',
      email: cand.email,
      phone: cand.phone || '+91 98765 43210',
      examTarget: `UPSC CSE ${cand.upscCseDetails?.yearOfAppearing || 2027}`,
      optionalSubject: `${cand.upscCseDetails?.optionalSubject || 'Geography'} Optional`,
      aspirantId: cand.id,
      attemptTarget: `${cand.upscCseDetails?.totalAttempts || 1}st Attempt`,
      mentorName: cand.personalMentorship?.assignedMentorName || 'Dr. Rajeshwar Sharma (Retd. IAS)',
      currentStreakDays: 28,
      planName: cand.membership?.plan || 'Free',
      medium: 'English',
      category: 'General',
      state: cand.address?.state || 'Telangana',
      servicePreference: cand.upscCseDetails?.postPreferences || [
        'Indian Administrative Service (IAS)',
        'Indian Foreign Service (IFS)',
        'Indian Police Service (IPS)',
      ],
      totalHoursLogged: 342,
      mockTestsCompleted: 14,
      mainsEvaluated: 8,
    };
    localStorage.setItem('notutorr_user_profile', JSON.stringify(updatedProfile));
    window.dispatchEvent(new CustomEvent('notutorr:profile_updated', { detail: updatedProfile }));
    setUploadSuccess(`✓ Active student session switched to "${cand.name}". Student dashboard will display "Hi, ${cand.name}"!`);
    setTimeout(() => setUploadSuccess(null), 4000);
  };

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
    const fullCfg = adminService.getConfig();
    const others = (fullCfg.broadcasts || []).filter((b) => b.id !== pushBar.id);
    fullCfg.broadcasts = [{ ...pushBar, createdAt: pushBar.createdAt || new Date().toISOString() }, ...others];
    adminService.saveConfig(fullCfg);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#293A52]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🏠</span>
            <h1 className="text-xl font-bold text-[#F4F7FC] tracking-tight">Home Page Manager</h1>
          </div>
          <p className="text-xs text-[#A6B1C2] mt-1">
            Manage the hero banner, daily motivation quote, syllabus highlights, and announcement alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl border border-[#293A52] text-xs font-medium text-[#A6B1C2] bg-[#141B26] hover:bg-[#172235] hover:text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#778397]" />
            <span>Reset Defaults</span>
          </button>

          {onPreviewStudentPage && (
            <button
              type="button"
              onClick={onPreviewStudentPage}
              className="px-3.5 py-1.5 rounded-xl border border-[#1677F8]/40 bg-[#1677F8]/20 text-[#3294FF] hover:bg-[#1677F8]/30 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview on Student Home</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-1.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section Selector Buttons */}
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              { id: 'banner', label: 'Banner & Greeting' },
              { id: 'quote', label: 'Quote & Announcement' },
              { id: 'pushbar', label: 'Push Home Bar' },
              { id: 'widgets', label: 'Home Buttons / Widgets' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveHomeSection(tab.id)}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                activeHomeSection === tab.id
                  ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-sm'
                  : 'bg-[#101319] text-[#A6B1C2] border-[#293A52] hover:text-[#F4F7FC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* SECTION 1: HERO BANNER MANAGER */}
        {activeHomeSection === 'banner' && (
        <div className="bg-[#141B26] border border-[#293A52] rounded-[16px] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#293A52]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#172235] border border-[#293A52] text-[#3294FF] flex items-center justify-center font-bold">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#F4F7FC]">Hero Banner & Visual Identity</h2>
                <p className="text-[11px] text-[#A6B1C2]">Desktop 1920×800 aspect ratio banner displayed on the top of the Home Dashboard</p>
              </div>
            </div>
            <span className="text-[10px] font-semibold bg-emerald-950/40 text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-800/40">
              Live Responsive
            </span>
          </div>

          {/* Banner Live Preview */}
          <div className="relative rounded-2xl overflow-hidden border border-[#293A52] h-52 sm:h-64 bg-[#080C13] group">
            <img
              src={config.heroBannerUrl}
              alt="Home Hero Banner"
              className="w-full h-full object-cover opacity-85 transition-opacity"
            />
            {/* Live Overlay Preview of Text */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-6 text-white">
              <span className="inline-block text-[10px] font-bold tracking-wider uppercase bg-[#141B26]/80 backdrop-blur-xs px-2.5 py-0.5 rounded-full w-fit mb-2 text-[#3294FF] border border-[#293A52]">
                {config.badgeText || 'UPSC CSE 2027'}
              </span>
              <h3 className="text-lg sm:text-2xl font-bold text-[#F4F7FC]">
                {formatGreetingHeadline(config.headline, previewCandidateName)}
              </h3>
              <p className="text-xs text-[#A6B1C2] max-w-xl mt-1">{config.subtitle}</p>
            </div>
          </div>

          {/* UPLOAD BANNER FROM COMPUTER WITH RESOLUTION SPEC */}
          <div className="p-4 rounded-xl bg-[#172235] border border-[#293A52] space-y-3">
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
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1677F8] hover:bg-[#3294FF] active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload Image Banner</span>
                </button>

                {/* Banner Resolution Specification Directly Next to Upload Button */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#101319] border border-[#293A52] shadow-xs">
                  <span className="text-[11px] font-bold text-[#A6B1C2] uppercase tracking-wider">
                    Banner Resolution:
                  </span>
                  <span className="text-[12px] font-black font-mono text-[#3294FF] bg-[#1677F8]/20 px-2 py-0.5 rounded border border-[#1677F8]/30">
                    1920 × 800 px
                  </span>
                  <span className="text-[11px] text-[#778397] font-medium hidden md:inline">
                    (Aspect Ratio 2.4 : 1 · Ultra-Wide HD)
                  </span>
                </div>
              </div>

              {uploadedFileName && (
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-400 bg-emerald-950/40 px-3 py-1.5 rounded-lg border border-emerald-800/40">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate max-w-[180px]" title={uploadedFileName}>
                    {uploadedFileName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedFileName(null);
                      setConfig({ ...config, heroBannerUrl: HOME_BANNER_1920X800 });
                    }}
                    className="text-[#778397] hover:text-rose-400 ml-1 font-bold text-sm cursor-pointer"
                    title="Remove uploaded image"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-[#A6B1C2] pt-1 border-t border-[#293A52] gap-1">
              <span>Supports JPG, PNG, WEBP · Uploads directly from your PC and loads into live preview</span>
              <span className="text-[#778397] font-medium">Max Size: 10MB</span>
            </div>

            {uploadError && (
              <div className="p-2.5 bg-rose-950/40 border border-rose-800/40 text-rose-300 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {uploadSuccess && (
              <div className="p-2.5 bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 rounded-lg text-xs flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{uploadSuccess}</span>
              </div>
            )}
          </div>

          {/* Presets and URL Input */}
          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">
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
                        ? 'border-[#1677F8] bg-[#1677F8]/20 ring-1 ring-[#1677F8]'
                        : 'border-[#293A52] bg-[#101319] hover:bg-[#1B293D]'
                    }`}
                  >
                    <div className="h-12 rounded-lg bg-cover bg-center mb-1.5 border border-[#293A52]" style={{ backgroundImage: `url(${preset.url})` }} />
                    <span className="font-semibold text-[#F4F7FC] text-[11px] line-clamp-1">{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
                Custom Banner Image URL
              </label>
              <input
                type="text"
                value={config.heroBannerUrl}
                onChange={(e) => setConfig({ ...config, heroBannerUrl: e.target.value })}
                placeholder="https://... or /assets/images/banner.jpg"
                className="w-full text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] text-[#F4F7FC] focus:border-[#1677F8] outline-none"
              />
            </div>
          </div>

          {/* Headline & Subtitle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
                Badge Text (Top Pill)
              </label>
              <input
                type="text"
                value={config.badgeText}
                onChange={(e) => setConfig({ ...config, badgeText: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] text-[#F4F7FC] focus:border-[#1677F8] outline-none"
              />
            </div>

            {/* DYNAMIC CANDIDATE GREETING CONTROLLER */}
            <div className="sm:col-span-2 p-4 bg-[#172235] border border-[#293A52] rounded-2xl space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#3294FF]" />
                  <label className="text-xs font-bold text-[#F4F7FC] uppercase tracking-wide">
                    Greeting Headline (Hi, + Registered User Name)
                  </label>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-950/40 text-emerald-400 border border-emerald-800/40">
                  AUTO-BINDS TO REGISTERED USER
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={config.headline}
                  onChange={(e) => setConfig({ ...config, headline: e.target.value })}
                  placeholder="Hi, {userName}"
                  className="flex-1 text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] font-mono font-bold text-[#F4F7FC] focus:border-[#1677F8] outline-none shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!config.headline.includes('{userName}')) {
                      setConfig({ ...config, headline: `${config.headline.trim()} {userName}`.trim() });
                    }
                  }}
                  className="px-2.5 py-2 text-[11px] font-mono font-bold bg-[#1677F8]/20 hover:bg-[#1677F8]/30 border border-[#1677F8]/40 text-[#3294FF] rounded-xl transition-colors cursor-pointer"
                  title="Insert dynamic user name tag"
                >
                  + {'{userName}'}
                </button>
              </div>

              <p className="text-[11px] text-[#A6B1C2] leading-relaxed">
                <strong className="text-[#F4F7FC]">Dynamic Candidate Rule:</strong> The candidate who registers automatically has their name appear after <code>Hi, </code> on the homepage.
                Template <code>{config.headline || 'Hi, {userName}'}</code> resolves to <code className="text-[#3294FF]">{formatGreetingHeadline(config.headline, previewCandidateName)}</code>.
              </p>

              {/* Registered Candidate Simulation Switcher */}
              <div className="pt-2 border-t border-[#293A52] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-[#A6B1C2]">
                    Preview with registered candidate:
                  </span>
                  <select
                    value={previewCandidateName}
                    onChange={(e) => {
                      const cand = aspirantsList.find((a) => a.name === e.target.value);
                      if (cand) {
                        setPreviewCandidateName(cand.name);
                      } else {
                        setPreviewCandidateName(e.target.value);
                      }
                    }}
                    className="text-xs px-2.5 py-1 bg-[#101319] border border-[#293A52] rounded-lg font-medium text-[#F4F7FC]"
                  >
                    {aspirantsList.map((a) => (
                      <option className="bg-[#141B26]" key={a.id} value={a.name}>
                        {a.name} ({a.id})
                      </option>
                    ))}
                    <option className="bg-[#141B26]" value="New Registered Aspirant">New Registered Candidate</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#A6B1C2]">Live preview:</span>
                  <span className="px-2.5 py-1 bg-[#101319] border border-[#293A52] rounded-lg text-xs font-bold text-[#F4F7FC] shadow-xs font-playfair">
                    {formatGreetingHeadline(config.headline, previewCandidateName)}
                  </span>
                  {aspirantsList.find((a) => a.name === previewCandidateName) && (
                    <button
                      type="button"
                      onClick={() => {
                        const cand = aspirantsList.find((a) => a.name === previewCandidateName);
                        if (cand) handleSetActiveStudent(cand);
                      }}
                      className="px-2.5 py-1 bg-[#1677F8] hover:bg-[#3294FF] text-white text-[11px] font-bold rounded-lg transition-all cursor-pointer shadow-xs"
                    >
                      Login as this Candidate
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
                Subtitle Description
              </label>
              <input
                type="text"
                value={config.subtitle}
                onChange={(e) => setConfig({ ...config, subtitle: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] text-[#F4F7FC] focus:border-[#1677F8] outline-none"
              />
            </div>
          </div>
        </div>
        )}

        {/* SECTION 2: DAILY MOTIVATION & QUOTE OF THE DAY */}
        {activeHomeSection === 'quote' && (
        <>
        <div className="bg-[#141B26] border border-[#293A52] rounded-[16px] p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#293A52]">
            <div className="w-8 h-8 rounded-lg bg-[#172235] border border-[#293A52] text-amber-400 flex items-center justify-center font-bold">
              <Quote className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#F4F7FC]">Daily Motivation & Quote of the Day</h2>
              <p className="text-[11px] text-[#A6B1C2]">Displayed prominently on the student dashboard every morning</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
                Quote of the Day Text
              </label>
              <textarea
                rows={2}
                value={config.quoteOfTheDay}
                onChange={(e) => setConfig({ ...config, quoteOfTheDay: e.target.value })}
                className="w-full text-xs p-3 border border-[#293A52] rounded-xl bg-[#101319] text-[#F4F7FC] focus:border-[#1677F8] outline-none font-serif italic"
              />
            </div>

            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
                Author / Citation
              </label>
              <input
                type="text"
                value={config.quoteAuthor}
                onChange={(e) => setConfig({ ...config, quoteAuthor: e.target.value })}
                placeholder="e.g. Dr. A.P.J. Abdul Kalam"
                className="w-full text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] text-[#F4F7FC] focus:border-[#1677F8] outline-none"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: TOP ANNOUNCEMENT PILL */}
        <div className="bg-[#141B26] border border-[#293A52] rounded-[16px] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#293A52]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#172235] border border-[#293A52] text-purple-400 flex items-center justify-center font-bold">
                <Megaphone className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#F4F7FC]">Daily Top Announcement Pill</h2>
                <p className="text-[11px] text-[#A6B1C2]">High-priority live alert chip displayed at the top of the workspace</p>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <span className="text-xs font-semibold text-[#A6B1C2]">Active</span>
              <input
                type="checkbox"
                checked={config.isAnnouncementActive}
                onChange={(e) => setConfig({ ...config, isAnnouncementActive: e.target.checked })}
                className="w-4 h-4 accent-[#1677F8] cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
                Badge Label
              </label>
              <input
                type="text"
                value={config.announcementBadge}
                onChange={(e) => setConfig({ ...config, announcementBadge: e.target.value })}
                placeholder="e.g. NEW BATCH"
                className="w-full text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] text-purple-400 font-bold focus:border-[#1677F8] outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
                Announcement Message
              </label>
              <input
                type="text"
                value={config.announcementPillText}
                onChange={(e) => setConfig({ ...config, announcementPillText: e.target.value })}
                placeholder="e.g. All-India Prelims Mock Test 1 Registration closes at 6 PM"
                className="w-full text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] text-[#F4F7FC] focus:border-[#1677F8] outline-none"
              />
            </div>
          </div>
        </div>
        </>
        )}

        {/* 5. Push Home Bar Notification (Top Bar Under Header) */}
        {activeHomeSection === 'pushbar' && (
        <div className="bg-[#172235] border border-[#293A52] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#1677F8]/15 text-[#3294FF] flex items-center justify-center">
                <Megaphone className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#F4F7FC]">Push Home Bar Notification</h2>
                <p className="text-[11px] text-[#778397]">
                  Manages the full-width notification bar displayed directly under the top header
                </p>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <span className="text-xs font-semibold text-[#A6B1C2]">Show Bar</span>
              <input
                type="checkbox"
                checked={pushBar.isActive}
                onChange={(e) => setPushBar({ ...pushBar, isActive: e.target.checked })}
                className="w-4 h-4 accent-[#1677F8] cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
                Bar Style
              </label>
              <select
                value={pushBar.type}
                onChange={(e) => setPushBar({ ...pushBar, type: e.target.value as AdminBroadcast['type'] })}
                className="w-full text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] text-[#F4F7FC] focus:border-[#1677F8] outline-none"
              >
                <option value="info">Info (Blue)</option>
                <option value="success">Success (Teal)</option>
                <option value="warning">Warning (Amber)</option>
                <option value="urgent">Urgent (Rose)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
                Notification Title
              </label>
              <input
                type="text"
                value={pushBar.title}
                onChange={(e) => setPushBar({ ...pushBar, title: e.target.value })}
                placeholder="e.g. Prelims 2027 Sprint Mock Test 1 Live This Sunday"
                className="w-full text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] text-[#F4F7FC] focus:border-[#1677F8] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
              Notification Message
            </label>
            <input
              type="text"
              value={pushBar.message}
              onChange={(e) => setPushBar({ ...pushBar, message: e.target.value })}
              placeholder="e.g. All Pro and Premium enrolled aspirants can take the all-India simulated Prelims Mock 1..."
              className="w-full text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] text-[#F4F7FC] focus:border-[#1677F8] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
                Link Label (Optional)
              </label>
              <input
                type="text"
                value={pushBar.linkLabel || ''}
                onChange={(e) => setPushBar({ ...pushBar, linkLabel: e.target.value })}
                placeholder="e.g. Go to Test Series"
                className="w-full text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] text-[#3294FF] focus:border-[#1677F8] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">
                Link URL (Optional)
              </label>
              <input
                type="text"
                value={pushBar.linkUrl || ''}
                onChange={(e) => setPushBar({ ...pushBar, linkUrl: e.target.value })}
                placeholder="e.g. https://... or leave blank"
                className="w-full text-xs px-3 py-2 border border-[#293A52] rounded-xl bg-[#101319] text-[#F4F7FC] focus:border-[#1677F8] outline-none"
              />
            </div>
          </div>
        </div>
        )}

        {/* 6. Home Buttons / Widgets Manager */}
        {activeHomeSection === 'widgets' && (
        <div className="bg-[#172235] border border-[#293A52] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#12282B] text-[#00C4D0] flex items-center justify-center">
                <LayoutGrid className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#F4F7FC]">Home Buttons / Widgets Manager</h2>
                <p className="text-[11px] text-[#778397]">
                  Add, remove, or toggle the quick-action buttons shown under the Home banner (Habits, Skills, Today plan, Journal, etc.)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConfig({ ...config, quickWidgets: DEFAULT_QUICK_WIDGETS })}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#101319] border border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Defaults</span>
            </button>
          </div>

          {/* Existing Buttons List */}
          <div className="space-y-2">
            {(config.quickWidgets || []).map((w) => (
              <div
                key={w.id}
                className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2.5 rounded-xl bg-[#101319] border border-[#293A52]"
              >
                <input
                  type="checkbox"
                  checked={w.isEnabled}
                  onChange={(e) => {
                    const updated = (config.quickWidgets || []).map((item) =>
                      item.id === w.id ? { ...item, isEnabled: e.target.checked } : item
                    );
                    setConfig({ ...config, quickWidgets: updated });
                  }}
                  className="w-4 h-4 accent-[#1677F8] cursor-pointer shrink-0"
                  title="Show / Hide this button"
                />
                <input
                  type="text"
                  value={w.label}
                  onChange={(e) => {
                    const updated = (config.quickWidgets || []).map((item) =>
                      item.id === w.id ? { ...item, label: e.target.value } : item
                    );
                    setConfig({ ...config, quickWidgets: updated });
                  }}
                  className="flex-1 min-w-[120px] text-xs px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC] outline-none focus:border-[#1677F8]"
                />
                <select
                  value={w.actionType}
                  onChange={(e) => {
                    const updated = (config.quickWidgets || []).map((item) =>
                      item.id === w.id ? { ...item, actionType: e.target.value as HomeQuickWidget['actionType'] } : item
                    );
                    setConfig({ ...config, quickWidgets: updated });
                  }}
                  className="text-xs px-2 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#A6B1C2] outline-none"
                >
                  <option value="modal">Modal</option>
                  <option value="module">Module</option>
                  <option value="url">URL</option>
                </select>
                <input
                  type="text"
                  value={w.target}
                  onChange={(e) => {
                    const updated = (config.quickWidgets || []).map((item) =>
                      item.id === w.id ? { ...item, target: e.target.value } : item
                    );
                    setConfig({ ...config, quickWidgets: updated });
                  }}
                  placeholder="Target (e.g. habits, pyqs, https://...)"
                  className="w-36 text-xs px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#A6B1C2] outline-none focus:border-[#1677F8]"
                />
                <select
                  value={w.accentColor}
                  onChange={(e) => {
                    const updated = (config.quickWidgets || []).map((item) =>
                      item.id === w.id ? { ...item, accentColor: e.target.value as HomeQuickWidget['accentColor'] } : item
                    );
                    setConfig({ ...config, quickWidgets: updated });
                  }}
                  className="text-xs px-2 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#A6B1C2] outline-none"
                >
                  <option value="teal">Teal</option>
                  <option value="amber">Amber</option>
                  <option value="blue">Blue</option>
                  <option value="indigo">Indigo</option>
                  <option value="emerald">Emerald</option>
                  <option value="rose">Rose</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const updated = (config.quickWidgets || []).filter((item) => item.id !== w.id);
                    setConfig({ ...config, quickWidgets: updated });
                  }}
                  className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer shrink-0"
                  title="Remove button"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Add New Button Form */}
          <div className="p-3 rounded-xl bg-[#101319]/70 border border-dashed border-[#293A52] space-y-2.5">
            <div className="text-[11px] font-semibold text-[#A6B1C2]">Add New Home Button / Widget</div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <input
                type="text"
                value={newWidgetLabel}
                onChange={(e) => setNewWidgetLabel(e.target.value)}
                placeholder="Button Label (e.g. PYQs)"
                className="text-xs px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC] outline-none focus:border-[#1677F8]"
              />
              <select
                value={newWidgetActionType}
                onChange={(e) => setNewWidgetActionType(e.target.value as any)}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#A6B1C2] outline-none"
              >
                <option value="module">Open Module</option>
                <option value="modal">Open Modal</option>
                <option value="url">Open URL</option>
              </select>
              <input
                type="text"
                value={newWidgetTarget}
                onChange={(e) => setNewWidgetTarget(e.target.value)}
                placeholder="Target (pyqs, test-series...)"
                className="text-xs px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC] outline-none focus:border-[#1677F8]"
              />
              <div className="flex gap-1.5">
                <select
                  value={newWidgetIcon}
                  onChange={(e) => setNewWidgetIcon(e.target.value as any)}
                  className="flex-1 text-xs px-2 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#A6B1C2] outline-none"
                >
                  <option value="BookOpen">Book</option>
                  <option value="Sparkles">Sparkles</option>
                  <option value="Target">Target</option>
                  <option value="Newspaper">News</option>
                  <option value="Globe">Globe</option>
                  <option value="Repeat">Repeat</option>
                  <option value="Lightbulb">Bulb</option>
                  <option value="CalendarCheck2">Calendar</option>
                  <option value="BookMarked">Journal</option>
                </select>
                <select
                  value={newWidgetColor}
                  onChange={(e) => setNewWidgetColor(e.target.value as any)}
                  className="flex-1 text-xs px-2 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#A6B1C2] outline-none"
                >
                  <option value="blue">Blue</option>
                  <option value="teal">Teal</option>
                  <option value="amber">Amber</option>
                  <option value="indigo">Indigo</option>
                  <option value="emerald">Emerald</option>
                  <option value="rose">Rose</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!newWidgetLabel.trim() || !newWidgetTarget.trim()) return;
                  const created: HomeQuickWidget = {
                    id: `w-${Date.now()}`,
                    label: newWidgetLabel.trim(),
                    actionType: newWidgetActionType,
                    target: newWidgetTarget.trim(),
                    iconName: newWidgetIcon,
                    accentColor: newWidgetColor,
                    isEnabled: true,
                  };
                  setConfig({
                    ...config,
                    quickWidgets: [...(config.quickWidgets || []), created],
                  });
                  setNewWidgetLabel('');
                }}
                className="px-3 py-1.5 rounded-lg bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Button</span>
              </button>
            </div>
          </div>
        </div>
        )}

        {/* Footer Save Action */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#293A52]">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold shadow-sm flex items-center gap-2 cursor-pointer transition-colors"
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
