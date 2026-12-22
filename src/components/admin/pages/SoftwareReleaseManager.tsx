import React, { useState, useEffect, useRef } from 'react';
import {
  Monitor,
  Apple,
  Upload,
  Clock,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Copy,
  Check,
  Download,
  ShieldCheck,
  Archive,
  Radio,
  History,
  FileCode2,
  X,
  Loader2,
  Sparkles,
  ExternalLink,
  Save,
  ShieldAlert,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { getApiBase, ADMIN_TOKEN_KEY } from '../../../services/apiClient';
import type { PlatformReleaseStatus } from '../../../website/context/WebsiteConfigContext';

interface PlatformSummary {
  status: PlatformReleaseStatus;
  available: boolean;
  version: string;
  releaseDate: string;
  releaseNotes: string;
  filename: string;
  size: string;
  sha256: string;
  externalUrl: string;
  uploadedAt: string;
  publishedAt: string;
  downloadUrl: string | null;
}

interface ReleaseRecord {
  id: string;
  platform: 'windows' | 'macos';
  version: string;
  filename: string;
  storedFilename: string;
  size: string;
  sha256: string;
  releaseNotes: string;
  releaseDate: string;
  uploadedAt: string;
  publishedAt?: string;
  status: 'draft' | 'live' | 'archived';
  externalUrl?: string;
  uploadedBy?: string;
}

interface ActivityLogItem {
  id: string;
  action: 'upload_draft' | 'publish' | 'coming_soon' | 'remove' | 'restore' | 'delete_permanent' | 'sync';
  platform: 'windows' | 'macos';
  version: string;
  filename: string;
  actor: string;
  details: string;
  timestamp: string;
}

interface ReleasesDashboardData {
  platforms: {
    windows: PlatformSummary;
    macos: PlatformSummary;
  };
  releases: ReleaseRecord[];
  activityLogs: ActivityLogItem[];
  summary: {
    liveCount: number;
    comingSoonCount: number;
    archivedCount: number;
    draftCount: number;
  };
  sync?: {
    syncRevision: string | null;
    lastSyncedAt: string | null;
    note: string;
  };
  forceUpdate?: {
    enabled: boolean;
    minRequiredVersion: string;
    currentVersion: string;
    releaseDate?: string;
    message: string;
  };
  feedback?: Array<{
    id: string;
    candidateName: string;
    candidateEmail: string;
    appVersion: string;
    osPlatform: string;
    category: string;
    severity: string;
    title: string;
    description: string;
    submittedAt: string;
    status: string;
  }>;
}

interface SoftwareReleaseManagerProps {
  onParentRefresh?: () => void;
}

function formatDateDisplay(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatDateTimeDisplay(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatBytesToMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function computeFileSha256(file: File): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle && file.size <= 300 * 1024 * 1024) {
    const buffer = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  }
  return '';
}

function getAuthHeaders(): Record<string, string> {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem(ADMIN_TOKEN_KEY) : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const SoftwareReleaseManager: React.FC<SoftwareReleaseManagerProps> = ({
  onParentRefresh,
}) => {
  const [data, setData] = useState<ReleasesDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Release history & activity view
  const [historyFilter, setHistoryFilter] = useState<'all' | 'windows' | 'macos'>('all');
  const [activeSubTab, setActiveSubTab] = useState<'history' | 'activity' | 'feedback'>('history');

  // Upload New Version modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadPlatform, setUploadPlatform] = useState<'windows' | 'macos'>('windows');
  const [uploadVersion, setUploadVersion] = useState('2.5.0');
  const [uploadReleaseDate, setUploadReleaseDate] = useState(() =>
    new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  );
  const [uploadReleaseNotes, setUploadReleaseNotes] = useState('');
  const [forceUpdateOnPublish, setForceUpdateOnPublish] = useState(true);
  const [forceUpdateMessageDraft, setForceUpdateMessageDraft] = useState('');
  const [forceUpdateReleaseDateDraft, setForceUpdateReleaseDateDraft] = useState('');
  const [togglingForce, setTogglingForce] = useState(false);
  const [syncingApps, setSyncingApps] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [detectedSize, setDetectedSize] = useState('');
  const [detectedSha256, setDetectedSha256] = useState('');
  const [hashingFile, setHashingFile] = useState(false);
  const [uploadingMode, setUploadingMode] = useState<'publish' | 'draft' | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const modalFileRef = useRef<HTMLInputElement | null>(null);

  // Confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    type: 'coming_soon' | 'remove' | 'restore' | 'delete_permanent';
    platform?: 'windows' | 'macos';
    release?: ReleaseRecord;
    title: string;
    message: string;
    confirmLabel: string;
    destructive?: boolean;
  } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Editable platform metadata state for Save Changes
  const [winDraftMeta, setWinDraftMeta] = useState({ version: '', releaseDate: '', externalUrl: '' });
  const [macDraftMeta, setMacDraftMeta] = useState({ version: '', releaseDate: '', externalUrl: '' });
  const [savingChanges, setSavingChanges] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const fetchReleases = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBase()}/website/releases`, {
        headers: getAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to load release management data.');
      }
      setData(json.data);
      const w = json.data?.platforms?.windows;
      const m = json.data?.platforms?.macos;
      if (w) {
        setWinDraftMeta({
          version: w.version || '2.5.0',
          releaseDate: w.releaseDate || '',
          externalUrl: w.externalUrl || '',
        });
      }
      if (m) {
        setMacDraftMeta({
          version: m.version || '2.5.0',
          releaseDate: m.releaseDate || '',
          externalUrl: m.externalUrl || '',
        });
      }
      if (json.data?.forceUpdate?.message) {
        setForceUpdateMessageDraft(json.data.forceUpdate.message);
      }
      setForceUpdateReleaseDateDraft(
        json.data?.forceUpdate?.releaseDate || w?.releaseDate || m?.releaseDate || ''
      );
    } catch (err: any) {
      setError(err?.message || 'Unable to load software releases.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveChanges = async () => {
    setSavingChanges(true);
    setError(null);
    try {
      const cfgRes = await fetch(`${getApiBase()}/website/config`);
      const cfgJson = await cfgRes.json();
      const currentCfg = cfgJson?.data || {};
      const nextSoftware = {
        ...(currentCfg.software || {}),
        version: winDraftMeta.version.trim() || currentCfg.software?.version || '2.5.0',
        releaseDate: winDraftMeta.releaseDate.trim() || currentCfg.software?.releaseDate || '',
        windows: {
          ...(currentCfg.software?.windows || {}),
          version: winDraftMeta.version.trim() || '2.5.0',
          releaseDate: winDraftMeta.releaseDate.trim(),
          externalUrl: winDraftMeta.externalUrl.trim(),
        },
        macos: {
          ...(currentCfg.software?.macos || {}),
          version: macDraftMeta.version.trim() || '2.5.0',
          releaseDate: macDraftMeta.releaseDate.trim(),
          externalUrl: macDraftMeta.externalUrl.trim(),
        },
      };

      const saveRes = await fetch(`${getApiBase()}/website/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ software: nextSoftware }),
      });
      const saveJson = await saveRes.json();
      if (!saveRes.ok || !saveJson.success) {
        throw new Error(saveJson.message || 'Failed to save software release changes.');
      }
      showToast('Software release changes saved to database!');
      await fetchReleases();
      onParentRefresh?.();
    } catch (err: any) {
      setError(err?.message || 'Unable to save changes.');
    } finally {
      setSavingChanges(false);
    }
  };

  const handleSyncConnectedApps = async () => {
    setSyncingApps(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBase()}/software-updates/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          note: 'Admin Sync triggered from Website Manager → Software Uploads',
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to sync connected web apps & desktop software.');
      }
      showToast(
        json.message ||
          'Sync triggered! All connected Web Apps and Desktop Softwares will reflect latest changes automatically.'
      );
      await fetchReleases();
      onParentRefresh?.();
    } catch (err: any) {
      setError(err?.message || 'Unable to sync changes.');
    } finally {
      setSyncingApps(false);
    }
  };

  const handleToggleForceUpdate = async (explicitState?: boolean) => {
    setTogglingForce(true);
    setError(null);
    try {
      const nextEnabled =
        typeof explicitState === 'boolean' ? explicitState : !Boolean(data?.forceUpdate?.enabled);
      const targetVer =
        winDraftMeta.version.trim() ||
        macDraftMeta.version.trim() ||
        data?.forceUpdate?.minRequiredVersion ||
        '2.5.0';
      const targetReleaseDate =
        forceUpdateReleaseDateDraft.trim() ||
        winDraftMeta.releaseDate.trim() ||
        macDraftMeta.releaseDate.trim() ||
        undefined;
      const res = await fetch(`${getApiBase()}/software-updates/force`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          forceUpdateEnabled: nextEnabled,
          minRequiredVersion: targetVer,
          releaseDate: targetReleaseDate,
          message: forceUpdateMessageDraft.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to update existing-user force update setting.');
      }
      showToast(
        nextEnabled
          ? `Force Update enabled for v${targetVer}${targetReleaseDate ? ` (Release date: ${targetReleaseDate})` : ''}. Web App & older Desktop Softwares will require updating cleanly.`
          : 'Mandatory force update disabled. Existing users will not be blocked.'
      );
      await fetchReleases();
      onParentRefresh?.();
    } catch (err: any) {
      setError(err?.message || 'Unable to update force-update state.');
    } finally {
      setTogglingForce(false);
    }
  };

  const handleUpdateFeedbackStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`${getApiBase()}/software-updates/feedback/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        showToast('Feedback status updated.');
        await fetchReleases();
      }
    } catch {
      setError('Failed to update feedback status.');
    }
  };

  useEffect(() => {
    fetchReleases();
  }, []);

  const openUploadModal = (platform: 'windows' | 'macos') => {
    const currentPlat = data?.platforms[platform];
    setUploadPlatform(platform);
    setUploadVersion(currentPlat?.version || '2.5.0');
    setUploadReleaseDate(
      new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    );
    setUploadReleaseNotes('');
    setSelectedFile(null);
    setDetectedSize('');
    setDetectedSha256('');
    setUploadProgress(0);
    setUploadModalOpen(true);
  };

  const handleFileSelected = async (file?: File | null) => {
    if (!file) return;
    setError(null);
    setSelectedFile(file);
    setDetectedSize(formatBytesToMB(file.size));
    setDetectedSha256('');
    setHashingFile(true);
    try {
      const sha = await computeFileSha256(file);
      setDetectedSha256(sha);
    } catch {
      setDetectedSha256('');
    } finally {
      setHashingFile(false);
    }
  };

  const handleUploadSubmit = (mode: 'publish' | 'draft') => {
    if (!selectedFile) {
      setError('Please select an installer file to upload.');
      return;
    }
    if (!uploadVersion.trim()) {
      setError('Version number is required.');
      return;
    }

    setError(null);
    setUploadingMode(mode);
    setUploadProgress(0);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${getApiBase()}/website/upload-software/${uploadPlatform}`, true);
    const authHeaders = getAuthHeaders();
    if (authHeaders.Authorization) {
      xhr.setRequestHeader('Authorization', authHeaders.Authorization);
    }
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.setRequestHeader('X-File-Name', encodeURIComponent(selectedFile.name));
    xhr.setRequestHeader('X-Version', uploadVersion.trim());
    xhr.setRequestHeader('X-Release-Date', encodeURIComponent(uploadReleaseDate.trim()));
    xhr.setRequestHeader('X-Release-Notes', encodeURIComponent(uploadReleaseNotes.trim()));
    xhr.setRequestHeader('X-Publish-Mode', mode);
    xhr.setRequestHeader('X-Force-Update', String(mode === 'publish' && forceUpdateOnPublish));
    if (detectedSha256) {
      xhr.setRequestHeader('X-Expected-Sha256', detectedSha256);
    }

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploadingMode(null);
      setUploadProgress(0);
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && json.success) {
          setUploadModalOpen(false);
          showToast(json.message || 'Release uploaded successfully.');
          fetchReleases();
          onParentRefresh?.();
        } else {
          setError(json.message || 'Upload failed.');
        }
      } catch {
        setError('Upload failed: invalid server response.');
      }
    };

    xhr.onerror = () => {
      setUploadingMode(null);
      setUploadProgress(0);
      setError('Network error while uploading installer.');
    };

    xhr.send(selectedFile);
  };

  const handleConfirmAction = async () => {
    if (!confirmDialog) return;
    setActionLoading(true);
    setError(null);
    try {
      let res: Response;
      if (confirmDialog.type === 'coming_soon' || confirmDialog.type === 'remove') {
        const status = confirmDialog.type === 'coming_soon' ? 'coming_soon' : 'unavailable';
        res = await fetch(`${getApiBase()}/website/releases/${confirmDialog.platform}/status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
          body: JSON.stringify({ status }),
        });
      } else if (confirmDialog.type === 'restore' && confirmDialog.release) {
        res = await fetch(`${getApiBase()}/website/releases/${confirmDialog.release.id}/restore`, {
          method: 'POST',
          headers: getAuthHeaders(),
        });
      } else if (confirmDialog.type === 'delete_permanent' && confirmDialog.release) {
        res = await fetch(`${getApiBase()}/website/releases/${confirmDialog.release.id}`, {
          method: 'DELETE',
          headers: getAuthHeaders(),
        });
      } else {
        return;
      }

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Action failed.');
      }
      setConfirmDialog(null);
      showToast(json.message || 'Action completed.');
      await fetchReleases();
      onParentRefresh?.();
    } catch (err: any) {
      setError(err?.message || 'Unable to complete action.');
    } finally {
      setActionLoading(false);
    }
  };

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const renderStatusBadge = (status: PlatformReleaseStatus | 'draft' | 'archived') => {
    switch (status) {
      case 'live':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </span>
        );
      case 'coming_soon':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <Clock className="w-3 h-3" />
            Coming Soon
          </span>
        );
      case 'draft':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30">
            Draft
          </span>
        );
      case 'archived':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-500/15 text-slate-300 border border-slate-500/30">
            Archived
          </span>
        );
      case 'unavailable':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
            Unavailable
          </span>
        );
    }
  };

  const filteredReleases = (data?.releases || []).filter((r) =>
    historyFilter === 'all' ? true : r.platform === historyFilter
  );

  if (loading && !data) {
    return (
      <div className="p-12 rounded-2xl bg-[#141B26] border border-[#1F2C3F] flex flex-col items-center justify-center gap-3 text-xs text-[#A6B1C2]">
        <Loader2 className="w-6 h-6 animate-spin text-[#38BDF8]" />
        <span>Loading Software Release Management Dashboard...</span>
      </div>
    );
  }

  const win = data?.platforms.windows;
  const mac = data?.platforms.macos;
  const summary = data?.summary || { liveCount: 0, comingSoonCount: 0, archivedCount: 0, draftCount: 0 };

  return (
    <div className="space-y-6">
      {/* Notifications */}
      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-300 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Action Bar with Sync & Save Changes */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
        <div>
          <h2 className="text-sm font-bold text-[#F4F7FC]">Software Release Management</h2>
          <p className="text-[11px] text-[#778397]">
            Manage Windows &amp; macOS installers, schedule release dates, trigger live Sync for small changes, or enforce mandatory updates.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSyncConnectedApps}
            disabled={syncingApps}
            title="Push small changes immediately to connected Web Apps & Desktop Softwares"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-600/20"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingApps ? 'animate-spin' : ''}`} />
            <span>{syncingApps ? 'Syncing...' : 'Sync'}</span>
          </button>
          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={savingChanges}
            className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            {savingChanges ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savingChanges ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* 1. Dashboard Overview Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#778397]">
              Live Releases
            </div>
            <div className="text-2xl font-extrabold text-[#F4F7FC] mt-1">{summary.liveCount}</div>
            <div className="text-[11px] text-emerald-400 mt-1">Active public downloads</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
            <Radio className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#778397]">
              Coming Soon Platforms
            </div>
            <div className="text-2xl font-extrabold text-[#F4F7FC] mt-1">{summary.comingSoonCount}</div>
            <div className="text-[11px] text-amber-400 mt-1">Hidden download, label active</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#778397]">
              Archived Releases
            </div>
            <div className="text-2xl font-extrabold text-[#F4F7FC] mt-1">{summary.archivedCount}</div>
            <div className="text-[11px] text-[#A6B1C2] mt-1">
              {summary.draftCount} draft{summary.draftCount === 1 ? '' : 's'} in vault
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#1677F8]/15 text-[#38BDF8] flex items-center justify-center">
            <Archive className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Existing User Live Sync & Mandatory Force Update Bar */}
      <div
        className={`p-5 rounded-2xl border transition-all ${
          data?.forceUpdate?.enabled
            ? 'bg-rose-500/10 border-rose-500/35'
            : 'bg-[#141B26] border-[#1F2C3F]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                data?.forceUpdate?.enabled
                  ? 'bg-rose-600 text-white'
                  : 'bg-[#101319] border border-[#1F2C3F] text-[#38BDF8]'
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-[#F4F7FC]">
                  Existing User Software Sync &amp; Force Update
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    data?.forceUpdate?.enabled
                      ? 'bg-rose-600 text-white'
                      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {data?.forceUpdate?.enabled ? 'Mandatory Update ON' : 'Auto-Sync Ready'}
                </span>
                <span className="text-[11px] font-mono text-[#A6B1C2]">
                  Live Target: v{data?.forceUpdate?.minRequiredVersion || win?.version || '2.5.0'}
                </span>
              </div>
              <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                Press <strong className="text-emerald-300">Sync</strong> after small updates so connected Web Apps &amp; Softwares refresh automatically when online. For new versions, fix the Release Date and click <strong className="text-[#F4F7FC]">Enable Force Update</strong> to require updating in a locked popup.
              </p>
              {data?.sync?.lastSyncedAt && (
                <p className="text-[10.5px] text-emerald-300/90 font-mono">
                  Last Synced: {formatDateTimeDisplay(data.sync.lastSyncedAt)}
                </p>
              )}
              <div className="pt-1 flex flex-col sm:flex-row gap-2 max-w-3xl">
                <input
                  type="text"
                  value={forceUpdateReleaseDateDraft}
                  onChange={(e) => setForceUpdateReleaseDateDraft(e.target.value)}
                  placeholder="Release Date (e.g. December 19, 2026)"
                  className="sm:w-56 px-3 py-1.5 rounded-lg bg-[#101319] border border-[#1F2C3F] text-[11px] text-[#F4F7FC] focus:outline-none focus:border-[#1677F8]"
                />
                <input
                  type="text"
                  value={forceUpdateMessageDraft}
                  onChange={(e) => setForceUpdateMessageDraft(e.target.value)}
                  placeholder="Update message shown to existing users..."
                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#101319] border border-[#1F2C3F] text-[11px] text-[#F4F7FC] focus:outline-none focus:border-[#1677F8]"
                />
                {data?.forceUpdate?.enabled && (
                  <button
                    type="button"
                    disabled={togglingForce}
                    onClick={() => handleToggleForceUpdate(true)}
                    className="px-3 py-1.5 rounded-lg bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-[11px] font-semibold text-[#F4F7FC] cursor-pointer shrink-0"
                  >
                    Save Settings
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={togglingForce}
            onClick={() => handleToggleForceUpdate()}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-colors ${
              data?.forceUpdate?.enabled
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-[#101319] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC]'
            }`}
          >
            {togglingForce && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>
              {data?.forceUpdate?.enabled ? 'Turn Force Update OFF' : 'Enable Force Update'}
            </span>
          </button>
        </div>
      </div>

      {/* 2. Platform Management Cards (Windows Desktop & macOS Desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {(
          [
            {
              key: 'windows' as const,
              title: 'Windows Desktop',
              compat: 'Windows 10 / 11 (64-bit x64)',
              icon: <Monitor className="w-5 h-5" />,
              iconBg: 'bg-[#1677F8]/15 text-[#38BDF8]',
              info: win,
            },
            {
              key: 'macos' as const,
              title: 'macOS Desktop',
              compat: 'macOS 12+ · Apple Silicon & Intel Universal',
              icon: <Apple className="w-5 h-5" />,
              iconBg: 'bg-[#008C95]/15 text-[#00C4D0]',
              info: mac,
            },
          ] as const
        ).map((plat) => {
          const info = plat.info;
          const draftMeta = plat.key === 'windows' ? winDraftMeta : macDraftMeta;
          const setDraftMeta = plat.key === 'windows' ? setWinDraftMeta : setMacDraftMeta;
          return (
            <div
              key={plat.key}
              className="p-6 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-5 flex flex-col justify-between"
            >
              {/* Card Header */}
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${plat.iconBg}`}>
                      {plat.icon}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#F4F7FC]">{plat.title}</h3>
                      <p className="text-xs text-[#778397]">{plat.compat}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {info && renderStatusBadge(info.status)}
                    {info?.status === 'live' && info.downloadUrl && (
                      <a
                        href={info.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-[#101319] border border-[#1F2C3F] text-[#38BDF8] hover:border-[#38BDF8] transition-colors"
                        title="Test public download"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Metadata Grid */}
                <div className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F] space-y-2.5 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#778397] mb-1">
                        Current Version
                      </label>
                      <input
                        type="text"
                        value={draftMeta.version}
                        onChange={(e) => setDraftMeta({ ...draftMeta, version: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#1F2C3F] font-bold text-xs text-[#F4F7FC] focus:outline-none focus:border-[#1677F8]"
                        placeholder="2.5.0"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#778397] mb-1">
                        Release Date
                      </label>
                      <input
                        type="text"
                        value={draftMeta.releaseDate}
                        onChange={(e) => setDraftMeta({ ...draftMeta, releaseDate: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#1F2C3F] font-semibold text-xs text-[#CBD5E1] focus:outline-none focus:border-[#1677F8]"
                        placeholder="December 6, 2026"
                      />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#778397]">Installer Filename</div>
                      <div className="font-mono text-[11px] text-[#F4F7FC] truncate mt-0.5" title={info?.filename}>
                        {info?.filename || 'Not uploaded'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#778397]">File Size</div>
                      <div className="font-semibold text-[#CBD5E1] mt-0.5">{info?.size || '—'}</div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#1F2C3F]">
                    <label className="block text-[10px] uppercase tracking-wider text-[#778397] mb-1">
                      Optional External CDN / GitHub Release URL
                    </label>
                    <input
                      type="url"
                      value={draftMeta.externalUrl}
                      onChange={(e) => setDraftMeta({ ...draftMeta, externalUrl: e.target.value })}
                      placeholder={
                        plat.key === 'windows'
                          ? 'https://github.com/.../Notutorr-Setup-2.5.0.exe'
                          : 'https://github.com/.../Notutorr-macOS-Universal.zip'
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#1F2C3F] text-[11px] text-[#F4F7FC] focus:outline-none focus:border-[#1677F8]"
                    />
                  </div>

                  <div className="pt-2 border-t border-[#1F2C3F]">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#778397] mb-1">
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-[#00C4D0]" />
                        SHA256 Checksum
                      </span>
                      {info?.sha256 && (
                        <button
                          type="button"
                          onClick={() => copyText(info.sha256, plat.key)}
                          className="text-[#38BDF8] hover:underline flex items-center gap-1 cursor-pointer normal-case"
                        >
                          {copiedKey === plat.key ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedKey === plat.key ? 'Copied' : 'Copy'}</span>
                        </button>
                      )}
                    </div>
                    <div className="font-mono text-[10px] text-[#A6B1C2] break-all leading-relaxed">
                      {info?.sha256 || 'No checksum available yet'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Three Main Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => openUploadModal(plat.key)}
                  className="py-2.5 px-3 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span>Upload New Version</span>
                </button>

                <button
                  type="button"
                  disabled={info?.status === 'coming_soon'}
                  onClick={() =>
                    setConfirmDialog({
                      type: 'coming_soon',
                      platform: plat.key,
                      title: `Set ${plat.title} as Coming Soon?`,
                      message:
                        'This will hide the public download button and show a Coming Soon label on the student website and application. All uploaded installer files and release records will be retained.',
                      confirmLabel: 'Confirm Coming Soon',
                    })
                  }
                  className="py-2.5 px-3 rounded-xl bg-[#101319] hover:bg-[#1B293D] border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>Set as Coming Soon</span>
                </button>

                <button
                  type="button"
                  disabled={info?.status === 'unavailable'}
                  onClick={() =>
                    setConfirmDialog({
                      type: 'remove',
                      platform: plat.key,
                      title: `Remove ${plat.title} from Website?`,
                      message:
                        'This will remove the public download link immediately and set the platform status to Unavailable. Your installer file will remain safely archived in storage.',
                      confirmLabel: 'Remove from Website',
                      destructive: true,
                    })
                  }
                  className="py-2.5 px-3 rounded-xl bg-[#101319] hover:bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Remove from Website</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Release History & Activity Log */}
      <div className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] overflow-hidden">
        <div className="p-5 border-b border-[#1F2C3F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSubTab('history')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeSubTab === 'history'
                  ? 'bg-[#1677F8] text-white'
                  : 'bg-[#101319] text-[#A6B1C2] hover:text-white border border-[#1F2C3F]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Release History ({data?.releases.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('activity')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeSubTab === 'activity'
                  ? 'bg-[#1677F8] text-white'
                  : 'bg-[#101319] text-[#A6B1C2] hover:text-white border border-[#1F2C3F]'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              Activity Log ({data?.activityLogs.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('feedback')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeSubTab === 'feedback'
                  ? 'bg-[#1677F8] text-white'
                  : 'bg-[#101319] text-[#A6B1C2] hover:text-white border border-[#1F2C3F]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              User Feedback ({data?.feedback?.length || 0})
            </button>
          </div>

          {activeSubTab === 'history' && (
            <div className="flex items-center gap-1.5 bg-[#101319] p-1 rounded-xl border border-[#1F2C3F]">
              {(['all', 'windows', 'macos'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setHistoryFilter(f)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                    historyFilter === f
                      ? 'bg-[#172235] text-[#38BDF8]'
                      : 'text-[#778397] hover:text-[#F4F7FC]'
                  }`}
                >
                  {f === 'macos' ? 'macOS' : f}
                </button>
              ))}
            </div>
          )}
        </div>

        {activeSubTab === 'history' ? (
          filteredReleases.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Archive className="w-8 h-8 text-[#475569] mx-auto" />
              <p className="text-sm font-semibold text-[#CBD5E1]">No release history yet</p>
              <p className="text-xs text-[#778397]">
                Use &ldquo;Upload New Version&rdquo; on Windows Desktop or macOS Desktop to publish or save a draft.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#101319] text-[10px] uppercase tracking-wider text-[#778397] border-b border-[#1F2C3F]">
                  <tr>
                    <th className="py-3 px-4">Platform</th>
                    <th className="py-3 px-4">Version</th>
                    <th className="py-3 px-4">File Name</th>
                    <th className="py-3 px-4">Upload Date</th>
                    <th className="py-3 px-4">Published Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F2C3F]/70">
                  {filteredReleases.map((rel) => (
                    <tr key={rel.id} className="hover:bg-[#101319]/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2 font-semibold text-[#F4F7FC]">
                          {rel.platform === 'windows' ? (
                            <Monitor className="w-4 h-4 text-[#38BDF8]" />
                          ) : (
                            <Apple className="w-4 h-4 text-[#00C4D0]" />
                          )}
                          <span>{rel.platform === 'windows' ? 'Windows' : 'macOS'}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#F4F7FC]">v{rel.version}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-[11px] text-[#CBD5E1]">{rel.filename}</div>
                        <div className="text-[10px] text-[#778397]">{rel.size}</div>
                      </td>
                      <td className="py-3.5 px-4 text-[#A6B1C2]">{formatDateDisplay(rel.uploadedAt)}</td>
                      <td className="py-3.5 px-4 text-[#A6B1C2]">{formatDateDisplay(rel.publishedAt)}</td>
                      <td className="py-3.5 px-4">{renderStatusBadge(rel.status)}</td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {rel.status !== 'live' && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDialog({
                                  type: 'restore',
                                  release: rel,
                                  title: `Republish ${rel.platform === 'windows' ? 'Windows' : 'macOS'} v${rel.version}?`,
                                  message: `This will restore "${rel.filename}" as the live public release and automatically archive any currently live version.`,
                                  confirmLabel: 'Restore & Publish',
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-[#1677F8]/15 hover:bg-[#1677F8]/25 text-[#38BDF8] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>{rel.status === 'draft' ? 'Publish' : 'Restore'}</span>
                            </button>
                          )}
                          {rel.status !== 'live' && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDialog({
                                  type: 'delete_permanent',
                                  release: rel,
                                  title: `Permanently Delete v${rel.version}?`,
                                  message: `This will permanently delete "${rel.filename}" from archive storage and remove its release record. This cannot be undone.`,
                                  confirmLabel: 'Delete Permanently',
                                  destructive: true,
                                })
                              }
                              className="p-1.5 rounded-lg text-[#778397] hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                              title="Permanent Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : activeSubTab === 'activity' ? (
          <div className="divide-y divide-[#1F2C3F]/70 max-h-96 overflow-y-auto">
            {(data?.activityLogs || []).length === 0 ? (
              <div className="p-10 text-center text-xs text-[#778397]">
                No release management activity recorded yet.
              </div>
            ) : (
              data!.activityLogs.map((log) => (
                <div key={log.id} className="p-4 flex items-start justify-between gap-4 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-[#F4F7FC]">{log.details}</div>
                    <div className="text-[11px] text-[#778397]">
                      Actor: <span className="text-[#A6B1C2]">{log.actor}</span> · File:{' '}
                      <span className="font-mono text-[#A6B1C2]">{log.filename}</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#778397] shrink-0">
                    {formatDateTimeDisplay(log.timestamp)}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#1F2C3F]/70 max-h-96 overflow-y-auto">
            {(data?.feedback || []).length === 0 ? (
              <div className="p-10 text-center text-xs text-[#778397]">
                No desktop user feedback or update issue reports submitted yet.
              </div>
            ) : (
              data!.feedback!.map((fb) => (
                <div key={fb.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#F4F7FC]">{fb.title}</span>
                      <span className="px-2 py-0.5 rounded bg-[#101319] border border-[#1F2C3F] text-[10px] text-[#38BDF8]">
                        {fb.osPlatform} · {fb.appVersion}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#A6B1C2]">{fb.description}</p>
                    <p className="text-[10.5px] text-[#778397]">
                      {fb.candidateName} ({fb.candidateEmail}) · {formatDateTimeDisplay(fb.submittedAt)}
                    </p>
                  </div>
                  <select
                    value={fb.status}
                    onChange={(e) => handleUpdateFeedbackStatus(fb.id, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#101319] border border-[#1F2C3F] text-[11px] font-semibold text-[#F4F7FC] shrink-0"
                  >
                    <option value="New">New</option>
                    <option value="Investigating">Investigating</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* 4. Upload New Version Modal */}
      {uploadModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !uploadingMode && setUploadModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-[#141B26] border border-[#293A52] shadow-2xl overflow-hidden text-[#F4F7FC]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#1F2C3F] flex items-center justify-between bg-[#101319]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#1677F8]/15 text-[#38BDF8] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Upload New Software Version</h3>
                  <p className="text-[11px] text-[#778397]">
                    Publishing automatically archives the previous live version.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={Boolean(uploadingMode)}
                onClick={() => setUploadModalOpen(false)}
                className="p-1.5 rounded-lg text-[#778397] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
              {/* Platform Selection */}
              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1.5">
                  Platform Selection
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      { id: 'windows', label: 'Windows Desktop (.exe)', icon: <Monitor className="w-4 h-4" /> },
                      { id: 'macos', label: 'macOS Desktop (.zip / .dmg)', icon: <Apple className="w-4 h-4" /> },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(uploadingMode)}
                      onClick={() => {
                        setUploadPlatform(opt.id);
                        setSelectedFile(null);
                        setDetectedSize('');
                        setDetectedSha256('');
                      }}
                      className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                        uploadPlatform === opt.id
                          ? 'bg-[#1677F8]/15 border-[#1677F8] text-[#F4F7FC]'
                          : 'bg-[#101319] border-[#1F2C3F] text-[#A6B1C2] hover:border-[#293A52]'
                      }`}
                    >
                      {opt.icon}
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Version & Release Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1.5">
                    Version Number
                  </label>
                  <input
                    type="text"
                    value={uploadVersion}
                    onChange={(e) => setUploadVersion(e.target.value)}
                    placeholder="2.5.0"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-white focus:outline-none focus:border-[#1677F8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1.5">
                    Release Date
                  </label>
                  <input
                    type="text"
                    value={uploadReleaseDate}
                    onChange={(e) => setUploadReleaseDate(e.target.value)}
                    placeholder="December 6, 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-white focus:outline-none focus:border-[#1677F8]"
                  />
                </div>
              </div>

              {/* Installer File Upload */}
              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1.5">
                  Installer File Upload
                </label>
                <input
                  ref={modalFileRef}
                  type="file"
                  accept={uploadPlatform === 'windows' ? '.exe,.msi,.zip' : '.zip,.dmg,.pkg'}
                  className="hidden"
                  onChange={(e) => handleFileSelected(e.target.files?.[0])}
                />
                <button
                  type="button"
                  disabled={Boolean(uploadingMode)}
                  onClick={() => modalFileRef.current?.click()}
                  className="w-full p-5 rounded-xl border-2 border-dashed border-[#293A52] hover:border-[#1677F8] bg-[#101319] text-center transition-colors cursor-pointer"
                >
                  <Upload className="w-6 h-6 text-[#38BDF8] mx-auto mb-2" />
                  <div className="text-xs font-semibold text-[#F4F7FC]">
                    {selectedFile ? selectedFile.name : `Click to choose ${uploadPlatform === 'windows' ? '.exe / .msi / .zip' : '.zip / .dmg / .pkg'} installer`}
                  </div>
                  <div className="text-[11px] text-[#778397] mt-1">
                    Automatic file size & SHA256 verification
                  </div>
                </button>
              </div>

              {/* Auto-Detected File Size & SHA256 */}
              {selectedFile && (
                <div className="p-3.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#778397]">Detected File Size</span>
                    <span className="font-bold text-[#F4F7FC]">{detectedSize}</span>
                  </div>
                  <div>
                    <div className="text-[#778397] mb-0.5">SHA256 Checksum</div>
                    <div className="font-mono text-[10px] text-[#38BDF8] break-all">
                      {hashingFile ? 'Computing SHA256 checksum...' : detectedSha256 || 'Computed on server during upload'}
                    </div>
                  </div>
                </div>
              )}

              {/* Release Notes */}
              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1.5">
                  Release Notes
                </label>
                <textarea
                  rows={3}
                  value={uploadReleaseNotes}
                  onChange={(e) => setUploadReleaseNotes(e.target.value)}
                  placeholder="Summary of new features, bug fixes, and database updates..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-white focus:outline-none focus:border-[#1677F8]"
                />
              </div>

              {/* Sync Existing Users Option */}
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#101319] border border-[#1F2C3F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={forceUpdateOnPublish}
                  onChange={(e) => setForceUpdateOnPublish(e.target.checked)}
                  className="mt-0.5 rounded border-[#293A52]"
                />
                <span className="text-[11.5px] leading-relaxed text-[#CBD5E1]">
                  <strong className="text-[#F4F7FC] block">
                    Update Existing Users Immediately (Mandatory Update)
                  </strong>
                  When enabled, all students currently using the desktop software receive an instant update prompt with this installer while the website download updates simultaneously.
                </span>
              </label>

              {/* Progress Bar */}
              {uploadingMode && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-[#38BDF8] font-semibold">
                    <span>{uploadingMode === 'publish' ? 'Publishing release...' : 'Saving draft...'}</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#101319] overflow-hidden">
                    <div
                      className="h-full bg-[#1677F8] transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-[#1F2C3F] bg-[#101319] flex flex-col sm:flex-row items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={Boolean(uploadingMode)}
                onClick={() => setUploadModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2 rounded-xl border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(uploadingMode) || !selectedFile}
                onClick={() => handleUploadSubmit('draft')}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-semibold text-[#F4F7FC] disabled:opacity-50 cursor-pointer"
              >
                Save as Draft
              </button>
              <button
                type="button"
                disabled={Boolean(uploadingMode) || !selectedFile}
                onClick={() => handleUploadSubmit('publish')}
                className="w-full sm:w-auto px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-xs font-bold text-white disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {uploadingMode === 'publish' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Publish Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Confirmation Dialog */}
      {confirmDialog && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !actionLoading && setConfirmDialog(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#141B26] border border-[#293A52] shadow-2xl p-6 text-[#F4F7FC] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmDialog.destructive
                    ? 'bg-rose-500/15 text-rose-400'
                    : 'bg-amber-500/15 text-amber-400'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">{confirmDialog.title}</h3>
                <p className="text-xs text-[#A6B1C2] mt-1 leading-relaxed">{confirmDialog.message}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleConfirmAction}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer ${
                  confirmDialog.destructive
                    ? 'bg-rose-600 hover:bg-rose-500'
                    : 'bg-[#1677F8] hover:bg-[#3294FF]'
                }`}
              >
                {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{confirmDialog.confirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
