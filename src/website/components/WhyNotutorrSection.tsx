import React from 'react';
import { motion } from 'motion/react';
import { X, Check, ShieldCheck } from 'lucide-react';

export const WhyNotutorrSection: React.FC = () => {
  const rows = [
    {
      pillar: 'Digital Environment',
      oldWay: '18 browser tabs, noisy WhatsApp & Telegram feeds, algorithmic YouTube rabbit holes.',
      notutorr: 'Quiet, distraction-free Study OS with zero ads and zero dopamine traps.',
    },
    {
      pillar: 'Data & Offline Access',
      oldWay: 'Cloud-locked notes that freeze on poor Wi-Fi or disappear if subscriptions lapse.',
      notutorr: '100% offline-first local storage (<1.2s launch) with instant PDF & Markdown export.',
    },
    {
      pillar: 'Note-Taking Structure',
      oldWay: 'Unindexed PDF folders and generic notebooks unaware of GS Papers 1–4.',
      notutorr: 'Slash-command Smart Notebook pre-mapped to every UPSC & Optional micro-topic.',
    },
    {
      pillar: 'Current Affairs',
      oldWay: 'Passive 2-hour newspaper scrolling with zero linkage to PYQs or Mains notes.',
      notutorr: 'Bilingual GS-tagged capsules ready to clip straight into your revision binder.',
    },
    {
      pillar: 'AI Doubts & Evaluation',
      oldWay: 'Generic AI prose that invents articles or ignores UPSC Mains word limits.',
      notutorr: 'Professor Hoot: conditioned strictly on NCERTs, SC cases & UPSC evaluation rubrics.',
    },
    {
      pillar: 'Peer Collaboration',
      oldWay: 'Toxic comment threads, spam promotions, and unverified coaching rumors.',
      notutorr: 'Moderated Officers Space debate chambers focused purely on policy & ethics.',
    },
  ];

  return (
    <section className="py-16 sm:py-24 bg-white border-y border-[#ECEAE3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12 space-y-3">
          <div className="text-xs font-mono-code font-bold uppercase tracking-wider text-[#007F88]">
            Why Switch
          </div>
          <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-5xl text-[#0B1728] tracking-tight">
            Built for long study hours,{' '}
            <span className="text-[#64748B]">not social feeds.</span>
          </h2>
          <p className="text-base text-[#526072]">
            Compare how a typical browser-based study routine stacks up against a single offline-first workspace.
          </p>
        </div>

        <div className="rounded-3xl border border-[#E7E5DF] bg-[#FCFBF8] overflow-hidden shadow-sm">
          {/* Header Row */}
          <div className="hidden md:grid grid-cols-12 border-b border-[#E7E5DF] bg-[#F5F3EE] text-xs font-mono-code font-bold uppercase tracking-wider text-[#526072]">
            <div className="col-span-3 px-6 py-4">Study Dimension</div>
            <div className="col-span-4 px-6 py-4 text-rose-700">The Fragmented Old Way</div>
            <div className="col-span-5 px-6 py-4 text-[#007F88] bg-teal-50/70">
              The Notutorr Operating Space
            </div>
          </div>

          <div className="divide-y divide-[#E7E5DF]">
            {rows.map((row, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                <div className="md:col-span-3 px-6 py-5 font-display font-bold text-sm text-[#0B1728] flex items-center">
                  {row.pillar}
                </div>
                <div className="md:col-span-4 px-6 py-4 md:py-5 text-xs sm:text-sm text-[#526072] flex items-start gap-2.5">
                  <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{row.oldWay}</span>
                </div>
                <div className="md:col-span-5 px-6 py-4 md:py-5 text-xs sm:text-sm font-medium text-[#0B1728] bg-teal-50/40 flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#007F88] shrink-0 mt-0.5 stroke-[2.5]" />
                  <span>{row.notutorr}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
