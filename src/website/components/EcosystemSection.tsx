import React from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  GraduationCap,
  Newspaper,
  Database,
  Sparkles,
  Shield,
  ArrowRight,
  Layers,
} from 'lucide-react';

interface EcosystemSectionProps {
  onNavigate: (path: string) => void;
}

export const EcosystemSection: React.FC<EcosystemSectionProps> = ({ onNavigate }) => {
  const modules = [
    {
      id: 'notebook',
      title: 'Smart Notebook',
      badge: 'GS 1–4 Binders',
      description:
        'Notion-grade slash-command canvas pre-mapped to UPSC papers, with constitutional callouts and instant offline disk autosave.',
      icon: <BookOpen className="w-5 h-5 text-[#4F46E5]" />,
      tint: 'bg-indigo-50/70 border-indigo-200/70',
      badgeCls: 'bg-white text-[#4F46E5] border-indigo-200',
      link: '/features#notebook',
    },
    {
      id: 'learning',
      title: '19 Subject Classrooms',
      badge: 'NCERT to Optionals',
      description:
        'Structured reading dossiers, chapter progress heatmaps, and standard book trackers across every UPSC discipline.',
      icon: <GraduationCap className="w-5 h-5 text-[#007F88]" />,
      tint: 'bg-teal-50/70 border-teal-200/70',
      badgeCls: 'bg-white text-[#007F88] border-teal-200',
      link: '/features#learning',
    },
    {
      id: 'current-affairs',
      title: 'Daily Current Affairs',
      badge: 'English',
      description:
        'Curated digests from The Hindu, Indian Express & PIB tagged directly to GS papers with one-click notebook clipping.',
      icon: <Newspaper className="w-5 h-5 text-[#BE123C]" />,
      tint: 'bg-rose-50/70 border-rose-200/70',
      badgeCls: 'bg-white text-[#BE123C] border-rose-200',
      link: '/features#current-affairs',
    },
    {
      id: 'pyqs',
      title: '15-Year PYQ Intelligence',
      badge: '4,500+ Questions',
      description:
        'Searchable 2011–2026 Prelims & Mains archive indexed by micro-topic with bilingual explanations and trend insights.',
      icon: <Database className="w-5 h-5 text-[#047857]" />,
      tint: 'bg-emerald-50/70 border-emerald-200/70',
      badgeCls: 'bg-white text-[#047857] border-emerald-200',
      link: '/features#pyqs',
    },
    {
      id: 'ai-tutor',
      title: '24/7 AI Professor',
      badge: 'Professor Hoot AI',
      description:
        'Syllabus-conditioned mentor that structures 10/15-mark Mains blueprints, cites SC cases, and flags common Prelims traps.',
      icon: <Sparkles className="w-5 h-5 text-[#6D28D9]" />,
      tint: 'bg-violet-50/70 border-violet-200/70',
      badgeCls: 'bg-white text-[#6D28D9] border-violet-200',
      link: '/features#ai-tutor',
    },
    {
      id: 'officers-space',
      title: 'Officers Space & Mocks',
      badge: '45,000+ Mock Qs',
      description:
        'Simulated OMR Prelims tests with negative-marking analytics plus moderated policy debate chambers under the Officer Charter.',
      icon: <Shield className="w-5 h-5 text-[#D97706]" />,
      tint: 'bg-amber-50/70 border-amber-200/70',
      badgeCls: 'bg-white text-[#D97706] border-amber-200',
      link: '/features#officers-space',
    },
  ];

  return (
    <section className="py-16 sm:py-24 bg-[#FCFBF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl space-y-3 mb-12">
          <div className="text-xs font-mono-code font-bold uppercase tracking-wider text-[#1677F8]">
            Six Connected Modules
          </div>
          <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-5xl text-[#0B1728] tracking-tight leading-tight">
            Everything serious aspirants need.{' '}
            <span className="text-[#64748B]">Nothing they don’t.</span>
          </h2>
          <p className="text-base text-[#526072] leading-relaxed">
            Every module shares one local database—clip a current affairs note straight into your Polity binder, then practice linked PYQs without switching apps.
          </p>
        </div>

        {/* Colourful 6-Card Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((mod, idx) => (
            <motion.button
              key={mod.id}
              type="button"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              onClick={() => onNavigate(mod.link)}
              className={`text-left p-7 rounded-3xl border transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer flex flex-col justify-between gap-6 ${mod.tint}`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-white border border-black/5 shadow-xs flex items-center justify-center">
                    {mod.icon}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full border text-[11px] font-mono-code font-bold ${mod.badgeCls}`}
                  >
                    {mod.badge}
                  </span>
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl text-[#0B1728] mb-2">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{mod.description}</p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1728]">
                <span>Explore capability</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};
