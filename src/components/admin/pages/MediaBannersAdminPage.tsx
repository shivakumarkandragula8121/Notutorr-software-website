import React, { useState, useEffect } from 'react';
import { adminService } from '../../../services/adminService';
import { PageBannersConfig } from '../../../types/admin';
import {
  HOME_BANNER_1920X800,
  STUDY_PLAN_BANNER,
  LEARNING_SPACE_BANNER,
  MY_NOTES_BANNER,
  UPSC_LIBRARY_BANNER,
} from '../../../assets';
import { UploadCloud } from 'lucide-react';

interface BannerDefinition {
  id: keyof PageBannersConfig;
  title: string;
  pageRoute: string;
  recommendedSize: string;
  description: string;
  defaultAsset: string;
  presets: { label: string; url: string }[];
}

const BANNER_DEFINITIONS: BannerDefinition[] = [
  {
    id: 'home',
    title: 'Home Dashboard Hero Banner',
    pageRoute: 'Home (Daily Workspace)',
    recommendedSize: '1920 × 800 px',
    description: 'The primary master visual welcoming students every morning with greeting and quotes.',
    defaultAsset: HOME_BANNER_1920X800,
    presets: [
      { label: 'Notutorr Minimal Workspace (Default)', url: HOME_BANNER_1920X800 },
      { label: 'Academic Classical Desk', url: STUDY_PLAN_BANNER },
      { label: 'Modern Digital Library', url: LEARNING_SPACE_BANNER },
      {
        label: 'Presidential Secretariat Hall',
        url: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1920&q=80',
      },
    ],
  },
  {
    id: 'studyPlan',
    title: 'Study Plan Header Banner',
    pageRoute: 'Study Plan (365-Day Roadmap)',
    recommendedSize: '1920 × 500 px',
    description: 'Header visual for the 3-phase curriculum, daily target hours, and milestone countdowns.',
    defaultAsset: STUDY_PLAN_BANNER,
    presets: [
      { label: 'Academic Classical Study Plan (Default)', url: STUDY_PLAN_BANNER },
      { label: 'National Heritage Archives', url: UPSC_LIBRARY_BANNER },
      { label: 'Aspirant Strategy Desk', url: HOME_BANNER_1920X800 },
      {
        label: 'Quiet Study Sanctuary',
        url: 'https://images.unsplash.com/photo-1507842229452-951e31006eb4?auto=format&fit=crop&w=1920&q=80',
      },
    ],
  },
  {
    id: 'courses',
    title: 'Learning Space / Courses Banner',
    pageRoute: 'Learning Space (19 Subject Modules)',
    recommendedSize: '1920 × 500 px',
    description: 'Header banner for the self-learning classroom and 19 General Studies foundational subjects.',
    defaultAsset: LEARNING_SPACE_BANNER,
    presets: [
      { label: 'Self-Learning Student Desk (Default)', url: LEARNING_SPACE_BANNER },
      { label: 'Constitutional Law Hall', url: UPSC_LIBRARY_BANNER },
      { label: 'Modern Research Workspace', url: HOME_BANNER_1920X800 },
      {
        label: 'Lecture Amphitheater',
        url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=80',
      },
    ],
  },
  {
    id: 'currentAffairs',
    title: 'Current Affairs 360 Banner',
    pageRoute: 'Current Affairs (Daily Capsules & Editorial)',
    recommendedSize: '1920 × 500 px',
    description: 'Header visual across daily news capsules, GS 1–4 analysis dossiers, and monthly compendiums.',
    defaultAsset: HOME_BANNER_1920X800,
    presets: [
      { label: 'Morning Newspaper & Editorial Desk (Default)', url: HOME_BANNER_1920X800 },
      { label: 'Academic Library Archive', url: UPSC_LIBRARY_BANNER },
      {
        label: 'Global Geopolitics & Press Briefing',
        url: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1920&q=80',
      },
      {
        label: 'Diplomatic Summit Room',
        url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80',
      },
    ],
  },
  {
    id: 'pyqs',
    title: 'UPSC PYQs Archive Banner',
    pageRoute: 'PYQs (15-Year Question Bank)',
    recommendedSize: '1920 × 500 px',
    description: 'Heritage header banner for past Prelims, Mains, Optional, and Language question papers.',
    defaultAsset: UPSC_LIBRARY_BANNER,
    presets: [
      { label: 'Heritage UPSC Library (Default)', url: UPSC_LIBRARY_BANNER },
      { label: 'Classic Bookshelf Corridor', url: MY_NOTES_BANNER },
      { label: 'Quiet Revision Desk', url: STUDY_PLAN_BANNER },
      {
        label: 'Ancient Manuscript Archives',
        url: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1920&q=80',
      },
    ],
  },
  {
    id: 'testSeries',
    title: 'Mock Test Series Simulator Banner',
    pageRoute: 'Test Series (Prelims & Mains Exam)',
    recommendedSize: '1920 × 500 px',
    description: 'Simulated examination hall banner for 120-minute timed tests and Mains answer paper evaluations.',
    defaultAsset: HOME_BANNER_1920X800,
    presets: [
      { label: 'Examination Focus Desk (Default)', url: HOME_BANNER_1920X800 },
      { label: 'Academy Examination Hall', url: LEARNING_SPACE_BANNER },
      {
        label: 'Timed Assessment Center',
        url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1920&q=80',
      },
      {
        label: 'Civil Service Examination Hall',
        url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1920&q=80',
      },
    ],
  },
  {
    id: 'performance',
    title: 'Performance Analytics Banner',
    pageRoute: 'Performance (Leaderboard & Score Cutoffs)',
    recommendedSize: '1920 × 500 px',
    description: 'Header banner for aspirant progress metrics, subject accuracy, and All-India percentile charts.',
    defaultAsset: STUDY_PLAN_BANNER,
    presets: [
      { label: 'Academic Achievement Archive (Default)', url: STUDY_PLAN_BANNER },
      { label: 'Strategy Room', url: HOME_BANNER_1920X800 },
      {
        label: 'High-Altitude Summit Target',
        url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=80',
      },
    ],
  },
  {
    id: 'officersSpace',
    title: 'Officers Space Community Banner',
    pageRoute: 'Officers Space (Peer Forums & Debates)',
    recommendedSize: '1920 × 500 px',
    description: 'Exclusive community banner for elite civil service peer debates, live chat rooms, and mentor notes.',
    defaultAsset: UPSC_LIBRARY_BANNER,
    presets: [
      { label: 'Civil Service Assembly (Default)', url: UPSC_LIBRARY_BANNER },
      { label: 'LBSNAA Officers Lounge', url: LEARNING_SPACE_BANNER },
      {
        label: 'Diplomatic Conference Hall',
        url: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1920&q=80',
      },
    ],
  },
];

