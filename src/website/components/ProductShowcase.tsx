import { getAssetUrl } from '../utils/assetUrl';
import React, { useState } from 'react';
import { Layers, Maximize2, Shield, Sparkles, Check, ArrowRight } from 'lucide-react';

interface ProductShowcaseProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const ProductShowcase: React.FC<ProductShowcaseProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  const [activeTab, setActiveTab] = useState<'desktop' | 'admin' | 'officers'>('desktop');

  const screenshots = {
    desktop: {
      image: getAssetUrl('/assets/website/hero-app-mockup.png'),
      title: 'Student Study Space Workspace',
      subtitle: 'Antigravity dark layered interface with seamless borders and zero distractions.',
      features: [
        'Persistent Left Navigation: Fixed zero-scroll access to all 9 primary modules',
        'Top Operations Header: Focus timer bubble, global search (Ctrl+K), and live UPSC badges',
        'Deep Canvas (#080C13): High contrast typography engineered for 8-hour daily reading stamina',
        'Professor Hoot Mascot: Pixar-style academic mentor providing contextual encouragement',
      ],
    },
    admin: {
      image: getAssetUrl('/assets/website/admin-dashboard.png'),
      title: 'Academy Operations & Aspirants Directory',
      subtitle: 'Institutional control center for managing student cohorts, syllabus banners, and circulars.',
      features: [
        '16 Dedicated Modules: Home Page Manager, Aspirants Directory, Mock Tests, and System Logs',
        'Aspirants Directory: Horizontal scrolling candidate tables with individual modal dossier popups',
        'Live Broadcast Ticker: Instant sync of urgent academy announcements directly to student desktops',
        'Multi-Attempt Tracking: Detailed paper-wise marks records and mentorship allocations',
      ],
    },
    officers: {
      image: getAssetUrl('/assets/website/officers-space.png'),
      title: 'Officers Space Community & Debate Forum',
      subtitle: 'India’s most elite civil service aspirant discussion space operating under the Officer Charter.',
      features: [
        'Structured Discussion Topics: Categorized under Polity, Economy, Ethics, and World Affairs',
        'Peer Star Allocations: Recognize high-caliber analytical contributions and insightful critiques',
        'Live Debate Rooms: Real-time civil discourse with peer moderation and academic decorum',
        'Lecture Classrooms: Integrated video classes covering 19 core syllabus subjects',
      ],
    },
  };

  const current = screenshots[activeTab];

  return (
    <section className="py-20 lg:py-28 bg-[#0B1728] text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#172536] border border-[#293A52] text-xs font-mono text-[#00C4D0]">
            <Layers className="w-3.5 h-3.5" />
            <span>REAL DESKTOP DEMONSTRATION</span>
          </div>
          <h2 className="font-figtree font-extrabold text-3xl sm:text-5xl tracking-tight">
            Designed for deep work. Engineered for the civil services.
          </h2>
          <p className="text-base sm:text-lg text-slate-400 font-inter">
            A software experience that feels like a precision IDE for your intellect. No cluttered browser tabs, no social media recommendations. Just pure, uninterrupted study.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="mt-10 flex items-center justify-center">
          <div className="p-1 rounded-xl bg-[#141B26] border border-[#293A52] flex items-center gap-1">
            <button
              onClick={() => setActiveTab('desktop')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'desktop' ? 'bg-[#008C95] text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Student Workspace
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'admin' ? 'bg-[#008C95] text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Academy Admin Panel
            </button>
            <button
              onClick={() => setActiveTab('officers')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'officers' ? 'bg-[#008C95] text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Officers Space
            </button>
          </div>
        </div>

        {/* Showcase Canvas & Feature Breakdown */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Main Visual Display (8 Cols) */}
          <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-[#293A52] bg-[#141B26] shadow-2xl relative group">
            <img
              src={current.image}
              alt={current.title}
              className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.01]"
            />
            <div className="absolute top-4 right-4">
              <button
                onClick={onLaunchApp}
                className="px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md text-white text-xs font-medium border border-white/20 flex items-center gap-1.5 hover:bg-black/80 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Try Live App</span>
              </button>
            </div>
          </div>

          {/* Feature Callouts (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <span className="text-xs font-mono font-bold text-[#00C4D0] uppercase">
                {activeTab === 'desktop' ? 'Primary Workspace' : activeTab === 'admin' ? 'Administrative Suite' : 'Community Chamber'}
              </span>
              <h3 className="font-figtree font-bold text-2xl text-white mt-1">
                {current.title}
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                {current.subtitle}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {current.features.map((feat, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                  <div className="w-4 h-4 rounded-full bg-[#008C95]/20 text-[#00C4D0] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                  <span className="leading-snug">{feat}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#172536] flex items-center gap-3">
              <button
                onClick={onLaunchApp}
                className="px-4 py-2 rounded-xl bg-[#008C95] hover:bg-[#00747C] text-white text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <span>Launch Interactive Demo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigate('/product')}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Learn More →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
