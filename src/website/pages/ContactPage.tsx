import React, { useState } from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { getApiBaseUrl } from '../context/WebsiteConfigContext';
import {
  Mail,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  Building2,
} from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const ContactPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Aspirant',
    inquiryType: 'general',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${getApiBaseUrl()}/api/website/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, source: 'Contact Page' }),
      });

      const resJson = await response.json();
      if (resJson.success) {
        setSubmitted(true);
      } else {
        setError(resJson.message || 'Failed to submit inquiry. Please try again.');
      }
    } catch {
      setError('Unable to reach the server. Please email support@notutorr.com directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/contact" onNavigate={onNavigate} />

      <section className="pt-16 pb-16 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#1677F8]">
            <Mail className="w-3.5 h-3.5" />
            <span>CONTACT &amp; INSTITUTIONAL DESK</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728] tracking-tight">
            Get in touch with the{' '}
            <span className="text-grad-sovereign">Notutorr team.</span>
          </h1>
          <p className="text-base sm:text-lg text-[#526072] max-w-2xl mx-auto leading-relaxed">
            Questions from aspirants, coaching academies, university libraries, or investors? Our team responds within one business day.
          </p>
        </div>
      </section>

      <section className="py-20 max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1728]">
              Headquarters &amp; Direct Channels
            </h2>
            <p className="text-sm text-[#526072] leading-relaxed">
              Our academic coordination and engineering teams operate from Visakhapatnam, supporting scholars across India.
            </p>

            <div className="space-y-4 pt-2">
              <div className="nt-card p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1677F8] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono-code uppercase font-bold text-[#64748B]">
                    General &amp; Aspirant Support
                  </div>
                  <a
                    href="mailto:support@notutorr.com"
                    className="text-sm font-bold text-[#0B1728] hover:text-[#1677F8]"
                  >
                    support@notutorr.com
                  </a>
                  <p className="text-xs text-[#526072] mt-0.5">Average response: &lt; 4 hours</p>
                </div>
              </div>

              <div className="nt-card p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#007F88] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono-code uppercase font-bold text-[#64748B]">
                    Academies &amp; Investor Relations
                  </div>
                  <a
                    href="mailto:institutional@notutorr.com"
                    className="text-sm font-bold text-[#0B1728] hover:text-[#007F88]"
                  >
                    institutional@notutorr.com
                  </a>
                  <p className="text-xs text-[#526072] mt-0.5">
                    Campus licensing &amp; partnership inquiries
                  </p>
                </div>
              </div>

              <div className="nt-card p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#E87722] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono-code uppercase font-bold text-[#64748B]">
                    Head Office
                  </div>
                  <div className="text-sm font-bold text-[#0B1728]">Visakhapatnam</div>
                  <p className="text-xs text-[#526072] mt-0.5">Andhra Pradesh 530026, India</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="nt-card p-7 sm:p-10">
              {submitted ? (
                <div className="text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#0B1728]">
                    Inquiry Received!
                  </h3>
                  <p className="text-sm text-[#526072] max-w-md mx-auto leading-relaxed">
                    Thank you, <strong className="text-[#0B1728]">{formData.name}</strong>. We’ve logged your message and will reply to{' '}
                    <span className="text-[#1677F8] font-semibold">{formData.email}</span> shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        phone: '',
                        role: 'Aspirant',
                        inquiryType: 'general',
                        message: '',
                      });
                    }}
                    className="nt-btn-primary px-6 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <h3 className="font-display font-bold text-xl text-[#0B1728]">Send us a Message</h3>
                    <p className="text-xs text-[#526072] mt-1">
                      Fill in your details below and our team will follow up promptly.
                    </p>
                  </div>

                  {error && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Shiva Kumar"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FCFBF8] border border-[#D8D4CB] focus:border-[#1677F8] text-[#0B1728] text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="shiva@example.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FCFBF8] border border-[#D8D4CB] focus:border-[#1677F8] text-[#0B1728] text-sm outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FCFBF8] border border-[#D8D4CB] focus:border-[#1677F8] text-[#0B1728] text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1.5">
                        Inquiry Type
                      </label>
                      <select
                        value={formData.inquiryType}
                        onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FCFBF8] border border-[#D8D4CB] focus:border-[#1677F8] text-[#0B1728] text-sm outline-none"
                      >
                        <option value="general">General Inquiries</option>
                        <option value="software">Desktop Software Support</option>
                        <option value="billing">Subscriptions &amp; Billing</option>
                        <option value="academy">Institutional / Academy Demo</option>
                        <option value="investor">Investor Relations</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1.5">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="How can we assist your civil services preparation or partnership?"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FCFBF8] border border-[#D8D4CB] focus:border-[#1677F8] text-[#0B1728] text-sm outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="nt-btn-teal w-full py-3.5 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{loading ? 'Sending Inquiry...' : 'Submit Inquiry'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
