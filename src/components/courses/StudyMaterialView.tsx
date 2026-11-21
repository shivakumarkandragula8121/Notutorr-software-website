import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  Copy,
  Check,
  Lock,
  List,
  Sparkles,
  Info,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { CourseStudyMaterial } from '../../types/courses';

interface StudyMaterialViewProps {
  material: CourseStudyMaterial;
  userTier?: 'basic' | 'pro' | 'elite';
  onRequireUpgrade: (featureName: string) => void;
}

export const StudyMaterialView: React.FC<StudyMaterialViewProps> = ({
  material,
  userTier = 'basic',
  onRequireUpgrade,
}) => {
  const [activeSectionId, setActiveSectionId] = useState<string>(
    material.sections[0]?.id || 'sec-overview'
  );
  const [copied, setCopied] = useState(false);
  const isAdvancedUser = userTier === 'pro' || userTier === 'elite';

  const handleCopyContent = () => {
    if (!isAdvancedUser) {
      onRequireUpgrade('Direct Content Copy & Clip Export');
      return;
    }
    const fullText = `${material.title}\n\n${material.overview}\n\n${material.sections
      .map((s) => `${s.title}\n${s.content}`)
      .join('\n\n')}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPdf = () => {
    if (!isAdvancedUser) {
      onRequireUpgrade('High-Resolution PDF Handout Download');
      return;
    }
    // Simulate real PDF download
    const blob = new Blob(
      [
        `NOTUTORR IAS - OFFICIAL STUDY MATERIAL\n\nTitle: ${material.title}\nReading Time: ${material.readingTimeMinutes} mins\n\nOverview:\n${material.overview}\n\nKey Facts:\n${material.importantFacts.join('\n- ')}\n\nUPSC Relevance:\n${material.upscRelevanceVerdict}`,
      ],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Notutorr_StudyMaterial_${material.lessonId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8EAF0] p-6 lg:p-8 space-y-8 animate-in fade-in duration-200">
      {/* Top Header: Title, Reading Time & Actions */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#E8EAF0] pb-6">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 border border-blue-200/60 text-[#2563EB] text-[11px] font-semibold tracking-wide uppercase">
              Lesson Study Material
            </span>
            <span className="text-xs text-[#747B86] flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-[#747B86]" />
              {material.readingTimeMinutes} mins deep read
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-[#202124] leading-snug">
            {material.title}
          </h2>
          <p className="text-xs md:text-sm text-[#747B86] leading-relaxed">
            {material.overview}
          </p>
        </div>

        {/* Action Buttons: Copy & Download PDF with Advanced Tier Enforcement */}
        <div className="flex items-center gap-2 shrink-0 self-start">
          <button
            onClick={handleCopyContent}
            title={isAdvancedUser ? 'Copy study text' : 'Upgrade to Pro to copy'}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#E8EAF0] bg-white text-[#202124] hover:bg-slate-50 transition-colors shadow-2xs"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-600">Copied</span>
              </>
            ) : (
              <>
                {!isAdvancedUser && <Lock className="w-3 h-3 text-amber-500" />}
                <Copy className="w-3.5 h-3.5 text-[#747B86]" />
                <span>Copy Notes</span>
              </>
            )}
          </button>

          <button
            onClick={handleDownloadPdf}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#2563EB] text-white hover:bg-blue-700 transition-colors shadow-2xs"
          >
            {!isAdvancedUser && <Lock className="w-3.5 h-3.5 text-white/80" />}
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Main Study Material Content with Table of Contents Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Table of Contents Column (Sticky on desktop) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="sticky top-4 bg-[#F8F9FA] rounded-xl border border-[#E8EAF0] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#202124] uppercase tracking-wider">
              <List className="w-4 h-4 text-[#2563EB]" />
              Table of Contents
            </div>
            <nav className="space-y-1">
              {material.sections.map((sec, idx) => {
                const isActive = activeSectionId === sec.id;
                return (
                  <button
                    key={sec.id}
                    onClick={() => {
                      setActiveSectionId(sec.id);
                      document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between ${
                      isActive
                        ? 'bg-white text-[#2563EB] shadow-2xs border border-[#E8EAF0] font-semibold'
                        : 'text-[#5F6368] hover:text-[#202124] hover:bg-white/60'
                    }`}
                  >
                    <span className="truncate">{sec.title}</span>
                    <ChevronRight className={`w-3 h-3 shrink-0 ${isActive ? 'text-[#2563EB]' : 'text-slate-300'}`} />
                  </button>
                );
              })}
              <button
                onClick={() => {
                  setActiveSectionId('sec-important-facts');
                  document.getElementById('sec-important-facts')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#5F6368] hover:text-[#202124] hover:bg-white/60 transition-all flex items-center justify-between"
              >
                <span>Important Prelims Facts</span>
                <ChevronRight className="w-3 h-3 shrink-0 text-slate-300" />
              </button>
              <button
                onClick={() => {
                  setActiveSectionId('sec-conclusion');
                  document.getElementById('sec-conclusion')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#5F6368] hover:text-[#202124] hover:bg-white/60 transition-all flex items-center justify-between"
              >
                <span>Conclusion & Mains Verdict</span>
                <ChevronRight className="w-3 h-3 shrink-0 text-slate-300" />
              </button>
            </nav>

            {!isAdvancedUser && (
              <div className="mt-4 pt-3 border-t border-[#E8EAF0] bg-amber-50/70 p-3 rounded-lg border border-amber-200/60">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  Basic Membership
                </div>
                <p className="text-[11px] text-amber-800/90 mt-1 leading-snug">
                  You have full reading access. Upgrade to Pro to download offline PDFs and print handouts.
                </p>
                <button
                  onClick={() => onRequireUpgrade('Offline PDF Handouts & Answer Evaluation')}
                  className="mt-2 text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1"
                >
                  Upgrade to Pro <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Content Column */}
        <div className="lg:col-span-3 space-y-8 select-text">
          {material.sections.map((sec) => (
            <div
              key={sec.id}
              id={sec.id}
              className="scroll-mt-6 space-y-4 border-b border-[#F0F2F5] pb-8 last:border-0"
            >
              <h3 className="text-lg font-bold text-[#202124] tracking-tight">
                {sec.title}
              </h3>

              <div className="text-sm text-[#3C4043] leading-relaxed whitespace-pre-line font-normal space-y-3">
                {sec.content}
              </div>

              {sec.keyPoints && sec.keyPoints.length > 0 && (
                <div className="bg-[#F8F9FA] rounded-xl border border-[#E8EAF0] p-4 space-y-2">
                  <div className="text-xs font-semibold text-[#202124] uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                    Key Core Insights
                  </div>
                  <ul className="space-y-1.5">
                    {sec.keyPoints.map((point, i) => (
                      <li key={i} className="text-xs text-[#3C4043] flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {sec.tableData && (
                <div className="overflow-x-auto rounded-xl border border-[#E8EAF0]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F1F3F5] text-[#202124] font-semibold border-b border-[#E8EAF0]">
                      <tr>
                        {sec.tableData.headers.map((h, i) => (
                          <th key={i} className="px-4 py-3">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EAF0] bg-white">
                      {sec.tableData.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50 transition-colors">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-4 py-3 text-[#3C4043] font-medium leading-relaxed">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.diagramCaption && (
                <div className="bg-blue-50/50 border border-blue-200/60 rounded-xl p-4 flex items-center gap-3">
                  <Info className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <p className="text-xs text-[#1D4ED8] font-medium">
                    {sec.diagramCaption}
                  </p>
                </div>
              )}

              {sec.upscRelevance && (
                <div className="border-l-2 border-[#2563EB] pl-3 py-1">
                  <span className="text-[11px] font-bold text-[#2563EB] uppercase tracking-wider block">
                    UPSC Examination Trend
                  </span>
                  <p className="text-xs text-[#5F6368] mt-0.5">
                    {sec.upscRelevance}
                  </p>
                </div>
              )}
            </div>
          ))}

          {/* Important Facts Section */}
          <div id="sec-important-facts" className="scroll-mt-6 space-y-3 pt-2">
            <h3 className="text-base font-bold text-[#202124] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              High-Yield Prelims Facts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {material.importantFacts.map((fact, idx) => (
                <div
                  key={idx}
                  className="bg-[#F8F9FA] rounded-xl border border-[#E8EAF0] p-3 text-xs text-[#3C4043] flex items-start gap-2.5"
                >
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-[#2563EB] text-[10px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{fact}</span>
                </div>
              ))}
            </div>
          </div>

          {/* UPSC Relevance Verdict & Conclusion */}
          <div id="sec-conclusion" className="scroll-mt-6 space-y-4 pt-4 border-t border-[#E8EAF0]">
            <div className="bg-emerald-50/70 border border-emerald-200/60 rounded-xl p-4 space-y-1.5">
              <div className="text-xs font-bold text-emerald-900 uppercase tracking-wide">
                UPSC Relevance Verdict
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed font-medium">
                {material.upscRelevanceVerdict}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-[#202124]">
                Synthesis & Concluding Note
              </h4>
              <p className="text-xs text-[#5F6368] leading-relaxed">
                {material.conclusion}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
