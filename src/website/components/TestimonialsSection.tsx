import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { motion } from 'motion/react';
import { Quote, Users } from 'lucide-react';
import { STUDENT_TESTIMONIALS } from '../data/websiteContent';

export const TestimonialsSection: React.FC = () => {
  return (
    <section className="py-16 sm:py-24 bg-[#FCFBF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12 space-y-3">
          <div className="text-xs font-mono-code font-bold uppercase tracking-wider text-[#1677F8]">
            Early Cohort Notes
          </div>
          <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-5xl text-[#0B1728] tracking-tight">
            How aspirants use Notutorr daily.
          </h2>
          <p className="text-base text-[#526072]">
            From working professionals squeezing in morning hours to full-time aspirants in Old Rajinder Nagar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STUDENT_TESTIMONIALS.map((t, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white border border-[#E7E5DF] p-6 flex flex-col justify-between gap-6 shadow-xs"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Quote className="w-6 h-6 text-[#007F88]/40" />
                  <span className="px-2.5 py-1 rounded-full bg-[#F5F3EE] border border-[#E7E5DF] text-[10px] font-mono-code font-semibold text-[#526072]">
                    {t.verifiedBadge}
                  </span>
                </div>
                <p className="text-sm text-[#334155] leading-relaxed">“{t.quote}”</p>
              </div>

              <div className="pt-4 border-t border-[#ECEAE3] flex items-center gap-3.5">
                <img
                  src={getAssetUrl(t.avatar)}
                  alt={t.name}
                  loading="lazy"
                  decoding="async"
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-full object-cover border border-[#E7E5DF] shrink-0"
                />
                <div>
                  <div className="font-display font-bold text-sm text-[#0B1728]">{t.name}</div>
                  <div className="text-xs text-[#007F88] font-semibold">{t.attempt}</div>
                  <div className="text-[11px] text-[#64748B]">
                    {t.optional} · {t.location}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
