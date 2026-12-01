import React, { useState } from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { getApiBaseUrl } from '../context/WebsiteConfigContext';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, Building2, User, MessageSquare } from 'lucide-react';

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
    } catch (err: any) {
      setError('Unable to reach the server. Please check your connection or email support@notutorr.com directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-16 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1677F8]/10 border border-[#1677F8]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <Mail className="w-3.5 h-3.5" />
            Contact & Support
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            Get in touch with the Notutorr team.
          </h1>
          <p className="text-lg text-[#A6B1C2] max-w-2xl mx-auto leading-relaxed">
            Have questions about the desktop software, academic subscriptions, or institutional coaching academy licenses? We’re here to help.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20 max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Direct Info */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <h2 className="text-2xl font-bold font-figtree text-[#F4F7FC] mb-4">
                Headquarters & Channels
              </h2>
              <p className="text-sm text-[#A6B1C2] leading-relaxed mb-6">
                Our academic coordination and software engineering teams respond to all candidate inquiries within one business day.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-5 rounded-xl bg-[#141B26] border border-[#1F2C3F]">
                <div className="w-10 h-10 rounded-lg bg-[#1677F8]/20 text-[#38BDF8] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-[#778397] uppercase tracking-wider font-semibold">General & Support</div>
                  <a href="mailto:support@notutorr.com" className="text-sm font-medium text-[#F4F7FC] hover:text-[#38BDF8]">
                    support@notutorr.com
                  </a>
                  <p className="text-xs text-[#A6B1C2] mt-0.5">Average response: &lt; 4 hours</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 rounded-xl bg-[#141B26] border border-[#1F2C3F]">
                <div className="w-10 h-10 rounded-lg bg-[#008C95]/20 text-[#38BDF8] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-[#778397] uppercase tracking-wider font-semibold">Academy & Institutional</div>
                  <a href="mailto:institutional@notutorr.com" className="text-sm font-medium text-[#F4F7FC] hover:text-[#008C95]">
                    institutional@notutorr.com
                  </a>
                  <p className="text-xs text-[#A6B1C2] mt-0.5">Campus deployment & batch pricing</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 rounded-xl bg-[#141B26] border border-[#1F2C3F]">
                <div className="w-10 h-10 rounded-lg bg-[#F59E0B]/20 text-[#F59E0B] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-[#778397] uppercase tracking-wider font-semibold">Head Office</div>
                  <div className="text-sm font-medium text-[#F4F7FC]">
                    Visakhapatnam
                  </div>
                  <p className="text-xs text-[#A6B1C2] mt-0.5">Andhra Pradesh 530026, India</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Form */}
          <div className="lg:col-span-7">
            <div className="p-8 md:p-10 rounded-2xl bg-[#141B26] border border-[#1F2C3F] shadow-2xl">
              {submitted ? (
                <div className="text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold font-figtree text-[#F4F7FC]">Inquiry Received!</h3>
                  <p className="text-sm text-[#A6B1C2] max-w-md mx-auto leading-relaxed">
                    Thank you, <span className="text-[#F4F7FC] font-semibold">{formData.name}</span>. Your message has been logged into our administration desk. An academic representative will follow up with you at <span className="text-[#38BDF8]">{formData.email}</span> shortly.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', phone: '', role: 'Aspirant', inquiryType: 'general', message: '' });
                    }}
                    className="mt-4 px-6 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h3 className="text-xl font-bold font-figtree text-[#F4F7FC] mb-2">Send us a Message</h3>
                  <p className="text-xs text-[#A6B1C2] mb-6">Fill in the details below and we will get back to you promptly.</p>

                  {error && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Shiva Kumar"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-[#F4F7FC] text-sm outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="shiva@example.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-[#F4F7FC] text-sm outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">Phone Number</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-[#F4F7FC] text-sm outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">Inquiry Type</label>
                      <select
                        value={formData.inquiryType}
                        onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-[#F4F7FC] text-sm outline-none transition-colors"
                      >
                        <option value="general">General Inquiries</option>
                        <option value="software">Desktop Software Support</option>
                        <option value="billing">Subscriptions & Billing</option>
                        <option value="academy">UPSC Coaching Academy Demo</option>
                        <option value="feedback">Academic Feedback</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">Message / Details *</label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="How can we assist your civil services preparation?"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-[#F4F7FC] text-sm outline-none transition-colors resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-6 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold transition-all shadow-lg shadow-[#1677F8]/25 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <span>Sending Inquiry...</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit Inquiry</span>
                      </>
                    )}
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
