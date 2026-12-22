import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { FileText } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const TermsPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/terms" onNavigate={onNavigate} />

      <section className="pt-16 pb-16 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#1677F8]">
            <FileText className="w-3.5 h-3.5" />
            <span>TERMS &amp; REFUND POLICY</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728]">
            Terms of Software Service &amp; License
          </h1>
          <p className="text-sm sm:text-base text-[#526072]">
            Effective Date: November 28, 2026 · Notutorr Study Space License Agreement
          </p>
        </div>
      </section>

      <section className="py-16 max-w-4xl mx-auto px-6">
        <div className="nt-card p-8 sm:p-12 space-y-8 text-sm text-[#334155] leading-relaxed">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1728] mb-2">
              1. Software Grant of License
            </h2>
            <p>
              Notutorr grants you a personal, non-exclusive, non-transferable license to install and use Notutorr Study Space on up to two personal desktop or laptop computers for individual civil services preparation.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1728] mb-2">
              2. Intellectual Property
            </h2>
            <p>
              The Notutorr codebase, interface design, curriculum structures, and AI evaluation rubrics remain the property of Notutorr (Visakhapatnam, Andhra Pradesh, India). Official past examination questions remain public educational materials provided for scholarly analysis.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1728] mb-2">
              3. Unconditional 14-Day Refund Guarantee
            </h2>
            <p>
              If you purchase an Essential, Pro Scholar, or Premium Officer plan and feel within 14 calendar days that it does not support your preparation, contact{' '}
              <a href="mailto:support@notutorr.com" className="text-[#1677F8] underline">
                support@notutorr.com
              </a>{' '}
              for a full 100% refund.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1728] mb-2">
              4. Officers Space Decorum
            </h2>
            <p>
              Participation in Officers Space peer debates requires constructive, constitutional-first civil discourse. Harassment, partisan abuse, or commercial spam results in immediate suspension.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1728] mb-2">
              5. Governing Law &amp; Jurisdiction
            </h2>
            <p>
              These Terms are governed by the laws of India, with disputes subject to competent courts in Andhra Pradesh, India.
            </p>
          </div>
          <div className="pt-6 border-t border-[#ECEAE3] text-xs text-[#526072]">
            Legal or institutional inquiries:{' '}
            <a href="mailto:legal@notutorr.com" className="text-[#1677F8] underline font-semibold">
              legal@notutorr.com
            </a>
            .
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