export const MediaBannersAdminPage: React.FC = () => {
  const [banners, setBanners] = useState<PageBannersConfig>(() => {
    const cfg = adminService.getConfig();
    return cfg.pageBanners || {
      home: HOME_BANNER_1920X800,
      studyPlan: STUDY_PLAN_BANNER,
      courses: LEARNING_SPACE_BANNER,
      currentAffairs: HOME_BANNER_1920X800,
      pyqs: UPSC_LIBRARY_BANNER,
      testSeries: HOME_BANNER_1920X800,
      performance: STUDY_PLAN_BANNER,
      officersSpace: UPSC_LIBRARY_BANNER,
    };
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleUpdate = () => {
      const cfg = adminService.getConfig();
      if (cfg.pageBanners) {
        setBanners(cfg.pageBanners);
      }
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const handleUpdateUrl = (id: keyof PageBannersConfig, url: string) => {
    setBanners((prev) => ({ ...prev, [id]: url }));
  };

  const handleSaveSingleBanner = (id: keyof PageBannersConfig, title: string) => {
    adminService.updatePageBanner(id, banners[id]);
    setToastMessage(`✓ ${title} successfully saved and applied live!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleResetSingleBanner = (id: keyof PageBannersConfig, defaultUrl: string, title: string) => {
    handleUpdateUrl(id, defaultUrl);
    adminService.updatePageBanner(id, defaultUrl);
    setToastMessage(`Reset ${title} to default bundled asset.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveAll = () => {
    (Object.keys(banners) as (keyof PageBannersConfig)[]).forEach((key) => {
      adminService.updatePageBanner(key, banners[key]);
    });
    setToastMessage('✓ All 8 software page banners saved and synchronized live across student sessions!');
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="space-y-8 max-w-6xl select-none">
      {/* Top Header */}
      <div className="border-b border-[#EAEAEA] pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#0A2540] text-white rounded">
              MEDIA & BANNERS HUB
            </span>
            <span className="text-[12px] text-[#6B7280]">8 Software Page Banners</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0A2540] tracking-tight">Software Banners & Visual Brand Manager</h2>
          <p className="text-[13px] text-[#6B7280] mt-1">
            Manage, replace, and calibrate high-resolution banners across every page of Notutorr IAS with instant live updates.
          </p>
        </div>

        <button
          onClick={handleSaveAll}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-semibold rounded-lg shadow-sm transition-all self-start md:self-auto cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Save & Apply All Banners
        </button>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-[13px] font-medium flex items-center justify-between shadow-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-700 hover:text-emerald-900 font-bold text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Grid of 8 Page Banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {BANNER_DEFINITIONS.map((def) => {
          const currentUrl = banners[def.id] || def.defaultAsset;
          return (
            <div
              key={def.id}
              className="bg-white rounded-xl border border-[#EAEAEA] p-5 shadow-xs hover:border-[#D1D5DB] transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Header Meta */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0052CC] bg-[#EBF3FF] px-2 py-0.5 rounded">
                      {def.pageRoute}
                    </span>
                    <h3 className="text-[15px] font-bold text-[#0A2540] mt-1.5">{def.title}</h3>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 font-mono bg-slate-50 border border-slate-200 px-2 py-0.5 rounded">
                    {def.recommendedSize}
                  </span>
                </div>

                <p className="text-[12px] text-[#6B7280] leading-relaxed">{def.description}</p>

                {/* Banner Image Live Preview */}
                <div className="relative rounded-lg overflow-hidden border border-[#E5E7EB] bg-slate-900 h-36 sm:h-40 group">
                  <img
                    src={currentUrl}
                    alt={def.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = def.defaultAsset;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-3 text-white">
                    <span className="text-[11px] font-semibold text-white/95 truncate">
                      {def.title} (Live Preview)
                    </span>
                  </div>
                </div>

                {/* Upload Button & Resolution Specification */}
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <input
                    id={`file-input-${def.id}`}
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          const dataUrl = ev.target?.result as string;
                          if (dataUrl) {
                            handleUpdateUrl(def.id, dataUrl);
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => document.getElementById(`file-input-${def.id}`)?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0A2540] text-xs font-semibold border border-slate-300 transition-all cursor-pointer active:scale-95"
                  >
                    <UploadCloud className="w-3.5 h-3.5 text-[#0052CC]" />
                    <span>Upload Image Banner</span>
                  </button>

                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Banner Resolution:</span>
                    <span className="text-[11px] font-mono font-bold text-[#0052CC]">{def.recommendedSize}</span>
                  </div>
                </div>

                {/* URL Input */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1">
                    Image Source URL
                  </label>
                  <input
                    type="text"
                    value={currentUrl}
                    onChange={(e) => handleUpdateUrl(def.id, e.target.value)}
                    className="w-full px-3 py-1.5 text-[12px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-mono text-slate-800"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                {/* Curated Presets Pills */}
                <div>
                  <span className="block text-[10px] font-semibold text-[#89837D] uppercase tracking-wider mb-1.5">
                    Curated Presets:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {def.presets.map((preset, pIdx) => {
                      const isSelected = currentUrl === preset.url;
                      return (
                        <button
                          key={pIdx}
                          type="button"
                          onClick={() => handleUpdateUrl(def.id, preset.url)}
                          className={`text-[11px] px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#0052CC] text-white border-[#0052CC] font-semibold'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#F0F0F0]">
                <button
                  type="button"
                  onClick={() => handleResetSingleBanner(def.id, def.defaultAsset, def.title)}
                  className="text-[11px] font-medium text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Reset Default
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveSingleBanner(def.id, def.title)}
                  className="px-3.5 py-1.5 bg-[#0A2540] hover:bg-[#1E293B] text-white text-[12px] font-medium rounded-lg transition-all shadow-xs cursor-pointer active:scale-95"
                >
                  Apply Live
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
