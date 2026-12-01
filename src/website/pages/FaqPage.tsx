import React, { useState } from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { HelpCircle, ChevronDown, ChevronUp, Search } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const FaqPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const allFaqs = [
    {
      category: 'Software & Technology',
      q: 'Why did you build Notutorr as desktop software instead of a mobile app or web feed?',
      a: 'UPSC preparation requires sustained, uninterrupted concentration over several hours. Mobile phones and web browser tabs are saturated with algorithmic engagement traps, notifications, and social distractions. Desktop software creates an isolated, quiet study sanctuary.',
    },
    {
      category: 'Software & Technology',
      q: 'Does Notutorr work on both Windows and macOS?',
      a: 'Yes. Notutorr Study Space v2.5.0 is natively compiled for 64-bit Windows (Windows 10 and 11) and universal macOS (both Apple Silicon M1/M2/M3/M4 chips and Intel x64 architectures).',
    },
    {
      category: 'Offline & Privacy',
      q: 'Can I study completely offline without an internet connection?',
      a: 'Yes, 100%. The application contains an embedded local JSON database engine. All your syllabus binders, lecture notes, textbook trackers, and saved past questions work completely offline.',
    },
    {
      category: 'Offline & Privacy',
      q: 'Where are my personal notes and answer evaluations saved?',
      a: 'Your notes and journals are saved directly to your local computer storage (%APPDATA% on Windows, ~/Library on Mac). Your data is never sold, analyzed for advertising, or stored on public cloud servers without your explicit opt-in.',
    },
    {
      category: 'Academic & Syllabus',
      q: 'What is included in the 15-Year Categorized Question Bank?',
      a: 'Over 4,500 real UPSC Civil Services Examination questions from 2011 through 2026, categorized by GS Paper (GS 1 to 4), core subject, micro-topic, and cognitive demand. Each question includes bilingual model answers and marking rubrics.',
    },
    {
      category: 'Academic & Syllabus',
      q: 'How does the 24/7 AI Professor evaluate Mains answers?',
      a: 'Our AI Professor is tuned strictly against the official UPSC CSE evaluation standard. It critiques your answer structure (Introduction, Arguments, Counters, Way Forward), checks constitutional article citations, and flags missing 2nd ARC or Law Commission recommendations.',
    },
    {
      category: 'Pricing & Licensing',
      q: 'What is the refund policy?',
      a: 'We offer an unconditional 14-day 100% money-back guarantee. If you are not completely satisfied with your study discipline improvement, simply email support@notutorr.com or open a ticket from your desktop help desk.',
    },
    {
      category: 'Pricing & Licensing',
      q: 'Can I install Notutorr on more than one computer?',
      a: 'Yes. Every personal license permits active installation on up to two desktop computers (for example, your home study desktop and your laptop).',
    },
  ];

  const filtered = allFaqs.filter(
    (f) =>
      f.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.a.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-20 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#008C95]/10 border border-[#008C95]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <HelpCircle className="w-3.5 h-3.5" />
            Knowledge Base
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-[#A6B1C2] max-w-2xl mx-auto leading-relaxed mb-8">
            Clear answers to common questions about our desktop software, syllabus coverage, offline database, and billing.
          </p>

          {/* Search Bar */}
          <div className="max-w-xl mx-auto relative">
            <Search className="w-5 h-5 text-[#778397] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search questions (e.g. offline, refund, PYQ, mac)..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-[#141B26] border border-[#1F2C3F] focus:border-[#1677F8] text-[#F4F7FC] text-sm outline-none transition-colors shadow-xl"
            />
          </div>
        </div>
      </section>

      {/* Accordion List */}
      <section className="py-20 max-w-4xl mx-auto px-6">
        <div className="space-y-4">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-[#141B26] border border-[#1F2C3F] overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 hover:bg-[#101319]/40 transition-colors"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#38BDF8] block mb-1">
                      {item.category}
                    </span>
                    <h3 className="text-base font-semibold text-[#F4F7FC]">{item.q}</h3>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-[#101319] flex items-center justify-center shrink-0 text-[#A6B1C2]">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-xs md:text-sm text-[#A6B1C2] leading-relaxed border-t border-[#1F2C3F]/50">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-sm text-[#A6B1C2]">
            No matching questions found for "{searchTerm}". You can reach our support team directly at{' '}
            <a href="mailto:support@notutorr.com" className="text-[#38BDF8] underline">
              support@notutorr.com
            </a>
            .
          </div>
        )}
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
