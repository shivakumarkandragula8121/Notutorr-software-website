import React, { useEffect, useState } from 'react';
import { AdminPlanTier } from '../../../types/admin';
import { adminService, ADMIN_SAVE_STATE_EVENT } from '../../../services/adminService';
import { apiClient } from '../../../services/apiClient';
import { paymentService } from '../../../services/paymentService';
import { AdminRichTextEditor } from '../components/AdminRichTextEditor';
import { PRICING_TIERS } from '../../../website/data/websiteContent';
import {
  featuresListToHtml,
  htmlToFeatureItems,
  htmlToPlainFeatures,
  plainTextLinesToHtml,
} from '../../../utils/pricingFeatures';
import {
  CreditCard,
  Check,
  Save,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  ClipboardPaste,
  RotateCcw,
  Percent,
} from 'lucide-react';

function getDefaultHtmlForPlan(planId: AdminPlanTier['id'], fallbackFeatures: string[]): string {
  const idxMap: Record<AdminPlanTier['id'], number> = { free: 0, basic: 1, pro: 2, premium: 3 };
  const src = PRICING_TIERS[idxMap[planId]];
  return featuresListToHtml(src?.features || fallbackFeatures);
}

function calcAnnual(monthlyPrice: number, discountPct: number): number {
  if (monthlyPrice <= 0) return 0;
  return Math.max(1, Math.round(monthlyPrice * 12 * (1 - discountPct / 100)));
}

