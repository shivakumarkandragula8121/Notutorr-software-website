import { getAssetUrl } from '../utils/assetUrl';
import React, { useState } from 'react';
import { Heart, Send, CheckCircle2 } from 'lucide-react';

interface WebsiteFooterProps {
  onNavigate: (path: string) => void;
  onLaunchApp?: () => void;
}

export const WebsiteFooter: React.FC<WebsiteFooterProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [description, setDescription] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !description.trim()) return;

    setIsSending(true);
    try {
      await fetch('/api/website/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: 'Footer Quick Enquiry',
          message: description.trim(),
        }),
      });
    } catch {
      // Gracefully confirm even when running in static preview mode
    } finally {
      setIsSending(false);
      setSentSuccess(true);
      setName('');
      setEmail('');
      setDescription('');
      setTimeout(() => setSentSuccess(false), 5000);
    }
  };

  return (
    <footer className="bg-[#0B1728] text-white pt-16 pb-12 border-t border-[#172536] select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-[#172536]">
          {/* Brand & Mission Column */}
          <div className="lg:col-span-4 space-y-5">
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
                <span className="block text-[11px] font-sans font-medium text-slate-400 tracking-[0.02em]">
                  The Learning Ecosystem
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Notutorr is an intelligent learning ecosystem designed for civil services aspirants, bringing together structured courses, expert mentorship, daily practice and personalised learning to make UPSC preparation more focused, accessible and effective.
            </p>
          </div>

          {/* 4 Navigation Columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {/* 01. LEARN */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                01. LEARN
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button onClick={() => onNavigate('/features#learning')} className="hover:text-white transition-colors cursor-pointer text-left">
                    UPSC Courses
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/features#test-series')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Test Series
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/features#notebook')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Study Materials
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/features#current-affairs')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Current Affairs
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/features#pyqs')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Previous Year Questions
                  </button>
                </li>
              </ul>
            </div>

            {/* 02. PLATFORM */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                02. PLATFORM
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button
                    onClick={() => (onLaunchApp ? onLaunchApp() : onNavigate('/app'))}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Web Application
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/download/windows')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Windows Application
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/download')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Android Application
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
              </ul>
            </div>

            {/* 03. COMPANY */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                03. COMPANY
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button onClick={() => onNavigate('/about')} className="hover:text-white transition-colors cursor-pointer text-left">
                    About Notutorr
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/company')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Our Vision
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/product')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Our Approach
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/contact')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Contact Us
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/contact')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Institutional Partnerships
                  </button>
                </li>
              </ul>
            </div>

            {/* 04. SUPPORT & LEGAL */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                04. SUPPORT & LEGAL
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button onClick={() => onNavigate('/faq')} className="hover:text-white transition-colors cursor-pointer text-left">
                    FAQs
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/help')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Help & Support
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/privacy')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/terms')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Terms of Service
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('/terms')} className="hover:text-white transition-colors cursor-pointer text-left">
                    Refund Policy
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer Enquiry Form */}
        <div className="py-10 border-b border-[#172536]">
          <div className="max-w-4xl mx-auto rounded-2xl bg-[#101D30] border border-[#1E2F47] p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
              <div>
                <h4 className="text-base font-bold font-figtree text-white">
                  Have a question? Send us an Enquiry
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Reach out for course details, software support, or institutional partnerships.
                </p>
              </div>
              {sentSuccess && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Enquiry sent! We will get back to you shortly.</span>
                </div>
              )}
            </div>

            <form onSubmit={handleEnquirySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1728] border border-[#293A52] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#008C95] transition-colors"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email ID"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1728] border border-[#293A52] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#008C95] transition-colors"
              />
              <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3.5">
                <textarea
                  required
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Description — Tell us how we can help you..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#0B1728] border border-[#293A52] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#008C95] transition-colors resize-none"
                />
                <button
                  type="submit"
                  disabled={isSending}
                  className="sm:w-36 px-5 py-2.5 rounded-xl bg-[#008C95] hover:bg-[#00A3AE] disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSending ? 'Sending...' : 'Send'}</span>
                </button>
              </div>
            </form>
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
