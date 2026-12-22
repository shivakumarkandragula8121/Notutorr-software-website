import React, { useState, useEffect, useRef } from 'react';
import { Download, Monitor, Apple, ChevronDown, ArrowRight } from 'lucide-react';
import { useWebsiteConfig, getApiBaseUrl } from '../context/WebsiteConfigContext';

interface OsDownloadButtonProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'teal' | 'outline' | 'dark';
  onNavigate?: (path: string) => void;
}

export const OsDownloadButton: React.FC<OsDownloadButtonProps> = ({
  className = '',
  size = 'md',
  variant = 'primary',
  onNavigate,
}) => {
  const { config } = useWebsiteConfig();
  const [detectedOs, setDetectedOs] = useState<'windows' | 'macos'>('windows');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userAgent = window.navigator.userAgent.toLowerCase();
      setDetectedOs(userAgent.includes('mac') ? 'macos' : 'windows');
    }
  }, []);

  useEffect(() => {
    if (!isDropdownOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [isDropdownOpen]);

  const apiBase = getApiBaseUrl();
  const winInfo = config.software?.windows;
  const macInfo = config.software?.macos;
  const winStatus =
    winInfo?.status || (winInfo?.externalUrl || winInfo?.uploadedAt ? 'live' : 'coming_soon');
  const macStatus =
    macInfo?.status || (macInfo?.externalUrl || macInfo?.uploadedAt ? 'live' : 'coming_soon');
  const detectedStatus = detectedOs === 'windows' ? winStatus : macStatus;

  const downloadUrls = {
    windows: winInfo?.externalUrl || `${apiBase}/api/download/windows`,
    macos: macInfo?.externalUrl || `${apiBase}/api/download/macos`,
  };

  const handlePrimaryClick = (os: 'windows' | 'macos') => {
    const status = os === 'windows' ? winStatus : macStatus;
    if (status !== 'live') {
      if (onNavigate) {
        onNavigate('/download');
        return;
      }
      setIsDropdownOpen((prev) => !prev);
      return;
    }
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
    sm: 'px-3.5 py-2 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3.5 text-sm sm:text-base',
  };

  const variantClasses = {
    primary: 'nt-btn-primary border border-transparent',
    teal: 'nt-btn-teal border border-transparent',
    outline:
      'bg-white hover:bg-[#F5F3EE] text-[#0B1728] border border-[#D8D4CB] rounded-full shadow-xs',
    dark: 'bg-[#172235] hover:bg-[#1E2D45] text-white border border-[#293A52] rounded-full',
  };

  const primaryLabel =
    detectedStatus === 'live'
      ? `Download for ${detectedOs === 'windows' ? 'Windows' : 'macOS'}`
      : 'Desktop App (Win / Mac)';

  return (
    <div ref={containerRef} className={`relative inline-flex flex-col items-start ${className}`}>
      <div className="inline-flex items-center rounded-full">
        <button
          type="button"
          onClick={() => handlePrimaryClick(detectedOs)}
          className={`inline-flex items-center gap-2 font-semibold transition-all duration-200 cursor-pointer rounded-l-full ${sizeClasses[size]} ${variantClasses[variant]}`}
          title="Download Notutorr Desktop Study Space"
        >
          {detectedOs === 'windows' ? (
            <Monitor className="w-4 h-4 shrink-0" />
          ) : (
            <Apple className="w-4 h-4 shrink-0" />
          )}
          <span>{primaryLabel}</span>
          {detectedStatus === 'live' && <Download className="w-3.5 h-3.5 opacity-80" />}
        </button>

        <button
          type="button"
          onClick={() => setIsDropdownOpen((prev) => !prev)}
          className={`px-3 rounded-r-full border-l ${
            variant === 'outline' ? 'border-[#D8D4CB]' : 'border-white/15'
          } transition-all cursor-pointer flex items-center justify-center self-stretch ${variantClasses[variant]}`}
          title="Choose Windows or macOS installer"
          aria-expanded={isDropdownOpen}
          aria-label="Choose desktop platform"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isDropdownOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {isDropdownOpen && (
        <div className="absolute top-full left-0 mt-2.5 w-72 bg-white rounded-2xl shadow-2xl border border-[#E7E5DF] p-2.5 z-50 text-left">
          <div className="text-[10px] font-mono-code uppercase font-bold text-[#64748B] px-3 py-1.5 tracking-wider">
            Notutorr v{config.software?.version || '2.5.0'} Desktop
          </div>

          <button
            type="button"
            onClick={() => {
              setIsDropdownOpen(false);
              if (winStatus === 'live') {
                handlePrimaryClick('windows');
              } else if (onNavigate) {
                onNavigate('/download/windows');
              }
            }}
            className="w-full px-3 py-2.5 rounded-xl hover:bg-[#F5F3EE] transition-colors flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1677F8] flex items-center justify-center">
                <Monitor className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#0B1728]">Windows 10 / 11</div>
                <div className="text-[11px] text-[#526072]">
                  {winStatus === 'live'
                    ? `${winInfo?.size || '147.1 MB'} · .exe installer`
                    : 'View specs & release status'}
                </div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsDropdownOpen(false);
              if (macStatus === 'live') {
                handlePrimaryClick('macos');
              } else if (onNavigate) {
                onNavigate('/download/macos');
              }
            }}
            className="w-full px-3 py-2.5 rounded-xl hover:bg-[#F5F3EE] transition-colors flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#007F88] flex items-center justify-center">
                <Apple className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#0B1728]">macOS Universal</div>
                <div className="text-[11px] text-[#526072]">
                  {macStatus === 'live'
                    ? `${macInfo?.size || '15.7 MB'} · M1–M4 & Intel`
                    : 'View specs & release status'}
                </div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" />
          </button>
        </div>
      )}
    </div>
  );
};
