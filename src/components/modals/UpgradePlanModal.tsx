import React, { useState } from 'react';
import { X, Check, Sparkles, Shield, Zap, Award } from 'lucide-react';
import { AspirantProfile } from '../../types';

interface UpgradePlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: string;
  onSelectPlan: (planName: string) => void;
  profile: AspirantProfile;
}

interface PlanDefinition {
  id: string;
  name: string;
  price: string;
  period: string;
  badge?: string;
  description: string;
  features: string[];
  recommended?: boolean;
}

const PLANS: PlanDefinition[] = [
  {
    id: 'free',
    name: 'Free',
    price: '₹0',
    period: '/forever',
    description: 'Foundational toolkit for daily study discipline and syllabus tracking.',
    features: [
      'Daily Study Plan & Habit Tracker',
      'General Current Affairs Daily Summaries',
      'Preview 2 Prelims PYQ Papers',
      'Private Daily Journal & Pomodoro Timer',
      'Officers Space Reading Access',
    ],
  },
  {
    id: 'basic',
    name: 'Basic',
    price: '₹499',
    period: '/month',
    description: 'Essential revision pack with full PYQs archive, chapter MCQs, and downloadable dossiers.',
    features: [
      'Everything in Free',
      'Complete 10-Year Prelims & Mains PYQ Archive (2017-2026)',
      'Subject-wise MCQ Question Banks & Thematic Charts',
      'Daily Current Affairs Word & PDF Dossier Downloads',
      'Officers Space Discussion & Voting Privileges',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '₹999',
    period: '/month',
    badge: 'Popular',
    description: 'Full exam simulation environment with real-time timers and AI Mains answer evaluation.',
    features: [
      'Everything in Basic',
      'Full Prelims 120-min Simulator with UPSC negative marking',
      'Mains 3-hr Simulator with 20-min Answer Sheet Upload',
      '6-Parameter AI Paper Valuation & Detailed Report Card',
      '4 Downloadable Performance Progress Reports (PDF)',
      'Officers Space Star Rewards & Live Debate Rooms',
    ],
    recommended: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '₹1,999',
    period: '/month',
    badge: 'Officer Mentorship',
    description: 'Elite mentorship program with 1-on-1 IAS guidance, unlimited reviews, and interview prep.',
    features: [
      'Everything in Pro',
      '1-on-1 Strategy Mentorship with Retd. IAS/IPS Mentors',
      'Unlimited Hand-evaluated Mains & Optional Answer Reviews',
      'Optional Subjects Paper 1 & 2 Special Test Series',
      'Comprehensive DAF (Detailed Application Form) Guidance',
      'Priority 24/7 Help Desk & Dedicated Academic Manager',
    ],
  },
];

export const UpgradePlanModal: React.FC<UpgradePlanModalProps> = ({
  isOpen,
  onClose,
  currentPlan,
  onSelectPlan,
  profile,
}) => {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(() => {
    const p = currentPlan.toLowerCase();
    if (p.includes('premium')) return 'premium';
    if (p.includes('pro')) return 'pro';
    if (p.includes('basic')) return 'basic';
    return 'free';
  });
  const [successToast, setSuccessToast] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleChoosePlan = (plan: PlanDefinition) => {
    setSelectedPlanId(plan.id);
    onSelectPlan(plan.name);
    setSuccessToast(`Successfully updated to ${plan.name} Plan!`);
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
        className="w-full max-w-5xl bg-white rounded-2xl border border-[#E8EAF0] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#E8EAF0] flex items-center justify-between shrink-0 bg-[#FAFAFC]">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                Notutorr Subscription Plans
              </h2>
            </div>
            <p className="text-xs text-[#64748B] mt-1">
              Select the workspace tier tailored for your UPSC CSE preparation journey.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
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

        {/* Plans Grid */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLANS.map((plan) => {
              const currentTierNormalized = (currentPlan || 'Free').toLowerCase();
              const isCurrent = currentTierNormalized.includes(plan.name.toLowerCase());

              return (
                <div
                  key={plan.id}
                  className={`rounded-xl border p-4 sm:p-5 flex flex-col justify-between transition-all ${
                    plan.recommended
                      ? 'border-[#2563EB] bg-blue-50/20 shadow-sm relative'
                      : 'border-[#E8EAF0] bg-white hover:border-[#CBD5E1]'
                  }`}
                >
                  {plan.badge && (
                    <div className="absolute -top-2.5 right-4">
                      <span className="bg-[#2563EB] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-2xs">
                        {plan.badge}
                      </span>
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A]">{plan.name}</h3>
                    <p className="text-[11px] text-[#64748B] mt-1 leading-normal min-h-[32px]">
                      {plan.description}
                    </p>

                    <div className="mt-4 mb-4 flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                        {plan.price}
                      </span>
                      <span className="text-xs text-[#64748B] font-medium">{plan.period}</span>
                    </div>

                    <div className="space-y-2 border-t border-[#F1F3F5] pt-3">
                      <span className="text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider block">
                        Included Features
                      </span>
                      {plan.features.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-[#334155]">
                          <Check className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                          <span className="leading-tight">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-[#F1F3F5]">
                    <button
                      onClick={() => handleChoosePlan(plan)}
                      disabled={isCurrent}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-100 text-[#64748B] cursor-default'
                          : plan.recommended
                          ? 'bg-[#2563EB] text-white hover:bg-blue-700 shadow-2xs active:scale-98'
                          : 'bg-white border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC] active:scale-98'
                      }`}
                    >
                      {isCurrent ? 'Current Plan' : `Upgrade to ${plan.name}`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Secure note */}
          <div className="mt-6 pt-4 border-t border-[#E8EAF0] flex items-center justify-between text-[11px] text-[#64748B]">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>7-Day Money-Back Guarantee · Cancel anytime without penalty</span>
            </div>
            <span>Current Aspirant: {profile.name}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
