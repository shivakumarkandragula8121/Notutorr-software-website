import React, { useState } from 'react';
import { PRICING_PLANS } from '../data/websiteContent';
import { useWebsiteConfig } from '../context/WebsiteConfigContext';
import { htmlToFeatureItems } from '../../utils/pricingFeatures';
import { paymentService } from '../../services/paymentService';
import { PlanTier } from '../../services/subscriptionService';
import {
  Check,
  Sparkles,
  ArrowRight,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface PricingSectionProps {
  onNavigate?: (path: string) => void;
  billingCycle?: 'monthly' | 'annual';
  onBillingCycleChange?: (cycle: 'monthly' | 'annual') => void;
  asMainHeading?: boolean;
}

const PLAN_ID_TO_TIER: Record<string, PlanTier> = {
  free: 'Free',
  essential: 'Basic',
  pro: 'Pro',
  premium: 'Premium',
};

export const PricingSection: React.FC<PricingSectionProps> = ({
  onNavigate,
  billingCycle: controlledCycle,
  onBillingCycleChange,
  asMainHeading = false,
}) => {
  const [internalCycle, setInternalCycle] = useState<'monthly' | 'annual'>('annual');
  const billingCycle = controlledCycle ?? internalCycle;
  const setBillingCycle = (next: 'monthly' | 'annual') => {
    setInternalCycle(next);
    if (onBillingCycleChange) onBillingCycleChange(next);
  };

  const { config } = useWebsiteConfig();
  const [checkoutPlan, setCheckoutPlan] = useState<{
    tier: PlanTier;
    name: string;
    monthlyPrice: number;
    annualPrice: number;
  } | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [paySuccess, setPaySuccess] = useState<string | null>(null);

  const discountPct = config.pricing?.annualDiscountPercent ?? 20;

  const getLiveTierOverride = (planId: string) => {
    const map: Record<string, typeof config.pricing.free | undefined> = {
      free: config.pricing?.free,
      essential: config.pricing?.basic,
      pro: config.pricing?.pro,
      premium: config.pricing?.officer,
    };
    return map[planId];
  };

  const getLivePlanPrices = (plan: (typeof PRICING_PLANS)[number]) => {
    const override = getLiveTierOverride(plan.id);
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
    <section id="pricing" className="py-24 sm:py-32 bg-white border-t border-[#ECEAE3] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-14 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#1677F8] text-xs font-mono-code font-bold uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Transparent Pricing</span>
          </div>
          {asMainHeading ? (
            <h1 className="font-editorial font-semibold text-4xl sm:text-5xl lg:text-6xl text-[#0B1728] tracking-tight leading-tight">
              Invest in quiet,{' '}
              <span className="text-grad-sovereign">disciplined preparation.</span>
            </h1>
          ) : (
            <h2 className="font-editorial font-semibold text-3xl sm:text-5xl text-[#0B1728] tracking-tight leading-tight">
              Invest in quiet,{' '}
              <span className="text-grad-sovereign">disciplined preparation.</span>
            </h2>
          )}
          <p className="text-base sm:text-lg text-[#526072] leading-relaxed">
            Accessible civil services software priced for every Indian scholar—with a generous Free tier and 14-day unconditional refund guarantee.
          </p>

          {/* Billing Cycle Switcher */}
          <div className="pt-2 inline-flex items-center p-1.5 rounded-full bg-[#F5F3EE] border border-[#E7E5DF]">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`px-5 py-2 text-xs font-bold rounded-full transition-all cursor-pointer ${
                billingCycle === 'monthly'
                  ? 'bg-[#0B1728] text-white shadow-sm'
                  : 'text-[#526072] hover:text-[#0B1728]'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={`px-5 py-2 text-xs font-bold rounded-full transition-all inline-flex items-center gap-2 cursor-pointer ${
                billingCycle === 'annual'
                  ? 'bg-[#0B1728] text-white shadow-sm'
                  : 'text-[#526072] hover:text-[#0B1728]'
              }`}
            >
              <span>Annual Billing</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#008C95] text-white">
                Save {discountPct}%
              </span>
            </button>
          </div>
        </div>

        {/* 4-Tier Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {PRICING_PLANS.map((plan) => {
            const override = getLiveTierOverride(plan.id);
            const { monthlyPrice, annualPrice } = getLivePlanPrices(plan);
            const isFree = monthlyPrice === 0;
            const displayPrice = isFree
              ? 0
              : billingCycle === 'annual'
              ? Math.round(annualPrice / 12)
              : monthlyPrice;

            const displayName = override?.label?.trim() || plan.name;
            const displayBadge = override?.badge !== undefined ? override.badge : plan.badge;
            const displayTagline = override?.tagline !== undefined ? override.tagline : plan.tagline;
            const displayIncludesPrefix =
              override?.includesPrefix !== undefined ? override.includesPrefix : plan.includesPrefix;
            const htmlFeatureItems = override?.featuresHtml
              ? htmlToFeatureItems(override.featuresHtml)
              : [];
            const fallbackTextFeatures =
              Array.isArray(override?.features) && override.features.length > 0
                ? override.features
                : plan.features;

            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl flex flex-col justify-between p-7 transition-all duration-200 ${
                  plan.highlight
                    ? 'bg-white border-2 border-[#1677F8] shadow-2xl shadow-blue-500/10 lg:-translate-y-2'
                    : 'bg-[#FCFBF8] border border-[#E7E5DF] hover:border-[#CFCBC2] shadow-xs'
                }`}
              >
                {plan.highlight && (
                  <div className="absolute inset-x-0 top-0 h-2 rounded-t-3xl bg-gradient-to-r from-[#008C95] via-[#1677F8] to-[#E87722]" />
                )}

                {displayBadge && (
                  <div
                    className={`absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase shadow-sm whitespace-nowrap ${
                      plan.highlight
                        ? 'bg-gradient-to-r from-[#1677F8] to-[#008C95] text-white'
                        : 'bg-[#0B1728] text-white'
                    }`}
                  >
                    {displayBadge}
                  </div>
                )}

                <div>
                  <div className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#007F88] mb-2 mt-1">
                    {plan.tier}
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-[#0B1728] mb-2">
                    {displayName}
                  </h3>
                  <p className="text-xs text-[#526072] leading-relaxed mb-6 min-h-[38px]">
                    {displayTagline}
                  </p>

                  <div className="flex items-baseline gap-1.5 mb-6 pb-6 border-b border-[#E7E5DF]">
                    <span className="font-display text-4xl font-extrabold text-[#0B1728]">
                      {isFree ? 'Free' : `₹${displayPrice}`}
                    </span>
                    <span className="text-xs text-[#64748B]">
                      {isFree
                        ? '/ forever'
                        : `/ month ${billingCycle === 'annual' ? '(billed annually)' : ''}`}
                    </span>
                  </div>

                  {displayIncludesPrefix && (
                    <p className="text-[11px] font-bold text-[#1677F8] mb-3">
                      {displayIncludesPrefix}
                    </p>
                  )}

                  <div className="space-y-3 mb-8">
                    {htmlFeatureItems.length > 0
                      ? htmlFeatureItems.map((itemHtml, fIdx) => (
                          <div key={fIdx} className="flex items-start gap-2.5">
                            <div className="w-4 h-4 rounded-full bg-teal-50 border border-teal-200 text-[#007F88] flex items-center justify-center shrink-0 mt-0.5">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </div>
                            <span
                              className="text-xs text-[#475569] leading-relaxed [&_strong]:text-[#0B1728] [&_b]:text-[#0B1728] [&_strong]:font-semibold [&_b]:font-semibold"
                              dangerouslySetInnerHTML={{ __html: itemHtml }}
                            />
                          </div>
                        ))
                      : fallbackTextFeatures.map((feature, fIdx) => {
                          const dashIdx = feature.indexOf(' – ');
                          return (
                            <div key={fIdx} className="flex items-start gap-2.5">
                              <div className="w-4 h-4 rounded-full bg-teal-50 border border-teal-200 text-[#007F88] flex items-center justify-center shrink-0 mt-0.5">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </div>
                              <span className="text-xs text-[#475569] leading-relaxed">
                                {dashIdx > -1 ? (
                                  <>
                                    <strong className="text-[#0B1728] font-semibold">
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
                    type="button"
                    onClick={() => {
                      if (isFree) {
                        handleCta(plan.ctaLink);
                      } else {
                        setPayError(null);
                        setPaySuccess(null);
                        setCheckoutPlan({
                          tier: PLAN_ID_TO_TIER[plan.id] || 'Pro',
                          name: displayName,
                          monthlyPrice,
                          annualPrice,
                        });
                      }
                    }}
                    className={`w-full py-3.5 px-4 rounded-full font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      plan.highlight
                        ? 'nt-btn-teal'
                        : 'nt-btn-primary'
                    }`}
                  >
                    <span>{plan.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {isFree && (
                    <p className="text-[11px] text-center text-[#64748B] mt-3">
                      No credit card required · Free forever
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Razorpay Checkout Modal */}
      {checkoutPlan && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !paying && setCheckoutPlan(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-[#E7E5DF] shadow-2xl p-6 text-[#0B1728]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#007F88]">
                  Subscribe Online
                </div>
                <h3 className="font-display text-xl font-bold mt-0.5">{checkoutPlan.name}</h3>
                <p className="text-xs text-[#526072] mt-1">
                  {billingCycle === 'annual'
                    ? `₹${checkoutPlan.annualPrice.toLocaleString('en-IN')} billed annually (₹${Math.round(
                        checkoutPlan.annualPrice / 12
                      )}/mo)`
                    : `₹${checkoutPlan.monthlyPrice.toLocaleString('en-IN')} / month`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => !paying && setCheckoutPlan(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0B1728] hover:bg-[#F5F3EE] cursor-pointer"
                aria-label="Close checkout"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {paySuccess ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-3">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{paySuccess}</span>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutPlan(null);
                      handleCta('/download');
                    }}
                    className="flex-1 py-2.5 rounded-full bg-[#0B1728] text-white font-semibold cursor-pointer"
                  >
                    Download Software
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutPlan(null);
                      handleCta('/app');
                    }}
                    className="flex-1 py-2.5 rounded-full bg-[#008C95] text-white font-semibold cursor-pointer"
                  >
                    Open Web App
                  </button>
                </div>
              </div>
            ) : (
              <form
                className="space-y-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setPayError(null);
                  setPaying(true);
                  try {
                    const res = await paymentService.checkoutPlan({
                      plan: checkoutPlan.tier,
                      planDisplayName: checkoutPlan.name,
                      billingCycle,
                      customer: {
                        name: customerName.trim(),
                        email: customerEmail.trim(),
                        phone: customerPhone.trim(),
                      },
                    });
                    setPaySuccess(
                      `Payment verified! Order ${res.orderId} activated ${checkoutPlan.name}.`
                    );
                  } catch (err: any) {
                    setPayError(err?.message || 'Payment could not be completed.');
                  } finally {
                    setPaying(false);
                  }
                }}
              >
                <div>
                  <label className="block text-[11px] font-bold text-[#526072] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFBF8] border border-[#D8D4CB] text-xs text-[#0B1728] focus:outline-none focus:border-[#1677F8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#526072] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFBF8] border border-[#D8D4CB] text-xs text-[#0B1728] focus:outline-none focus:border-[#1677F8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#526072] mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFBF8] border border-[#D8D4CB] text-xs text-[#0B1728] focus:outline-none focus:border-[#1677F8]"
                  />
                </div>

                {payError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{payError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={paying}
                  className="nt-btn-teal w-full py-3 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {paying && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {paying
                      ? 'Processing...'
                      : billingCycle === 'annual'
                      ? `Proceed to Pay ₹${checkoutPlan.annualPrice.toLocaleString('en-IN')}`
                      : `Proceed to Pay ₹${checkoutPlan.monthlyPrice.toLocaleString('en-IN')}`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCheckoutPlan(null);
                    handleCta('/download');
                  }}
                  className="w-full py-2 text-[11px] font-semibold text-[#526072] hover:text-[#0B1728] cursor-pointer"
                >
                  Or start with the free desktop app first →
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
