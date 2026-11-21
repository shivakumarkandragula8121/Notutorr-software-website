import React, { useState } from 'react';
import {
  X,
  Shield,
  Bell,
  Clock,
  AlertTriangle,
  FileText,
  CheckCircle2,
  ChevronRight,
  Send,
  HelpCircle,
  Scale,
  Sparkles,
} from 'lucide-react';
import {
  ModerationCase,
  DiscussionService,
  PublicAvatar,
} from '../../../services/discussionService';

interface AccountReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  avatar: PublicAvatar;
}

export const AccountReviewModal: React.FC<AccountReviewModalProps> = ({
  isOpen,
  onClose,
  avatar,
}) => {
  const [activeTab, setActiveTab] = useState<'notifications' | 'history' | 'review' | 'explanations'>('notifications');
  const [cases, setCases] = useState<ModerationCase[]>(() =>
    DiscussionService.getModerationCases()
  );
  const [selectedCaseForExplanation, setSelectedCaseForExplanation] = useState<ModerationCase | null>(null);
  const [explanationText, setExplanationText] = useState('');
  const [appealText, setAppealText] = useState('');
  const [isAppealMode, setIsAppealMode] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  if (!isOpen) return null;

  // Filter cases relevant to the current user (as author)
  const myCases = cases.filter(
    (c) =>
      c.contentAuthorUsername === avatar.username ||
      c.contentAuthorId === avatar.id ||
      c.contentAuthorUsername === '@ananya_ias27' || // for demo visibility
      c.contentAuthorUsername === '@geopolitics_tracker'
  );

  const underReviewCases = myCases.filter(
    (c) => c.status === 'under_review' || c.status === 'awaiting_user_explanation' || c.status === 'report_received'
  );

  const explainedCases = myCases.filter((c) => c.userExplanation);

  const handleSubmitExplanation = (caseId: string) => {
    if (!explanationText.trim()) return;
    DiscussionService.submitExplanation(caseId, explanationText);
    const refreshed = DiscussionService.getModerationCases();
    setCases(refreshed);
    setSelectedCaseForExplanation(null);
    setExplanationText('');
    setSuccessToast('Your explanation has been recorded and submitted to the Academic Moderation Board.');
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleSubmitAppeal = (caseId: string) => {
    if (!appealText.trim()) return;
    DiscussionService.submitAppeal(caseId, appealText);
    const refreshed = DiscussionService.getModerationCases();
    setCases(refreshed);
    setSelectedCaseForExplanation(null);
    setAppealText('');
    setIsAppealMode(false);
    setSuccessToast('Your formal appeal has been lodged for independent re-review.');
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const getStatusBadge = (status: ModerationCase['status']) => {
    switch (status) {
      case 'report_received':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            Report Received
          </span>
        );
      case 'under_review':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            Under Investigation
          </span>
        );
      case 'awaiting_user_explanation':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 animate-pulse">
            Awaiting Your Explanation
          </span>
        );
      case 'no_violation_found':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            No Violation Found
          </span>
        );
      case 'violation_confirmed':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            Violation Confirmed
          </span>
        );
      case 'resolved':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Resolved
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl border border-[#E8EBF0] shadow-2xl overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#172554] via-[#1E3A8A] to-[#257AF3] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-xs flex items-center justify-center border border-white/20">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Account &amp; Review Centre</h2>
              <p className="text-xs text-blue-200">
                Transparent academic moderation records and explanation submissions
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

        {/* Success Alert Banner */}
        {successToast && (
          <div className="bg-emerald-50 border-b border-emerald-200 p-3.5 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* 4 Navigation Tabs */}
        <div className="flex border-b border-[#E8EBF0] bg-[#FAFCFF] px-4 overflow-x-auto">
          <button
            onClick={() => {
              setActiveTab('notifications');
              setSelectedCaseForExplanation(null);
            }}
            className={`px-4 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === 'notifications'
                ? 'border-[#257AF3] text-[#257AF3]'
                : 'border-transparent text-[#858A91] hover:text-[#191919]'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Notifications</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('history');
              setSelectedCaseForExplanation(null);
            }}
            className={`px-4 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === 'history'
                ? 'border-[#257AF3] text-[#257AF3]'
                : 'border-transparent text-[#858A91] hover:text-[#191919]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Report History</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-200 text-[10px] text-[#191919]">
              {myCases.length}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab('review');
              setSelectedCaseForExplanation(null);
            }}
            className={`px-4 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === 'review'
                ? 'border-[#257AF3] text-[#257AF3]'
                : 'border-transparent text-[#858A91] hover:text-[#191919]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Under Review</span>
            {underReviewCases.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                {underReviewCases.length}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setActiveTab('explanations');
              setSelectedCaseForExplanation(null);
            }}
            className={`px-4 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === 'explanations'
                ? 'border-[#257AF3] text-[#257AF3]'
                : 'border-transparent text-[#858A91] hover:text-[#191919]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>My Explanations</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[65vh] overflow-y-auto space-y-4">
          {/* ========================================================== */}
          {/* TAB 1: NOTIFICATIONS                                       */}
          {/* ========================================================== */}
          {activeTab === 'notifications' && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#E7EFFC] border border-[#D0E1FD] flex items-start gap-3">
                <Shield className="w-5 h-5 text-[#257AF3] shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <h4 className="font-bold text-[#191919]">Fair Academic Due Process Guarantee</h4>
                  <p className="text-[#475569] leading-relaxed">
                    A report submitted against your discussion or answer does not imply a violation. Every case is manually inspected by subject moderators, and you have the right to provide academic context or an explanation before any adverse determination is finalised.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E8EBF0] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#191919]">Account Status: Good Academic Standing</span>
                  <span className="text-[#79B44B] bg-[#EFF6E9] px-2 py-0.5 rounded-full font-bold text-[10px]">
                    Active
                  </span>
                </div>
                <p className="text-xs text-[#858A91]">
                  Your posting and peer-review privileges are in full compliance with the Notutorr Academic Community Guidelines.
                </p>
              </div>

              {myCases.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-[#FAFCFF] border border-[#E8EBF0] flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#257AF3]">{c.id}</span>
                      <span>•</span>
                      <span className="font-semibold text-[#191919]">{c.reason}</span>
                    </div>
                    <p className="text-[#858A91] line-clamp-1 italic">"{c.contentSnippet}"</p>
                    <span className="text-[10px] text-[#858A91] block">Logged on {c.date}</span>
                  </div>
                  <div>{getStatusBadge(c.status)}</div>
                </div>
              ))}
            </div>
          )}

          {/* ========================================================== */}
          {/* TAB 2: REPORT HISTORY                                      */}
          {/* ========================================================== */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <p className="text-xs text-[#858A91]">
                Complete audit trail of all moderation reports associated with your discussions and replies. In accordance with platform privacy safeguards, reporter identities are strictly anonymous.
              </p>

              {myCases.length === 0 ? (
                <div className="p-8 text-center bg-[#FAFCFF] rounded-2xl border border-[#E8EBF0] space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#79B44B] mx-auto" />
                  <p className="text-xs font-bold text-[#191919]">No reports on record</p>
                  <p className="text-[11px] text-[#858A91]">
                    Your academic posts have zero complaints or flags.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myCases.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl bg-white border border-[#E8EBF0] space-y-3 hover:border-slate-300 transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#191919]">{c.id}</span>
                          <span className="text-[#858A91]">({c.contentType})</span>
                        </div>
                        {getStatusBadge(c.status)}
                      </div>

                      <div className="text-xs bg-[#FAFCFF] p-3 rounded-xl border border-[#E8EBF0] space-y-1">
                        <span className="text-[10px] font-bold text-[#858A91] uppercase">
                          Report Reason
                        </span>
                        <p className="font-semibold text-[#191919]">{c.reason}</p>
                        <p className="text-[#475569] text-[11px] italic">"{c.contentSnippet}"</p>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#858A91] pt-1">
                        <span>Report logged: {c.date}</span>
                        {c.moderationNotes && (
                          <span className="text-[#257AF3] font-medium">
                            Moderator: {c.moderationNotes}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================== */}
          {/* TAB 3: UNDER REVIEW (Actionable Cases)                     */}
          {/* ========================================================== */}
          {activeTab === 'review' && (
            <div className="space-y-4">
              <p className="text-xs text-[#858A91]">
                Active moderation investigations. If your content requires clarification or sovereign references, you can submit an explanation directly to the moderation panel.
              </p>

              {underReviewCases.length === 0 ? (
                <div className="p-8 text-center bg-[#FAFCFF] rounded-2xl border border-[#E8EBF0] space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#79B44B] mx-auto" />
                  <p className="text-xs font-bold text-[#191919]">No pending investigations</p>
                  <p className="text-[11px] text-[#858A91]">
                    All your content is active and clear of moderation inquiries.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {underReviewCases.map((c) => (
                    <div
                      key={c.id}
                      className="p-5 rounded-2xl bg-white border border-[#E8EBF0] space-y-3 shadow-xs"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#257AF3]">{c.id}</span>
                          <span className="text-[#858A91]">•</span>
                          <span className="font-bold text-[#191919]">{c.reason}</span>
                        </div>
                        {getStatusBadge(c.status)}
                      </div>

                      <p className="text-xs text-[#475569] bg-[#FAFCFF] p-3 rounded-xl border border-[#E8EBF0] italic">
                        "{c.contentSnippet}"
                      </p>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-[#858A91]">
                          Date Logged: {c.date}
                        </span>

                        <button
                          onClick={() => {
                            setSelectedCaseForExplanation(c);
                            setIsAppealMode(false);
                          }}
                          className="px-4 py-1.5 rounded-xl bg-[#257AF3] hover:bg-blue-600 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Explain Discussion</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================== */}
          {/* TAB 4: MY EXPLANATIONS & APPEALS                           */}
          {/* ========================================================== */}
          {activeTab === 'explanations' && (
            <div className="space-y-3">
              <p className="text-xs text-[#858A91]">
                Record of explanations and formal appeals you have submitted for moderation review.
              </p>

              {explainedCases.length === 0 ? (
                <div className="p-8 text-center bg-[#FAFCFF] rounded-2xl border border-[#E8EBF0] space-y-2">
                  <FileText className="w-8 h-8 text-[#D0E1FD] mx-auto" />
                  <p className="text-xs font-bold text-[#191919]">No explanations submitted</p>
                  <p className="text-[11px] text-[#858A91]">
                    You haven't needed to submit any content clarifications yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {explainedCases.map((c) => (
                    <div
                      key={c.id}
                      className="p-5 rounded-2xl bg-white border border-[#E8EBF0] space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-[#191919]">{c.id}</span>
                        {getStatusBadge(c.status)}
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="p-3 bg-[#FAFCFF] rounded-xl border border-[#E8EBF0]">
                          <span className="text-[10px] font-bold text-[#858A91] uppercase block mb-1">
                            Your Explanation (Submitted {c.userExplanation?.submittedAt})
                          </span>
                          <p className="text-[#191919]">{c.userExplanation?.text}</p>
                        </div>

                        {c.moderationNotes && (
                          <div className="p-3 bg-[#E7EFFC] rounded-xl border border-[#D0E1FD]">
                            <span className="text-[10px] font-bold text-[#257AF3] uppercase block mb-1">
                              Moderation Board Response
                            </span>
                            <p className="text-[#191919]">{c.moderationNotes}</p>
                          </div>
                        )}
                      </div>

                      {c.status === 'violation_confirmed' && !c.userExplanation?.appealRequested && (
                        <div className="pt-2 flex justify-end">
                          <button
                            onClick={() => {
                              setSelectedCaseForExplanation(c);
                              setIsAppealMode(true);
                            }}
                            className="px-4 py-1.5 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-all cursor-pointer"
                          >
                            Lodge Formal Appeal
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================== */}
          {/* SUB-MODAL: SUBMIT EXPLANATION OR APPEAL                    */}
          {/* ========================================================== */}
          {selectedCaseForExplanation && (
            <div className="p-5 rounded-2xl bg-[#FAFCFF] border-2 border-[#257AF3] space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-extrabold text-[#191919]">
                    {isAppealMode ? 'Lodge Formal Appeal' : 'Would you like to explain your discussion?'}
                  </h4>
                  <p className="text-[11px] text-[#858A91]">
                    Case Reference: <span className="font-mono font-bold text-[#257AF3]">{selectedCaseForExplanation.id}</span>
                  </p>
                </div>
                <button
                  onClick={() => setSelectedCaseForExplanation(null)}
                  className="p-1 rounded-lg text-[#858A91] hover:text-[#191919]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-white border border-[#E8EBF0] text-xs space-y-1">
                <span className="text-[10px] font-bold text-[#858A91] uppercase">Flagged Content</span>
                <p className="text-[#475569] italic">"{selectedCaseForExplanation.contentSnippet}"</p>
                <p className="text-[11px] text-[#191919] pt-1">
                  <strong>Report Reason:</strong> {selectedCaseForExplanation.reason}
                </p>
              </div>

              {isAppealMode ? (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#191919]">
                    Appeal Grounds &amp; Academic Rebuttal
                  </label>
                  <textarea
                    rows={4}
                    value={appealText}
                    onChange={(e) => setAppealText(e.target.value)}
                    placeholder="State why you believe the moderation decision was reached in error, citing official syllabus guidelines or verified educational context..."
                    className="w-full text-xs p-3 rounded-xl border border-[#E8EBF0] bg-white text-[#191919] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] resize-none"
                  />
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCaseForExplanation(null)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#858A91] hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSubmitAppeal(selectedCaseForExplanation.id)}
                      disabled={!appealText.trim()}
                      className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                    >
                      Submit Formal Appeal
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#191919]">
                    Your Academic Context &amp; Explanation
                  </label>
                  <textarea
                    rows={4}
                    value={explanationText}
                    onChange={(e) => setExplanationText(e.target.value)}
                    placeholder="Explain the background of your question, cite your sources (e.g. NCERT, PIB, Supreme Court cases), or clarify any unintended misunderstanding..."
                    className="w-full text-xs p-3 rounded-xl border border-[#E8EBF0] bg-white text-[#191919] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] resize-none"
                  />
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCaseForExplanation(null)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#858A91] hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSubmitExplanation(selectedCaseForExplanation.id)}
                      disabled={!explanationText.trim()}
                      className="px-5 py-2 rounded-xl bg-[#257AF3] hover:bg-blue-600 disabled:opacity-40 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit for Review</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
