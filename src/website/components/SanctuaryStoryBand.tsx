import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { motion } from 'motion/react';
import { Compass, Sparkles } from 'lucide-react';
import { INVESTOR_METRICS } from '../data/websiteContent';

export const SanctuaryStoryBand: React.FC = () => {
  return (
    <section className="py-20 sm:py-28 bg-white border-y border-[#ECEAE3] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: Bespoke Sanctuary Watercolor Illustration */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-3xl overflow-hidden border border-[#E7E5DF] shadow-xl bg-[#FAF9F6]">
              <img
                src={getAssetUrl('/assets/website/opt/notutorr-sanctuary.webp')}
                alt="Notutorr Himalayan Academy Study Sanctuary"
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/92 backdrop-blur-md border border-[#E7E5DF] rounded-2xl px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-teal-50 text-[#007F88] flex items-center justify-center shrink-0">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#0B1728]">The Study Sanctuary Thesis</div>
                    <div className="text-[11px] text-[#526072]">Built for 8-hour deep focus, not social feeds</div>
                  </div>
                </div>
                <span className="font-hand text-lg text-[#007F88] hidden sm:inline">Calm by design</span>
              </div>
            </div>
          </motion.div>

          {/* Right: Vision & Investor Metrics */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5F3EE] border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#007F88]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>VISION & ARCHITECTURE</span>
            </div>

            <h2 className="font-editorial font-semibold text-3xl sm:text-5xl text-[#0B1728] tracking-tight leading-[1.1]">
              Replacing fragmented EdTech clutter with{' '}
              <span className="text-grad-sovereign">one scholar OS.</span>
            </h2>

            <p className="text-base sm:text-lg text-[#526072] leading-relaxed">
              Every year, over a million civil services aspirants juggle 15 browser tabs, bloated Telegram PDFs, and overpriced coaching bundles. Notutorr consolidates the entire 12–18 month UPSC journey into a lightweight, offline-first software ecosystem—delivering institutional rigor at ₹0 to ₹999/month.
            </p>

            {/* 4 Verified Architecture & Investor Metrics */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              {INVESTOR_METRICS.map((m, idx) => (
                <div
                  key={idx}
                  className="p-4 sm:p-5 rounded-2xl bg-[#FCFBF8] border border-[#E7E5DF] hover:border-[#CFCBC2] transition-colors"
                >
                  <div className={`font-display font-extrabold text-2xl sm:text-3xl ${m.accent}`}>
                    {m.value}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-[#0B1728] mt-1">{m.label}</div>
                  <div className="text-[11px] text-[#526072] mt-1 leading-snug">{m.detail}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
