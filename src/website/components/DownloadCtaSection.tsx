import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { OsDownloadButton } from './OsDownloadButton';

interface DownloadCtaSectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp?: () => void;
}

export const DownloadCtaSection: React.FC<DownloadCtaSectionProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  return (
    <section className="py-16 sm:py-24 bg-white border-t border-[#ECEAE3]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-[#0B1728] text-white p-6 sm:p-12 shadow-xl overflow-hidden relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="text-xs font-mono-code font-bold uppercase tracking-wider text-teal-300">
                Notutorr v2.5.0 · Web, Windows &amp; macOS
              </div>

              <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-[1.1]">
                Start your daily UPSC workspace today.
              </h2>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Open Notutorr directly in your browser or install the offline desktop app for Windows and macOS. Free forever core plan—no credit card required.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => (onLaunchApp ? onLaunchApp() : onNavigate('/app'))}
                  className="nt-btn-teal px-6 py-3.5 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Open Web Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <OsDownloadButton size="lg" variant="dark" onNavigate={onNavigate} />
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-xl overflow-hidden border border-white/15 bg-white shadow-md">
                <img
                  src={getAssetUrl('/assets/website/opt/bharat-aspirants.webp')}
                  alt="Civil Services Scholars across Bharat studying with Notutorr"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
