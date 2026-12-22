import React from 'react';
import { Lock, Sparkles, Check, ShieldCheck, ArrowRight, Zap, RefreshCw } from 'lucide-react';
import { PlanTier, getPlanDetails, getPlanBadgeClass, isPlanLocked } from '../../services/subscriptionService';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';

interface PlanAccessGateProps {
  moduleName: string;
  requiredPlan: PlanTier;
  currentPlan?: string;
  onOpenUpgradeModal: () => void;
  onInstantUnlock: (tier: PlanTier) => void;
  featureBenefits: string[];
  headline?: string;
  subheadline?: string;
}

export const PlanAccessGate: React.FC<PlanAccessGateProps> = ({
  moduleName,
  requiredPlan,
  currentPlan = 'Free',
  onOpenUpgradeModal,
  onInstantUnlock,
  featureBenefits,
  headline,
  subheadline,
}) => {
  const planInfo = getPlanDetails(requiredPlan);
  const planLockedByAdmin = isPlanLocked(requiredPlan);

  const getThemeColors = () => {
    switch (requiredPlan) {
      case 'Premium':
        return {
          bannerGrad: 'from-amber-500 via-orange-500 to-amber-600',
          badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
          iconBox: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-500/25',
          btnBg: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-500/20',
          ringColor: 'ring-amber-200',
        };
      case 'Pro':
        return {
          bannerGrad: 'from-purple-600 via-indigo-600 to-purple-700',
          badgeBg: 'bg-purple-100 text-purple-900 border-purple-300',
          iconBox: 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-purple-500/25',
          btnBg: 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-purple-500/20',
          ringColor: 'ring-purple-200',
        };
      case 'Basic':
      default:
        return {
          bannerGrad: 'from-blue-600 via-indigo-500 to-blue-700',
          badgeBg: 'bg-blue-100 text-blue-900 border-blue-300',
          iconBox: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/25',
          btnBg: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-500/20',
          ringColor: 'ring-blue-200',
        };
    }
  };

  const theme = getThemeColors();

  return (
    <div className="w-full max-w-2xl mx-auto p-3 sm:p-5 my-auto flex flex-col items-center justify-center animate-in fade-in duration-200 select-none">
      {/* COMPACT PROFESSIONAL UNLOCK WINDOW */}
      <div className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-xl overflow-hidden">
        {/* Top Accent Strip */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${theme.bannerGrad}`} />

        <div className="p-5 sm:p-6 space-y-4">
          {/* Header Row: Compact Icon + Plan Badge + Title */}
          <div className="flex items-start gap-3.5">
            <div className={`w-11 h-11 rounded-xl ${theme.iconBox} flex items-center justify-center shrink-0 shadow-sm`}>
              <Lock className="w-5 h-5" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
                <span className={`px-2 py-0.5 rounded-full border ${theme.badgeBg}`}>
                  {requiredPlan} Plan Feature
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-600">{planInfo.priceDisplay} / month</span>
              </div>

              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {planLockedByAdmin
                  ? `${moduleName} is Locked`
                  : headline || `${moduleName} is Unlocked on ${requiredPlan} Plan`}
              </h2>

              <p className="text-xs text-slate-500 leading-relaxed">
                {planLockedByAdmin
                  ? 'This feature is locked, will be updated soon.'
                  : subheadline ||
                    `Your current membership is on the ${currentPlan} tier. Upgrade to unlock ${moduleName} and accelerate your UPSC CSE preparation.`}
              </p>
            </div>
          </div>

          {/* Feature Checklist Box (2-column compact grid) */}
          <div className="w-full bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              What You Unlock With {requiredPlan} Plan
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
              {featureBenefits.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-snug">{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Bar */}
          {planLockedByAdmin ? (
            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold w-full justify-center">
                <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>The feature is locked, will be updated soon.</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Cancel anytime ·</span>
                <button
                  type="button"
                  onClick={() => onInstantUnlock(requiredPlan)}
                  className="text-blue-600 hover:text-blue-800 font-semibold underline cursor-pointer"
                  title="Test mode: Instantly unlock this feature"
                >
                  Test Unlock Now
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenUpgradeModal}
                className={`w-full sm:w-auto py-2.5 px-5 rounded-xl ${theme.btnBg} text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 shrink-0`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Upgrade to {requiredPlan} ({planInfo.priceDisplay})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Compact Watermark Footer */}
      <NotutorrWatermarkFooter
        className="mt-3"
        text={`Notutorr IAS Academy · Subscription Guard · ${requiredPlan} Membership Required`}
      />
    </div>
  );
};
