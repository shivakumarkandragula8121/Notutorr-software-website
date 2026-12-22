import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  FileCheck2,
  Globe,
  Link2,
  ListChecks,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Trash2,
  AlertTriangle,
  X,
} from 'lucide-react';
import { ADMIN_TOKEN_KEY, getApiBase } from '../../../services/apiClient';
import { TodayCaSynopsisPanel } from '../../views/currentAffairs/TodayCaSynopsisPanel';
import type {
  CaEligibleArticleCandidate,
  CaSynopsisStatus,
  CaSynopsisTopic,
  CaSynopsisTopicStatus,
  DailyCaSynopsis,
  DailyCaSynopsisDetail,
} from '../../../types/caSynopsis';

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

function getTodayIstDateClient(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function formatIstTimestamp(iso?: string | null): string {
  if (!iso) return 'Not saved yet';
  try {
    return (
      new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date(iso)) + ' IST'
    );
  } catch {
    return iso;
  }
}

const INTERNAL_SOURCES = [
  'The Hindu',
  'The Indian Express',
  'PIB',
  'LiveMint',
  'PRS Legislative Research',
  'Down to Earth',
  'Common Editorial',
  'Other',
];

const GS_PAPERS = ['GS-1', 'GS-2', 'GS-3', 'GS-4', 'Prelims', 'Current Affairs'];

function normalizeGsPaperOption(raw?: string): string {
  const s = String(raw || '').trim();
  if (GS_PAPERS.includes(s)) return s;
  const match = s.match(/(?:gs|paper)[-\s]*([1-4])/i);
  if (match) return `GS-${match[1]}`;
  if (/prelim/i.test(s)) return 'Prelims';
  return 'Current Affairs';
}

const SUBJECT_OPTIONS = [
  'Polity & Governance',
  'International Relations',
  'Indian Economy',
  'Environment & Ecology',
  'Science & Technology',
  'Internal Security',
  'Social Justice & Welfare',
  'Geography & Disaster Mgmt',
  'Art, Culture & History',
  'Ethics & Integrity',
  'General Studies',
];

