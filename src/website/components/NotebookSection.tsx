import { getAssetUrl } from '../utils/assetUrl';
import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Sparkles, FolderTree, FileDown, ArrowRight } from 'lucide-react';

interface NotebookSectionProps {
  onNavigate: (path: string) => void;
  onLaunchApp: () => void;
}

export const NotebookSection: React.FC<NotebookSectionProps> = ({
  onNavigate,
  onLaunchApp,
}) => {
  return (
    <section className="py-24 sm:py-32 bg-[#FCFBF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Copy */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-xs font-mono-code font-bold text-[#4F46E5]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>SMART NOTEBOOK</span>
            </div>

            <h2 className="font-editorial font-semibold text-3xl sm:text-5xl text-[#0B1728] tracking-tight leading-[1.1]">
              A knowledge canvas mapped to the{' '}
              <span className="text-grad-ai">UPSC syllabus.</span>
            </h2>

            <p className="text-base text-[#526072] leading-relaxed">
              Generic note apps drown you in unlinked folders. Notutorr’s block editor organizes notes directly under GS Papers 1–4, Essay, and Optionals—saving straight to local storage with zero cloud lag.
            </p>

            <div className="space-y-4 pt-1">
              {[
                {
                  icon: <FolderTree className="w-4 h-4 text-[#4F46E5]" />,
                  title: 'Pre-Mapped Syllabus Binders',
                  desc: 'Dedicated GS 1–4, Essay, Ethics, and Optional hierarchy built right in.',
                },
                {
                  icon: <Sparkles className="w-4 h-4 text-[#007F88]" />,
                  title: 'Slash-Command Academic Blocks',
                  desc: 'Type / to insert Constitutional Articles, SC case boxes, tables, and checklists.',
                },
                {
                  icon: <FileDown className="w-4 h-4 text-[#E87722]" />,
                  title: 'Offline PDF & Markdown Portability',
                  desc: 'Your notes belong to you forever—export crisp revision sheets anytime.',
                },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white border border-[#E7E5DF] shadow-xs flex items-center justify-center shrink-0 mt-0.5">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#0B1728]">{item.title}</h4>
                    <p className="text-xs sm:text-sm text-[#526072] mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/features#notebook')}
                className="nt-btn-primary px-6 py-3 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Explore Smart Notebook</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onLaunchApp}
                className="px-5 py-3 rounded-full border border-[#D8D4CB] bg-white hover:bg-[#F5F3EE] text-xs sm:text-sm font-bold text-[#0B1728] cursor-pointer"
              >
                Open in Study Space
              </button>
            </div>
          </motion.div>

          {/* Right Framed Visual */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <div className="p-5 sm:p-7 rounded-3xl bg-indigo-50/50 border border-indigo-200/70 shadow-sm">
              <div className="rounded-2xl overflow-hidden border border-[#D8D4CB] bg-white shadow-xl">
                <img
                  src={getAssetUrl('/assets/website/opt/notebook-showcase.webp')}
                  alt="Notutorr Smart Notebook GS Polity Binder"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-cover"
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="font-hand text-xl text-[#4F46E5]">
                  Autosaved locally · instant full-text search
                </span>
                <span className="text-[11px] font-mono-code font-semibold text-[#526072] bg-white px-3 py-1 rounded-full border border-[#E7E5DF]">
                  GS-2 · Polity Dossier
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
