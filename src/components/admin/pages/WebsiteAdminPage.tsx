import React, { useState, useEffect, useRef } from 'react';
import {
  Globe,
  Save,
  RefreshCw,
  Mail,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Megaphone,
  Upload,
  Monitor,
  Apple,
  Share2,
  Trash2,
  Download,
  HardDrive,
  Filter,
  MessageSquare,
  Power,
  QrCode,
} from 'lucide-react';
import { getApiBase, ADMIN_TOKEN_KEY } from '../../../services/apiClient';
import { ADMIN_SAVE_STATE_EVENT } from '../../../services/adminService';
import { SoftwareReleaseManager } from './SoftwareReleaseManager';
import { WebsiteStatusManager } from './WebsiteStatusManager';
import { VisitingCardQrGenerator } from './VisitingCardQrGenerator';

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

type AdminTab = 'software' | 'social' | 'inquiries' | 'content' | 'status' | 'qr-card';

interface InquiryItem {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
  inquiryType?: string;
  purpose?: string;
  source?: string;
  message: string;
  submittedAt?: string;
  timestamp?: string;
  status?: 'pending' | 'contacted' | 'resolved';
}

const DEFAULT_CONFIG = {
  heroTagline: 'Version 2.5.0 Released · Standalone Desktop Software',
  heroHeadline: 'UPSC preparation, reimagined.',
  heroSubheadline:
    'A distraction-free desktop operating space developed for civil services aspirants. Structured Notutorr binders, daily editorial analysis, 15-year past papers, and a 24/7 AI syllabus mentor.',
  announcementTicker:
    'UPSC CSE 2027 Master Strategy Session & 15-Year Question Bank updated with model answers.',
  socialLinks: {
    instagram: 'https://instagram.com/notutorr',
    facebook: 'https://facebook.com/notutorr',
    youtube: 'https://youtube.com/@notutorr',
    twitter: 'https://x.com/notutorr',
    telegram: 'https://t.me/notutorr',
    whatsapp: '',
    linkedin: '',
  },
  software: {
    version: '2.5.0',
    releaseDate: 'November 28, 2026',
    channel: 'Stable Enterprise',
    windows: {
      filename: 'Notutorr-Setup-2.5.0.exe',
      size: '147.1 MB',
      sha256: '',
      externalUrl: '',
      uploadedAt: '',
    },
    macos: {
      filename: 'Notutorr-Study-Space-v2.5.0-macOS-Universal.zip',
      size: '15.7 MB',
      sha256: '',
      externalUrl: '',
      uploadedAt: '',
    },
  },
};

interface WebsiteAdminPageProps {
  initialTab?: AdminTab;
}

