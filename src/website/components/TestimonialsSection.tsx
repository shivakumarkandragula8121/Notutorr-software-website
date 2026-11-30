import React from 'react';
import { getAssetUrl } from '../utils/assetUrl';
import { STUDENT_TESTIMONIALS } from '../data/websiteContent';
import { Star, ShieldCheck, MapPin, BookOpen, Quote } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  return (
    <section className="py-24 bg-[#080C13] border-t border-[#1F2C3F] relative overflow-hidden">
      {/* Background radial accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[#008C95]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#008C95]/10 border border-[#008C95]/30 text-[#38BDF8] text-xs font-semibold tracking-wider uppercase mb-5">
            <Quote className="w-3.5 h-3.5" />
            Candidate Experiences
          </div>
          <h2 className="text-3xl md:text-5xl font-bold font-figtree text-[#F4F7FC] tracking-tight leading-tight mb-5">
            Trusted by serious aspirants across India.
          </h2>
          <p className="text-lg text-[#A6B1C2] leading-relaxed">
            Every aspirant has a different journey. Notutorr brings together intelligent learning, expert mentorship and personalised guidance to help serious civil services aspirants prepare with clarity, confidence and consistency.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STUDENT_TESTIMONIALS.map((t, idx) => (
            <div
              key={idx}
              className="bg-[#101319] border border-[#1F2C3F] hover:border-[#008C95]/50 transition-all duration-300 rounded-2xl p-7 flex flex-col justify-between shadow-xl group hover:-translate-y-1"
            >
              <div>
                {/* 5-star rating */}
                <div className="flex items-center gap-1 mb-5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                <p className="text-[#F4F7FC] text-sm md:text-base leading-relaxed italic mb-6">
                  "{t.quote}"
                </p>
              </div>

              <div className="pt-5 border-t border-[#1F2C3F]">
                <div className="flex items-center gap-3.5">
                  <img
                    src={getAssetUrl(t.avatar)}
                    alt={t.name}
                    className="w-11 h-11 rounded-full object-cover border border-[#008C95]/40"
                  />
                  <div>
                    <h4 className="text-sm font-semibold text-[#F4F7FC]">{t.name}</h4>
                    <p className="text-xs text-[#A6B1C2] flex items-center gap-1.5 mt-0.5">
                      <BookOpen className="w-3 h-3 text-[#008C95]" />
                      {t.attempt} · {t.optional}
                    </p>
                    <p className="text-[11px] text-[#778397] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-2.5 h-2.5" />
                      {t.location}
                    </p>
                  </div>
                </div>

                <div className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#008C95]/10 text-[#38BDF8] text-[11px] font-medium border border-[#008C95]/20">
                  <ShieldCheck className="w-3 h-3 text-[#008C95]" />
                  {t.verifiedBadge}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Aggregate trust metric */}
        <div className="mt-16 p-6 rounded-2xl bg-[#141B26] border border-[#1F2C3F] max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#008C95]/20 flex items-center justify-center text-[#38BDF8]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#F4F7FC]">National Aspirant Directory Standing</p>
              <p className="text-xs text-[#A6B1C2]">Over 14,200 verified candidates actively track syllabus completion daily on desktop.</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div>
              <div className="text-2xl font-bold font-figtree text-[#38BDF8]">99.4%</div>
              <div className="text-[11px] text-[#778397]">Focus Retention</div>
            </div>
            <div className="h-8 w-px bg-[#1F2C3F]" />
            <div>
              <div className="text-2xl font-bold font-figtree text-[#1677F8]">1.2M+</div>
              <div className="text-[11px] text-[#778397]">Notes Authored</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
