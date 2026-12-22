import React, { useState } from 'react';
import {
  Lock,
  Sparkles,
  Check,
  X,
  ArrowRight,
  Layers,
  ShieldCheck,
  BookOpen,
  Zap,
  History,
  CheckSquare,
} from 'lucide-react';
import {
  PlanTier,
  getPlanDetails,
  getPlanDisplayName,
  normalizePlanTier,
  isPlanLocked,
} from '../../../services/subscriptionService';

export interface UpgradeModalContext {
  resourceLabel: string;
  requiredPlan: PlanTier;
  requiredPlanDisplay?: string;
  currentPlan?: string;
  benefits?: string[];
  message?: string;
}

interface UpgradeRequiredModalProps {
  context: UpgradeModalContext | null;
  onClose: () => void;
  onUpgradeNow: () => void;
}

const DEFAULT_BENEFITS: Record<PlanTier, string[]> = {
  Free: ['Daily Study Plan & Current Affairs'],
  Basic: [
    'Topic-wise Prelims PYQs with detailed explanations',
    'Topic-wise Mains PYQs with model answer frameworks',
    'Topic-wise Prelims MCQs with UPSC negative marking',
    'Topic-wise Mains answer practice prompts',
  ],
  Pro: [
    'Everything in Essential Plan (Topic PYQs & MCQs)',
    'Complete structured Study Materials & PDFs',
    'High-yield Quick Revision Notes & key facts',
    'Full Prelims & Mains Exam Simulators',
  ],
  Premium: [
    'Everything in Essential & Pro Scholar Plans',
    '24/7 AI Professor doubt-solving & Mains answer evaluation',
    'Weekly essay mock practice & structured feedback',
    'Officers Space elite community & live debates',
  ],
};

export const UpgradeRequiredModal: React.FC<UpgradeRequiredModalProps> = ({
  context,
  onClose,
  onUpgradeNow,
}) => {
  const [showCompare, setShowCompare] = useState(false);

  if (!context) return null;

  const reqTier = context.requiredPlan;
  const planLockedByAdmin = isPlanLocked(reqTier);
  const reqDisplay = context.requiredPlanDisplay || getPlanDisplayName(reqTier);
  const currTier = normalizePlanTier(context.currentPlan);
  const currDisplay = getPlanDisplayName(currTier);
  const planInfo = getPlanDetails(reqTier);
  const benefits =
    context.benefits && context.benefits.length > 0
      ? context.benefits
      : DEFAULT_BENEFITS[reqTier] || DEFAULT_BENEFITS.Pro;

  const accent =
    reqTier === 'Premium'
      ? {
          strip: 'from-amber-500 via-orange-500 to-amber-600',
          badge: 'bg-amber-50 text-amber-800 border-amber-200',
          iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
          cta: 'bg-amber-500 hover:bg-amber-600 text-slate-950',
        }
      : reqTier === 'Pro'
      ? {
          strip: 'from-sky-500 via-blue-600 to-indigo-600',
          badge: 'bg-sky-50 text-sky-800 border-sky-200',
          iconBg: 'bg-sky-50 text-sky-600 border-sky-200',
          cta: 'bg-blue-600 hover:bg-blue-700 text-white',
        }
      : {
          strip: 'from-blue-600 via-cyan-600 to-blue-700',
          badge: 'bg-blue-50 text-blue-800 border-blue-200',
          iconBg: 'bg-blue-50 text-blue-600 border-blue-200',
          cta: 'bg-blue-600 hover:bg-blue-700 text-white',
        };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
    >
      <div className="relative w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Top Accent Bar */}
        <div className={`h-2 w-full bg-gradient-to-r ${accent.strip}`} />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close upgrade modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-8 space-y-5">
          {/* Header */}
          <div className="flex items-start gap-4 pr-8">
            <div
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${accent.iconBg}`}
            >
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${accent.badge}`}
                >
                  <Sparkles className="w-3 h-3" />
                  {reqDisplay} Required
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {planInfo?.priceDisplay || ''} {planInfo?.period || ''}
                </span>
              </div>
              <h3
                id="upgrade-modal-title"
                className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight"
              >
                {planLockedByAdmin ? `${context.resourceLabel} is Locked` : `Unlock ${context.resourceLabel}`}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                {planLockedByAdmin
                  ? 'The feature is locked, will be updated soon.'
                  : context.message ||
                    `You are currently on the ${currDisplay}. Upgrade to the ${reqDisplay} to unlock ${context.resourceLabel} and accelerate your UPSC preparation.`}
              </p>
            </div>
          </div>

          {/* Benefits Box */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Included in {reqDisplay}
            </div>
            <ul className="space-y-2">
              {benefits.map((b, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Optional Inline Plan Comparison Matrix */}
          {showCompare && (
            <div className="rounded-2xl border border-slate-200 overflow-hidden text-xs">
              <div className="bg-slate-100 px-4 py-2 font-bold text-slate-700 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-600" />
                Cumulative Learning Access Matrix
              </div>
              <div className="divide-y divide-slate-100 bg-white">
                {[
                  { icon: History, label: 'Topic-wise Prelims & Mains PYQs', free: false, ess: true, pro: true, prem: true },
                  { icon: CheckSquare, label: 'Topic-wise Prelims & Mains MCQs', free: false, ess: true, pro: true, prem: true },
                  { icon: BookOpen, label: 'Complete Study Materials & PDFs', free: false, ess: false, pro: true, prem: true },
                  { icon: Zap, label: 'Quick Revision Notes', free: false, ess: false, pro: true, prem: true },
                  { icon: Sparkles, label: '24/7 AI Professor & Officers Space', free: false, ess: false, pro: false, prem: true },
                ].map((row, idx) => {
                  const RIcon = row.icon;
                  return (
                    <div key={idx} className="grid grid-cols-5 items-center px-3 py-2 gap-1">
                      <div className="col-span-2 flex items-center gap-1.5 font-medium text-slate-700 truncate">
                        <RIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{row.label}</span>
                      </div>
                      <div className="text-center font-semibold text-slate-400">{row.free ? '✓' : '—'}</div>
                      <div className="text-center font-semibold text-blue-600">{row.ess ? '✓' : '—'}</div>
                      <div className="text-center font-semibold text-emerald-600">
                        {row.pro ? (row.prem ? 'Pro / Prem' : '✓') : 'Prem'}
                      </div>
                    </div>
                  );
                })}
                <div className="grid grid-cols-5 px-3 py-1.5 bg-slate-50 text-[10px] font-bold text-slate-500 uppercase">
                  <div className="col-span-2">Resource</div>
                  <div className="text-center">Free</div>
                  <div className="text-center">Essential</div>
                  <div className="text-center">Pro / Officer</div>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          {planLockedByAdmin ? (
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
              <div className="w-full sm:flex-1 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold flex items-center justify-center gap-2">
                <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>The feature is locked, will be updated soon.</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowCompare((prev) => !prev)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                <span>{showCompare ? 'Hide Comparison' : 'Compare Plans'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onUpgradeNow();
                }}
                className={`w-full sm:flex-1 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-[0.98] ${accent.cta}`}
              >
                <span>Upgrade to {reqDisplay}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Instant activation · Cumulative access across all UPSC subjects</span>
          </div>
        </div>
      </div>
    </div>
  );
};
