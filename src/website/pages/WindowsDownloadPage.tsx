import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { SYSTEM_SPECS } from '../data/websiteContent';
import { Download, Monitor, ShieldCheck, CheckCircle2, Terminal, Info, ArrowLeft } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const WindowsDownloadPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const specs = SYSTEM_SPECS.windows;

  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-16 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6">
          <button
            onClick={() => onNavigate ? onNavigate('/download') : (window.location.href = '/download')}
            className="inline-flex items-center gap-1.5 text-xs text-[#38BDF8] hover:underline mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to all downloads
          </button>

          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-[#1677F8]/20 text-[#38BDF8] flex items-center justify-center">
              <Monitor className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl md:text-5xl font-extrabold font-figtree tracking-tight">
                Notutorr for Windows
              </h1>
              <p className="text-sm text-[#A6B1C2] mt-1">
                Version 2.5.0 · 64-bit Architecture · Release Date: Nov 28, 2026
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Download & Instructions */}
      <section className="py-16 max-w-4xl mx-auto px-6 space-y-12">
        {/* Direct Download Card */}
        <div className="p-8 rounded-2xl bg-[#141B26] border border-[#1677F8] shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-1">
              Notutorr-Setup-2.5.0.exe
            </h3>
            <p className="text-xs text-[#A6B1C2]">
              Standard NSIS Windows Installer ({specs.downloadSize}) · Clean, verified build
            </p>
          </div>
          <a
            href="/api/download/windows"
            className="shrink-0 px-8 py-3.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold transition-all shadow-lg shadow-[#1677F8]/30 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Start Download</span>
          </a>
        </div>

        {/* Step-by-Step Installation */}
        <div>
          <h2 className="text-2xl font-bold font-figtree text-[#F4F7FC] mb-6">
            Step-by-Step Installation Guide
          </h2>
          <div className="space-y-4">
            <div className="p-5 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-[#1677F8]/20 text-[#38BDF8] text-xs font-bold flex items-center justify-center shrink-0">
                1
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#F4F7FC]">Download the installer</h4>
                <p className="text-xs text-[#A6B1C2] mt-1">
                  Click the download button above to save <code className="text-[#38BDF8]">Notutorr-Setup-2.5.0.exe</code> to your Downloads folder.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-[#1677F8]/20 text-[#38BDF8] text-xs font-bold flex items-center justify-center shrink-0">
                2
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#F4F7FC]">Run the setup executable</h4>
                <p className="text-xs text-[#A6B1C2] mt-1">
                  Double-click the downloaded executable. If Windows SmartScreen displays a blue banner, click <strong>"More info"</strong> and then <strong>"Run anyway"</strong>.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-[#1677F8]/20 text-[#38BDF8] text-xs font-bold flex items-center justify-center shrink-0">
                3
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#F4F7FC]">Choose installation options</h4>
                <p className="text-xs text-[#A6B1C2] mt-1">
                  The wizard will install Notutorr Study Space to your Program Files and automatically create a desktop shortcut and Start Menu entry.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#141B26] border border-[#1F2C3F] flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center justify-center shrink-0">
                4
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#F4F7FC]">Launch and begin preparation</h4>
                <p className="text-xs text-[#A6B1C2] mt-1">
                  Launch Notutorr Study Space from your desktop. Your local offline database will initialize instantly.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SHA256 Verification Guide */}
        <div className="p-6 rounded-2xl bg-[#080C13] border border-[#1F2C3F]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8] mb-3">
            <Terminal className="w-4 h-4" />
            <span>PowerShell SHA-256 Checksum Verification</span>
          </div>
          <p className="text-xs text-[#A6B1C2] mb-3 leading-relaxed">
            To verify the integrity of your downloaded setup package, open Windows PowerShell in your Downloads folder and run:
          </p>
          <pre className="p-3.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs font-mono text-[#CBD5E1] overflow-x-auto">
            Get-FileHash .\Notutorr-Setup-2.5.0.exe -Algorithm SHA256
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
