import React, { useState, useEffect } from 'react';
import {
  DownloadCloud,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Layers,
  FileText,
  HelpCircle,
  X,
  Send,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { SoftwareUpdateConfig, SoftwareVersionRelease } from '../../types/admin';

export const CLIENT_VERSION_KEY = 'notutorr_client_installed_version';

export const SoftwareForceUpdateModal: React.FC = () => {
  const [updateConfig, setUpdateConfig] = useState<SoftwareUpdateConfig>(() =>
    adminService.getSoftwareUpdateConfig()
  );
  const [clientVersion, setClientVersion] = useState<string>(() => {
    return localStorage.getItem(CLIENT_VERSION_KEY) || 'v2.4.2';
  });

  const [isUpdating, setIsUpdating] = useState(false);
  const [updateProgress, setUpdateProgress] = useState(0);
  const [updateStep, setUpdateStep] = useState<string>('Initializing secure package transfer...');
  const [isUpdateComplete, setIsUpdateComplete] = useState(false);

  // Quick feedback form for stuck users
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueName, setIssueName] = useState('');
  const [issueEmail, setIssueEmail] = useState('');
  const [issueDesc, setIssueDesc] = useState('');
  const [issueSent, setIssueSent] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      setUpdateConfig(adminService.getSoftwareUpdateConfig());
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const latestRelease: SoftwareVersionRelease | undefined =
    updateConfig.releases.find((r) => r.isCurrentLive) || updateConfig.releases[0];

  // Check if force update applies:
  // Must have forceUpdateEnabled = true, AND clientVersion != minRequiredVersion
  const isForceUpdateRequired =
    updateConfig.forceUpdateEnabled &&
    clientVersion !== updateConfig.minRequiredVersion &&
    !isUpdateComplete;

  if (!isForceUpdateRequired) return null;

  const handleStartUpdate = () => {
    setIsUpdating(true);
    setUpdateProgress(10);
    setUpdateStep('Connecting to Notutorr CDN mirrors & verifying signature...');

    const timer1 = setTimeout(() => {
      setUpdateProgress(35);
      setUpdateStep(`Downloading ${latestRelease?.packageFileName || 'package'} (48.2 MB / ${latestRelease?.packageFileSize || '138 MB'})...`);
    }, 700);

    const timer2 = setTimeout(() => {
      setUpdateProgress(72);
      setUpdateStep('Verifying SHA-256 package checksum & checking local database compatibility...');
    }, 1500);

    const timer3 = setTimeout(() => {
      setUpdateProgress(95);
      setUpdateStep('Applying incremental hotfixes and migrating local SQLite storage schema...');
    }, 2200);

    const timer4 = setTimeout(() => {
      setUpdateProgress(100);
      setUpdateStep('Software successfully updated to latest version!');
      setIsUpdating(false);
      setIsUpdateComplete(true);

      // Record upgrade in client storage & metrics
      const newVer = updateConfig.minRequiredVersion || latestRelease?.version || 'v2.6.0';
      localStorage.setItem(CLIENT_VERSION_KEY, newVer);
      setClientVersion(newVer);

      // Increment install metrics in admin
      const cfg = adminService.getConfig();
      if (cfg.softwareUpdate) {
        const rel = cfg.softwareUpdate.releases.find((r) => r.version === newVer);
        if (rel) {
          rel.installCount = (rel.installCount || 0) + 1;
          rel.activeUsersCount = (rel.activeUsersCount || 0) + 1;
          adminService.saveConfig(cfg);
        }
      }
    }, 2900);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  };

  const handleSendIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueDesc.trim()) return;

    adminService.addSoftwareFeedback({
      candidateName: issueName.trim() || 'Aspirant',
      candidateEmail: issueEmail.trim() || 'student@notutorr.in',
      candidateId: `ASP-${Date.now().toString().slice(-5)}`,
      appVersion: clientVersion,
      osPlatform: navigator.userAgent.includes('Win') ? 'Windows 11' : navigator.userAgent.includes('Mac') ? 'macOS' : 'Linux',
      category: 'Update Installation Issue',
      severity: 'Critical Blocker',
      title: 'Failed or stuck during mandatory force update',
      description: issueDesc.trim(),
    });

    setIssueSent(true);
    setTimeout(() => {
      setShowIssueModal(false);
      setIssueSent(false);
      setIssueDesc('');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-xl overflow-hidden text-left flex flex-col">
        {/* Urgent Header Banner */}
        <div className="bg-linear-to-r from-amber-600 via-rose-600 to-rose-700 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase bg-black/20 px-2 py-0.5 rounded text-amber-200">
                MANDATORY PLATFORM UPDATE
              </span>
              <h2 className="text-lg font-bold leading-tight mt-0.5">Critical Software Update Required</h2>
            </div>
          </div>

          <span className="text-xs font-mono bg-white/20 px-2 py-1 rounded font-bold">
            Required: {updateConfig.minRequiredVersion}
          </span>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          {/* Warning Message */}
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
            <div className="text-[13px] text-amber-900 leading-relaxed">
              <p className="font-semibold">{updateConfig.forceUpdateMessage}</p>
              <p className="text-[12px] text-amber-700 mt-1">
                Your current installed version is <strong className="font-mono">{clientVersion}</strong>. You must install{' '}
                <strong className="font-mono">{updateConfig.minRequiredVersion}</strong> to access your tests, study plan, and synced materials.
              </p>
            </div>
          </div>

          {/* Version Highlights */}
          {latestRelease && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold text-slate-700 uppercase tracking-wide">
                  What&apos;s New in {latestRelease.version} ({latestRelease.buildNumber})
                </span>
                <span className="text-[11px] font-medium text-slate-500">{latestRelease.packageFileSize}</span>
              </div>

              <div className="text-[13px] font-semibold text-[#0A2540]">{latestRelease.title}</div>

              <ul className="space-y-1.5 text-[12px] text-slate-600 pl-1">
                {latestRelease.changelog.slice(0, 4).map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#0052CC] font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Update Progress Meter */}
          {isUpdating && (
            <div className="space-y-2 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="flex items-center justify-between text-[12px] font-semibold text-blue-900">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping" />
                  <span>{updateStep}</span>
                </span>
                <span className="font-mono">{updateProgress}%</span>
              </div>
              <div className="w-full bg-blue-200 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#0052CC] h-full transition-all duration-300 ease-out"
                  style={{ width: `${updateProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Complete Success Notice */}
          {isUpdateComplete && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-900">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
              <div>
                <div className="font-bold text-[14px]">Update Complete!</div>
                <div className="text-[12px] text-emerald-700">
                  Notutorr IAS is now running {updateConfig.minRequiredVersion}. You may now continue your study sessions.
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              onClick={() => setShowIssueModal(true)}
              className="text-[12px] text-slate-500 hover:text-slate-700 underline flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Experiencing problems updating? Report issue</span>
            </button>

            {!isUpdateComplete ? (
              <button
                disabled={isUpdating}
                onClick={handleStartUpdate}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0052CC] hover:bg-[#0047B3] disabled:opacity-50 text-white text-[14px] font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
              >
                <DownloadCloud className="w-4 h-4" />
                <span>{isUpdating ? 'Installing Update...' : `Download & Update to ${updateConfig.minRequiredVersion}`}</span>
              </button>
            ) : (
              <button
                onClick={() => setIsUpdateComplete(false)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-[14px] font-bold rounded-xl shadow-lg transition-all"
              >
                <span>Launch Updated Software</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Nested Issue Report Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 z-110 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-[15px] text-[#0A2540]">Report Software Update Problem</h3>
              <button onClick={() => setShowIssueModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {issueSent ? (
              <div className="py-6 text-center space-y-2 text-emerald-600">
                <CheckCircle2 className="w-10 h-10 mx-auto" />
                <p className="font-bold text-[14px]">Issue Sent to Academy Tech Lead!</p>
                <p className="text-[12px] text-slate-500">Our engineering desk has received your problem report.</p>
              </div>
            ) : (
              <form onSubmit={handleSendIssue} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={issueName}
                    onChange={(e) => setIssueName(e.target.value)}
                    placeholder="Candidate Name"
                    className="w-full px-3 py-1.5 bg-slate-50 border rounded text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={issueEmail}
                    onChange={(e) => setIssueEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full px-3 py-1.5 bg-slate-50 border rounded text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Describe the Problem Encountered *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={issueDesc}
                    onChange={(e) => setIssueDesc(e.target.value)}
                    placeholder="e.g. Download gets stuck at 48% or installer gives permissions error..."
                    className="w-full px-3 py-1.5 bg-slate-50 border rounded text-[13px]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowIssueModal(false)}
                    className="px-3 py-1.5 border rounded text-[12px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded text-[12px]"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
