import React from 'react';
import { AlertTriangle, CheckCircle2, Download, Loader2, X, XCircle } from 'lucide-react';
import owlLogoUrl from '../../assets/images/colorful_owl_logo.png';

export interface MarkSheetPreviewData {
  evaluationId: string;
  generatedAt: string;
  studentName: string;
  paper: string;
  subject: string;
  topic: string;
  questionText: string;
  maxMarks: number;
  marksObtained: number;
  percentage: number;
  performanceBand: string;
  wordLimit: number;
  actualWords: number;
  verdict: string;
  positives: string[];
  negatives: string[];
  criteria: Array<{
    criterion: string;
    weightPercent: number;
    scoreOutOf10: number;
    marksObtained: number;
    maxMarks: number;
    justification: string;
  }>;
  keyCorrection: {
    hasError: boolean;
    incorrectStatement: string;
    correctedStatement: string;
    whyItMatters: string;
  };
  improvementPlan: string[];
  thoughtProvokingQuestion: string;
  validation: {
    isValid: boolean;
    mismatchFlags: string[];
  };
}

interface MainsMarkSheetPreviewModalProps {
  open: boolean;
  onClose: () => void;
  markSheet: MarkSheetPreviewData | null;
  loading?: boolean;
  downloading?: boolean;
  onDownload: () => void;
}

