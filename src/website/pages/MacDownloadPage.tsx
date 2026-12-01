import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { SYSTEM_SPECS } from '../data/websiteContent';
import { Download, Apple, ShieldCheck, Terminal, ArrowLeft } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const MacDownloadPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const specs = SYSTEM_SPECS.macos;

  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-16 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6">
          <button
            onClick={() => onNavigate ? onNavigate('/download') : (window.location.href = '/download')}
            className="inline-flex items-center gap-1.5 text-xs text-[#008C95] hover:underline mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to all downloads
          </button>

          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-[#008C95]/20 text-[#008C95] flex items-center justify-center">
              <Apple className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl md:text-5xl font-extrabold font-figtree tracking-tight">
                Notutorr for macOS
              </h1>
              <p className="text-sm text-[#A6B1C2] mt-1">
                Version 2.5.0 · Universal Binary (Apple Silicon & Intel) · Release: Nov 28, 2026
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Download & Instructions */}
      <section className="py-16 max-w-4xl mx-auto px-6 space-y-12">
        {/* Direct Download Card */}
        <div className="p-8 rounded-2xl bg-[#141B26] border border-[#008C95] shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-1">
              Notutorr-Study-Space-v2.5.0-macOS-Universal.zip
            </h3>
            <p className="text-xs text-[#A6B1C2]">
              Native macOS Universal Distribution ({specs.downloadSize}) · Apple Silicon & Intel
            </p>
          </div>
          <a
            href="/api/download/macos"
            className="shrink-0 px-8 py-3.5 rounded-xl bg-[#008C95] hover:bg-[#00A3AD] text-white text-xs font-bold transition-all shadow-lg shadow-[#008C95]/30 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Start Download</span>
          </a>
        </div>

        {/* Step-by-Step Installation */}
        <div>
          <h2 className="text-2xl font-bold font-figtree text-[#F4F7FC] mb-6">
            macOS Setup Instructions
          </h2>
          <div className="space-y-4">
            <div className="p-5 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-[#008C95]/20 text-[#008C95] text-xs font-bold flex items-center justify-center shrink-0">
                1
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#F4F7FC]">Download and Extract</h4>
                <p className="text-xs text-[#A6B1C2] mt-1">
                  Download <code className="text-[#38BDF8]">Notutorr-Study-Space-v2.5.0-macOS-Universal.zip</code> and double-click in Finder to unzip the application folder.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-[#008C95]/20 text-[#008C95] text-xs font-bold flex items-center justify-center shrink-0">
                2
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#F4F7FC]">Launch the Application</h4>
                <p className="text-xs text-[#A6B1C2] mt-1">
                  Inside the extracted folder, double-click <code className="text-[#38BDF8]">Start-Notutorr-macOS.command</code>. If macOS Gatekeeper prompts that the app was downloaded from the internet, right-click and choose <strong>"Open"</strong>.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-[#008C95]/20 text-[#008C95] text-xs font-bold flex items-center justify-center shrink-0">
                3
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#F4F7FC]">Optional: Build native .DMG bundle</h4>
                <p className="text-xs text-[#A6B1C2] mt-1">
                  If you prefer a standard macOS <code className="text-[#38BDF8]">.dmg</code> image, double-click <code className="text-[#38BDF8]">Build-macOS-DMG.command</code> inside the package to generate your custom installer.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SHA256 Verification Guide */}
        <div className="p-6 rounded-2xl bg-[#080C13] border border-[#1F2C3F]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8] mb-3">
            <Terminal className="w-4 h-4" />
            <span>Terminal SHA-256 Checksum Verification</span>
          </div>
          <p className="text-xs text-[#A6B1C2] mb-3 leading-relaxed">
            Open Terminal on your Mac and run the following command to verify the release signature:
          </p>
          <pre className="p-3.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs font-mono text-[#CBD5E1] overflow-x-auto">
            shasum -a 256 Notutorr-Study-Space-v2.5.0-macOS-Universal.zip
          </pre>
          <div className="mt-3 text-[11px] text-[#778397]">
            Expected Hash: <span className="font-mono text-[#F4F7FC] break-all">{specs.sha256}</span>
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
