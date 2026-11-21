import React, { useState } from 'react';
import {
  X,
  ShieldAlert,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  UserX,
  FileText,
  Search,
  Eye,
  Check,
} from 'lucide-react';
import {
  ModerationCase,
  DiscussionService,
} from '../../../services/discussionService';

interface AdminModerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActionComplete: () => void;
}

export const AdminModerationModal: React.FC<AdminModerationModalProps> = ({
  isOpen,
  onClose,
  onActionComplete,
}) => {
  const [cases, setCases] = useState<ModerationCase[]>(() =>
    DiscussionService.getModerationCases()
  );
  const [selectedCase, setSelectedCase] = useState<ModerationCase | null>(null);
  const [moderatorNotes, setModeratorNotes] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  if (!isOpen) return null;

  // Overview metrics
  const pendingCount = cases.filter(
    (c) => c.status === 'report_received' || c.status === 'awaiting_user_explanation'
  ).length;
  const underReviewCount = cases.filter((c) => c.status === 'under_review').length;
  const flaggedUsersCount = new Set(
    cases.filter((c) => c.status === 'violation_confirmed').map((c) => c.contentAuthorId)
  ).size;
  const resolvedCount = cases.filter(
    (c) => c.status === 'resolved' || c.status === 'no_violation_found' || c.status === 'violation_confirmed'
  ).length;

  const handleAction = (action: 'approve' | 'remove' | 'warn' | 'suspend') => {
    if (!selectedCase) return;

    DiscussionService.executeModerationAction(selectedCase.id, action, moderatorNotes);
    const refreshed = DiscussionService.getModerationCases();
    setCases(refreshed);
    setSelectedCase(null);
    setModeratorNotes('');
    setFeedbackToast(`Case ${selectedCase.id} successfully processed: ${action.toUpperCase()}`);
    setTimeout(() => setFeedbackToast(null), 3500);
    onActionComplete();
  };

  const filteredCases = cases.filter((c) => {
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        c.id.toLowerCase().includes(q) ||
        c.contentAuthorUsername.toLowerCase().includes(q) ||
        c.reason.toLowerCase().includes(q) ||
        c.contentSnippet.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl border border-[#E8EBF0] shadow-2xl overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#334155] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-xs flex items-center justify-center border border-white/20">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black tracking-tight">Admin Moderation Centre</h2>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold">
                  Academic Board View
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Audited dispute resolution and content integrity monitoring for UPSC discussions
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feedback Alert */}
        {feedbackToast && (
          <div className="p-3 bg-emerald-50 border-b border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedbackToast}</span>
          </div>
        )}

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Dashboard Overview Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-[#FFF3E3] border border-[#FDE1BA] text-center">
              <p className="text-2xl font-black text-[#E18D30]">{pendingCount}</p>
              <p className="text-[11px] font-bold text-[#191919] uppercase mt-1">Pending Reports</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#E7EFFC] border border-[#D0E1FD] text-center">
              <p className="text-2xl font-black text-[#257AF3]">{underReviewCount}</p>
              <p className="text-[11px] font-bold text-[#191919] uppercase mt-1">Content Under Review</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FFEAEA] border border-[#F9D1D7] text-center">
              <p className="text-2xl font-black text-[#A43B4C]">{flaggedUsersCount}</p>
              <p className="text-[11px] font-bold text-[#191919] uppercase mt-1">Users Flagged</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#EFF6E9] border border-[#CDE5BA] text-center">
              <p className="text-2xl font-black text-[#79B44B]">{resolvedCount}</p>
              <p className="text-[11px] font-bold text-[#191919] uppercase mt-1">Resolved Cases</p>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#858A91] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search case ID, author or keyword..."
                className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-[#E8EBF0] bg-[#FAFCFF] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3]"
              />
            </div>

            <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto text-xs">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
                  filterStatus === 'all'
                    ? 'bg-[#1E293B] text-white'
                    : 'bg-slate-100 text-[#858A91] hover:text-[#191919]'
                }`}
              >
                All Cases ({cases.length})
              </button>
              <button
                onClick={() => setFilterStatus('report_received')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
                  filterStatus === 'report_received'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 text-[#858A91] hover:text-[#191919]'
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => setFilterStatus('under_review')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
                  filterStatus === 'under_review'
                    ? 'bg-[#257AF3] text-white'
                    : 'bg-slate-100 text-[#858A91] hover:text-[#191919]'
                }`}
              >
                In Review
              </button>
            </div>
          </div>

          {/* Moderation Queue Table */}
          <div className="border border-[#E8EBF0] rounded-2xl overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAFCFF] border-b border-[#E8EBF0] text-[10px] font-bold text-[#858A91] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Case ID</th>
                    <th className="py-3 px-4">Author</th>
                    <th className="py-3 px-4">Snippet</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EBF0]">
                  {filteredCases.map((c) => (
                    <tr key={c.id} className="hover:bg-[#FAFCFF] transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-[#257AF3]">{c.id}</td>
                      <td className="py-3 px-4 font-semibold text-[#191919]">
                        {c.contentAuthorUsername}
                      </td>
                      <td className="py-3 px-4 text-[#475569] max-w-xs truncate italic">
                        "{c.contentSnippet}"
                      </td>
                      <td className="py-3 px-4 text-[#191919]">{c.reason}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-[#475569]">
                          {c.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedCase(c);
                            setModeratorNotes(c.moderationNotes || '');
                          }}
                          className="px-3 py-1 bg-[#257AF3] hover:bg-blue-600 text-white rounded-lg font-bold text-[11px] cursor-pointer inline-flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detailed Review & Decision Modal Drawer */}
          {selectedCase && (
            <div className="p-5 rounded-2xl bg-[#FAFCFF] border-2 border-[#1E293B] space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-[#191919]">
                    Moderation Inspection: {selectedCase.id}
                  </h3>
                  <p className="text-[11px] text-[#858A91]">
                    Content Type: <span className="font-bold uppercase">{selectedCase.contentType}</span> • Author: {selectedCase.contentAuthorUsername}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedCase(null)}
                  className="p-1 rounded-lg hover:bg-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Original Content Snippet */}
              <div className="p-3.5 rounded-xl bg-white border border-[#E8EBF0] text-xs space-y-1">
                <span className="text-[10px] font-bold text-[#858A91] uppercase">Flagged Content Text</span>
                <p className="text-[#191919] leading-relaxed whitespace-pre-line">{selectedCase.contentSnippet}</p>
                <div className="pt-2 text-[11px] text-[#858A91]">
                  <strong>Reported Reason:</strong> {selectedCase.reason}
                  {selectedCase.reporterExplanation && (
                    <span> — "{selectedCase.reporterExplanation}"</span>
                  )}
                </div>
              </div>

              {/* User Explanation if submitted */}
              {selectedCase.userExplanation ? (
                <div className="p-3.5 rounded-xl bg-[#EFF6E9] border border-[#CDE5BA] text-xs space-y-1">
                  <span className="text-[10px] font-bold text-[#79B44B] uppercase block">
                    Author's Submitted Explanation ({selectedCase.userExplanation.submittedAt})
                  </span>
                  <p className="text-[#191919] leading-relaxed">
                    {selectedCase.userExplanation.text}
                  </p>
                  {selectedCase.userExplanation.appealRequested && (
                    <div className="mt-2 pt-2 border-t border-[#CDE5BA] text-rose-800">
                      <strong>Appeal Grounds:</strong> {selectedCase.userExplanation.appealText}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-slate-100 text-[11px] text-[#858A91] italic">
                  No user explanation submitted for this case yet.
                </div>
              )}

              {/* Moderator Notes */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#191919]">
                  Audited Internal Moderator Notes
                </label>
                <textarea
                  rows={2}
                  value={moderatorNotes}
                  onChange={(e) => setModeratorNotes(e.target.value)}
                  placeholder="Record justification, verified government citations, or student advice..."
                  className="w-full text-xs p-2.5 rounded-xl border border-[#E8EBF0] bg-white focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E8EBF0]">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleAction('approve')}
                    className="px-3.5 py-1.5 rounded-xl bg-[#79B44B] hover:bg-emerald-600 text-white font-bold text-xs shadow-xs cursor-pointer flex items-center gap-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Approve Content</span>
                  </button>

                  <button
                    onClick={() => handleAction('warn')}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs cursor-pointer flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Issue Warning</span>
                  </button>

                  <button
                    onClick={() => handleAction('remove')}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs cursor-pointer flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Remove Content</span>
                  </button>
                </div>

                <button
                  onClick={() => handleAction('suspend')}
                  className="px-3.5 py-1.5 rounded-xl border border-red-300 text-red-700 hover:bg-red-50 font-bold text-xs cursor-pointer flex items-center gap-1"
                >
                  <UserX className="w-3.5 h-3.5" />
                  <span>Suspend Privileges</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
