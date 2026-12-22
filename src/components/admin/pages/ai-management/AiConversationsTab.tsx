import React, { useState } from 'react';
import { Search, Archive, RotateCcw, Trash2, Eye, ShieldAlert, X } from 'lucide-react';
import { aiManagementApi } from '../../../../services/aiManagementApi';
import type { AiAdminConversationItem } from '../../../../types/aiManagement';

interface AiConversationsTabProps {
  conversations: AiAdminConversationItem[];
  loading: boolean;
  search: string;
  userFilter: string;
  dateFilter: string;
  statusFilter: 'all' | 'active' | 'archived';
  onSearchChange: (val: string) => void;
  onUserFilterChange: (val: string) => void;
  onDateFilterChange: (val: string) => void;
  onStatusFilterChange: (val: 'all' | 'active' | 'archived') => void;
  onReload: () => void;
}

export const AiConversationsTab: React.FC<AiConversationsTabProps> = ({
  conversations,
  loading,
  search,
  userFilter,
  dateFilter,
  statusFilter,
  onSearchChange,
  onUserFilterChange,
  onDateFilterChange,
  onStatusFilterChange,
  onReload,
}) => {
  const [inspectTarget, setInspectTarget] = useState<AiAdminConversationItem | null>(null);
  const [auditReason, setAuditReason] = useState('');
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [inspecting, setInspecting] = useState(false);
  const [inspectedData, setInspectedData] = useState<{
    id: string;
    title: string;
    status: string;
    messages: Array<{ id: string; sender: string; text: string; timestamp: string }>;
  } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<AiAdminConversationItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleInspectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectTarget) return;
    setInspectError(null);
    if (auditReason.trim().length < 5) {
      setInspectError('Enter at least 5 characters explaining the support or audit reason.');
      return;
    }
    setInspecting(true);
    try {
      const data = await aiManagementApi.inspectConversation(inspectTarget.id, auditReason.trim());
      setInspectedData(data);
    } catch (err: any) {
      setInspectError(err?.message || 'Unable to inspect conversation.');
    } finally {
      setInspecting(false);
    }
  };

  const handleToggleArchive = async (item: AiAdminConversationItem) => {
    setBusyId(item.id);
    try {
      await aiManagementApi.updateConversationStatus(
        item.id,
        item.status === 'archived' ? 'active' : 'archived'
      );
      onReload();
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await aiManagementApi.deleteConversation(deleteTarget.id);
      setDeleteTarget(null);
      onReload();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Privacy & Access Policy Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Student Privacy Protection Active</p>
          <p className="mt-0.5 text-amber-800">
            Conversation message transcripts are excluded by default. Inspecting a specific conversation requires recording an audit reason and redacts detected PII.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search conversation title..."
            className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
          />
        </div>
        <input
          type="text"
          value={userFilter}
          onChange={(e) => onUserFilterChange(e.target.value)}
          placeholder="Filter by student name / ID..."
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
        />
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => onDateFilterChange(e.target.value)}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
        />
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value as any)}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="archived">Archived Only</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Conversation Title</th>
                <th className="px-4 py-3 font-semibold">Questions</th>
                <th className="px-4 py-3 font-semibold">Created Date</th>
                <th className="px-4 py-3 font-semibold">Last Activity</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Loading conversations...
                  </td>
                </tr>
              ) : conversations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No matching AI conversations found.
                  </td>
                </tr>
              ) : (
                conversations.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">
                      <div>{item.userLabel}</div>
                      <span className="text-[10px] text-slate-400">{item.userPlan} Plan</span>
                    </td>
                    <td className="px-4 py-3 text-slate-800 max-w-[260px] truncate font-medium">
                      {item.title}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{item.questionCount}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {item.updatedAt ? new Date(item.updatedAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.status === 'archived'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-emerald-500/15 text-emerald-600'
                        }`}
                      >
                        {item.status === 'archived' ? 'Archived' : 'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setInspectTarget(item);
                          setAuditReason('');
                          setInspectError(null);
                          setInspectedData(null);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                        title="Audit-logged view"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleToggleArchive(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        {item.status === 'archived' ? (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" />
                            Restore
                          </>
                        ) : (
                          <>
                            <Archive className="w-3.5 h-3.5" />
                            Archive
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit-Gated Conversation View Modal */}
      {inspectTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Privacy-Audited Inspection: {inspectTarget.title}
                </h4>
                <p className="text-[11px] text-slate-500">User: {inspectTarget.userLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInspectTarget(null);
                  setInspectedData(null);
                }}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!inspectedData ? (
              <form onSubmit={handleInspectSubmit} className="p-5 space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Private conversations are protected by default. Enter an administrative audit reason (e.g., abuse report, bug investigation, user support ticket) to view a PII-redacted transcript. This action is logged.
                </p>
                <input
                  type="text"
                  value={auditReason}
                  onChange={(e) => setAuditReason(e.target.value)}
                  placeholder="Enter audit justification (required)..."
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
                />
                {inspectError && <p className="text-xs text-rose-600 font-medium">{inspectError}</p>}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setInspectTarget(null)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={inspecting}
                    className="px-4 py-2 rounded-lg bg-[#2878F0] text-white text-xs font-semibold cursor-pointer"
                  >
                    {inspecting ? 'Logging Audit & Loading...' : 'Verify & View Redacted Transcript'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-5 overflow-y-auto space-y-3">
                {inspectedData.messages.length === 0 ? (
                  <p className="text-xs text-slate-500">No messages recorded in this session.</p>
                ) : (
                  inspectedData.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-lg border text-xs leading-relaxed ${
                        m.sender === 'user'
                          ? 'bg-blue-50 border-blue-200 text-slate-900'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="font-bold uppercase text-[10px] text-slate-500 mb-1">
                        {m.sender === 'user' ? 'Student' : 'Notutorr AI'} · {m.timestamp}
                      </div>
                      <div className="whitespace-pre-wrap">{m.text}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-2xl">
            <h4 className="text-sm font-bold text-slate-900">Delete Conversation Permanently?</h4>
            <p className="text-xs text-slate-600">
              Are you sure you want to delete &ldquo;{deleteTarget.title}&rdquo;? This action is logged and cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget.id}
                onClick={handleConfirmDelete}
                className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white cursor-pointer"
              >
                {busyId === deleteTarget.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
