import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Scale, BookOpen, ArrowRight } from 'lucide-react';

interface AiSectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const AiSection: React.FC<AiSectionProps> = ({ onNavigate, onLaunchApp }) => {
  return (
    <section className="py-24 sm:py-32 bg-white border-y border-[#ECEAE3] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: Professor Hoot Mascot & Pedagogical Framing */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-50 border border-violet-200 text-xs font-mono-code font-bold text-[#6D28D9]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>24/7 AI PROFESSOR</span>
            </div>

            <h2 className="font-editorial font-semibold text-3xl sm:text-5xl text-[#0B1728] tracking-tight leading-[1.1]">
              Meet Professor Hoot—trained exclusively on the{' '}
              <span className="text-grad-ai">UPSC rubric.</span>
            </h2>

            <p className="text-base text-[#526072] leading-relaxed">
              Generic AI chatbots hallucinate or write fluffy prose. Notutorr’s AI Professor is conditioned strictly on UPSC CSE syllabus parameters, NCERT foundations, and examiner scoring guidelines.
            </p>

            {/* Mascot Card */}
            <div className="p-4 rounded-2xl bg-[#FCFBF8] border border-[#E7E5DF] flex items-center gap-4">
              <img
                src={getAssetUrl('/assets/website/opt/professor-hoot-hero.webp')}
                alt="Professor Hoot Mascot"
                loading="lazy"
                decoding="async"
                width={96}
                height={96}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-[#E7E5DF] shrink-0 animate-float-slow"
              />
              <div className="space-y-1">
                <div className="font-hand text-xl text-[#6D28D9]">“Ask. Structure. Master.”</div>
                <div className="text-xs sm:text-sm font-bold text-[#0B1728]">
                  Instant Doubt Breakdown & Mains Evaluation
                </div>
                <p className="text-xs text-[#526072]">
                  Flags missing constitutional articles, Supreme Court precedents, and 2nd ARC insights.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#F5F3EE] border border-[#E7E5DF] space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0B1728]">
                  <Scale className="w-4 h-4 text-[#6D28D9]" />
                  <span>Constitutional & Statutory Precision</span>
                </div>
                <p className="text-xs text-[#526072]">
                  Cites exact Article numbers and landmark judgments like Kesavananda Bharati & Puttaswamy.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#F5F3EE] border border-[#E7E5DF] space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0B1728]">
                  <BookOpen className="w-4 h-4 text-[#007F88]" />
                  <span>10 & 15-Mark Answer Architecture</span>
                </div>
                <p className="text-xs text-[#526072]">
                  Structures crisp 30-word introductions, multi-dimensional body dimensions, and forward-looking conclusions.
                </p>
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onLaunchApp}
                className="nt-btn-primary px-6 py-3 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Ask Professor Hoot</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/features#ai-tutor')}
                className="px-5 py-3 rounded-full border border-[#D8D4CB] bg-white hover:bg-[#F5F3EE] text-xs sm:text-sm font-bold text-[#0B1728] cursor-pointer"
              >
                See AI Capabilities
              </button>
            </div>
          </motion.div>

          {/* Right: Clean Light-Editorial Chat Blueprint */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <div className="rounded-3xl border border-[#E7E5DF] bg-[#FCFBF8] shadow-xl p-5 sm:p-8 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#E7E5DF]">
                <div className="flex items-center gap-3">
                  <img
                    src={getAssetUrl('/assets/website/opt/professor-hoot-hero.webp')}
                    alt="Professor Hoot"
                    loading="lazy"
                    decoding="async"
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover border border-[#E7E5DF]"
                  />
                  <div>
                    <div className="text-sm font-bold text-[#0B1728] flex items-center gap-2">
                      <span>Professor Hoot · UPSC Mentor</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>
                    <div className="text-[11px] font-mono-code text-[#64748B]">
                      GS Papers 1–4 · Essay · Ethics · Optional Rubrics
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-violet-50 border border-violet-200 text-[11px] font-mono-code font-bold text-[#6D28D9]">
                  GS-2 Polity
                </span>
              </div>

              <div className="flex justify-end">
                <div className="max-w-md bg-[#0B1728] text-white rounded-2xl rounded-tr-xs px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-sm">
                  “How should I structure an answer comparing the pardoning power of the President (Article 72) and the Governor (Article 161)?”
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[#E7E5DF] space-y-3 text-xs sm:text-sm text-[#334155] leading-relaxed">
                <div className="flex items-center justify-between text-xs font-bold text-[#007F88]">
                  <span>UPSC Answer Blueprint (10 Marks · 150 Words)</span>
                  <span className="font-mono-code text-[11px] text-[#64748B]">Mains Standard</span>
                </div>
                <p>
                  <strong className="text-[#0B1728]">1. Introduction (25 words):</strong> Executive clemency under Articles 72 &amp; 161 acts as a constitutional safeguard against judicial error (<em>Kehar Singh Case</em>).
                </p>
                <div className="p-3.5 rounded-xl bg-[#F5F3EE] border border-[#E7E5DF] space-y-1.5 text-xs">
                  <div className="font-bold text-[#0B1728]">2. Core Comparison Matrix:</div>
                  <ul className="list-disc pl-4 space-y-1 text-[#475569]">
                    <li>
                      <strong>Court-Martial:</strong> President covers armed forces court-martial sentences; Governor has none.
                    </li>
                    <li>
                      <strong>Death Sentence:</strong> President can pardon death penalties; Governor can suspend, remit, or commute, but cannot pardon death sentences.
                    </li>
                    <li>
                      <strong>Scope:</strong> Union executive domain vs. State executive sphere.
                    </li>
                  </ul>
                </div>
                <p className="text-xs">
                  <strong className="text-[#0B1728]">3. Judicial Review &amp; Conclusion:</strong> Cite <em>Epuru Sudhakar (2006)</em>—subject to limited judicial review for arbitrariness, exercised strictly on ministerial advice.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
