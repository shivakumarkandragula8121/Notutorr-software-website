import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { OsDownloadButton } from '../components/OsDownloadButton';
import { INVESTOR_METRICS } from '../data/websiteContent';
import { Compass, Target, Shield, Award, ArrowRight } from 'lucide-react';

interface SubpageProps {
  onNavigate?: (path: string) => void;
}

export const CompanyPage: React.FC<SubpageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="min-h-screen notutorr-site">
      <WebsiteNavbar currentPath="/company" onNavigate={onNavigate} />

      <section className="pt-16 pb-20 bg-[#FCFBF8] border-b border-[#ECEAE3] aura-ivory-sky">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#007F88]">
            <Compass className="w-3.5 h-3.5" />
            <span>VISION &amp; INVESTOR THESIS</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-[#0B1728] tracking-tight leading-[1.08]">
            Building software that honors the{' '}
            <span className="text-grad-sovereign">dignity of scholarship.</span>
          </h1>
          <p className="text-base sm:text-xl text-[#526072] leading-relaxed">
            Notutorr was founded on one conviction: technology for civil services preparation should cultivate quiet, sustained mastery—never addictive algorithmic consumption.
          </p>
        </div>
      </section>

      <section className="py-20 max-w-5xl mx-auto px-6 space-y-16">
        <div className="rounded-3xl overflow-hidden border border-[#E7E5DF] shadow-lg bg-white">
          <img
            src={getAssetUrl('/assets/website/opt/notutorr-sanctuary.webp')}
            alt="Notutorr Scholar Sanctuary"
            loading="lazy"
            decoding="async"
            className="w-full h-auto object-cover max-h-[380px]"
          />
        </div>

        <div className="space-y-6 text-base sm:text-lg text-[#334155] leading-relaxed">
          <p className="font-editorial text-2xl sm:text-3xl text-[#0B1728] leading-snug">
            Across India, over a million young scholars dedicate crucial years to UPSC and State Civil Services—preparing to become district magistrates, diplomats, and public administrators.
          </p>
          <p>
            Their preparation demands sustained cognitive depth: analyzing constitutional balance, macroeconomic cycles, and ethical governance. Yet existing EdTech apps mirror ad-driven consumer feeds—notification traps, fragmented PDFs, and steep coaching fees.
          </p>
          <p>
            Notutorr replaces six scattered tools with one local-first Study Operating System. By shifting everyday storage to the aspirant’s own device while delivering targeted AI evaluation, we achieve crisp offline reliability for students and capital-efficient SaaS economics for scale.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {INVESTOR_METRICS.map((m, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-white border border-[#E7E5DF] shadow-xs">
              <div className={`font-display font-extrabold text-2xl sm:text-3xl ${m.accent}`}>
                {m.value}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#0B1728] mt-1">{m.label}</div>
              <div className="text-[11px] text-[#526072] mt-1">{m.detail}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: <Target className="w-6 h-6 text-[#1677F8]" />,
              title: 'Cognitive Quiet',
              desc: 'Zero ads, zero auto-playing feeds, zero dopamine loops. The UI recedes so your syllabus takes center stage.',
            },
            {
              icon: <Shield className="w-6 h-6 text-[#007F88]" />,
              title: 'Data Sovereignty',
              desc: 'Notes, test diagnostics, and personal journals live locally in open Markdown/SQLite formats owned by the scholar.',
            },
            {
              icon: <Award className="w-6 h-6 text-[#E87722]" />,
              title: 'Academic Integrity',
              desc: 'Every question, model answer, and AI rubric is anchored to constitutional texts, SC cases, and UPSC standards.',
            },
          ].map((val, idx) => (
            <div key={idx} className="nt-card p-7 space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#F5F3EE] border border-[#E7E5DF] flex items-center justify-center">
                {val.icon}
              </div>
              <h3 className="font-display font-bold text-lg text-[#0B1728]">{val.title}</h3>
              <p className="text-xs sm:text-sm text-[#526072] leading-relaxed">{val.desc}</p>
            </div>
          ))}
        </div>

        <div className="p-8 sm:p-10 rounded-3xl bg-[#F5F3EE] border border-[#E7E5DF] space-y-4">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1728]">
            Engineered in Visakhapatnam, Andhra Pradesh for scholars across Bharat.
          </h2>
          <p className="text-sm sm:text-base text-[#526072] leading-relaxed">
            Built by software engineers, educators, and civil service mentors empowering India’s next generation of public leaders—supporting UPSC CSE alongside regional state civil services (APPSC &amp; TGPSC).
          </p>
          <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-[#E7E5DF] text-xs font-semibold text-[#334155]">
            <span>Release: v2.5.0</span>
            <span>HQ: Visakhapatnam, Andhra Pradesh, India</span>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="text-[#1677F8] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Investor &amp; Institutional Enquiries</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white border-t border-[#ECEAE3] text-center">
        <div className="max-w-4xl mx-auto px-6 space-y-5">
          <h2 className="font-editorial text-3xl font-semibold text-[#0B1728]">
            Experience Notutorr Study Space today.
          </h2>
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
