import React, { useState, useEffect } from 'react';
import {
  Settings,
  Shield,
  Save,
  CheckCircle2,
  AlertTriangle,
  Download,
  Upload,
  RefreshCw,
  Building,
  Mail,
  Phone,
  Calendar,
  Layers,
  Image as ImageIcon,
  BookOpen,
  BarChart3,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { adminService } from '../../../services/adminService';
import { PlatformSettingsConfig, AdminPageId } from '../../../types/admin';

interface SettingsAdminPageProps {
  onNavigateToPage?: (pageId: AdminPageId) => void;
}

export const SettingsAdminPage: React.FC<SettingsAdminPageProps> = ({ onNavigateToPage }) => {
  const [settings, setSettings] = useState<PlatformSettingsConfig>(() =>
    adminService.getPlatformSettings()
  );
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      setSettings(adminService.getPlatformSettings());
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const showToast = (msg: string) => {
    setSaveStatus(msg);
    setTimeout(() => setSaveStatus(null), 3500);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    adminService.updatePlatformSettings(settings);
    showToast('✓ Academy platform settings updated & saved successfully!');
  };

  const handleToggle = (key: keyof PlatformSettingsConfig) => {
    const updated = {
      ...settings,
      [key]: !settings[key],
    };
    setSettings(updated);
    adminService.updatePlatformSettings(updated);
    showToast(`Toggled ${String(key)}: ${updated[key] ? 'Enabled' : 'Disabled'}`);
  };

  const handleExportJSON = () => {
    const dataStr = adminService.exportPlatformConfigJSON();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `notutorr_academy_config_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('✓ Academy configuration exported as JSON successfully.');
  };

  const handleImportJSON = () => {
    if (!importJsonText.trim()) return;
    const ok = adminService.importPlatformConfigJSON(importJsonText.trim());
    if (ok) {
      setShowImportModal(false);
      setImportJsonText('');
      showToast('✓ Configuration JSON restored successfully!');
    } else {
      alert('Invalid JSON configuration. Please check the file syntax.');
    }
  };

  const handleResetDefaults = () => {
    adminService.resetToDefaults();
    setShowResetModal(false);
    showToast('✓ Platform restored to default academy seed configuration.');
  };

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
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-slate-100 text-slate-800 rounded">
              SYSTEM & GOVERNANCE
            </span>
            <span className="text-slate-400 text-[12px]">•</span>
            <span className="text-[12px] text-slate-500 font-medium">Academy Configuration & Controls</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0A2540] tracking-tight">Platform Settings</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Configure institutional branding, operational feature toggles, security boundaries, and backups
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportJSON}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-[13px] font-medium rounded-lg shadow-2xs transition-all"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export Backup JSON</span>
          </button>
          <button
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-[13px] font-medium rounded-lg shadow-2xs transition-all"
          >
            <Upload className="w-4 h-4 text-slate-500" />
            <span>Restore JSON</span>
          </button>
        </div>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Section 1: Institutional Branding */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-[#EAEAEA] flex items-center gap-2 bg-slate-50">
            <Building className="w-4 h-4 text-[#0052CC]" />
            <h2 className="text-[14px] font-bold text-[#0A2540]">Institutional Branding & Identity</h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">
                Academy Name
              </label>
              <input
                type="text"
                value={settings.academyName}
                onChange={(e) => setSettings({ ...settings, academyName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] font-semibold text-[#0A2540] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">
                Tagline / Motto
              </label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] text-[#0A2540] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">
                Support & Inquiries Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] text-[#0A2540] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">
                Official Helpline / WhatsApp Phone
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={settings.helplinePhone}
                  onChange={(e) => setSettings({ ...settings, helplinePhone: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] text-[#0A2540] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">
                Academic Batch Target Year
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={settings.academicYear}
                  onChange={(e) => setSettings({ ...settings, academicYear: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] text-[#0A2540] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">
                Portal Version & Architecture
              </label>
              <input
                type="text"
                disabled
                value={settings.portalVersion}
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-[13px] font-mono text-slate-600 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Operational Feature Toggles */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#0052CC]" />
              <h2 className="text-[14px] font-bold text-[#0A2540]">Platform Operational Governance & Toggles</h2>
            </div>
            <span className="text-[11px] text-slate-500">Instant Live System Flags</span>
          </div>

          <div className="p-6 divide-y divide-slate-100">
            {/* Maintenance Mode */}
            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-[13px] text-[#0A2540]">Maintenance Mode</div>
                <div className="text-[12px] text-slate-500">
                  When enabled, displays an academic maintenance banner across the student application.
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('maintenanceMode')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all ${
                  settings.maintenanceMode
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {settings.maintenanceMode ? 'ENABLED (ACTIVE)' : 'DISABLED (OFF)'}
              </button>
            </div>

            {/* Candidate Registration */}
            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-[13px] text-[#0A2540]">Aspirant Registrations</div>
                <div className="text-[12px] text-slate-500">
                  Allow new aspirants to register and create candidate profiles on the platform.
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('allowRegistrations')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all ${
                  settings.allowRegistrations
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {settings.allowRegistrations ? 'OPEN' : 'CLOSED'}
              </button>
            </div>

            {/* AI Tutor Active */}
            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-[13px] text-[#0A2540]">Ask AI Tutor Engine</div>
                <div className="text-[12px] text-slate-500">
                  Enable or temporarily throttle 24/7 AI UPSC Concept Clarification queries.
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('aiTutorActive')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all ${
                  settings.aiTutorActive
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {settings.aiTutorActive ? 'ACTIVE' : 'PAUSED'}
              </button>
            </div>

            {/* Officers Space Active */}
            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-[13px] text-[#0A2540]">Officers Space Discussion Forum</div>
                <div className="text-[12px] text-slate-500">
                  Allow candidates to participate in group peer debates and discussion threads.
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('officersSpaceActive')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all ${
                  settings.officersSpaceActive
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {settings.officersSpaceActive ? 'OPEN' : 'LOCKED'}
              </button>
            </div>
          </div>
        </div>

        {/* Section 3: Specialized Shortcuts */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6">
          <h2 className="text-[14px] font-bold text-[#0A2540] mb-3">
            Quick Jump to Specialized Management Hubs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => onNavigateToPage?.('media-banners')}
              className="flex items-center gap-3 p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 rounded-xl transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-[#0052CC] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[13px] font-bold text-[#0A2540]">Software Banners Hub</div>
                <div className="text-[11px] text-slate-500">Manage all 8 page banners</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateToPage?.('notutorr-courses')}
              className="flex items-center gap-3 p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 rounded-xl transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[13px] font-bold text-[#0A2540]">Course Catalog</div>
                <div className="text-[11px] text-slate-500">Modules, videos & notes</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateToPage?.('aspirants-performance')}
              className="flex items-center gap-3 p-3.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 rounded-xl transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[13px] font-bold text-[#0A2540]">Cohort Benchmarks</div>
                <div className="text-[11px] text-slate-500">Cutoffs & percentile curves</div>
              </div>
            </button>
          </div>
        </div>

        {/* Save & Reset Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg text-[13px] font-semibold transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reset Platform to Default Seed Data</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0052CC] hover:bg-[#0047B3] text-white text-[13px] font-bold rounded-lg shadow-xs transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings Changes</span>
          </button>
        </div>
      </form>

      {/* Modal: Restore JSON */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-[#EAEAEA] flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#0052CC]" />
                <h3 className="font-bold text-[16px] text-[#0A2540]">Restore Academy Configuration</h3>
              </div>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-[13px] text-slate-600">
                Paste your previously exported academy configuration JSON below to restore all platform banners, courses, mock tests, and candidate records.
              </p>
              <textarea
                rows={8}
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                placeholder='{"homePage": {...}, "courses": [...]}'
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-[11px] text-slate-800 focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
              />

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-[13px] font-medium rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportJSON}
                  className="px-4 py-2 bg-[#0052CC] hover:bg-[#0047B3] text-white text-[13px] font-semibold rounded-lg shadow-xs"
                >
                  Apply & Restore
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Reset Confirmation */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-[16px] text-[#0A2540]">Reset Platform to Defaults?</h3>
              <p className="text-[13px] text-slate-600">
                This will reset all academy configuration, banner customizations, and test records back to the factory defaults.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border-t border-[#EAEAEA] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-[13px] font-medium rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-bold rounded-lg shadow-xs"
              >
                Yes, Reset Defaults
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
