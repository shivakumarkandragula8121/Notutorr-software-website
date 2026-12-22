import React from 'react';
import { Download, FileText, Lock, Clock, ShieldCheck, CheckCircle2, BookOpen } from 'lucide-react';
import { TopicItem } from '../../../types/learningSpace';
import { downloadTopicDocumentPDF } from '../../../utils/documentDownload';
import { ExactDocumentViewer } from './ExactDocumentViewer';
import { TopicResourceEmptyState } from './TopicResourceEmptyState';

interface TopicNotesDocumentDrawerProps {
  topic: TopicItem;
  subjectName: string;
  isCompleted?: boolean;
  onMarkCompleted?: () => void;
}

export const TopicNotesDocumentDrawer: React.FC<TopicNotesDocumentDrawerProps> = ({
  topic,
  subjectName,
  isCompleted = false,
  onMarkCompleted,
}) => {
  const notes = topic.notes as any;
  const notesExt = notes;
  const uploadedDocUrl: string | undefined =
    notesExt?.fileUrl ||
    notesExt?.pdfUrl ||
    (typeof notesExt?.pdfDataUrl === 'string' &&
    (notesExt.pdfDataUrl.startsWith('/api/') ||
      notesExt.pdfDataUrl.startsWith('http') ||
      notesExt.pdfDataUrl.startsWith('/'))
      ? notesExt.pdfDataUrl
      : undefined);
  const uploadedDocType: 'docx' | 'pdf' =
    notesExt?.fileType === 'pdf' || uploadedDocUrl?.toLowerCase().endsWith('.pdf') ? 'pdf' : 'docx';

  const sections = Array.isArray(notes?.sections) ? notes.sections : [];
  const htmlContent = typeof notesExt?.htmlContent === 'string' ? notesExt.htmlContent.trim() : '';
  const hasStructuredSections = sections.some((s: any) =>
    Boolean(
      (s?.heading && String(s.heading).trim()) ||
        s?.table ||
        (Array.isArray(s?.content) && s.content.some((c: any) => Boolean(c && String(c).trim())))
    )
  );
  // Prefer rendering rich text/HTML directly on pure white book pages whenever present;
  // reserve uploadedDocUrl for the Download PDF action (and only embed ExactDocumentViewer if no text exists).
  const hasTextStudyMaterial = Boolean(htmlContent || hasStructuredSections);
  const hasContent = Boolean(notes && (hasTextStudyMaterial || uploadedDocUrl));

  if (!hasContent) {
    return (
      <TopicResourceEmptyState
        icon={BookOpen}
        title="No Result"
        description="Study material has not been uploaded for this chapter yet."
      />
    );
  }

  const safeTitle = notes.title || `${topic.title} — Study Material`;
  const safeSubtitle = notes.subtitle || '';
  const safeReadTime = notes.readTime || '12 min read';
  const safeLastUpdated = notes.lastUpdated || '—';

  const handleDownloadPDF = () => {
    if (uploadedDocUrl) {
      const a = document.createElement('a');
      a.href = uploadedDocUrl;
      a.download = notesExt?.sourceDocxName || notes.pdfFileName || `${safeTitle || 'Study_Material'}.${uploadedDocType}`;
      a.click();
      return;
    }
    downloadTopicDocumentPDF(
      {
        ...notes,
        title: safeTitle,
        subtitle: safeSubtitle,
        readTime: safeReadTime,
        lastUpdated: safeLastUpdated,
        sections,
      },
      subjectName,
      'Notes'
    );
  };

  const handlePreventCopy = (e: React.ClipboardEvent) => {
    e.preventDefault();
  };

  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-200">
      {/* 1. DOCUMENT ACTION TOOLBAR (CRISP WHITE PAPER HEADER BAR) */}
      <div className="keep-paper-white w-full max-w-4xl bg-white border border-slate-200 rounded-t-2xl p-3 sm:px-6 sm:py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 truncate">
                {safeTitle}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                <Lock className="w-2.5 h-2.5 text-slate-500" />
                Copy-Protected
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {safeReadTime}
              </span>
              <span>•</span>
              <span>Updated: {safeLastUpdated}</span>
            </div>
          </div>
        </div>

        {/* Download PDF & Completion Action */}
        <div className="flex items-center gap-2">
          {onMarkCompleted && (
            <button
              type="button"
              onClick={onMarkCompleted}
              disabled={isCompleted}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isCompleted
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                  : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 hover:border-emerald-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCompleted ? 'Material Completed' : 'Mark Complete'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="group flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0047B3] hover:bg-[#0B1E47] text-white text-xs font-bold shadow-xs hover:shadow-sm transition-all cursor-pointer active:scale-95"
            title={uploadedDocUrl ? 'Download chapter PDF' : 'Download formatted chapter notes as PDF'}
          >
            <Download className="w-3.5 h-3.5 transition-transform group-hover:translate-y-0.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* 2. PURE WHITE BOOK-PAGE STUDY MATERIAL READER (OR UPLOADED FILE VIEWER IF NO TEXT) */}
      {!hasTextStudyMaterial && uploadedDocUrl ? (
        <div className="keep-paper-white w-full max-w-4xl bg-white">
          <ExactDocumentViewer
            fileUrl={uploadedDocUrl}
            fileType={uploadedDocType}
            fileName={notesExt?.sourceDocxName || notes.title}
            protectCopy={true}
          />
        </div>
      ) : (
      <div
        onCopy={handlePreventCopy}
        onCut={handlePreventCopy}
        onContextMenu={(e) => e.preventDefault()}
        className="keep-paper-white w-full max-w-4xl bg-white text-slate-900 border-x border-b border-slate-200 rounded-b-2xl px-6 py-8 sm:px-12 sm:py-10 shadow-[0_12px_36px_rgba(11,30,71,0.12)] select-none cursor-default relative overflow-hidden"
        style={{
          backgroundColor: '#FFFFFF',
          color: '#0F172A',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none',
        }}
      >
        {/* Subtle Notutorr Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.028] select-none rotate-[-30deg]">
          <span className="text-6xl sm:text-8xl font-black font-serif text-slate-900 tracking-widest uppercase">
            NOTUTORR
          </span>
        </div>

        {/* Clean Notutorr Publication Page Header */}
        <div className="border-b-2 border-[#0B1E47] pb-4 mb-7 relative">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/Notutorr Logo.jpg"
                alt="Notutorr"
                className="h-8 w-auto object-contain"
              />
              <span className="h-5 w-px bg-slate-200" />
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                UPSC CSE Course Material
              </span>
            </div>
            <span className="text-[11px] font-bold text-[#0047B3] uppercase tracking-wider">
              {subjectName}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0B1E47] leading-snug">
            {safeTitle}
          </h2>

          {safeSubtitle && (
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 font-sans leading-relaxed">
              {safeSubtitle}
            </p>
          )}
        </div>

        {/* Document Sections or Rich HTML Content */}
        {htmlContent ? (
          <div
            className="notutorr-white-notes-prose prose prose-sm sm:prose max-w-none text-slate-800 leading-relaxed"
            style={{ color: '#1E293B' }}
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        ) : (
        <div className="space-y-6 text-slate-800 font-serif leading-relaxed text-sm sm:text-[15px]">
          {sections.map((section: any, sIdx: number) => (
            <div key={`${section?.heading || 'sec'}-${sIdx}`} className="space-y-3">
              <h3 className="text-base sm:text-lg font-bold font-sans text-[#0B1E47] border-l-4 border-[#0047B3] pl-3 py-0.5">
                {section?.heading || `Section ${sIdx + 1}`}
              </h3>

              {section?.subheading && (
                <p className="text-xs text-slate-500 font-sans italic">
                  {section.subheading}
                </p>
              )}

              {(Array.isArray(section?.content) ? section.content : []).map((para: string, pIdx: number) => (
                <p key={pIdx} className="text-justify leading-7 text-slate-800">
                  {para}
                </p>
              ))}

              {/* High-Yield Key Takeaway Callout Box */}
              {section.keyTakeaway && (
                <div className="my-4 p-4 rounded-xl bg-amber-50 border border-amber-200 font-sans text-xs text-amber-950 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-950 uppercase tracking-wide block mb-0.5">
                      Exam Essential Takeaway
                    </span>
                    <span className="text-amber-900">{section.keyTakeaway}</span>
                  </div>
                </div>
              )}

              {/* Structured Table */}
              {section.table && (
                <div className="my-4 overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left font-sans text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#0B1E47] text-white font-bold">
                        {(Array.isArray(section.table.headers) ? section.table.headers : []).map((h: string) => (
                          <th key={h} className="p-3">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {(Array.isArray(section.table.rows) ? section.table.rows : []).map((row: string[], rIdx: number) => (
                        <tr
                          key={rIdx}
                          className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}
                        >
                          {(Array.isArray(row) ? row : []).map((cell: string, cIdx: number) => (
                            <td key={cIdx} className="p-3 text-slate-800 font-medium">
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
        )}

        {/* Clean Notutorr Publication Footer */}
        <div className="mt-10 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] text-slate-500 font-sans">
          <span className="font-semibold text-[#0B1E47]">Notutorr &bull; {subjectName}</span>
          <span className="text-[#0047B3] font-semibold">www.notutorr.com</span>
          <span>&copy; Notutorr &bull; All Rights Reserved</span>
        </div>
      </div>
      )}
    </div>
  );
};
