import React, { useState, useEffect } from 'react';
import { Globe, Save, RefreshCw, Mail, CheckCircle2, AlertCircle, ExternalLink, Users, DollarSign, Megaphone } from 'lucide-react';

export const WebsiteAdminPage: React.FC = () => {
  const [config, setConfig] = useState<any>({
    heroTagline: 'Version 2.5.0 Released · Standalone Desktop Software',
    heroHeadline: 'UPSC preparation, reimagined.',
    heroSubheadline: 'A distraction-free desktop operating space for civil services aspirants. Structured Notion-style binders, daily editorial analysis, 15-year past papers, and an intelligent 24/7 syllabus mentor.',
    announcementTicker: 'UPSC CSE 2027 Master Strategy Session & 15-Year Question Bank updated with model answers.',
    stats: {
      activeAspirants: '14,200+',
      notesAuthored: '1.2M+',
      practiceQuestions: '45,000+',
      satisfactionRate: '99.4%',
    },
    pricing: {
      essential: { price: 99, period: '/month', label: 'Essential Plan' },
      pro: { price: 299, period: '/month', label: 'Pro Plan' },
      premium: { price: 499, period: '/month', label: 'Premium Officer Plan' },
    },
  });

  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWebsiteData = async () => {
    setLoading(true);
    try {
      const [cfgRes, inqRes] = await Promise.all([
        fetch('/api/website/config'),
        fetch('/api/website/inquiries'),
      ]);

      const cfgData = await cfgRes.json();
      if (cfgData.success && cfgData.data) {
        setConfig(cfgData.data);
      }

      const inqData = await inqRes.json();
      if (inqData.success && inqData.data) {
        setInquiries(inqData.data);
      }
    } catch (err: any) {
      console.warn('Failed to fetch website data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWebsiteData();
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSaveSuccess(false);

    try {
      const res = await fetch('/api/website/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setError(data.message || 'Failed to update website config');
      }
    } catch (err: any) {
      setError(err.message || 'Error updating configuration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-10 text-[#F4F7FC]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1F2C3F]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#008C95]/10 text-[#38BDF8] text-xs font-semibold mb-2">
            <Globe className="w-3.5 h-3.5" />
            Website Content & Lead Management
          </div>
          <h1 className="text-2xl font-bold font-figtree">Notutorr Company Website Manager</h1>
          <p className="text-xs text-[#A6B1C2] mt-0.5">
            Control homepage hero copy, marketing statistics, subscription prices, and review incoming candidate inquiries.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] text-[#38BDF8] text-xs font-semibold flex items-center gap-1.5 border border-[#1F2C3F]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Preview Live Site</span>
          </a>
          <button
            onClick={fetchWebsiteData}
            disabled={loading}
            className="p-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] text-[#A6B1C2] hover:text-[#F4F7FC] border border-[#1F2C3F]"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Website configuration updated successfully in real time!</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Configuration Form */}
      <form onSubmit={handleSaveConfig} className="p-8 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-8">
        <div>
          <h2 className="text-lg font-bold font-figtree mb-1 flex items-center gap-2 text-[#38BDF8]">
            <Megaphone className="w-4 h-4" />
            Hero Section & Announcement Ticker
          </h2>
          <p className="text-xs text-[#A6B1C2] mb-6">Modify the high-impact narrative visitors see when landing on the website.</p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Hero Tagline / Version Pill</label>
              <input
                type="text"
                value={config.heroTagline || ''}
                onChange={(e) => setConfig({ ...config, heroTagline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-xs text-[#F4F7FC] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Hero Headline</label>
              <input
                type="text"
                value={config.heroHeadline || ''}
                onChange={(e) => setConfig({ ...config, heroHeadline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-xs text-[#F4F7FC] outline-none font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Hero Subheadline / Value Proposition</label>
              <textarea
                rows={3}
                value={config.heroSubheadline || ''}
                onChange={(e) => setConfig({ ...config, heroSubheadline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-xs text-[#F4F7FC] outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Announcement Banner Ticker Text</label>
              <input
                type="text"
                value={config.announcementTicker || ''}
                onChange={(e) => setConfig({ ...config, announcementTicker: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-xs text-[#F4F7FC] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Marketing Metrics */}
        <div className="pt-6 border-t border-[#1F2C3F]">
          <h2 className="text-lg font-bold font-figtree mb-1 flex items-center gap-2 text-[#008C95]">
            <Users className="w-4 h-4" />
            Social Proof & Marketing Metrics
          </h2>
          <p className="text-xs text-[#A6B1C2] mb-6">Displayed on the homepage trust ribbon.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Active Aspirants</label>
              <input
                type="text"
                value={config.stats?.activeAspirants || '14,200+'}
                onChange={(e) => setConfig({ ...config, stats: { ...config.stats, activeAspirants: e.target.value } })}
                className="w-full px-3 py-2 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-[#F4F7FC] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Notes Authored</label>
              <input
                type="text"
                value={config.stats?.notesAuthored || '1.2M+'}
                onChange={(e) => setConfig({ ...config, stats: { ...config.stats, notesAuthored: e.target.value } })}
                className="w-full px-3 py-2 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-[#F4F7FC] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Practice Questions</label>
              <input
                type="text"
                value={config.stats?.practiceQuestions || '45,000+'}
                onChange={(e) => setConfig({ ...config, stats: { ...config.stats, practiceQuestions: e.target.value } })}
                className="w-full px-3 py-2 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-[#F4F7FC] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Satisfaction Rate</label>
              <input
                type="text"
                value={config.stats?.satisfactionRate || '99.4%'}
                onChange={(e) => setConfig({ ...config, stats: { ...config.stats, satisfactionRate: e.target.value } })}
                className="w-full px-3 py-2 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-[#F4F7FC] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Pricing Overrides */}
        <div className="pt-6 border-t border-[#1F2C3F]">
          <h2 className="text-lg font-bold font-figtree mb-1 flex items-center gap-2 text-[#F59E0B]">
            <DollarSign className="w-4 h-4" />
            Subscription Plan Base Prices (₹ / month)
          </h2>
          <p className="text-xs text-[#A6B1C2] mb-6">Updates monthly baseline prices shown across the website.</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Essential Plan (₹)</label>
              <input
                type="number"
                value={config.pricing?.essential?.price || 99}
                onChange={(e) => setConfig({ ...config, pricing: { ...config.pricing, essential: { ...config.pricing?.essential, price: Number(e.target.value) } } })}
                className="w-full px-3 py-2 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-[#F4F7FC] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Pro Scholar Plan (₹)</label>
              <input
                type="number"
                value={config.pricing?.pro?.price || 299}
                onChange={(e) => setConfig({ ...config, pricing: { ...config.pricing, pro: { ...config.pricing?.pro, price: Number(e.target.value) } } })}
                className="w-full px-3 py-2 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-[#F4F7FC] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1">Premium Officer Plan (₹)</label>
              <input
                type="number"
                value={config.pricing?.premium?.price || 499}
                onChange={(e) => setConfig({ ...config, pricing: { ...config.pricing, premium: { ...config.pricing?.premium, price: Number(e.target.value) } } })}
                className="w-full px-3 py-2 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-[#F4F7FC] outline-none"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold transition-all shadow-lg shadow-[#1677F8]/25 flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>Publish Changes to Website</span>
          </button>
        </div>
      </form>

      {/* Inquiries Table */}
      <div className="p-8 rounded-2xl bg-[#141B26] border border-[#1F2C3F] space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold font-figtree text-[#F4F7FC] flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#38BDF8]" />
              Prospective Student & Academy Inquiries
            </h2>
            <p className="text-xs text-[#A6B1C2] mt-0.5">Submitted via the public website contact form.</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#101319] text-xs text-[#CBD5E1] border border-[#1F2C3F]">
            {inquiries.length} Inquiries Logged
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#1F2C3F]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#101319] border-b border-[#1F2C3F] text-[#A6B1C2]">
                <th className="p-3.5 font-semibold">Date</th>
                <th className="p-3.5 font-semibold">Name</th>
                <th className="p-3.5 font-semibold">Email</th>
                <th className="p-3.5 font-semibold">Phone</th>
                <th className="p-3.5 font-semibold">Type</th>
                <th className="p-3.5 font-semibold">Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2C3F]/50">
              {inquiries.map((inq, idx) => (
                <tr key={idx} className="hover:bg-[#101319]/40">
                  <td className="p-3.5 text-[#778397] whitespace-nowrap">
                    {inq.timestamp ? new Date(inq.timestamp).toLocaleDateString() : 'Recent'}
                  </td>
                  <td className="p-3.5 font-semibold text-[#F4F7FC]">{inq.name}</td>
                  <td className="p-3.5 text-[#38BDF8]">
                    <a href={`mailto:${inq.email}`} className="hover:underline">{inq.email}</a>
                  </td>
                  <td className="p-3.5 text-[#CBD5E1]">{inq.phone || '—'}</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#008C95]/20 text-[#38BDF8] border border-[#008C95]/30">
                      {inq.inquiryType || 'general'}
                    </span>
                  </td>
                  <td className="p-3.5 text-[#A6B1C2] max-w-xs truncate" title={inq.message}>
                    {inq.message}
                  </td>
                </tr>
              ))}
              {inquiries.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#778397]">
                    No contact inquiries logged yet. All incoming messages from the website will appear here in real time.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
