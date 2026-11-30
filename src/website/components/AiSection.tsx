import React from 'react';
import { Sparkles, MessageSquare, BookOpen, Scale, ArrowRight, ShieldCheck } from 'lucide-react';

interface AiSectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const AiSection: React.FC<AiSectionProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  return (
    <section className="py-20 lg:py-28 bg-[#0B1728] text-white select-none relative overflow-hidden">
      {/* Subtle Glow Accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#1677F8]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#008C95]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Pedagogical Framing */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#172536] border border-[#293A52] text-xs font-mono text-[#3294FF]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SPECIALIZED MENTORSHIP ENGINE</span>
            </div>

            <h2 className="font-figtree font-extrabold text-3xl sm:text-5xl tracking-tight leading-tight">
              An AI Professor trained exclusively on the civil services syllabus.
            </h2>

            <p className="text-base text-slate-400 font-inter leading-relaxed">
              General AI models hallucinate or write fluffy marketing prose. Notutorr’s AI Professor is conditioned strictly on official UPSC syllabus parameters, standard NCERT foundations, and actual Mains answer scoring guidelines.
            </p>

            <div className="space-y-4 pt-2">
              <div className="p-4 rounded-xl bg-[#141B26] border border-[#293A52] space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Scale className="w-4 h-4 text-[#3294FF]" />
                  <span>Constitutional & Statutory Precision</span>
                </div>
                <p className="text-xs text-slate-400">
                  Instantly provides article numbers, landmark Supreme Court cases (e.g. Kesavananda Bharati, Puttaswamy), and statutory backing.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#141B26] border border-[#293A52] space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <BookOpen className="w-4 h-4 text-[#3294FF]" />
                  <span>Mains Answer Architecture</span>
                </div>
                <p className="text-xs text-slate-400">
                  Breaks any 15-mark question into a crisp 30-word introduction, multi-dimensional body points (political, social, economic, ethical), and a forward-looking conclusion.
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-4">
              <button
                onClick={() => onNavigate('/download')}
                className="px-5 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-blue-500/20"
              >
                <span>Download Notutorr Desktop</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Column: Simulated Chat Conversation Interface */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#293A52] bg-[#141B26] shadow-2xl p-5 sm:p-7 space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#293A52]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#1677F8] flex items-center justify-center text-white font-bold text-sm shadow-xs">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>Professor Hoot · UPSC CSE Mentor</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      Specialization: GS Papers 1–4, Essay & Answer Structuring
                    </div>
                  </div>
                </div>

                <span className="text-[10px] font-mono bg-[#172235] text-[#3294FF] px-2 py-0.5 rounded border border-[#293A52]">
                  Context: GS-2 Polity
                </span>
              </div>

              {/* Aspirant Prompt Bubble */}
              <div className="flex items-start gap-3 justify-end">
                <div className="max-w-md bg-[#1B293D] border border-[#293A52] rounded-2xl rounded-tr-xs p-3.5 text-xs text-white leading-relaxed">
                  "How should I structure an answer comparing the pardoning power of the President (Article 72) with that of the Governor (Article 161)?"
                </div>
              </div>

              {/* AI Professor Response Bubble */}
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-[#1677F8]/20 border border-[#1677F8]/30 flex items-center justify-center shrink-0 text-[#3294FF] text-xs font-bold">
                  AI
                </div>
                <div className="max-w-xl bg-[#101319] border border-[#293A52] rounded-2xl rounded-tl-xs p-4 text-xs text-slate-300 space-y-2.5 leading-relaxed font-inter">
                  <div className="font-bold text-[#00C4D0] flex items-center justify-between">
                    <span>UPSC Answer Blueprint (10 Marks / 150 Words)</span>
                    <span className="text-[10px] font-mono text-slate-500">Mains Standard</span>
                  </div>

                  <p>
                    <strong className="text-white">1. Introduction (25 words):</strong> Define executive clemency under Articles 72 & 161. Note that it is not an act of grace but an executive constitutional safeguard against judicial error (<em>Kehar Singh Case</em>).
                  </p>

                  <div className="p-2.5 rounded-lg bg-[#172235] border border-[#293A52] space-y-1">
                    <div className="font-semibold text-white">2. Core Comparison Matrix:</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-300">
                      <li><strong>Court-Martial:</strong> President alone possesses power regarding armed forces court-martial sentences; Governor has none.</li>
                      <li><strong>Death Sentence:</strong> President can pardon, reprieve, or commute death penalties. Governor can suspend/remit/commute, but cannot pardon death sentences (subject to statutory CrPC provisions).</li>
                      <li><strong>Territorial Scope:</strong> President covers Union laws; Governor is confined to State executive sphere.</li>
                    </ul>
                  </div>

                  <p>
                    <strong className="text-white">3. Judicial Review & Conclusion (25 words):</strong> Cite <em>Epuru Sudhakar (2006)</em>: clemency is subject to limited judicial review on grounds of arbitrariness, mala fide, or non-application of mind. Conclude that both authorities act strictly on ministerial council advice.
                  </p>

                  <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-[#293A52]">
                    <span>✓ Ready to save directly to GS-2 Binder</span>
                    <button
                      onClick={() => onNavigate('/download')}
                      className="text-[#3294FF] hover:underline cursor-pointer font-bold"
                    >
                      Save to Notebook →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
