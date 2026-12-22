import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { SYSTEM_SPECS } from '../data/websiteContent';
import { Book, Monitor, Apple, AlertTriangle } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const InstallationGuidePage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/installation-guide" onNavigate={onNavigate} />

      <section className="pt-16 pb-16 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#1677F8]">
            <Book className="w-3.5 h-3.5" />
            <span>INSTALLATION MANUAL</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728]">
            Desktop Software Installation Guide
          </h1>
          <p className="text-base sm:text-lg text-[#526072] max-w-2xl mx-auto">
            Follow this manual to install, verify checksums, and initialize Notutorr Study Space on Windows and macOS.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-5xl mx-auto px-6 space-y-10">
        <div className="nt-card p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <Monitor className="w-6 h-6 text-[#1677F8]" />
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1728]">
              Installing on Windows 10 &amp; 11
            </h2>
          </div>

          <div className="space-y-5 text-sm text-[#334155]">
            <div>
              <h4 className="font-bold text-[#0B1728]">Step 1: Download the NSIS Installer</h4>
              <p className="text-xs sm:text-sm text-[#526072] mt-1">
                Download <code className="font-mono-code text-[#1677F8]">Notutorr-Setup-2.5.0.exe</code> from the Download Hub ({SYSTEM_SPECS.windows.downloadSize}).
              </p>
            </div>
            <div>
              <h4 className="font-bold text-[#0B1728]">Step 2: Windows SmartScreen Notice</h4>
              <p className="text-xs sm:text-sm text-[#526072] mt-1 mb-2">
                If Windows Defender displays <em>&ldquo;Windows protected your PC&rdquo;</em>:
              </p>
              <div className="p-4 rounded-xl bg-[#F5F3EE] border border-[#E7E5DF] text-xs space-y-1 text-[#0B1728]">
                <div>1. Click <strong>&ldquo;More info&rdquo;</strong>.</div>
                <div>2. Click <strong>&ldquo;Run anyway&rdquo;</strong> to launch the verified setup wizard.</div>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-[#0B1728]">Step 3: Complete Setup &amp; Launch</h4>
              <p className="text-xs sm:text-sm text-[#526072] mt-1">
                Installs to <code className="font-mono-code text-[#0B1728]">C:\Program Files\Notutorr Study Space</code> and creates a desktop shortcut.
              </p>
            </div>
          </div>
        </div>

        <div className="nt-card p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <Apple className="w-6 h-6 text-[#007F88]" />
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1728]">
              Installing on macOS (Apple Silicon &amp; Intel)
            </h2>
          </div>

          <div className="space-y-5 text-sm text-[#334155]">
            <div>
              <h4 className="font-bold text-[#0B1728]">Step 1: Download &amp; Unzip Archive</h4>
              <p className="text-xs sm:text-sm text-[#526072] mt-1">
                Download <code className="font-mono-code text-[#007F88]">Notutorr-Study-Space-v2.5.0-macOS-Universal.zip</code> ({SYSTEM_SPECS.macos.downloadSize}) and extract in Finder.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-[#0B1728]">Step 2: Gatekeeper Notice</h4>
              <div className="p-4 rounded-xl bg-[#F5F3EE] border border-[#E7E5DF] text-xs space-y-1 text-[#0B1728] mt-2">
                <div>1. Right-click (Control-click) the launcher file.</div>
                <div>2. Choose <strong>&ldquo;Open&rdquo;</strong> from the context menu and confirm.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
