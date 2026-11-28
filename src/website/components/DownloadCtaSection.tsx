import React from 'react';
import { OsDownloadButton } from './OsDownloadButton';
import { Download, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface DownloadCtaSectionProps {
  onNavigate?: (path: string) => void;
}

export const DownloadCtaSection: React.FC<DownloadCtaSectionProps> = ({ onNavigate }) => {
  return (
    <section className="py-24 bg-[#101319] border-t border-[#1F2C3F] relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#1677F8]/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative z-10 text-center">
        {/* Version Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#141B26] border border-[#1F2C3F] text-xs text-[#A6B1C2] mb-6 shadow-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-[#F4F7FC]">Notutorr v2.5.0</span>
          <span className="text-[#778397]">·</span>
          <span>Official Release</span>
        </div>

        <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold font-figtree text-[#F4F7FC] tracking-tight leading-tight mb-6">
          Begin your disciplined preparation today.
        </h2>

        <p className="max-w-2xl mx-auto text-base md:text-lg text-[#A6B1C2] leading-relaxed mb-10">
          Download the standalone desktop application for Windows or macOS. Author structured notes, drill 15-year past papers, and prepare in quiet focus.
        </p>

        {/* Big Download CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
          <OsDownloadButton size="lg" className="w-full sm:w-auto" />
          <button
            onClick={() => onNavigate ? onNavigate('/app') : (window.location.href = '/app')}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-[#1F2C3F] hover:border-[#38BDF8] text-[#F4F7FC] hover:text-[#38BDF8] text-sm font-semibold transition-all bg-[#141B26]"
          >
            Launch Web App Preview
          </button>
        </div>

        {/* Feature Checkpoints */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#CBD5E1]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#008C95]" />
            <span>Windows 10 / 11 (64-bit)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#008C95]" />
            <span>macOS Universal (Apple Silicon & Intel)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#008C95]" />
            <span>100% Offline Database</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#1677F8]" />
            <span>Verified SHA-256 Signatures</span>
          </div>
        </div>

        {/* Direct Subpage link */}
        <div className="mt-8">
          <a
            href="/download"
            onClick={(e) => {
              e.preventDefault();
              onNavigate ? onNavigate('/download') : (window.location.href = '/download');
            }}
            className="text-xs text-[#38BDF8] hover:underline inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            View all system requirements, architectures, and release notes
          </a>
        </div>
      </div>
    </section>
  );
};