export const DailyCaSynopsisAdminSection: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIstDateClient());
  const [synopsisId, setSynopsisId] = useState<string>('');
  const [synopsisTitle, setSynopsisTitle] = useState<string>("Today's CA Synopsis");
  const [synopsisStatus, setSynopsisStatus] = useState<CaSynopsisStatus>('draft');
  const [scheduledFor, setScheduledFor] = useState<string>('');
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [pendingApprovalCount, setPendingApprovalCount] = useState<number>(0);

  const [commonNews, setCommonNews] = useState<CaSynopsisTopic[]>([]);
  const [keyTopics, setKeyTopics] = useState<CaSynopsisTopic[]>([]);
  const [allSynopses, setAllSynopses] = useState<DailyCaSynopsis[]>([]);
  const [eligibleArticles, setEligibleArticles] = useState<CaEligibleArticleCandidate[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);

  // Add Common News state
  const [newCommonTitle, setNewCommonTitle] = useState('');
  const [newCommonArticleId, setNewCommonArticleId] = useState('');
  const [newCommonGs, setNewCommonGs] = useState('GS-2');
  const [newCommonSubject, setNewCommonSubject] = useState('International Relations');
  const [batchCommonOpen, setBatchCommonOpen] = useState(false);
  const [batchCommonText, setBatchCommonText] = useState('');

  // Add Key Topic state
  const [newKeyTitle, setNewKeyTitle] = useState('');
  const [newKeyArticleId, setNewKeyArticleId] = useState('');
  const [newKeySource, setNewKeySource] = useState('The Hindu');
  const [newKeyGs, setNewKeyGs] = useState('GS-2');
  const [newKeySubject, setNewKeySubject] = useState('Polity & Governance');
  const [articlePickerQuery, setArticlePickerQuery] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  };

  const applyDetailToForm = useCallback((detail: DailyCaSynopsisDetail) => {
    setSynopsisId(detail.synopsis.id);
    setSynopsisTitle(detail.synopsis.title || "Today's CA Synopsis");
    setSynopsisStatus(detail.synopsis.status);
    setScheduledFor(detail.synopsis.scheduledFor ? detail.synopsis.scheduledFor.slice(0, 16) : '');
    setLastUpdated(detail.metrics.lastUpdated || detail.synopsis.updatedAt || null);
    setPendingApprovalCount(detail.metrics.pendingApproval || 0);
    setCommonNews(
      (detail.commonNews || []).map((t) => ({ ...t, gsPaper: normalizeGsPaperOption(t.gsPaper) }))
    );
    setKeyTopics(
      (detail.keyTopics || []).map((t) => ({ ...t, gsPaper: normalizeGsPaperOption(t.gsPaper) }))
    );
  }, []);

  const fetchDashboard = useCallback(
    async (dateStr: string) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(
          `${getApiBase()}/current-affairs/synopsis/admin/dashboard?date=${encodeURIComponent(dateStr)}`,
          { headers: getAuthHeaders(false), cache: 'no-store' }
        );
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json?.message || 'Failed to load Daily CA Synopsis.');
        }
        applyDetailToForm(json.data.detail);
        setAllSynopses(json.data.allSynopses || []);
        setEligibleArticles(json.data.eligibleArticles || []);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Unable to load Daily CA Synopsis.');
      } finally {
        setLoading(false);
      }
    },
    [applyDetailToForm]
  );

  useEffect(() => {
    fetchDashboard(selectedDate);
  }, [selectedDate, fetchDashboard]);

  const metrics = useMemo(() => {
    const all = [...commonNews, ...keyTopics];
    const publishedTopics = all.filter((t) => t.status === 'published').length;
    const draftTopics = all.filter((t) => t.status === 'draft').length;
    return {
      totalCommonNews: commonNews.length,
      totalKeyTopics: keyTopics.length,
      publishedTopics,
      draftTopics,
    };
  }, [commonNews, keyTopics]);

  const persistSynopsis = async (
    overrideStatus?: CaSynopsisStatus,
    overrideCommon?: CaSynopsisTopic[],
    overrideKey?: CaSynopsisTopic[]
  ) => {
    setSaving(true);
    setErrorMsg(null);
    try {
      const targetStatus = overrideStatus || synopsisStatus;
      const payload = {
        synopsisDate: selectedDate,
        title: synopsisTitle.trim() || "Today's CA Synopsis",
        status: targetStatus,
        scheduledFor:
          targetStatus === 'scheduled' && scheduledFor
            ? new Date(`${scheduledFor}:00+05:30`).toISOString()
            : null,
        commonNews: overrideCommon ?? commonNews,
        keyTopics: overrideKey ?? keyTopics,
      };
      const res = await fetch(`${getApiBase()}/current-affairs/synopsis/admin/save`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.message || 'Failed to save Daily CA Synopsis.');
      }
      applyDetailToForm(json.data);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('notutorr:admin_updated'));
      }
      const listRes = await fetch(`${getApiBase()}/current-affairs/synopsis/admin/list`, {
        headers: getAuthHeaders(false),
        cache: 'no-store',
      });
      const listJson = await listRes.json().catch(() => null);
      if (listJson?.success && Array.isArray(listJson.data)) {
        setAllSynopses(listJson.data);
      }
      showToast(
        targetStatus === 'published'
          ? `Published Daily CA Synopsis for ${selectedDate}. Live on student portal.`
          : targetStatus === 'scheduled'
          ? `Scheduled Daily CA Synopsis for ${selectedDate}.`
          : `Saved Daily CA Synopsis (${targetStatus}) for ${selectedDate}.`
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSyncEligible = async () => {
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `${getApiBase()}/current-affairs/synopsis/admin/${encodeURIComponent(selectedDate)}/sync-eligible`,
        { method: 'POST', headers: getAuthHeaders(true) }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.message || 'Sync failed.');
      }
      applyDetailToForm(json.data.detail);
      showToast(
        json.data.addedCount > 0
          ? `Imported ${json.data.addedCount} newly approved article(s) as Draft for review.`
          : 'All eligible published articles for this date are already in the synopsis.'
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to sync eligible articles.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeduplicate = () => {
    const seenArticles = new Set<string>();
    const seenTitles = new Set<string>();
    const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    let removed = 0;

    const filterList = (list: CaSynopsisTopic[]) =>
      list.filter((t) => {
        const tk = normalize(t.topicTitle);
        const dupA = t.articleId ? seenArticles.has(t.articleId) : false;
        const dupT = seenTitles.has(tk);
        if (dupA || dupT) {
          removed += 1;
          return false;
        }
        if (t.articleId) seenArticles.add(t.articleId);
        seenTitles.add(tk);
        return true;
      });

    const nextCommon = filterList(commonNews).map((t, i) => ({ ...t, displayOrder: i + 1 }));
    const nextKey = filterList(keyTopics).map((t, i) => ({ ...t, displayOrder: i + 1 }));
    setCommonNews(nextCommon);
    setKeyTopics(nextKey);
    showToast(
      removed > 0
        ? `Removed ${removed} duplicate topic(s). Click Save or Publish to persist.`
        : 'No duplicate topics found.'
    );
  };

  const handleDeleteSynopsis = async (id: string, dateStr: string) => {
    if (!window.confirm(`Delete Daily CA Synopsis for ${dateStr}?`)) return;
    setSaving(true);
    try {
      const res = await fetch(`${getApiBase()}/current-affairs/synopsis/admin/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json?.message || 'Delete failed.');
      showToast(`Deleted synopsis for ${dateStr}.`);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('notutorr:admin_updated'));
      }
      await fetchDashboard(selectedDate);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Delete failed.');
    } finally {
      setSaving(false);
    }
  };

  const shiftDate = (days: number) => {
    const [y0, m0, d0] = selectedDate.split('-').map(Number);
    const utc = new Date(Date.UTC(y0, (m0 || 1) - 1, d0 || 1));
    utc.setUTCDate(utc.getUTCDate() + days);
    const y = utc.getUTCFullYear();
    const m = String(utc.getUTCMonth() + 1).padStart(2, '0');
    const d = String(utc.getUTCDate()).padStart(2, '0');
    setSelectedDate(`${y}-${m}-${d}`);
  };

  const addCommonTopic = () => {
    if (!newCommonTitle.trim()) return;
    const nowIso = new Date().toISOString();
    const created: CaSynopsisTopic = {
      id: `top-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sectionId: `sec-${selectedDate}-common`,
      articleId: newCommonArticleId || null,
      topicTitle: newCommonTitle.trim(),
      originalSource: 'Common Editorial',
      gsPaper: newCommonGs,
      subject: newCommonSubject,
      displayOrder: commonNews.length + 1,
      status: 'published',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setCommonNews((prev) => [...prev, created]);
    setNewCommonTitle('');
    setNewCommonArticleId('');
  };

  const addBatchCommonTopics = () => {
    const lines = batchCommonText
      .split('\n')
      .map((l) => l.replace(/^\d+[.)]\s*/, '').trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    const nowIso = new Date().toISOString();
    const appended: CaSynopsisTopic[] = lines.map((line, idx) => ({
      id: `top-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      sectionId: `sec-${selectedDate}-common`,
      articleId: null,
      topicTitle: line,
      originalSource: 'Common Editorial',
      gsPaper: newCommonGs,
      subject: newCommonSubject,
      displayOrder: commonNews.length + idx + 1,
      status: 'published',
      createdAt: nowIso,
      updatedAt: nowIso,
    }));
    setCommonNews((prev) => [...prev, ...appended]);
    setBatchCommonText('');
    setBatchCommonOpen(false);
    showToast(`Added ${appended.length} Common News topics.`);
  };

  const addKeyTopic = () => {
    if (!newKeyTitle.trim()) return;
    const nowIso = new Date().toISOString();
    const created: CaSynopsisTopic = {
      id: `top-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sectionId: `sec-${selectedDate}-key`,
      articleId: newKeyArticleId || null,
      topicTitle: newKeyTitle.trim(),
      originalSource: newKeySource,
      gsPaper: newKeyGs,
      subject: newKeySubject,
      displayOrder: keyTopics.length + 1,
      status: 'published',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setKeyTopics((prev) => [...prev, created]);
    setNewKeyTitle('');
    setNewKeyArticleId('');
  };

  const moveTopic = (section: 'common' | 'key', index: number, delta: -1 | 1) => {
    const setter = section === 'common' ? setCommonNews : setKeyTopics;
    setter((prev) => {
      const targetIdx = index + delta;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIdx, 0, moved);
      return copy.map((t, i) => ({ ...t, displayOrder: i + 1 }));
    });
  };

  const updateTopic = (section: 'common' | 'key', id: string, patch: Partial<CaSynopsisTopic>) => {
    const setter = section === 'common' ? setCommonNews : setKeyTopics;
    setter((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t)));
  };

  const deleteTopic = (section: 'common' | 'key', id: string) => {
    const setter = section === 'common' ? setCommonNews : setKeyTopics;
    setter((prev) => prev.filter((t) => t.id !== id).map((t, i) => ({ ...t, displayOrder: i + 1 })));
  };

  const toggleTopicPublish = (section: 'common' | 'key', topic: CaSynopsisTopic) => {
    const nextStatus: CaSynopsisTopicStatus = topic.status === 'published' ? 'draft' : 'published';
    updateTopic(section, topic.id, { status: nextStatus });
  };

  const filteredEligible = useMemo(() => {
    const q = articlePickerQuery.trim().toLowerCase();
    return eligibleArticles.filter((a) => {
      if (!a.isEligibleForSynopsis) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.gsPaper.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q)
      );
    });
  }, [eligibleArticles, articlePickerQuery]);

  const statusPillClass =
    synopsisStatus === 'published'
      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
      : synopsisStatus === 'scheduled'
      ? 'bg-blue-500/15 border-blue-500/35 text-blue-300'
      : synopsisStatus === 'archived'
      ? 'bg-slate-500/15 border-slate-500/35 text-slate-300'
      : 'bg-amber-500/15 border-amber-500/35 text-amber-300';

  return (
    <div className="space-y-6 text-[#F4F7FC]">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-[#101A2B] border border-[#3478F6]/60 text-white text-xs sm:text-sm font-semibold shadow-2xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {errorMsg && (
        <div className="px-4 py-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)} className="text-rose-300 font-bold cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* A. SYNOPSIS DASHBOARD METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="p-3.5 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#778397]">Date (IST)</div>
          <div className="text-sm font-bold font-mono text-white mt-1">{selectedDate}</div>
          <span className={`inline-block mt-1.5 px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${statusPillClass}`}>
            {synopsisStatus}
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#778397]">Common News</div>
          <div className="text-2xl font-black text-[#38BDF8] mt-1">{metrics.totalCommonNews}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#778397]">Key Topics</div>
          <div className="text-2xl font-black text-[#60A5FA] mt-1">{metrics.totalKeyTopics}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#778397]">Published Topics</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{metrics.publishedTopics}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#778397]">Draft Topics</div>
          <div className="text-2xl font-black text-amber-300 mt-1">{metrics.draftTopics}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#778397]">Pending Approval</div>
          <div className="text-2xl font-black text-rose-400 mt-1">{pendingApprovalCount}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] col-span-2 sm:col-span-4 lg:col-span-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#778397]">Last Updated</div>
          <div className="text-[11px] font-semibold text-[#CBD5E1] mt-1.5 leading-snug">
            {formatIstTimestamp(lastUpdated)}
          </div>
        </div>
      </div>

      {/* D. DATE MANAGEMENT & PUBLICATION BAR */}
      <div className="p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Date Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              className="p-2 rounded-xl bg-[#101319] border border-[#293A52] hover:border-[#3478F6] text-[#CBD5E1] cursor-pointer"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#101319] border border-[#293A52]">
              <Calendar className="w-4 h-4 text-[#3294FF]" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="bg-transparent text-xs font-mono font-bold text-white outline-none cursor-pointer"
              />
            </div>
            <button
              type="button"
              onClick={() => shiftDate(1)}
              className="p-2 rounded-xl bg-[#101319] border border-[#293A52] hover:border-[#3478F6] text-[#CBD5E1] cursor-pointer"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(getTodayIstDateClient())}
              className="px-3 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-bold text-[#38BDF8] cursor-pointer"
            >
              Today (IST)
            </button>
          </div>

          {/* Workflow Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving || loading}
              onClick={handleSyncEligible}
              className="px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-bold text-[#38BDF8] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Import approved & published CA articles for this date into Draft review queue"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${saving ? 'animate-spin' : ''}`} />
              <span>Sync Approved Articles</span>
            </button>

            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#3294FF]" />
              <span>Preview Student View</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => persistSynopsis('draft')}
              className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-xs font-bold text-amber-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Draft</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => persistSynopsis('published')}
              className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/20 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Publish Synopsis</span>
            </button>
          </div>
        </div>

        {/* Title + Schedule Publication + Archive Strip */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-[#1F2C3F]">
          <div className="md:col-span-5">
            <label className="block text-[10px] font-bold uppercase text-[#778397] mb-1">
              Synopsis Heading
            </label>
            <input
              type="text"
              value={synopsisTitle}
              onChange={(e) => setSynopsisTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-white outline-none focus:border-[#3478F6]"
            />
          </div>

          <div className="md:col-span-5">
            <label className="block text-[10px] font-bold uppercase text-[#778397] mb-1">
              Schedule Publication (IST)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-white outline-none focus:border-[#3478F6]"
              />
              <button
                type="button"
                disabled={saving || !scheduledFor}
                onClick={() => persistSynopsis('scheduled')}
                className="px-3 py-2 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-xs font-bold text-[#60A5FA] flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Schedule</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-2 flex items-end">
            <button
              type="button"
              disabled={saving}
              onClick={() => persistSynopsis('archived')}
              className="w-full px-3 py-2 rounded-xl bg-[#101319] hover:bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#94A3B8] hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archive</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 rounded-2xl bg-[#141B26] border border-[#1F2C3F] text-center space-y-2">
          <Loader2 className="w-6 h-6 text-[#3294FF] animate-spin mx-auto" />
          <p className="text-xs text-[#94A3B8]">Loading Daily CA Synopsis workspace...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* B. ADD & MANAGE COMMON NEWS (5 cols) */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1F2C3F]">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#38BDF8]" />
                <div>
                  <h2 className="text-sm font-bold text-white">Common News</h2>
                  <p className="text-[11px] text-[#94A3B8]">
                    Important news appearing across multiple newspapers
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBatchCommonOpen((p) => !p)}
                className="px-2.5 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[11px] font-bold text-[#38BDF8] cursor-pointer"
              >
                {batchCommonOpen ? 'Single Add' : '+ Multi-Add'}
              </button>
            </div>

            {batchCommonOpen ? (
              <div className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52] space-y-2.5">
                <label className="block text-[11px] font-semibold text-[#CBD5E1]">
                  Paste multiple Common News titles (one per line)
                </label>
                <textarea
                  rows={4}
                  value={batchCommonText}
                  onChange={(e) => setBatchCommonText(e.target.value)}
                  placeholder={'India - Ukraine Relations\nIndia - EU Trade Deal\nIndia - US Trade Deal'}
                  className="w-full p-2.5 rounded-xl bg-[#080C13] border border-[#293A52] text-xs text-white outline-none focus:border-[#3478F6]"
                />
                <button
                  type="button"
                  onClick={addBatchCommonTopics}
                  className="w-full py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
                >
                  Add All Common News Topics
                </button>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52] space-y-2.5">
                <input
                  type="text"
                  value={newCommonTitle}
                  onChange={(e) => setNewCommonTitle(e.target.value)}
                  placeholder="Common News title (e.g. India – EU Trade Deal)"
                  className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-xs text-white outline-none focus:border-[#3478F6]"
                />

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newCommonGs}
                    onChange={(e) => setNewCommonGs(e.target.value)}
                    className="px-2.5 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-xs text-white outline-none"
                  >
                    {GS_PAPERS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  <select
                    value={newCommonSubject}
                    onChange={(e) => setNewCommonSubject(e.target.value)}
                    className="px-2.5 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-xs text-white outline-none"
                  >
                    {SUBJECT_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <select
                  value={newCommonArticleId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setNewCommonArticleId(id);
                    const found = eligibleArticles.find((a) => a.articleId === id);
                    if (found && !newCommonTitle.trim()) {
                      setNewCommonTitle(found.title);
                      setNewCommonGs(found.gsPaper || 'GS-2');
                      setNewCommonSubject(found.subject || 'General Studies');
                    }
                  }}
                  className="w-full px-2.5 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-xs text-[#CBD5E1] outline-none"
                >
                  <option value="">Link detailed CA article (optional)...</option>
                  {filteredEligible.map((a) => (
                    <option key={a.articleId} value={a.articleId}>
                      [{a.date}] {a.title.slice(0, 72)}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={addCommonTopic}
                  className="w-full py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Common News</span>
                </button>
              </div>
            )}

            {/* Common News Rows */}
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1 custom-scrollbar">
              {commonNews.length === 0 ? (
                <p className="text-xs text-[#778397] text-center py-6">
                  No Common News items yet for {selectedDate}.
                </p>
              ) : (
                commonNews.map((topic, idx) => (
                  <div
                    key={topic.id}
                    className="p-3 rounded-xl bg-[#101319] border border-[#293A52] space-y-2"
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-[11px] font-mono font-bold text-[#38BDF8] mt-1.5">
                        #{idx + 1}
                      </span>
                      <input
                        type="text"
                        value={topic.topicTitle}
                        onChange={(e) => updateTopic('common', topic.id, { topicTitle: e.target.value })}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#080C13] border border-[#293A52] text-xs font-semibold text-white outline-none focus:border-[#3478F6]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <select
                        value={topic.articleId || ''}
                        onChange={(e) => updateTopic('common', topic.id, { articleId: e.target.value || null })}
                        className="flex-1 min-w-[160px] px-2 py-1 rounded-lg bg-[#080C13] border border-[#293A52] text-[11px] text-[#CBD5E1] outline-none"
                      >
                        <option value="">No linked article</option>
                        {eligibleArticles
                          .filter((a) => a.isEligibleForSynopsis)
                          .map((a) => (
                            <option key={a.articleId} value={a.articleId}>
                              [{a.date}] {a.title.slice(0, 56)}
                            </option>
                          ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => toggleTopicPublish('common', topic)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                          topic.status === 'published'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                        }`}
                      >
                        {topic.status}
                      </button>

                      <button
                        type="button"
                        onClick={() => moveTopic('common', idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded bg-[#172235] text-[#CBD5E1] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveTopic('common', idx, 1)}
                        disabled={idx === commonNews.length - 1}
                        className="p-1 rounded bg-[#172235] text-[#CBD5E1] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTopic('common', topic.id)}
                        className="p-1 rounded text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* C. MANAGE TODAY'S KEY TOPICS — ONE UNIFIED EDITORIAL INTERFACE (7 cols) */}
          <div className="lg:col-span-7 p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1F2C3F]">
              <div className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-[#3294FF]" />
                <div>
                  <h2 className="text-sm font-bold text-white">Today&apos;s Key Topics (Unified List)</h2>
                  <p className="text-[11px] text-[#94A3B8]">
                    Source tracked internally for editorial control; rendered to students as one unified list
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDeduplicate}
                className="px-3 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1E2E47] border border-[#293A52] text-[11px] font-bold text-[#CBD5E1] flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Remove Duplicates</span>
              </button>
            </div>

            {/* Add Unified Key Topic Form */}
            <div className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52] space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={newKeyTitle}
                  onChange={(e) => setNewKeyTitle(e.target.value)}
                  placeholder="Topic title (e.g. Anti-Defection Law)"
                  className="sm:col-span-8 px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-xs text-white outline-none focus:border-[#3478F6]"
                />
                <select
                  value={newKeySource}
                  onChange={(e) => setNewKeySource(e.target.value)}
                  title="Internal Editorial Source (hidden in student synopsis)"
                  className="sm:col-span-4 px-2.5 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-xs text-[#38BDF8] font-semibold outline-none"
                >
                  {INTERNAL_SOURCES.map((src) => (
                    <option key={src} value={src}>{src}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <select
                  value={newKeyGs}
                  onChange={(e) => setNewKeyGs(e.target.value)}
                  className="sm:col-span-3 px-2.5 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-xs text-white outline-none"
                >
                  {GS_PAPERS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
                <select
                  value={newKeySubject}
                  onChange={(e) => setNewKeySubject(e.target.value)}
                  className="sm:col-span-4 px-2.5 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-xs text-white outline-none"
                >
                  {SUBJECT_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <select
                  value={newKeyArticleId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setNewKeyArticleId(id);
                    const found = eligibleArticles.find((a) => a.articleId === id);
                    if (found) {
                      if (!newKeyTitle.trim()) setNewKeyTitle(found.title);
                      if (found.source) setNewKeySource(found.source);
                      if (found.gsPaper) setNewKeyGs(found.gsPaper);
                      if (found.subject) setNewKeySubject(found.subject);
                    }
                  }}
                  className="sm:col-span-5 px-2.5 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-xs text-[#CBD5E1] outline-none"
                >
                  <option value="">Link detailed CA article...</option>
                  {filteredEligible.map((a) => (
                    <option key={a.articleId} value={a.articleId}>
                      [{a.date}] {a.title.slice(0, 68)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  value={articlePickerQuery}
                  onChange={(e) => setArticlePickerQuery(e.target.value)}
                  placeholder="Filter article dropdown by keyword..."
                  className="px-3 py-1.5 rounded-lg bg-[#080C13] border border-[#293A52] text-[11px] text-[#CBD5E1] outline-none w-full sm:w-64"
                />
                <button
                  type="button"
                  onClick={addKeyTopic}
                  className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Key Topic</span>
                </button>
              </div>
            </div>

            {/* Unified Key Topics List */}
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1 custom-scrollbar">
              {keyTopics.length === 0 ? (
                <p className="text-xs text-[#778397] text-center py-8">
                  No key topics added yet for {selectedDate}. Add topics manually or click &ldquo;Sync Approved Articles&rdquo;.
                </p>
              ) : (
                keyTopics.map((topic, idx) => (
                  <div
                    key={topic.id}
                    className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52] space-y-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-[#172235] border border-[#293A52] text-[#3294FF] text-xs font-mono font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>

                      <input
                        type="text"
                        value={topic.topicTitle}
                        onChange={(e) => updateTopic('key', topic.id, { topicTitle: e.target.value })}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#080C13] border border-[#293A52] text-xs font-semibold text-white outline-none focus:border-[#3478F6]"
                      />

                      <button
                        type="button"
                        onClick={() => toggleTopicPublish('key', topic)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase shrink-0 cursor-pointer ${
                          topic.status === 'published'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                        }`}
                      >
                        {topic.status === 'published' ? 'Published' : 'Draft'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <select
                        value={topic.originalSource || 'The Hindu'}
                        onChange={(e) => updateTopic('key', topic.id, { originalSource: e.target.value })}
                        title="Internal Backend Source"
                        className="sm:col-span-3 px-2 py-1 rounded-lg bg-[#080C13] border border-[#293A52] text-[11px] text-[#38BDF8] outline-none"
                      >
                        {INTERNAL_SOURCES.map((src) => (
                          <option key={src} value={src}>{src}</option>
                        ))}
                      </select>

                      <select
                        value={normalizeGsPaperOption(topic.gsPaper)}
                        onChange={(e) => updateTopic('key', topic.id, { gsPaper: e.target.value })}
                        className="sm:col-span-2 px-2 py-1 rounded-lg bg-[#080C13] border border-[#293A52] text-[11px] text-[#CBD5E1] outline-none"
                      >
                        {GS_PAPERS.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>

                      <select
                        value={topic.subject}
                        onChange={(e) => updateTopic('key', topic.id, { subject: e.target.value })}
                        className="sm:col-span-3 px-2 py-1 rounded-lg bg-[#080C13] border border-[#293A52] text-[11px] text-[#CBD5E1] outline-none"
                      >
                        {SUBJECT_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>

                      <div className="sm:col-span-4 flex items-center gap-1">
                        <Link2 className="w-3 h-3 text-[#778397] shrink-0" />
                        <select
                          value={topic.articleId || ''}
                          onChange={(e) => updateTopic('key', topic.id, { articleId: e.target.value || null })}
                          className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-[#080C13] border border-[#293A52] text-[11px] text-[#CBD5E1] outline-none"
                        >
                          <option value="">Unlinked</option>
                          {eligibleArticles
                            .filter((a) => a.isEligibleForSynopsis)
                            .map((a) => (
                              <option key={a.articleId} value={a.articleId}>
                                [{a.date}] {a.title.slice(0, 48)}
                              </option>
                            ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => moveTopic('key', idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded bg-[#172235] text-[#CBD5E1] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveTopic('key', idx, 1)}
                          disabled={idx === keyTopics.length - 1}
                          className="p-1 rounded bg-[#172235] text-[#CBD5E1] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTopic('key', topic.id)}
                          className="p-1 rounded text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {topic.articleMissing && (
                      <div className="text-[10px] text-amber-300 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Linked article was deleted or unpublished; update link before publishing.</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ARCHIVED & PREVIOUS DAILY SYNOPSES TABLE */}
      <div className="p-5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#38BDF8]" />
            <h2 className="text-sm font-bold text-white">Saved &amp; Archived Daily Synopses</h2>
          </div>
          <span className="text-xs text-[#778397]">{allSynopses.length} date(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1F2C3F] text-[10px] uppercase tracking-wider text-[#778397]">
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Title</th>
                <th className="py-2.5 pr-4">Topics</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Last Updated</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2C3F]/70">
              {allSynopses.map((syn) => (
                <tr key={syn.id} className="hover:bg-[#101319]/60">
                  <td className="py-2.5 pr-4 font-mono font-bold text-white">{syn.synopsisDate}</td>
                  <td className="py-2.5 pr-4 text-[#CBD5E1]">{syn.title}</td>
                  <td className="py-2.5 pr-4 font-bold text-[#38BDF8]">{syn.totalTopics}</td>
                  <td className="py-2.5 pr-4 uppercase font-bold text-[10px]">{syn.status}</td>
                  <td className="py-2.5 pr-4 text-[#94A3B8]">{formatIstTimestamp(syn.updatedAt)}</td>
                  <td className="py-2.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDate(syn.synopsisDate)}
                      className="px-2.5 py-1 rounded-lg bg-[#172235] hover:bg-[#1E2E47] text-[#38BDF8] font-bold cursor-pointer"
                    >
                      Open &amp; Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSynopsis(syn.id, syn.synopsisDate)}
                      className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 cursor-pointer align-middle"
                      title="Delete synopsis"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {allSynopses.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-[#778397]">
                    No saved synopses yet. Add topics above and click Save Draft or Publish Synopsis.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* LIVE STUDENT-FACING PREVIEW MODAL */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-[#080C13] border border-[#293A52] p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1F2C3F]">
              <div>
                <h3 className="text-sm font-bold text-white">Student-Facing Synopsis Preview</h3>
                <p className="text-[11px] text-[#94A3B8]">
                  Only &ldquo;published&rdquo; topics appear here; internal newspaper sources are hidden.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 rounded-lg bg-[#141B26] text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <TodayCaSynopsisPanel
              selectedDate={selectedDate}
              commonNews={commonNews
                .filter((t) => t.status === 'published')
                .map(({ originalSource: _o, ...rest }) => rest)}
              keyTopics={keyTopics
                .filter((t) => t.status === 'published')
                .map(({ originalSource: _o, ...rest }) => rest)}
              isAvailable={true}
              onSelectTopic={() => {}}
            />
          </div>
        </div>
      )}
    </div>
  );
};
