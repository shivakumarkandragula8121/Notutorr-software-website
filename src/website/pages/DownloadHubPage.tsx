import React, { useEffect, useState } from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { SYSTEM_SPECS } from '../data/websiteContent';
import { Download, Monitor, Apple, ShieldCheck, Cpu, HardDrive, CheckCircle2, Copy, Check } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const DownloadHubPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const [downloadInfo, setDownloadInfo] = useState<any>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/download/info')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setDownloadInfo(data);
        }
      })
      .catch(() => {});
  }, []);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(type);
    setTimeout(() => setCopiedHash(null), 2500);
  };

  const winSize = downloadInfo?.windows?.size || SYSTEM_SPECS.windows.downloadSize;
  const winHash = downloadInfo?.windows?.sha256 || SYSTEM_SPECS.windows.sha256;
  const macSize = downloadInfo?.macos?.size || SYSTEM_SPECS.macos.downloadSize;
  const macHash = downloadInfo?.macos?.sha256 || SYSTEM_SPECS.macos.sha256;

  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-20 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1677F8]/10 border border-[#1677F8]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <Download className="w-3.5 h-3.5" />
            Official Download Center
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            Download Notutorr Study Space
          </h1>
          <p className="text-lg md:text-xl text-[#A6B1C2] max-w-2xl mx-auto leading-relaxed mb-8">
            Experience our distraction-free, 100% offline desktop workspace for Windows and macOS.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#141B26] border border-[#1F2C3F] text-xs text-[#CBD5E1]">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span>Latest Stable Release: <strong className="text-[#F4F7FC]">v2.5.0</strong></span>
            <span className="text-[#778397]">·</span>
            <span>Released November 28, 2026</span>
          </div>
        </div>
      </section>

      {/* OS Download Cards Grid */}
      <section className="py-20 max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Windows Card */}
          <div className="p-8 md:p-10 rounded-2xl bg-[#141B26] border border-[#1F2C3F] hover:border-[#1677F8] transition-all flex flex-col justify-between shadow-2xl relative">
            <div className="absolute top-6 right-6">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#1677F8]/20 text-[#38BDF8] border border-[#1677F8]/30">
                Recommended for Windows
              </span>
            </div>

            <div>
              <div className="w-14 h-14 rounded-2xl bg-[#1677F8]/10 text-[#38BDF8] flex items-center justify-center mb-6">
                <Monitor className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold font-figtree text-[#F4F7FC] mb-2">Windows</h2>
              <p className="text-xs text-[#A6B1C2] mb-6">
                Compatible with Windows 10 & Windows 11 (64-bit architectures).
              </p>

              <div className="space-y-3 mb-8 text-xs text-[#CBD5E1]">
                <div className="flex justify-between py-2 border-b border-[#1F2C3F]">
                  <span className="text-[#778397]">Installer Format</span>
                  <span className="font-semibold text-[#F4F7FC]">Standard Setup Executable (.exe)</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#1F2C3F]">
                  <span className="text-[#778397]">Download Size</span>
                  <span className="font-semibold text-[#F4F7FC]">{winSize}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#1F2C3F]">
                  <span className="text-[#778397]">Architecture</span>
                  <span className="font-semibold text-[#F4F7FC]">x64 (64-bit)</span>
                </div>
              </div>

              {/* SHA256 Checksum */}
              <div className="p-3.5 rounded-xl bg-[#101319] border border-[#1F2C3F] mb-6">
                <div className="flex items-center justify-between text-[11px] text-[#778397] mb-1.5">
                  <span className="font-mono uppercase">SHA-256 Signature</span>
                  <button
                    onClick={() => copyToClipboard(winHash, 'win')}
                    className="text-[#38BDF8] hover:underline flex items-center gap-1"
                  >
                    {copiedHash === 'win' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedHash === 'win' ? 'Copied!' : 'Copy Hash'}</span>
                  </button>
                </div>
                <p className="text-[10px] font-mono text-[#CBD5E1] break-all leading-relaxed">
                  {winHash}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href="/api/download/windows"
                className="w-full py-3.5 px-6 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold transition-all shadow-lg shadow-[#1677F8]/25 flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download for Windows ({winSize})</span>
              </a>
              <div className="text-center">
                <button
                  onClick={() => onNavigate ? onNavigate('/download/windows') : (window.location.href = '/download/windows')}
                  className="text-xs text-[#A6B1C2] hover:text-[#38BDF8] hover:underline"
                >
                  Step-by-step Windows Installation Guide
                </button>
              </div>
            </div>
          </div>

          {/* macOS Card */}
          <div className="p-8 md:p-10 rounded-2xl bg-[#141B26] border border-[#1F2C3F] hover:border-[#008C95] transition-all flex flex-col justify-between shadow-2xl relative">
            <div className="absolute top-6 right-6">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#008C95]/20 text-[#008C95] border border-[#008C95]/30">
                Apple Silicon & Intel
              </span>
            </div>

            <div>
              <div className="w-14 h-14 rounded-2xl bg-[#008C95]/10 text-[#008C95] flex items-center justify-center mb-6">
                <Apple className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold font-figtree text-[#F4F7FC] mb-2">macOS Universal</h2>
              <p className="text-xs text-[#A6B1C2] mb-6">
                Compatible with macOS 12 Monterey, Ventura, Sonoma, and Sequoia.
              </p>

              <div className="space-y-3 mb-8 text-xs text-[#CBD5E1]">
                <div className="flex justify-between py-2 border-b border-[#1F2C3F]">
                  <span className="text-[#778397]">Package Format</span>
                  <span className="font-semibold text-[#F4F7FC]">Universal Distribution Archive (.zip)</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#1F2C3F]">
                  <span className="text-[#778397]">Download Size</span>
                  <span className="font-semibold text-[#F4F7FC]">{macSize}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#1F2C3F]">
                  <span className="text-[#778397]">Architecture</span>
                  <span className="font-semibold text-[#F4F7FC]">Apple Silicon (M1/M2/M3/M4) & Intel</span>
                </div>
              </div>

              {/* SHA256 Checksum */}
              <div className="p-3.5 rounded-xl bg-[#101319] border border-[#1F2C3F] mb-6">
                <div className="flex items-center justify-between text-[11px] text-[#778397] mb-1.5">
                  <span className="font-mono uppercase">SHA-256 Signature</span>
                  <button
                    onClick={() => copyToClipboard(macHash, 'mac')}
                    className="text-[#38BDF8] hover:underline flex items-center gap-1"
                  >
                    {copiedHash === 'mac' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedHash === 'mac' ? 'Copied!' : 'Copy Hash'}</span>
                  </button>
                </div>
                <p className="text-[10px] font-mono text-[#CBD5E1] break-all leading-relaxed">
                  {macHash}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href="/api/download/macos"
                className="w-full py-3.5 px-6 rounded-xl bg-[#008C95] hover:bg-[#00A3AD] text-white text-xs font-bold transition-all shadow-lg shadow-[#008C95]/25 flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download for macOS ({macSize})</span>
              </a>
              <div className="text-center">
                <button
                  onClick={() => onNavigate ? onNavigate('/download/macos') : (window.location.href = '/download/macos')}
                  className="text-xs text-[#A6B1C2] hover:text-[#008C95] hover:underline"
                >
                  Step-by-step macOS Installation Guide
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* System Requirements Table */}
      <section className="py-16 max-w-5xl mx-auto px-6">
        <div className="text-center mb-10">
          <h3 className="text-2xl font-bold font-figtree text-[#F4F7FC]">Hardware & System Specifications</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-[#141B26] border border-[#1F2C3F] text-center">
            <Cpu className="w-8 h-8 text-[#38BDF8] mx-auto mb-3" />
            <h4 className="text-sm font-semibold text-[#F4F7FC] mb-1">Processor</h4>
            <p className="text-xs text-[#A6B1C2]">Intel Core i3, AMD Ryzen 3, or Apple Silicon M1/M2/M3/M4</p>
          </div>
          <div className="p-6 rounded-xl bg-[#141B26] border border-[#1F2C3F] text-center">
            <ShieldCheck className="w-8 h-8 text-[#008C95] mx-auto mb-3" />
            <h4 className="text-sm font-semibold text-[#F4F7FC] mb-1">Memory</h4>
            <p className="text-xs text-[#A6B1C2]">4 GB RAM minimum (8 GB recommended for multitasking)</p>
          </div>
          <div className="p-6 rounded-xl bg-[#141B26] border border-[#1F2C3F] text-center">
            <HardDrive className="w-8 h-8 text-[#F59E0B] mx-auto mb-3" />
            <h4 className="text-sm font-semibold text-[#F4F7FC] mb-1">Storage</h4>
            <p className="text-xs text-[#A6B1C2]">500 MB free space for full local offline syllabus bank</p>
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
