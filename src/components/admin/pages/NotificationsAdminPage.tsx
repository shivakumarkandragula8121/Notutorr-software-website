import React, { useState, useEffect } from 'react';
import {
  Bell,
  Plus,
  Search,
  FileText,
  ExternalLink,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Send,
  Users,
  Shield,
  Clock,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Filter,
} from 'lucide-react';
import { adminService } from '../../../services/adminService';
import { learningSpaceCmsService } from '../../../services/learningSpaceCmsService';
import { AdminUPSCNotification, PlatformPushNotification, AdminAspirantUser } from '../../../types/admin';
import { StatusUpdate } from '../../../types';

export const NotificationsAdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'official-circulars' | 'push-broadcasts' | 'status-stories' | 'aspirant-alerts'>('push-broadcasts');
  const [upscNotifs, setUpscNotifs] = useState<AdminUPSCNotification[]>([]);
  const [pushNotifs, setPushNotifs] = useState<PlatformPushNotification[]>([]);
  const [statusStories, setStatusStories] = useState<StatusUpdate[]>([]);
  const [aspirants, setAspirants] = useState<AdminAspirantUser[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Modal states
  const [showCircularModal, setShowCircularModal] = useState(false);
  const [showPushModal, setShowPushModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  // New WhatsApp-type status story form
  const [storyTitle, setStoryTitle] = useState('');
  const [storyContent, setStoryContent] = useState('');
  const [storyAuthor, setStoryAuthor] = useState('Notutorr Academic Council');
  const [storyType, setStoryType] = useState<'image' | 'video' | 'text'>('image');
  const [storyMediaUrl, setStoryMediaUrl] = useState('');

  // New circular form
  const [circularTitle, setCircularTitle] = useState('');
  const [circularNo, setCircularNo] = useState('');
  const [circularCategory] = useState<AdminUPSCNotification['category']>('General');
  const [circularDate, setCircularDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [circularPdfUrl, setCircularPdfUrl] = useState('');
  const [circularPdfName, setCircularPdfName] = useState('');
  const [uploadingCircularPdf, setUploadingCircularPdf] = useState(false);
  const [circularImportant, setCircularImportant] = useState(false);

  // New push notification form
  const [pushTitle, setPushTitle] = useState('');
  const [pushMessage, setPushMessage] = useState('');
  const [pushCategory, setPushCategory] = useState<PlatformPushNotification['category']>('announcement');
  const [pushPriority, setPushPriority] = useState<PlatformPushNotification['priority']>('normal');
  const [pushAudience, setPushAudience] = useState<PlatformPushNotification['targetAudience']>('All Students');
  const [pushActionUrl, setPushActionUrl] = useState('');

  const loadData = () => {
    const cfg = adminService.getConfig();
    setUpscNotifs(Array.isArray(cfg.studyPlan?.notifications) ? cfg.studyPlan.notifications : []);
    setPushNotifs(adminService.getPushNotifications());
    setStatusStories(adminService.getStatusUpdates());
    setAspirants(cfg.aspirants || []);
  };

  useEffect(() => {
    loadData();
    window.addEventListener('notutorr:admin_updated', loadData);
    return () => window.removeEventListener('notutorr:admin_updated', loadData);
  }, []);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  // Circular handlers
  const handleUploadCircularPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please select a PDF (.pdf) file.');
      return;
    }
    setUploadingCircularPdf(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read PDF'));
        reader.readAsDataURL(file);
      });
      const res = await learningSpaceCmsService.uploadMaterialFile(file.name, dataUrl);
      if (res?.success && res.fileUrl) {
        setCircularPdfUrl(res.fileUrl);
        setCircularPdfName(file.name);
        if (!circularTitle.trim()) {
          setCircularTitle(file.name.replace(/\.pdf$/i, ''));
        }
      }
    } catch (err: any) {
      alert(err?.message || 'PDF upload failed.');
    } finally {
      setUploadingCircularPdf(false);
      e.target.value = '';
    }
  };

  const handleAddCircular = (e: React.FormEvent) => {
    e.preventDefault();
    if (!circularTitle.trim()) return;
    if (!circularPdfUrl.trim()) {
      alert('Please upload a PDF file first.');
      return;
    }

    adminService.addUPSCNotification({
      title: circularTitle.trim(),
      circularNo: circularNo.trim() || String(upscNotifs.length + 1),
      date: circularDate,
      category: circularCategory,
      pdfUrl: circularPdfUrl.trim(),
      isActive: true,
      isImportant: circularImportant,
    });

    setShowCircularModal(false);
    setCircularTitle('');
    setCircularNo('');
    setCircularPdfUrl('');
    setCircularPdfName('');
    setCircularImportant(false);
    loadData();
    showToast('✓ Official UPSC Notification published live to Study Plan!');
  };

  const handleDeleteCircular = (id: string) => {
    adminService.deleteUPSCNotification(id);
    loadData();
    showToast('Circular deleted from Study Plan & Notifications.');
  };

  const handleToggleCircularStatus = (notif: AdminUPSCNotification) => {
    adminService.updateUPSCNotification(notif.id, { isActive: !notif.isActive });
    loadData();
    showToast(`Circular status toggled to ${!notif.isActive ? 'Active' : 'Hidden'}.`);
  };

  // Push handlers
  const handleAddPushNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pushTitle.trim() || !pushMessage.trim()) return;

    adminService.addPushNotification({
      title: pushTitle.trim(),
      message: pushMessage.trim(),
      category: pushCategory,
      priority: pushPriority,
      targetAudience: pushAudience,
      actionUrl: pushActionUrl.trim() || 'home',
      isActive: true,
    });

    setShowPushModal(false);
    setPushTitle('');
    setPushMessage('');
    setPushActionUrl('');
    loadData();
    showToast(`✓ Push notification dispatched to [${pushAudience}]!`);
  };

  const handleDeletePush = (id: string) => {
    adminService.deletePushNotification(id);
    loadData();
    showToast('Push notification deleted & saved.');
  };

  const handleTogglePushStatus = (id: string) => {
    const active = adminService.togglePushNotificationStatus(id);
    loadData();
    showToast(`Push alert visibility set to ${active ? 'Active' : 'Inactive'}.`);
  };

  // WhatsApp-type Status Story handlers
  const handleAddStatusStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyTitle.trim()) return;
    adminService.addStatusUpdate({
      author: storyAuthor.trim() || 'Notutorr Academic Council',
      authorRole: 'Official Update',
      avatarUrl: '/assets/images/logo.jpg',
      timestamp: 'Just now',
      type: storyType,
      title: storyTitle.trim(),
      content: storyContent.trim() || 'Official Notutorr UPSC preparation status update.',
      mediaUrl: storyType === 'text' ? undefined : storyMediaUrl.trim() || undefined,
    });
    setShowStatusModal(false);
    setStoryTitle('');
    setStoryContent('');
    setStoryMediaUrl('');
    loadData();
    showToast('✓ Notutorr Status Story published live!');
  };

  const handleDeleteStatusStory = (id: string) => {
    adminService.deleteStatusUpdate(id);
    loadData();
    showToast('Status Story deleted & saved.');
  };

  // Collect all direct aspirant sent alerts
  const allAspirantAlerts = aspirants.flatMap((a) =>
    (a.customNotificationsSent || []).map((n) => ({
      ...n,
      candidateName: a.name,
      candidateId: a.id,
      candidateEmail: a.email,
      candidatePlan: a.membership.plan,
    }))
  );

  const filteredCirculars = upscNotifs.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.circularNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPush = pushNotifs.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.targetAudience.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAspirantAlerts = allAspirantAlerts.filter(
    (a) =>
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {statusMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#0A2540] text-white text-[13px] font-medium rounded-xl shadow-xl border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#EAEAEA]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-blue-100 text-[#0052CC] rounded">
              COMMUNICATIONS & ALERTS
            </span>
            <span className="text-slate-400 text-[12px]">•</span>
            <span className="text-[12px] text-slate-500 font-medium">UPSC Circulars & Push Broadcasts</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0A2540] tracking-tight">Notifications Management</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Publish official UPSC gazette notifications, schedule push alerts, and review aspirant circulars
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {activeTab === 'official-circulars' && (
            <button
              onClick={() => setShowCircularModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#0052CC] hover:bg-[#0047B3] text-white text-[13px] font-semibold rounded-lg shadow-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Publish Official Circular</span>
            </button>
          )}

          {activeTab === 'push-broadcasts' && (
            <button
              onClick={() => setShowPushModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#0052CC] hover:bg-[#0047B3] text-white text-[13px] font-semibold rounded-lg shadow-xs transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>+ Send Platform Push Alert</span>
            </button>
          )}

          {activeTab === 'status-stories' && (
            <button
              onClick={() => setShowStatusModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-semibold rounded-lg shadow-xs transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>+ Post Status Story</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Stats Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-500 uppercase tracking-wide">UPSC Circulars</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0A2540]">{upscNotifs.length}</span>
            <span className="text-[11px] text-emerald-600 font-medium">
              {upscNotifs.filter((n) => n.isActive).length} active live
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Synchronized with student Study Plan</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-500 uppercase tracking-wide">Push Broadcasts</span>
            <Radio className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0A2540]">{pushNotifs.length}</span>
            <span className="text-[11px] text-indigo-600 font-medium">Header Bell Alerts</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Instant delivery to student navigation</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-500 uppercase tracking-wide">Targeted Candidate Alerts</span>
            <Users className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0A2540]">{allAspirantAlerts.length}</span>
            <span className="text-[11px] text-amber-600 font-medium">Personal Dossier Alerts</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Dispatched directly to candidate inboxes</p>
        </div>
      </div>

      {/* Tabs & Search Navigation */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-2 rounded-xl border border-[#EAEAEA]">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setActiveTab('official-circulars')}
            className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap ${
              activeTab === 'official-circulars'
                ? 'bg-[#0052CC] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Official UPSC Circulars ({upscNotifs.length})
          </button>
          <button
            onClick={() => setActiveTab('push-broadcasts')}
            className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'push-broadcasts'
                ? 'bg-[#0052CC] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Platform Push Alerts ({pushNotifs.length})
          </button>
          <button
            onClick={() => setActiveTab('status-stories')}
            className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'status-stories'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Notutorr Status Stories ({statusStories.length})
          </button>
          <button
            onClick={() => setActiveTab('aspirant-alerts')}
            className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap ${
              activeTab === 'aspirant-alerts'
                ? 'bg-[#0052CC] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Direct Candidate Alerts ({allAspirantAlerts.length})
          </button>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search circulars or alerts..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[13px] text-[#0A2540] placeholder-slate-400 focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
          />
        </div>
      </div>

      {/* Tab 1: Official UPSC Circulars */}
      {activeTab === 'official-circulars' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-[#0A2540]">
              Official UPSC Gazette Circulars & Examination Notifications
            </h2>
            <span className="text-[11px] text-slate-500 font-medium">
              Shown on Student Study Plan & Notifications Table
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-[#EAEAEA]">
                  <th className="py-3 px-4 w-12">S.No</th>
                  <th className="py-3 px-4">Title & Details</th>
                  <th className="py-3 px-4">Circular Ref</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Gazette Date</th>
                  <th className="py-3 px-4">Document</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCirculars.map((notif, idx) => (
                  <tr key={notif.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-400 font-mono text-[12px]">{idx + 1}</td>
                    <td className="py-3 px-4 max-w-md">
                      <div className="font-semibold text-[#0A2540] flex items-center gap-1.5">
                        {notif.isImportant && (
                          <span className="px-1.5 py-0.2 bg-rose-100 text-rose-700 text-[10px] font-bold rounded">
                            URGENT
                          </span>
                        )}
                        <span>{notif.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600">{notif.circularNo}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          notif.category === 'Prelims'
                            ? 'bg-blue-100 text-blue-800'
                            : notif.category === 'Mains'
                            ? 'bg-amber-100 text-amber-800'
                            : notif.category === 'Interview'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {notif.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-[12px] whitespace-nowrap">{notif.date}</td>
                    <td className="py-3 px-4">
                      {notif.pdfUrl ? (
                        <a
                          href={notif.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[12px] text-[#0052CC] hover:underline font-medium"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>PDF Doc</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      ) : (
                        <span className="text-slate-400 text-[12px]">None</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleCircularStatus(notif)}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                          notif.isActive
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {notif.isActive ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleDeleteCircular(notif.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete circular"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredCirculars.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No UPSC circulars found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Platform Push Broadcasts */}
      {activeTab === 'push-broadcasts' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-[#0A2540]">Active Push Notifications & Student Announcements</h2>
            <span className="text-[11px] text-slate-500 font-medium">Delivered to Top Header Notification Bell</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-[#EAEAEA]">
                  <th className="py-3 px-4 w-12">S.No</th>
                  <th className="py-3 px-4">Broadcast Title & Body</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Target Audience</th>
                  <th className="py-3 px-4">Date Dispatched</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPush.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-400 font-mono text-[12px]">{idx + 1}</td>
                    <td className="py-3 px-4 max-w-sm">
                      <div className="font-semibold text-[#0A2540]">{p.title}</div>
                      <div className="text-[12px] text-slate-500 line-clamp-2 mt-0.5">{p.message}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-bold uppercase">
                        {p.category}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          p.priority === 'urgent'
                            ? 'bg-rose-100 text-rose-800'
                            : p.priority === 'high'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {p.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[11px] font-semibold">
                        {p.targetAudience}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-[12px] whitespace-nowrap">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleTogglePushStatus(p.id)}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                          p.isActive
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {p.isActive ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            <span>Inactive</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleDeletePush(p.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete push notification"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredPush.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No push notifications found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Direct Candidate Alerts */}
      {activeTab === 'aspirant-alerts' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
            <div>
              <h2 className="text-[14px] font-bold text-[#0A2540]">Candidate Personalized Notification Dispatch Logs</h2>
              <p className="text-[11px] text-slate-500">
                Custom alerts composed and sent directly to specific candidates from the Aspirants Directory
              </p>
            </div>
            <span className="px-2 py-0.5 bg-blue-50 text-[#0052CC] font-bold text-[11px] rounded">
              {allAspirantAlerts.length} Sent
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-[#EAEAEA]">
                  <th className="py-3 px-4 w-12">S.No</th>
                  <th className="py-3 px-4">Recipient Candidate</th>
                  <th className="py-3 px-4">Subject & Message</th>
                  <th className="py-3 px-4">Plan</th>
                  <th className="py-3 px-4">Sent At</th>
                  <th className="py-3 px-4">Read Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAspirantAlerts.map((a, idx) => (
                  <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-400 font-mono text-[12px]">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#0A2540]">{a.candidateName}</div>
                      <div className="text-[11px] font-mono text-slate-500">{a.candidateId}</div>
                    </td>
                    <td className="py-3 px-4 max-w-md">
                      <div className="font-semibold text-[#0A2540] flex items-center gap-1.5">
                        {a.isUrgent && (
                          <span className="px-1.5 py-0.2 bg-rose-100 text-rose-700 text-[9px] font-bold rounded">
                            URGENT
                          </span>
                        )}
                        <span>{a.title}</span>
                      </div>
                      <div className="text-[12px] text-slate-500 line-clamp-2 mt-0.5">{a.message}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-bold">
                        {a.candidatePlan}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-[12px] whitespace-nowrap">
                      {new Date(a.sentAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                          a.status === 'Read' ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{a.status}</span>
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredAspirantAlerts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No direct candidate notifications sent yet. You can send personalized alerts from the Aspirants Directory.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Publish Official UPSC Circular */}
      {showCircularModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-[#EAEAEA] flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#0052CC]" />
                <h3 className="font-bold text-[16px] text-[#0A2540]">Publish Official UPSC Circular</h3>
              </div>
              <button
                onClick={() => setShowCircularModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCircular} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">S.No *</label>
                  <input
                    type="text"
                    required
                    value={circularNo || String(upscNotifs.length + 1)}
                    onChange={(e) => setCircularNo(e.target.value)}
                    placeholder="1"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={circularDate}
                    onChange={(e) => setCircularDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={circularTitle}
                  onChange={(e) => setCircularTitle(e.target.value)}
                  placeholder="e.g. Civil Services Examination 2027 Official Notification"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">Upload PDF *</label>
                <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-slate-300 bg-slate-50">
                  <label className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0052CC] hover:bg-[#0047B3] text-white text-xs font-bold cursor-pointer">
                    <span>{uploadingCircularPdf ? 'Uploading...' : circularPdfUrl ? 'Replace PDF' : 'Choose PDF File'}</span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleUploadCircularPdf}
                      disabled={uploadingCircularPdf}
                      className="hidden"
                    />
                  </label>
                  {circularPdfUrl ? (
                    <span className="text-xs font-semibold text-emerald-700 truncate">
                      ✓ {circularPdfName || 'PDF uploaded'}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">Select PDF file (max 25 MB)</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EAEAEA]">
                <button
                  type="button"
                  onClick={() => setShowCircularModal(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-[13px] font-medium rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0052CC] hover:bg-[#0047B3] text-white text-[13px] font-semibold rounded-lg shadow-xs"
                >
                  Publish Circular Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Send Platform Push Broadcast */}
      {showPushModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-[#EAEAEA] flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-[#0052CC]" />
                <h3 className="font-bold text-[16px] text-[#0A2540]">Send Platform Push Broadcast</h3>
              </div>
              <button
                onClick={() => setShowPushModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddPushNotification} className="p-6 space-y-4">
              <div>
                <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">
                  Broadcast Title *
                </label>
                <input
                  type="text"
                  required
                  value={pushTitle}
                  onChange={(e) => setPushTitle(e.target.value)}
                  placeholder="e.g. Prelims Open Mock 2 is Now Live"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">
                  Notification Message *
                </label>
                <textarea
                  required
                  rows={3}
                  value={pushMessage}
                  onChange={(e) => setPushMessage(e.target.value)}
                  placeholder="Enter the notification announcement message visible to students..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">Category</label>
                  <select
                    value={pushCategory}
                    onChange={(e) => setPushCategory(e.target.value as PlatformPushNotification['category'])}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                  >
                    <option value="announcement">Announcement</option>
                    <option value="test">Mock Test</option>
                    <option value="evaluation">Evaluation</option>
                    <option value="milestone">Milestone</option>
                    <option value="general">General</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">Priority</label>
                  <select
                    value={pushPriority}
                    onChange={(e) => setPushPriority(e.target.value as PlatformPushNotification['priority'])}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">Audience</label>
                  <select
                    value={pushAudience}
                    onChange={(e) => setPushAudience(e.target.value as PlatformPushNotification['targetAudience'])}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                  >
                    <option value="All Students">All Students</option>
                    <option value="Free">Free Plan</option>
                    <option value="Basic">Basic Plan</option>
                    <option value="Pro">Pro Plan</option>
                    <option value="Premium">Premium Plan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">
                  Action Link / Module ID (Optional)
                </label>
                <input
                  type="text"
                  value={pushActionUrl}
                  onChange={(e) => setPushActionUrl(e.target.value)}
                  placeholder="e.g. test-series or study-plan"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EAEAEA]">
                <button
                  type="button"
                  onClick={() => setShowPushModal(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-[13px] font-medium rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0052CC] hover:bg-[#0047B3] text-white text-[13px] font-semibold rounded-lg shadow-xs"
                >
                  Send Push Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: NOTUTORR WHATSAPP-STYLE STATUS STORIES */}
      {activeTab === 'status-stories' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EAEAEA] flex items-center justify-between">
            <div>
              <h2 className="text-[14px] font-bold text-[#0A2540]">
                Notutorr WhatsApp-Style Status Stories
              </h2>
              <p className="text-[11px] text-slate-500">
                Appears as interactive story rings inside the Student Study Space Notification Popover.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowStatusModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Post Status Story
            </button>
          </div>

          {statusStories.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No active Status Stories. Click <strong>Post Status Story</strong> to publish a WhatsApp-style status update for students.
            </div>
          ) : (
            <div className="divide-y divide-[#EAEAEA]">
              {statusStories.map((st, idx) => (
                <div key={st.id} className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-bold text-slate-400 w-5">{idx + 1}</span>
                    {st.mediaUrl && st.type === 'image' ? (
                      <img
                        src={st.mediaUrl}
                        alt={st.title}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-emerald-500 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                        {st.type}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0A2540] truncate">{st.title}</div>
                      <div className="text-xs text-slate-500 truncate">{st.content}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {st.author} · {st.timestamp} · <span className="uppercase font-semibold">{st.type}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteStatusStory(st.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Delete Status Story"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL: POST WHATSAPP-STYLE STATUS STORY */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg border border-[#EAEAEA] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EAEAEA] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0A2540]">Post Notutorr Status Story</h3>
              <button
                type="button"
                onClick={() => setShowStatusModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleAddStatusStory} className="p-5 space-y-4">
              <div>
                <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">Story Headline *</label>
                <input
                  type="text"
                  required
                  value={storyTitle}
                  onChange={(e) => setStoryTitle(e.target.value)}
                  placeholder="e.g. Today's Editorial Breakdown Live!"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">Status Caption / Message</label>
                <textarea
                  rows={3}
                  value={storyContent}
                  onChange={(e) => setStoryContent(e.target.value)}
                  placeholder="Short WhatsApp-style status text shown to students..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px] focus:outline-hidden focus:bg-white focus:border-[#0052CC]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">Story Type</label>
                  <select
                    value={storyType}
                    onChange={(e) => setStoryType(e.target.value as 'image' | 'video' | 'text')}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px]"
                  >
                    <option value="image">Image Story</option>
                    <option value="text">Text Card Story</option>
                    <option value="video">Video Story</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">Author</label>
                  <input
                    type="text"
                    value={storyAuthor}
                    onChange={(e) => setStoryAuthor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px]"
                  />
                </div>
              </div>
              {storyType !== 'text' && (
                <div>
                  <label className="block text-[12px] font-bold text-slate-700 uppercase mb-1">
                    Media URL (Image / Video link)
                  </label>
                  <input
                    type="url"
                    value={storyMediaUrl}
                    onChange={(e) => setStoryMediaUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[13px]"
                  />
                </div>
              )}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EAEAEA]">
                <button
                  type="button"
                  onClick={() => setShowStatusModal(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-[13px] font-medium rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-semibold rounded-lg shadow-xs cursor-pointer"
                >
                  Publish Status Story
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
