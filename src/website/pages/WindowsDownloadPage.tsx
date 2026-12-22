import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { SYSTEM_SPECS } from '../data/websiteContent';
import { useWebsiteConfig, getApiBaseUrl } from '../context/WebsiteConfigContext';
import { Download, Monitor, Terminal, ArrowLeft, ArrowRight } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const WindowsDownloadPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const specs = SYSTEM_SPECS.windows;
  const { config } = useWebsiteConfig();
  const winInfo = config.software?.windows;
  const winStatus =
    winInfo?.status || (winInfo?.externalUrl || winInfo?.uploadedAt ? 'live' : 'coming_soon');
  const version = winInfo?.version || config.software?.version || '2.5.0';
  const releaseDate = winInfo?.releaseDate || config.software?.releaseDate || 'November 28, 2026';
  const filename = winInfo?.filename || 'Notutorr-Setup-2.5.0.exe';
  const fileSize = winInfo?.size || specs.downloadSize;
  const expectedHash = winInfo?.sha256 || specs.sha256;
  const downloadUrl = winInfo?.externalUrl || `${getApiBaseUrl()}/api/download/windows`;

  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/download/windows" onNavigate={onNavigate} />

      <section className="pt-14 pb-16 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-4xl mx-auto px-6">
          <button
            type="button"
            onClick={() => onNavigate('/download')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1677F8] hover:underline mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to all downloads</span>
          </button>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-[#1677F8] flex items-center justify-center">
              <Monitor className="w-7 h-7" />
            </div>
            <div>
              <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#0B1728]">
                Notutorr for Windows
              </h1>
              <p className="text-xs sm:text-sm text-[#526072] mt-1">
                Version {version} · 64-bit Architecture · Release Date: {releaseDate}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 max-w-4xl mx-auto px-6 space-y-10">
        <div className="nt-card p-7 flex flex-col sm:flex-row items-center justify-between gap-6 border-blue-200">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0B1728]">{filename}</h3>
            <p className="text-xs text-[#526072] mt-1">
              Standard NSIS Windows Installer ({fileSize}) · Verified 64-bit build
            </p>
          </div>
          {winStatus === 'live' ? (
            <a
              href={downloadUrl}
              download={filename}
              className="nt-btn-primary shrink-0 px-7 py-3.5 text-xs font-bold inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Start Download</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('/app')}
              className="nt-btn-teal shrink-0 px-6 py-3 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Launch Web App Instead</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1728]">
            Step-by-Step Windows Installation
          </h2>
          {[
            {
              step: '1',
              title: 'Download the installer',
              body: `Save ${filename} (${fileSize}) to your Downloads folder.`,
            },
            {
              step: '2',
              title: 'Run the setup executable',
              body: 'Double-click the installer. If Windows SmartScreen prompts, choose "More info" followed by "Run anyway".',
            },
            {
              step: '3',
              title: 'Launch your offline Study Space',
              body: 'Open Notutorr Study Space from your Desktop or Start Menu to initialize your local workspace.',
            },
          ].map((s) => (
            <div key={s.step} className="nt-card p-5 flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-blue-50 border border-blue-200 text-[#1677F8] text-xs font-bold flex items-center justify-center shrink-0">
                {s.step}
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#0B1728]">{s.title}</h4>
                <p className="text-xs sm:text-sm text-[#526072] mt-1">{s.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="p-6 rounded-2xl bg-[#F5F3EE] border border-[#E7E5DF] space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1677F8]">
            <Terminal className="w-4 h-4" />
            <span>PowerShell SHA-256 Verification</span>
          </div>
          <pre className="p-3.5 rounded-xl bg-white border border-[#E7E5DF] text-xs font-mono-code text-[#0B1728] overflow-x-auto">
            Get-FileHash .\{filename} -Algorithm SHA256
          </pre>
          <div className="text-[11px] text-[#526072]">
            Expected Hash: <span className="font-mono-code text-[#0B1728] break-all">{expectedHash}</span>
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
