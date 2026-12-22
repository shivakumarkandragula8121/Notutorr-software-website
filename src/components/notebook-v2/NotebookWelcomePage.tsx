import React from 'react';
import {
  FileText,
  BookOpen,
  PenTool,
  ClipboardCheck,
  Image as ImageIcon,
  Globe,
  Highlighter,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Layers,
  Link2,
  Zap,
  CheckCircle2,
} from 'lucide-react';

interface NotebookWelcomePageProps {
  onEnterNotebook: () => void;
}

const FEATURE_CARDS = [
  { icon: FileText, title: 'Digital Notes', desc: 'TipTap rich-text notes with tables, checklists, math & version history.' },
  { icon: BookOpen, title: 'PDF Studio', desc: 'Read, highlight, draw, merge, split & extract text with page citations.' },
  { icon: ClipboardCheck, title: 'PYQs and Test Papers', desc: 'Personal PYQ bank, test scores, mistake logs & revision status.' },
  { icon: PenTool, title: 'Answer Writing', desc: 'Ruled UPSC sheets, timer, word counter, stylus & model answers.' },
  { icon: ImageIcon, title: 'Visual Library', desc: 'Maps, flowcharts, mind maps & connected visual study boards.' },
  { icon: Globe, title: 'Research Library', desc: 'Current affairs, PIB clippings, YouTube links & web bookmarks.' },
  { icon: Highlighter, title: 'Digital Stationery', desc: 'Highlighters, pens, sticky notes, drawing tools & UPSC stamps.' },
  { icon: ShieldCheck, title: 'Personal Document Vault', desc: 'Private vault for hall tickets, admit cards, forms & certificates.' },
];

