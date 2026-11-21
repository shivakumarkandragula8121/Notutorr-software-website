import React, { useState } from 'react';
import {
  LifeBuoy,
  Plus,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  MessageCircle,
} from 'lucide-react';

export const HelpDeskView: React.FC = () => {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Mentorship Booking');
  const [ticketMessage, setTicketMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const faqs = [
    {
      q: 'How are Mains answer sheets evaluated by Notutorr mentors?',
      a: 'Answer copies uploaded in the Test Series or Notebook module are assigned to designated senior faculty or retired civil servants. Evaluation includes question-by-question scoring, structural flow analysis, keyword inclusion check, and a 1-page personalized audio/text feedback report within 48 hours.',
    },
    {
      q: 'Can I synchronize my Notebook workspace between macOS and Windows desktop apps?',
      a: 'Yes, your Notutorr account maintains cloud state synchronization. All notes, folders, and study hours sync seamlessly across your desktop applications and web preview.',
    },
    {
      q: 'How do I book a 1-on-1 strategy call with Dr. Rajeshwar Sharma?',
      a: 'Open the Right Contextual Panel or submit a ticket under "Mentorship Booking". Slots are open Tuesdays and Fridays from 4:00 PM to 6:00 PM.',
    },
    {
      q: 'What is the refund and course upgrade policy for CSE 2027 foundation students?',
      a: 'Enrolled foundation students receive lifetime access to course recordings until their chosen UPSC attempt year, including all subsequent budget, economic survey, and current affairs update editions at no additional charge.',
    },
  ];

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setShowNewTicket(false);
      setTicketSubject('');
      setTicketMessage('');
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8EAF0] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#202124]">
            Notutorr Academy Help Desk & Support
          </h1>
          <p className="text-xs text-[#747B86] mt-1">
            Student care, mentor appointment booking, and technical assistance for the desktop workspace.
          </p>
        </div>

        <button
          onClick={() => setShowNewTicket(true)}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          Create Support Ticket
        </button>
      </div>

      {showNewTicket && (
        <form
          onSubmit={handleTicketSubmit}
          className="p-5 bg-white rounded-xl border border-blue-200 shadow-md space-y-3 animate-in fade-in"
        >
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="text-xs font-bold text-[#202124]">
              Submit New Student Inquiry
            </h3>
            <button
              type="button"
              onClick={() => setShowNewTicket(false)}
              className="text-xs text-[#747B86] hover:text-[#202124]"
            >
              Cancel
            </button>
          </div>

          {submitted ? (
            <div className="p-4 bg-emerald-50 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              Ticket submitted! Ticket ID #NT-8942 has been logged. Our mentorship team will respond within 4 hours.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#747B86] mb-1">
                    Category
                  </label>
                  <select
                    value={ticketCategory}
                    onChange={(e) => setTicketCategory(e.target.value)}
                    className="w-full text-xs p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg"
                  >
                    <option value="Mentorship Booking">1-on-1 Mentorship Booking</option>
                    <option value="Answer Copy Evaluation">Answer Copy Evaluation Query</option>
                    <option value="Course Access">Course Video Access</option>
                    <option value="Notebook Sync">Notebook & Document Sync</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#747B86] mb-1">
                    Subject Summary
                  </label>
                  <input
                    type="text"
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder="Brief description of the query..."
                    className="w-full text-xs p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#747B86] mb-1">
                  Message Details
                </label>
                <textarea
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Provide specific details, test code, or questions..."
                  className="w-full text-xs p-2.5 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg min-h-[90px] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewTicket(false)}
                  className="px-3 py-1.5 text-xs text-[#747B86]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg shadow-xs"
                >
                  Submit Ticket
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {/* Frequently Asked Questions */}
      <div className="bg-white rounded-xl border border-[#E8EAF0] p-6 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-[#202124]">
          Frequently Asked Questions
        </h3>

        <div className="divide-y divide-[#E8EAF0]">
          {faqs.map((faq, i) => {
            const isOpen = activeFaq === i;
            return (
              <div key={i} className="py-3.5">
                <button
                  onClick={() => setActiveFaq(isOpen ? null : i)}
                  className="w-full text-left flex items-center justify-between gap-4 font-semibold text-xs sm:text-sm text-[#202124] hover:text-[#2563EB] transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#747B86] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#747B86] shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <p className="mt-2 text-xs text-[#747B86] leading-relaxed animate-in fade-in">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
