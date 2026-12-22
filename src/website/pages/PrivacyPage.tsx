import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { Lock } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const PrivacyPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/privacy" onNavigate={onNavigate} />

      <section className="pt-16 pb-16 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#007F88]">
            <Lock className="w-3.5 h-3.5" />
            <span>PRIVACY &amp; DATA SOVEREIGNTY</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728]">
            Your notes belong to you. Completely.
          </h1>
          <p className="text-sm sm:text-base text-[#526072]">
            Effective Date: November 28, 2026 · Notutorr Study Space Privacy Policy
          </p>
        </div>
      </section>

      <section className="py-16 max-w-4xl mx-auto px-6">
        <div className="nt-card p-8 sm:p-12 space-y-8 text-sm text-[#334155] leading-relaxed">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1728] mb-2">
              1. Local-First Offline Storage
            </h2>
            <p>
              Notutorr Study Space stores your personal notes, mock analytics, and reflection journals locally on your computer in structured local and Markdown formats. They are never uploaded without your action.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1728] mb-2">
              2. Zero Advertising &amp; Zero Telemetry Profiling
            </h2>
            <p>
              We do not embed advertising SDKs, behavioral trackers, or data brokers, and we never sell or monetize student data.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1728] mb-2">
              3. AI Professor Queries
            </h2>
            <p>
              When you query Professor Hoot, only the prompt text is sent over encrypted HTTPS to return your guidance. Your proprietary notes are never used to train public foundation models.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1728] mb-2">
              4. PCI-DSS Payment Security
            </h2>
            <p>
              Payments are processed through PCI-DSS certified gateways (Razorpay and Stripe). Notutorr never stores card numbers, CVVs, or UPI PINs.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1728] mb-2">
              5. Data Portability
            </h2>
            <p>
              Export your binders, diagnostics, and saved questions to PDF, CSV, or Markdown at any time with zero lock-in.
            </p>
          </div>
          <div className="pt-6 border-t border-[#ECEAE3] text-xs text-[#526072]">
            Questions regarding privacy? Contact{' '}
            <a href="mailto:privacy@notutorr.com" className="text-[#1677F8] underline font-semibold">
              privacy@notutorr.com
            </a>
            .
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