export const NotebookWelcomePage: React.FC<NotebookWelcomePageProps> = ({ onEnterNotebook }) => {
  return (
    <div className="w-full h-full overflow-y-auto bg-[#0B1728] text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-14">
        {/* HERO SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#11253A] border border-[#29425B] rounded-3xl p-6 sm:p-10 shadow-2xl">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#17314A] border border-[#29425B] text-[#55B9F0] text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>NOTUTORR NOTEBOOK · ORGANISE. LEARN. CONNECT. REVISE.</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
              Welcome to your Notebook.
            </h1>

            <p className="text-lg sm:text-xl font-bold text-[#55B9F0]">
              One space. Your entire preparation.
            </p>

            <p className="text-sm sm:text-base text-[#AFC2D4] leading-relaxed max-w-xl">
              Organise your notes, PDFs, test papers, PYQs, answer writing, research and everything that matters to your UPSC journey — all in one place.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onEnterNotebook}
                className="px-6 py-3.5 rounded-2xl bg-[#258FD0] hover:bg-[#55B9F0] hover:text-[#0B1728] text-white text-sm font-black flex items-center gap-2 shadow-lg transition-all cursor-pointer active:scale-[0.98]"
              >
                <span>Enter My Notebook</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Digital Study Desk Illustration */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md rounded-2xl bg-[#0B1728] border border-[#29425B] p-5 shadow-inner">
              <svg viewBox="0 0 360 260" className="w-full h-auto" aria-label="Digital Study Desk Illustration">
                {/* Desk surface */}
                <rect x="10" y="18" width="340" height="224" rx="18" fill="#11253A" stroke="#29425B" strokeWidth="2" />
                {/* Organised Folders */}
                <rect x="26" y="34" width="84" height="58" rx="8" fill="#17314A" stroke="#258FD0" strokeWidth="1.5" />
                <rect x="34" y="44" width="36" height="6" rx="3" fill="#55B9F0" />
                <rect x="34" y="56" width="60" height="4" rx="2" fill="#AFC2D4" opacity="0.6" />
                <rect x="34" y="66" width="52" height="4" rx="2" fill="#AFC2D4" opacity="0.4" />
                {/* Tablet / Digital Notebook */}
                <rect x="122" y="34" width="138" height="174" rx="12" fill="#0B1728" stroke="#55B9F0" strokeWidth="2" />
                <rect x="134" y="48" width="114" height="16" rx="4" fill="#17314A" />
                <rect x="140" y="53" width="64" height="6" rx="3" fill="#55B9F0" />
                <rect x="134" y="72" width="114" height="58" rx="6" fill="#17314A" />
                <line x1="142" y1="84" x2="236" y2="84" stroke="#AFC2D4" strokeWidth="2" opacity="0.7" />
                <line x1="142" y1="96" x2="220" y2="96" stroke="#AFC2D4" strokeWidth="2" opacity="0.5" />
                <line x1="142" y1="108" x2="228" y2="108" stroke="#258FD0" strokeWidth="3" />
                <rect x="134" y="138" width="54" height="54" rx="6" fill="#1E3A5F" stroke="#258FD0" strokeWidth="1" />
                <rect x="194" y="138" width="54" height="54" rx="6" fill="#1E3A5F" stroke="#55B9F0" strokeWidth="1" />
                {/* PDF Pages */}
                <rect x="272" y="34" width="62" height="78" rx="6" fill="#FFFFFF" opacity="0.95" />
                <rect x="280" y="44" width="24" height="8" rx="2" fill="#EF4444" />
                <line x1="280" y1="62" x2="324" y2="62" stroke="#64748B" strokeWidth="2" />
                <line x1="280" y1="72" x2="318" y2="72" stroke="#94A3B8" strokeWidth="2" />
                <rect x="280" y="82" width="44" height="6" rx="2" fill="#FACC15" />
                {/* Sticky Notes */}
                <rect x="26" y="108" width="84" height="62" rx="6" fill="#FEF08A" />
                <line x1="36" y1="124" x2="96" y2="124" stroke="#854D0E" strokeWidth="2.5" />
                <line x1="36" y1="136" x2="88" y2="136" stroke="#A16207" strokeWidth="2" />
                <rect x="272" y="126" width="62" height="54" rx="6" fill="#FBCFE8" />
                <line x1="280" y1="142" x2="322" y2="142" stroke="#9D174D" strokeWidth="2" />
                {/* Colourful Stationery Pens */}
                <rect x="26" y="186" width="84" height="10" rx="5" fill="#258FD0" />
                <rect x="26" y="202" width="72" height="10" rx="5" fill="#10B981" />
                <rect x="26" y="218" width="64" height="10" rx="5" fill="#F59E0B" />
                <circle cx="304" cy="208" r="18" fill="#17314A" stroke="#258FD0" strokeWidth="2" />
                <path d="M297 208 L302 213 L312 202" stroke="#55B9F0" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </section>

        {/* A. EVERYTHING YOU NEED. NOTHING SCATTERED. */}
        <section className="space-y-5">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Everything you need. Nothing scattered.
            </h2>
            <p className="text-sm text-[#AFC2D4] max-w-2xl mx-auto">
              Purpose-built tools for every stage of UPSC Civil Services preparation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="bg-[#17314A] border border-[#29425B] rounded-2xl p-5 space-y-2.5 hover:border-[#55B9F0]/60 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#11253A] border border-[#29425B] text-[#55B9F0] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-white">{card.title}</h3>
                  <p className="text-xs text-[#AFC2D4] leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* B. WHY NOTUTORR NOTEBOOK? */}
        <section className="bg-[#11253A] border border-[#29425B] rounded-3xl p-6 sm:p-8 space-y-6">
          <h2 className="text-xl sm:text-2xl font-black text-white">Why Notutorr Notebook?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Layers, title: 'Everything in one place', text: 'Replace scattered folders, PDFs, bookmarks and paper notebooks.' },
              { icon: Zap, title: 'Organised your way', text: 'Start with UPSC GS 1–4 structure or build unlimited custom subjects.' },
              { icon: Link2, title: 'Your preparation, connected', text: 'Link one document across Geography, Environment, Economy & IR.' },
              { icon: CheckCircle2, title: 'Built for continuous learning', text: 'Revision markers, version history, answer tracking & search.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-[#17314A] border border-[#29425B] rounded-2xl p-4 space-y-2">
                  <Icon className="w-5 h-5 text-[#55B9F0]" />
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-[#AFC2D4] leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* C. FINAL CTA */}
        <section className="text-center bg-gradient-to-r from-[#11253A] via-[#17314A] to-[#11253A] border border-[#29425B] rounded-3xl p-8 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Your preparation deserves a better workspace.
          </h2>
          <button
            type="button"
            onClick={onEnterNotebook}
            className="px-7 py-3.5 rounded-2xl bg-[#258FD0] hover:bg-[#55B9F0] hover:text-[#0B1728] text-white text-sm font-black inline-flex items-center gap-2 shadow-lg transition-all cursor-pointer"
          >
            <span>Start Organising</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      </div>
    </div>
  );
};
