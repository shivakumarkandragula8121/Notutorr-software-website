import { getAssetUrl } from '../utils/assetUrl';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, Check, ArrowRight } from 'lucide-react';

interface ProductShowcaseProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const ProductShowcase: React.FC<ProductShowcaseProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  const [activeTab, setActiveTab] = useState<'desktop' | 'officers'>('desktop');

  const views = {
    desktop: {
      image: getAssetUrl('/assets/website/opt/hero-app-mockup.webp'),
      tag: 'Primary Study OS',
      title: 'Distraction-Free Study Workspace',
      subtitle:
        'A calm, keyboard-first interface built like an IDE for civil services scholarship—zero browser clutter.',
      features: [
        'Persistent left rail with instant access to all 9 core study modules',
        'Global Quick Search (Ctrl+K) across notebooks, PYQs, and classrooms',
        'Built-in Focus Pomodoro timer & target exam countdown header',
        '100% offline-ready local storage with instant PDF & Markdown export',
      ],
    },
    officers: {
      image: getAssetUrl('/assets/website/opt/officers-space.webp'),
      tag: 'Community & Classrooms',
      title: 'Officers Space Debate & 19 Classrooms',
      subtitle:
        'Constructive civil services peer discourse operating under the Officer Charter—no toxic social noise.',
      features: [
        'Daily moderated policy motions across Polity, Economy, Ethics & IR',
        'Peer Star endorsements recognizing well-reasoned constitutional arguments',
        'Live structured discussion rooms paired with 19 syllabus video classrooms',
        'Verified scholar dossiers highlighting optional subject & prep stage',
      ],
    },
  };

  const current = views[activeTab];

  return (
    <section className="py-24 sm:py-32 bg-white border-y border-[#ECEAE3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5F3EE] border border-[#E7E5DF] text-xs font-mono-code font-bold text-[#007F88]">
            <Layers className="w-3.5 h-3.5" />
            <span>INSIDE THE STUDY SPACE</span>
          </div>
          <h2 className="font-editorial font-semibold text-3xl sm:text-5xl text-[#0B1728] tracking-tight">
            Designed for deep work.{' '}
            <span className="text-grad-sovereign">Built for the civil services.</span>
          </h2>
          <p className="text-base sm:text-lg text-[#526072]">
            Switch between the personal study workspace and the moderated Officers Space community below.
          </p>
        </div>

        {/* Pill Switcher */}
        <div className="mt-9 flex justify-center">
          <div className="inline-flex p-1.5 rounded-full bg-[#F5F3EE] border border-[#E7E5DF]">
            <button
              type="button"
              onClick={() => setActiveTab('desktop')}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'desktop'
                  ? 'bg-[#0B1728] text-white shadow-sm'
                  : 'text-[#526072] hover:text-[#0B1728]'
              }`}
            >
              Student Study Space
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('officers')}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'officers'
                  ? 'bg-[#0B1728] text-white shadow-sm'
                  : 'text-[#526072] hover:text-[#0B1728]'
              }`}
            >
              Officers Space
            </button>
          </div>
        </div>

        {/* Showcase Frame */}
        <div className="mt-12 p-6 sm:p-10 rounded-3xl bg-[#F5F3EE] border border-[#E7E5DF]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-8">
              <div className="rounded-2xl overflow-hidden border border-[#D8D4CB] bg-[#0B1728] shadow-2xl">
                <div className="h-8 bg-[#141B26] border-b border-white/10 px-4 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <span className="text-[10px] font-mono-code text-slate-400">
                    Notutorr Study Space v2.5.0
                  </span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeTab}
                    src={current.image}
                    alt={current.title}
                    loading="lazy"
                    decoding="async"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-full h-auto object-cover"
                  />
                </AnimatePresence>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-5">
              <div>
                <span className="text-xs font-mono-code font-bold uppercase tracking-wider text-[#007F88]">
                  {current.tag}
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1728] mt-1">
                  {current.title}
                </h3>
                <p className="text-sm text-[#526072] mt-2 leading-relaxed">{current.subtitle}</p>
              </div>

              <div className="space-y-3">
                {current.features.map((feat, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#334155]">
                    <div className="w-5 h-5 rounded-full bg-teal-50 border border-teal-200 text-[#007F88] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </div>
                    <span className="leading-snug">{feat}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E7E5DF] flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onLaunchApp}
                  className="nt-btn-teal px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Try Live Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/product')}
                  className="px-4 py-2.5 rounded-full bg-white border border-[#D8D4CB] text-xs font-bold text-[#0B1728] hover:bg-[#FCFBF8] cursor-pointer"
                >
                  Full Architecture →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
