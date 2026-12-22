import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { CheckCircle, Sparkles, ArrowRight } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const ProductPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const modules = [
    {
      title: 'Smart Notebook',
      tagline: 'Your UPSC journey. Your structure, your way.',
      desc: 'One workspace to organize your entire civil services preparation. Create subject folders, manage GS 1–4 binders, attach PDFs, and build a private knowledge library saved directly to disk.',
      image: getAssetUrl('/assets/website/opt/notebook-showcase.webp'),
      badge: 'Personal Study Workspace',
      badgeCls: 'bg-indigo-50 text-[#4F46E5] border-indigo-200',
      highlights: [
        'Pre-mapped folders for GS 1–4, Essay & Optionals',
        'Slash-command blocks for Constitutional Articles & Case Laws',
        'Instant full-text search & offline PDF/Markdown export',
      ],
      ctaText: 'Explore Smart Notebook',
      ctaPath: '/features#notebook',
    },
    {
      title: '19 Subject Classrooms',
      tagline: 'Complete syllabus coverage from NCERTs to Ethics.',
      desc: 'Every civil services discipline structured with syllabus trackers, standard reference books, chapter reading sheets, and integrated masterclasses.',
      image: getAssetUrl('/assets/website/opt/learning-workspace.webp'),
      badge: 'Learning Space',
      badgeCls: 'bg-teal-50 text-[#007F88] border-teal-200',
      highlights: [
        'NCERT to advanced syllabus map across 19 disciplines',
        'Visual chapter progress indicators & revision heatmaps',
        'Linked Prelims & Mains PYQs inside every chapter',
      ],
      ctaText: 'Explore 19 Classrooms',
      ctaPath: '/features#learning',
    },
    {
      title: '15-Year PYQ & Mock Test Engine',
      tagline: 'Drill real UPSC Prelims & Mains questions (2011–2026).',
      desc: 'Over 4,500 past examination questions and 45,000+ mock questions indexed by micro-topic. Practice with OMR exam timers, -0.66 negative marking, and bilingual answer keys.',
      image: getAssetUrl('/assets/website/opt/pyqs-practice.webp'),
      badge: 'PYQs & Test Series',
      badgeCls: 'bg-emerald-50 text-[#047857] border-emerald-200',
      highlights: [
        'Detailed English, Hindi & Telugu explanations',
        'Prelims diagnostic scorecards & national percentile simulation',
        'Mains model answer keys with diagrams & committee citations',
      ],
      ctaText: 'See Testing Capabilities',
      ctaPath: '/features#pyqs',
    },
    {
      title: 'Professor Hoot · 24/7 AI Mentor',
      tagline: 'Your UPSC preparation assistant. Available 24/7.',
      desc: 'Built specifically for civil services preparation—not a generic chatbot. Get structured explanations, Mains evaluation feedback, and constitutional precision on demand.',
      image: getAssetUrl('/assets/website/opt/hero-app-mockup.webp'),
      badge: 'Syllabus AI',
      badgeCls: 'bg-violet-50 text-[#6D28D9] border-violet-200',
      highlights: [
        'Instant answers conditioned strictly on UPSC standards',
        '10-mark & 15-mark Intro–Body–Conclusion structuring',
        'Zero hallucination guardrails tuned to authentic texts',
      ],
      ctaText: 'Explore AI Professor',
      ctaPath: '/features#ai-tutor',
    },
    {
      title: 'Officers Space Debate Chambers',
      tagline: 'Constructive peer discourse for serious aspirants.',
      desc: 'Engage in moderated daily debate motions on national policy, diplomacy, and ethical dilemmas with fellow civil services aspirants across India.',
      image: getAssetUrl('/assets/website/opt/officers-space.webp'),
      badge: 'Peer Community',
      badgeCls: 'bg-amber-50 text-[#D97706] border-amber-200',
      highlights: [
        'Civil debate etiquette under the Officer Charter',
        'Peer star endorsements for high-signal analysis',
        'Zero spam, zero political toxicity, 100% scholarly focus',
      ],
      ctaText: 'Explore Officers Space',
      ctaPath: '/features#officers-space',
    },
  ];

  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/product" onNavigate={onNavigate} />

      <section className="pt-16 pb-20 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#007F88]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>NOTUTORR ARCHITECTURE v2.5.0</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728] tracking-tight leading-[1.08]">
            The complete operating system for{' '}
            <span className="text-grad-sovereign">civil services preparation.</span>
          </h1>
          <p className="text-base sm:text-xl text-[#526072] max-w-3xl mx-auto leading-relaxed">
            Built from the ground up to replace browser tab chaos, disconnected PDF folders, and noisy chat groups with one quiet, unified workspace.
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

      <section className="py-24 max-w-7xl mx-auto px-6 space-y-24">
        {modules.map((m, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <div
              key={idx}
              className={`flex flex-col ${
                isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'
              } items-center gap-12 lg:gap-16`}
            >
              <div className="w-full lg:w-1/2 space-y-5">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-mono-code font-bold ${m.badgeCls}`}
                >
                  {m.badge}
                </span>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1728] tracking-tight">
                  {m.title}
                </h2>
                <p className="text-sm sm:text-base font-bold text-[#007F88]">{m.tagline}</p>
                <p className="text-sm sm:text-base text-[#526072] leading-relaxed">{m.desc}</p>

                <div className="space-y-2.5 pt-1">
                  {m.highlights.map((h, hIdx) => (
                    <div
                      key={hIdx}
                      className="flex items-center gap-2.5 text-xs sm:text-sm text-[#334155]"
                    >
                      <CheckCircle className="w-4 h-4 text-[#007F88] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(m.ctaPath)}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1677F8] hover:underline cursor-pointer"
                  >
                    <span>{m.ctaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="w-full lg:w-1/2">
                <div className="p-4 rounded-3xl bg-[#F5F3EE] border border-[#E7E5DF] shadow-sm">
                  <div className="rounded-2xl overflow-hidden border border-[#D8D4CB] bg-white shadow-lg">
                    <img
                      src={m.image}
                      alt={m.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <section className="py-20 bg-white border-t border-[#ECEAE3] text-center">
        <div className="max-w-4xl mx-auto px-6 space-y-6">
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1728]">
            Ready to experience the unified study space?
          </h2>
          <p className="text-base text-[#526072]">
            Available instantly on Web or as an offline-first desktop app for Windows and macOS.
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
