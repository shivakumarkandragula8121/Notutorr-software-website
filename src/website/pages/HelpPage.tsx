import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { HelpCircle, Book, LifeBuoy, Mail, ArrowRight } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const HelpPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/help" onNavigate={onNavigate} />

      <section className="pt-16 pb-16 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#007F88]">
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>SUPPORT &amp; HELP DESK</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728]">
            How can we help your preparation?
          </h1>
          <p className="text-base sm:text-lg text-[#526072] max-w-2xl mx-auto">
            Setup manuals, FAQs, and direct support channels.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: <Book className="w-5 h-5 text-[#1677F8]" />,
              title: 'Installation Guide',
              desc: 'Step-by-step setup and checksum verification for Windows & macOS.',
              cta: 'Read Guide',
              path: '/installation-guide',
            },
            {
              icon: <HelpCircle className="w-5 h-5 text-[#007F88]" />,
              title: 'Frequently Asked Questions',
              desc: 'Answers on offline storage, 14-day refunds, and syllabus coverage.',
              cta: 'Browse FAQs',
              path: '/faq',
            },
            {
              icon: <Mail className="w-5 h-5 text-[#E87722]" />,
              title: 'Contact Support Desk',
              desc: 'Reach our Visakhapatnam team for technical help or academy demos.',
              cta: 'Open Enquiry',
              path: '/contact',
            },
          ].map((card, i) => (
            <div key={i} className="nt-card p-7 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#F5F3EE] border border-[#E7E5DF] flex items-center justify-center">
                  {card.icon}
                </div>
                <h3 className="font-display font-bold text-lg text-[#0B1728]">{card.title}</h3>
                <p className="text-xs sm:text-sm text-[#526072] leading-relaxed">{card.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(card.path)}
                className="text-xs font-bold text-[#1677F8] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{card.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
