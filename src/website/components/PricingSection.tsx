import React, { useState } from 'react';
import { PRICING_PLANS } from '../data/websiteContent';
import { useWebsiteConfig } from '../context/WebsiteConfigContext';
import { Check, Sparkles, Shield, ArrowRight } from 'lucide-react';

interface PricingSectionProps {
  onNavigate?: (path: string) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onNavigate }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const { config } = useWebsiteConfig();

  const discountPct = config.pricing?.annualDiscountPercent ?? 20;

  const getLivePlanPrices = (plan: (typeof PRICING_PLANS)[number]) => {
    const map: Record<string, { price: number; annualPrice: number } | undefined> = {
      free: config.pricing?.free,
      essential: config.pricing?.basic,
      pro: config.pricing?.pro,
      premium: config.pricing?.officer,
    };
    const override = map[plan.id];
    const monthlyPrice = override?.price ?? plan.price;
    const annualPrice =
      override?.annualPrice ??
      (monthlyPrice === 0 ? 0 : Math.round(monthlyPrice * 12 * (1 - discountPct / 100)));
    return { monthlyPrice, annualPrice };
  };

  const handleCta = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.href = path;
    }
  };

  return (
    <section id="pricing" className="py-24 bg-[#101319] border-t border-[#1F2C3F] relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1677F8]/10 border border-[#1677F8]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            Transparent Pricing
          </div>
          <h2 className="text-3xl md:text-5xl font-bold font-figtree text-[#F4F7FC] tracking-tight leading-tight mb-5">
            Invest in quiet, disciplined preparation.
          </h2>
          <p className="text-lg text-[#A6B1C2] leading-relaxed">
            High-caliber civil services software priced accessibly for every aspirant. Free desktop download with generous online and offline capabilities.
          </p>

          {/* Billing Cycle Switcher */}
          <div className="mt-8 inline-flex items-center p-1.5 rounded-xl bg-[#141B26] border border-[#1F2C3F]">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-5 py-2 text-xs font-semibold rounded-lg transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-[#1677F8] text-white shadow-md'
                  : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-5 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
                billingCycle === 'annual'
                  ? 'bg-[#1677F8] text-white shadow-md'
                  : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
              }`}
            >
              Annual Billing
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#008C95] text-white">
                Save {discountPct}%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {PRICING_PLANS.map((plan) => {
            const { monthlyPrice, annualPrice } = getLivePlanPrices(plan);
            const isFree = monthlyPrice === 0;
            const displayPrice = isFree
              ? 0
              : billingCycle === 'annual'
              ? Math.round(annualPrice / 12)
              : monthlyPrice;

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl flex flex-col justify-between p-8 transition-all duration-300 ${
                  plan.highlight
                    ? 'bg-[#172235] border-2 border-[#1677F8] shadow-2xl shadow-[#1677F8]/10 -translate-y-2'
                    : 'bg-[#141B26] border border-[#1F2C3F] hover:border-[#2A3E5C]'
                }`}
              >
                {/* Popular Badge */}
                {plan.badge && (
                  <div
                    className={`absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase shadow-md ${
                      plan.highlight
                        ? 'bg-[#1677F8] text-white'
                        : 'bg-[#008C95] text-white'
                    }`}
                  >
                    {plan.badge}
                  </div>
                )}

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#38BDF8] mb-2">
                    {plan.tier}
                  </div>
                  <h3 className="text-2xl font-bold font-figtree text-[#F4F7FC] mb-2">{plan.name}</h3>
                  <p className="text-xs text-[#A6B1C2] leading-relaxed mb-6 min-h-[36px]">
                    {plan.tagline}
                  </p>

                  {/* Price */}
                  <div className="flex items-baseline gap-1 mb-6 pb-6 border-b border-[#1F2C3F]">
                    <span className="text-4xl md:text-5xl font-extrabold font-figtree text-[#F4F7FC]">
                      {isFree ? 'Free' : `₹${displayPrice}`}
                    </span>
                    <span className="text-xs text-[#778397]">
                      {isFree ? '/ forever' : `/ month ${billingCycle === 'annual' ? '(billed annually)' : ''}`}
                    </span>
                  </div>

                  {/* Feature Checklist */}
                  {plan.includesPrefix && (
                    <p className="text-[11px] font-semibold text-[#38BDF8] mb-3">
                      {plan.includesPrefix}
                    </p>
                  )}
                  <div className="space-y-3 mb-8">
                    {plan.features.map((feature, fIdx) => {
                      const dashIdx = feature.indexOf(' – ');
                      return (
                        <div key={fIdx} className="flex items-start gap-2.5">
                          <div className="w-4 h-4 rounded-full bg-[#008C95]/20 text-[#38BDF8] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                          <span className="text-xs text-[#CBD5E1] leading-relaxed">
                            {dashIdx > -1 ? (
                              <>
                                <strong className="text-[#F4F7FC] font-semibold">
                                  {feature.slice(0, dashIdx)}
                                </strong>
                                {feature.slice(dashIdx)}
                              </>
                            ) : (
                              feature
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <button
                    onClick={() => handleCta(plan.ctaLink)}
                    className={`w-full py-3 px-4 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-2 ${
                      plan.highlight
                        ? 'bg-[#1677F8] hover:bg-[#3294FF] text-white shadow-lg shadow-[#1677F8]/25'
                        : 'bg-[#1F2C3F] hover:bg-[#2A3E5C] text-[#F4F7FC]'
                    }`}
                  >
                    {plan.ctaText}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <p className="text-[11px] text-center text-[#778397] mt-3">
                    {isFree ? 'No credit card required · Free forever' : 'Instant activation · 14-day refund guarantee'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Institution / Academy callout */}
        <div className="mt-14 p-6 rounded-2xl bg-[#080C13] border border-[#1F2C3F] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#1677F8]/20 flex items-center justify-center text-[#38BDF8] shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#F4F7FC]">Civil Services Academy & Institutional Licensing</h4>
              <p className="text-xs text-[#A6B1C2]">Are you running a UPSC coaching academy? Deploy Notutorr across your campus labs and student laptops with our custom batch administration dashboard.</p>
            </div>
          </div>
          <button
            onClick={() => handleCta('/contact')}
            className="shrink-0 px-5 py-2.5 rounded-xl border border-[#008C95] text-[#38BDF8] hover:bg-[#008C95]/10 text-xs font-semibold transition-all"
          >
            Request Academy Demo
          </button>
        </div>
      </div>
    </section>
  );
};
