import React, { useState, useEffect, useCallback } from 'react';
import {
  DownloadCloud,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  HelpCircle,
  X,
  Send,
  RefreshCw,
  Loader2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { adminService, ADMIN_UPDATE_EVENT } from '../../services/adminService';
import { getApiBase, resolveApiUrl } from '../../services/apiClient';
import type { SoftwareUpdateConfig } from '../../types/admin';

declare const __APP_VERSION__: string | undefined;

export const CLIENT_VERSION_KEY = 'notutorr_client_installed_version';
export const CLIENT_RELEASE_SIG_KEY = 'notutorr_client_installed_sig';
export const WEB_APPLIED_VERSION_KEY = 'notutorr_webapp_applied_version';
export const WEB_FORCE_ACK_SIG_KEY = 'notutorr_webapp_force_ack_sig';

const CURRENT_BUNDLED_VERSION =
  typeof __APP_VERSION__ !== 'undefined' && __APP_VERSION__ ? __APP_VERSION__ : '2.5.0';

interface LivePlatformRelease {
  status: string;
  version: string;
  filename: string;
  size: string;
  sha256: string;
  releaseNotes: string;
  releaseDate?: string;
  releaseDateReached?: boolean;
  publishedAt: string;
  downloadUrl: string | null;
}

interface LiveSyncInfo {
  syncRevision?: string | null;
  lastSyncedAt?: string | null;
  note?: string;
}

type UpdateStage = 'idle' | 'downloading' | 'downloaded' | 'installing' | 'error';

function normalizeSemver(v?: string): string {
  return (
    String(v || '')
      .trim()
      .replace(/^v/i, '') || CURRENT_BUNDLED_VERSION
  );
}

function compareSemver(a: string, b: string): number {
  const pa = normalizeSemver(a)
    .split('.')
    .map((n) => parseInt(n, 10) || 0);
  const pb = normalizeSemver(b)
    .split('.')
    .map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const da = pa[i] || 0;
    const db = pb[i] || 0;
    if (da < db) return -1;
    if (da > db) return 1;
  }
  return 0;
}

function isReleaseDateReached(releaseDateStr?: string): boolean {
  const raw = String(releaseDateStr || '').trim();
  if (!raw) return true;

  if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
    const t = Date.parse(raw);
    return Number.isNaN(t) ? true : Date.now() >= t;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return true;

  const targetStart = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
    0,
    0,
    0,
    0
  ).getTime();
  return Date.now() >= targetStart;
}

