import { getAssetUrl } from '../utils/assetUrl';
import { useWebsiteConfig, getApiBaseUrl } from '../context/WebsiteConfigContext';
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
  const { config } = useWebsiteConfig();
  const social = config.socialLinks;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [description, setDescription] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [sendError, setSendError] = useState('');

  const handleLink = (path: string) => {
    if (path === '/app' && onLaunchApp) {
      onLaunchApp();
      return;
    }
    onNavigate(path);
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !description.trim()) return;

    setIsSending(true);
    setSendError('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/website/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: 'Footer Quick Enquiry',
          source: 'Footer Quick Enquiry',
          message: description.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) {
        throw new Error(json.message || 'Unable to submit enquiry. Please try again.');
      }
      setSentSuccess(true);
      setName('');
      setEmail('');
      setDescription('');
      setTimeout(() => setSentSuccess(false), 5000);
    } catch (err: any) {
      setSendError(err?.message || 'Unable to submit enquiry. Please try again.');
    } finally {
      setIsSending(false);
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
                  src={getAssetUrl('/assets/website/opt/notutorr-logo.webp')}
                  alt="Notutorr Owl"
                  loading="lazy"
                  decoding="async"
                  width={32}
                  height={32}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="font-display font-extrabold text-xl text-white tracking-tight">
                  NOTUTORR
                </span>
                <span className="block text-[11px] font-medium text-slate-400 tracking-[0.02em]">
                  The Learning Ecosystem
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Notutorr is an intelligent, distraction-free learning operating space for civil services aspirants—uniting 19 structured classrooms, Smart Notebook, 15-year PYQs, simulated test series, and 24/7 AI mentorship.
            </p>

            {/* Social Media Links */}
            <div className="pt-2 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300 font-mono-code">
                Follow Us
              </div>
              <div className="flex items-center flex-wrap gap-2.5">
                {social.instagram && (
                  <a
                    href={social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow Notutorr on Instagram"
                    title="Instagram"
                    className="w-9 h-9 rounded-xl bg-[#101D30] border border-[#1E2F47] hover:border-[#E4405F] text-slate-300 hover:text-[#E4405F] flex items-center justify-center transition-all"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </a>
                )}

                {social.facebook && (
                  <a
                    href={social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow Notutorr on Facebook"
                    title="Facebook"
                    className="w-9 h-9 rounded-xl bg-[#101D30] border border-[#1E2F47] hover:border-[#1877F2] text-slate-300 hover:text-[#1877F2] flex items-center justify-center transition-all"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                  </a>
                )}

                {social.youtube && (
                  <a
                    href={social.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Subscribe to Notutorr on YouTube"
                    title="YouTube"
                    className="w-9 h-9 rounded-xl bg-[#101D30] border border-[#1E2F47] hover:border-[#FF0000] text-slate-300 hover:text-[#FF0000] flex items-center justify-center transition-all"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                      <path d="m10 15 5-3-5-3v6Z" />
                    </svg>
                  </a>
                )}

                {social.twitter && (
                  <a
                    href={social.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow Notutorr on X"
                    title="X"
                    className="w-9 h-9 rounded-xl bg-[#101D30] border border-[#1E2F47] hover:border-white text-slate-300 hover:text-white flex items-center justify-center transition-all"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                )}

                {social.telegram && (
                  <a
                    href={social.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Join Notutorr Telegram"
                    title="Telegram"
                    className="w-9 h-9 rounded-xl bg-[#101D30] border border-[#1E2F47] hover:border-[#26A5E4] text-slate-300 hover:text-[#26A5E4] flex items-center justify-center transition-all"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m22 2-7 20-4-9-9-4Z" />
                      <path d="M22 2 11 13" />
                    </svg>
                  </a>
                )}

                {social.whatsapp && (
                  <a
                    href={social.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Join Notutorr WhatsApp"
                    title="WhatsApp"
                    className="w-9 h-9 rounded-xl bg-[#101D30] border border-[#1E2F47] hover:border-[#25D366] text-slate-300 hover:text-[#25D366] flex items-center justify-center transition-all"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                    </svg>
                  </a>
                )}

                {social.linkedin && (
                  <a
                    href={social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow Notutorr on LinkedIn"
                    title="LinkedIn"
                    className="w-9 h-9 rounded-xl bg-[#101D30] border border-[#1E2F47] hover:border-[#0A66C2] text-slate-300 hover:text-[#0A66C2] flex items-center justify-center transition-all"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                      <rect width="4" height="12" x="2" y="9" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* 4 Present Website Footer Columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300 font-mono-code">
                LEARN
              </div>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <button type="button" onClick={() => handleLink('/features#learning')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    UPSC Courses
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/features#test-series')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Test Series
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/features#notebook')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Study Materials
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/features#current-affairs')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Current Affairs
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/features#pyqs')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Previous Year Questions
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300 font-mono-code">
                PLATFORM
              </div>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <button type="button" onClick={() => handleLink('/download/windows')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Windows Application
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/download')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Android Application
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/download')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Download Centre
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/installation-guide')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Installation Guide
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300 font-mono-code">
                COMPANY
              </div>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <button type="button" onClick={() => handleLink('/about')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    About Notutorr
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/company')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Our Vision
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/product')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Our Approach
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/contact')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Contact Us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/contact')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Institutional Partnerships
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300 font-mono-code">
                SUPPORT &amp; LEGAL
              </div>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <button type="button" onClick={() => handleLink('/faq')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    FAQs
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/help')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Help &amp; Support
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/privacy')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/terms')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Terms of Service
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/terms')} className="text-left hover:text-[#5EEAD4] transition-colors cursor-pointer">
                    Refund Policy
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Inline Quick Enquiry Form */}
        <div className="py-10 border-b border-[#172536]">
          <div className="rounded-2xl bg-[#101D30] border border-[#1E2F47] p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-4 space-y-1.5">
                <span className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#5EEAD4]">
                  Direct Enquiry
                </span>
                <h3 className="font-display font-bold text-lg text-white">
                  Have a question? Send us an Enquiry
                </h3>
                <p className="text-xs text-slate-400">
                  Reach out for course details, software support, or institutional partnerships.
                </p>
              </div>

              <div className="lg:col-span-8">
                {sentSuccess ? (
                  <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Enquiry sent! Thank you for reaching out to Notutorr.</span>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="sm:col-span-3 px-3.5 py-2.5 rounded-xl bg-[#0B1728] border border-[#1E2F47] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#008C95]"
                    />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address"
                      className="sm:col-span-3 px-3.5 py-2.5 rounded-xl bg-[#0B1728] border border-[#1E2F47] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#008C95]"
                    />
                    <input
                      type="text"
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Your enquiry or message..."
                      className="sm:col-span-4 px-3.5 py-2.5 rounded-xl bg-[#0B1728] border border-[#1E2F47] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#008C95]"
                    />
                    <button
                      type="submit"
                      disabled={isSending}
                      className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-[#008C95] hover:bg-[#00A3AD] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSending ? 'Sending' : 'Send'}</span>
                    </button>
                    {sendError && (
                      <div className="sm:col-span-12 text-xs text-rose-400">{sendError}</div>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <span>© {new Date().getFullYear()} NOTUTORR. All Rights Reserved. • Built with</span>
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 inline" aria-label="care" />
            <span>for Civil Services Aspirants.</span>
          </div>
          <div className="text-[11px] font-mono-code text-slate-500">
            Visakhapatnam, Andhra Pradesh, India · support@notutorr.com
          </div>
        </div>
      </div>
    </footer>
  );
};
