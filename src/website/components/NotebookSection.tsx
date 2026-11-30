import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { BookOpen, CheckCircle, FileText, Download, Sparkles, FolderTree } from 'lucide-react';

interface NotebookSectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const NotebookSection: React.FC<NotebookSectionProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  return (
    <section className="py-20 lg:py-28 bg-[#FDFCFC] select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Editorial Copy */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold">
              <BookOpen className="w-3.5 h-3.5 text-[#008C95]" />
              <span>SMART NOTEBOOK ENGINE</span>
            </div>

            <h2 className="font-figtree font-extrabold text-3xl sm:text-5xl text-[#0B1728] tracking-tight leading-tight">
              A Notion-style canvas mapped to the UPSC syllabus.
            </h2>

            <p className="text-base text-slate-600 leading-relaxed font-inter">
              Generic note-taking tools fail because civil services revision requires syllabus alignment. Notutorr comes pre-structured with digital binders for GS Papers 1 to 4, Essay themes, and Optional subjects.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#008C95]/10 flex items-center justify-center shrink-0 mt-0.5">
                  <FolderTree className="w-4 h-4 text-[#008C95]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Structured Paper Binders</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sub-folders for Heritage & History, Governance, Macroeconomics, Ethics case studies, and optional papers.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#008C95]/10 flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-4 h-4 text-[#008C95]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Slash Command Block Editor</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Format with callout boxes, constitutional article highlights, comparative tables, and multi-column comparison grids.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#008C95]/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4 text-[#1677F8]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">One-Click AI Synthesis</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Save AI Professor answer breakdowns directly into your personal revision dossiers with a single shortcut.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center gap-4">
              <button
                onClick={() => onNavigate('/download')}
                className="px-5 py-2.5 rounded-xl bg-[#0B1728] text-white hover:bg-[#172536] text-xs font-semibold transition-all cursor-pointer shadow-xs"
              >
                Explore Notutorr Notebook →
              </button>
              <button
                onClick={() => onNavigate('/features#notebook')}
                className="text-xs font-semibold text-[#008C95] hover:underline cursor-pointer"
              >
                View full specifications
              </button>
            </div>
          </div>

          {/* Right Column: Dual Screenshot Layer */}
          <div className="lg:col-span-7 space-y-4">
            {/* Primary Showcase Card */}
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-xl bg-[#101319] relative group">
              <div className="p-3 bg-[#141B26] border-b border-[#293A52] flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono text-[11px] text-[#00C4D0]">GS-2 Polity Dossier · Judicial Review vs Activism</span>
                <span className="text-[10px] bg-[#172235] px-2 py-0.5 rounded text-slate-300">Autosaved to disk</span>
              </div>
              <img
                src={getAssetUrl('/assets/website/notebook-showcase.png')}
                alt="Notutorr Smart Notebook Open Canvas"
                className="w-full h-auto object-cover"
              />
            </div>

            {/* Secondary Multi-Block Detail Card */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl overflow-hidden border border-slate-200 shadow-md bg-[#101319]">
                <img
                  src={getAssetUrl('/assets/website/notebook-blocks.png')}
                  alt="Multi-Block Document Structuring"
                  className="w-full h-auto object-cover"
                />
                <div className="p-3 bg-white text-xs">
                  <div className="font-bold text-slate-900">Multi-Block Architecture</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Callouts, quotes, and comparative tables.</div>
                </div>
              </div>

              <div className="rounded-xl p-5 border border-slate-200 bg-[#F3F6F6] flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold text-[#008C95] uppercase">Offline Storage</span>
                  <h4 className="font-figtree font-bold text-base text-slate-900 mt-1">
                    Your notes belong entirely to you.
                  </h4>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    All notebook entries are stored locally in your JSON database. Export anytime as PDF or raw Markdown.
                  </p>
                </div>
                <div className="pt-3 text-[11px] font-mono text-slate-500">
                  Format: Structured JSON & MD · Zero Cloud Lock-in
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
