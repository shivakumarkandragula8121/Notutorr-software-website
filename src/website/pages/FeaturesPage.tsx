import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import {
  Check,
  Zap,
  Sparkles,
  BookOpen,
  Clock,
  FileText,
  Cpu,
  Users,
  WifiOff,
  ArrowRight,
  BarChart3,
  Monitor,
  Sliders,
} from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const FeaturesPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const featureCategories = [
    {
      id: 'notebook',
      icon: <BookOpen className="w-5 h-5 text-[#4F46E5]" />,
      tint: 'bg-indigo-50 border-indigo-200',
      title: 'Smart Notebook & UPSC Binder Editor',
      description: 'A purpose-built writing canvas optimized for civil services revision notes.',
      items: [
        'Slash-command block insertion (/heading, /callout, /quote, /table, /checklist)',
        'Constitutional article callout blocks formatted with structured citations',
        'Multi-column note layouts for comparing arguments and committee views',
        'Automatic cross-linking between GS syllabus papers and personal notes',
        'Offline PDF and Markdown export with clean print stylesheets',
        'Instant full-text search indexing across thousands of revision notes',
      ],
    },
    {
      id: 'learning',
      icon: <FileText className="w-5 h-5 text-[#007F88]" />,
      tint: 'bg-teal-50 border-teal-200',
      title: '19 Subject Classrooms & Curriculum Map',
      description: 'Structured from foundational NCERTs to advanced reference manuals.',
      items: [
        'Polity, Modern History, Geography, Economy, Environment, Ethics, Sci-Tech, and Optionals',
        'Visual chapter progress indicators and micro-topic revision badges',
        'Integrated standard reference books and study material reading trackers',
        'Chapter-wise quick revision sheets and PYQ-linked reading notes',
        'Syllabus coverage completion heatmap with target examination countdown',
      ],
    },
    {
      id: 'current-affairs',
      icon: <Clock className="w-5 h-5 text-[#BE123C]" />,
      tint: 'bg-rose-50 border-rose-200',
      title: 'Daily Editorial Capsules & National Digests',
      description: 'Curated daily analysis of The Hindu, Indian Express, and PIB releases.',
      items: [
        'High-yield editorial summaries tagged directly to GS Paper 1, 2, 3, or 4',
        'Key terms, constitutional articles, and committee recommendations highlighted per brief',
        'Prelims fact-check bullet points for rapid morning revision',
        'Monthly current affairs compilations indexed with keyword search',
        'One-click "Clip to Notebook" action to save analysis directly into your binder',
      ],
    },
    {
      id: 'pyqs',
      icon: <Zap className="w-5 h-5 text-[#047857]" />,
      tint: 'bg-emerald-50 border-emerald-200',
      title: '15-Year Categorized Question Bank',
      description: 'Over 4,500 real UPSC PYQs indexed by micro-topic (2011–2026).',
      items: [
        'Filter by year (2011–2026), GS Paper, subject, and cognitive demand tier',
        'Multilingual English, Hindi, and Telugu explanations with authoritative reference sources',
        'Mains model answer blueprints featuring Introduction, Arguments, and Way Forward',
        'Bookmark challenging questions into custom revision drill decks',
      ],
    },
    {
      id: 'test-series',
      icon: <BarChart3 className="w-5 h-5 text-[#1677F8]" />,
      tint: 'bg-blue-50 border-blue-200',
      title: 'Simulated Test Series & Prelims OMR Engine',
      description: '45,000+ practice questions with timed mock exams and diagnostic scorecards.',
      items: [
        'Subject-wise, topic-wise, and full-length UPSC Prelims mock tests',
        'Realistic OMR exam simulator with -0.66 GS & -0.83 CSAT negative marking',
        'Weekly Live Prelims Mock Tests with competitive national percentile simulation',
        'Mains evaluation keys with case law citations and diagram recommendations',
      ],
    },
    {
      id: 'ai-tutor',
      icon: <Cpu className="w-5 h-5 text-[#6D28D9]" />,
      tint: 'bg-violet-50 border-violet-200',
      title: '24/7 AI Professor Pedagogical Mentor',
      description: 'Intelligent syllabus mentor trained on the official UPSC evaluation rubric.',
      items: [
        'Instant Mains answer evaluation: flags missing constitutional provisions and data points',
        'Generates balanced conclusions and 2nd ARC committee recommendations',
        'Breaks complex economic concepts and geopolitical treaties into intuitive bullet points',
        'Strict hallucination guardrails tuned exclusively to authentic reference texts',
        'Context-aware chat history synchronized with your active study subject',
      ],
    },
    {
      id: 'officers-space',
      icon: <Users className="w-5 h-5 text-[#D97706]" />,
      tint: 'bg-amber-50 border-amber-200',
      title: 'Officers Space Peer Chambers',
      description: 'A moderated debate arena for serious civil services aspirants across India.',
      items: [
        'Daily structured debate motions on national policy, diplomacy, and ethical governance',
        'Peer star rating system for well-reasoned, constitutional-first arguments',
        'Candidate Dossier integration showcasing optional subject and study streak',
        'Strict moderation rules: constructive academic discourse without political noise',
      ],
    },
    {
      id: 'offline',
      icon: <WifiOff className="w-5 h-5 text-[#007F88]" />,
      tint: 'bg-sky-50 border-sky-200',
      title: '100% Offline Local Architecture',
      description: 'Study anywhere in India without depending on uninterrupted Wi-Fi.',
      items: [
        'Embedded local database engine running smoothly on your personal computer',
        'Instant startup time under 1.2 seconds on modern Windows and Mac laptops',
        'No tracking telemetry, no surveillance, and complete data privacy',
        'Optional background sync when connecting to institutional academy servers',
      ],
    },
    {
      id: 'desktop',
      icon: <Monitor className="w-5 h-5 text-[#0B1728]" />,
      tint: 'bg-slate-100 border-slate-300',
      title: 'Distraction-Free Desktop Workspace',
      description: 'No browser tabs, no notifications, no algorithmic social feeds.',
      items: [
        'Dedicated native application window for Windows 10/11 and Universal macOS',
        'Built-in Pomodoro focus timer and daily habit streak tracker',
        'Keyboard-first global quick search (Ctrl+K / ⌘+K) across all modules',
      ],
    },
    {
      id: 'admin',
      icon: <Sliders className="w-5 h-5 text-[#E87722]" />,
      tint: 'bg-orange-50 border-orange-200',
      title: 'Aspirants Directory & Institutional Admin Control',
      description: 'Central operations portal for mentors, coaching academies, and study halls.',
      items: [
        'Manage aspirant cohorts, syllabus milestones, and batch analytics',
        'Publish live mock tests, daily current affairs, and study plan updates',
        'Configure institutional branding, subscriptions, and software release channels',
      ],
    },
  ];

  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/features" onNavigate={onNavigate} />

      <section className="pt-16 pb-20 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-5xl mx-auto px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#007F88]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CAPABILITIES MATRIX</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728] tracking-tight leading-[1.08]">
            Everything serious aspirants need.{' '}
            <span className="text-[#64748B]">Nothing they don’t.</span>
          </h1>
          <p className="text-base sm:text-xl text-[#526072] max-w-3xl mx-auto leading-relaxed">
            Explore the complete feature architecture engineered to give civil services scholars quiet, uninterrupted mastery over their syllabus.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('/app')}
              className="nt-btn-teal px-7 py-3.5 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Launch Web Study Space</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <OsDownloadButton size="lg" variant="outline" onNavigate={onNavigate} />
          </div>
        </div>
      </section>

      <section className="py-20 max-w-7xl mx-auto px-6 space-y-10">
        {featureCategories.map((cat) => (
          <div
            key={cat.id}
            id={cat.id}
            className="nt-card p-7 sm:p-10 scroll-mt-24"
          >
            <div className="max-w-3xl mb-7">
              <div className="flex items-center gap-3.5 mb-3">
                <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${cat.tint}`}>
                  {cat.icon}
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1728]">
                  {cat.title}
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[#526072] leading-relaxed">
                {cat.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {cat.items.map((item, iIdx) => (
                <div
                  key={iIdx}
                  className="flex items-start gap-3 p-4 rounded-2xl bg-[#FCFBF8] border border-[#E7E5DF]"
                >
                  <div className="w-5 h-5 rounded-full bg-teal-50 border border-teal-200 text-[#007F88] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </div>
                  <span className="text-xs sm:text-sm text-[#334155] leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="py-20 bg-white border-t border-[#ECEAE3] text-center">
        <div className="max-w-4xl mx-auto px-6 space-y-5">
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1728]">
            Start using all these capabilities today.
          </h2>
          <p className="text-sm sm:text-base text-[#526072]">
            Free forever core tier for study planning, PYQs, and daily current affairs.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('/app')}
              className="nt-btn-teal px-7 py-3.5 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Launch Study Space</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <OsDownloadButton size="lg" variant="outline" onNavigate={onNavigate} />
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
