import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { PricingSection } from '../components/PricingSection';
import { useWebsiteConfig } from '../context/WebsiteConfigContext';
import { Check, Minus, HelpCircle, ShieldCheck } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const PricingPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const { config } = useWebsiteConfig();
  const freePrice = config.pricing?.free?.price ?? 0;
  const basicPrice = config.pricing?.basic?.price ?? 149;
  const proPrice = config.pricing?.pro?.price ?? 499;
  const officerPrice = config.pricing?.officer?.price ?? 999;
  const comparisonSections: {
    category: string;
    rows: { feature: string; free: boolean; essential: boolean; pro: boolean; premium: boolean }[];
  }[] = [
    {
      category: 'FOUNDATION',
      rows: [
        { feature: 'Windows & macOS software', free: true, essential: true, pro: true, premium: true },
        { feature: 'Personalised UPSC study plan', free: true, essential: true, pro: true, premium: true },
        { feature: '15-year PYQs', free: true, essential: true, pro: true, premium: true },
        { feature: 'Daily Current Affairs', free: true, essential: true, pro: true, premium: true },
        { feature: 'UPSC strategy & roadmap', free: true, essential: true, pro: true, premium: true },
        { feature: 'Customised study planner', free: true, essential: true, pro: true, premium: true },
      ],
    },
    {
      category: 'PRODUCTIVITY',
      rows: [
        { feature: 'Smart Notebook', free: false, essential: true, pro: true, premium: true },
        { feature: 'Aspirant Performance', free: false, essential: true, pro: true, premium: true },
        { feature: 'Habit Tracker', free: false, essential: true, pro: true, premium: true },
        { feature: 'Skills Development', free: false, essential: true, pro: true, premium: true },
        { feature: 'Daily Planner', free: false, essential: true, pro: true, premium: true },
        { feature: 'Personal Journal', free: false, essential: true, pro: true, premium: true },
      ],
    },
    {
      category: 'ACADEMIC LEARNING',
      rows: [
        { feature: 'Learning Space', free: false, essential: false, pro: true, premium: true },
        { feature: 'Study Materials', free: false, essential: false, pro: true, premium: true },
        { feature: 'Revision Notes', free: false, essential: false, pro: true, premium: true },
        { feature: 'Topic-wise PYQs', free: false, essential: false, pro: true, premium: true },
        { feature: 'Topic-wise MCQs', free: false, essential: false, pro: true, premium: true },
      ],
    },
    {
      category: 'TESTING & ASSESSMENT',
      rows: [
        { feature: 'Subject-wise Test Series', free: false, essential: false, pro: true, premium: true },
        { feature: 'Topic-wise Test Series', free: false, essential: false, pro: true, premium: true },
        { feature: 'Full-paper Test Series', free: false, essential: false, pro: true, premium: true },
        { feature: 'Prelims Mock Tests', free: false, essential: false, pro: true, premium: true },
        { feature: 'Weekly Live Prelims Mocks', free: false, essential: false, pro: true, premium: true },
      ],
    },
    {
      category: 'ADVANCED LEARNING',
      rows: [
        { feature: 'Topic-wise Video Lectures', free: false, essential: false, pro: false, premium: true },
        { feature: 'Chapter-wise Video Lectures', free: false, essential: false, pro: false, premium: true },
        { feature: '24/7 AI Professor', free: false, essential: false, pro: false, premium: true },
        { feature: 'Answer Writing Practice', free: false, essential: false, pro: false, premium: true },
        { feature: 'Weekly Essay Mock Tests', free: false, essential: false, pro: false, premium: true },
      ],
    },
    {
      category: 'COMMUNITY',
      rows: [
        { feature: 'Exclusive Officers Space', free: false, essential: false, pro: false, premium: true },
        { feature: 'India-wide Aspirant Network', free: false, essential: false, pro: false, premium: true },
        { feature: 'Focused Academic Discussions', free: false, essential: false, pro: false, premium: true },
      ],
    },
  ];

  const faqs = [
    {
      q: 'Can I use Notutorr completely offline?',
      a: 'Yes. The core desktop software uses an embedded local JSON database engine. Once installed, your revision binders, standard subject trackers, and saved past questions remain 100% functional without Wi-Fi or mobile data.',
    },
    {
      q: 'How does the 14-day refund guarantee work?',
      a: 'If within 14 days of subscribing you feel Notutorr does not improve your daily study discipline, email support@notutorr.com or submit a ticket from your desktop help desk for an unconditional 100% refund.',
    },
    {
      q: 'Can I install Notutorr on both my laptop and desktop?',
      a: 'Yes. Each subscription license permits installation across up to two personal desktop devices (e.g. your Windows study desktop and your MacBook portable).',
    },
    {
      q: 'Do you offer special pricing for coaching institutes or libraries?',
      a: 'Yes. We offer institutional campus licensing with bulk student seats, custom batch analytics, and private exam deployment. Please contact us for academy plans.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-12 bg-gradient-to-b from-[#141B26] to-[#101319]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1677F8]/10 border border-[#1677F8]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            Transparent Subscription Plans
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            Simple, honest pricing for serious aspirants.
          </h1>
          <p className="text-lg md:text-xl text-[#A6B1C2] leading-relaxed">
            Choose the plan that suits your current preparation stage. Upgrade, downgrade, or cancel anytime with a single click.
          </p>
        </div>
      </section>

      {/* Main Pricing Cards */}
      <PricingSection onNavigate={onNavigate} />

      {/* Deep Comparison Table */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-4xl font-bold font-figtree text-[#F4F7FC] mb-3">
            Complete Feature Comparison
          </h2>
          <p className="text-sm text-[#A6B1C2]">
            Review all included features and academic capabilities side-by-side.
          </p>

          {/* 4-Stage Progression Pill Bar */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
            <div className="px-4 py-2.5 rounded-xl bg-[#141B26] border border-[#1F2C3F] text-xs font-bold text-[#CBD5E1]">
              FREE – Start
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#141B26] border border-[#1F2C3F] text-xs font-bold text-[#F4F7FC]">
              ESSENTIAL – Organise
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#1677F8]/15 border border-[#1677F8]/40 text-xs font-bold text-[#38BDF8]">
              PRO SCHOLAR – Learn & Practise
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#008C95]/15 border border-[#008C95]/40 text-xs font-bold text-[#00C4D0]">
              PREMIUM OFFICER – Master & Excel
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#1F2C3F] bg-[#141B26] overflow-x-auto shadow-2xl">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="border-b border-[#1F2C3F] bg-[#0F172A]">
                <th className="p-4 md:p-6 text-sm font-semibold text-[#F4F7FC]">Features</th>
                <th className="p-4 md:p-6 text-sm font-semibold text-center text-[#CBD5E1] w-1/6">Free (₹{freePrice})</th>
                <th className="p-4 md:p-6 text-sm font-semibold text-center text-[#F4F7FC] w-1/6">Essential (₹{basicPrice})</th>
                <th className="p-4 md:p-6 text-sm font-semibold text-center text-[#38BDF8] w-1/6 bg-[#1677F8]/10">Pro Scholar (₹{proPrice})</th>
                <th className="p-4 md:p-6 text-sm font-semibold text-center text-[#00C4D0] w-1/6">Premium Officer (₹{officerPrice})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2C3F]/60">
              {comparisonSections.map((section) => (
                <React.Fragment key={section.category}>
                  <tr className="bg-[#0B111C]">
                    <td
                      colSpan={5}
                      className="px-4 md:px-6 py-2.5 text-[11px] font-mono font-bold tracking-widest uppercase text-[#38BDF8]"
                    >
                      {section.category}
                    </td>
                  </tr>
                  {section.rows.map((row, idx) => (
                    <tr key={`${section.category}-${idx}`} className="hover:bg-[#101319]/50 transition-colors">
                      <td className="p-4 md:px-6 md:py-4 font-medium text-[#CBD5E1]">{row.feature}</td>

                      {/* Free */}
                      <td className="p-4 text-center">
                        {row.free ? (
                          <Check className="w-4 h-4 text-[#008C95] mx-auto stroke-[2.5]" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#475569] mx-auto" />
                        )}
                      </td>

                      {/* Essential */}
                      <td className="p-4 text-center">
                        {row.essential ? (
                          <Check className="w-4 h-4 text-[#008C95] mx-auto stroke-[2.5]" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#475569] mx-auto" />
                        )}
                      </td>

                      {/* Pro Scholar */}
                      <td className="p-4 text-center bg-[#1677F8]/5">
                        {row.pro ? (
                          <Check className="w-4 h-4 text-[#1677F8] mx-auto stroke-[2.5]" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#475569] mx-auto" />
                        )}
                      </td>

                      {/* Premium Officer */}
                      <td className="p-4 text-center">
                        {row.premium ? (
                          <Check className="w-4 h-4 text-[#00C4D0] mx-auto stroke-[2.5]" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#475569] mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pricing FAQs */}
      <section className="py-20 bg-[#080C13] border-t border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1F2C3F] text-xs text-[#A6B1C2] mb-3">
              <HelpCircle className="w-3.5 h-3.5" />
              Frequently Asked Questions
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-figtree text-[#F4F7FC]">
              Everything you need to know about billing
            </h2>
          </div>

          <div className="space-y-6">
            {faqs.map((f, idx) => (
              <div key={idx} className="p-6 rounded-xl bg-[#141B26] border border-[#1F2C3F]">
                <h3 className="text-base font-semibold text-[#F4F7FC] mb-2">{f.q}</h3>
                <p className="text-xs md:text-sm text-[#A6B1C2] leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
