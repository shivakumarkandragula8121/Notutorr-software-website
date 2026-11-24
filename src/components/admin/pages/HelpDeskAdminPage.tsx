import React, { useState } from 'react';
import { AdminSupportTicket } from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import {
  LifeBuoy,
  MessageSquare,
  CheckCircle2,
  Clock,
  AlertCircle,
  Send,
  User,
  Mail,
  Check,
} from 'lucide-react';

export const HelpDeskAdminPage: React.FC = () => {
  const [tickets, setTickets] = useState<AdminSupportTicket[]>(() => adminService.getConfig().tickets);
  const [selectedTicketId, setSelectedTicketId] = useState<string>(tickets[0]?.id || '');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | 'In Progress' | 'Resolved'>('All');
  const [replyText, setReplyText] = useState('');
  const [newStatus, setNewStatus] = useState<AdminSupportTicket['status']>('Resolved');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) || tickets[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const filteredTickets = statusFilter === 'All'
    ? tickets
    : tickets.filter((t) => t.status === statusFilter);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;

    adminService.replyToTicket(selectedTicket.id, replyText.trim(), newStatus);
    const updated = adminService.getConfig().tickets;
    setTickets(updated);
    showToast(`Reply dispatched to aspirant (${selectedTicket.aspirantName})!`);
    setReplyText('');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🎧</span>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">Help Desk & Support Manager</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Resolve student queries across the 6 help categories, send official mentor answers, and update ticket statuses.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 bg-[#FAFBFD] p-1 rounded-xl border border-slate-200 text-xs">
          {(['All', 'Open', 'In Progress', 'Resolved'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Column Split: Ticket List on left, Active Ticket on right */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Left Column: Tickets Queue (5 cols) */}
        <div className="md:col-span-5 space-y-2">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-1">
            Incoming Queue ({filteredTickets.length})
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredTickets.map((t) => {
              const isSelected = t.id === selectedTicketId;
              const statusColor =
                t.status === 'Resolved'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : t.status === 'In Progress'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200';

              return (
                <div
                  key={t.id}
                  onClick={() => {
                    setSelectedTicketId(t.id);
                    setNewStatus(t.status);
                    setReplyText(t.adminReply || '');
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer text-xs ${
                    isSelected
                      ? 'border-[#2563EB] bg-blue-50/50 shadow-xs ring-2 ring-blue-200'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-slate-900 truncate max-w-[150px]">
                      {t.aspirantName}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${statusColor}`}>
                      {t.status}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-800 line-clamp-1">{t.subject}</h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">{t.message}</p>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                    <span className="font-medium text-blue-600">{t.category}</span>
                    <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Ticket Conversation & Reply Desk (7 cols) */}
        <div className="md:col-span-7">
          {selectedTicket ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-5">
              {/* Ticket Details Header */}
              <div className="pb-3 border-b border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                    Category: {selectedTicket.category}
                  </span>
                  <span className="text-xs text-slate-400">
                    ID: {selectedTicket.id} · {new Date(selectedTicket.createdAt).toLocaleString()}
                  </span>
                </div>

                <h2 className="text-base font-bold text-slate-900">{selectedTicket.subject}</h2>

                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-medium text-slate-700">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    {selectedTicket.aspirantName}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {selectedTicket.aspirantEmail}
                  </span>
                </div>
              </div>

              {/* Aspirant's Message Bubble */}
              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-slate-100 text-xs text-slate-800 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Student Query
                </span>
                <p className="leading-relaxed whitespace-pre-line text-sm">{selectedTicket.message}</p>
              </div>

              {/* Existing Reply if already answered */}
              {selectedTicket.adminReply && (
                <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 text-xs text-slate-800 space-y-1">
                  <span className="text-[10px] font-bold text-[#2563EB] uppercase tracking-wider block">
                    Dispatched Academy Mentor Reply
                  </span>
                  <p className="leading-relaxed whitespace-pre-line text-slate-700">{selectedTicket.adminReply}</p>
                </div>
              )}

              {/* Compose Admin Reply */}
              <form onSubmit={handleSendReply} className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Compose Official Academy Response
                  </label>
                  <textarea
                    rows={4}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write detailed answer, mentorship guidance, or payment resolution..."
                    className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] leading-relaxed"
                    required
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <label className="font-semibold text-slate-700">Set Ticket Status:</label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as AdminSupportTicket['status'])}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-xl bg-white font-medium cursor-pointer"
                    >
                      <option value="Resolved">Resolved (Completed)</option>
                      <option value="In Progress">In Progress (Investigating)</option>
                      <option value="Open">Keep Open</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Reply & Update Status</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
              Select a ticket to review and respond
            </div>
          )}
        </div>
      </div>

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