export const WebsiteAdminPage: React.FC<WebsiteAdminPageProps> = ({ initialTab = 'software' }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [config, setConfig] = useState<any>(DEFAULT_CONFIG);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inquiryFilter, setInquiryFilter] = useState<'all' | 'pending' | 'contacted' | 'resolved'>('all');
  const [expandedInquiryId, setExpandedInquiryId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Software upload state
  const [uploadingPlatform, setUploadingPlatform] = useState<'windows' | 'macos' | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const winFileInputRef = useRef<HTMLInputElement | null>(null);
  const macFileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchWebsiteData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cfgRes, inqRes] = await Promise.all([
        fetch(`${getApiBase()}/website/config`, { cache: 'no-store' }),
        fetch(`${getApiBase()}/website/inquiries`, { headers: getAuthHeaders(false), cache: 'no-store' }),
      ]);

      if (!cfgRes.ok) throw new Error('Backend offline');
      const cfgData = await cfgRes.json();
      if (cfgData.success && cfgData.data) {
        setConfig({
          ...DEFAULT_CONFIG,
          ...cfgData.data,
          socialLinks: { ...DEFAULT_CONFIG.socialLinks, ...(cfgData.data.socialLinks || {}) },
          software: {
            ...DEFAULT_CONFIG.software,
            ...(cfgData.data.software || {}),
            windows: { ...DEFAULT_CONFIG.software.windows, ...(cfgData.data.software?.windows || {}) },
            macos: { ...DEFAULT_CONFIG.software.macos, ...(cfgData.data.software?.macos || {}) },
          },
        });
      }

      if (inqRes.ok) {
        const inqData = await inqRes.json();
        if (inqData.success && Array.isArray(inqData.data)) {
          setInquiries(inqData.data);
        }
      } else {
        const errData = await inqRes.json().catch(() => ({}));
        setError(errData.message || 'Unable to load website enquiries. Please sign in again.');
      }
    } catch {
      // Static GitHub Pages fallback using localStorage so Admin Panel still works in browser preview
      try {
        const savedCfg = localStorage.getItem('notutorr_website_config');
        if (savedCfg) {
          const parsed = JSON.parse(savedCfg);
          setConfig({
            ...DEFAULT_CONFIG,
            ...parsed,
            socialLinks: { ...DEFAULT_CONFIG.socialLinks, ...(parsed.socialLinks || {}) },
            software: { ...DEFAULT_CONFIG.software, ...(parsed.software || {}) },
          });
        }
        const savedInq = localStorage.getItem('notutorr_website_inquiries');
        if (savedInq) {
          setInquiries(JSON.parse(savedInq));
        }
      } catch {
        // Ignore storage errors
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchInquiriesOnly = async () => {
    try {
      const inqRes = await fetch(`${getApiBase()}/website/inquiries`, {
        headers: getAuthHeaders(false),
        cache: 'no-store',
      });
      if (inqRes.ok) {
        const inqData = await inqRes.json();
        if (inqData.success && Array.isArray(inqData.data)) {
          setInquiries(inqData.data);
        }
      }
    } catch {
      // Silent background refresh
    }
  };

  useEffect(() => {
    fetchWebsiteData();
    const poll = setInterval(fetchInquiriesOnly, 5000);
    return () => clearInterval(poll);
  }, []);

  useEffect(() => {
    if (activeTab === 'inquiries') {
      fetchInquiriesOnly();
    }
  }, [activeTab]);

  const showSuccess = (msg: string) => {
    setSaveMessage(msg);
    setTimeout(() => setSaveMessage(null), 4000);
  };

  const handleSaveConfig = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    setSaveMessage(null);
    window.dispatchEvent(
      new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state: 'saving', message: 'Saving website changes to server...' } })
    );

    try {
      const payload = { ...config };
      // Subscription pricing & features are managed exclusively in Admin -> Subscriptions
      delete payload.pricing;
      const res = await fetch(`${getApiBase()}/website/config`, {
        method: 'PUT',
        headers: getAuthHeaders(true),
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.message || `Save failed (HTTP ${res.status})`);
      }
      localStorage.setItem('notutorr_website_config', JSON.stringify(data.data || config));
      showSuccess('Website changes saved & published live ✓');
      window.dispatchEvent(
        new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state: 'saved', message: 'Website changes saved & live ✓' } })
      );
    } catch (err: any) {
      const msg = err?.message || 'Failed to save website configuration to server.';
      setError(msg);
      window.dispatchEvent(
        new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state: 'error', message: msg } })
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSoftwareUpload = (platform: 'windows' | 'macos', file: File | undefined) => {
    if (!file) return;
    setError(null);
    setSaveMessage(null);
    setUploadingPlatform(platform);
    setUploadProgress(0);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${getApiBase()}/website/upload-software/${platform}`, true);
    const authHeaders = getAuthHeaders(false);
    Object.entries(authHeaders).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name));
    xhr.setRequestHeader('X-Version', config.software?.version || '2.5.0');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.round((event.loaded / event.total) * 100);
        setUploadProgress(pct);
      }
    };

    xhr.onload = () => {
      setUploadingPlatform(null);
      setUploadProgress(0);
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && json.success) {
          showSuccess(json.message || `${platform} installer uploaded successfully!`);
          fetchWebsiteData();
        } else {
          setError(json.message || 'Software upload failed.');
        }
      } catch {
        setError('Upload failed: invalid server response.');
      }
    };

    xhr.onerror = () => {
      setUploadingPlatform(null);
      setUploadProgress(0);
      setError('Network error while uploading software file.');
    };

    xhr.send(file);
  };

  const handleUpdateInquiryStatus = async (id: string, status: 'pending' | 'contacted' | 'resolved') => {
    try {
      const res = await fetch(`${getApiBase()}/website/inquiries/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(true),
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (json.success) {
        setInquiries((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
      }
    } catch {
      setError('Failed to update inquiry status.');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      const res = await fetch(`${getApiBase()}/website/inquiries/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
      const json = await res.json();
      if (json.success) {
        setInquiries((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      setError('Failed to delete inquiry.');
    }
  };

  const pendingCount = inquiries.filter((i) => (i.status || 'pending') === 'pending').length;
  const filteredInquiries = inquiries.filter((i) => {
    if (inquiryFilter === 'all') return true;
    return (i.status || 'pending') === inquiryFilter;
  });

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'software', label: 'Software Uploads', icon: <Upload className="w-4 h-4" /> },
    { id: 'social', label: 'Social Media Links', icon: <Share2 className="w-4 h-4" /> },
    { id: 'inquiries', label: 'Enquiries Inbox', icon: <Mail className="w-4 h-4" />, badge: pendingCount },
    { id: 'content', label: 'Hero & Content', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'qr-card', label: 'Visiting Card QR', icon: <QrCode className="w-4 h-4" /> },
    { id: 'status', label: 'Website Status', icon: <Power className="w-4 h-4" /> },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 text-[#F4F7FC]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F2C3F]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#008C95]/10 text-[#38BDF8] text-xs font-semibold mb-2">
            <Globe className="w-3.5 h-3.5" />
            Website Control Center
          </div>
          <h1 className="text-2xl font-bold font-figtree">Notutorr Company Website Manager</h1>
          <p className="text-xs text-[#A6B1C2] mt-0.5">
            Upload Windows &amp; macOS installers to update existing users and publish website downloads in one place, plus manage links, hero copy, and enquiries.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={window.location.pathname.startsWith('/Notutorr-software-website') ? '/Notutorr-software-website/' : '/'}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] text-[#38BDF8] text-xs font-semibold flex items-center gap-1.5 border border-[#1F2C3F]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Website</span>
          </a>
          <button
            onClick={fetchWebsiteData}
            disabled={loading}
            className="p-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] text-[#A6B1C2] hover:text-[#F4F7FC] border border-[#1F2C3F]"
            title="Refresh live data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Status Alerts */}
      {saveMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#1F2C3F] pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
              activeTab === tab.id
                ? 'bg-[#1677F8] text-white shadow-lg shadow-[#1677F8]/20'
                : 'bg-[#141B26] text-[#A6B1C2] hover:text-[#F4F7FC] border border-[#1F2C3F]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {typeof tab.badge === 'number' && tab.badge > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-black">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: SOFTWARE RELEASES */}
      {activeTab === 'software' && (
        <SoftwareReleaseManager onParentRefresh={fetchWebsiteData} />
      )}

      {/* TAB 6: WEBSITE STATUS MANAGEMENT */}
      {activeTab === 'status' && (
        <WebsiteStatusManager />
      )}

      {/* TAB 7: VISITING CARD QR CODE GENERATOR */}
      {activeTab === 'qr-card' && (
        <VisitingCardQrGenerator />
      )}

      {/* TAB 3: SOCIAL MEDIA LINKS */}
      {activeTab === 'social' && (
        <form onSubmit={handleSaveConfig} className="p-6 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-6">
          <div>
            <h2 className="text-lg font-bold font-figtree flex items-center gap-2 text-[#38BDF8]">
              <Share2 className="w-4 h-4" />
              Website Social Media Links
            </h2>
            <p className="text-xs text-[#A6B1C2] mt-0.5">
              Update official Notutorr social media links displayed in the website footer. Leave a field blank to hide that icon.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                { key: 'instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/notutorr' },
                { key: 'facebook', label: 'Facebook URL', placeholder: 'https://facebook.com/notutorr' },
                { key: 'youtube', label: 'YouTube Channel URL', placeholder: 'https://youtube.com/@notutorr' },
                { key: 'twitter', label: 'X (Twitter) URL', placeholder: 'https://x.com/notutorr' },
                { key: 'telegram', label: 'Telegram Channel URL', placeholder: 'https://t.me/notutorr' },
                { key: 'whatsapp', label: 'WhatsApp Channel URL (Optional)', placeholder: 'https://whatsapp.com/channel/notutorr' },
                { key: 'linkedin', label: 'LinkedIn Page URL (Optional)', placeholder: 'https://linkedin.com/company/notutorr' },
              ] as const
            ).map((item) => {
              const val = config.socialLinks?.[item.key] || '';
              return (
                <div key={item.key}>
                  <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">{item.label}</label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={val}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          socialLinks: { ...config.socialLinks, [item.key]: e.target.value },
                        })
                      }
                      placeholder={item.placeholder}
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-xs text-[#F4F7FC] outline-none"
                    />
                    {val && (
                      <a
                        href={val}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#1F2C3F] text-[#38BDF8] flex items-center justify-center"
                        title={`Open ${item.label}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#1677F8]/20 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>Save Social Media Links</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: ENQUIRIES INBOX */}
      {activeTab === 'inquiries' && (
        <div className="p-6 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold font-figtree text-[#F4F7FC] flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#38BDF8]" />
                Website Enquiries Inbox
              </h2>
              <p className="text-xs text-[#A6B1C2] mt-0.5">
                All enquiries submitted via the Contact Page and Footer Quick Enquiry form appear here in real time.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-[#778397]" />
              {(['all', 'pending', 'contacted', 'resolved'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setInquiryFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold capitalize transition-all ${
                    inquiryFilter === status
                      ? 'bg-[#1677F8] text-white'
                      : 'bg-[#101319] text-[#A6B1C2] hover:text-white border border-[#1F2C3F]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#1F2C3F]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#101319] border-b border-[#1F2C3F] text-[#A6B1C2]">
                  <th className="p-3.5 font-semibold">Date</th>
                  <th className="p-3.5 font-semibold">Candidate</th>
                  <th className="p-3.5 font-semibold">Source & Type</th>
                  <th className="p-3.5 font-semibold">Message</th>
                  <th className="p-3.5 font-semibold">Status</th>
                  <th className="p-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F2C3F]/50">
                {filteredInquiries.map((inq) => {
                  const dateStr = inq.submittedAt || inq.timestamp;
                  const status = inq.status || 'pending';
                  const isExpanded = expandedInquiryId === inq.id;
                  return (
                    <React.Fragment key={inq.id}>
                      <tr className="hover:bg-[#101319]/40">
                        <td className="p-3.5 text-[#778397] whitespace-nowrap">
                          {dateStr ? new Date(dateStr).toLocaleString() : 'Recent'}
                        </td>
                        <td className="p-3.5">
                          <div className="font-semibold text-[#F4F7FC]">{inq.name}</div>
                          <a href={`mailto:${inq.email}`} className="text-[#38BDF8] hover:underline text-[11px]">
                            {inq.email}
                          </a>
                          {inq.phone && <div className="text-[11px] text-[#778397]">{inq.phone}</div>}
                        </td>
                        <td className="p-3.5 space-y-1">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#008C95]/20 text-[#38BDF8] border border-[#008C95]/30">
                            {inq.inquiryType || inq.purpose || 'General'}
                          </span>
                          {inq.source && <div className="text-[10px] text-[#778397]">{inq.source}</div>}
                        </td>
                        <td className="p-3.5 text-[#CBD5E1] max-w-xs">
                          <button
                            onClick={() => setExpandedInquiryId(isExpanded ? null : inq.id)}
                            className="text-left hover:text-white flex items-start gap-1.5"
                            title="Click to expand full message"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-[#778397] shrink-0 mt-0.5" />
                            <span className={isExpanded ? 'whitespace-pre-wrap' : 'line-clamp-2'}>
                              {inq.message || '—'}
                            </span>
                          </button>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={status}
                            onChange={(e) =>
                              handleUpdateInquiryStatus(inq.id, e.target.value as 'pending' | 'contacted' | 'resolved')
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border outline-none cursor-pointer ${
                              status === 'resolved'
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : status === 'contacted'
                                ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            <option value="pending" className="bg-[#101319] text-white">Pending</option>
                            <option value="contacted" className="bg-[#101319] text-white">Contacted</option>
                            <option value="resolved" className="bg-[#101319] text-white">Resolved</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <button
                            onClick={() => handleDeleteInquiry(inq.id)}
                            className="p-1.5 rounded-lg text-[#778397] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Delete inquiry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                })}
                {filteredInquiries.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[#778397]">
                      No enquiries found for this filter. Incoming submissions from the website Contact Page and Footer form will appear here automatically.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: HERO & CONTENT */}
      {activeTab === 'content' && (
        <form onSubmit={handleSaveConfig} className="p-6 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-5">
          <div>
            <h2 className="text-lg font-bold font-figtree flex items-center gap-2 text-[#38BDF8]">
              <Megaphone className="w-4 h-4" />
              Hero Section & Announcement Ticker
            </h2>
            <p className="text-xs text-[#A6B1C2] mt-0.5">
              Customize the primary homepage messaging and announcement banner.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Hero Tagline / Version Pill</label>
              <input
                type="text"
                value={config.heroTagline || ''}
                onChange={(e) => setConfig({ ...config, heroTagline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-xs text-[#F4F7FC] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Hero Headline</label>
              <input
                type="text"
                value={config.heroHeadline || ''}
                onChange={(e) => setConfig({ ...config, heroHeadline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-xs text-[#F4F7FC] outline-none font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Hero Subheadline</label>
              <textarea
                rows={3}
                value={config.heroSubheadline || ''}
                onChange={(e) => setConfig({ ...config, heroSubheadline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-xs text-[#F4F7FC] outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Announcement Ticker Text</label>
              <input
                type="text"
                value={config.announcementTicker || ''}
                onChange={(e) => setConfig({ ...config, announcementTicker: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-xs text-[#F4F7FC] outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#1677F8]/20 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>Publish Hero & Content Changes</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
