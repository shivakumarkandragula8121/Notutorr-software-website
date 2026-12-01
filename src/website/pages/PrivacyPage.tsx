import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { ShieldCheck, Lock, EyeOff, FileText, CheckCircle2 } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const PrivacyPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-16 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#008C95]/10 border border-[#008C95]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <Lock className="w-3.5 h-3.5" />
            Privacy & Data Sovereignty
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            Your notes belong to you. Completely.
          </h1>
          <p className="text-lg text-[#A6B1C2] max-w-2xl mx-auto leading-relaxed">
            Effective Date: November 28, 2026 · Standalone Desktop Software Privacy Policy
          </p>
        </div>
      </section>

      {/* Policy Text */}
      <section className="py-20 max-w-4xl mx-auto px-6">
        <div className="p-8 md:p-12 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-10 text-sm text-[#CBD5E1] leading-relaxed">
          <div>
            <h2 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-3">
              1. Fundamental Offline Architecture
            </h2>
            <p>
              Notutorr Study Space is developed as a standalone desktop software application. When you write revision notes, take mock exams, or author reflective journals, those records are stored locally on your personal computer’s hard drive in structured JSON and Markdown formats. They are not uploaded to remote cloud databases.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-3">
              2. Zero Advertising & Zero Telemetry Profiling
            </h2>
            <p>
              We do not integrate advertising SDKs, third-party behavioral trackers, or data brokers. We do not track your keystrokes, browser history, or reading times. We do not monetize student data under any circumstances.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-3">
              3. 24/7 AI Professor Pedagogical Queries
            </h2>
            <p>
              When you submit a specific answer draft or request syllabus guidance from the 24/7 AI Professor, only the text of your query is transmitted securely over encrypted HTTPS to our inference endpoints to return your evaluation. We do not retain or train public foundation models on your proprietary answer drafts.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-3">
              4. Payment & Billing Data Security
            </h2>
            <p>
              Subscription payments are processed through PCI-DSS Level 1 certified banking gateways (Razorpay and Stripe). Notutorr never stores your credit card numbers, debit card PINs, or UPI credentials.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-3">
              5. Data Portability & Deletion
            </h2>
            <p>
              You maintain 100% data sovereignty. You can export all your revision binders, test performance charts, and saved questions to standard PDF, CSV, and Markdown files at any time without software lock-in.
            </p>
          </div>

          <div className="pt-6 border-t border-[#1F2C3F]">
            <p className="text-xs text-[#778397]">
              If you have any questions regarding data sovereignty, please contact our Data Governance Officer at{' '}
              <a href="mailto:privacy@notutorr.com" className="text-[#38BDF8] underline">
                privacy@notutorr.com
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
