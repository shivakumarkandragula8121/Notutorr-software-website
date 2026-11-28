import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { Check, Shield, Zap, Sparkles, BookOpen, Clock, FileText, Cpu, Users, WifiOff } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const FeaturesPage: React.FC<SubpageProps> = ({ onNavigate }) => {
  const featureCategories = [
    {
      id: 'notebook',
      icon: <BookOpen className="w-5 h-5 text-[#38BDF8]" />,
      title: 'Notion-Style UPSC Binder & Block Editor',
      description: 'A purpose-built writing canvas optimized for civil services revision notes.',
      items: [
        'Slash command block insertion (/heading, /callout, /quote, /table, /code, /checklist)',
        'Constitutional article callout blocks formatted with emblem citations',
        'Multi-column note layouts for comparing arguments and perspectives',
        'Automatic cross-linking between GS syllabus papers and personal notes',
        'Offline PDF and Markdown export with custom typography stylesheets',
        'Instant全文 (Full-text) search indexing across thousands of revision notes',
      ],
    },
    {
      id: 'learning',
      icon: <FileText className="w-5 h-5 text-[#008C95]" />,
      title: '19 Subject Classrooms & Curriculum Map',
      description: 'Structured from foundational NCERTs to advanced reference manuals.',
      items: [
        'Polity, Modern History, Geography, Economy, Environment, Ethics, Sci-Tech, and Optionals',
        'Visual chapter progress indicators and micro-topic revision badges',
        'Integrated standard reading trackers (Laxmikanth, Spectrum, Ramesh Singh, Shankar IAS)',
        'Classroom video lectures synchronized with chapter notes',
        'Syllabus coverage completion heatmap with target examination date countdown',
      ],
    },
    {
      id: 'current-affairs',
      icon: <Clock className="w-5 h-5 text-[#1677F8]" />,
      title: 'Daily Editorial Engine & National Digests',
      description: 'Curated daily analysis of The Hindu, Indian Express, and PIB releases.',
      items: [
        'High-yield editorial summaries tagged directly to GS Paper 1, 2, 3, or 4',
        'Key terms, constitutional articles, and committee commissions highlighted per article',
        'Prelims fact-check bullet points for rapid morning revision',
        'Monthly current affairs compilations indexed with keyword search',
        'One-click "Clip to Notebook" button to save analysis directly into your syllabus binder',
      ],
    },
    {
      id: 'pyqs',
      icon: <Zap className="w-5 h-5 text-[#F59E0B]" />,
      title: '15-Year Categorized Question Bank',
      description: 'Over 4,500 real UPSC Prelims and Mains questions indexed by micro-topic.',
      items: [
        'Filter by year (2011–2026), GS Paper, subject, and cognitive demand tier',
        'Realistic Prelims exam mode with timer, omr simulator, and negative marking calculation',
        'Bilingual English and Telugu/Hindi explanations with authoritative reference sources',
        'Mains model answer blueprints featuring Introduction, Arguments For, Arguments Against, and Way Forward',
        'Bookmark challenging questions into custom revision drill decks',
      ],
    },
    {
      id: 'ai-tutor',
      icon: <Cpu className="w-5 h-5 text-[#A855F7]" />,
      title: '24/7 AI Professor Pedagogical Mentor',
      description: 'Intelligent syllabus mentor trained on the official UPSC evaluation rubric.',
      items: [
        'Instant Mains answer evaluation: identifies missing constitutional provisions and data points',
        'Generates balanced conclusions and 2nd ARC committee recommendations',
        'Breaks complex economic concepts and geopolitical treaties into intuitive bullet points',
        'Zero algorithmic hallucination guardrails tuned strictly to authentic reference texts',
        'Context-aware chat history synchronized with your active study subject',
      ],
    },
    {
      id: 'officers-space',
      icon: <Users className="w-5 h-5 text-[#3294FF]" />,
      title: 'Officers Space Peer Chambers',
      description: 'A moderated debate arena for verified civil services aspirants across India.',
      items: [
        'Daily structured debate motions on national policy, diplomacy, and ethical governance',
        'Peer star rating system for well-reasoned, constitutional-first arguments',
        'Candidate Dossier integration showcasing aspirant background, optional, and study streak',
        'Strict moderation rules: constructive academic discourse with zero political noise',
      ],
    },
    {
      id: 'offline',
      icon: <WifiOff className="w-5 h-5 text-emerald-400" />,
      title: '100% Offline Local Architecture',
      description: 'Study anywhere in India without an active internet connection.',
      items: [
        'Embedded local JSON database engine running entirely on your computer',
        'Instant startup time under 1.2 seconds on modern laptops',
        'Zero tracking telemetry, zero surveillance, and complete data privacy',
        'Optional background sync when connecting to institutional academy servers',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-20 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#008C95]/10 border border-[#008C95]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Capabilities Matrix
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            Everything serious aspirants need. Nothing they don't.
          </h1>
          <p className="text-lg md:text-xl text-[#A6B1C2] max-w-3xl mx-auto leading-relaxed mb-8">
            Explore the comprehensive feature architecture engineered to give civil services scholars quiet, uninterrupted control over their syllabus.
          </p>
          <OsDownloadButton size="lg" className="mx-auto" />
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-24 max-w-7xl mx-auto px-6 space-y-20">
        {featureCategories.map((cat) => (
          <div
            key={cat.id}
            id={cat.id}
            className="p-8 md:p-12 rounded-2xl bg-[#141B26] border border-[#1F2C3F] relative overflow-hidden"
          >
            <div className="max-w-3xl mb-8">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#101319] border border-[#1F2C3F] flex items-center justify-center">
                  {cat.icon}
                </div>
                <h2 className="text-2xl md:text-3xl font-bold font-figtree text-[#F4F7FC]">
                  {cat.title}
                </h2>
              </div>
              <p className="text-sm md:text-base text-[#A6B1C2] leading-relaxed">
                {cat.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cat.items.map((item, iIdx) => (
                <div
                  key={iIdx}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-[#101319] border border-[#1F2C3F]/60"
                >
                  <div className="w-4 h-4 rounded-full bg-[#008C95]/20 text-[#38BDF8] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                  <span className="text-xs md:text-sm text-[#CBD5E1] leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Download Bar */}
      <section className="py-20 bg-[#080C13] border-t border-[#1F2C3F] text-center">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold font-figtree text-[#F4F7FC] mb-4">
            Start using all these capabilities today.
          </h2>
          <p className="text-sm text-[#A6B1C2] mb-8">
            No subscription required for core offline note-taking and syllabus tracking.
          </p>
          <OsDownloadButton size="lg" className="mx-auto" />
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
