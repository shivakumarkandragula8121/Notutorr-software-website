import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { HelpCircle, Book, LifeBuoy, Keyboard, Mail, MessageSquare, Terminal, ArrowRight } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const HelpPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  const hotkeys = [
    { key: 'Ctrl + K  /  ⌘ + K', action: 'Global Quick Search (Notes, PYQs, Topics)' },
    { key: '/', action: 'Trigger Slash Command Menu in Notebook' },
    { key: 'Ctrl + B  /  ⌘ + B', action: 'Toggle Sidebar Collapse' },
    { key: 'Ctrl + Enter', action: 'Submit Answer / Run Evaluation' },
    { key: 'Esc', action: 'Close Modal / Exit Fullscreen Focus' },
  ];

  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC]">
      <WebsiteNavbar onNavigate={onNavigate} />

      <section className="pt-36 pb-20 bg-gradient-to-b from-[#141B26] to-[#101319] border-b border-[#1F2C3F]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#008C95]/10 border border-[#008C95]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-6">
            <LifeBuoy className="w-3.5 h-3.5" />
            Support & Help Desk
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold font-figtree tracking-tight leading-tight mb-6">
            How can we help your preparation?
          </h1>
          <p className="text-lg text-[#A6B1C2] max-w-2xl mx-auto leading-relaxed">
            Find setup guides, troubleshooting steps, keyboard shortcuts, and direct channels to our academic support desk.
          </p>
        </div>
      </section>

      {/* Quick Access Grid */}
      <section className="py-20 max-w-6xl mx-auto px-6 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-[#141B26] border border-[#1F2C3F] flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#1677F8]/20 text-[#38BDF8] flex items-center justify-center mb-5">
                <Book className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold font-figtree text-[#F4F7FC] mb-2">Installation Guide</h3>
              <p className="text-xs text-[#A6B1C2] leading-relaxed mb-6">
                Step-by-step walkthroughs for installing and updating Notutorr on Windows 10/11 and macOS.
              </p>
            </div>
            <button
              onClick={() => onNavigate ? onNavigate('/installation-guide') : (window.location.href = '/installation-guide')}
              className="text-xs font-semibold text-[#1677F8] hover:text-[#3294FF] inline-flex items-center gap-1.5"
            >
              Read Guide <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-8 rounded-2xl bg-[#141B26] border border-[#1F2C3F] flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#008C95]/20 text-[#38BDF8] flex items-center justify-center mb-5">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold font-figtree text-[#F4F7FC] mb-2">Frequently Asked Questions</h3>
              <p className="text-xs text-[#A6B1C2] leading-relaxed mb-6">
                Answers regarding offline access, subscription billing, model answers, and syllabus tracking.
              </p>
            </div>
            <button
              onClick={() => onNavigate ? onNavigate('/faq') : (window.location.href = '/faq')}
              className="text-xs font-semibold text-[#008C95] hover:text-[#00A3AD] inline-flex items-center gap-1.5"
            >
              Browse FAQs <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-8 rounded-2xl bg-[#141B26] border border-[#1F2C3F] flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#F59E0B]/20 text-[#F59E0B] flex items-center justify-center mb-5">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold font-figtree text-[#F4F7FC] mb-2">Contact Support Desk</h3>
              <p className="text-xs text-[#A6B1C2] leading-relaxed mb-6">
                Direct inquiry portal for academic grievances, technical bugs, or institutional academy demos.
              </p>
            </div>
            <button
              onClick={() => onNavigate ? onNavigate('/contact') : (window.location.href = '/contact')}
              className="text-xs font-semibold text-[#F59E0B] hover:text-amber-300 inline-flex items-center gap-1.5"
            >
              Open Ticket <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Keyboard Shortcuts Reference */}
        <div className="p-8 md:p-12 rounded-2xl bg-[#141B26] border border-[#1F2C3F]">
          <div className="flex items-center gap-3 mb-6">
            <Keyboard className="w-6 h-6 text-[#38BDF8]" />
            <h2 className="text-xl md:text-2xl font-bold font-figtree text-[#F4F7FC]">
              Essential Keyboard Shortcuts
            </h2>
          </div>
          <p className="text-xs md:text-sm text-[#A6B1C2] mb-8">
            Navigate the entire Notutorr workspace without leaving your keyboard.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hotkeys.map((h, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#101319] border border-[#1F2C3F] flex items-center justify-between"
              >
                <span className="text-xs text-[#CBD5E1]">{h.action}</span>
                <kbd className="px-2.5 py-1 rounded-md bg-[#1F2C3F] text-[#F4F7FC] text-[11px] font-mono border border-[#2A3E5C]">
                  {h.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
