import React, { useState } from 'react';
import { AdminPlanTier } from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import {
  CreditCard,
  Check,
  Save,
  Tag,
  Shield,
  Percent,
  Sparkles,
} from 'lucide-react';

export const SubscriptionsAdminPage: React.FC = () => {
  const [plans, setPlans] = useState<AdminPlanTier[]>(() => adminService.getConfig().plans);
  const [editingPlanId, setEditingPlanId] = useState<string>('basic');
  const [saveToast, setSaveToast] = useState(false);

  // Edit fields
  const currentPlan = plans.find((p) => p.id === editingPlanId) || plans[0];
  const [monthlyPrice, setMonthlyPrice] = useState(currentPlan.monthlyPrice);
  const [annualPrice, setAnnualPrice] = useState(currentPlan.annualPrice);
  const [tagline, setTagline] = useState(currentPlan.tagline);
  const [badge, setBadge] = useState(currentPlan.badge || '');
  const [featuresText, setFeaturesText] = useState(currentPlan.features.join('\n'));

  // Switch active plan in tab
  const handleSelectPlan = (id: string) => {
    setEditingPlanId(id);
    const p = plans.find((pl) => pl.id === id);
    if (p) {
      setMonthlyPrice(p.monthlyPrice);
      setAnnualPrice(p.annualPrice);
      setTagline(p.tagline);
      setBadge(p.badge || '');
      setFeaturesText(p.features.join('\n'));
    }
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedFeatures = featuresText.split('\n').map((f) => f.trim()).filter(Boolean);

    adminService.updatePlan(editingPlanId, {
      monthlyPrice: Number(monthlyPrice),
      annualPrice: Number(annualPrice),
      tagline: tagline.trim(),
      badge: badge.trim() || undefined,
      features: updatedFeatures,
    });

    setPlans(adminService.getConfig().plans);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">💳</span>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">Subscription Plans & Gatekeeper</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Configure pricing, feature inclusions, and lock gates for Free, Basic (₹99), Pro (₹249), and Premium (₹499) tiers.
          </p>
        </div>
      </div>

      {/* 4 Plan Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {plans.map((p) => {
          const isSelected = p.id === editingPlanId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectPlan(p.id)}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#2563EB] bg-blue-50/70 shadow-xs ring-2 ring-blue-200'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-slate-900">{p.name}</span>
                {p.badge && (
                  <span className="text-[9px] font-bold px-1.5 py-0.2 bg-blue-600 text-white rounded-md">
                    {p.badge}
                  </span>
                )}
              </div>
              <div className="text-base font-extrabold text-[#0F172A]">
                {p.monthlyPrice === 0 ? 'Free' : `₹${p.monthlyPrice}`}
                <span className="text-[10px] font-normal text-slate-400">/mo</span>
              </div>
              <p className="text-[10px] text-slate-400 line-clamp-1 mt-1">{p.tagline}</p>
            </button>
          );
        })}
      </div>

      {/* Editor Form for Selected Plan */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Editing: {currentPlan.name} Settings
            </h2>
            <p className="text-[11px] text-slate-400">All updates immediately sync to student upgrade modals and paywalls</p>
          </div>
          <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Real-time Sync
          </span>
        </div>

        <form onSubmit={handleSavePlan} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Monthly Price (₹ INR)
              </label>
              <input
                type="number"
                value={monthlyPrice}
                onChange={(e) => setMonthlyPrice(Number(e.target.value))}
                min={0}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] font-bold text-base text-slate-900"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Annual Price (₹ INR - Discounted)
              </label>
              <input
                type="number"
                value={annualPrice}
                onChange={(e) => setAnnualPrice(Number(e.target.value))}
                min={0}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] font-bold text-base text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Plan Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Promotional Badge Tag (Optional)</label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="e.g. MOST POPULAR"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Included Features (One line per feature checklist item)
            </label>
            <textarea
              rows={5}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] leading-relaxed font-mono"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save & Publish Plan Pricing</span>
            </button>
          </div>
        </form>
      </div>

      {/* Toast */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Subscription plan settings updated platform-wide!</span>
        </div>
      )}
    </div>
  );
};
