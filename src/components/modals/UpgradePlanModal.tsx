import React, { useState, useEffect } from 'react';
import { X, Check, Sparkles, Shield, Zap, Award } from 'lucide-react';
import { AspirantProfile } from '../../types';
import { getAvailablePlans, PlanDetails, normalizePlanTier } from '../../services/subscriptionService';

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
  const [selectedPlanId, setSelectedPlanId] = useState<string>(() => currentTier.toLowerCase());
  const [successToast, setSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    const handleSync = () => {
      setPlans(getAvailablePlans());
    };
    window.addEventListener('notutorr:admin_updated', handleSync);
    return () => window.removeEventListener('notutorr:admin_updated', handleSync);
  }, []);

  if (!isOpen) return null;

  const handleChoosePlan = (plan: PlanDetails) => {
    setSelectedPlanId(plan.id);
    onSelectPlan(plan.tier);
    setSuccessToast(`Successfully updated to ${plan.name} (${plan.priceDisplay})!`);
    setTimeout(() => {
      setSuccessToast(null);
      onClose();
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-white rounded-3xl border border-[#E8EAF0] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#E8EAF0] flex items-center justify-between shrink-0 bg-[#FAFAFC]">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-black text-[#0F172A] tracking-tight">
                Notutorr UPSC CSE Subscription Plans
              </h2>
            </div>
            <p className="text-xs text-[#64748B] mt-1">
              Transparent, student-friendly plans designed specifically for UPSC Civil Services Aspirants.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Banner */}
        {successToast && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-800 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Plans Grid (4 Plans) */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {plans.map((plan) => {
              const isCurrent = currentTier.toLowerCase() === plan.tier.toLowerCase();

              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between transition-all ${
                    isCurrent
                      ? 'border-blue-500 bg-blue-50/20 ring-2 ring-blue-100 shadow-md relative'
                      : plan.recommended
                      ? 'border-purple-300 bg-purple-50/10 shadow-xs hover:border-purple-400'
                      : 'border-[#E8EAF0] bg-white hover:border-[#CBD5E1]'
                  }`}
                >
                  {isCurrent && (
                    <div className="absolute -top-2.5 right-4">
                      <span className="bg-blue-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-2xs">
                        Active Plan
                      </span>
                    </div>
                  )}

                  {!isCurrent && plan.badge && (
                    <div className="absolute -top-2.5 right-4">
                      <span className={`text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-2xs ${
                        plan.tier === 'Premium' ? 'bg-amber-500' : 'bg-purple-600'
                      }`}>
                        {plan.badge}
                      </span>
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-black text-[#0F172A]">{plan.name}</h3>
                    <p className="text-[11px] text-[#64748B] mt-1 leading-normal min-h-[36px]">
                      {plan.description}
                    </p>

                    <div className="mt-3 mb-4 flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-[#0F172A]">
                        {plan.priceDisplay}
                      </span>
                      <span className="text-xs text-[#64748B] font-medium">{plan.period}</span>
                    </div>

                    <div className="space-y-2 border-t border-[#F1F3F5] pt-3">
                      <span className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider block">
                        Included Features
                      </span>
                      {plan.features.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-[#334155]">
                          <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                          <span className="leading-tight text-[11px] font-medium">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#F1F3F5]">
                    <button
                      onClick={() => handleChoosePlan(plan)}
                      disabled={isCurrent}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-100 text-[#64748B] cursor-default'
                          : plan.tier === 'Premium'
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-2xs active:scale-98'
                          : plan.recommended
                          ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-2xs active:scale-98'
                          : 'bg-white border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC] active:scale-98'
                      }`}
                    >
                      {isCurrent ? 'Current Plan' : `Select ${plan.tier} (${plan.priceDisplay})`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Secure note */}
          <div className="mt-6 pt-4 border-t border-[#E8EAF0] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#64748B]">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>Transparent Pricing · Cancel anytime without penalty · 7-Day Money-Back Guarantee</span>
            </div>
            <span>Logged in as: <strong>{profile.name}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};
