import React, { useEffect, useState } from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { SYSTEM_SPECS } from '../data/websiteContent';
import { getApiBaseUrl, useWebsiteConfig } from '../context/WebsiteConfigContext';
import { Download, Monitor, Apple, Copy, Check, ArrowRight, Globe } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const DownloadHubPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const { config } = useWebsiteConfig();
  const [downloadInfo, setDownloadInfo] = useState<any>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${getApiBaseUrl()}/api/download/info`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setDownloadInfo(data);
      })
      .catch(() => {});
  }, []);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(type);
    setTimeout(() => setCopiedHash(null), 2200);
  };

  const winInfo = config.software?.windows;
  const macInfo = config.software?.macos;
  const winStatus =
    downloadInfo?.windows?.status ||
    winInfo?.status ||
    (downloadInfo?.windows?.available || winInfo?.externalUrl ? 'live' : 'coming_soon');
  const macStatus =
    downloadInfo?.macos?.status ||
    macInfo?.status ||
    (downloadInfo?.macos?.available || macInfo?.externalUrl ? 'live' : 'coming_soon');

  const winAvailable = winStatus === 'live';
  const macAvailable = macStatus === 'live';

  const winSize = downloadInfo?.windows?.size || winInfo?.size || SYSTEM_SPECS.windows.downloadSize;
  const winHash = downloadInfo?.windows?.sha256 || winInfo?.sha256 || SYSTEM_SPECS.windows.sha256;
  const macSize = downloadInfo?.macos?.size || macInfo?.size || SYSTEM_SPECS.macos.downloadSize;
  const macHash = downloadInfo?.macos?.sha256 || macInfo?.sha256 || SYSTEM_SPECS.macos.sha256;
  const version = config.software?.version || '2.5.0';
  const releaseDate = config.software?.releaseDate || 'November 28, 2026';

  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/download" onNavigate={onNavigate} />

      <section className="pt-16 pb-20 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#1677F8]">
            <Download className="w-3.5 h-3.5" />
            <span>OFFICIAL DOWNLOAD CENTER</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728] tracking-tight">
            Download Notutorr Study Space
          </h1>
          <p className="text-base sm:text-xl text-[#526072] max-w-2xl mx-auto leading-relaxed">
            Run our offline-first desktop workspace on Windows &amp; macOS—or launch immediately in your browser.
          </p>
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E7E5DF] text-xs text-[#334155]">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>
              Release <strong className="text-[#0B1728]">v{version}</strong>
            </span>
            <span className="text-[#94A3B8]">·</span>
            <span>{releaseDate}</span>
          </div>
        </div>
      </section>

      <section className="py-20 max-w-6xl mx-auto px-6 space-y-10">
        {/* Immediate Web Access Banner */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-teal-50 via-blue-50 to-amber-50 border border-[#E7E5DF] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#E7E5DF] text-[#007F88] flex items-center justify-center shrink-0">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-[#0B1728]">
                Want to start studying right now with zero install?
              </h2>
              <p className="text-xs sm:text-sm text-[#526072] mt-1">
                Launch the full Notutorr Web Study Space directly in your browser while desktop builds finish downloading.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/app')}
            className="nt-btn-teal shrink-0 px-6 py-3 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Launch Web Study Space</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Desktop Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Windows */}
          <div className="nt-card p-8 flex flex-col justify-between relative">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1677F8] flex items-center justify-center">
                  <Monitor className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-[#1677F8] border border-blue-200">
                  Windows 10 &amp; 11 (64-bit)
                </span>
              </div>

              <div>
                <h2 className="font-display text-2xl font-bold text-[#0B1728]">Windows Installer</h2>
                <p className="text-xs text-[#526072] mt-1">{SYSTEM_SPECS.windows.installerType}</p>
              </div>

              <div className="space-y-2.5 text-xs text-[#334155]">
                <div className="flex justify-between py-2 border-b border-[#ECEAE3]">
                  <span className="text-[#64748B]">Download Size</span>
                  <span className="font-bold text-[#0B1728]">{winSize}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#ECEAE3]">
                  <span className="text-[#64748B]">Installed Footprint</span>
                  <span className="font-bold text-[#0B1728]">{SYSTEM_SPECS.windows.installedSize}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#ECEAE3]">
                  <span className="text-[#64748B]">Minimum Specs</span>
                  <span className="font-bold text-[#0B1728]">{SYSTEM_SPECS.windows.ram}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FCFBF8] border border-[#E7E5DF]">
                <div className="flex items-center justify-between text-[11px] text-[#64748B] mb-1">
                  <span className="font-mono-code uppercase">SHA-256 Checksum</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(winHash, 'win')}
                    className="text-[#1677F8] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedHash === 'win' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedHash === 'win' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-[10px] font-mono-code text-[#334155] break-all">{winHash}</p>
              </div>
            </div>

            <div className="pt-6 space-y-3">
              {winAvailable ? (
                <a
                  href={winInfo?.externalUrl || `${getApiBaseUrl()}/api/download/windows`}
                  className="nt-btn-primary w-full py-3.5 px-6 text-xs font-bold flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download for Windows ({winSize})</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('/app')}
                  className="nt-btn-primary w-full py-3.5 px-6 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Windows Build Coming Soon — Launch Web App</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => onNavigate('/download/windows')}
                  className="text-xs font-semibold text-[#1677F8] hover:underline cursor-pointer"
                >
                  View Windows Installation Guide →
                </button>
              </div>
            </div>
          </div>

          {/* macOS */}
          <div className="nt-card p-8 flex flex-col justify-between relative">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#007F88] flex items-center justify-center">
                  <Apple className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-teal-50 text-[#007F88] border border-teal-200">
                  Apple Silicon &amp; Intel
                </span>
              </div>

              <div>
                <h2 className="font-display text-2xl font-bold text-[#0B1728]">macOS Universal</h2>
                <p className="text-xs text-[#526072] mt-1">{SYSTEM_SPECS.macos.os}</p>
              </div>

              <div className="space-y-2.5 text-xs text-[#334155]">
                <div className="flex justify-between py-2 border-b border-[#ECEAE3]">
                  <span className="text-[#64748B]">Download Size</span>
                  <span className="font-bold text-[#0B1728]">{macSize}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#ECEAE3]">
                  <span className="text-[#64748B]">Installed Footprint</span>
                  <span className="font-bold text-[#0B1728]">{SYSTEM_SPECS.macos.installedSize}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#ECEAE3]">
                  <span className="text-[#64748B]">Minimum Specs</span>
                  <span className="font-bold text-[#0B1728]">{SYSTEM_SPECS.macos.ram}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FCFBF8] border border-[#E7E5DF]">
                <div className="flex items-center justify-between text-[11px] text-[#64748B] mb-1">
                  <span className="font-mono-code uppercase">SHA-256 Checksum</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(macHash, 'mac')}
                    className="text-[#007F88] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedHash === 'mac' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedHash === 'mac' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-[10px] font-mono-code text-[#334155] break-all">{macHash}</p>
              </div>
            </div>

            <div className="pt-6 space-y-3">
              {macAvailable ? (
                <a
                  href={macInfo?.externalUrl || `${getApiBaseUrl()}/api/download/macos`}
                  className="nt-btn-teal w-full py-3.5 px-6 text-xs font-bold flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download for macOS ({macSize})</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('/app')}
                  className="nt-btn-teal w-full py-3.5 px-6 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>macOS Build Coming Soon — Launch Web App</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => onNavigate('/download/macos')}
                  className="text-xs font-semibold text-[#007F88] hover:underline cursor-pointer"
                >
                  View macOS Setup Instructions →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
