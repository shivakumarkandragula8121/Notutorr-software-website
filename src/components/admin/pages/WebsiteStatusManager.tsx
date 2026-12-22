import React, { useEffect, useState } from 'react';
import {
  Globe,
  Clock,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  X,
} from 'lucide-react';
import { ADMIN_TOKEN_KEY, getApiBase } from '../../../services/apiClient';
import { ADMIN_SAVE_STATE_EVENT } from '../../../services/adminService';

export type WebsiteOperatingStatus = 'live' | 'coming_soon' | 'maintenance';

interface WebsiteStatusManagerProps {
  onStatusChanged?: (status: WebsiteOperatingStatus) => void;
}

function getAuthHeaders(withJson = true): Record<string, string> {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem(ADMIN_TOKEN_KEY) : null;
  const adminRole =
    typeof window !== 'undefined'
      ? window.localStorage.getItem('notutorr_admin_role') || 'Super Admin'
      : 'Super Admin';
  return {
    ...(withJson ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    'X-Admin-Role': adminRole,
  };
}

const STATUS_OPTIONS: {
  id: WebsiteOperatingStatus;
  title: string;
  badge: string;
  description: string;
  visitorNotice: string;
  icon: React.ReactNode;
  accentClass: string;
  badgeClass: string;
  ringClass: string;
}[] = [
  {
    id: 'live',
    title: 'Live Website',
    badge: 'LIVE',
    description:
      'Make the entire public Notutorr website accessible to everyone. All pages, registration, login, and services operate normally.',
    visitorNotice: 'All visitors will be able to access the full public Notutorr website.',
    icon: <Globe className="w-6 h-6 text-emerald-400" />,
    accentClass: 'bg-emerald-500/15 border-emerald-500/30',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    ringClass: 'border-emerald-500 ring-1 ring-emerald-500/40 bg-emerald-950/15',
  },
  {
    id: 'coming_soon',
    title: 'Coming Soon',
    badge: 'COMING SOON',
    description:
      'Hide the public-facing website from visitors and display the Coming Soon landing page. Authorised administrators can still preview the live site.',
    visitorNotice:
      'Public visitors (including direct URLs) will see the Coming Soon page with noindex headers. Admin login & preview remain active.',
    icon: <Clock className="w-6 h-6 text-[#38BDF8]" />,
    accentClass: 'bg-[#1677F8]/15 border-[#38BDF8]/30',
    badgeClass: 'bg-[#1677F8]/15 text-[#38BDF8] border-[#38BDF8]/30',
    ringClass: 'border-[#1677F8] ring-1 ring-[#1677F8]/40 bg-[#1677F8]/10',
  },
  {
    id: 'maintenance',
    title: 'Maintenance Mode',
    badge: 'MAINTENANCE',
    description:
      'Hide the public-facing website and display the scheduled maintenance notice. Administrator login, dashboard, and website preview remain accessible.',
    visitorNotice:
      'Public visitors (including direct URLs) will see the Scheduled Maintenance page (HTTP 503 + noindex). Admin login & preview remain active.',
    icon: <Wrench className="w-6 h-6 text-amber-400" />,
    accentClass: 'bg-amber-500/15 border-amber-500/30',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    ringClass: 'border-amber-500 ring-1 ring-amber-500/40 bg-amber-950/15',
  },
];

export const WebsiteStatusManager: React.FC<WebsiteStatusManagerProps> = ({ onStatusChanged }) => {
  const [activeStatus, setActiveStatus] = useState<WebsiteOperatingStatus>('live');
  const [selectedStatus, setSelectedStatus] = useState<WebsiteOperatingStatus>('live');
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [updatedBy, setUpdatedBy] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBase()}/website/status`, {
        cache: 'no-store',
        credentials: 'include',
      });
      const json = await res.json();
      if (res.ok && json.success && json.status) {
        setActiveStatus(json.status);
        setSelectedStatus(json.status);
        setUpdatedAt(json.updatedAt || null);
        setUpdatedBy(json.updatedBy || null);
      } else {
        setError(json.message || 'Unable to load website status.');
      }
    } catch {
      setError('Unable to reach backend server to read website status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const activeMeta = STATUS_OPTIONS.find((s) => s.id === activeStatus) || STATUS_OPTIONS[0];
  const selectedMeta = STATUS_OPTIONS.find((s) => s.id === selectedStatus) || STATUS_OPTIONS[0];
  const hasPendingChange = selectedStatus !== activeStatus;

  const handleApplyStatus = async () => {
    setSaving(true);
    setError(null);
    setToast(null);
    window.dispatchEvent(
      new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state: 'saving', message: 'Updating website live status...' } })
    );
    try {
      const res = await fetch(`${getApiBase()}/website/status`, {
        method: 'PUT',
        headers: getAuthHeaders(true),
        credentials: 'include',
        body: JSON.stringify({ status: selectedStatus }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to update website status.');
      }
      setActiveStatus(json.status);
      setSelectedStatus(json.status);
      setUpdatedAt(json.updatedAt || new Date().toISOString());
      setUpdatedBy(json.updatedBy || 'admin');
      setConfirmOpen(false);
      onStatusChanged?.(json.status);
      const label = STATUS_OPTIONS.find((s) => s.id === json.status)?.title || json.status;
      setToast(`Website status updated to "${label}" and saved to server ✓`);
      window.dispatchEvent(
        new CustomEvent(ADMIN_SAVE_STATE_EVENT, {
          detail: { state: 'saved', message: `Website status saved: ${label} ✓` },
        })
      );
      setTimeout(() => setToast(null), 5000);
    } catch (err: any) {
      setConfirmOpen(false);
      const msg = err?.message || 'Unable to update website status.';
      setError(msg);
      window.dispatchEvent(
        new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state: 'error', message: msg } })
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Currently Active Status Banner */}
      <div className="p-6 rounded-2xl bg-[#141B26] border border-[#1F2C3F] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${activeMeta.accentClass}`}>
            {activeMeta.icon}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A6B1C2]">
                Currently Active Website Status
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${activeMeta.badgeClass}`}>
                {activeMeta.badge}
              </span>
            </div>
            <h2 className="text-lg font-bold font-figtree text-[#F4F7FC] mt-1">{activeMeta.title}</h2>
            <p className="text-xs text-[#A6B1C2] mt-0.5">{activeMeta.visitorNotice}</p>
            {updatedAt && (
              <p className="text-[11px] text-[#778397] mt-1.5">
                Last updated {new Date(updatedAt).toLocaleString()}
                {updatedBy ? ` by ${updatedBy}` : ''}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={fetchStatus}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-[#101319] hover:bg-[#1A2434] border border-[#1F2C3F] text-[#A6B1C2] hover:text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-[#1677F8]/15 hover:bg-[#1677F8]/25 border border-[#1677F8]/30 text-[#38BDF8] text-xs font-semibold flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Preview Live Website
          </a>
        </div>
      </div>

      {/* Confirmation / Error Notifications */}
      {toast && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Three Selectable Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {STATUS_OPTIONS.map((option) => {
          const isCurrent = activeStatus === option.id;
          const isSelected = selectedStatus === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setSelectedStatus(option.id)}
              className={`text-left p-6 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-5 ${
                isSelected
                  ? option.ringClass
                  : 'bg-[#141B26] border-[#1F2C3F] hover:border-[#324663]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${option.accentClass}`}>
                    {option.icon}
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    {isCurrent && (
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${option.badgeClass}`}>
                        Currently Active
                      </span>
                    )}
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        isSelected ? 'border-[#38BDF8]' : 'border-[#324663]'
                      }`}
                    >
                      {isSelected && <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />}
                    </span>
                  </div>
                </div>

                <h3 className="text-base font-bold font-figtree text-[#F4F7FC]">{option.title}</h3>
                <p className="text-xs text-[#A6B1C2] leading-relaxed mt-2">{option.description}</p>
              </div>

              <div className="pt-3 border-t border-[#1F2C3F]/70 flex items-center justify-between text-[11px]">
                <span className="text-[#778397] font-mono">{option.badge}</span>
                <span className={isSelected ? 'text-[#38BDF8] font-semibold' : 'text-[#778397]'}>
                  {isSelected ? 'Selected' : 'Select mode'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Security Notice & Save / Apply Bar */}
      <div className="p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#38BDF8] shrink-0 mt-0.5" />
          <p className="text-xs text-[#A6B1C2] leading-relaxed">
            Status changes take effect immediately on the server without redeployment. In{' '}
            <strong className="text-[#F4F7FC]">Coming Soon</strong> or{' '}
            <strong className="text-[#F4F7FC]">Maintenance Mode</strong>, all public URLs return HTTP 503 with{' '}
            <code className="text-[#38BDF8]">noindex</code> headers while signed-in administrators keep full dashboard and website preview access.
          </p>
        </div>

        <button
          type="button"
          disabled={!hasPendingChange || saving}
          onClick={() => setConfirmOpen(true)}
          className="shrink-0 px-6 py-3 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg shadow-[#1677F8]/20 transition-all cursor-pointer"
        >
          {saving ? 'Applying Status...' : 'SAVE / APPLY STATUS'}
        </button>
      </div>

      {/* Confirmation Dialog */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !saving && setConfirmOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${selectedMeta.accentClass}`}>
                  {selectedMeta.icon}
                </div>
                <div>
                  <h3 className="text-base font-bold font-figtree text-[#F4F7FC]">
                    Confirm Website Status Change
                  </h3>
                  <p className="text-[11px] text-[#778397]">
                    {activeMeta.title} → {selectedMeta.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmOpen(false)}
                className="text-[#778397] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0D131D] border border-[#1F2C3F] text-xs text-[#A6B1C2] leading-relaxed">
              {selectedMeta.visitorNotice}
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#101319] hover:bg-[#1A2434] border border-[#1F2C3F] text-xs font-semibold text-[#A6B1C2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleApplyStatus}
                className="px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold shadow-lg shadow-[#1677F8]/20 cursor-pointer"
              >
                {saving ? 'Applying...' : `Confirm ${selectedMeta.title}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
