import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { Book, Monitor, Apple, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const InstallationGuidePage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-20 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1677F8]/10 border border-[#1677F8]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <Book className="w-3.5 h-3.5" />
            Comprehensive Guide
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            Desktop Software Installation Guide
          </h1>
          <p className="text-lg text-[#A6B1C2] max-w-2xl mx-auto leading-relaxed">
            Follow this manual to install, verify, and initialize Notutorr Study Space on Windows and macOS.
          </p>
        </div>
      </section>

      {/* Guide Content */}
      <section className="py-20 max-w-5xl mx-auto px-6 space-y-16">
        {/* Windows Section */}
        <div className="p-8 md:p-12 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
          <div className="flex items-center gap-3 mb-6">
            <Monitor className="w-6 h-6 text-[#38BDF8]" />
            <h2 className="text-2xl font-bold font-figtree text-[#F4F7FC]">
              Installing on Windows 10 & 11
            </h2>
          </div>

          <div className="space-y-6 text-sm text-[#CBD5E1] leading-relaxed">
            <div className="space-y-2">
              <h4 className="font-semibold text-[#F4F7FC]">Step 1: Download the NSIS Installer</h4>
              <p className="text-xs text-[#A6B1C2]">
                Download <code className="text-[#38BDF8]">Notutorr-Setup-2.5.0.exe</code> from the official download hub. Ensure the file size is ~147.1 MB.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-[#F4F7FC]">Step 2: Windows Defender SmartScreen Notice</h4>
              <p className="text-xs text-[#A6B1C2]">
                As Notutorr is an independent academic release, Windows Defender SmartScreen may display: <em>"Windows protected your PC"</em>.
              </p>
              <div className="p-4 rounded-xl bg-[#080C13] border border-[#1F2C3F] text-xs space-y-1 text-[#CBD5E1]">
                <div>1. Click <strong className="text-[#38BDF8]">"More info"</strong> in the blue banner.</div>
                <div>2. Click the <strong className="text-emerald-400">"Run anyway"</strong> button at the bottom.</div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-[#F4F7FC]">Step 3: Complete Setup & First Launch</h4>
              <p className="text-xs text-[#A6B1C2]">
                The installer will copy all resources to <code className="text-[#F4F7FC]">C:\Program Files\Notutorr Study Space</code> and place an Owl Scholar shortcut on your desktop.
              </p>
            </div>
          </div>
        </div>

        {/* macOS Section */}
        <div className="p-8 md:p-12 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
          <div className="flex items-center gap-3 mb-6">
            <Apple className="w-6 h-6 text-[#008C95]" />
            <h2 className="text-2xl font-bold font-figtree text-[#F4F7FC]">
              Installing on macOS (Apple Silicon & Intel)
            </h2>
          </div>

          <div className="space-y-6 text-sm text-[#CBD5E1] leading-relaxed">
            <div className="space-y-2">
              <h4 className="font-semibold text-[#F4F7FC]">Step 1: Download & Unzip Archive</h4>
              <p className="text-xs text-[#A6B1C2]">
                Download <code className="text-[#008C95]">Notutorr-Study-Space-v2.5.0-macOS-Universal.zip</code> and expand it in your Downloads or Applications folder.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-[#F4F7FC]">Step 2: Gatekeeper Unidentified Developer Notice</h4>
              <p className="text-xs text-[#A6B1C2]">
                If macOS shows: <em>"App cannot be opened because it is from an unidentified developer"</em>:
              </p>
              <div className="p-4 rounded-xl bg-[#080C13] border border-[#1F2C3F] text-xs space-y-1 text-[#CBD5E1]">
                <div>1. Right-click (or Control-click) on the launcher file.</div>
                <div>2. Choose <strong className="text-[#008C95]">"Open"</strong> from the contextual menu.</div>
                <div>3. Click <strong className="text-[#F4F7FC]">"Open"</strong> in the dialog box to grant permanent execution permission.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Troubleshooting */}
        <div className="p-8 rounded-2xl bg-[#080C13] border border-[#1F2C3F]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F59E0B] mb-4">
            <AlertTriangle className="w-4 h-4" />
            <span>Common Troubleshooting</span>
          </div>
          <div className="space-y-4 text-xs text-[#CBD5E1]">
            <div>
              <p className="font-semibold text-[#F4F7FC] mb-0.5">Q: The app displays an "Address already in use" notice.</p>
              <p className="text-[#A6B1C2]">A: Version 2.5.0 handles active server ports gracefully and automatically reuses the running backend. If an older zombie process is lingering, restart your computer or end existing node processes in Task Manager.</p>
            </div>
            <div>
              <p className="font-semibold text-[#F4F7FC] mb-0.5">Q: Where is my study data and notes database stored?</p>
              <p className="text-[#A6B1C2]">A: All notes and test series diagnostics are stored locally in your operating system's standard application data directory (<code className="text-[#38BDF8]">%APPDATA%/notutorr-study-space/notutorr-data</code> on Windows).</p>
            </div>
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
