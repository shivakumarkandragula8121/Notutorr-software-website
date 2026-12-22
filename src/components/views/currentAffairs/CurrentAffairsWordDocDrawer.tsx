import React, { useState } from 'react';
import { DailyCurrentAffairsTopic } from '../../../types/currentAffairs';
import { Download, FileText, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { downloadCurrentAffairsArticlePDF } from '../../../utils/currentAffairsPdfDownload';

interface CurrentAffairsWordDocDrawerProps {
  topic: DailyCurrentAffairsTopic;
  onClose?: () => void;
}

/**
 * Clean, distraction-free white-paper reading view inspired by top UPSC editorial platforms.
 * Flowing article typography with embedded attributed visuals — zero nested card/box clutter.
 */
export const CurrentAffairsWordDocDrawer: React.FC<CurrentAffairsWordDocDrawerProps> = ({
  topic,
}) => {
  const doc = topic.wordDocument;
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [revealedLegacyIdx, setRevealedLegacyIdx] = useState<Record<number, boolean>>({});

  const handlePreventCopy = (e: React.ClipboardEvent) => {
    e.preventDefault();
  };

  const handleDownloadPDF = () => {
    downloadCurrentAffairsArticlePDF(doc, topic.topicName, topic.paperName, topic.displayDate);
  };

  // Render inline **bold** and *italic* markdown cleanly on white paper
  const renderRichText = (text: string) => {
    if (!text) return null;
    const parts = text.split(/(\*\*.*?\*\*|\*[^*\n]+?\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold" style={{ color: '#0f172a' }}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return (
          <em key={idx} className="italic" style={{ color: '#1e293b' }}>
            {part.slice(1, -1)}
          </em>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const splitSentences = (text: string): string[] =>
    text
      .split(/(?<=[.!?])\s+(?=[A-Z0-9‘“"'])/)
      .map((s) => s.trim())
      .filter(Boolean);

  const renderScannableBlock = (text: string, idx: number, keepLeadPara = false) => {
    const trimmed = String(text || '').trim();
    if (!trimmed) return null;

    // Handle explicit markdown bullets or **Subheading** blocks
    const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const hasMarkdownBullets = lines.some((l) => /^[-•*]\s+/.test(l));
    if (hasMarkdownBullets) {
      return (
        <div key={idx} className="space-y-2 mt-3 first:mt-0">
          {lines.map((line, lIdx) => {
            if (/^\*\*[^*]+\*\*$/.test(line)) {
              return (
                <h4 key={lIdx} className="text-[15px] font-bold pt-2 first:pt-0" style={{ color: '#0f2447' }}>
                  {line.slice(2, -2)}
                </h4>
              );
            }
            if (/^[-•*]\s+/.test(line)) {
              return (
                <div key={lIdx} className="flex items-start gap-2.5 text-[15px] leading-[1.7]" style={{ color: '#1e293b' }}>
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0f2447] shrink-0" />
                  <span>{renderRichText(line.replace(/^[-•*]\s+/, ''))}</span>
                </div>
              );
            }
            return (
              <p key={lIdx} className="text-[15px] leading-[1.75]" style={{ color: '#1e293b' }}>
                {renderRichText(line)}
              </p>
            );
          })}
        </div>
      );
    }

    const sentences = splitSentences(trimmed);
    if (keepLeadPara && sentences.length >= 3) {
      const lead = sentences.slice(0, 2).join(' ');
      const restBullets = sentences.slice(2);
      return (
        <div key={idx} className="space-y-3">
          <p className="text-[15px] leading-[1.75]" style={{ color: '#1e293b' }}>
            {renderRichText(lead)}
          </p>
          <ul className="pl-5 list-disc space-y-2 text-[15px] leading-[1.7]" style={{ color: '#1e293b' }}>
            {restBullets.map((s, sIdx) => (
              <li key={sIdx}>{renderRichText(s)}</li>
            ))}
          </ul>
        </div>
      );
    }

    if (trimmed.length > 260 && sentences.length >= 2) {
      return (
        <ul key={idx} className="mt-2 pl-5 list-disc space-y-2 text-[15px] leading-[1.7]" style={{ color: '#1e293b' }}>
          {sentences.map((s, sIdx) => (
            <li key={sIdx}>{renderRichText(s)}</li>
          ))}
        </ul>
      );
    }

    return (
      <p key={idx} className="text-[15px] leading-[1.75] mt-2.5 first:mt-0 whitespace-pre-line" style={{ color: '#1e293b' }}>
        {renderRichText(trimmed)}
      </p>
    );
  };

  // Split a paragraph like "Static Foundation: ..." or markdown "### Heading" / "- **Point:** ..." cleanly
  const renderEditorialParagraph = (p: string, idx: number) => {
    const trimmed = p.trim();
    if (!trimmed) return null;

    // 1. Markdown headings: ### Heading -> clean subheading without ###
    const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      const cleanHeading = headingMatch[1].replace(/\*\*/g, '').trim();
      return (
        <h4
          key={idx}
          className="text-[15px] font-bold mt-5 first:mt-0 mb-2 pb-1 border-b border-slate-200 leading-snug"
          style={{ color: '#0f2447' }}
        >
          {cleanHeading}
        </h4>
      );
    }

    // 2. Markdown bullet lines: "- **Point:** text" -> clean bullet with bold label, no raw * or -
    if (/^[-•*]\s+/.test(trimmed)) {
      const body = trimmed.replace(/^[-•*]\s+/, '').trim();
      return (
        <div key={idx} className="flex items-start gap-2.5 mt-2 first:mt-0 text-[15px] leading-[1.7]" style={{ color: '#1e293b' }}>
          <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#0f2447] shrink-0" />
          <span>{renderRichText(body)}</span>
        </div>
      );
    }

    // 3. Plain "Subheading: body" (only when not starting with markdown ** or bullet)
    const colonIdx = trimmed.indexOf(':');
    const isLeadHeading =
      colonIdx > 2 &&
      colonIdx < 48 &&
      !trimmed.startsWith('**') &&
      !trimmed.slice(0, colonIdx).includes('http');

    if (isLeadHeading) {
      const heading = trimmed.slice(0, colonIdx).replace(/\*\*/g, '').trim();
      const rest = trimmed.slice(colonIdx + 1).replace(/^\*\*\s*/, '').trim();
      return (
        <div key={idx} className="mt-5 first:mt-0">
          <h4 className="text-[15px] font-bold mb-1.5 leading-snug" style={{ color: '#0f2447' }}>
            {heading}
          </h4>
          {rest && renderScannableBlock(rest, idx)}
        </div>
      );
    }

    return renderScannableBlock(trimmed, idx);
  };

  const images = Array.isArray(doc.imageLinks) ? doc.imageLinks.filter((i) => i && i.url) : [];

  return (
    <div className="w-full flex flex-col items-center animate-in fade-in slide-in-from-top-2 duration-200">
      {/* Slim Top Toolbar — Heading Only + Download PDF */}
      <div className="w-full max-w-4xl bg-slate-900 text-white rounded-t-2xl px-5 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileText className="w-4 h-4 text-rose-400 shrink-0" />
          <span className="text-xs sm:text-sm font-bold truncate">{doc.title}</span>
        </div>

        <button
          type="button"
          onClick={handleDownloadPDF}
          className="shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer"
          title="Download as PDF"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download PDF</span>
        </button>
      </div>

      {/* CLEAN WHITE READING PAPER — Inline #ffffff beats any global dark-mode override */}
      <article
        onCopy={handlePreventCopy}
        onCut={handlePreventCopy}
        onContextMenu={(e) => e.preventDefault()}
        className="w-full max-w-4xl border-x border-b border-slate-200 rounded-b-2xl px-6 sm:px-12 py-8 sm:py-10 shadow-lg relative overflow-hidden"
        style={{
          backgroundColor: '#ffffff',
          color: '#0f172a',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none',
        }}
      >
        {/* Subtle centered NOTUTORR watermark on white page */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none rotate-[-32deg]">
          <span
            className="text-6xl sm:text-8xl font-black tracking-[0.18em] uppercase"
            style={{ color: 'rgba(15, 23, 42, 0.035)' }}
          >
            NOTUTORR
          </span>
        </div>

        <div className="relative z-10">
          {/* Article Header */}
          <header className="pb-5 mb-7 border-b-2 border-[#0f2447]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold uppercase tracking-wider mb-2.5" style={{ color: '#64748b' }}>
              <span style={{ color: '#0f2447' }}>{topic.paperName}</span>
              <span>•</span>
              <span style={{ color: '#b45309' }}>{topic.subjectName}</span>
              <span>•</span>
              <span>{topic.source}</span>
              <span>•</span>
              <span>{topic.displayDate}</span>
            </div>

            <h1 className="text-2xl sm:text-[28px] font-serif font-extrabold leading-[1.22] tracking-tight" style={{ color: '#020617' }}>
              {doc.title}
            </h1>

            {doc.syllabusMapping.length > 0 && (
              <p className="mt-2.5 text-xs" style={{ color: '#475569' }}>
                <span className="font-semibold" style={{ color: '#1e293b' }}>Syllabus: </span>
                {doc.syllabusMapping.map((m) => `${m.paper} — ${m.topic}`).join(' | ')}
              </p>
            )}
          </header>

          {/* Why in the News? — Clean open prose with thin left bar */}
          <section className="mb-7">
            <h2 className="text-base font-bold mb-2 border-l-4 border-amber-500 pl-3" style={{ color: '#0f2447' }}>
              Why in the News?
            </h2>
            {renderScannableBlock(doc.context, 0, true)}
          </section>

          {/* Embedded Real Attributed Images & Maps */}
          {images.length > 0 && (
            <section className="my-7">
              <div
                className={`grid gap-5 ${
                  images.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                }`}
              >
                {images.map((img, idx) => (
                  <figure key={idx} className="m-0">
                    <div className="overflow-hidden rounded-lg border border-slate-200" style={{ backgroundColor: '#f8fafc' }}>
                      <img
                        src={img.url}
                        alt={img.caption || doc.title}
                        loading="lazy"
                        className="w-full max-h-[360px] object-contain mx-auto block"
                        style={{ backgroundColor: '#f8fafc' }}
                      />
                    </div>
                    {img.caption && (
                      <figcaption className="mt-1.5 text-[11.5px] leading-snug italic text-center" style={{ color: '#475569' }}>
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* Detailed Flowing Analysis (No boxes!) */}
          {doc.detailedAnalysis.length > 0 && (
            <section className="mb-7 pt-6 border-t border-slate-200">
              <h2 className="text-base font-bold mb-3 border-l-4 border-[#0f2447] pl-3" style={{ color: '#0f2447' }}>
                Background, Analysis &amp; Way Forward
              </h2>
              {doc.detailedAnalysis.map((sec, idx) => (
                <div key={idx} className="mt-3 first:mt-0">
                  {sec.paragraphs.map((p, pIdx) => renderEditorialParagraph(p, pIdx))}
                  {sec.bulletPoints && sec.bulletPoints.length > 0 && (
                    <ul className="mt-3 pl-5 list-disc space-y-1.5 text-[15px] text-slate-800 leading-[1.7]">
                      {sec.bulletPoints.map((bp, bIdx) => (
                        <li key={bIdx}>{renderRichText(bp)}</li>
                      ))}
                    </ul>
                  )}
                  {sec.tableData && (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-sm border-collapse border border-slate-300">
                        <thead className="bg-[#0f2447] text-white">
                          <tr>
                            {sec.tableData.headers.map((th, hIdx) => (
                              <th key={hIdx} className="px-3 py-2 font-semibold border border-slate-300">
                                {th}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sec.tableData.rows.map((row, rIdx) => (
                            <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="px-3 py-2 text-slate-800 border border-slate-300">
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
            </section>
          )}

          {/* Prelims Quick Facts — Clean simple bullets */}
          {doc.keyHighlights.length > 0 && (
            <section className="mb-7 pt-6 border-t border-slate-200">
              <h2 className="text-base font-bold mb-2.5 border-l-4 border-emerald-600 pl-3" style={{ color: '#0f2447' }}>
                Key Facts for Prelims
              </h2>
              <ul className="pl-5 list-disc space-y-1.5 text-[15px] leading-[1.7]" style={{ color: '#1e293b' }}>
                {doc.keyHighlights.map((fact, idx) => (
                  <li key={idx}>{renderRichText(fact)}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Interactive Clickable Prelims MCQ (No Answer Spoiler!) */}
          {doc.prelimsMcq && (
            <section className="mb-7 pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-base font-bold border-l-4 border-indigo-600 pl-3" style={{ color: '#0f2447' }}>
                  Prelims Practice Question
                </h2>
                {selectedOption && (
                  <button
                    type="button"
                    onClick={() => setSelectedOption(null)}
                    className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer hover:underline"
                    style={{ color: '#475569' }}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <p className="text-[15px] font-semibold whitespace-pre-line leading-relaxed mb-3.5" style={{ color: '#0f172a' }}>
                {doc.prelimsMcq.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                {doc.prelimsMcq.options.map((optText, optIdx) => {
                  const optKey = ['A', 'B', 'C', 'D'][optIdx] || String(optIdx + 1);
                  const correctKey = (doc.prelimsMcq?.correctAnswer || 'A').trim().toUpperCase();
                  const isAnswered = selectedOption !== null;
                  const isSelected = selectedOption === optKey;
                  const isCorrect = optKey === correctKey;

                  let borderCol = '#cbd5e1';
                  let bgCol = '#f8fafc';
                  let textCol = '#0f172a';
                  if (isAnswered) {
                    if (isCorrect) {
                      borderCol = '#16a34a';
                      bgCol = '#f0fdf4';
                      textCol = '#14532d';
                    } else if (isSelected && !isCorrect) {
                      borderCol = '#dc2626';
                      bgCol = '#fef2f2';
                      textCol = '#7f1d1d';
                    }
                  }

                  return (
                    <button
                      key={optKey}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => setSelectedOption(optKey)}
                      className={`text-left px-3.5 py-2.5 rounded-lg border text-[14px] flex items-start gap-2.5 transition-all ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer hover:border-indigo-500'
                      }`}
                      style={{ backgroundColor: bgCol, borderColor: borderCol, color: textCol }}
                    >
                      <span
                        className="font-bold shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs border"
                        style={{
                          borderColor: borderCol,
                          backgroundColor: '#ffffff',
                          color: textCol,
                        }}
                      >
                        {optKey}
                      </span>
                      <span className="leading-snug flex-1">{optText}</span>
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#16a34a' }} />
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#dc2626' }} />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption && doc.prelimsMcq.explanation && (
                <div
                  className="mt-3 p-3.5 rounded-lg border text-[14px] leading-[1.65]"
                  style={{
                    backgroundColor: '#f8fafc',
                    borderColor: '#cbd5e1',
                    color: '#1e293b',
                  }}
                >
                  <strong style={{ color: '#0f2447' }}>
                    {selectedOption === doc.prelimsMcq.correctAnswer.trim().toUpperCase()
                      ? 'Correct! '
                      : `Correct Answer: (${doc.prelimsMcq.correctAnswer}) · `}
                  </strong>
                  {renderRichText(doc.prelimsMcq.explanation)}
                </div>
              )}
            </section>
          )}

          {/* Legacy Prelims Pointers (toggle reveal so no spoiler) */}
          {!doc.prelimsMcq && doc.prelimsPointers && doc.prelimsPointers.length > 0 && (
            <section className="mb-7 pt-6 border-t border-slate-200">
              <h2 className="text-base font-bold mb-3 border-l-4 border-indigo-600 pl-3" style={{ color: '#0f2447' }}>
                Prelims Practice Question
              </h2>
              {doc.prelimsPointers.map((pointer, idx) => (
                <div key={idx} className="mb-4 last:mb-0">
                  <p className="text-[14.5px] font-semibold whitespace-pre-line leading-relaxed mb-2" style={{ color: '#0f172a' }}>
                    {pointer.title}
                  </p>
                  {revealedLegacyIdx[idx] ? (
                    <p className="text-[14.5px] leading-[1.7] whitespace-pre-line pl-3 border-l-2 border-indigo-200" style={{ color: '#334155' }}>
                      {renderRichText(pointer.explanation)}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setRevealedLegacyIdx((p) => ({ ...p, [idx]: true }))}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer"
                      style={{ backgroundColor: '#eef2ff', borderColor: '#a5b4fc', color: '#3730a3' }}
                    >
                      Reveal Answer &amp; Explanation
                    </button>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Mains Practice Question — Clean open typography */}
          {doc.mainsPracticeQuestion && (
            <section className="mb-7 pt-6 border-t border-slate-200">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <h2 className="text-base font-bold border-l-4 border-rose-600 pl-3" style={{ color: '#0f2447' }}>
                  Mains Practice Question
                </h2>
                <span className="text-xs font-semibold" style={{ color: '#64748b' }}>
                  {doc.mainsPracticeQuestion.marks} Marks · {doc.mainsPracticeQuestion.wordLimit} Words
                </span>
              </div>
              <p className="text-[15.5px] font-serif italic leading-relaxed mb-3" style={{ color: '#0f172a' }}>
                “{doc.mainsPracticeQuestion.question}”
              </p>
              <div className="text-[14.5px] leading-[1.7] space-y-2" style={{ color: '#1e293b' }}>
                <p>
                  <strong style={{ color: '#0f2447' }}>Answer Framework: </strong>
                  {doc.mainsPracticeQuestion.framework.introduction}
                </p>
                {doc.mainsPracticeQuestion.framework.bodyDimensions.length > 0 && (
                  <ul className="pl-5 list-disc space-y-1">
                    {doc.mainsPracticeQuestion.framework.bodyDimensions.map((dim, dIdx) => (
                      <li key={dIdx}>{dim}</li>
                    ))}
                  </ul>
                )}
                {doc.mainsPracticeQuestion.framework.conclusion && (
                  <p>
                    <strong style={{ color: '#0f2447' }}>Conclusion: </strong>
                    {doc.mainsPracticeQuestion.framework.conclusion}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Clean Source Line */}
          <footer className="pt-4 border-t border-slate-200 text-xs" style={{ color: '#64748b' }}>
            <strong style={{ color: '#334155' }}>Source:</strong> {doc.sourcesAttribution}
          </footer>
        </div>
      </article>
    </div>
  );
};