export const SubscriptionsAdminPage: React.FC = () => {
  const [plans, setPlans] = useState<AdminPlanTier[]>(() => adminService.getConfig().plans);
  const [annualDiscountPercent, setAnnualDiscountPercent] = useState<number>(
    () => adminService.getConfig().annualDiscountPercent ?? 20
  );
  const [editingPlanId, setEditingPlanId] = useState<AdminPlanTier['id']>('basic');
  const [saving, setSaving] = useState(false);
  const [loadingServer, setLoadingServer] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedTierKey, setCopiedTierKey] = useState<string | null>(null);
  const [gatewayStatus, setGatewayStatus] = useState<{ mode: 'razorpay' | 'test'; keyIdConfigured: boolean } | null>(null);

  const loadFromServer = async () => {
    setLoadingServer(true);
    try {
      const res = await apiClient.get<{
        success: boolean;
        plans: AdminPlanTier[];
        annualDiscountPercent: number;
      }>('/subscriptions/plans');
      if (res?.success && Array.isArray(res.plans) && res.plans.length > 0) {
        setPlans(res.plans);
        if (typeof res.annualDiscountPercent === 'number') {
          setAnnualDiscountPercent(res.annualDiscountPercent);
        }
        const cfg = adminService.getConfig();
        adminService.saveConfig(
          {
            ...cfg,
            plans: res.plans,
            annualDiscountPercent: res.annualDiscountPercent ?? cfg.annualDiscountPercent ?? 20,
          },
          true
        );
      }
    } catch {
      // keep hydrated local cache if server temporarily unreachable
    } finally {
      setLoadingServer(false);
    }
  };

  useEffect(() => {
    loadFromServer();
    paymentService.getConfig().then(setGatewayStatus).catch(() => {});
  }, []);

  const currentPlan = plans.find((p) => p.id === editingPlanId) || plans[0];

  const updateCurrentPlanField = (patch: Partial<AdminPlanTier>) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === currentPlan.id ? { ...p, ...patch } : p))
    );
  };

  const handleMonthlyPriceChange = (rawVal: number) => {
    const safeMonthly = Math.max(0, Number.isNaN(rawVal) ? 0 : Math.round(rawVal));
    updateCurrentPlanField({
      monthlyPrice: safeMonthly,
      annualPrice: calcAnnual(safeMonthly, annualDiscountPercent),
    });
  };

  const handleDiscountChange = (rawPct: number) => {
    const safePct = Math.min(80, Math.max(0, Number.isNaN(rawPct) ? 0 : Math.round(rawPct)));
    setAnnualDiscountPercent(safePct);
    setPlans((prev) =>
      prev.map((p) => ({
        ...p,
        annualPrice: calcAnnual(p.monthlyPrice, safePct),
      }))
    );
  };

  const editorHtml =
    currentPlan.featuresHtml ||
    featuresListToHtml(currentPlan.features || []);
  const liveFeatureCount = htmlToFeatureItems(editorHtml).length;

  const handleRichFeaturesChange = (nextHtml: string) => {
    const plainLines = htmlToPlainFeatures(nextHtml);
    updateCurrentPlanField({
      featuresHtml: nextHtml,
      features: plainLines,
    });
  };

  const handleCopyFeatures = async () => {
    const plainText = htmlToPlainFeatures(editorHtml).join('\n');
    try {
      await navigator.clipboard.writeText(plainText);
      setCopiedTierKey(currentPlan.id);
      setTimeout(() => setCopiedTierKey(null), 2000);
    } catch {
      setSaveToast('Select inside the editor and press Ctrl+C to copy features.');
      setTimeout(() => setSaveToast(null), 2500);
    }
  };

  const handlePasteFeatures = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      if (!clipboardText.trim()) {
        setErrorMsg('Clipboard is empty. Copy some text first, then paste.');
        return;
      }
      handleRichFeaturesChange(plainTextLinesToHtml(clipboardText));
      setErrorMsg(null);
      setSaveToast('Pasted clipboard lines into features editor ✓');
      setTimeout(() => setSaveToast(null), 2500);
    } catch {
      setErrorMsg('Browser blocked clipboard read — click inside the editor and press Ctrl+V to paste.');
    }
  };

  const handleResetFeatures = () => {
    const idxMap: Record<AdminPlanTier['id'], number> = { free: 0, basic: 1, pro: 2, premium: 3 };
    const src = PRICING_TIERS[idxMap[currentPlan.id]];
    if (!src) return;
    updateCurrentPlanField({
      name: src.name,
      badge: src.badge,
      tagline: src.tagline,
      includesPrefix: src.includesPrefix,
      features: [...src.features],
      featuresHtml: getDefaultHtmlForPlan(currentPlan.id, src.features),
    });
    setSaveToast(`Restored defaults for ${src.name}. Click Save & Publish to apply live.`);
    setTimeout(() => setSaveToast(null), 3000);
  };

  const persistUnifiedPlans = async (nextPlans: AdminPlanTier[], nextDiscount: number, msg: string) => {
    setSaving(true);
    setErrorMsg(null);
    window.dispatchEvent(
      new CustomEvent(ADMIN_SAVE_STATE_EVENT, {
        detail: { state: 'saving', message: 'Syncing plans across Website, Software & Razorpay...' },
      })
    );
    try {
      const res = await apiClient.put<{
        success: boolean;
        plans?: AdminPlanTier[];
        annualDiscountPercent?: number;
        pricing?: Record<string, any>;
        message?: string;
      }>('/subscriptions/plans', {
        plans: nextPlans,
        annualDiscountPercent: nextDiscount,
      });

      if (!res?.success) {
        throw new Error(res?.message || 'Failed to save subscription plans.');
      }

      const authoritativePlans = Array.isArray(res.plans) ? res.plans : nextPlans;
      const authoritativeDiscount =
        typeof res.annualDiscountPercent === 'number' ? res.annualDiscountPercent : nextDiscount;

      setPlans(authoritativePlans);
      setAnnualDiscountPercent(authoritativeDiscount);

      const cfg = adminService.getConfig();
      adminService.saveConfig(
        {
          ...cfg,
          plans: authoritativePlans,
          annualDiscountPercent: authoritativeDiscount,
        },
        true
      );

      if (res.pricing) {
        try {
          const cachedWeb = JSON.parse(localStorage.getItem('notutorr_website_config') || '{}');
          localStorage.setItem(
            'notutorr_website_config',
            JSON.stringify({ ...cachedWeb, pricing: res.pricing })
          );
          window.dispatchEvent(new CustomEvent('notutorr:website_updated', { detail: res.pricing }));
        } catch {
          // ignore localStorage sync errors
        }
      }

      window.dispatchEvent(
        new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state: 'saved', message: msg } })
      );
      setSaveToast(msg);
      setTimeout(() => setSaveToast(null), 3000);
    } catch (err: any) {
      const errText = err?.message || 'Failed to publish subscription plans to server.';
      setErrorMsg(errText);
      window.dispatchEvent(
        new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state: 'error', message: errText } })
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistUnifiedPlans(
      plans,
      annualDiscountPercent,
      'Plans published live to Website, Study Space & Razorpay Gateway ✓'
    );
  };

  const handleToggleLock = async (planId: AdminPlanTier['id'], currentlyLocked?: boolean) => {
    const nextPlans = plans.map((p) => (p.id === planId ? { ...p, isLocked: !currentlyLocked } : p));
    setPlans(nextPlans);
    await persistUnifiedPlans(
      nextPlans,
      annualDiscountPercent,
      !currentlyLocked ? 'Plan tier locked across Study Space.' : 'Plan tier unlocked across Study Space.'
    );
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">💳</span>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">
              Subscription Plans &amp; Pricing Management
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Single unified control center — every update syncs immediately to the Website, Study Space Software, and Razorpay Payment Gateway.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={loadFromServer}
            disabled={loadingServer}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingServer ? 'animate-spin' : ''}`} />
            <span>Sync Live</span>
          </button>

          {gatewayStatus && (
            <div
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 shrink-0 ${
                gatewayStatus.mode === 'razorpay'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {gatewayStatus.mode === 'razorpay' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              )}
              <span>{gatewayStatus.mode === 'razorpay' ? 'Razorpay Gateway Connected' : 'Razorpay Sandbox Mode'}</span>
            </div>
          )}
        </div>
      </div>

      {/* Gateway & Annual Discount Bar */}
      <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/80 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="space-y-0.5">
          <div className="font-bold text-slate-800 flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5 text-blue-600" />
            Razorpay Checkout &amp; Webhook Status
          </div>
          <p className="text-slate-600">
            {gatewayStatus?.mode === 'razorpay'
              ? 'Server-side Razorpay keys (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are active. Every price saved here applies live to Website & Study Space checkout.'
              : 'Set RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and RAZORPAY_WEBHOOK_SECRET in server environment variables to enable live checkout.'}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap shrink-0">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
            <Percent className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-semibold text-slate-700">Annual Discount:</span>
            <input
              type="number"
              min={0}
              max={80}
              value={annualDiscountPercent}
              onChange={(e) => handleDiscountChange(Number(e.target.value))}
              className="w-14 px-2 py-0.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-blue-700 text-center outline-none focus:border-blue-500"
            />
            <span className="text-slate-500 font-semibold">%</span>
          </div>
          <div className="text-[11px] font-mono bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700">
            Webhook: /api/payments/webhook
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 4 Plan Tabs with Live Price Summary & Lock/Unlock Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {plans.map((p) => {
          const isSelected = p.id === currentPlan.id;
          const locked = Boolean(p.isLocked);
          const annualPerMo = p.monthlyPrice === 0 ? 0 : Math.round((p.annualPrice || 0) / 12);
          return (
            <div
              key={p.id}
              onClick={() => setEditingPlanId(p.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                locked
                  ? isSelected
                    ? 'border-rose-500 bg-rose-50/70 shadow-xs ring-2 ring-rose-200'
                    : 'border-rose-200 bg-rose-50/40 hover:bg-rose-50/70'
                  : isSelected
                  ? 'border-[#2563EB] bg-blue-50/70 shadow-xs ring-2 ring-blue-200'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1.5 mb-1">
                  <span className="font-bold text-xs text-slate-900 truncate">{p.name}</span>
                  {locked ? (
                    <span className="text-[9px] font-black px-1.5 py-0.5 bg-rose-600 text-white rounded-md shrink-0">
                      LOCKED
                    </span>
                  ) : (
                    p.badge && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 bg-blue-600 text-white rounded-md shrink-0">
                        {p.badge}
                      </span>
                    )
                  )}
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-lg font-extrabold text-[#0F172A]">
                    {p.monthlyPrice === 0 ? 'Free' : `₹${p.monthlyPrice}`}
                  </span>
                  <span className="text-[10px] font-normal text-slate-400">
                    {p.monthlyPrice === 0 ? '/ forever' : '/mo'}
                  </span>
                </div>
                <div className="text-[10px] font-semibold text-teal-700 mt-0.5">
                  {p.monthlyPrice === 0 ? 'Annual: Free' : `Annual: ₹${p.annualPrice}/yr (₹${annualPerMo}/mo)`}
                </div>
                <p className="text-[10px] text-slate-500 line-clamp-1 mt-1">{p.tagline}</p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleLock(p.id, locked);
                }}
                className={`w-full py-1.5 px-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  locked
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                    : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                }`}
              >
                {locked ? (
                  <>
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Unlock Plan</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Lock Plan</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Unified Editor Form for Selected Plan */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                Editing: {currentPlan.name}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                {liveFeatureCount} features
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Updates sync atomically to Website pricing cards, Study Space upgrade modals, and Razorpay orders
            </p>
          </div>
          <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Single Unified Source
          </span>
        </div>

        <form onSubmit={handleSavePlan} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Plan Title / Display Name
              </label>
              <input
                type="text"
                value={currentPlan.name}
                onChange={(e) => updateCurrentPlanField({ name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] font-bold text-slate-900"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Monthly Price (₹ INR)
              </label>
              <input
                type="number"
                value={currentPlan.monthlyPrice}
                onChange={(e) => handleMonthlyPriceChange(Number(e.target.value))}
                min={0}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] font-bold text-base text-slate-900"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Annual Total (₹ INR · {annualDiscountPercent}% off auto)
              </label>
              <input
                type="number"
                value={currentPlan.annualPrice}
                onChange={(e) =>
                  updateCurrentPlanField({
                    annualPrice:
                      currentPlan.monthlyPrice === 0
                        ? 0
                        : Math.max(0, Math.round(Number(e.target.value) || 0)),
                  })
                }
                min={0}
                disabled={currentPlan.monthlyPrice === 0}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] font-bold text-base text-slate-900 disabled:bg-slate-50 disabled:text-slate-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Plan Tagline / Subtitle</label>
              <input
                type="text"
                value={currentPlan.tagline || ''}
                onChange={(e) => updateCurrentPlanField({ tagline: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] text-slate-800"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Promotional Badge Tag (Optional)</label>
              <input
                type="text"
                value={currentPlan.badge || ''}
                onChange={(e) => updateCurrentPlanField({ badge: e.target.value })}
                placeholder="e.g. Most Popular"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Includes Header Line (Optional, shown above feature checklist)
            </label>
            <input
              type="text"
              value={currentPlan.includesPrefix || ''}
              onChange={(e) => updateCurrentPlanField({ includesPrefix: e.target.value })}
              placeholder="e.g. Everything included in the Free Plan, plus:"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] text-blue-700 font-medium"
            />
          </div>

          {/* Rich Text Feature Editor + Copy / Paste / Reset Controls */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-700">
                Included Features Editor (Supports Bold, Lists, Copy &amp; Paste)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyFeatures}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  {copiedTierKey === currentPlan.id ? 'Copied ✓' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={handlePasteFeatures}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
                >
                  <ClipboardPaste className="w-3 h-3" />
                  Paste
                </button>
                <button
                  type="button"
                  onClick={handleResetFeatures}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-rose-50 border border-slate-200 text-[11px] font-semibold text-slate-600 hover:text-rose-700 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset Defaults
                </button>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden bg-[#0F172A] p-3">
              <AdminRichTextEditor
                value={editorHtml}
                onChange={handleRichFeaturesChange}
                placeholder="Write or paste feature bullet points here..."
                minHeight={220}
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-800">
                Examination Workspace Entitlements (Included with {currentPlan.name})
              </span>
              <span className="text-[11px] text-slate-500">
                Applies across UPSC, APPSC Group I, TGPSC Group I &amp; Combined Preparation
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {(
                [
                  { id: 'UPSC_CSE', label: 'UPSC Civil Services' },
                  { id: 'APPSC_GROUP_1', label: 'APPSC Group I' },
                  { id: 'TGPSC_GROUP_1', label: 'TGPSC Group I' },
                  { id: 'COMBINED', label: 'Combined Preparation Mode' },
                ] as const
              ).map((ex) => {
                const defaultAll = ['UPSC_CSE', 'APPSC_GROUP_1', 'TGPSC_GROUP_1', 'COMBINED'] as const;
                const activeList = currentPlan.allowedExams && currentPlan.allowedExams.length > 0
                  ? currentPlan.allowedExams
                  : [...defaultAll];
                const checked = activeList.includes(ex.id);
                return (
                  <label
                    key={ex.id}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all ${
                      checked
                        ? 'bg-blue-50 border-blue-300 text-blue-800'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? Array.from(new Set([...activeList, ex.id]))
                          : activeList.filter((item) => item !== ex.id);
                        updateCurrentPlanField({
                          allowedExams: next.length > 0 ? next : ['UPSC_CSE'],
                        });
                      }}
                      className="accent-[#2563EB]"
                    />
                    <span>{ex.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Publishing...' : 'Save & Publish Across Website, Software & Gateway'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Toast */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{saveToast}</span>
        </div>
      )}
    </div>
  );
};
