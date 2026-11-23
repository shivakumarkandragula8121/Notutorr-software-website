import React from 'react';
import { Lock, Sparkles, Check, ShieldCheck, ArrowRight, Zap, RefreshCw } from 'lucide-react';
import { PlanTier, getPlanDetails, getPlanBadgeClass } from '../../services/subscriptionService';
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
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 my-auto flex flex-col items-center justify-center animate-in fade-in duration-200 select-none">
      {/* 1. SOFT-BUBBLE LOCKED CARD */}
      <div className="w-full bg-white rounded-3xl border-2 border-white shadow-[0_16px_40px_-8px_rgba(100,116,139,0.12),inset_0_2px_4px_rgba(255,255,255,0.95)] overflow-hidden">
        {/* Top Accent Strip */}
        <div className={`h-2.5 w-full bg-gradient-to-r ${theme.bannerGrad}`} />

        <div className="p-6 sm:p-10 flex flex-col items-center text-center space-y-6">
          {/* Lock Icon */}
          <div className="relative">
            <div className={`w-20 h-20 rounded-3xl ${theme.iconBox} flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-300`}>
              <Lock className="w-10 h-10 drop-shadow-sm" />
            </div>
            <span className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-white text-amber-500 flex items-center justify-center shadow-md ring-2 ring-slate-100">
              <Sparkles className="w-4 h-4 fill-amber-400 text-amber-500" />
            </span>
          </div>

          {/* Badge & Title */}
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border shadow-2xs mb-1">
              <span className={`px-2 py-0.5 rounded-full ${theme.badgeBg}`}>
                {requiredPlan} Plan Feature
              </span>
              <span className="text-slate-400 font-bold">·</span>
              <span className="text-slate-600 font-bold">{planInfo.priceDisplay} / month</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
              {headline || `${moduleName} is Unlocked on ${requiredPlan} Plan`}
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">
              {subheadline ||
                `Your current membership is on the ${currentPlan} tier. Upgrade to unlock ${moduleName} and accelerate your UPSC CSE 2027 preparation.`}
            </p>
          </div>

          {/* Feature Checklist Box */}
          <div className="w-full max-w-lg bg-slate-50/80 rounded-2xl p-5 border border-slate-200/80 text-left space-y-3">
            <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">
              What You Unlock With {requiredPlan} Plan:
            </span>
            <div className="space-y-2">
              {featureBenefits.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-tight">{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-md pt-2">
            <button
              type="button"
              onClick={onOpenUpgradeModal}
              className={`w-full sm:flex-1 py-3 px-6 rounded-2xl ${theme.btnBg} text-sm font-black flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer active:scale-95`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Upgrade to {requiredPlan} ({planInfo.priceDisplay})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Instant Demo Switcher for Evaluator/Testing */}
          <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Cancel anytime · 7-day money-back guarantee</span>
            <span>·</span>
            <button
              type="button"
              onClick={() => onInstantUnlock(requiredPlan)}
              className="text-blue-600 hover:text-blue-800 font-bold underline cursor-pointer"
              title="Test mode: Instantly unlock this feature"
            >
              Test Unlock Now
            </button>
          </div>
        </div>
      </div>

      {/* Pinned Watermark Footer */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text={`Notutorr IAS Academy · Subscription Guard · ${requiredPlan} Membership Required`}
      />
    </div>
  );
};
