import { getAssetUrl } from '../utils/assetUrl';
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Zap,
  Newspaper,
  RotateCcw,
  ShieldCheck,
  Laptop,
} from 'lucide-react';
import { OsDownloadButton } from './OsDownloadButton';
import { PLAYGROUND_AI_PROMPTS, PLAYGROUND_MCQ } from '../data/websiteContent';

interface HeroSectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

const ROTATING_PILLS = [
  '19 Subject Classrooms · 4,500+ PYQs · 24/7 AI Professor',
  'Offline-First Desktop Study OS for Windows & macOS',
  'Built for UPSC CSE, APPSC & TGPSC Civil Services Scholars',
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate, onLaunchApp }) => {
  const [pillIdx, setPillIdx] = useState(0);
  const [playgroundTab, setPlaygroundTab] = useState<'ai' | 'mcq' | 'notebook' | 'news'>('ai');
  const [selectedPromptId, setSelectedPromptId] = useState<string>(PLAYGROUND_AI_PROMPTS[0].id);
  const [savedToNote, setSavedToNote] = useState(false);

  const [selectedMcqOpt, setSelectedMcqOpt] = useState<string | null>(null);
  const [notebookBlocks, setNotebookBlocks] = useState({
    articleCallout: true,
    caseLawBox: true,
    pyqChecklist: false,
  });
  const [newsLang, setNewsLang] = useState<'EN' | 'HI' | 'TE'>('EN');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPillIdx((prev) => (prev + 1) % ROTATING_PILLS.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, []);

  const activePrompt =
    PLAYGROUND_AI_PROMPTS.find((p) => p.id === selectedPromptId) || PLAYGROUND_AI_PROMPTS[0];

  const newsSample = {
    EN: {
      source: 'The Hindu · GS-2 Polity & Governance',
      title: '16th Finance Commission Terms of Reference & Fiscal Federalism',
      summary:
        'Examines vertical devolution balance (41% benchmark), disaster risk financing under Art. 280, and performance incentives for State urban local bodies.',
    },
    HI: {
      source: 'द हिंदू · GS-2 राजव्यवस्था एवं शासन',
      title: '16वें वित्त आयोग की संदर्भ शर्तें एवं राजकोषीय संघवाद',
      summary:
        'अनुच्छेद 280 के तहत ऊर्ध्वाधर कर-हस्तांतरण (41% मानदंड), आपदा जोखिम वित्तपोषण और शहरी स्थानीय निकायों के लिए प्रदर्शन प्रोत्साहन का विश्लेषण।',
    },
    TE: {
      source: 'ది హిందూ · GS-2 పాలిటీ & గవర్నెన్స్',
      title: '16వ ఆర్థిక సంఘం నిబంధనలు & ఆర్థిక సమాఖ్యవాదం',
      summary:
        'ఆర్టికల్ 280 ప్రకారం పన్నుల పంపిణీ (41% ప్రమాణం), విపత్తు నిధుల కేటాయింపు మరియు పట్టణ స్థానిక సంస్థల పనితీరు ప్రోత్సాహకాల విశ్లేషణ.',
    },
  }[newsLang];

  return (
    <section className="relative overflow-hidden bg-[#FCFBF8] pt-12 pb-20 sm:pt-16 sm:pb-28 aura-ivory-sky">
      {/* Subtle Paper Architecture Grid */}
      <div className="absolute inset-0 bg-paper-grid opacity-60 pointer-events-none" />

      {/* Bespoke Indian Civic Heritage Panorama Artwork anchored smoothly at Hero base */}
      <div className="absolute inset-x-0 bottom-0 h-[360px] sm:h-[440px] pointer-events-none select-none overflow-hidden">
        <img
          src={getAssetUrl('/assets/website/opt/hero-upsc-campus.webp')}
          alt="Indian Constitutional Heritage Architecture"
          loading="eager"
          decoding="async"
          className="w-full h-full object-cover object-bottom opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FCFBF8] via-[#FCFBF8]/65 to-[#FCFBF8]/90" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Editorial Headline Block */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto text-center space-y-6"
        >
          {/* Static, Grounded Eyebrow Label */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-[#E7E5DF] text-[11px] sm:text-xs font-semibold text-[#334155]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
            <span>UPSC CSE · APPSC · TGPSC Desktop &amp; Web Workspace</span>
          </div>

          {/* Editorial Serif + Clean Focal Accent Hero H1 */}
          <h1 className="font-editorial font-semibold text-4xl sm:text-6xl lg:text-[66px] text-[#0B1728] tracking-[-0.025em] leading-[1.06]">
            A quiet workspace <br className="hidden sm:inline" />
            built to <span className="text-grad-sovereign italic pr-1">clear UPSC.</span>
          </h1>

          {/* Clear Subheadline */}
          <p className="text-base sm:text-lg text-[#526072] max-w-2xl mx-auto leading-relaxed font-normal">
            Keep your GS 1–4 notes, 15-year PYQs, daily current affairs, mock tests, and AI answer feedback in one offline-ready app—without browser tabs or social feeds.
          </p>

          {/* Dual Conversion CTAs */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onLaunchApp}
              className="nt-btn-teal px-7 py-3.5 text-sm sm:text-base font-bold inline-flex items-center gap-2.5 cursor-pointer"
            >
              <span>Open Web Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <OsDownloadButton size="lg" variant="outline" onNavigate={onNavigate} />
          </div>

          {/* Trust & Platform Row */}
          <div className="pt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-[#526072]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#007F88]" />
              <span>Works Offline</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Laptop className="w-4 h-4 text-[#1677F8]" />
              <span>Web, Windows &amp; macOS</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#D97706]" />
              <span>No Ads or Feeds</span>
            </span>
          </div>
        </motion.div>

        {/* Interactive Above-the-Fold Product Playground */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 sm:mt-16 max-w-5xl mx-auto relative"
        >
          {/* Handwritten Mentor Cue */}
          <div className="hidden md:flex items-center gap-1.5 justify-end mb-2 pr-4 font-hand text-xl text-[#007F88]">
            <span>Try an interactive UPSC workflow below — no signup needed ↓</span>
          </div>

          <div className="nt-card bg-white/95 backdrop-blur-md p-4 sm:p-6 lg:p-8 relative overflow-hidden">
            {/* Soft Ambient Gradient Accent Strip */}
            <div className="h-1 w-full bg-gradient-to-r from-[#008C95] via-[#1677F8] to-[#E87722] rounded-full mb-5 opacity-85" />

            {/* 4-Mode Interactive Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#ECEAE3]">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  {
                    id: 'ai' as const,
                    label: '24/7 AI Professor',
                    icon: <Sparkles className="w-3.5 h-3.5" />,
                    activeCls: 'bg-[#6D28D9] !text-white shadow-sm',
                  },
                  {
                    id: 'mcq' as const,
                    label: 'Prelims PYQ Sprint',
                    icon: <Zap className="w-3.5 h-3.5" />,
                    activeCls: 'bg-[#047857] !text-white shadow-sm',
                  },
                  {
                    id: 'notebook' as const,
                    label: 'Smart Notebook',
                    icon: <BookOpen className="w-3.5 h-3.5" />,
                    activeCls: 'bg-[#1677F8] !text-white shadow-sm',
                  },
                  {
                    id: 'news' as const,
                    label: 'Daily Current Affairs',
                    icon: <Newspaper className="w-3.5 h-3.5" />,
                    activeCls: 'bg-[#BE123C] !text-white shadow-sm',
                  },
                ].map((tab) => {
                  const isActive = playgroundTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPlaygroundTab(tab.id)}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? tab.activeCls
                          : 'bg-[#F5F3EE] !text-[#334155] hover:bg-[#ECEAE3]'
                      }`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-[11px] font-mono-code text-[#64748B] hidden sm:inline">
                LIVE PREVIEW · NOTUTORR v2.5.0
              </span>
            </div>

            {/* Tab Views */}
            <div className="pt-6">
              <AnimatePresence mode="wait">
                {playgroundTab === 'ai' && (
                  <motion.div
                    key="ai"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    {/* 1-Click Preset Chips */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono-code font-semibold text-[#64748B] uppercase mr-1">
                        Tap a Mains prompt:
                      </span>
                      {PLAYGROUND_AI_PROMPTS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSelectedPromptId(item.id);
                            setSavedToNote(false);
                          }}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                            selectedPromptId === item.id
                              ? 'bg-violet-50 border-violet-300 text-[#6D28D9]'
                              : 'bg-white border-[#E7E5DF] text-[#526072] hover:border-[#CFCBC2]'
                          }`}
                        >
                          {item.chip}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                      {/* Question & Score Card */}
                      <div className="lg:col-span-5 p-5 rounded-2xl bg-[#F5F3EE] border border-[#E7E5DF] space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-1 rounded-full bg-white border border-[#E7E5DF] text-[11px] font-mono-code font-semibold text-[#6D28D9]">
                            {activePrompt.subject}
                          </span>
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                            {activePrompt.score}
                          </span>
                        </div>
                        <p className="font-editorial text-lg font-medium text-[#0B1728] leading-snug">
                          “{activePrompt.question}”
                        </p>
                        {/* Score Gauge */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px] font-semibold text-[#526072]">
                            <span>UPSC Rubric Alignment</span>
                            <span className="text-[#0B1728]">{activePrompt.scoreLabel}</span>
                          </div>
                          <div className="h-2 rounded-full bg-white border border-[#E7E5DF] overflow-hidden">
                            <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[#F59E0B] via-[#10B981] to-[#007F88]" />
                          </div>
                        </div>
                      </div>

                      {/* Professor Hoot Structured Output */}
                      <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-[#E7E5DF] space-y-3 text-xs sm:text-sm text-[#334155]">
                        <div className="flex items-center justify-between border-b border-[#F1EFE9] pb-2.5">
                          <div className="flex items-center gap-2 font-bold text-[#0B1728]">
                            <img
                              src={getAssetUrl('/assets/website/opt/professor-hoot-hero.webp')}
                              alt="Professor Hoot"
                              width={28}
                              height={28}
                              className="w-7 h-7 rounded-full object-cover border border-[#E7E5DF]"
                            />
                            <span>Professor Hoot · Model Blueprint</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSavedToNote(!savedToNote)}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                              savedToNote
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-[#F5F3EE] text-[#0B1728] hover:bg-[#ECEAE3]'
                            }`}
                          >
                            {savedToNote ? '✓ Saved to GS Binder' : 'Save to Notebook →'}
                          </button>
                        </div>

                        <p className="leading-relaxed">
                          <strong className="text-[#0B1728]">Introduction:</strong> {activePrompt.intro}
                        </p>
                        <ul className="space-y-1.5 list-disc pl-4 text-xs text-[#475569]">
                          {activePrompt.points.map((pt, i) => (
                            <li key={i}>{pt}</li>
                          ))}
                        </ul>
                        <div className="p-3 rounded-xl bg-amber-50/90 border border-amber-200/80 text-xs text-amber-950 font-medium">
                          {activePrompt.trap}
                        </div>
                        <p className="text-xs leading-relaxed">
                          <strong className="text-[#0B1728]">Way Forward:</strong> {activePrompt.conclusion}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {playgroundTab === 'mcq' && (
                  <motion.div
                    key="mcq"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                  >
                    <div className="lg:col-span-7 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-mono-code font-bold text-[#047857]">
                          {PLAYGROUND_MCQ.tag}
                        </span>
                        {selectedMcqOpt && (
                          <button
                            type="button"
                            onClick={() => setSelectedMcqOpt(null)}
                            className="text-xs font-semibold text-[#526072] hover:text-[#0B1728] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset</span>
                          </button>
                        )}
                      </div>

                      <h3 className="font-editorial text-xl sm:text-2xl font-medium text-[#0B1728] leading-snug">
                        {PLAYGROUND_MCQ.question}
                      </h3>

                      <div className="space-y-2.5">
                        {PLAYGROUND_MCQ.options.map((opt) => {
                          const isPicked = selectedMcqOpt === opt.id;
                          const revealed = selectedMcqOpt !== null;
                          const borderCls = !revealed
                            ? 'border-[#E7E5DF] hover:border-[#047857] bg-white'
                            : opt.isCorrect
                            ? 'border-emerald-400 bg-emerald-50/70'
                            : isPicked
                            ? 'border-rose-300 bg-rose-50/60'
                            : 'border-[#E7E5DF] bg-[#FAF9F6]';

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSelectedMcqOpt(opt.id)}
                              className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${borderCls}`}
                            >
                              {revealed && (
                                <div
                                  className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                                    opt.isCorrect ? 'bg-emerald-200/40' : 'bg-slate-200/35'
                                  }`}
                                  style={{ width: `${opt.pct}%` }}
                                />
                              )}
                              <div className="relative flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-[#0B1728]">
                                <span>
                                  <span className="font-mono-code mr-2 text-[#64748B]">{opt.id}.</span>
                                  {opt.label}
                                </span>
                                {revealed && (
                                  <span className="font-mono-code text-xs font-bold text-[#334155]">
                                    {opt.pct}%
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="lg:col-span-5 space-y-3">
                      {!selectedMcqOpt ? (
                        <div className="p-6 rounded-2xl bg-[#F5F3EE] border border-dashed border-[#D8D4CB] text-center space-y-2">
                          <div className="font-hand text-2xl text-[#047857]">Tap an option on the left!</div>
                          <p className="text-xs text-[#526072]">
                            See instant OMR negative-marking scoring (`+2.0 / -0.66`), Common Trap analysis, and a Memory Hook.
                          </p>
                        </div>
                      ) : (
                        <>
                          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1">
                            <div className="font-bold">
                              {selectedMcqOpt === 'D' ? '✓ +2.00 Marks · Spot on!' : '✗ -0.66 Negative Marking'}
                            </div>
                            <p className="leading-relaxed">{PLAYGROUND_MCQ.explanation}</p>
                          </div>
                          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                            {PLAYGROUND_MCQ.trap}
                          </div>
                          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-950">
                            {PLAYGROUND_MCQ.hook}
                          </div>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}

                {playgroundTab === 'notebook' && (
                  <motion.div
                    key="notebook"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                  >
                    <div className="lg:col-span-4 space-y-3">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#64748B] font-mono-code">
                        Toggle /slash Blocks
                      </div>
                      {[
                        { key: 'articleCallout' as const, label: '/article — Constitutional Box' },
                        { key: 'caseLawBox' as const, label: '/case — Landmark SC Precedent' },
                        { key: 'pyqChecklist' as const, label: '/pyq — Linked 2024 Revision' },
                      ].map((blk) => (
                        <button
                          key={blk.key}
                          type="button"
                          onClick={() =>
                            setNotebookBlocks((prev) => ({ ...prev, [blk.key]: !prev[blk.key] }))
                          }
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-mono-code font-semibold flex items-center justify-between cursor-pointer transition-all ${
                            notebookBlocks[blk.key]
                              ? 'bg-blue-50 border-blue-300 text-[#1677F8]'
                              : 'bg-[#F5F3EE] border-[#E7E5DF] text-[#526072]'
                          }`}
                        >
                          <span>{blk.label}</span>
                          <span>{notebookBlocks[blk.key] ? 'ON' : 'OFF'}</span>
                        </button>
                      ))}
                    </div>

                    <div className="lg:col-span-8 p-5 rounded-2xl bg-[#FAF9F6] border border-[#E7E5DF] space-y-3">
                      <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-2.5">
                        <span className="text-xs font-bold text-[#0B1728]">
                          GS-2 Polity Binder · Judicial Review vs Activism
                        </span>
                        <span className="text-[11px] font-mono-code text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                          ● Saved offline (0.4ms)
                        </span>
                      </div>
                      {notebookBlocks.articleCallout && (
                        <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 text-xs text-slate-800">
                          <strong className="text-[#1677F8]">Article 13 & 32:</strong> Judicial review empowers constitutional courts to strike down legislation violating Part III Fundamental Rights.
                        </div>
                      )}
                      {notebookBlocks.caseLawBox && (
                        <div className="p-3.5 rounded-xl bg-white border border-[#E7E5DF] text-xs text-slate-700">
                          <strong className="text-[#0B1728]">Minerva Mills (1980):</strong> Reaffirmed Judicial Review as an inviolable pillar of the Basic Structure Doctrine.
                        </div>
                      )}
                      {notebookBlocks.pyqChecklist && (
                        <div className="p-3.5 rounded-xl bg-teal-50/80 border border-teal-200 text-xs text-teal-950">
                          <strong>Linked PYQ Check:</strong> Revise 2019 Mains Q4 on Judicial Overreach vs Constitutional Morality.
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {playgroundTab === 'news' && (
                  <motion.div
                    key="news"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-xs font-mono-code font-bold text-[#BE123C]">
                        {newsSample.source}
                      </span>
                      <div className="inline-flex p-1 rounded-full bg-[#F5F3EE] border border-[#E7E5DF]">
                        {(['EN', 'HI', 'TE'] as const).map((lang) => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setNewsLang(lang)}
                            className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-all ${
                              newsLang === lang
                                ? 'bg-[#BE123C] text-white'
                                : 'text-[#526072] hover:text-[#0B1728]'
                            }`}
                          >
                            {lang === 'EN' ? 'English' : lang === 'HI' ? 'हिन्दी' : 'తెలుగు'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E7E5DF] space-y-2">
                      <h3 className="font-editorial text-xl font-semibold text-[#0B1728]">
                        {newsSample.title}
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed">{newsSample.summary}</p>
                      <div className="pt-2 flex flex-wrap gap-2">
                        {['Article 280', 'Fiscal Federalism', 'Prelims Fact-Check', 'Clip to GS-2'].map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-full bg-white border border-[#E7E5DF] text-[11px] font-semibold text-[#334155]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
