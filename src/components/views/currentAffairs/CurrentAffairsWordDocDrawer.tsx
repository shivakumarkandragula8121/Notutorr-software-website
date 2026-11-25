import React from 'react';
import { Download, FileText, Lock, Clock, BookOpen, Sparkles, AlertCircle } from 'lucide-react';
import { DailyCurrentAffairsTopic } from '../../../types/currentAffairs';
import { downloadCurrentAffairsArticlePDF } from '../../../utils/currentAffairsPdfDownload';

interface CurrentAffairsWordDocDrawerProps {
  topic: DailyCurrentAffairsTopic;
}

const renderFormattedText = (text: string) => {
  if (!text) return null;
  const imageRegex = /!\[(.*?)\]\((.*?)\)/g;
  if (!imageRegex.test(text)) return text;

  imageRegex.lastIndex = 0;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = imageRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const altText = match[1] || 'Infographic Diagram';
    const imgSrc = match[2];
    parts.push(
      <figure key={match.index} className="my-3 flex flex-col items-center">
        <div className="max-w-xl max-h-[360px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50">
          <img
            src={imgSrc}
            alt={altText}
            className="w-full h-auto object-cover max-h-[350px]"
            loading="lazy"
          />
        </div>
        {altText && (
          <figcaption className="text-[11px] text-slate-500 font-sans italic mt-1.5 text-center">
            {altText}
          </figcaption>
        )}
      </figure>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
};

export const CurrentAffairsWordDocDrawer: React.FC<CurrentAffairsWordDocDrawerProps> = ({ topic }) => {
  const doc = topic.wordDocument;

  const handleDownloadPDF = () => {
    downloadCurrentAffairsArticlePDF(doc, topic.topicName, topic.paperName, topic.displayDate);
  };

  const handlePreventCopy = (e: React.ClipboardEvent) => {
    e.preventDefault();
  };

  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-200">
      {/* 1. DOCUMENT ACTION TOOLBAR */}
      <div className="w-full max-w-4xl bg-white border border-[#E8E5DF] rounded-t-2xl p-3 sm:px-6 sm:py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 truncate">
                {doc.title}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                <Lock className="w-2.5 h-2.5 text-slate-500" />
                Copy-Protected Doc
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {doc.readTime}
              </span>
              <span>•</span>
              <span>Source: {doc.sourceCitation}</span>
              <span>•</span>
              <span>Updated: {doc.lastUpdated}</span>
            </div>
          </div>
        </div>

        {/* Download PDF Action */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="group flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs hover:shadow-sm transition-all cursor-pointer active:scale-95"
            title="Download formatted editorial dossier as PDF"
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
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.025] select-none rotate-[-30deg]">
          <span className="text-6xl sm:text-8xl font-black font-serif text-slate-900 tracking-widest uppercase">
            NOTUTORR IAS
          </span>
        </div>

        {/* Word Doc Page Header */}
        <div className="border-b-2 border-slate-900/80 pb-4 mb-6">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2">
            <span>NOTUTORR IAS ACADEMY · CSE 2027</span>
            <span>DAILY CURRENT AFFAIRS DOSSIER</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900 leading-tight">
            {doc.title}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-sans">
            {doc.subtitle}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[11px] font-semibold border border-rose-200">
              📰 {doc.sourceCitation}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold border border-blue-200">
              📚 {topic.paperTag}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[11px] font-semibold border border-amber-200">
              📅 {topic.displayDate}
            </span>
          </div>
        </div>

        {/* Section 1: Syllabus Mapping */}
        <div className="mb-6">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            <span>1. Syllabus Mapping & Exam Linkage</span>
          </div>
          <div className="space-y-2">
            {doc.syllabusMapping.map((map, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-bold text-blue-700 uppercase tracking-wide">
                    [{map.paper}]
                  </span>
                  <p className="text-slate-700 mt-0.5 font-medium leading-relaxed">
                    {map.topic}
                  </p>
                </div>
                <span className="shrink-0 px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                  {map.relevanceType}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Context & Why in the News? */}
        <div className="mb-6">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>2. Context & Why in the News?</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 font-serif leading-relaxed text-justify bg-[#FAFAF9] p-4 rounded-xl border border-[#E7E5E4]">
            {doc.context}
          </p>
        </div>

        {/* Section 3: Key Highlights & Core Data */}
        <div className="mb-6">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>3. Key Highlights & Factual Data</span>
          </div>
          <ul className="space-y-2">
            {doc.keyHighlights.map((highlight, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                <div className="font-serif w-full">{renderFormattedText(highlight)}</div>
              </li>
            ))}
          </ul>
        </div>

        {/* Section 4: In-depth Editorial Analysis */}
        <div className="mb-6">
          <div className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
            <span>4. In-depth Editorial Analysis</span>
          </div>
          <div className="space-y-4">
            {doc.detailedAnalysis.map((sec, idx) => (
              <div key={idx} className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 border-l-3 border-amber-500 pl-2 mb-2">
                  {sec.heading}
                </h4>
                {sec.paragraphs.map((p, pIdx) => (
                  <div key={pIdx} className="text-xs sm:text-sm text-slate-700 font-serif leading-relaxed mb-2 text-justify">
                    {renderFormattedText(p)}
                  </div>
                ))}
                {sec.bulletPoints && sec.bulletPoints.length > 0 && (
                  <ul className="space-y-1.5 mt-2 pl-4 list-disc text-xs sm:text-sm text-slate-700 font-serif">
                    {sec.bulletPoints.map((bp, bIdx) => (
                      <li key={bIdx}>{renderFormattedText(bp)}</li>
                    ))}
                  </ul>
                )}
                {sec.tableData && (
                  <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-xs font-sans">
                      <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                        <tr>
                          {sec.tableData.headers.map((th, hIdx) => (
                            <th key={hIdx} className="px-3 py-2">
                              {th}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {sec.tableData.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-3 py-2 text-slate-700">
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
        </div>

        {/* Section 5: Prelims Focus / Micro-Concepts */}
        {doc.prelimsPointers && doc.prelimsPointers.length > 0 && (
          <div className="mb-6">
            <div className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-2">
              <span>5. Prelims Focus & Micro-Concepts</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {doc.prelimsPointers.map((pointer, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs"
                >
                  <span className="font-bold text-amber-900 block mb-1">
                    ⚡ {pointer.title}
                  </span>
                  <p className="text-amber-950 font-serif leading-relaxed">
                    {pointer.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 6: Mains Answer Writing Drill */}
        {doc.mainsPracticeQuestion && (
          <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                6. Mains Answer Writing Practice
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-slate-200 text-[10px] font-medium border border-white/20">
                {doc.mainsPracticeQuestion.marks} Marks · {doc.mainsPracticeQuestion.wordLimit} Words
              </span>
            </div>
            <p className="text-xs sm:text-sm font-serif italic text-slate-100 mb-3 leading-relaxed">
              &ldquo;{doc.mainsPracticeQuestion.question}&rdquo;
            </p>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-[11px] text-slate-300 font-sans space-y-1.5">
              <div className="font-bold text-amber-300">Structured Answering Framework:</div>
              <div>
                <strong className="text-white">Intro:</strong> {doc.mainsPracticeQuestion.framework.introduction}
              </div>
              <div>
                <strong className="text-white">Body Dimensions:</strong>
                <ul className="list-disc pl-4 mt-1 space-y-1 text-slate-300">
                  {doc.mainsPracticeQuestion.framework.bodyDimensions.map((dim, dIdx) => (
                    <li key={dIdx}>{dim}</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong className="text-white">Conclusion / Way Forward:</strong> {doc.mainsPracticeQuestion.framework.conclusion}
              </div>
            </div>
          </div>
        )}

        {/* Section 7: Source Attribution */}
        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-500">
          <div>
            <strong className="text-slate-700">Official Attribution:</strong> {doc.sourcesAttribution}
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            Strictly Non-Editable · Protected Copy
          </div>
        </div>
      </div>
    </div>
  );
};