export const MainsMarkSheetPreviewModal: React.FC<MainsMarkSheetPreviewModalProps> = ({
  open,
  onClose,
  markSheet,
  loading = false,
  downloading = false,
  onDownload,
}) => {
  if (!open) return null;

  const pct = Math.max(0, Math.min(100, Number(markSheet?.percentage || 0)));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;
  const gaugeColor =
    pct >= 50 ? '#16856B' : pct >= 38 ? '#1265D8' : pct >= 25 ? '#F5A623' : '#C34B4B';

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[820px] max-h-[94vh] flex flex-col rounded-2xl bg-[#0F1723] border border-[#293A52] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Preview Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#082B59] border-b border-[#1265D8]/40 text-white shrink-0">
          <div className="flex items-center gap-2 text-xs font-bold">
            <img src={owlLogoUrl} alt="Notutorr" className="w-6 h-6 rounded bg-white p-0.5 object-contain" />
            <span>A4 Mark Sheet Preview — NOTUTORR MAINS ANSWER WRITING EVALUATION REPORT</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!markSheet || downloading}
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5A623] hover:bg-[#e59718] text-[#082B59] px-3.5 py-1.5 text-xs font-extrabold cursor-pointer disabled:opacity-50 transition"
            >
              {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>Download Mark Sheet</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close Mark Sheet preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable A4 Sheet Container */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-[#1B2538]">
          {loading || !markSheet ? (
            <div className="py-20 text-center text-xs text-[#A6B1C2] flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#1265D8]" />
              <span>Preparing Notutorr A4 Mark Sheet preview...</span>
            </div>
          ) : (
            <div className="keep-paper-white relative mx-auto bg-white text-[#142033] rounded-md shadow-2xl overflow-hidden border border-[#D4E0F0] max-w-[740px]">
              {/* Center Watermark (6% opacity) */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-0">
                <img
                  src={owlLogoUrl}
                  alt=""
                  aria-hidden="true"
                  className="w-72 h-72 object-contain opacity-[0.06] select-none"
                />
              </div>

              {/* A4 Header */}
              <div className="relative z-10 bg-[#082B59] text-white px-5 py-4 border-b-4 border-[#F5A623] flex flex-wrap items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-white border-2 border-[#F5A623] p-1 flex items-center justify-center shrink-0">
                  <img src={owlLogoUrl} alt="Notutorr Logo" className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                    NOTUTORR MAINS ANSWER WRITING EVALUATION REPORT
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-[#F5A623] text-[#082B59] font-extrabold tracking-wide text-[10px]">
                      UPSC MAINS EVALUATION
                    </span>
                    <span className="text-[#D7E4F8]">
                      Candidate: <strong>{markSheet.studentName}</strong> · {markSheet.paper} ·{' '}
                      {new Date(markSheet.generatedAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {/* A4 Body Content */}
              <div className="relative z-10 p-4 sm:p-5 space-y-3 text-xs">
                {/* Alignment Validation Flag if triggered */}
                {!markSheet.validation.isValid && (
                  <div className="rounded-lg border border-[#C34B4B] bg-[#FDF2F2] px-3.5 py-2.5 text-[11px] text-[#C34B4B] font-semibold flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold uppercase">Validation Flag — Mismatch Detected: </span>
                      {markSheet.validation.mismatchFlags.join(' ')}
                    </div>
                  </div>
                )}

                {/* Question Info + Circular Score */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-8 rounded-lg border border-[#D4E0F0] bg-white/95 overflow-hidden">
                    <div className="bg-[#F5F8FD] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#082B59] border-b border-[#D4E0F0]">
                      Question Information
                    </div>
                    <div className="p-3 space-y-2">
                      <p className="font-bold text-[#142033] leading-snug text-xs">{markSheet.questionText}</p>
                      <div className="flex flex-wrap gap-1.5 text-[10px]">
                        <span className="px-2 py-0.5 rounded bg-[#F5F8FD] border border-[#D4E0F0] text-[#1265D8] font-semibold">
                          Subject: {markSheet.subject}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#F5F8FD] border border-[#D4E0F0] text-[#1265D8] font-semibold">
                          Topic: {markSheet.topic}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#F5F8FD] border border-[#D4E0F0] text-[#082B59] font-semibold">
                          Words: {markSheet.actualWords} / {markSheet.wordLimit}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#FFF9EC] border border-[#F5A623]/50 text-[#082B59] font-bold">
                          Max Marks: {markSheet.maxMarks}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-4 rounded-lg border border-[#1265D8] bg-[#F5F8FD]/95 p-3 flex flex-col items-center justify-center text-center">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#082B59] mb-1">
                      Performance Score
                    </div>
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 92 92">
                        <circle
                          cx="46"
                          cy="46"
                          r={radius}
                          fill="none"
                          stroke="#E1E9F4"
                          strokeWidth="8"
                        />
                        <circle
                          cx="46"
                          cy="46"
                          r={radius}
                          fill="none"
                          stroke={gaugeColor}
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-sm font-extrabold text-[#082B59]">
                          {markSheet.marksObtained}/{markSheet.maxMarks}
                        </span>
                        <span className="text-[11px] font-bold" style={{ color: gaugeColor }}>
                          {pct.toFixed(1).replace(/\.0$/, '')}%
                        </span>
                      </div>
                    </div>
                    <span
                      className="mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide text-white"
                      style={{ backgroundColor: gaugeColor }}
                    >
                      {markSheet.performanceBand}
                    </span>
                  </div>
                </div>

                {/* Examiner's Verdict */}
                <div className="rounded-lg border border-[#D4E0F0] border-l-4 border-l-[#1265D8] bg-white/95 p-3">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#082B59] mb-1">
                    Examiner&apos;s Verdict
                  </div>
                  <p className="text-[11px] text-[#142033] leading-relaxed">{markSheet.verdict}</p>
                </div>

                {/* Positives & Negatives Side-by-Side */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-lg border border-[#16856B] bg-[#EEF9F5]/95 overflow-hidden">
                    <div className="bg-[#16856B] text-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Positives (Strengths Observed)</span>
                    </div>
                    <ul className="p-3 space-y-1 text-[11px] text-[#142033]">
                      {markSheet.positives.map((p, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="font-bold text-[#16856B]">+</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-[#C34B4B] bg-[#FDF2F2]/95 overflow-hidden">
                    <div className="bg-[#C34B4B] text-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Negatives (Gaps &amp; Errors)</span>
                    </div>
                    <ul className="p-3 space-y-1 text-[11px] text-[#142033]">
                      {markSheet.negatives.map((n, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="font-bold text-[#C34B4B]">-</span>
                          <span>{n}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Six-Dimensional Marks Breakdown */}
                <div className="rounded-lg border border-[#D4E0F0] bg-white/95 overflow-hidden">
                  <div className="bg-[#082B59] text-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider">
                    Marks Breakdown (Six-Dimensional Rubric)
                  </div>
                  <table className="w-full text-left text-[11px] border-collapse">
                    <thead>
                      <tr className="bg-[#F5F8FD] text-[#082B59] border-b border-[#D4E0F0]">
                        <th className="py-1.5 px-3 font-bold">Criterion</th>
                        <th className="py-1.5 px-2 font-bold hidden sm:table-cell">Remark</th>
                        <th className="py-1.5 px-2.5 text-right font-bold">Max</th>
                        <th className="py-1.5 px-3 text-right font-bold">Marks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {markSheet.criteria.map((c, idx) => (
                        <tr key={idx} className="border-b border-[#E8EEF6] even:bg-[#FAFBFD]">
                          <td className="py-1.5 px-3 font-bold text-[#142033]">
                            {c.criterion} ({c.weightPercent}%)
                          </td>
                          <td className="py-1.5 px-2 text-[#58667C] hidden sm:table-cell">{c.justification}</td>
                          <td className="py-1.5 px-2.5 text-right font-mono text-[#58667C]">
                            {c.maxMarks.toFixed(2)}
                          </td>
                          <td className="py-1.5 px-3 text-right font-mono font-bold text-[#1265D8]">
                            {c.marksObtained.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-[#FFF9EC] font-extrabold text-[#082B59]">
                        <td className="py-2 px-3" colSpan={2}>
                          FINAL TOTAL (SUM OF ALL 6 EVALUATION DIMENSIONS)
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono">{markSheet.maxMarks.toFixed(2)}</td>
                        <td className="py-2 px-3 text-right font-mono text-[#1265D8]">
                          {markSheet.marksObtained.toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Key Correction */}
                <div
                  className={`rounded-lg border border-l-4 p-3 space-y-1 text-[11px] bg-white/95 ${
                    markSheet.keyCorrection.hasError
                      ? 'border-[#C34B4B] border-l-[#C34B4B]'
                      : 'border-[#1265D8] border-l-[#F5A623]'
                  }`}
                >
                  <div
                    className={`text-[10px] font-extrabold uppercase tracking-wider ${
                      markSheet.keyCorrection.hasError ? 'text-[#C34B4B]' : 'text-[#082B59]'
                    }`}
                  >
                    {markSheet.keyCorrection.hasError
                      ? 'Key Correction (Most Important Factual / Conceptual Mistake)'
                      : 'Key Correction & Conceptual Accuracy Check'}
                  </div>
                  <div className={markSheet.keyCorrection.hasError ? 'text-[#C34B4B]' : 'text-[#16856B]'}>
                    <strong>Statement:</strong> {markSheet.keyCorrection.incorrectStatement}
                  </div>
                  <div className="text-[#142033]">
                    <strong>Corrected Statement:</strong> {markSheet.keyCorrection.correctedStatement}
                  </div>
                  <div className="text-[#58667C]">
                    <strong>Why it matters:</strong> {markSheet.keyCorrection.whyItMatters}
                  </div>
                </div>

                {/* Personal Improvement Plan */}
                <div className="rounded-lg border border-[#D4E0F0] bg-white/95 p-3 space-y-1 text-[11px]">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#082B59]">
                    Personal Improvement Plan
                  </div>
                  <ol className="list-decimal pl-4 space-y-0.5 text-[#142033]">
                    {markSheet.improvementPlan.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>

                {/* Examiner's Thought-Provoking Question */}
                <div className="rounded-lg border border-[#F5A623] border-l-4 border-l-[#F5A623] bg-[#FFF9EC]/95 p-3 text-[11px]">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#082B59] mb-1">
                    Examiner&apos;s Thought-Provoking Question (Weakest Conceptual Area)
                  </div>
                  <p className="font-bold text-[#142033]">{markSheet.thoughtProvokingQuestion}</p>
                </div>
              </div>

              {/* A4 Footer */}
              <div className="relative z-10 bg-[#F5F8FD] text-[#142033] px-5 py-3 border-t-2 border-[#1265D8] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-7 h-7 rounded bg-white border border-[#F5A623] p-0.5 flex items-center justify-center shrink-0">
                    <img src={owlLogoUrl} alt="Notutorr" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[#082B59]">
                      NOTUTORR | Built by Aspirants, Built for Aspirants.
                    </div>
                    <div className="text-[9px] text-[#58667C]">
                      Every answer you write is an opportunity to improve. Analyse your mistakes, strengthen your arguments and move one step closer to your dream of becoming a civil servant.
                    </div>
                  </div>
                </div>
                <div className="shrink-0 px-2.5 py-1 rounded bg-[#082B59] text-white text-[10px] font-bold">
                  2-Page PDF Ready
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
