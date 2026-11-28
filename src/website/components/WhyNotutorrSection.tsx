import React from 'react';
import { XCircle, CheckCircle2, ShieldCheck, Zap, Lock, RefreshCw } from 'lucide-react';

export const WhyNotutorrSection: React.FC = () => {
  const comparisons = [
    {
      feature: 'Digital Environment',
      oldWay: '18 open browser tabs, noisy YouTube algorithms, distracting Telegram chat groups.',
      notutorrWay: 'Single focused standalone desktop application. Zero ads, zero notifications, zero algorithms.',
    },
    {
      feature: 'Data Ownership & Offline Access',
      oldWay: 'Cloud-locked web portals that stop working when internet lags or subscriptions expire.',
      notutorrWay: '100% offline-first local JSON database on your drive. Complete data ownership and export to PDF/Markdown.',
    },
    {
      feature: 'Note-Taking Philosophy',
      oldWay: 'Scattered physical paper notebooks, unstructured PDFs, and disorganized folder hierarchies.',
      notutorrWay: 'Notion-style block editor organized specifically into GS-1, GS-2, GS-3, GS-4, Essay, and Optional binders.',
    },
    {
      feature: 'Current Affairs Consumption',
      oldWay: '3-hour long daily YouTube lecture marathons with clickbait headlines and low exam retention.',
      notutorrWay: 'Curated 15-minute daily editorial capsules with micro syllabus tags and downloadable revision watermarks.',
    },
    {
      feature: 'AI Doubts & Mentor Assistance',
      oldWay: 'Generic AI chatbots that hallucinate citations and write superficial corporate essays.',
      notutorrWay: 'AI Professor conditioned strictly on civil services standards, Supreme Court cases, and 2nd ARC rubrics.',
    },
    {
      feature: 'Peer Collaboration',
      oldWay: 'Toxic social media groups with endless rumors about exam cutoffs and speculative answer keys.',
      notutorrWay: 'Officers Space operating under the Officer Charter. High-signal debates with peer star allocations.',
    },
  ];

  return (
    <section className="py-20 lg:py-28 bg-[#FDFCFC] select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="text-xs font-mono font-bold tracking-wider text-[#008C95] uppercase">
            The Notutorr Difference
          </div>
          <h2 className="font-figtree font-extrabold text-3xl sm:text-5xl text-[#0B1728] tracking-tight">
            Built for scholars. Not for social media algorithms.
          </h2>
          <p className="text-base sm:text-lg text-slate-600 font-inter">
            Most EdTech platforms are designed to maximize your screen time through notifications and algorithmic feeds. Notutorr is engineered to maximize your retention and give you your focus back.
          </p>
        </div>

        {/* Side-by-Side Comparison Table */}
        <div className="mt-14 max-w-5xl mx-auto bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-12 bg-slate-100 border-b border-slate-200 text-xs font-bold uppercase font-mono py-3.5 px-6 tracking-wider">
            <div className="md:col-span-3 text-slate-600">Preparation Pillar</div>
            <div className="md:col-span-4 text-rose-700">The Fragmented Old Way</div>
            <div className="md:col-span-5 text-[#008C95]">The Notutorr Operating Space</div>
          </div>

          <div className="divide-y divide-slate-100">
            {comparisons.map((c, i) => (
              <div key={i} className="grid grid-cols-1 md:grid-cols-12 p-6 gap-4 text-xs items-start hover:bg-slate-50/60 transition-colors">
                <div className="md:col-span-3 font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#008C95]" />
                  <span>{c.feature}</span>
                </div>
                <div className="md:col-span-4 text-slate-500 leading-relaxed flex items-start gap-2">
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{c.oldWay}</span>
                </div>
                <div className="md:col-span-5 text-slate-800 font-medium leading-relaxed flex items-start gap-2 bg-[#008C95]/5 p-3 rounded-xl border border-[#008C95]/10">
                  <CheckCircle2 className="w-4 h-4 text-[#008C95] shrink-0 mt-0.5" />
                  <span>{c.notutorrWay}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
