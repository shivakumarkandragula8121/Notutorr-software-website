import React, { useState, useEffect } from 'react';
import { Download, Monitor, Apple, ChevronDown, Sparkles } from 'lucide-react';
import { useWebsiteConfig, getApiBaseUrl } from '../context/WebsiteConfigContext';

interface OsDownloadButtonProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'outline' | 'dark';
  showDetails?: boolean;
}

export const OsDownloadButton: React.FC<OsDownloadButtonProps> = ({
  className = '',
  size = 'md',
  variant = 'primary',
  showDetails = false,
}) => {
  const { config } = useWebsiteConfig();
  const [detectedOs, setDetectedOs] = useState<'windows' | 'macos'>('windows');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userAgent = window.navigator.userAgent.toLowerCase();
      if (userAgent.includes('mac')) {
        setDetectedOs('macos');
      } else {
        setDetectedOs('windows');
      }
    }
  }, []);

  const apiBase = getApiBaseUrl();
  const winInfo = config.software?.windows;
  const macInfo = config.software?.macos;
  const versionLabel = config.software?.version ? `v${config.software.version.replace(/^v/i, '')}` : 'v2.5.0';

  const downloadUrls = {
    windows: winInfo?.externalUrl || `${apiBase}/api/download/windows`,
    macos: macInfo?.externalUrl || `${apiBase}/api/download/macos`,
  };

  const handleDownload = (os: 'windows' | 'macos') => {
    const link = document.createElement('a');
    link.href = downloadUrls[os];
    link.download =
      os === 'windows'
        ? winInfo?.filename || 'Notutorr-Setup-2.5.0.exe'
        : macInfo?.filename || 'Notutorr-Study-Space-v2.5.0-macOS-Universal.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3.5 text-base',
  };

  const variantClasses = {
    primary: 'bg-[#008C95] hover:bg-[#00747C] text-white shadow-md shadow-[#008C95]/20 hover:shadow-lg hover:shadow-[#008C95]/30',
    secondary: 'bg-[#1677F8] hover:bg-[#3294FF] text-white shadow-md shadow-blue-500/20',
    outline: 'border border-[#293A52] hover:border-[#008C95] text-[#0B1728] hover:bg-white',
    dark: 'bg-[#172235] hover:bg-[#1B293D] text-[#F4F7FC] border border-[#293A52]',
  };

  return (
    <div className={`relative inline-flex flex-col items-start ${className}`}>
      <div className="inline-flex rounded-xl shadow-xs">
        <button
          onClick={() => handleDownload(detectedOs)}
          className={`inline-flex items-center gap-2.5 rounded-l-xl font-semibold transition-all duration-200 cursor-pointer active:scale-[0.99] ${sizeClasses[size]} ${variantClasses[variant]}`}
          title={`Download Notutorr for ${detectedOs === 'windows' ? 'Windows (64-bit)' : 'macOS (Universal)'}`}
        >
          {detectedOs === 'windows' ? (
            <Monitor className="w-4 h-4 shrink-0" />
          ) : (
            <Apple className="w-4 h-4 shrink-0" />
          )}
          <span>Download for {detectedOs === 'windows' ? 'Windows' : 'macOS'}</span>
          <span className="text-[10px] font-mono opacity-80 py-0.5 px-1.5 rounded bg-black/20">
            {versionLabel}
          </span>
        </button>

        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className={`px-2.5 rounded-r-xl border-l border-white/20 transition-colors cursor-pointer flex items-center justify-center ${variantClasses[variant]}`}
          title="Choose another platform"
          aria-expanded={isDropdownOpen}
        >
          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {showDetails && (
        <span className="text-[11px] text-[#778397] mt-1.5 font-medium flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-[#008C95]" />
          {detectedOs === 'windows'
            ? `Windows 10 & 11 · ${winInfo?.size || '147.1 MB'} · 100% Offline`
            : `macOS 12+ · Apple Silicon & Intel · ${macInfo?.size || '15.7 MB'}`}
        </span>
      )}

      {/* OS Picker Dropdown */}
      {isDropdownOpen && (
        <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="text-[10px] uppercase font-bold text-slate-400 px-3 py-1.5 tracking-wider">
            Available Desktop Installers
          </div>
          <button
            onClick={() => {
              handleDownload('windows');
              setIsDropdownOpen(false);
            }}
            className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 transition-colors text-left text-xs font-medium text-slate-800 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Monitor className="w-4 h-4 text-[#008C95]" />
              <div>
                <div className="font-semibold">Windows Installer</div>
                <div className="text-[11px] text-slate-500">Win 10/11 (64-bit) · 150.6 MB</div>
              </div>
            </div>
            <Download className="w-3.5 h-3.5 text-slate-400" />
          </button>

          <button
            onClick={() => {
              handleDownload('macos');
              setIsDropdownOpen(false);
            }}
            className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 transition-colors text-left text-xs font-medium text-slate-800 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Apple className="w-4 h-4 text-[#008C95]" />
              <div>
                <div className="font-semibold">macOS Universal</div>
                <div className="text-[11px] text-slate-500">M1/M2/M3/M4 & Intel · 12.8 MB</div>
              </div>
            </div>
            <Download className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      )}
    </div>
  );
};
