import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { Tag, Sparkles, CheckCircle2, ShieldAlert, Cpu } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const ReleaseNotesPage: React.FC<SubpageProps> = ({ onNavigate }) => {
  const releases = [
    {
      version: 'v2.5.0',
      date: 'November 28, 2026',
      badge: 'Current Stable Release',
      highlight: true,
      changes: [
        'Antigravity UI Redesign: Seamless dark desktop workspace (#101319 shell, #080C13 canvas) with borderless modern layout.',
        'Updated Owl Scholar Branding: Multi-resolution desktop icons (16px to 256px ICO for Windows, 1024px PNG for macOS).',
        'Server Port Resilience: Pre-listen error handling prevents EADDRINUSE crashes; graceful background server sharing.',
        'Single-Instance Lock: Secondary application launches automatically restore and focus the active window.',
        'Offline JSON Database: Instant launch with zero network lag and 100% offline access to syllabus binders and PYQs.',
        'Bilingual Model Answers: Updated 15-year question bank with model answer keys in English and Telugu/Hindi.',
        'Live Website Integration: Direct desktop installer downloads streamed with verified SHA-256 signatures.',
      ],
    },
    {
      version: 'v2.4.0',
      date: 'November 15, 2026',
      badge: 'Major Feature Update',
      highlight: false,
      changes: [
        'Notion-Style Block Editor: Added slash commands (/heading, /callout, /quote, /checklist, /table).',
        'Constitutional Blocks: Specialized citation format for Supreme Court cases, Articles, and Schedules.',
        'Current Affairs Clip-to-Binder: Save daily editorials directly into your syllabus notebooks with one click.',
        'Pomodoro Focus Mode: Full-screen distraction blocker with ambient study white noise.',
      ],
    },
    {
      version: 'v2.2.0',
      date: 'October 28, 2026',
      badge: 'Curriculum Engine',
      highlight: false,
      changes: [
        '19 Subject Classrooms: Complete coverage of all Prelims and Mains papers from Polity to Ethics.',
        'Standard Textbook Reading Trackers: Complete chapter checklists for standard reference books.',
        'Syllabus Heatmap: Visual completion tracking with target examination countdown.',
      ],
    },
    {
      version: 'v2.0.0',
      date: 'September 10, 2026',
      badge: 'Initial Desktop Release',
      highlight: false,
      changes: [
        'Electron Native Desktop Shell: Windows and macOS universal support.',
        '15-Year Categorized PYQ Engine: 4,500+ UPSC examination questions.',
        'Officers Space Debate Chambers: First release of peer debate rooms.',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-20 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1677F8]/10 border border-[#1677F8]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <Tag className="w-3.5 h-3.5" />
            Software Changelog
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            Release Notes & Updates
          </h1>
          <p className="text-lg text-[#A6B1C2] max-w-2xl mx-auto leading-relaxed">
            Follow our engineering progress as we build the quietest, most disciplined software for civil services preparation.
          </p>
        </div>
      </section>

      {/* Release Timeline */}
      <section className="py-20 max-w-4xl mx-auto px-6 space-y-12">
        {releases.map((rel, idx) => (
          <div
            key={idx}
            className={`p-8 rounded-2xl border transition-all ${
              rel.highlight
                ? 'bg-[#141B26] border-[#1677F8] shadow-2xl shadow-[#1677F8]/10'
                : 'bg-[#141B26]/60 border-[#1F2C3F]'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#1F2C3F]">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold font-figtree text-[#F4F7FC]">{rel.version}</h2>
                <span
                  className={`px-3 py-0.5 rounded-full text-xs font-semibold ${
                    rel.highlight
                      ? 'bg-[#1677F8] text-white'
                      : 'bg-[#1F2C3F] text-[#A6B1C2]'
                  }`}
                >
                  {rel.badge}
                </span>
              </div>
              <div className="text-xs text-[#778397] font-mono">{rel.date}</div>
            </div>

            <div className="space-y-3">
              {rel.changes.map((change, cIdx) => (
                <div key={cIdx} className="flex items-start gap-3 text-xs md:text-sm text-[#CBD5E1]">
                  <CheckCircle2 className="w-4 h-4 text-[#008C95] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{change}</span>
                </div>
              ))}
            </div>

            {rel.highlight && (
              <div className="mt-8 pt-6 border-t border-[#1F2C3F] flex items-center justify-between">
                <span className="text-xs text-[#A6B1C2]">Ready to install this version?</span>
                <button
                  onClick={() => onNavigate ? onNavigate('/download') : (window.location.href = '/download')}
                  className="px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold transition-all shadow-md"
                >
                  Download {rel.version}
                </button>
              </div>
            )}
          </div>
        ))}
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
