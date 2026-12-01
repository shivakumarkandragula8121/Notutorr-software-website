import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { FileText, Shield } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const TermsPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-16 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1677F8]/10 border border-[#1677F8]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <FileText className="w-3.5 h-3.5" />
            Terms of Service
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            Terms of Software Service & License
          </h1>
          <p className="text-lg text-[#A6B1C2] max-w-2xl mx-auto leading-relaxed">
            Effective Date: November 28, 2026 · Notutorr Desktop Software License Agreement
          </p>
        </div>
      </section>

      {/* Terms Text */}
      <section className="py-20 max-w-4xl mx-auto px-6">
        <div className="p-8 md:p-12 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-10 text-sm text-[#CBD5E1] leading-relaxed">
          <div>
            <h2 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-3">
              1. Software Grant of License
            </h2>
            <p>
              Subject to these terms, Notutorr grants you a personal, non-exclusive, non-transferable license to install and run Notutorr Study Space on up to two personal desktop or laptop computers for individual civil services educational preparation.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-3">
              2. Intellectual Property & Academic Materials
            </h2>
            <p>
              The Notutorr software codebase, user interface design, curriculum indices, and proprietary AI evaluation rubrics are the exclusive property of Notutorr Inc. Civil Services past questions and official notifications are public sector educational materials provided for fair scholarly analysis.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-3">
              3. Unconditional 14-Day Refund Guarantee
            </h2>
            <p>
              If you purchase an Essential, Pro, or Premium subscription and determine within 14 calendar days that Notutorr does not support your preparation discipline, you are entitled to a full 100% refund without condition by contacting support@notutorr.com.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-3">
              4. Community Guidelines for Officers Space
            </h2>
            <p>
              Participation in the Officers Space peer debate chambers requires adherence to professional civil services standards of decorum. Hate speech, partisan abuse, harassment, or commercial spam will result in immediate revocation of debate privileges.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-3">
              5. Governing Law & Jurisdiction
            </h2>
            <p>
              These Terms are governed by and construed in accordance with the laws of India. Any legal proceedings arising hereunder shall be subject to the exclusive jurisdiction of the competent courts of Hyderabad, Telangana.
            </p>
          </div>

          <div className="pt-6 border-t border-[#1F2C3F]">
            <p className="text-xs text-[#778397]">
              Legal inquiries regarding institutional agreements or intellectual property may be addressed to{' '}
              <a href="mailto:legal@notutorr.com" className="text-[#38BDF8] underline">
                legal@notutorr.com
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
