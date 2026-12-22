import React, { useState, useMemo, useEffect } from 'react';
import {
  PlaySquare,
  CreditCard,
  UserCheck,
  BookOpen,
  ClipboardCheck,
  Settings,
  ChevronRight,
  Mail,
  Ticket,
  Clock,
  Sparkles,
  Search,
  CheckCircle2,
  Check,
  LucideIcon,
  HelpCircle,
  X,
} from 'lucide-react';
import { HELP_CATEGORIES } from '../../data/helpDeskData';
import { HelpCategoryId, HelpCategoryItem, SubmittedTicket } from '../../types/helpDesk';
import { CustomerSupportIllustration } from './help/CustomerSupportIllustration';
import { RaiseTicketModal } from './help/RaiseTicketModal';
import { CategoryFaqModal } from './help/CategoryFaqModal';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';
import { apiClient } from '../../services/apiClient';

export const HelpDeskView: React.FC = () => {
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');

  // Active Category FAQ Modal State
  const [selectedCategory, setSelectedCategory] = useState<HelpCategoryItem | null>(null);

  // Raise Ticket Modal State
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [ticketCategory, setTicketCategory] = useState<HelpCategoryId>('course-subscription');

  // Success Toasts
  const [actionToast, setActionToast] = useState<string | null>(null);

  // My Tickets state (persisted in backend + local)
  const [myTickets, setMyTickets] = useState<SubmittedTicket[]>([]);
  const [isMyTicketsOpen, setIsMyTicketsOpen] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .get<{ success: boolean; tickets?: any[] }>('/help-desk/tickets')
      .then((res) => {
        if (!active || !res?.tickets) return;
        const mapped: SubmittedTicket[] = res.tickets.map((t) => ({
          ticketId: t.id,
          category: t.category,
          subject: t.subject,
          description: t.description,
          priority: t.priority || 'Normal',
          createdAt: t.created_at ? new Date(t.created_at).toLocaleDateString() : 'Recent',
          status: t.status || 'Open',
          attachmentName: t.attachment_name || undefined,
        }));
        setMyTickets(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3000);
  };

  // Icon Resolver for the 6 Help Categories
  const getCategoryIcon = (iconName: string): LucideIcon => {
    switch (iconName) {
      case 'PlaySquare':
        return PlaySquare;
      case 'CreditCard':
        return CreditCard;
      case 'UserCheck':
        return UserCheck;
      case 'BookOpen':
        return BookOpen;
      case 'ClipboardCheck':
        return ClipboardCheck;
      case 'Settings':
        return Settings;
      default:
        return HelpCircle;
    }
  };

  // Filtered Categories based on Search Query
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return HELP_CATEGORIES;
    const q = searchQuery.toLowerCase();
    return HELP_CATEGORIES.filter(
      (cat) =>
        cat.title.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.faqs.some(
          (f) =>
            f.question.toLowerCase().includes(q) ||
            f.answer.toLowerCase().includes(q)
        )
    );
  }, [searchQuery]);

  // Click Action Handlers
  const handleOpenCategory = (category: HelpCategoryItem) => {
    setSelectedCategory(category);
  };

  const handleRaiseTicketFromCategory = (catId: HelpCategoryId) => {
    setSelectedCategory(null);
    setTicketCategory(catId);
    setIsTicketModalOpen(true);
  };

  const handleOpenWhatsApp = () => {
    const waUrl = 'https://wa.me/919876543210?text=Hello%20Notutorr%20Support%20Team%2C%20I%20need%20assistance%20with%20my%20UPSC%20preparation.';
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showToast('Connecting to Notutorr Official WhatsApp Support...');
  };

  const handleEmailSupport = () => {
    navigator.clipboard.writeText('support@notutorr.com');
    window.location.href = 'mailto:support@notutorr.com?subject=UPSC%20Aspirant%20Support%20Request';
    showToast('Copied support@notutorr.com to clipboard & opened mail client!');
  };

  const handleSubmittedTicket = (ticket: SubmittedTicket) => {
    setMyTickets((prev) => [ticket, ...prev.filter((t) => t.ticketId !== ticket.ticketId)]);
    showToast(`Support Ticket ${ticket.ticketId} logged successfully!`);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between overflow-hidden select-none animate-in fade-in duration-150 p-3 sm:p-4 max-w-7xl mx-auto">
      {/* ACTION NOTIFICATION TOAST */}
      {actionToast && (
        <div className="fixed top-16 right-8 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 border border-slate-700 animate-in slide-in-from-top-3 duration-200">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{actionToast}</span>
        </div>
      )}

      {/* 1. MAIN HEADER WITH SEARCH & MINIMAL CUSTOMER-SUPPORT ILLUSTRATION */}
      <header
        aria-label="Get Help Header"
        className="w-full shrink-0 bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-5 py-3 sm:py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Get Help
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/80">
              UPSC Support Hub
            </span>
            {myTickets.length > 0 && (
              <button
                type="button"
                onClick={() => setIsMyTicketsOpen(true)}
                className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 transition-colors cursor-pointer"
              >
                My Tickets ({myTickets.length})
              </button>
            )}
          </div>

          <p className="text-xs text-slate-500 font-medium mt-0.5 max-w-xl leading-relaxed">
            We're here to support your UPSC journey. Get quick answers, raise a query, or connect with our support team.
          </p>

          {/* Inline Help Search Input */}
          <div className="mt-2.5 relative max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses, notes, tests, or get help..."
              className="w-full pl-8 pr-8 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[11px] font-bold text-slate-400 hover:text-slate-600 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Minimal Customer-Support Illustration on the Right */}
        <div className="shrink-0 hidden md:flex items-center justify-end pl-2">
          <CustomerSupportIllustration className="w-32 h-16 sm:w-36 sm:h-20" />
        </div>
      </header>

      {/* 2. HELP CATEGORIES (6 CLICKABLE CARDS IN A 3-COLUMN × 2-ROW GRID) */}
      <section
        aria-label="Help Categories Grid"
        className="w-full flex-1 flex flex-col justify-center my-2 sm:my-2.5"
      >
        <div className="flex items-center justify-between mb-2 px-0.5">
          <h2 className="text-xs sm:text-sm font-black text-slate-800 tracking-tight uppercase tracking-wider text-slate-700">
            How can we help you?
          </h2>
          {searchQuery && (
            <span className="text-[11px] font-semibold text-blue-600">
              Showing {filteredCategories.length} of {HELP_CATEGORIES.length} categories
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          {filteredCategories.map((category) => {
            const IconComponent = getCategoryIcon(category.iconName);

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleOpenCategory(category)}
                className={`group relative text-left p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_8px_rgba(15,23,42,0.02)] ${category.borderHover} hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-center justify-between gap-3`}
                title={`Explore ${category.title} FAQs & Solutions`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Soft Pastel Icon Container */}
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform duration-200 ${category.pastelBg}`}
                  >
                    <IconComponent className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>

                  {/* Title & Short Description */}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                      {category.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5 font-medium leading-tight">
                      {category.description}
                    </p>
                  </div>
                </div>

                {/* Right-Facing Chevron */}
                <div className="w-6 h-6 rounded-lg bg-slate-50 group-hover:bg-blue-50 text-slate-400 group-hover:text-blue-600 flex items-center justify-center shrink-0 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. CONTACT OUR SUPPORT TEAM + COMPACT SUPPORT INFORMATION PANEL */}
      <section
        aria-label="Contact Support Section"
        className="w-full shrink-0 bg-blue-50/50 rounded-2xl border border-blue-100 p-3 sm:p-3.5 flex flex-col gap-2.5 shadow-2xs"
      >
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-xs sm:text-sm font-black text-slate-800 tracking-tight">
            Contact Our Support Team
          </h2>
          <span className="text-[11px] font-semibold text-slate-500 hidden sm:inline">
            Direct aspirant grievance & resolution channels
          </span>
        </div>

        {/* 3 EQUAL-SIZED CONTACT CARDS (LEFT) + SUPPORT INFO PANEL (RIGHT) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-2.5 sm:gap-3 items-stretch">
          {/* Card 1 – WhatsApp */}
          <button
            type="button"
            onClick={handleOpenWhatsApp}
            className="group p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs hover:border-emerald-300 hover:shadow-emerald-500/10 hover:shadow-sm transition-all text-left flex items-center gap-3 cursor-pointer"
            title="Chat instantly on Notutorr Support WhatsApp"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-emerald-600" aria-hidden="true">
                <path d="M12.031 2C6.495 2 2 6.48 2 12.006c0 1.83.498 3.55 1.363 5.035L2 22l5.127-1.341a9.98 9.98 0 004.904 1.282c5.536 0 10.031-4.48 10.031-10.006C22.062 6.48 17.567 2 12.031 2zm0 18.23a8.21 8.21 0 01-4.18-1.139l-.3-.178-3.1 0.812.827-3.018-.195-.311a8.196 8.196 0 01-1.258-4.39c0-4.545 3.7-8.243 8.25-8.243 4.55 0 8.25 3.698 8.25 8.243 0 4.546-3.7 8.243-8.25 8.243zm4.52-6.177c-.247-.124-1.463-.722-1.69-.805-.227-.083-.393-.124-.559.124-.165.248-.642.805-.786.97-.145.166-.289.186-.537.062-.248-.124-1.047-.386-1.995-1.231-.737-.657-1.235-1.469-1.38-1.717-.144-.248-.015-.382.109-.505.112-.112.248-.289.372-.434.124-.144.165-.248.248-.413.082-.165.041-.31-.021-.434-.062-.124-.559-1.344-.765-1.841-.2-.485-.404-.419-.559-.427-.144-.008-.31-.01-.475-.01-.166 0-.435.062-.662.31-.227.248-.869.849-.869 2.071 0 1.222.889 2.403 1.013 2.569.124.165 1.751 2.673 4.242 3.748.592.256 1.055.409 1.416.524.595.189 1.136.162 1.564.098.477-.071 1.463-.598 1.67-1.176.207-.578.207-1.074.145-1.176-.062-.103-.227-.165-.475-.289z" />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition-colors block">
                WhatsApp
              </span>
              <span className="text-[11px] text-slate-500 font-medium block truncate mt-0.5">
                Chat with us instantly.
              </span>
            </div>
          </button>

          {/* Card 2 – Email */}
          <button
            type="button"
            onClick={handleEmailSupport}
            className="group p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs hover:border-blue-300 hover:shadow-blue-500/10 hover:shadow-sm transition-all text-left flex items-center gap-3 cursor-pointer"
            title="Compose support email to support@notutorr.com"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition-colors block">
                Email
              </span>
              <span className="text-[11px] text-blue-600 font-semibold block truncate mt-0.5">
                support@notutorr.com
              </span>
            </div>
          </button>

          {/* Card 3 – Raise a Ticket */}
          <button
            type="button"
            onClick={() => {
              setTicketCategory('course-subscription');
              setIsTicketModalOpen(true);
            }}
            className="group p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs hover:border-orange-300 hover:shadow-orange-500/10 hover:shadow-sm transition-all text-left flex items-center gap-3 cursor-pointer"
            title="Open Ticket Submission Dialog"
          >
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 border border-orange-200 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Ticket className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-900 group-hover:text-orange-700 transition-colors block">
                Raise a Ticket
              </span>
              <span className="text-[11px] text-slate-500 font-medium block truncate mt-0.5">
                Create a support request.
              </span>
            </div>
          </button>

          {/* 4. COMPACT SUPPORT INFORMATION PANEL (RIGHT) */}
          <div className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between text-xs">
            {/* Support Hours */}
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>Support Hours</span>
              </div>
              <div className="text-[11px] text-slate-700 leading-tight space-y-0.5">
                <div className="flex justify-between font-medium">
                  <span>Mon – Sat:</span>
                  <span className="font-bold text-slate-900">9:00 AM – 8:00 PM</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Sunday:</span>
                  <span className="font-bold text-slate-900">10:00 AM – 5:00 PM</span>
                </div>
              </div>
            </div>

            {/* Typical Response Time */}
            <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500">
                Response Time:
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Within 2–4 hours
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PINNED WATERMARK FOOTER (SHRINK-0) */}
      <div className="w-full shrink-0 pt-2">
        <NotutorrWatermarkFooter text="Notutorr IAS Academy · Aspirant Redressal Desk · Dedicated 24/7 Support Portal" />
      </div>

      {/* --- MODALS & DIALOGS --- */}
      {/* 1. Category FAQ Drawer/Modal */}
      <CategoryFaqModal
        category={selectedCategory}
        onClose={() => setSelectedCategory(null)}
        onRaiseTicketForCategory={handleRaiseTicketFromCategory}
        CategoryIcon={selectedCategory ? getCategoryIcon(selectedCategory.iconName) : HelpCircle}
      />

      {/* 2. Raise Ticket Modal */}
      <RaiseTicketModal
        isOpen={isTicketModalOpen}
        onClose={() => setIsTicketModalOpen(false)}
        initialCategory={ticketCategory}
        onSubmitTicket={handleSubmittedTicket}
      />

      {/* 3. My Tickets Drawer */}
      {isMyTicketsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsMyTicketsOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-orange-400" />
                <h3 className="text-sm font-bold">My Support Tickets ({myTickets.length})</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMyTicketsOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3">
              {myTickets.map((t) => (
                <div key={t.ticketId} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-blue-700">{t.ticketId}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {t.status}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-900">{t.subject}</p>
                  <p className="text-[11px] text-slate-600 line-clamp-2">{t.description}</p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                    <span>Priority: {t.priority}</span>
                    <span>{t.createdAt}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
