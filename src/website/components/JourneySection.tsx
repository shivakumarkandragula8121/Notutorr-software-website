import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Compass, CheckCircle2, ArrowRight } from 'lucide-react';

interface JourneySectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

const PHASES = [
  {
    step: '01',
    span: 'Months 1–4',
    title: 'Foundation & Syllabus Architecture',
    badge: 'NCERT → Core Concepts',
    color: 'from-[#008C95] to-[#0E7490]',
    pillCls: 'bg-teal-50 text-[#007F88] border-teal-200',
    summary:
      'Build rock-solid conceptual clarity across NCERTs and foundational Polity, Economy, Geography, and Modern History inside your 19 Subject Classrooms.',
    items: [
      '19 Subject Classrooms with chapter completion heatmaps',
      'Smart Notebook GS 1–4 & Optional binders initialized',
      'Morning Daily Editorial Capsules tagged to syllabus',
    ],
  },
  {
    step: '02',
    span: 'Months 5–8',
    title: 'Advanced GS & Optional Depth',
    badge: 'Deep Notes & Case Laws',
    color: 'from-[#1677F8] to-[#4F46E5]',
    pillCls: 'bg-blue-50 text-[#1677F8] border-blue-200',
    summary:
      'Synthesize standard reference texts, Supreme Court precedents, and committee recommendations into concise, exam-ready revision sheets.',
    items: [
      'Slash-command Constitutional & Case Law blocks',
      'Dedicated Optional binders (PSIR, Sociology, Geography, Anthro)',
      '24/7 AI Professor doubt breakdowns & concept linking',
    ],
  },
  {
    step: '03',
    span: 'Months 9–11',
    title: 'PYQ Intelligence & Prelims Sprint',
    badge: '45,000+ Mock Qs',
    color: 'from-[#047857] to-[#008C95]',
    pillCls: 'bg-emerald-50 text-[#047857] border-emerald-200',
    summary:
      'Shift into high-frequency recall and simulated Prelims testing with realistic -0.66 / -0.83 negative marking and subject accuracy diagnostics.',
    items: [
      '15-Year PYQ Bank (2011–2026) filtered by micro-topic',
      'Full-length timed OMR simulator & CSAT drills',
      'Weak-area revision decks generated from test scorecards',
    ],
  },
  {
    step: '04',
    span: 'Months 12+',
    title: 'Mains Answer Writing & Peer Debate',
    badge: 'Officer Readiness',
    color: 'from-[#6D28D9] to-[#E87722]',
    pillCls: 'bg-amber-50 text-[#D97706] border-amber-200',
    summary:
      'Refine 10- and 15-mark Mains structuring, weekly essays, and interview articulation alongside verified peers in Officers Space.',
    items: [
      'Instant AI Professor Mains rubric critique & 2nd ARC citations',
      'Weekly philosophical & contemporary Essay mock practice',
      'Moderated Officers Space policy debates for Interview readiness',
    ],
  },
];

export const JourneySection: React.FC<JourneySectionProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  const [activePhase, setActivePhase] = useState(0);
  const current = PHASES[activePhase];

  return (
    <section className="py-24 sm:py-32 bg-[#FCFBF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl mx-auto text-center space-y-4 mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#E87722]">
            <Compass className="w-3.5 h-3.5" />
            <span>10-MONTH STRUCTURED ROADMAP</span>
          </div>
          <h2 className="font-editorial font-semibold text-3xl sm:text-5xl text-[#0B1728] tracking-tight">
            The complete journey from{' '}
            <span className="text-grad-sovereign">aspirant to officer.</span>
          </h2>
          <p className="text-base sm:text-lg text-[#526072]">
            Civil services preparation spans 12 to 18 months of disciplined stamina. Click each phase to inspect how Notutorr adapts with you.
          </p>
        </motion.div>

        {/* 4-Phase Stepper Selector */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
          {PHASES.map((phase, idx) => {
            const isSelected = activePhase === idx;
            return (
              <button
                key={phase.step}
                type="button"
                onClick={() => setActivePhase(idx)}
                className={`text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white border-[#0B1728] shadow-lg'
                    : 'bg-[#F5F3EE] border-[#E7E5DF] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono-code text-xs font-bold text-[#64748B]">
                    PHASE {phase.step}
                  </span>
                  <span className="text-[11px] font-bold text-[#007F88]">{phase.span}</span>
                </div>
                <div className="font-display font-bold text-sm sm:text-base text-[#0B1728] leading-snug">
                  {phase.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Phase Detail Card */}
        <div className="nt-card p-6 sm:p-10">
          <div className={`h-1.5 w-28 rounded-full bg-gradient-to-r ${current.color} mb-6`} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono-code text-xs font-bold text-[#64748B]">
                  {current.span.toUpperCase()}
                </span>
                <span
                  className={`px-3 py-0.5 rounded-full border text-xs font-bold ${current.pillCls}`}
                >
                  {current.badge}
                </span>
              </div>
              <h3 className="font-editorial text-2xl sm:text-4xl font-semibold text-[#0B1728]">
                {current.title}
              </h3>
              <p className="text-sm sm:text-base text-[#526072] leading-relaxed">
                {current.summary}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onLaunchApp}
                  className="nt-btn-primary px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Start Roadmap Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/for-aspirants')}
                  className="px-4 py-2.5 rounded-full border border-[#D8D4CB] bg-white hover:bg-[#F5F3EE] text-xs font-bold text-[#0B1728] cursor-pointer"
                >
                  See Cohort Plans
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-[#F5F3EE] border border-[#E7E5DF] space-y-3">
              <div className="text-xs font-mono-code font-bold uppercase tracking-wider text-[#64748B]">
                Active Modules in Phase {current.step}
              </div>
              {current.items.map((item, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-white border border-[#E7E5DF] flex items-start gap-2.5 text-xs sm:text-sm font-medium text-[#0B1728]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#007F88] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
