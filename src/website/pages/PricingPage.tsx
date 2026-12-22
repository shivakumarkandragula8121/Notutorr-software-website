import React, { useState } from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { PricingSection } from '../components/PricingSection';
import { useWebsiteConfig } from '../context/WebsiteConfigContext';
import { Check, Minus, HelpCircle } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const PricingPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const { config } = useWebsiteConfig();
  const discountPct = config.pricing?.annualDiscountPercent ?? 20;

  const getDisplayPrice = (monthly: number, annualTotal?: number) => {
    if (monthly === 0) return 0;
    if (billingCycle === 'annual') {
      const total = annualTotal ?? Math.round(monthly * 12 * (1 - discountPct / 100));
      return Math.round(total / 12);
    }
    return monthly;
  };

  const freePrice = config.pricing?.free?.price ?? 0;
  const basicPrice = getDisplayPrice(
    config.pricing?.basic?.price ?? 149,
    config.pricing?.basic?.annualPrice
  );
  const proPrice = getDisplayPrice(
    config.pricing?.pro?.price ?? 499,
    config.pricing?.pro?.annualPrice
  );
  const officerPrice = getDisplayPrice(
    config.pricing?.officer?.price ?? 999,
    config.pricing?.officer?.annualPrice
  );

  const comparisonSections: {
    category: string;
    rows: { feature: string; free: boolean; essential: boolean; pro: boolean; premium: boolean }[];
  }[] = [
    {
      category: 'FOUNDATION',
      rows: [
        { feature: 'Web, Windows & macOS access', free: true, essential: true, pro: true, premium: true },
        { feature: 'Personalised UPSC study plan', free: true, essential: true, pro: true, premium: true },
        { feature: '15-year PYQs (2011–2026)', free: true, essential: true, pro: true, premium: true },
        { feature: 'Daily Current Affairs', free: true, essential: true, pro: true, premium: true },
        { feature: '10-Month UPSC strategy roadmap', free: true, essential: true, pro: true, premium: true },
      ],
    },
    {
      category: 'PRODUCTIVITY',
      rows: [
        { feature: 'Smart Notebook (GS 1–4 Binders)', free: false, essential: true, pro: true, premium: true },
        { feature: 'Aspirant Performance Analytics', free: false, essential: true, pro: true, premium: true },
        { feature: 'Habit Tracker & Pomodoro Sprints', free: false, essential: true, pro: true, premium: true },
        { feature: 'Daily Planner & Personal Journal', free: false, essential: true, pro: true, premium: true },
      ],
    },
    {
      category: 'ACADEMIC LEARNING',
      rows: [
        { feature: '19 Subject Classrooms', free: false, essential: false, pro: true, premium: true },
        { feature: 'Structured Study Materials & Notes', free: false, essential: false, pro: true, premium: true },
        { feature: 'Topic-wise PYQ Analysis', free: false, essential: false, pro: true, premium: true },
        { feature: '45,000+ Adaptive MCQ Bank', free: false, essential: false, pro: true, premium: true },
      ],
    },
    {
      category: 'TESTING & ASSESSMENT',
      rows: [
        { feature: 'Subject & Topic Test Series', free: false, essential: false, pro: true, premium: true },
        { feature: 'Full-Length Prelims Mock Tests', free: false, essential: false, pro: true, premium: true },
        { feature: 'Weekly Live Prelims Mocks', free: false, essential: false, pro: true, premium: true },
      ],
    },
    {
      category: 'MENTORSHIP & COMMUNITY',
      rows: [
        { feature: '24/7 AI Professor (Professor Hoot)', free: false, essential: false, pro: false, premium: true },
        { feature: 'Mains Answer Writing Evaluation', free: false, essential: false, pro: false, premium: true },
        { feature: 'Weekly Essay Mock Reviews', free: false, essential: false, pro: false, premium: true },
        { feature: 'Exclusive Officers Space Network', free: false, essential: false, pro: false, premium: true },
      ],
    },
  ];

  const faqs = [
    {
      q: 'Can I use Notutorr completely offline?',
      a: 'Yes. The desktop application uses an embedded local database engine. Once installed, your revision binders, subject trackers, and saved past questions remain 100% functional offline.',
    },
    {
      q: 'How does the 14-day refund guarantee work?',
      a: 'If within 14 days of subscribing you feel Notutorr does not improve your daily study discipline, email support@notutorr.com for an unconditional 100% refund.',
    },
    {
      q: 'Can I install Notutorr on both my laptop and desktop?',
      a: 'Yes. Each personal subscription license permits active installation on up to two personal computers (Windows or macOS).',
    },
    {
      q: 'Do you offer institutional pricing for coaching academies or libraries?',
      a: 'Yes. We provide campus licensing with bulk aspirant seats, batch analytics, and private test deployment. Contact institutional@notutorr.com.',
    },
  ];

  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/pricing" onNavigate={onNavigate} />

      {/* Single Unified Pricing Section (no duplicate hero) */}
      <main>
        <PricingSection
          onNavigate={onNavigate}
          billingCycle={billingCycle}
          onBillingCycleChange={setBillingCycle}
          asMainHeading={true}
        />

      {/* Complete Feature Matrix */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 space-y-3">
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1728]">
            Complete Feature Comparison
          </h2>
          <p className="text-sm text-[#526072]">
            Showing {billingCycle === 'annual' ? 'Annual (effective monthly)' : 'Monthly'} pricing side-by-side.
          </p>
        </div>

        <div className="rounded-3xl border border-[#E7E5DF] bg-white overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E7E5DF] bg-[#F5F3EE]">
                <th className="p-4 sm:p-6 font-bold text-[#0B1728]">Capability</th>
                <th className="p-4 sm:p-6 font-bold text-center text-[#526072] w-1/6">
                  Free (₹{freePrice})
                </th>
                <th className="p-4 sm:p-6 font-bold text-center text-[#0B1728] w-1/6">
                  Essential (₹{basicPrice}/mo)
                </th>
                <th className="p-4 sm:p-6 font-bold text-center text-[#1677F8] w-1/6 bg-blue-50/70">
                  Pro Scholar (₹{proPrice}/mo)
                </th>
                <th className="p-4 sm:p-6 font-bold text-center text-[#007F88] w-1/6">
                  Premium (₹{officerPrice}/mo)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {comparisonSections.map((section) => (
                <React.Fragment key={section.category}>
                  <tr className="bg-[#FCFBF8]">
                    <td
                      colSpan={5}
                      className="px-4 sm:px-6 py-2.5 text-[11px] font-mono-code font-bold tracking-widest uppercase text-[#007F88]"
                    >
                      {section.category}
                    </td>
                  </tr>
                  {section.rows.map((row, idx) => (
                    <tr key={`${section.category}-${idx}`} className="hover:bg-[#FCFBF8] transition-colors">
                      <td className="p-4 sm:px-6 font-medium text-[#0B1728]">{row.feature}</td>
                      <td className="p-4 text-center">
                        {row.free ? (
                          <Check className="w-4 h-4 text-[#007F88] mx-auto stroke-[2.5]" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#CBD5E1] mx-auto" />
                        )}
                      </td>
                      <td className="p-4 text-center">
                        {row.essential ? (
                          <Check className="w-4 h-4 text-[#007F88] mx-auto stroke-[2.5]" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#CBD5E1] mx-auto" />
                        )}
                      </td>
                      <td className="p-4 text-center bg-blue-50/40">
                        {row.pro ? (
                          <Check className="w-4 h-4 text-[#1677F8] mx-auto stroke-[2.5]" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#CBD5E1] mx-auto" />
                        )}
                      </td>
                      <td className="p-4 text-center">
                        {row.premium ? (
                          <Check className="w-4 h-4 text-[#007F88] mx-auto stroke-[2.5]" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#CBD5E1] mx-auto" />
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

      <section className="py-20 bg-white border-t border-[#ECEAE3]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F3EE] border border-[#E7E5DF] text-xs font-semibold text-[#526072]">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Billing Questions</span>
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#0B1728]">
              Everything you need to know about plans
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {faqs.map((f, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-[#FCFBF8] border border-[#E7E5DF]">
                <h3 className="font-display font-bold text-base text-[#0B1728] mb-2">{f.q}</h3>
                <p className="text-xs sm:text-sm text-[#526072] leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      </main>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
