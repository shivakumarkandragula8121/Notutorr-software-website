import React from 'react';
import { Download, Sparkles, Lock, Clock, Zap, BookCheck, CheckCircle2 } from 'lucide-react';
import { TopicItem } from '../../../types/learningSpace';
import { downloadTopicDocumentPDF } from '../../../utils/documentDownload';
import { ExactDocumentViewer } from './ExactDocumentViewer';
import { TopicResourceEmptyState } from './TopicResourceEmptyState';

interface TopicRevisionNotesDrawerProps {
  topic: TopicItem;
  subjectName: string;
  isCompleted?: boolean;
  onMarkCompleted?: () => void;
}

export const TopicRevisionNotesDrawer: React.FC<TopicRevisionNotesDrawerProps> = ({
  topic,
  subjectName,
  isCompleted = false,
  onMarkCompleted,
}) => {
  const revNotes = topic.revisionNotes as any;
  const sections = Array.isArray(revNotes?.sections) ? revNotes.sections : [];
  const htmlContent = typeof revNotes?.htmlContent === 'string' ? revNotes.htmlContent.trim() : '';
  const uploadedDocUrl: string | undefined =
    revNotes?.fileUrl ||
    (typeof revNotes?.pdfDataUrl === 'string' && revNotes.pdfDataUrl.trim()
      ? revNotes.pdfDataUrl
      : undefined);
  const uploadedDocType: 'docx' | 'pdf' =
    revNotes?.fileType === 'pdf' || uploadedDocUrl?.toLowerCase().endsWith('.pdf') ? 'pdf' : 'docx';

  const hasStructuredSections = sections.some((s: any) =>
    Boolean(
      (s?.heading && String(s.heading).trim()) ||
        (Array.isArray(s?.content) && s.content.some((c: any) => Boolean(c && String(c).trim())))
    )
  );
  const hasTextRevisionMaterial = Boolean(htmlContent || hasStructuredSections);
  const hasContent = Boolean(revNotes && (hasTextRevisionMaterial || uploadedDocUrl));

  if (!hasContent) {
    return (
      <TopicResourceEmptyState
        icon={Zap}
        title="No Result"
        description="Quick revision notes have not been uploaded for this chapter yet."
      />
    );
  }

  const safeTitle = revNotes.title || `${topic.title} — Quick Revision Notes`;
  const safeSubtitle = revNotes.subtitle || '';
  const safeReadTime = revNotes.readTime || '5 min quick glance';
  const safeLastUpdated = revNotes.lastUpdated || '—';

  const handleDownloadPDF = () => {
    if (uploadedDocUrl && (uploadedDocUrl.startsWith('/api/') || uploadedDocUrl.startsWith('http'))) {
      const a = document.createElement('a');
      a.href = uploadedDocUrl;
      a.download = revNotes?.sourceDocxName || revNotes?.pdfFileName || `${safeTitle}.${uploadedDocType}`;
      a.click();
      return;
    }
    downloadTopicDocumentPDF(
      {
        ...revNotes,
        title: safeTitle,
        subtitle: safeSubtitle,
        readTime: safeReadTime,
        lastUpdated: safeLastUpdated,
        sections,
      },
      subjectName,
      'Revision Notes'
    );
  };

  const handlePreventCopy = (e: React.ClipboardEvent) => {
    e.preventDefault();
  };

  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-200">
      {/* 1. DOCUMENT ACTION TOOLBAR */}
      <div className="keep-paper-white w-full max-w-4xl bg-white border border-slate-200 rounded-t-2xl p-3 sm:px-6 sm:py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-950 truncate">
                {safeTitle}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/80 text-amber-800 text-[10px] font-semibold border border-amber-200">
                <Lock className="w-2.5 h-2.5 text-amber-700" />
                Protected Revision Synopsis
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-amber-800/80 mt-0.5">
              <span className="flex items-center gap-1 font-medium">
                <Clock className="w-3 h-3 text-amber-700" />
                {safeReadTime}
              </span>
              <span>•</span>
              <span>Updated: {safeLastUpdated}</span>
            </div>
          </div>
        </div>

        {/* Download & Mark Revised Action */}
        <div className="flex items-center gap-2">
          {onMarkCompleted && (
            <button
              type="button"
              onClick={onMarkCompleted}
              disabled={isCompleted}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isCompleted
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                  : 'bg-white hover:bg-emerald-50 text-amber-900 hover:text-emerald-700 border border-amber-200 hover:border-emerald-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCompleted ? 'Revised' : 'Mark Revised'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="group flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs hover:shadow-sm transition-all cursor-pointer active:scale-95"
            title="Download quick revision flash sheet as PDF"
          >
            <Download className="w-3.5 h-3.5 transition-transform group-hover:translate-y-0.5" />
            <span>Download Revision PDF</span>
          </button>
        </div>
      </div>

      {/* 2. PURE WHITE PAPER REVISION SHEET (OR UPLOADED FILE VIEWER IF NO TEXT) */}
      {!hasTextRevisionMaterial && uploadedDocUrl && (uploadedDocUrl.startsWith('/api/') || uploadedDocUrl.startsWith('http')) ? (
        <div className="keep-paper-white w-full max-w-4xl bg-white">
          <ExactDocumentViewer
            fileUrl={uploadedDocUrl}
            fileType={uploadedDocType}
            fileName={revNotes?.sourceDocxName || safeTitle}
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
        {/* Subtle Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none rotate-[-30deg]">
          <span className="text-6xl sm:text-8xl font-black font-serif text-slate-900 tracking-widest uppercase">
            NOTUTORR REVISION
          </span>
        </div>

        {/* Word Doc Page Header */}
        <div className="border-b-2 border-amber-600/80 pb-4 mb-6">
          <div className="flex items-center justify-between text-[11px] font-mono text-amber-800 uppercase tracking-wider mb-2">
            <span>NOTUTORR IAS ACADEMY · CSE 2027</span>
            <span>HIGH-YIELD REVISION SYNOPSIS</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900 leading-tight">
            {safeTitle}
          </h2>

          {safeSubtitle && (
            <p className="text-xs sm:text-sm text-slate-600 mt-1 font-sans">
              {safeSubtitle}
            </p>
          )}
        </div>

        {/* Revision Bullet Sections or Rich HTML Content */}
        {htmlContent ? (
          <div
            className="prose prose-sm sm:prose max-w-none text-slate-800 font-sans leading-relaxed"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        ) : (
        <div className="space-y-6 text-slate-800 font-sans leading-relaxed text-sm">
          {sections.map((section: any, sIdx: number) => (
            <div key={`${section?.heading || 'section'}-${sIdx}`} className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                {section?.heading || `Section ${sIdx + 1}`}
              </h3>

              <div className="space-y-2">
                {(Array.isArray(section?.content) ? section.content : []).map((bullet: string, bIdx: number) => (
                  <div key={bIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                    <BookCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-1" />
                    <span className="leading-relaxed">{bullet}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        )}

        {/* Word Doc Page Footer */}
        <div className="mt-8 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] text-slate-400 font-sans">
          <span>Last-Mile Revision Sheet · Read Time: {safeReadTime}</span>
          <span>© Notutorr IAS Academy · Copying and Redistribution Prohibited</span>
        </div>
      </div>
      )}
    </div>
  );
};
