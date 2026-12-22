import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { motion } from 'motion/react';
import { Compass, Laptop, Sparkles, Shield } from 'lucide-react';
import { INVESTOR_METRICS } from '../data/websiteContent';

export const CompanyStorySection: React.FC = () => {
  return (
    <section className="py-16 sm:py-24 bg-[#FCFBF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Top Vision + Himalayan Sanctuary Artwork */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden border border-[#E7E5DF] shadow-md bg-white">
              <img
                src={getAssetUrl('/assets/website/opt/notutorr-sanctuary.webp')}
                alt="Notutorr Study Environment"
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md border border-[#E7E5DF] rounded-xl px-4 py-3 flex items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-teal-50 text-[#007F88] flex items-center justify-center shrink-0">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#0B1728]">Designed for Deep Focus</div>
                    <div className="text-[11px] text-[#526072]">Built for 8-hour study days without clutter</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs font-mono-code font-bold uppercase tracking-wider text-[#007F88]">
              Our Approach
            </div>

            <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-5xl text-[#0B1728] tracking-tight leading-[1.12]">
              Why we built desktop software instead of another noisy website.
            </h2>

            <p className="text-base text-[#526072] leading-relaxed">
              Every year, lakhs of civil services aspirants juggle browser tabs, cluttered Telegram PDFs, and ad-heavy video apps. Pairing an offline-first desktop app with Web Study Space gives you a fast, reliable desk that stays focused on revision.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-1">
              {INVESTOR_METRICS.map((m, idx) => (
                <div
                  key={idx}
                  className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E7E5DF] shadow-xs"
                >
                  <div className={`font-display font-extrabold text-2xl sm:text-3xl ${m.accent}`}>
                    {m.value}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-[#0B1728] mt-1">{m.label}</div>
                  <div className="text-[11px] text-[#526072] mt-1 leading-snug">{m.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3 Core Architectural Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: <Laptop className="w-5 h-5 text-[#1677F8]" />,
              title: 'Fast Desktop Workspace',
              desc: 'Opens in under 1.2 seconds offline—no ad-tech, no popups, and no browser tab overload.',
            },
            {
              icon: <Sparkles className="w-5 h-5 text-[#6D28D9]" />,
              title: 'UPSC-Conditioned AI',
              desc: 'Trained to structure 10/15-mark Mains answers around constitutional articles and standard texts.',
            },
            {
              icon: <Shield className="w-5 h-5 text-[#007F88]" />,
              title: 'Your Notes Stay Local',
              desc: 'Local SQLite and Markdown storage keeps your notes fast, private, and exportable anytime.',
            },
          ].map((card, i) => (
            <div
              key={i}
              className="p-6 rounded-2xl bg-white border border-[#E7E5DF] shadow-xs space-y-3"
            >
              <div className="w-11 h-11 rounded-xl bg-[#F5F3EE] border border-[#E7E5DF] flex items-center justify-center">
                {card.icon}
              </div>
              <h3 className="font-display font-bold text-lg text-[#0B1728]">{card.title}</h3>
              <p className="text-xs sm:text-sm text-[#526072] leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