function formatBytesMB(bytes: number): string {
  if (!bytes || bytes <= 0) return '0.0 MB';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const SoftwareForceUpdateModal: React.FC = () => {
  const electronApi = typeof window !== 'undefined' ? (window as any).electronAPI : undefined;
  const isElectron = Boolean(electronApi);

  const [updateConfig, setUpdateConfig] = useState<SoftwareUpdateConfig>(() =>
    adminService.getSoftwareUpdateConfig()
  );
  const [platforms, setPlatforms] = useState<{
    windows?: LivePlatformRelease;
    macos?: LivePlatformRelease;
  }>({});
  const [syncInfo, setSyncInfo] = useState<LiveSyncInfo>({});
  const [hasLoadedServerState, setHasLoadedServerState] = useState(false);

  // Desktop binary version resolved strictly from Electron main process
  const [desktopVersion, setDesktopVersion] = useState<string>(() =>
    normalizeSemver(CURRENT_BUNDLED_VERSION)
  );
  const [desktopVersionResolved, setDesktopVersionResolved] = useState<boolean>(!isElectron);

  // Web App applied version & force-ack signature (never stores stale pre-fetch fallbacks)
  const [webAppliedVersion, setWebAppliedVersion] = useState<string>(() => {
    const saved = normalizeSemver(
      typeof window !== 'undefined' ? localStorage.getItem(WEB_APPLIED_VERSION_KEY) || '' : ''
    );
    const bundled = normalizeSemver(CURRENT_BUNDLED_VERSION);
    return compareSemver(saved, bundled) >= 0 ? saved : bundled;
  });
  const [webAckedForceSig, setWebAckedForceSig] = useState<string>(() =>
    typeof window !== 'undefined' ? localStorage.getItem(WEB_FORCE_ACK_SIG_KEY) || '' : ''
  );

  // Dismissed optional desktop version for current session
  const [dismissedDesktopVer, setDismissedDesktopVer] = useState<string>('');

  // Blocking update pipeline state
  const [updateStage, setUpdateStage] = useState<UpdateStage>('idle');
  const [downloadPercent, setDownloadPercent] = useState<number | null>(null);
  const [receivedBytes, setReceivedBytes] = useState<number>(0);
  const [totalBytes, setTotalBytes] = useState<number>(0);
  const [downloadedFilePath, setDownloadedFilePath] = useState<string>('');
  const [updateError, setUpdateError] = useState<string>('');
  const [softBannerExpanded, setSoftBannerExpanded] = useState(false);

  // Subtle quiet toast when Admin triggers "Sync" for small updates
  const [syncToast, setSyncToast] = useState<string | null>(null);

  // Quick feedback form for stuck users
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueName, setIssueName] = useState('');
  const [issueEmail, setIssueEmail] = useState('');
  const [issueDesc, setIssueDesc] = useState('');
  const [issueSent, setIssueSent] = useState(false);

  const isMac =
    typeof navigator !== 'undefined' &&
    /mac/i.test(navigator.platform || navigator.userAgent || '');
  const userOsKey: 'windows' | 'macos' = isMac ? 'macos' : 'windows';

  // Sync actual installed Electron binary version so localStorage can never spoof or re-trigger on same version
  useEffect(() => {
    if (!electronApi?.getAppVersion) {
      setDesktopVersionResolved(true);
      return;
    }
    let active = true;
    electronApi
      .getAppVersion()
      .then((ver: string) => {
        if (!active) return;
        const normalized = normalizeSemver(ver || CURRENT_BUNDLED_VERSION);
        localStorage.setItem(CLIENT_VERSION_KEY, normalized);
        setDesktopVersion(normalized);
        setDesktopVersionResolved(true);
      })
      .catch(() => {
        if (active) setDesktopVersionResolved(true);
      });
    return () => {
      active = false;
    };
  }, [electronApi]);

  // Listen to Electron main-process download & install progress
  useEffect(() => {
    if (!electronApi?.onForceUpdateProgress) return;
    const unsubscribe = electronApi.onForceUpdateProgress((data: any) => {
      if (!data) return;
      if (data.stage === 'downloading') {
        setUpdateStage('downloading');
        setReceivedBytes(data.receivedBytes || 0);
        setTotalBytes(data.totalBytes || 0);
        if (typeof data.percent === 'number') setDownloadPercent(data.percent);
      } else if (data.stage === 'downloaded') {
        setUpdateStage('downloaded');
        setDownloadPercent(100);
        if (data.receivedBytes) setReceivedBytes(data.receivedBytes);
        if (data.totalBytes) setTotalBytes(data.totalBytes);
        if (data.filePath) setDownloadedFilePath(data.filePath);
      } else if (data.stage === 'installing') {
        setUpdateStage('installing');
      } else if (data.stage === 'error') {
        setUpdateStage('error');
        setUpdateError(data.message || 'Update download failed.');
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [electronApi]);

  const fetchLiveReleaseState = useCallback(async () => {
    try {
      const res = await fetch(`${getApiBase()}/software-updates`, { cache: 'no-store' });
      const json = await res.json();
      if (res.ok && json?.success && json.data) {
        if (json.data.config) {
          setUpdateConfig(json.data.config);
        }
        if (json.data.platforms) {
          setPlatforms(json.data.platforms);
        }
        if (json.data.sync) {
          setSyncInfo(json.data.sync);
        }
        setHasLoadedServerState(true);
      }
    } catch {
      // Do not mark server state loaded if offline; prevents false offline nags
    }
  }, []);

  useEffect(() => {
    fetchLiveReleaseState();

    const handleAdminSync = () => {
      fetchLiveReleaseState();
    };

    const handleSyncPulse = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      fetchLiveReleaseState();
      if (detail?.kind === 'sync') {
        setSyncToast('Synced latest Notutorr updates');
        window.setTimeout(() => setSyncToast(null), 3500);
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchLiveReleaseState();
      }
    };

    window.addEventListener(ADMIN_UPDATE_EVENT, handleAdminSync);
    window.addEventListener('notutorr:admin_updated', handleAdminSync);
    window.addEventListener('notutorr:sync_pulse', handleSyncPulse);
    window.addEventListener('online', handleAdminSync);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener(ADMIN_UPDATE_EVENT, handleAdminSync);
      window.removeEventListener('notutorr:admin_updated', handleAdminSync);
      window.removeEventListener('notutorr:sync_pulse', handleSyncPulse);
      window.removeEventListener('online', handleAdminSync);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [fetchLiveReleaseState]);

  const activePlatformRelease = platforms[userOsKey];
  const fallbackRelease =
    updateConfig.releases?.find((r) => r.isCurrentLive) || updateConfig.releases?.[0];

  // Determine target release version cleanly from live platform release or force-update config
  const rawTargetVersion =
    activePlatformRelease?.version ||
    updateConfig.minRequiredVersion ||
    updateConfig.currentVersion ||
    CURRENT_BUNDLED_VERSION;
  const targetVersion = normalizeSemver(rawTargetVersion);

  // Release Date schedule check: never trigger before fixed release date arrives
  const effectiveReleaseDate =
    activePlatformRelease?.releaseDate ||
    (updateConfig as any).currentReleaseDate ||
    '';
  const releaseDateReached =
    activePlatformRelease?.releaseDateReached !== false &&
    isReleaseDateReached(effectiveReleaseDate);

  // Strictly distinguish Desktop Software (Electron binary) vs Web App (Browser)
  const hasLiveDesktopBinary =
    Boolean(activePlatformRelease?.downloadUrl) && activePlatformRelease?.status === 'live';

  const desktopNeedsUpdate =
    isElectron &&
    hasLoadedServerState &&
    desktopVersionResolved &&
    hasLiveDesktopBinary &&
    releaseDateReached &&
    compareSemver(desktopVersion, targetVersion) < 0;

  const forcePublishToken =
    (updateConfig as any).forcePublishId || `${targetVersion}|${(updateConfig as any).currentReleaseDate || ''}`;
  const webLiveForceSig = `${targetVersion}|${forcePublishToken}`;

  const webNeedsForceUpdate =
    !isElectron &&
    hasLoadedServerState &&
    Boolean(updateConfig.forceUpdateEnabled) &&
    releaseDateReached &&
    compareSemver(webAppliedVersion, targetVersion) < 0 &&
    webAckedForceSig !== webLiveForceSig;

  const needsUpdate = isElectron ? desktopNeedsUpdate : webNeedsForceUpdate;
  const isForceUpdateRequired = Boolean(updateConfig.forceUpdateEnabled) && needsUpdate;

  const showBlockingModal = isForceUpdateRequired || (isElectron && softBannerExpanded);
  const showSoftDesktopBanner =
    isElectron &&
    !isForceUpdateRequired &&
    desktopNeedsUpdate &&
    dismissedDesktopVer !== targetVersion &&
    !softBannerExpanded;

  // Lock background scrolling and prevent Escape dismissal while Force Update modal is active
  useEffect(() => {
    if (!showBlockingModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const appShellEl = document.querySelector('.notutorr-app-shell > aside')?.parentElement;
    const siblingsToInert: HTMLElement[] = [];
    if (isForceUpdateRequired && appShellEl) {
      Array.from(appShellEl.children).forEach((child) => {
        const el = child as HTMLElement;
        if (!el.hasAttribute('data-force-update-dialog') && !el.inert) {
          el.inert = true;
          siblingsToInert.push(el);
        }
      });
    }

    const blockEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isForceUpdateRequired) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', blockEscape, true);

    return () => {
      document.body.style.overflow = prevOverflow;
      siblingsToInert.forEach((el) => {
        el.inert = false;
      });
      window.removeEventListener('keydown', blockEscape, true);
    };
  }, [showBlockingModal, isForceUpdateRequired]);

  // Quiet non-intrusive toast after Admin clicks "Sync" (never blocks, auto-dismisses)
  if (!showBlockingModal && !showSoftDesktopBanner) {
    if (!syncToast) return null;
    return (
      <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-full bg-[#141B26]/95 border border-emerald-500/40 text-emerald-300 text-xs font-semibold shadow-2xl flex items-center gap-2 backdrop-blur-md animate-in fade-in duration-200">
        <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
        <span>{syncToast}</span>
      </div>
    );
  }

  const downloadUrl = activePlatformRelease?.downloadUrl
    ? resolveApiUrl(activePlatformRelease.downloadUrl)
    : '';
  const packageFilename = isElectron
    ? activePlatformRelease?.filename ||
      fallbackRelease?.packageFileName ||
      (isMac ? 'Notutorr-Study-Space-macOS-Universal.zip' : 'Notutorr-Setup.exe')
    : `Notutorr Web App v${targetVersion}`;
  const packageSize = isElectron
    ? activePlatformRelease?.size || fallbackRelease?.packageFileSize || 'Latest'
    : 'Cloud Sync & Live Build';
  const expectedSha256 = activePlatformRelease?.sha256 || '';
  const releaseNotesList = activePlatformRelease?.releaseNotes
    ? activePlatformRelease.releaseNotes
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
    : fallbackRelease?.changelog || [];

  const handleInstallDownloadedUpdate = async (filePathOverride?: string) => {
    const targetPath = filePathOverride || downloadedFilePath;
    if (!isElectron || !electronApi?.installForceUpdate || !targetPath) {
      return;
    }
    setUpdateError('');
    setUpdateStage('installing');
    try {
      const installRes = await electronApi.installForceUpdate(targetPath);
      if (!installRes?.success) {
        setUpdateStage('downloaded');
        setUpdateError(
          installRes?.message ||
            'Could not launch the installer automatically. Click Update Software below.'
        );
        return;
      }
      // Record target sig; actual version enforcement stays tied to app.getVersion() once installer completes
      localStorage.setItem(CLIENT_RELEASE_SIG_KEY, `${targetVersion}|${syncInfo.syncRevision || ''}`);
    } catch (err: any) {
      setUpdateStage('downloaded');
      setUpdateError(err?.message || 'Failed to launch installer. Please click Update Software.');
    }
  };

  const handleWebAppUpdate = async () => {
    setUpdateError('');
    setUpdateStage('downloading');
    setDownloadPercent(15);

    try {
      // 1. Re-hydrate latest platform config & website config directly from live server
      await Promise.allSettled([
        adminService.hydrateFromServer(true),
        fetch(`${getApiBase()}/website/config`, { cache: 'no-store' }),
        fetch(`${getApiBase()}/software-updates`, { cache: 'no-store' }),
      ]);
      setDownloadPercent(55);

      // 2. Purge any stale browser Cache Storage or Service Worker caches
      if (typeof window !== 'undefined' && 'caches' in window) {
        const cacheNames = await window.caches.keys().catch(() => []);
        await Promise.allSettled(cacheNames.map((name) => window.caches.delete(name)));
      }
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations().catch(() => []);
        await Promise.allSettled(regs.map((r) => r.unregister()));
      }

      setDownloadPercent(100);
      setUpdateStage('installing');

      // 3. Persist applied version & force ack so reloading lands directly in the live dashboard without looping
      localStorage.setItem(WEB_APPLIED_VERSION_KEY, targetVersion);
      localStorage.setItem(WEB_FORCE_ACK_SIG_KEY, webLiveForceSig);
      setWebAppliedVersion(targetVersion);
      setWebAckedForceSig(webLiveForceSig);

      window.setTimeout(() => {
        window.location.reload();
      }, 650);
    } catch (err: any) {
      setUpdateStage('error');
      setUpdateError(err?.message || 'Failed to update Web App. Please check your internet connection.');
    }
  };

  const handleDownloadAndUpdate = async () => {
    if (!isElectron) {
      await handleWebAppUpdate();
      return;
    }

    if (!downloadUrl) {
      setUpdateStage('error');
      setUpdateError('Download URL is not configured yet. Please contact support.');
      return;
    }

    setUpdateError('');
    setUpdateStage('downloading');
    setDownloadPercent(0);
    setReceivedBytes(0);
    setTotalBytes(0);
    setDownloadedFilePath('');

    // Electron Desktop App: Download via main process, verify SHA256, then auto-launch installer & exit app
    if (electronApi?.startForceUpdate) {
      try {
        const res = await electronApi.startForceUpdate({
          url: downloadUrl,
          filename: packageFilename,
          expectedSha256,
          targetVersion,
        });

        if (!res?.success || !res?.filePath) {
          setUpdateStage('error');
          setUpdateError(res?.message || 'Update download failed. Please try again.');
          return;
        }

        setDownloadedFilePath(res.filePath);
        setDownloadPercent(100);
        setUpdateStage('downloaded');

        // Automatically initiate installer right after download finishes
        await handleInstallDownloadedUpdate(res.filePath);
      } catch (err: any) {
        setUpdateStage('error');
        setUpdateError(err?.message || 'Failed to download software update.');
      }
    }
  };

  const handleSendIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueDesc.trim()) return;

    adminService.addSoftwareFeedback({
      candidateName: issueName.trim() || 'Aspirant',
      candidateEmail: issueEmail.trim() || 'student@notutorr.in',
      candidateId: `ASP-${Date.now().toString().slice(-5)}`,
      appVersion: isElectron ? desktopVersion : webAppliedVersion,
      osPlatform: isElectron
        ? isMac
          ? 'macOS'
          : 'Windows'
        : 'Web Browser',
      category: 'Update Installation Issue',
      severity: 'Critical Blocker',
      title: 'Failed or stuck during software update',
      description: issueDesc.trim(),
    });

    setIssueSent(true);
    setTimeout(() => {
      setShowIssueModal(false);
      setIssueSent(false);
      setIssueDesc('');
    }, 2000);
  };

  // Non-blocking optional banner ONLY for older Desktop Software when Force Update is OFF
  if (showSoftDesktopBanner) {
    return (
      <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 rounded-2xl bg-[#0F172A]/95 backdrop-blur-md border border-[#38BDF8]/40 p-4 shadow-2xl text-[#F4F7FC] flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1677F8]/20 text-[#38BDF8] flex items-center justify-center shrink-0">
              <DownloadCloud className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">
                Notutorr v{targetVersion} Available
              </p>
              <p className="text-[11px] text-[#94A3B8]">
                {packageFilename} ({packageSize})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDismissedDesktopVer(targetVersion)}
            className="p-1 rounded-lg text-[#94A3B8] hover:text-white cursor-pointer"
            aria-label="Dismiss update notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSoftBannerExpanded(true);
              handleDownloadAndUpdate();
            }}
            className="flex-1 py-2 px-3 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <DownloadCloud className="w-3.5 h-3.5" />
            <span>Update to v{targetVersion}</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissedDesktopVer(targetVersion)}
            className="py-2 px-3 rounded-xl bg-[#1E293B] hover:bg-[#334155] text-xs font-semibold text-[#E2E8F0] cursor-pointer"
          >
            Later
          </button>
        </div>
      </div>
    );
  }

  const progressWidth =
    updateStage === 'downloaded' || updateStage === 'installing'
      ? 100
      : typeof downloadPercent === 'number'
      ? Math.max(6, downloadPercent)
      : 35;

  const installedDisplayVersion = isElectron ? desktopVersion : webAppliedVersion;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="force-update-title"
      data-force-update-dialog="true"
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-[#172235] rounded-[18px] shadow-2xl border border-[#293A52] w-full max-w-xl overflow-hidden text-left flex flex-col text-[#F4F7FC]">
        {/* Mandatory Update Header */}
        <div className="bg-[#141B26] border-b border-[#293A52] text-white px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#251820] border border-rose-500/40 flex items-center justify-center shrink-0">
              {isElectron ? (
                <ShieldAlert className="w-6 h-6 text-rose-400" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#38BDF8]" />
              )}
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase bg-[#172235] border border-[#293A52] px-2 py-0.5 rounded text-[#3294FF]">
                {isForceUpdateRequired ? 'MANDATORY UPDATE REQUIRED' : 'SOFTWARE UPDATE'}
              </span>
              <h2 id="force-update-title" className="text-lg font-bold leading-tight mt-0.5 text-[#F4F7FC]">
                {updateStage === 'downloading'
                  ? isElectron
                    ? 'Downloading New Software...'
                    : 'Downloading Latest Web App...'
                  : updateStage === 'downloaded'
                  ? 'Download Completed — Initiating Update...'
                  : updateStage === 'installing'
                  ? isElectron
                    ? 'Updating Software & Opening Dashboard...'
                    : 'Update Completed — Opening Dashboard...'
                  : `Update to Notutorr v${targetVersion}`}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono bg-[#172235] border border-[#293A52] px-2.5 py-1 rounded-[8px] font-bold text-[#3294FF]">
              v{targetVersion}
            </span>
            {!isForceUpdateRequired &&
              updateStage !== 'downloading' &&
              updateStage !== 'installing' && (
                <button
                  type="button"
                  onClick={() => setSoftBannerExpanded(false)}
                  className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#1E293B] cursor-pointer"
                  aria-label="Close optional update window"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 bg-[#172235]">
          <div className="p-3.5 bg-[#282116] border border-amber-500/40 rounded-[12px] flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-[13px] text-amber-200 leading-relaxed">
              <p className="font-semibold">
                {updateConfig.forceUpdateMessage ||
                  'A new version of Notutorr Study Space is required. You cannot close this window or use the dashboard until the update finishes.'}
              </p>
              <p className="text-[12px] text-amber-300 mt-1">
                Installed version: <strong className="font-mono">v{installedDisplayVersion}</strong> · New version:{' '}
                <strong className="font-mono">v{targetVersion}</strong>
                {effectiveReleaseDate ? (
                  <>
                    {' '}· Release Date: <strong>{effectiveReleaseDate}</strong>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          {/* Package Info & Changelog */}
          <div className="bg-[#141B26] border border-[#293A52] rounded-[12px] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold text-[#A6B1C2] uppercase tracking-wide">
                {isElectron
                  ? isMac
                    ? 'macOS Universal Package'
                    : 'Windows Installer'
                  : 'Web Application Update'}{' '}
                · v{targetVersion}
              </span>
              <span className="text-[11px] font-medium text-[#778397]">{packageSize}</span>
            </div>

            <div className="text-[12px] font-mono text-[#F4F7FC] truncate">{packageFilename}</div>

            {releaseNotesList.length > 0 && (
              <ul className="space-y-1.5 text-[12px] text-[#A6B1C2] pl-1 pt-1">
                {releaseNotesList.slice(0, 4).map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#3294FF] font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Live Download / Install Progress Box */}
          {(updateStage === 'downloading' ||
            updateStage === 'downloaded' ||
            updateStage === 'installing') && (
            <div className="p-4 bg-[#101827] border border-[#293A52] rounded-[12px] space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-2 text-[#F4F7FC]">
                  {updateStage === 'downloading' ? (
                    <>
                      <Loader2 className="w-4 h-4 text-[#3294FF] animate-spin" />
                      <span>
                        {isElectron
                          ? `Downloading ${packageFilename}...`
                          : `Syncing Web App v${targetVersion}...`}
                      </span>
                    </>
                  ) : updateStage === 'installing' ? (
                    <>
                      <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                      <span>
                        {isElectron
                          ? `Installing v${targetVersion} & relaunching dashboard...`
                          : `Update complete! Opening v${targetVersion} dashboard...`}
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Download completed! Initiating v{targetVersion} update...</span>
                    </>
                  )}
                </span>

                <span className="font-mono text-[#38BDF8]">
                  {typeof downloadPercent === 'number' ? `${downloadPercent}%` : 'Working...'}
                </span>
              </div>

              <div className="w-full h-2.5 rounded-full bg-[#1E293B] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    updateStage === 'downloaded' || updateStage === 'installing'
                      ? 'bg-emerald-500'
                      : 'bg-gradient-to-r from-[#1677F8] to-[#00C4D0]'
                  }`}
                  style={{ width: `${progressWidth}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#94A3B8] font-mono">
                <span>
                  {isElectron
                    ? receivedBytes > 0
                      ? totalBytes > 0
                        ? `${formatBytesMB(receivedBytes)} / ${formatBytesMB(totalBytes)}`
                        : `${formatBytesMB(receivedBytes)} downloaded`
                      : 'Connecting to Notutorr update server...'
                    : 'Refreshing live bundles & workspace cache...'}
                </span>
                <span>Locked until update completes</span>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {updateStage === 'error' && updateError && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/35 rounded-[12px] text-xs text-rose-200">
              <strong className="font-bold">Update error: </strong>
              <span>{updateError}</span>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowIssueModal(true)}
              className="text-[12px] text-[#778397] hover:text-[#3294FF] underline flex items-center gap-1 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Problem updating? Report issue</span>
            </button>

            <div className="w-full sm:w-auto flex items-center gap-2.5">
              {(updateStage === 'idle' || updateStage === 'error') && (
                <button
                  type="button"
                  onClick={handleDownloadAndUpdate}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#1677F8] hover:bg-[#3294FF] text-white text-[14px] font-bold rounded-[10px] shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
                >
                  <DownloadCloud className="w-4 h-4" />
                  <span>
                    {updateStage === 'error'
                      ? `Retry Update to v${targetVersion}`
                      : `Update to v${targetVersion}`}
                  </span>
                </button>
              )}

              {updateStage === 'downloading' && (
                <button
                  type="button"
                  disabled
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#1E293B] border border-[#334155] text-[#CBD5E1] text-[14px] font-bold rounded-[10px] cursor-not-allowed"
                >
                  <Loader2 className="w-4 h-4 animate-spin text-[#38BDF8]" />
                  <span>
                    Updating{typeof downloadPercent === 'number' ? ` (${downloadPercent}%)` : '...'}
                  </span>
                </button>
              )}

              {updateStage === 'downloaded' && (
                <button
                  type="button"
                  onClick={() =>
                    isElectron && downloadedFilePath
                      ? handleInstallDownloadedUpdate(downloadedFilePath)
                      : handleDownloadAndUpdate()
                  }
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-[14px] font-bold rounded-[10px] shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>
                    {isElectron ? `Install Update v${targetVersion}` : `Open v${targetVersion} Dashboard`}
                  </span>
                </button>
              )}

              {updateStage === 'installing' && (
                <button
                  type="button"
                  onClick={() =>
                    isElectron && downloadedFilePath
                      ? handleInstallDownloadedUpdate(downloadedFilePath)
                      : window.location.reload()
                  }
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-700 hover:bg-emerald-600 text-white text-[14px] font-bold rounded-[10px] transition-all cursor-pointer"
                >
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isElectron ? 'Installing Update...' : 'Opening Dashboard...'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stuck User Bug Report Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/75 p-4">
          <div className="bg-[#172235] border border-[#293A52] rounded-2xl w-full max-w-md p-6 text-[#F4F7FC] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Report Update Issue</h3>
              <button
                type="button"
                onClick={() => setShowIssueModal(false)}
                className="text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {issueSent ? (
              <div className="py-6 text-center text-xs text-emerald-300 font-semibold">
                Report submitted! Our support team will resolve it shortly.
              </div>
            ) : (
              <form onSubmit={handleSendIssue} className="space-y-3 text-xs">
                <input
                  type="text"
                  value={issueName}
                  onChange={(e) => setIssueName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                />
                <input
                  type="email"
                  value={issueEmail}
                  onChange={(e) => setIssueEmail(e.target.value)}
                  placeholder="Your Email"
                  className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                />
                <textarea
                  rows={3}
                  required
                  value={issueDesc}
                  onChange={(e) => setIssueDesc(e.target.value)}
                  placeholder="Describe the update issue..."
                  className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-white"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Report</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
