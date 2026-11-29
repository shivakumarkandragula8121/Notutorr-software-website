import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { ArrowRight, ShieldCheck, Sparkles, Monitor, Apple, CheckCircle2, ChevronRight } from 'lucide-react';
import { OsDownloadButton } from './OsDownloadButton';

interface HeroSectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-32 bg-[#FDFCFC]">
      {/* Editorial Background Accents */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#008C95]/10 blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 rounded-full bg-[#1677F8]/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-[600px] h-40 bg-gradient-to-t from-slate-100 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-800 shadow-xs hover:border-[#008C95]/40 transition-colors">
            <span className="w-2 h-2 rounded-full bg-[#008C95] animate-pulse" />
            <span className="font-mono text-[#008C95] text-[11px] font-bold">VERSION 2.5.0 ENTERPRISE</span>
            <span className="text-slate-400">•</span>
            <span>Intelligent Desktop Study Space</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          </div>

          {/* Main Large Editorial Headline */}
          <h1 className="font-figtree font-extrabold text-4xl sm:text-6xl lg:text-7xl text-[#0B1728] tracking-tight leading-[1.08]">
            UPSC preparation, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#008C95] via-[#1677F8] to-[#0B1728]">
              reimagined.
            </span>
          </h1>

          {/* Subtitle with High Editorial Sophistication */}
          <p className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto font-inter leading-relaxed">
            A distraction-free desktop operating space engineered for civil services aspirants. Structured Notion-style binders, daily editorial analysis, 15-year past papers, and a 24/7 AI syllabus mentor.
          </p>

          {/* Dual CTAs: Primary Download & Secondary Live Web App */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <OsDownloadButton size="lg" variant="primary" showDetails={true} />

            <div className="flex flex-col items-center">
              <button
                onClick={onLaunchApp}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-base text-[#0B1728] bg-white border border-slate-300 shadow-xs hover:bg-slate-50 hover:border-slate-400 transition-all cursor-pointer active:scale-[0.99]"
              >
                <span>Launch Interactive Web App</span>
                <ArrowRight className="w-4 h-4 text-[#008C95]" />
              </button>
              <span className="text-[11px] text-[#778397] mt-1.5 font-medium">
                No installation needed · Instant browser trial
              </span>
            </div>
          </div>

          {/* Trust Highlights Row */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#008C95]" />
              <span>100% Offline Local Database</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#008C95]" />
              <span>Zero Ads & Distraction-Free</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#008C95]" />
              <span>Native Apple Silicon & Windows 11</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#008C95]" />
              <span>Verified Syllabus Alignment</span>
            </span>
          </div>
        </div>

        {/* Large Desktop Application Mockup Container */}
        <div className="mt-14 lg:mt-20 relative max-w-6xl mx-auto">
          {/* Ambient Glow */}
          <div className="absolute -inset-1 bg-gradient-to-r from-[#008C95]/20 via-[#1677F8]/20 to-[#0B1728]/20 rounded-2xl blur-xl opacity-75" />

          {/* Window Shell Mockup Frame */}
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-300/80 bg-[#101319]">
            {/* macOS / Windows Window Titlebar */}
            <div className="h-10 bg-[#141B26] px-4 flex items-center justify-between border-b border-[#293A52]/80">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="text-[11px] font-mono text-slate-400 ml-3">
                  Notutorr Study Space v2.5.0 — Antigravity Architecture
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-mono text-[#00C4D0] bg-[#172235] px-2 py-0.5 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>OFFLINE LOCAL DB CONNECTED</span>
              </div>
            </div>

            {/* Real Genuine Application Screenshot */}
            <div className="relative group cursor-pointer" onClick={onLaunchApp}>
              <img
                src={getAssetUrl('/assets/website/hero-app-mockup.png')}
                alt="Notutorr Desktop Application Full Workspace"
                className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.005]"
              />

              {/* Hover Overlay with Click Trigger */}
              <div className="absolute inset-0 bg-[#0B1728]/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-xs">
                <div className="px-5 py-2.5 rounded-xl bg-white text-[#0B1728] font-semibold text-sm shadow-2xl flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                  <span>Open Full Interactive Web Version</span>
                  <ArrowRight className="w-4 h-4 text-[#008C95]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
