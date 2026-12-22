import React, { useState } from 'react';
import { X, Ticket, CheckCircle2, Clock, Send, AlertCircle, Copy, Check, Paperclip } from 'lucide-react';
import { HelpCategoryId, SupportTicketFormData, SubmittedTicket } from '../../../types/helpDesk';
import { HELP_CATEGORIES } from '../../../data/helpDeskData';
import { adminService } from '../../../services/adminService';
import { apiClient } from '../../../services/apiClient';
import { AdminSupportTicket } from '../../../types/admin';

interface RaiseTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: HelpCategoryId;
  onSubmitTicket: (ticket: SubmittedTicket) => void;
}

export const RaiseTicketModal: React.FC<RaiseTicketModalProps> = ({
  isOpen,
  onClose,
  initialCategory = 'course-subscription',
  onSubmitTicket,
}) => {
  const [category, setCategory] = useState<HelpCategoryId>(initialCategory);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'Normal' | 'High' | 'Urgent'>('Normal');
  const [attachment, setAttachment] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<SubmittedTicket | null>(null);
  const [copied, setCopied] = useState(false);

  // Sync category when opened with specific initialCategory
  React.useEffect(() => {
    if (isOpen) {
      setCategory(initialCategory);
      setSubmittedTicket(null);
    }
  }, [isOpen, initialCategory]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const newTicket: SubmittedTicket = {
      ticketId: `NT-TKT-${randomNum}`,
      category,
      subject: subject.trim(),
      description: description.trim(),
      priority,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Open',
      attachmentName: attachment || undefined,
    };

    let aspirantName = 'UPSC Aspirant';
    let aspirantEmail = '';
    try {
      const savedProfile = localStorage.getItem('notutorr_user_profile');
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile);
        if (parsed?.name) aspirantName = parsed.name;
        if (parsed?.email) aspirantEmail = parsed.email;
      }
    } catch {}

    // Persist ticket to backend / Supabase PostgreSQL
    try {
      await apiClient.post('/help-desk/tickets', {
        ticketId: newTicket.ticketId,
        aspirantName,
        aspirantEmail,
        category: newTicket.category,
        subject: newTicket.subject,
        description: newTicket.description,
        priority: newTicket.priority,
        attachmentName: newTicket.attachmentName || '',
      });
    } catch (err) {
      console.warn('Help desk backend sync skipped/offline, saved locally:', err);
    }

    // Forward to central Academy Admin ticket inbox
    try {
      const categoryMap: Record<string, AdminSupportTicket['category']> = {
        'course-subscription': 'Course & Subscription',
        'payments-billing': 'Payments & Billing',
        'account-login': 'Account & Login',
        'study-material': 'Study Material',
        'tests-performance': 'Technical Support',
        'technical-support': 'Technical Support',
        'mentor-support': 'Mentor Support',
      };

      const cfg = adminService.getConfig();
      cfg.tickets.unshift({
        id: newTicket.ticketId,
        aspirantId: 'aspirant-current',
        aspirantName,
        aspirantEmail,
        category: categoryMap[category] || 'Technical Support',
        subject: newTicket.subject,
        message: newTicket.description,
        status: 'Open',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      adminService.saveConfig(cfg);
    } catch (err) {
      console.error('Failed to sync ticket to admin inbox', err);
    }

    onSubmitTicket(newTicket);
    setSubmittedTicket(newTicket);
  };

  const handleCopyTicketId = () => {
    if (!submittedTicket) return;
    navigator.clipboard.writeText(submittedTicket.ticketId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetAndClose = () => {
    setSubject('');
    setDescription('');
    setAttachment(null);
    setSubmittedTicket(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={handleResetAndClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-900 via-slate-900 to-blue-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-400/30 flex items-center justify-center shadow-xs">
              <Ticket className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-tight">
                {submittedTicket ? 'Ticket Submitted Successfully' : 'Raise Support Ticket'}
              </h3>
              <p className="text-[11px] text-slate-300">
                Notutorr Academic & Technical Redressal System
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body or Success Card */}
        {submittedTicket ? (
          <div className="p-6 sm:p-8 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border-2 border-emerald-100 shadow-sm animate-in zoom-in duration-200">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-0.5 rounded-full">
                Ticket Created & Assigned
              </span>
              <h4 className="text-lg font-black text-slate-900 pt-1">
                Query Logged in Priority Queue
              </h4>
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                Our support team is reviewing your request. You will receive real-time updates directly in your Notification bell.
              </p>
            </div>

            {/* Ticket Ref Box */}
            <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
              <div className="text-left">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Reference Ticket ID
                </span>
                <span className="text-base font-mono font-black text-blue-900 tracking-wider">
                  {submittedTicket.ticketId}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyTicketId}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-700 transition-all cursor-pointer shadow-2xs"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                <span>{copied ? 'Copied' : 'Copy ID'}</span>
              </button>
            </div>

            {/* Expected Turnaround */}
            <div className="flex items-center gap-2 text-xs text-slate-600 bg-blue-50/70 border border-blue-100 px-4 py-2 rounded-xl w-full">
              <Clock className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Typical Response Time: <strong className="text-blue-900 font-bold">Within 2–4 hours</strong></span>
            </div>

            <button
              type="button"
              onClick={handleResetAndClose}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
            >
              Done & Return to Help Desk
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Category Select */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Help Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HelpCategoryId)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {HELP_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Subject / Query Headline
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Issue accessing Art & Culture Module 2 Notes"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Detailed Description
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Please describe the issue or question in detail so our academic/technical officers can resolve it swiftly..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {/* Priority & Attachment Row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Urgency Priority
                </label>
                <div className="flex rounded-xl border border-slate-200 p-0.5 bg-slate-50 text-xs">
                  {(['Normal', 'High', 'Urgent'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`flex-1 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        priority === p
                          ? 'bg-white text-blue-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Attachment (Optional)
                </label>
                <button
                  type="button"
                  onClick={() => setAttachment(attachment ? null : 'screenshot_error_trace.png')}
                  className={`w-full py-1.5 px-3 rounded-xl border border-dashed text-xs flex items-center justify-center gap-1.5 font-medium transition-colors cursor-pointer ${
                    attachment
                      ? 'bg-blue-50 border-blue-300 text-blue-700'
                      : 'border-slate-300 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  <span className="truncate">{attachment || 'Attach Screenshot'}</span>
                </button>
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="flex-1 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Ticket</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
