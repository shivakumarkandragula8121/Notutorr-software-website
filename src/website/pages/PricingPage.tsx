import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { PricingSection } from '../components/PricingSection';
import { useWebsiteConfig } from '../context/WebsiteConfigContext';
import { Check, Minus, HelpCircle, ShieldCheck } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const PricingPage: React.FC<SubpageProps> = ({ onNavigate }) => {
  const { config } = useWebsiteConfig();
  const freePrice = config.pricing?.free?.price ?? 0;
  const basicPrice = config.pricing?.basic?.price ?? 149;
  const proPrice = config.pricing?.pro?.price ?? 499;
  const officerPrice = config.pricing?.officer?.price ?? 999;
  const comparisonRows = [
    { feature: 'Distraction-Free Desktop Software (Win & Mac)', free: true, essential: true, pro: true, premium: true },
    { feature: 'Study Plan, Daily Planner, Habit Tracker & Skills', free: true, essential: true, pro: true, premium: true },
    { feature: 'Private Reflective Journal', free: true, essential: true, pro: true, premium: true },
    { feature: 'Daily Current Affairs', free: true, essential: true, pro: true, premium: true },
    { feature: 'Previous Year Questions (PYQs)', free: true, essential: 'Basic (5 Yrs)', pro: 'Full (15 Yrs)', premium: 'Full (15 Yrs)' },
    { feature: '100% Offline Local Database Architecture', free: true, essential: true, pro: true, premium: true },
    { feature: 'Notutorr UPSC Binder & Slash Editor', free: false, essential: true, pro: true, premium: true },
    { feature: '19 Subject Syllabus Classrooms & Trackers', free: false, essential: true, pro: true, premium: true },
    { feature: '24/7 AI Professor Syllabus Mentor', free: false, essential: false, pro: 'Unlimited', premium: 'Unlimited VIP' },
    { feature: 'Prelims Mock Test Series & Negative Marking OMR', free: false, essential: false, pro: true, premium: true },
    { feature: 'Mains Answer Evaluation & Structural Rubric', free: false, essential: false, pro: true, premium: true },
    { feature: 'Officers Space Peer Debate Chambers', free: false, essential: false, pro: 'Read-only', premium: 'Full Speaker Access' },
    { feature: 'Full Video Lecture Masterclasses (19 Subjects)', free: false, essential: false, pro: false, premium: true },
    { feature: 'Direct UPSC Mentor Review & Academic Audit', free: false, essential: false, pro: false, premium: true },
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
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-4xl font-bold font-figtree text-[#F4F7FC] mb-3">
            Detailed Plan Comparison
          </h2>
          <p className="text-sm text-[#A6B1C2]">
            Review all included features and academic capabilities side-by-side.
          </p>
        </div>

        <div className="rounded-2xl border border-[#1F2C3F] bg-[#141B26] overflow-x-auto shadow-2xl">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="border-b border-[#1F2C3F] bg-[#0F172A]">
                <th className="p-4 md:p-6 text-sm font-semibold text-[#F4F7FC]">Capabilities</th>
                <th className="p-4 md:p-6 text-sm font-semibold text-center text-[#CBD5E1] w-1/6">Free (₹{freePrice})</th>
                <th className="p-4 md:p-6 text-sm font-semibold text-center text-[#F4F7FC] w-1/6">Essential (₹{basicPrice})</th>
                <th className="p-4 md:p-6 text-sm font-semibold text-center text-[#38BDF8] w-1/6 bg-[#1677F8]/10">Pro Scholar (₹{proPrice})</th>
                <th className="p-4 md:p-6 text-sm font-semibold text-center text-[#008C95] w-1/6">Premium Officer (₹{officerPrice})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2C3F]/60">
              {comparisonRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#101319]/50 transition-colors">
                  <td className="p-4 md:p-5 font-medium text-[#CBD5E1]">{row.feature}</td>

                  {/* Free */}
                  <td className="p-4 md:p-5 text-center">
                    {typeof row.free === 'boolean' ? (
                      row.free ? (
                        <Check className="w-4 h-4 text-[#008C95] mx-auto" />
                      ) : (
                        <Minus className="w-4 h-4 text-[#778397] mx-auto" />
                      )
                    ) : (
                      <span className="text-xs text-[#A6B1C2]">{row.free}</span>
                    )}
                  </td>

                  {/* Essential */}
                  <td className="p-4 md:p-5 text-center">
                    {typeof row.essential === 'boolean' ? (
                      row.essential ? (
                        <Check className="w-4 h-4 text-[#008C95] mx-auto" />
                      ) : (
                        <Minus className="w-4 h-4 text-[#778397] mx-auto" />
                      )
                    ) : (
                      <span className="text-xs text-[#A6B1C2]">{row.essential}</span>
                    )}
                  </td>

                  {/* Pro */}
                  <td className="p-4 md:p-5 text-center bg-[#1677F8]/5">
                    {typeof row.pro === 'boolean' ? (
                      row.pro ? (
                        <Check className="w-4 h-4 text-[#1677F8] mx-auto stroke-[2.5]" />
                      ) : (
                        <Minus className="w-4 h-4 text-[#778397] mx-auto" />
                      )
                    ) : (
                      <span className="text-xs font-semibold text-[#38BDF8]">{row.pro}</span>
                    )}
                  </td>

                  {/* Premium */}
                  <td className="p-4 md:p-5 text-center">
                    {typeof row.premium === 'boolean' ? (
                      row.premium ? (
                        <Check className="w-4 h-4 text-[#008C95] mx-auto stroke-[2.5]" />
                      ) : (
                        <Minus className="w-4 h-4 text-[#778397] mx-auto" />
                      )
                    ) : (
                      <span className="text-xs font-semibold text-[#008C95]">{row.premium}</span>
                    )}
                  </td>
                </tr>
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
