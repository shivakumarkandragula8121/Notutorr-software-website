import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Ban,
  RotateCcw,
  Trash2,
  Plus,
  Users,
  MessageSquare,
  Flag,
} from 'lucide-react';
import { officersSpaceService } from '../../../services/officersSpaceService';

type AdminSubTab =
  | 'overview'
  | 'discussions'
  | 'reported-content'
  | 'reported-accounts'
  | 'moderation-queue'
  | 'restricted'
  | 'blocked'
  | 'appeals'
  | 'history'
  | 'categories'
  | 'settings';

const SUB_TABS: { id: AdminSubTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'discussions', label: 'All Discussions' },
  { id: 'reported-content', label: 'Reported Content' },
  { id: 'reported-accounts', label: 'Reported Accounts' },
  { id: 'moderation-queue', label: 'Moderation Queue' },
  { id: 'restricted', label: 'Restricted Accounts' },
  { id: 'blocked', label: 'Blocked Accounts' },
  { id: 'appeals', label: 'Appeals' },
  { id: 'history', label: 'Moderation History' },
  { id: 'categories', label: 'Category Management' },
  { id: 'settings', label: 'Community Settings' },
];

export const OfficersSpaceAdminPage: React.FC = () => {
  const [tab, setTab] = useState<AdminSubTab>('overview');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await officersSpaceService.adminGetOverview();
      setData(res);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleModerate = async (
    targetProfileId: string,
    action: 'warning' | 'restrict_90d' | 'permanent_block' | 'restore' | 'reject_reports' | 'close_case' | 'remove_post',
    caseId?: string,
    postId?: string
  ) => {
    const reason =
      action === 'warning' || action === 'restrict_90d' || action === 'permanent_block'
        ? window.prompt(`Enter reason for ${action}:`, 'Community guideline violation') || 'Policy violation'
        : '';
    await officersSpaceService.adminModerate({ targetProfileId, caseId, action, reason, postId });
    notify(`Action "${action}" recorded & enforced.`);
    load();
  };

  const stats = data?.stats || {};
  const members = data?.members || [];
  const discussions = data?.discussions || [];
  const reports = data?.reports || [];
  const cases = data?.cases || [];
  const history = data?.history || [];
  const categories = data?.categories || [];

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#008C95]" />
            <span>Officers Space Management</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Moderation Queue (5-report threshold), 1st/2nd/3rd violation enforcement, categories & immutable audit logs.
          </p>
        </div>
        <button type="button" onClick={load} className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {toast && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {/* 11 Subsection Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {SUB_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === t.id ? 'bg-[#008C95] text-white border-[#008C95]' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Total Members', val: stats.totalMembers || 0, icon: Users },
            { label: 'Active Members', val: stats.activeMembers || 0, icon: CheckCircle2 },
            { label: 'Total Discussions', val: stats.totalDiscussions || 0, icon: MessageSquare },
            { label: 'Published Today', val: stats.discussionsToday || 0, icon: MessageSquare },
            { label: 'Total Comments', val: stats.totalComments || 0, icon: MessageSquare },
            { label: 'Pending Reports', val: stats.pendingReports || 0, icon: Flag },
            { label: 'Under Review', val: stats.underReviewAccounts || 0, icon: AlertTriangle },
            { label: 'Restricted (90d)', val: stats.restrictedAccounts || 0, icon: AlertTriangle },
            { label: 'Blocked Accounts', val: stats.blockedAccounts || 0, icon: Ban },
          ].map((st) => {
            const Icon = st.icon;
            return (
              <div key={st.label} className="bg-white border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-400">
                  <span>{st.label}</span>
                  <Icon className="w-3.5 h-3.5 text-[#008C95]" />
                </div>
                <div className="text-2xl font-black text-slate-900 mt-1">{st.val}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. ALL DISCUSSIONS */}
      {tab === 'discussions' && (
        <div className="space-y-2.5 text-xs">
          {discussions.map((d: any) => (
            <div key={d.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-bold text-slate-900">@{d.author_username} · {d.category_name} · <span className="uppercase text-[10px] text-slate-500">{d.status}</span></div>
                <div className="font-semibold text-slate-800 mt-0.5">{d.title || d.content}</div>
              </div>
              <button type="button" onClick={() => handleModerate(d.author_id, 'remove_post', undefined, d.id)} className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-bold shrink-0 cursor-pointer">
                Remove Post
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 3. REPORTED CONTENT */}
      {tab === 'reported-content' && (
        <div className="space-y-2.5 text-xs">
          {reports.map((r: any) => (
            <div key={r.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold mr-2">{r.report_category}</span>
                <span className="font-bold">Reported: @{r.reported_username}</span>
                <span className="text-slate-400 mx-1.5">by</span>
                <span>@{r.reporter_username}</span>
                {r.explanation && <p className="text-slate-600 mt-1">{r.explanation}</p>}
              </div>
              <div className="flex gap-1.5">
                {r.post_id && (
                  <button type="button" onClick={() => handleModerate(r.reported_user_id, 'remove_post', undefined, r.post_id)} className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">Remove Content</button>
                )}
                <button type="button" onClick={() => handleModerate(r.reported_user_id, 'reject_reports')} className="px-2.5 py-1 rounded-lg border border-slate-200 font-bold cursor-pointer">Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4, 5, 8. REPORTED ACCOUNTS / MODERATION QUEUE / APPEALS */}
      {(tab === 'reported-accounts' || tab === 'moderation-queue' || tab === 'appeals') && (
        <div className="space-y-3 text-xs">
          {cases
            .filter((c: any) => (tab === 'appeals' ? c.case_status === 'appealed' || c.appeal_text : true))
            .map((c: any) => (
              <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <img src={c.avatar_url} alt={c.username} className="w-10 h-10 rounded-full" />
                    <div>
                      <div className="font-bold text-sm text-slate-900">@{c.username}</div>
                      <div className="text-[11px] text-slate-500">
                        Internal Ref: {c.internal_user_ref} · Unique Reports: <strong>{c.unique_report_count}</strong> · Violations: <strong>{c.violation_count}</strong> · Status: <strong className="uppercase">{c.account_status}</strong>
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-bold uppercase text-[10px]">{c.case_status}</span>
                </div>

                {c.appeal_text && (
                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900">
                    <strong>User Appeal / Explanation:</strong> {c.appeal_text}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => handleModerate(c.reported_user_id, 'warning', c.id)} className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold cursor-pointer">1st Violation: Issue Warning</button>
                  <button type="button" onClick={() => handleModerate(c.reported_user_id, 'restrict_90d', c.id)} className="px-3 py-1.5 rounded-xl bg-orange-600 text-white font-bold cursor-pointer">2nd Violation: Restrict 90 Days</button>
                  <button type="button" onClick={() => handleModerate(c.reported_user_id, 'permanent_block', c.id)} className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold cursor-pointer">3rd Violation: Permanent Block</button>
                  <button type="button" onClick={() => handleModerate(c.reported_user_id, 'restore', c.id)} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer">Restore Access</button>
                  <button type="button" onClick={() => handleModerate(c.reported_user_id, 'close_case', c.id)} className="px-3 py-1.5 rounded-xl border border-slate-200 font-bold cursor-pointer">Close Case</button>
                </div>
              </div>
            ))}
          {cases.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
              No moderation cases in queue. Accounts reaching 5 unique reports appear here automatically.
            </div>
          )}
        </div>
      )}

      {/* 6 & 7. RESTRICTED & BLOCKED ACCOUNTS */}
      {(tab === 'restricted' || tab === 'blocked') && (
        <div className="space-y-2.5 text-xs">
          {members
            .filter((m: any) => m.account_status === (tab === 'restricted' ? 'restricted_90d' : 'blocked'))
            .map((m: any) => (
              <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">@{m.username} (Ref: {m.user_id})</div>
                  <div className="text-slate-500">Violations: {m.violation_count} {m.restricted_until ? `· Until ${new Date(m.restricted_until).toLocaleDateString()}` : ''}</div>
                </div>
                <button type="button" onClick={() => handleModerate(m.id, 'restore')} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1 cursor-pointer">
                  <RotateCcw className="w-3.5 h-3.5" /> Restore Access
                </button>
              </div>
            ))}
        </div>
      )}

      {/* 9. MODERATION HISTORY */}
      {tab === 'history' && (
        <div className="space-y-2 text-xs">
          {history.map((h: any) => (
            <div key={h.id} className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 uppercase mr-2">{h.action}</span>
                <span>@{h.username}</span>
                {h.reason && <span className="text-slate-500 ml-2">· {h.reason}</span>}
              </div>
              <span className="text-slate-400">{h.moderator_id} · {new Date(h.created_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {/* 10. CATEGORY MANAGEMENT */}
      {tab === 'categories' && (
        <div className="space-y-4 text-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!catName.trim()) return;
              await officersSpaceService.adminSaveCategory({ name: catName.trim(), description: catDesc.trim(), displayOrder: categories.length + 1 });
              setCatName('');
              setCatDesc('');
              notify('Category saved!');
              load();
            }}
            className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap gap-2"
          >
            <input type="text" required value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="New Category Name" className="px-3 py-2 rounded-xl border border-slate-200 flex-1" />
            <input type="text" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Description" className="px-3 py-2 rounded-xl border border-slate-200 flex-1" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#008C95] text-white font-bold flex items-center gap-1 cursor-pointer"><Plus className="w-3.5 h-3.5" /> Add Category</button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {categories.map((c: any) => (
              <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">{c.name}</div>
                  <div className="text-[11px] text-slate-500">{c.description}</div>
                </div>
                <button type="button" onClick={async () => { await officersSpaceService.adminDeleteCategory(c.id); load(); }} className="p-1.5 text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 11. COMMUNITY SETTINGS */}
      {tab === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 text-xs">
          <h3 className="text-sm font-bold text-slate-900">Officers Space Policy & Enforcement Rules</h3>
          <ul className="list-disc pl-5 text-slate-600 space-y-1">
            <li>One Notutorr Account = One Officers Space Avatar Identity (enforced via DB uniqueness constraint).</li>
            <li>Video uploads and live streaming are strictly disabled across all endpoints.</li>
            <li>5 unique user reports automatically flag the account for Admin review.</li>
            <li>1st Violation: Official Warning · 2nd Violation: 90-day Officers Space restriction · 3rd Violation: Permanent Officers Space block (Notutorr learning access preserved).</li>
          </ul>
        </div>
      )}
    </div>
  );
};
