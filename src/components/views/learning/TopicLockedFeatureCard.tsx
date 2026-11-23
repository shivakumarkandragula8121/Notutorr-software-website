import React from 'react';
import { Lock, Sparkles, Check, ArrowRight, ShieldCheck } from 'lucide-react';
import { PlanTier, getPlanDetails } from '../../../services/subscriptionService';

interface TopicLockedFeatureCardProps {
  featureName: string;
  requiredPlan: PlanTier;
  userPlan?: string;
  onOpenUpgradePlan?: () => void;
  onInstantUnlock?: (tier: PlanTier) => void;
}

export const TopicLockedFeatureCard: React.FC<TopicLockedFeatureCardProps> = ({
  featureName,
  requiredPlan,
  userPlan = 'Free',
  onOpenUpgradePlan,
  onInstantUnlock,
}) => {
  const planInfo = getPlanDetails(requiredPlan);

  const isPremium = requiredPlan === 'Premium';

  return (
    <div className="w-full max-w-3xl mx-auto my-2 p-5 sm:p-7 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col items-center text-center space-y-4 animate-in fade-in duration-150 select-none">
      {/* Icon */}
      <div className="relative">
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-md ${
            isPremium
              ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-500/20'
              : 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-purple-500/20'
          }`}
        >
          <Lock className="w-7 h-7" />
        </div>
        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white text-amber-500 flex items-center justify-center shadow-xs ring-1 ring-slate-100">
          <Sparkles className="w-3 h-3 fill-amber-400 text-amber-500" />
        </span>
      </div>

      {/* Heading & Badge */}
      <div className="space-y-1.5 max-w-lg">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider mb-1">
          <span
            className={`px-2 py-0.5 rounded-full ${
              isPremium
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-purple-100 text-purple-900 border border-purple-300'
            }`}
          >
            {requiredPlan} Plan Feature
          </span>
          <span className="text-slate-400 font-bold">·</span>
          <span className="text-slate-600 font-bold">{planInfo.priceDisplay} / month</span>
        </div>

        <h3 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
          {featureName} is Unlocked on {requiredPlan} Plan
        </h3>

        <p className="text-xs text-slate-500 leading-relaxed font-medium">
          Your current membership is on the <span className="font-bold text-slate-700">{userPlan}</span> tier. Upgrade to unlock {featureName} across all 19 UPSC CSE subjects.
        </p>
      </div>

      {/* Feature Bullet Summary */}
      <div className="w-full max-w-md bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 text-left space-y-2">
        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
          Included in {requiredPlan} Plan:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 font-semibold">
          {isPremium ? (
            <>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Full Course Video Classes</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Officers Space Forum & Debates</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>All Pro Study Notes & Synopses</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Test Series Real Simulators</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Comprehensive Subject Notes</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Quick Revision Synopses & Mindmaps</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Topic PYQs & MCQ Engines</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Prelims & Mains Test Simulators</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full max-w-sm pt-1">
        {onOpenUpgradePlan && (
          <button
            type="button"
            onClick={onOpenUpgradePlan}
            className={`w-full sm:flex-1 py-2.5 px-4 rounded-xl text-xs font-black text-white flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95 ${
              isPremium
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-amber-500/20'
                : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-purple-500/20'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Upgrade to {requiredPlan} ({planInfo.priceDisplay})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Instant Demo Switcher */}
      {onInstantUnlock && (
        <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-0.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Evaluation mode:</span>
          <button
            type="button"
            onClick={() => onInstantUnlock(requiredPlan)}
            className="text-blue-600 hover:text-blue-800 font-bold underline cursor-pointer"
            title={`Instantly unlock ${requiredPlan} tier for testing`}
          >
            Test Unlock {requiredPlan} Now
          </button>
        </div>
      )}
    </div>
  );
};
