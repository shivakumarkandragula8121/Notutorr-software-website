import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  UploadCloud,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Download,
  Users,
  HardDrive,
  Activity,
  Plus,
  Search,
  Filter,
  Trash2,
  ExternalLink,
  MessageSquare,
  Bug,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Eye,
  FileCode,
  Check,
  Clock,
  Laptop,
} from 'lucide-react';
import { adminService } from '../../../services/adminService';
import {
  SoftwareUpdateConfig,
  SoftwareVersionRelease,
  SoftwareFeedbackReport,
} from '../../../types/admin';

export const SoftwareUpdateAdminPage: React.FC = () => {
  const [updateConfig, setUpdateConfig] = useState<SoftwareUpdateConfig>(() =>
    adminService.getSoftwareUpdateConfig()
  );
  const [feedbackList, setFeedbackList] = useState<SoftwareFeedbackReport[]>(() =>
    adminService.getSoftwareFeedback()
  );

  const [activeTab, setActiveTab] = useState<'versions' | 'feedback' | 'publish'>('versions');
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Filter states for feedback
  const [feedbackCategoryFilter, setFeedbackCategoryFilter] = useState<string>('all');
  const [feedbackSeverityFilter, setFeedbackSeverityFilter] = useState<string>('all');
  const [feedbackStatusFilter, setFeedbackStatusFilter] = useState<string>('all');
  const [feedbackSearch, setFeedbackSearch] = useState<string>('');

  // Modals
  const [showDeployModal, setShowDeployModal] = useState(false);
  const [showLogIssueModal, setShowLogIssueModal] = useState(false);
  const [selectedReleaseForChangelog, setSelectedReleaseForChangelog] = useState<SoftwareVersionRelease | null>(null);
  const [selectedFeedbackForReply, setSelectedFeedbackForReply] = useState<SoftwareFeedbackReport | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState<SoftwareFeedbackReport['status']>('Investigating');
  const [replyResolvedVersion, setReplyResolvedVersion] = useState('');

  // Publish Form States
  const [newVersion, setNewVersion] = useState('v2.6.0');
  const [newBuild, setNewBuild] = useState('Build 2604');
  const [newReleaseType, setNewReleaseType] = useState<SoftwareVersionRelease['releaseType']>('Major Release');
  const [newTitle, setNewTitle] = useState('');
  const [newChangelogRaw, setNewChangelogRaw] = useState(
    '• Added All-India Mock Test percentile rank engine\n• Offline syllabus sync with conflict-free merge\n• Fixed mock test background timer suspension bug'
  );
  const [newPackageName, setNewPackageName] = useState('Notutorr-Setup-v2.6.0.exe');
  const [newPackageSize, setNewPackageSize] = useState('142.5 MB');
  const [newDownloadUrl, setNewDownloadUrl] = useState('https://downloads.notutorr.in/releases/Notutorr-Setup-v2.6.0.exe');
  const [newSha256, setNewSha256] = useState('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  const [newMinOs, setNewMinOs] = useState('Windows 10/11 (64-bit), macOS 12+, Linux x64');
  const [setAsCurrentLive, setSetAsCurrentLive] = useState(true);
  const [enableForceForNewVersion, setEnableForceForNewVersion] = useState(true);

  // Manual Bug/Feedback Form States
  const [manualCandidateName, setManualCandidateName] = useState('');
  const [manualCandidateEmail, setManualCandidateEmail] = useState('');
  const [manualAppVersion, setManualAppVersion] = useState('v2.5.0');
  const [manualOs, setManualOs] = useState('Windows 11 (64-bit)');
  const [manualCategory, setManualCategory] = useState<SoftwareFeedbackReport['category']>('Bug / Crash Report');
  const [manualSeverity, setManualSeverity] = useState<SoftwareFeedbackReport['severity']>('High');
  const [manualTitle, setManualTitle] = useState('');
  const [manualDescription, setManualDescription] = useState('');

  const loadData = () => {
    setUpdateConfig(adminService.getSoftwareUpdateConfig());
    setFeedbackList(adminService.getSoftwareFeedback());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('notutorr:admin_updated', loadData);
    return () => window.removeEventListener('notutorr:admin_updated', loadData);
  }, []);

  const showToast = (msg: string) => {
    setSaveStatus(msg);
    setTimeout(() => setSaveStatus(null), 3500);
  };

  // Force Update Toggle Handler
  const handleToggleForceUpdate = () => {
    const nextState = !updateConfig.forceUpdateEnabled;
    adminService.setForceUpdate(nextState, updateConfig.currentVersion);
    showToast(
      nextState
        ? '⚠️ FORCE UPDATE ACTIVATED! All users on older versions will see a blocking popup window.'
        : 'Force update disabled. Updates are now optional for existing users.'
    );
  };

  // Publish New Version
  const handleDeployRelease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVersion.trim() || !newTitle.trim()) return;

    const changelog = newChangelogRaw
      .split('\n')
      .map((l) => l.replace(/^•\s*/, '').trim())
      .filter(Boolean);

    const created = adminService.publishNewRelease(
      {
        version: newVersion.trim(),
        buildNumber: newBuild.trim(),
        releaseType: newReleaseType,
        title: newTitle.trim(),
        changelog,
        packageFileName: newPackageName.trim(),
        packageFileSize: newPackageSize.trim(),
        downloadUrl: newDownloadUrl.trim(),
        sha256Checksum: newSha256.trim(),
        minOsVersion: newMinOs.trim(),
      },
      setAsCurrentLive,
      enableForceForNewVersion
    );

    setShowDeployModal(false);
    setActiveTab('versions');
    showToast(
      `✓ Software ${created.version} (${created.buildNumber}) successfully published live${
        enableForceForNewVersion ? ' with FORCE UPDATE ON!' : '!'
      }`
    );
  };

  // Set version as live
  const handleSetLive = (releaseId: string) => {
    adminService.setCurrentLiveRelease(releaseId);
    showToast('Updated active production release.');
  };

  // Manual Feedback Submission
  const handleAddManualFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualDescription.trim()) return;

    adminService.addSoftwareFeedback({
      candidateName: manualCandidateName.trim() || 'Anonymous Candidate',
      candidateEmail: manualCandidateEmail.trim() || 'candidate@notutorr.in',
      candidateId: `ASP-${Date.now().toString().slice(-5)}`,
      appVersion: manualAppVersion,
      osPlatform: manualOs,
      category: manualCategory,
      severity: manualSeverity,
      title: manualTitle.trim(),
      description: manualDescription.trim(),
    });

    setShowLogIssueModal(false);
    setManualTitle('');
    setManualDescription('');
    setManualCandidateName('');
    showToast('✓ User software issue report logged into feedback center.');
  };

  // Reply / Update Feedback Status
  const handleSaveFeedbackReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFeedbackForReply) return;

    adminService.updateFeedbackStatus(
      selectedFeedbackForReply.id,
      replyStatus,
      replyText.trim() || selectedFeedbackForReply.adminResponse,
      replyResolvedVersion.trim() || undefined
    );

    setSelectedFeedbackForReply(null);
    setReplyText('');
    showToast('Feedback status and engineering response updated.');
  };

  // Delete Feedback
  const handleDeleteFeedback = (id: string) => {
    adminService.deleteFeedback(id);
    showToast('Report removed from feedback inbox.');
  };

  // Filter feedback
  const filteredFeedback = feedbackList.filter((f) => {
    if (feedbackCategoryFilter !== 'all' && f.category !== feedbackCategoryFilter) return false;
    if (feedbackSeverityFilter !== 'all' && f.severity !== feedbackSeverityFilter) return false;
    if (feedbackStatusFilter !== 'all' && f.status !== feedbackStatusFilter) return false;
    if (feedbackSearch.trim()) {
      const q = feedbackSearch.toLowerCase();
      return (
        f.title.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.candidateName.toLowerCase().includes(q) ||
        f.candidateEmail.toLowerCase().includes(q) ||
        f.appVersion.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalDownloads = updateConfig.releases.reduce((acc, r) => acc + (r.downloadCount || 0), 0);
  const totalInstalls = updateConfig.releases.reduce((acc, r) => acc + (r.installCount || 0), 0);
  const totalActiveUsers = updateConfig.releases.reduce((acc, r) => acc + (r.activeUsersCount || 0), 0);
  const openFeedbackCount = feedbackList.filter((f) => f.status === 'New' || f.status === 'Investigating').length;

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {saveStatus && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#0A2540] text-white text-[13px] font-medium rounded-xl shadow-xl border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{saveStatus}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#EAEAEA]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-purple-100 text-purple-900 rounded">
              MODULE 16 · RELEASE ENGINE
            </span>
            <span className="text-slate-400 text-[12px]">•</span>
            <span className="text-[12px] text-slate-500 font-medium">Software Update & Version Governance</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0A2540] tracking-tight">Software Update & Feedback Hub</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Deploy desktop application updates, control mandatory force updates, monitor version adoption, and resolve user bug reports
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowLogIssueModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-[13px] font-semibold rounded-lg shadow-2xs transition-all"
          >
            <Bug className="w-4 h-4 text-rose-600" />
            <span>+ Log Problem / Bug</span>
          </button>
          <button
            onClick={() => setShowDeployModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0052CC] hover:bg-[#0047B3] text-white text-[13px] font-bold rounded-lg shadow-xs transition-all"
          >
            <UploadCloud className="w-4 h-4" />
            <span>+ Upload & Deploy New Version</span>
          </button>
        </div>
      </div>

      {/* Prominent Force Update Master Control Bar */}
      <div
        className={`p-5 rounded-2xl border transition-all ${
          updateConfig.forceUpdateEnabled
            ? 'bg-rose-50/80 border-rose-300 shadow-sm'
            : 'bg-white border-slate-200 shadow-2xs'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                updateConfig.forceUpdateEnabled ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-[15px] font-bold text-[#0A2540]">Mandatory Force Update Switch</span>
                <span
                  className={`px-2 py-0.5 text-[10px] font-extrabold uppercase rounded ${
                    updateConfig.forceUpdateEnabled
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {updateConfig.forceUpdateEnabled ? 'FORCE UPDATE ON' : 'FORCE UPDATE OFF'}
                </span>
              </div>
              <p className="text-[12px] text-slate-600 mt-1 max-w-2xl leading-relaxed">
                When enabled, all students running an older version receive an unclosable blocking popup window requiring them to update to{' '}
                <strong className="font-mono text-[#0A2540]">{updateConfig.minRequiredVersion}</strong> before they can access the software.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-[11px] font-bold text-slate-500 uppercase">Target Version</div>
              <div className="font-mono font-bold text-[14px] text-[#0A2540]">{updateConfig.minRequiredVersion}</div>
            </div>

            <button
              onClick={handleToggleForceUpdate}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-[13px] transition-all shadow-xs ${
                updateConfig.forceUpdateEnabled
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-slate-900 hover:bg-black text-white'
              }`}
            >
              {updateConfig.forceUpdateEnabled ? (
                <>
                  <ToggleRight className="w-5 h-5 text-rose-200" />
                  <span>Disable Force Update</span>
                </>
              ) : (
                <>
                  <ToggleLeft className="w-5 h-5 text-slate-400" />
                  <span>Turn ON Force Update</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* KPI Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-[12px] font-semibold uppercase">
            <span>Current Production</span>
            <Laptop className="w-4 h-4 text-[#0052CC]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[#0A2540]">{updateConfig.currentVersion}</span>
            <span className="text-[11px] text-slate-500 font-mono">({updateConfig.currentBuild})</span>
          </div>
          <p className="text-[11px] text-emerald-600 mt-1 font-medium">✓ Active for new installs</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-[12px] font-semibold uppercase">
            <span>Total Package Downloads</span>
            <Download className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0A2540]">{totalDownloads.toLocaleString()}</span>
            <span className="text-[11px] text-indigo-600 font-medium">{totalInstalls.toLocaleString()} installed</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Across all released versions</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-[12px] font-semibold uppercase">
            <span>Active Software Users</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0A2540]">{totalActiveUsers.toLocaleString()}</span>
            <span className="text-[11px] text-emerald-600 font-medium">Daily Active Sessions</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Live synchronized candidate clients</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-[12px] font-semibold uppercase">
            <span>User Bug & Problem Reports</span>
            <Bug className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0A2540]">{feedbackList.length}</span>
            <span className="text-[11px] text-rose-600 font-medium">{openFeedbackCount} pending</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Direct candidate feedback channel</p>
        </div>
      </div>

      {/* Tabs & Navigation */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-2 rounded-xl border border-[#EAEAEA]">
        <div className="flex items-center gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('versions')}
            className={`px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap ${
              activeTab === 'versions'
                ? 'bg-[#0052CC] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Version History & Metrics ({updateConfig.releases.length})
          </button>
          <button
            onClick={() => setActiveTab('feedback')}
            className={`px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'feedback'
                ? 'bg-[#0052CC] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>Software Issues & User Feedback ({feedbackList.length})</span>
            {openFeedbackCount > 0 && (
              <span className="px-1.5 py-0.2 bg-rose-500 text-white text-[10px] font-bold rounded-full">
                {openFeedbackCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'versions' && (
            <span className="text-[12px] text-slate-500 font-medium px-2">
              Showing all desktop release channels
            </span>
          )}
        </div>
      </div>

      {/* Tab 1: Version History & User Adoption Metrics */}
      {activeTab === 'versions' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
            <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
              <div>
                <h2 className="text-[14px] font-bold text-[#0A2540]">Software Release History & Adoption Analytics</h2>
                <p className="text-[11px] text-slate-500">
                  Track download volume, actual installations, active student users, and adoption curves per build
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-500 font-semibold">
                Active Version: {updateConfig.currentVersion}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-[#EAEAEA]">
                    <th className="py-3 px-4 w-12">S.No</th>
                    <th className="py-3 px-4">Version & Build</th>
                    <th className="py-3 px-4">Release Title & Type</th>
                    <th className="py-3 px-4">Release Date</th>
                    <th className="py-3 px-4">Package & Size</th>
                    <th className="py-3 px-4">Downloads</th>
                    <th className="py-3 px-4">Installed</th>
                    <th className="py-3 px-4">Active Users</th>
                    <th className="py-3 px-4">Adoption</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {updateConfig.releases.map((rel, idx) => {
                    const isLive = rel.version === updateConfig.currentVersion;
                    const isForceTarget =
                      updateConfig.forceUpdateEnabled && rel.version === updateConfig.minRequiredVersion;

                    return (
                      <tr key={rel.id} className={`hover:bg-slate-50/70 transition-colors ${isLive ? 'bg-blue-50/30' : ''}`}>
                        <td className="py-3.5 px-4 text-slate-400 font-mono text-[12px]">{idx + 1}</td>
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-bold text-[14px] text-[#0A2540]">{rel.version}</div>
                          <div className="text-[11px] font-mono text-slate-500">{rel.buildNumber}</div>
                        </td>
                        <td className="py-3.5 px-4 max-w-xs">
                          <div className="font-semibold text-[#0A2540] truncate" title={rel.title}>
                            {rel.title}
                          </div>
                          <span
                            className={`inline-block px-1.5 py-0.2 rounded text-[10px] font-bold uppercase mt-0.5 ${
                              rel.releaseType === 'Major Release'
                                ? 'bg-purple-100 text-purple-800'
                                : rel.releaseType === 'Security Hotfix'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {rel.releaseType}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 text-[12px] whitespace-nowrap">
                          {new Date(rel.releaseDate).toLocaleDateString([], {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-mono text-[11px] text-slate-700 truncate max-w-[140px]" title={rel.packageFileName}>
                            {rel.packageFileName}
                          </div>
                          <div className="text-[11px] text-slate-500">{rel.packageFileSize}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-[#0A2540]">
                          {(rel.downloadCount || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-emerald-700">
                          {(rel.installCount || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-indigo-700">
                          {(rel.activeUsersCount || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 min-w-[120px]">
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-slate-200 h-2 rounded-full overflow-hidden">
                              <div
                                className="bg-[#0052CC] h-full"
                                style={{ width: `${Math.min(rel.adoptionPercentage || 0, 100)}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-mono text-slate-600 font-bold">
                              {rel.adoptionPercentage || 0}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col gap-1 items-start">
                            {isLive && (
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded uppercase">
                                CURRENT LIVE
                              </span>
                            )}
                            {isForceTarget && (
                              <span className="px-2 py-0.5 bg-rose-100 text-rose-800 font-bold text-[10px] rounded uppercase animate-pulse">
                                MANDATORY
                              </span>
                            )}
                            {!isLive && !isForceTarget && (
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-medium text-[10px] rounded uppercase">
                                ARCHIVED
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedReleaseForChangelog(rel)}
                              className="p-1.5 text-slate-400 hover:text-[#0052CC] hover:bg-blue-50 rounded-lg transition-colors"
                              title="View Changelog / Release Notes"
                            >
                              <FileCode className="w-4 h-4" />
                            </button>
                            {!isLive && (
                              <button
                                onClick={() => handleSetLive(rel.id)}
                                className="px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-lg transition-all"
                              >
                                Set Live
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: User Software Problems & Feedback Hub */}
      {activeTab === 'feedback' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-3 rounded-xl border border-[#EAEAEA] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-slate-500 text-[12px] font-medium mr-1">
                <Filter className="w-3.5 h-3.5" />
                <span>Filters:</span>
              </div>

              {/* Category Filter */}
              <select
                value={feedbackCategoryFilter}
                onChange={(e) => setFeedbackCategoryFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] text-slate-700"
              >
                <option value="all">All Categories</option>
                <option value="Bug / Crash Report">Bugs & Crashes</option>
                <option value="Update Installation Issue">Installation / Update Issues</option>
                <option value="Performance / Lag">Performance & Lag</option>
                <option value="Feature Request">Feature Requests</option>
                <option value="UI / UX Feedback">UI / UX Feedback</option>
              </select>

              {/* Severity Filter */}
              <select
                value={feedbackSeverityFilter}
                onChange={(e) => setFeedbackSeverityFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] text-slate-700"
              >
                <option value="all">All Severities</option>
                <option value="Critical Blocker">Critical Blocker</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              {/* Status Filter */}
              <select
                value={feedbackStatusFilter}
                onChange={(e) => setFeedbackStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] text-slate-700"
              >
                <option value="all">All Statuses</option>
                <option value="New">New</option>
                <option value="Investigating">Investigating</option>
                <option value="Resolved in Next Build">Resolved in Next Build</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            {/* Search Input */}
            <div className="relative min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={feedbackSearch}
                onChange={(e) => setFeedbackSearch(e.target.value)}
                placeholder="Search feedback & bug reports..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] text-slate-800"
              />
            </div>
          </div>

          {/* Feedback Reports Table */}
          <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
            <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
              <div>
                <h2 className="text-[14px] font-bold text-[#0A2540]">Candidate Software Problems & Feedback Inbox</h2>
                <p className="text-[11px] text-slate-500">
                  Every software problem, crash log, and candidate improvement request submitted across desktop client versions
                </p>
              </div>
              <span className="text-[11px] font-bold bg-blue-50 text-[#0052CC] px-2 py-0.5 rounded">
                {filteredFeedback.length} Reports
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-[#EAEAEA]">
                    <th className="py-3 px-4 w-12">S.No</th>
                    <th className="py-3 px-4">Candidate & Contact</th>
                    <th className="py-3 px-4">Reported Version & OS</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Severity</th>
                    <th className="py-3 px-4">Problem Description</th>
                    <th className="py-3 px-4">Status & Tech Resolution</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredFeedback.map((f, idx) => (
                    <tr key={f.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 text-slate-400 font-mono text-[12px]">{idx + 1}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#0A2540]">{f.candidateName}</div>
                        <div className="text-[11px] text-slate-500">{f.candidateEmail}</div>
                        <div className="text-[10px] font-mono text-slate-400">{f.candidateId}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-[12px] bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded">
                          {f.appVersion}
                        </span>
                        <div className="text-[11px] text-slate-500 mt-1">{f.osPlatform}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-700">
                          {f.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            f.severity === 'Critical Blocker'
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : f.severity === 'High'
                              ? 'bg-amber-100 text-amber-800'
                              : f.severity === 'Medium'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {f.severity}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 max-w-sm">
                        <div className="font-semibold text-[#0A2540]">{f.title}</div>
                        <div className="text-[12px] text-slate-600 line-clamp-2 mt-0.5">{f.description}</div>
                        <div className="text-[10px] text-slate-400 mt-1">
                          Reported on {new Date(f.createdAt || f.submittedAt || Date.now()).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              f.status === 'New'
                                ? 'bg-amber-100 text-amber-800'
                                : f.status === 'Investigating'
                                ? 'bg-blue-100 text-blue-800'
                                : f.status === 'Resolved in Next Build'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {f.status}
                          </span>
                          {f.adminResponse && (
                            <div className="text-[11px] text-slate-500 line-clamp-1 italic max-w-xs">
                              &ldquo;{f.adminResponse}&rdquo;
                            </div>
                          )}
                          {f.resolvedInVersion && (
                            <span className="text-[10px] font-mono font-bold text-emerald-700">
                              Resolved in {f.resolvedInVersion}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedFeedbackForReply(f);
                              setReplyStatus(f.status);
                              setReplyText(f.adminResponse || '');
                              setReplyResolvedVersion(f.resolvedInVersion || '');
                            }}
                            className="p-1.5 text-slate-400 hover:text-[#0052CC] hover:bg-blue-50 rounded-lg transition-colors"
                            title="Update Status & Respond"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteFeedback(f.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Report"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredFeedback.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        No software problems or feedback match your filter criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal 1: Deploy New Software Release */}
      {showDeployModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-[#EAEAEA] flex items-center justify-between bg-slate-50 sticky top-0 z-10">
              <div className="flex items-center gap-2.5">
                <UploadCloud className="w-5 h-5 text-[#0052CC]" />
                <h3 className="font-bold text-[16px] text-[#0A2540]">Deploy New Software Version</h3>
              </div>
              <button
                onClick={() => setShowDeployModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDeployRelease} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Version Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={newVersion}
                    onChange={(e) => setNewVersion(e.target.value)}
                    placeholder="v2.6.0"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-[13px] font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Build Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={newBuild}
                    onChange={(e) => setNewBuild(e.target.value)}
                    placeholder="Build 2604"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Release Type
                  </label>
                  <select
                    value={newReleaseType}
                    onChange={(e) => setNewReleaseType(e.target.value as SoftwareVersionRelease['releaseType'])}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px]"
                  >
                    <option value="Major Release">Major Release</option>
                    <option value="Minor Update">Minor Update</option>
                    <option value="Security Hotfix">Security Hotfix</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Release Title / Summary *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Prelims 2027 Sprint Engine, Offline Sync & High-DPI UI"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Changelog / Release Notes (One item per line) *
                </label>
                <textarea
                  required
                  rows={4}
                  value={newChangelogRaw}
                  onChange={(e) => setNewChangelogRaw(e.target.value)}
                  placeholder="• Added new feature...&#10;• Fixed timer bug...&#10;• Optimized memory footprint..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[12px] font-mono leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Setup Package File Name
                  </label>
                  <input
                    type="text"
                    value={newPackageName}
                    onChange={(e) => setNewPackageName(e.target.value)}
                    placeholder="Notutorr-Setup-v2.6.0.exe"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-[12px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Package File Size
                  </label>
                  <input
                    type="text"
                    value={newPackageSize}
                    onChange={(e) => setNewPackageSize(e.target.value)}
                    placeholder="142.5 MB"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[12px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Package CDN Download URL
                </label>
                <input
                  type="url"
                  value={newDownloadUrl}
                  onChange={(e) => setNewDownloadUrl(e.target.value)}
                  placeholder="https://downloads.notutorr.in/releases/..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-[12px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    SHA-256 Checksum
                  </label>
                  <input
                    type="text"
                    value={newSha256}
                    onChange={(e) => setNewSha256(e.target.value)}
                    placeholder="e3b0c44298fc1c149afbf4..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-[11px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Supported Platforms
                  </label>
                  <input
                    type="text"
                    value={newMinOs}
                    onChange={(e) => setNewMinOs(e.target.value)}
                    placeholder="Windows 10/11, macOS 12+, Linux x64"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[12px]"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="pt-2 space-y-2 border-t border-slate-200">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={setAsCurrentLive}
                    onChange={(e) => setSetAsCurrentLive(e.target.checked)}
                    className="w-4 h-4 rounded text-[#0052CC]"
                  />
                  <span className="text-[13px] font-bold text-slate-800">
                    Set this as the Active Live Production Release
                  </span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer p-2.5 bg-rose-50 border border-rose-200 rounded-lg">
                  <input
                    type="checkbox"
                    checked={enableForceForNewVersion}
                    onChange={(e) => setEnableForceForNewVersion(e.target.checked)}
                    className="w-4 h-4 rounded text-rose-600"
                  />
                  <span className="text-[13px] font-bold text-rose-900">
                    Turn ON Mandatory Force Update for this version (Users cannot use app without updating)
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EAEAEA]">
                <button
                  type="button"
                  onClick={() => setShowDeployModal(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-[13px] font-medium rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0052CC] hover:bg-[#0047B3] text-white text-[13px] font-bold rounded-lg shadow-xs"
                >
                  Deploy Version Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: View Changelog */}
      {selectedReleaseForChangelog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-[#EAEAEA] flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-[#0052CC]" />
                <h3 className="font-bold text-[16px] text-[#0A2540]">
                  {selectedReleaseForChangelog.version} ({selectedReleaseForChangelog.buildNumber}) Release Notes
                </h3>
              </div>
              <button
                onClick={() => setSelectedReleaseForChangelog(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <div className="text-[14px] font-bold text-[#0A2540]">{selectedReleaseForChangelog.title}</div>
                <div className="text-[12px] text-slate-500 mt-0.5">
                  Released on {new Date(selectedReleaseForChangelog.releaseDate).toLocaleDateString()} • {selectedReleaseForChangelog.packageFileSize}
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">Changelog Items</div>
                <ul className="space-y-1.5 text-[12px] text-slate-700 pl-1">
                  {selectedReleaseForChangelog.changelog.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#0052CC] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-[11px] font-mono text-slate-500 break-all bg-slate-100 p-2.5 rounded">
                SHA-256: {selectedReleaseForChangelog.sha256Checksum}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setSelectedReleaseForChangelog(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[13px] font-semibold rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Manual Bug / Feedback Log */}
      {showLogIssueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-[#EAEAEA] flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Bug className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-[16px] text-[#0A2540]">Log Candidate Software Problem / Bug</h3>
              </div>
              <button onClick={() => setShowLogIssueModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddManualFeedback} className="p-6 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Candidate Name</label>
                  <input
                    type="text"
                    value={manualCandidateName}
                    onChange={(e) => setManualCandidateName(e.target.value)}
                    placeholder="Aditya Vardhan"
                    className="w-full px-3 py-1.5 bg-slate-50 border rounded text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Candidate Email</label>
                  <input
                    type="email"
                    value={manualCandidateEmail}
                    onChange={(e) => setManualCandidateEmail(e.target.value)}
                    placeholder="candidate@notutorr.in"
                    className="w-full px-3 py-1.5 bg-slate-50 border rounded text-[13px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">App Version</label>
                  <input
                    type="text"
                    value={manualAppVersion}
                    onChange={(e) => setManualAppVersion(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border rounded text-[13px] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">OS Platform</label>
                  <input
                    type="text"
                    value={manualOs}
                    onChange={(e) => setManualOs(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border rounded text-[13px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Category</label>
                  <select
                    value={manualCategory}
                    onChange={(e) => setManualCategory(e.target.value as SoftwareFeedbackReport['category'])}
                    className="w-full px-3 py-1.5 bg-slate-50 border rounded text-[12px]"
                  >
                    <option value="Bug / Crash Report">Bug / Crash Report</option>
                    <option value="Update Installation Issue">Update Installation Issue</option>
                    <option value="Performance / Lag">Performance / Lag</option>
                    <option value="Feature Request">Feature Request</option>
                    <option value="UI / UX Feedback">UI / UX Feedback</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Severity</label>
                  <select
                    value={manualSeverity}
                    onChange={(e) => setManualSeverity(e.target.value as SoftwareFeedbackReport['severity'])}
                    className="w-full px-3 py-1.5 bg-slate-50 border rounded text-[12px]"
                  >
                    <option value="Critical Blocker">Critical Blocker</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Problem Title *</label>
                <input
                  type="text"
                  required
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  placeholder="e.g. Memory leak during 3-hour mock test review"
                  className="w-full px-3 py-1.5 bg-slate-50 border rounded text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Detailed Description *</label>
                <textarea
                  required
                  rows={3}
                  value={manualDescription}
                  onChange={(e) => setManualDescription(e.target.value)}
                  placeholder="Include reproduction steps, observed vs expected behavior..."
                  className="w-full px-3 py-1.5 bg-slate-50 border rounded text-[12px]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowLogIssueModal(false)}
                  className="px-3 py-1.5 border rounded text-[13px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded text-[13px]"
                >
                  Log Problem Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: Respond & Update Feedback Status */}
      {selectedFeedbackForReply && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-[#EAEAEA] flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#0052CC]" />
                <h3 className="font-bold text-[16px] text-[#0A2540]">Update Feedback & Engineering Response</h3>
              </div>
              <button onClick={() => setSelectedFeedbackForReply(null)} className="text-slate-400 hover:text-slate-600 p-1">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveFeedbackReply} className="p-6 space-y-4">
              <div className="bg-slate-50 p-3 rounded-lg border text-[13px]">
                <div className="font-bold text-[#0A2540]">{selectedFeedbackForReply.title}</div>
                <div className="text-[12px] text-slate-600 mt-1">{selectedFeedbackForReply.description}</div>
                <div className="text-[11px] text-slate-400 mt-2">
                  Reported by {selectedFeedbackForReply.candidateName} on {selectedFeedbackForReply.appVersion} ({selectedFeedbackForReply.osPlatform})
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Issue Status</label>
                  <select
                    value={replyStatus}
                    onChange={(e) => setReplyStatus(e.target.value as SoftwareFeedbackReport['status'])}
                    className="w-full px-3 py-2 bg-slate-50 border rounded text-[13px]"
                  >
                    <option value="New">New</option>
                    <option value="Investigating">Investigating</option>
                    <option value="Resolved in Next Build">Resolved in Next Build</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Resolved in Version</label>
                  <input
                    type="text"
                    value={replyResolvedVersion}
                    onChange={(e) => setReplyResolvedVersion(e.target.value)}
                    placeholder="e.g. v2.6.0"
                    className="w-full px-3 py-2 bg-slate-50 border rounded text-[13px] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Faculty / Engineering Response & Notes
                </label>
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="e.g. Bug verified in WebWorker clock tick. Patch applied and validated in v2.6.0 release..."
                  className="w-full px-3 py-2 bg-slate-50 border rounded text-[13px]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setSelectedFeedbackForReply(null)}
                  className="px-4 py-2 border rounded text-[13px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0052CC] hover:bg-[#0047B3] text-white font-bold rounded text-[13px]"
                >
                  Save Resolution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
