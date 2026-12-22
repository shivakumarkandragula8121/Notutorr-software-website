import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Save,
  History,
  Plus,
  Trash2,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import { learningSpaceCmsService } from '../../../../services/learningSpaceCmsService';

const RESOURCE_CATEGORIES = [
  { key: 'video', label: 'A. Video Lectures' },
  { key: 'notes', label: 'B. Study Materials' },
  { key: 'revision-notes', label: 'C. Quick Revision Notes' },
  { key: 'pyqs', label: 'D. PYQs (Prelims & Mains)' },
  { key: 'mcqs', label: 'E. MCQs (Prelims & Mains)' },
];

const PLANS = [
  { id: 'Free', label: 'Free' },
  { id: 'Basic', label: 'Essential' },
  { id: 'Pro', label: 'Pro Scholar' },
  { id: 'Premium', label: 'Premium Officer' },
];

interface AccessPolicyManagerProps {
  chapters: any[];
  onNotify: (msg: string) => void;
}

export const AccessPolicyManager: React.FC<AccessPolicyManagerProps> = ({ chapters, onNotify }) => {
  const [policies, setPolicies] = useState<Record<string, string[]>>({
    video: ['Premium'],
    notes: ['Pro', 'Premium'],
    'revision-notes': ['Pro', 'Premium'],
    pyqs: ['Basic', 'Pro', 'Premium'],
    mcqs: ['Basic', 'Pro', 'Premium'],
  });
  const [history, setHistory] = useState<any[]>([]);
  const [overrides, setOverrides] = useState<any[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  // Override form
  const [ovType, setOvType] = useState('video');
  const [ovChapterId, setOvChapterId] = useState(chapters[0]?.id || '');
  const [ovPlans, setOvPlans] = useState<string[]>(['Free', 'Basic', 'Pro', 'Premium']);

  const load = async () => {
    try {
      const res = await learningSpaceCmsService.getAccessPolicies();
      if (res?.policies) setPolicies(res.policies);
      setHistory(res?.history || []);
      setOverrides(res?.overrides || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!ovChapterId && chapters.length > 0) setOvChapterId(chapters[0].id);
  }, [chapters, ovChapterId]);

  const togglePolicyPlan = (category: string, planId: string) => {
    setPolicies((prev) => {
      const curr = prev[category] || [];
      const next = curr.includes(planId)
        ? curr.filter((p) => p !== planId)
        : [...curr, planId];
      return { ...prev, [category]: next };
    });
  };

  const handleSavePolicy = async () => {
    setSaving(true);
    try {
      const res = await learningSpaceCmsService.saveAccessPolicies(policies);
      onNotify(`Access policy published (v${res.version}) and enforced on backend!`);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleAddOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ovChapterId) return;
    await learningSpaceCmsService.saveAccessOverride({
      resourceType: ovType,
      resourceId: ovChapterId,
      allowedPlans: ovPlans,
    });
    onNotify('Individual resource access override saved!');
    await load();
  };

  const handleDeleteOverride = async (id: string) => {
    await learningSpaceCmsService.deleteAccessOverride(id);
    onNotify('Override removed');
    await load();
  };

  return (
    <div className="space-y-6">
      {/* Global 5-Category Access Policy Matrix */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              Global Resource Access Policy Matrix
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select which subscription plans can access each resource category. Changes apply immediately to backend authorization.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{showPreview ? 'Hide Policy Preview' : 'Preview Policy'}</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSavePolicy}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Access Policy</span>
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {RESOURCE_CATEGORIES.map((cat) => (
            <div key={cat.key} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-800">{cat.label}</span>
              <div className="flex flex-wrap items-center gap-2">
                {PLANS.map((plan) => {
                  const checked = (policies[cat.key] || []).includes(plan.id);
                  return (
                    <label
                      key={plan.id}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                        checked
                          ? 'bg-blue-50 border-blue-300 text-blue-800'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePolicyPlan(cat.key, plan.id)}
                      />
                      <span>{plan.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {showPreview && (
          <div className="rounded-xl bg-slate-900 text-slate-100 p-4 text-xs space-y-2">
            <div className="font-bold text-sky-400">Policy Enforcement Preview</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {PLANS.map((pl) => {
                const unlocked = RESOURCE_CATEGORIES.filter((c) => (policies[c.key] || []).includes(pl.id));
                return (
                  <div key={pl.id} className="p-3 rounded-lg bg-slate-800 border border-slate-700 space-y-1">
                    <div className="font-bold text-white">{pl.label} Plan</div>
                    {unlocked.length === 0 ? (
                      <div className="text-slate-400">No paid resources unlocked</div>
                    ) : (
                      unlocked.map((u) => (
                        <div key={u.key} className="flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{u.label.replace(/^[A-E]\.\s*/, '')}</span>
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Individual Resource-Level Overrides */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Individual Resource Access Overrides</h3>
          <p className="text-xs text-slate-500">
            Overrides take precedence over global category policies (e.g., make a specific chapter video Free for demo).
          </p>

          <form onSubmit={handleAddOverride} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <select value={ovType} onChange={(e) => setOvType(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200">
                {RESOURCE_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
              </select>
              <select value={ovChapterId} onChange={(e) => setOvChapterId(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200">
                {chapters.map((c) => <option key={c.id} value={c.id}>Ch {c.chapter_number}: {c.title}</option>)}
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              {PLANS.map((p) => (
                <label key={p.id} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ovPlans.includes(p.id)}
                    onChange={() =>
                      setOvPlans((prev) =>
                        prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                      )
                    }
                  />
                  <span>{p.label}</span>
                </label>
              ))}
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              <span>Save Override</span>
            </button>
          </form>

          <div className="space-y-2 pt-2">
            {overrides.map((ov) => (
              <div key={ov.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-800">{ov.resource_type}</span>
                  <span className="text-slate-400 mx-1.5">·</span>
                  <span className="text-slate-600">{ov.resource_id}</span>
                  <div className="text-[11px] text-blue-700 font-semibold mt-0.5">
                    Allowed: {(ov.allowed_plans || []).join(', ')}
                  </div>
                </div>
                <button type="button" onClick={() => handleDeleteOverride(ov.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Policy Version History */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <History className="w-4 h-4 text-amber-600" />
            Policy Version History
          </h3>
          <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
            {history.length === 0 ? (
              <p className="text-slate-500">No policy changes recorded yet.</p>
            ) : (
              history.map((h) => (
                <div key={h.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between font-bold text-slate-800">
                    <span>Version {h.version}</span>
                    <span className="text-[11px] text-slate-500">{new Date(h.created_at).toLocaleString()}</span>
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">Updated by {h.updated_by}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
