import React from 'react';
import { Download, FileText, Lock, Clock, ShieldCheck, Printer, CheckCircle2 } from 'lucide-react';
import { TopicItem } from '../../../types/learningSpace';
import { downloadTopicDocumentPDF } from '../../../utils/documentDownload';

interface TopicNotesDocumentDrawerProps {
  topic: TopicItem;
  subjectName: string;
}

export const TopicNotesDocumentDrawer: React.FC<TopicNotesDocumentDrawerProps> = ({
  topic,
  subjectName,
}) => {
  const notes = topic.notes;

  const handleDownloadPDF = () => {
    downloadTopicDocumentPDF(notes, subjectName, 'Notes');
  };

  const handlePreventCopy = (e: React.ClipboardEvent) => {
    e.preventDefault();
  };

  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-200">
      {/* 1. DOCUMENT ACTION TOOLBAR */}
      <div className="w-full max-w-4xl bg-white border border-[#E8E5DF] rounded-t-2xl p-3 sm:px-6 sm:py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 truncate">
                {notes.title}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                <Lock className="w-2.5 h-2.5 text-slate-500" />
                Copy-Protected Doc
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {notes.readTime}
              </span>
              <span>•</span>
              <span>Updated: {notes.lastUpdated}</span>
            </div>
          </div>
        </div>

        {/* Download PDF Action */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="group flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs hover:shadow-sm transition-all cursor-pointer active:scale-95"
            title="Download complete formatted notes as PDF"
          >
            <Download className="w-3.5 h-3.5 transition-transform group-hover:translate-y-0.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* 2. AUTHENTIC WORD-DOCUMENT LAYOUT (STRICTLY NON-EDITABLE & COPY-PROTECTED) */}
      <div
        onCopy={handlePreventCopy}
        onCut={handlePreventCopy}
        onContextMenu={(e) => e.preventDefault()}
        className="w-full max-w-4xl bg-white border-x border-b border-[#E8E5DF] rounded-b-2xl p-6 sm:p-10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] select-none cursor-default relative overflow-hidden"
        style={{
          userSelect: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none',
        }}
      >
        {/* Subtle Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none rotate-[-30deg]">
          <span className="text-6xl sm:text-8xl font-black font-serif text-slate-900 tracking-widest uppercase">
            NOTUTORR IAS
          </span>
        </div>

        {/* Word Doc Page Header */}
        <div className="border-b-2 border-slate-900/80 pb-4 mb-6">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2">
            <span>NOTUTORR IAS ACADEMY · CSE 2027</span>
            <span>CONFIDENTIAL STUDY DOSSIER</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900 leading-tight">
            {notes.title}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-sans">
            {notes.subtitle}
          </p>
        </div>

        {/* Document Sections */}
        <div className="space-y-6 text-slate-800 font-serif leading-relaxed text-sm sm:text-[15px]">
          {notes.sections.map((section, sIdx) => (
            <div key={section.heading} className="space-y-3">
              <h3 className="text-base sm:text-lg font-bold font-sans text-slate-900 border-l-4 border-blue-600 pl-3 py-0.5">
                {section.heading}
              </h3>

              {section.subheading && (
                <p className="text-xs text-slate-500 font-sans italic">
                  {section.subheading}
                </p>
              )}

              {section.content.map((para, pIdx) => (
                <p key={pIdx} className="text-justify leading-7 text-slate-700">
                  {para}
                </p>
              ))}

              {/* High-Yield Key Takeaway Callout Box */}
              {section.keyTakeaway && (
                <div className="my-4 p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 font-sans text-xs text-amber-900 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-950 uppercase tracking-wide block mb-0.5">
                      Exam Essential Takeaway:
                    </span>
                    <span>{section.keyTakeaway}</span>
                  </div>
                </div>
              )}

              {/* Structured Table */}
              {section.table && (
                <div className="my-4 overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left font-sans text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                        {section.table.headers.map((h) => (
                          <th key={h} className="p-3">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {section.table.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}
                        >
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="p-3 text-slate-600 font-medium">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Word Doc Page Footer */}
        <div className="mt-8 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] text-slate-400 font-sans">
          <span>End of Document Dossier · Total Read Time: {notes.readTime}</span>
          <span>© Notutorr IAS Academy · Copying and Redistribution Prohibited</span>
        </div>
      </div>
    </div>
  );
};
