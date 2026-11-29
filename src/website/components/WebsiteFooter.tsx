import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { ArrowUpRight, ShieldCheck, Heart } from 'lucide-react';

interface WebsiteFooterProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const WebsiteFooter: React.FC<WebsiteFooterProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  return (
    <footer className="bg-[#0B1728] text-white pt-16 pb-12 border-t border-[#172536] select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12 pb-12 border-b border-[#172536]">
          {/* Brand & Mission Column */}
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl p-1 bg-white border border-slate-200 shadow-xs flex items-center justify-center shrink-0">
                <img
                  src={getAssetUrl('/assets/website/notutorr-logo.png')}
                  alt="Notutorr Owl"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="font-figtree font-extrabold text-xl text-white tracking-tight">
                  NOTUTORR
                </span>
                <span className="block text-[11px] font-mono text-slate-400">
                  UPSC CSE Preparation Operating Space
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Notutorr builds dedicated, distraction-free desktop software engineered for serious civil services aspirants. Structured binders, daily editorial analysis, 15-year past papers, and a 24/7 AI syllabus mentor.
            </p>

            <div className="pt-2 flex items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#172536] border border-[#293A52] text-[11px] font-mono text-[#00C4D0]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>All Systems Operational · v2.5.0</span>
              </div>
            </div>
          </div>

          {/* Column 1: Product */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
              Product Suite
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('/product')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Desktop Suite v2.5.0
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/features#notebook')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Smart Notebook
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/features#learning')} className="hover:text-white transition-colors cursor-pointer text-left">
                  19 Subject Classrooms
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/features#current-affairs')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Daily Editorial Engine
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/features#pyqs')} className="hover:text-white transition-colors cursor-pointer text-left">
                  15-Year PYQ Bank
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/features#test-series')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Test Series & Scorecards
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/features#ai-tutor')} className="hover:text-white transition-colors cursor-pointer text-left">
                  24/7 AI Professor
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/features#officers-space')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Officers Space Community
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Platform & Downloads */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
              Downloads & Setup
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('/download/windows')} className="hover:text-white transition-colors cursor-pointer text-left flex items-center gap-1">
                  <span>Windows (64-bit)</span>
                  <span className="text-[10px] text-[#00C4D0]">150.6 MB</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/download/macos')} className="hover:text-white transition-colors cursor-pointer text-left flex items-center gap-1">
                  <span>macOS Universal</span>
                  <span className="text-[10px] text-[#00C4D0]">12.8 MB</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/download')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Download Centre
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/installation-guide')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Installation Guide
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/release-notes')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Release Notes (v2.5.0)
                </button>
              </li>
              <li>
                <button onClick={onLaunchApp} className="text-[#3294FF] hover:underline transition-colors cursor-pointer text-left font-semibold">
                  Launch Interactive Web App →
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Company & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
              Company & Policies
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('/about')} className="hover:text-white transition-colors cursor-pointer text-left">
                  About Notutorr
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/company')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Company & Manifesto
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/pricing')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Subscription Plans
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/contact')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Contact & Institutional Demos
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/faq')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Frequently Asked Questions
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/privacy')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/terms')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Terms of Service & License
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Metadata & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center gap-2">
            <span>© 2026 Notutorr Inc. All rights reserved.</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              Built with <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> for Civil Services Scholars
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>SHA-256 Verified Build</span>
            <span>•</span>
            <span>ISO/IEC 27001 Architecture</span>
            <span>•</span>
            <span className="text-[#00C4D0]">India’s Elite Study Space</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
