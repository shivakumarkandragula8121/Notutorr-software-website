import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { BookOpen, CheckCircle, Database, Sparkles, Terminal, Users, ArrowRight } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const ProductPage: React.FC<SubpageProps> = ({ onNavigate }) => {
  const modules = [
    {
      title: 'Notutorr Notebook',
      tagline: 'Your UPSC journey. Your Structure, Your Way.',
      desc: 'One workspace to organize your entire UPSC preparation, exactly the way you want. Create your own study environment, organize subjects and topics, manage notes and resources, plan your preparation, track progress, and build a personalized knowledge library — all in one place.',
      image: getAssetUrl('/assets/website/notebook-showcase.png'),
      badge: 'Notutorr Personal Study Workspace',
      highlights: [
        'Personalized workspace for your UPSC preparation',
        'Custom folders to create subjects and topic folders',
        'Create, organize and manage notes your way',
        'Organize PDFs, documents and study resources',
        'Quick access to your entire study library',
      ],
      ctaText: 'Explore Notutorr Notebook',
    },
    {
      title: '19 Subject Classrooms',
      tagline: 'Complete syllabus coverage from Polity to Ethics.',
      desc: 'Every civil services discipline structured with syllabus trackers, standard reference books and study materials, and integrated video masterclasses.',
      image: getAssetUrl('/assets/website/learning-workspace.png'),
      badge: 'Learning Space',
      highlights: ['NCERT to advanced syllabus map', 'Chapter progress indicators', 'High-yield topic badges'],
    },
    {
      title: '15-Year Categorized PYQ Bank',
      tagline: 'Drill real UPSC Prelims & Mains questions.',
      desc: 'Over 4,500 past examination questions indexed by GS paper, subject, micro-topic, and cognitive demand. Practice with real exam timers and instant bilingual answer keys.',
      image: getAssetUrl('/assets/website/pyqs-practice.png'),
      badge: "PYQ's Database",
      highlights: ['Detailed bilingual explanations', 'Negative marking scorecards', 'Mains question structural keys'],
    },
    {
      title: 'Notutorr AI Professor',
      tagline: 'Your Personal UPSC Professor. Available 24/7.',
      desc: 'Built specifically for UPSC Civil Services preparation. Not just another AI chatbot. Get instant, clear and easy-to-understand explanations for every doubt that comes up during your preparation. Ask questions, explore complex topics, understand difficult concepts and learn at your own pace with an AI professor that understands the UPSC syllabus.',
      image: getAssetUrl('/assets/website/hero-app-mockup.png'),
      badge: 'Syllabus AI',
      highlights: [
        'Instant answers to your UPSC-related doubts',
        'Simple explanations of complex concepts and topics',
        'Clear, structured and exam-oriented understanding',
      ],
      motto: 'Ask. Understand. Learn. Repeat.',
    },
    {
      title: 'Officers Space Debate Chambers',
      tagline: 'Elite peer discussion community for serious aspirants.',
      desc: 'Engage in moderated daily debate motions on national policy, foreign relations, and ethical dilemmas with fellow verified civil services aspirants across India.',
      image: getAssetUrl('/assets/website/officers-space.png'),
      badge: 'Peer Community',
      highlights: ['Civil debate etiquette standards', 'Peer star awards', 'Candidate dossier integration'],
    },
    {
      title: 'Institutional Academy Operations',
      tagline: 'Full cohort management for UPSC institutes.',
      desc: 'Deploy Notutorr across your classroom labs. Track student batch progress, mock test percentiles, and syllabus completion from a centralized administrative console.',
      image: getAssetUrl('/assets/website/admin-dashboard.png'),
      badge: 'Enterprise Suite',
      highlights: ['Batch analytics & leaderboards', 'Custom test deployment', 'Candidate dossier generation'],
    },
  ];

  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      {/* Hero Header */}
      <section className="pt-36 pb-20 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1677F8]/10 border border-[#1677F8]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Notutorr Architecture
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            The complete operating system for civil services preparation.
          </h1>
          <p className="text-lg md:text-xl text-[#A6B1C2] max-w-3xl mx-auto leading-relaxed mb-10">
            Engineered from the ground up to replace the chaotic clutter of browser tabs, disconnected PDF folders, and noisy messaging groups with a singular, quiet desktop workspace.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <OsDownloadButton size="lg" />
          </div>
        </div>
      </section>

      {/* Modules Deep Dive */}
      <section className="py-24 max-w-7xl mx-auto px-6 space-y-28">
        {modules.map((m, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <div
              key={idx}
              className={`flex flex-col ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-12 lg:gap-16`}
            >
              <div className="w-full lg:w-1/2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#008C95]/10 text-[#38BDF8] text-xs font-semibold mb-4 border border-[#008C95]/20">
                  {m.badge}
                </div>
                <h2 className="text-2xl md:text-4xl font-bold font-figtree tracking-tight text-[#F4F7FC] mb-3">
                  {m.title}
                </h2>
                <p className="text-sm md:text-base font-medium text-[#38BDF8] mb-4">
                  {m.tagline}
                </p>
                <p className="text-sm md:text-base text-[#A6B1C2] leading-relaxed mb-6">
                  {m.desc}
                </p>
                <div className="space-y-2.5 mb-8">
                  {m.highlights.map((h, hIdx) => (
                    <div key={hIdx} className="flex items-center gap-2.5 text-xs md:text-sm text-[#CBD5E1]">
                      <CheckCircle className="w-4 h-4 text-[#008C95] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
                {(m as any).motto && (
                  <p className="text-sm font-bold tracking-wide text-[#F4F7FC] mb-5">
                    {(m as any).motto}
                  </p>
                )}
                <button
                  onClick={() => onNavigate ? onNavigate('/download') : (window.location.href = '/download')}
                  className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold text-[#1677F8] hover:text-[#3294FF] cursor-pointer"
                >
                  {(m as any).ctaText || 'Download Notutorr to try this module'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="w-full lg:w-1/2">
                <div className="rounded-2xl border border-[#1F2C3F] bg-[#141B26] p-2 shadow-2xl overflow-hidden group">
                  <img
                    src={m.image}
                    alt={m.title}
                    className="w-full h-auto rounded-xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* CTA Band */}
      <section className="py-20 bg-[#080C13] border-t border-[#1F2C3F] text-center">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold font-figtree text-[#F4F7FC] mb-4">
            Ready to experience the unified study space?
          </h2>
          <p className="text-base text-[#A6B1C2] mb-8">
            Available for Windows and macOS. Free download with zero ads and complete offline privacy.
          </p>
          <OsDownloadButton size="lg" className="mx-auto" />
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
