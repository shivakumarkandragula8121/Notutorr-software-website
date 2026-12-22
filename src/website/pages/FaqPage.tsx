import React, { useState } from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { HelpCircle, ChevronDown, ChevronUp, Search } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const FaqPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const allFaqs = [
    {
      category: 'Software & Architecture',
      q: 'Why build Notutorr as offline-first desktop software alongside a web app?',
      a: 'UPSC preparation demands hours of uninterrupted focus. Mobile feeds and browser tabs invite algorithmic distraction. Our desktop Study Space launches in under 1.2 seconds offline while keeping Web Study Space (/app) ready on any browser.',
    },
    {
      category: 'Software & Architecture',
      q: 'Does Notutorr work on both Windows and macOS?',
      a: 'Yes. Notutorr Study Space v2.5.0 supports 64-bit Windows (10/11) and Universal macOS (Apple Silicon M1–M4 and Intel x64).',
    },
    {
      category: 'Offline & Privacy',
      q: 'Can I study completely offline without Wi-Fi?',
      a: 'Yes, 100%. All syllabus binders, saved notes, classroom trackers, and past questions inside the desktop workspace remain usable offline.',
    },
    {
      category: 'Offline & Privacy',
      q: 'Where are my personal notes saved?',
      a: 'Notes are stored locally (%APPDATA% on Windows, ~/Library on macOS) and exportable anytime as PDF or Markdown with zero ad profiling.',
    },
    {
      category: 'Academic & Syllabus',
      q: 'What is included in the 15-Year PYQ Bank?',
      a: 'Over 4,500 real UPSC Prelims and Mains questions (2011–2026), categorized by GS Paper, micro-topic, and difficulty with bilingual answer keys.',
    },
    {
      category: 'Academic & Syllabus',
      q: 'Which exams does Notutorr support?',
      a: 'Notutorr is built primarily for UPSC CSE alongside regional state civil services (APPSC & TGPSC), with multilingual explanations across English, Hindi, and Telugu.',
    },
    {
      category: 'Pricing & Licensing',
      q: 'What is the refund policy?',
      a: 'Every paid subscription includes an unconditional 14-day 100% money-back guarantee. Write to support@notutorr.com for immediate assistance.',
    },
    {
      category: 'Pricing & Licensing',
      q: 'Can I install Notutorr on two computers?',
      a: 'Yes. Every personal license covers up to two personal desktop/laptop machines.',
    },
  ];

  const filtered = allFaqs.filter(
    (f) =>
      f.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.a.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/faq" onNavigate={onNavigate} />

      <section className="pt-16 pb-16 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#007F88]">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>KNOWLEDGE BASE</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728]">
            Frequently Asked Questions
          </h1>
          <p className="text-base sm:text-lg text-[#526072] max-w-2xl mx-auto">
            Clear answers about our Study OS, offline storage, syllabus coverage, and plans.
          </p>

          <div className="max-w-xl mx-auto relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search questions (e.g. offline, refund, PYQ, mac)..."
              className="w-full pl-11 pr-4 py-3.5 rounded-full bg-white border border-[#D8D4CB] focus:border-[#1677F8] text-[#0B1728] text-sm outline-none shadow-sm"
            />
          </div>
        </div>
      </section>

      <section className="py-16 max-w-4xl mx-auto px-6">
        <div className="space-y-3.5">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className="nt-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 hover:bg-[#FCFBF8] transition-colors cursor-pointer"
                >
                  <div>
                    <span className="text-[10px] font-mono-code font-bold uppercase tracking-wider text-[#007F88] block mb-1">
                      {item.category}
                    </span>
                    <h3 className="font-display font-bold text-base text-[#0B1728]">{item.q}</h3>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-[#F5F3EE] border border-[#E7E5DF] flex items-center justify-center shrink-0 text-[#526072]">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-xs sm:text-sm text-[#526072] leading-relaxed border-t border-[#F1EFE9]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
