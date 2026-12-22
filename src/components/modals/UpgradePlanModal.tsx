import React, { useState, useEffect } from 'react';
import { X, Check, Sparkles, Shield, AlertCircle, Loader2 } from 'lucide-react';
import { AspirantProfile } from '../../types';
import { getAvailablePlans, refreshPlansFromServer, PlanDetails, normalizePlanTier } from '../../services/subscriptionService';
import { paymentService, BillingCycle } from '../../services/paymentService';

interface UpgradePlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: string;
  onSelectPlan: (planName: string) => void;
  profile: AspirantProfile;
}

export const UpgradePlanModal: React.FC<UpgradePlanModalProps> = ({
  isOpen,
  onClose,
  currentPlan,
  onSelectPlan,
  profile,
}) => {
  const currentTier = normalizePlanTier(currentPlan);
  const [plans, setPlans] = useState<PlanDetails[]>(() => getAvailablePlans());
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('annual');
  const [processingPlanId, setProcessingPlanId] = useState<string | null>(null);
  const [paymentMode, setPaymentMode] = useState<'razorpay' | 'test'>('test');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    const handleSync = () => {
      setPlans(getAvailablePlans());
    };
    window.addEventListener('notutorr:admin_updated', handleSync);
    return () => window.removeEventListener('notutorr:admin_updated', handleSync);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    refreshPlansFromServer().then(setPlans).catch(() => {});
    paymentService.getConfig().then((cfg) => setPaymentMode(cfg.mode));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChoosePlan = async (plan: PlanDetails) => {
    if (processingPlanId) return;
    setErrorMsg(null);

    if (plan.tier === 'Free') {
      onSelectPlan(plan.tier);
      setSuccessToast(`Switched to ${plan.name} (₹0).`);
      setTimeout(() => {
        setSuccessToast(null);
        onClose();
      }, 1000);
      return;
    }

    setProcessingPlanId(plan.id);
    try {
      const result = await paymentService.checkoutPlan({
        plan: plan.tier,
        planDisplayName: plan.name,
        billingCycle,
        customer: {
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
        },
      });
      onSelectPlan(result.plan || plan.tier);
      const annualTotal = plan.annualPrice > 0 ? plan.annualPrice : Math.round(plan.price * 12 * 0.8);
      setSuccessToast(
        `Payment verified! Upgraded to ${plan.name} (${
          billingCycle === 'annual' ? `₹${annualTotal.toLocaleString('en-IN')}/year` : `${plan.priceDisplay}/month`
        }).`
      );
      setTimeout(() => {
        setSuccessToast(null);
        onClose();
      }, 1400);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Payment could not be completed.');
    } finally {
      setProcessingPlanId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-[#172235] rounded-[16px] border border-[#293A52] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-[#F4F7FC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#293A52] flex items-center justify-between shrink-0 bg-[#141B26]">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#1677F8] to-[#008C95] text-white flex items-center justify-center shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#F4F7FC] tracking-tight">
                Notutorr UPSC CSE Subscription Plans
              </h2>
            </div>
            <p className="text-xs text-[#A6B1C2] mt-1">
              Transparent, student-friendly plans designed specifically for UPSC Civil Services Aspirants.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center bg-[#0B111C] border border-[#293A52] rounded-xl p-1 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  billingCycle === 'annual'
                    ? 'bg-[#1677F8] text-white'
                    : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
                }`}
              >
                Annual
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-[#1677F8] text-white'
                    : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
                }`}
              >
                Monthly
              </button>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-[#778397] hover:text-[#F4F7FC] hover:bg-[#1B293D] transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Success / Error Banners */}
        {successToast && (
          <div className="bg-[#12282B] border-b border-[#008C95]/40 px-6 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#00C4D0] animate-in fade-in">
            <Check className="w-4 h-4 text-[#00C4D0] shrink-0" />
            <span>{successToast}</span>
          </div>
        )}
        {errorMsg && (
          <div className="bg-rose-500/10 border-b border-rose-500/30 px-6 py-2.5 flex items-center gap-2 text-xs font-semibold text-rose-300 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Plans Grid (4 Plans) */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 bg-[#172235]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {plans.map((plan) => {
              const isCurrent = currentTier.toLowerCase() === plan.tier.toLowerCase();

              return (
                <div
                  key={plan.id}
                  className={`rounded-[14px] border p-4 sm:p-5 flex flex-col justify-between transition-all ${
                    isCurrent
                      ? 'border-[#1677F8] bg-[#141B26] ring-2 ring-[#1677F8]/30 shadow-md relative'
                      : plan.recommended
                      ? 'border-[#3294FF] bg-[#141B26] shadow-xs hover:border-[#3294FF]'
                      : 'border-[#293A52] bg-[#141B26] hover:border-[#3294FF]'
                  }`}
                >
                  {isCurrent && (
                    <div className="absolute -top-2.5 right-4">
                      <span className="bg-[#1677F8] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                        Active Plan
                      </span>
                    </div>
                  )}

                  {!isCurrent && plan.badge && (
                    <div className="absolute -top-2.5 right-4">
                      <span className={`text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs ${
                        plan.tier === 'Premium' ? 'bg-[#008C95]' : 'bg-[#1677F8]'
                      }`}>
                        {plan.badge}
                      </span>
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-bold text-[#F4F7FC]">{plan.name}</h3>
                    <p className="text-[11px] text-[#A6B1C2] mt-1 leading-normal min-h-[36px]">
                      {plan.description}
                    </p>

                    <div className="mt-3 mb-4 flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-[#F4F7FC]">
                        {plan.price === 0
                          ? 'Free'
                          : billingCycle === 'annual'
                          ? `₹${Math.round((plan.annualPrice > 0 ? plan.annualPrice : Math.round(plan.price * 12 * 0.8)) / 12)}`
                          : plan.priceDisplay}
                      </span>
                      <span className="text-xs text-[#778397] font-medium">
                        {plan.price === 0
                          ? '/ forever'
                          : billingCycle === 'annual'
                          ? '/mo (billed annually)'
                          : '/month'}
                      </span>
                    </div>

                    <div className="space-y-2 border-t border-[#293A52] pt-3">
                      <span className="text-[10px] font-bold text-[#778397] uppercase tracking-wider block">
                        Included Features
                      </span>
                      {plan.features.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-[#A6B1C2]">
                          <Check className="w-3.5 h-3.5 text-[#3294FF] shrink-0 mt-0.5" />
                          <span className="leading-tight text-[11px] font-medium">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#293A52]">
                    <button
                      onClick={() => handleChoosePlan(plan)}
                      disabled={isCurrent || Boolean(processingPlanId)}
                      className={`w-full py-2 px-3 rounded-[10px] text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        isCurrent
                          ? 'bg-[#172235] text-[#778397] cursor-default border border-[#293A52]'
                          : processingPlanId === plan.id
                          ? 'bg-[#1677F8]/70 text-white cursor-wait'
                          : plan.tier === 'Premium'
                          ? 'bg-gradient-to-r from-[#1677F8] to-[#008C95] text-white hover:brightness-110 shadow-sm active:scale-98 cursor-pointer'
                          : plan.recommended
                          ? 'bg-[#1677F8] hover:bg-[#3294FF] text-white shadow-sm active:scale-98 cursor-pointer'
                          : 'bg-[#172235] border border-[#293A52] text-[#F4F7FC] hover:bg-[#1B293D] active:scale-98 cursor-pointer'
                      }`}
                    >
                      {processingPlanId === plan.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>
                        {isCurrent
                          ? 'Current Plan'
                          : processingPlanId === plan.id
                          ? 'Processing...'
                          : plan.tier === 'Free'
                          ? 'Select Free Plan'
                          : billingCycle === 'annual'
                          ? `Pay ₹${(plan.annualPrice > 0 ? plan.annualPrice : Math.round(plan.price * 12 * 0.8)).toLocaleString('en-IN')}/yr`
                          : `Pay ${plan.priceDisplay}/mo`}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Secure note */}
          <div className="mt-6 pt-4 border-t border-[#293A52] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#778397]">
            {paymentMode === 'razorpay' ? (
              <div className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#00C4D0]" />
                <span>Secured by Razorpay · UPI, Cards, NetBanking · 14-day refund guarantee</span>
              </div>
            ) : (
              <div />
            )}
            <span>Logged in as: <strong className="text-[#F4F7FC]">{profile.name}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};
