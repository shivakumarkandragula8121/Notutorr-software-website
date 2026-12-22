import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  CheckCircle2,
  XCircle,
  TrendingUp,
  AlertTriangle,
  BookOpen,
  BarChart3,
  Loader2,
} from 'lucide-react';
import { PracticeAttemptRecord } from '../../../data/practiceAssessmentData';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from '../../../assets';
import { downloadPracticeReportPdf } from '../../../utils/practiceReportPdf';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

interface ExamReportCardViewProps {
  attempt: PracticeAttemptRecord;
  onBackToHistory: () => void;
}

export const ExamReportCardView: React.FC<ExamReportCardViewProps> = ({
  attempt,
  onBackToHistory,
}) => {
  const [mistakeFilter, setMistakeFilter] = useState<'all' | 'incorrect' | 'correct' | 'unanswered'>('incorrect');
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const visibleRecords = useMemo(() => {
    if (mistakeFilter === 'all') return attempt.questionRecords;
    if (mistakeFilter === 'incorrect') return attempt.questionRecords.filter((r) => r.result === 'Incorrect');
    if (mistakeFilter === 'correct') return attempt.questionRecords.filter((r) => r.result === 'Correct');
    return attempt.questionRecords.filter((r) => r.result === 'Unanswered');
  }, [attempt.questionRecords, mistakeFilter]);

  const handleDownloadPdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadPracticeReportPdf(attempt);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-text animate-in fade-in duration-200 bg-[#080C13]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-10 space-y-6 flex-1">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToHistory}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-bold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#3294FF]" />
            <span>Back to My History</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isDownloadingPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-md shadow-[#1677F8]/20 transition-all cursor-pointer active:scale-95"
          >
            {isDownloadingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{isDownloadingPdf ? 'Generating PDF Report...' : 'Download Detailed PDF Report'}</span>
          </button>
        </div>

        {/* OFFICIAL REPORT HEADER */}
        <div className="p-6 rounded-2xl bg-[#172235] border border-[#293A52] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={NOTUTORR_LOGO}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
              }}
              alt="Notutorr"
              className="w-12 h-12 rounded-xl object-cover border border-[#293A52]"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#3294FF]">
                  NOTUTORR OFFICIAL ASSESSMENT REPORT CARD
                </span>
                {attempt.isSamplePrototype && (
                  <span className="px-2 py-0.5 rounded bg-[#141B26] border border-[#293A52] text-[10px] text-[#A6B1C2] font-semibold">
                    Sample Prototype Data
                  </span>
                )}
              </div>
              <h1 className="font-playfair text-xl sm:text-2xl font-black text-[#F4F7FC] mt-0.5">
                {attempt.examinationName}
              </h1>
              <p className="text-xs text-[#A6B1C2] mt-1">
                Candidate: <strong className="text-[#F4F7FC]">{attempt.candidateName}</strong>
                {attempt.district && attempt.state ? ` · ${attempt.district}, ${attempt.state}` : ''}
                {' · '}Date: <strong className="text-[#F4F7FC]">{attempt.dateFormatted}</strong>
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141B26] border border-[#293A52] text-left md:text-right shrink-0">
            <span className="block text-[10px] font-bold uppercase text-[#778397]">Unique Attempt ID</span>
            <span className="font-mono text-xs font-bold text-[#3294FF]">{attempt.id}</span>
          </div>
        </div>

        {/* PERFORMANCE SUMMARY (8 METRICS) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: 'Total Questions', value: String(attempt.totalQuestions), color: 'text-[#F4F7FC]' },
            { label: 'Attempted', value: String(attempt.attempted), color: 'text-[#F4F7FC]' },
            { label: 'Correct', value: String(attempt.correct), color: 'text-emerald-400' },
            { label: 'Incorrect', value: String(attempt.incorrect), color: 'text-rose-400' },
            { label: 'Unanswered', value: String(attempt.unanswered), color: 'text-[#A6B1C2]' },
            { label: 'Negative Marks', value: `-${attempt.negativeMarks.toFixed(2)}`, color: 'text-rose-400' },
            { label: 'Final Score', value: `${attempt.finalScore.toFixed(2)}`, color: 'text-[#3294FF]' },
            { label: 'Accuracy %', value: `${attempt.accuracy}%`, color: 'text-emerald-400' },
          ].map((m) => (
            <div key={m.label} className="p-3.5 rounded-xl bg-[#172235] border border-[#293A52]">
              <span className="block text-[10px] font-bold uppercase text-[#778397] mb-1 truncate">
                {m.label}
              </span>
              <span className={`text-lg font-black font-mono ${m.color}`}>{m.value}</span>
            </div>
          ))}
        </div>

        {/* SUBJECT ANALYSIS + STRENGTH / WEAKNESS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Subject Analysis */}
          <div className="lg:col-span-6 p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#3294FF]" />
              <span>Subject-Wise Performance</span>
            </h3>

            <div className="space-y-3">
              {attempt.subjectAnalysis.map((sub) => (
                <div key={sub.subject} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#F4F7FC]">{sub.subject}</span>
                    <span className="text-[11px] font-mono text-[#A6B1C2]">
                      {sub.correct}/{sub.attempted} attempted · <strong className="text-[#3294FF]">{sub.accuracy}%</strong>
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#141B26] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        sub.accuracy >= 70
                          ? 'bg-emerald-500'
                          : sub.accuracy >= 50
                            ? 'bg-[#1677F8]'
                            : 'bg-amber-500'
                      }`}
                      style={{ width: `${sub.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Strengths + Weaknesses + Revision Strategy */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Strengths */}
              <div className="p-4 rounded-2xl bg-[#172235] border border-[#293A52] space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  <span>Strength Analysis</span>
                </h4>
                <ul className="space-y-2 text-xs">
                  {attempt.strengths.map((s, idx) => (
                    <li key={idx} className="p-2.5 rounded-xl bg-[#141B26] border border-[#293A52]">
                      <div className="font-bold text-[#F4F7FC]">{s.subject}</div>
                      <div className="text-[10px] text-[#3294FF] font-semibold">{s.topic}</div>
                      <p className="text-[11px] text-[#A6B1C2] mt-0.5">{s.note}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="p-4 rounded-2xl bg-[#172235] border border-[#293A52] space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Weakness Analysis</span>
                </h4>
                <ul className="space-y-2 text-xs">
                  {attempt.weaknesses.length === 0 ? (
                    <li className="text-[#A6B1C2] text-[11px]">No recurring weak pockets flagged.</li>
                  ) : (
                    attempt.weaknesses.map((w, idx) => (
                      <li key={idx} className="p-2.5 rounded-xl bg-[#141B26] border border-[#293A52]">
                        <div className="font-bold text-[#F4F7FC]">{w.subject}</div>
                        <div className="text-[10px] text-amber-400 font-semibold">{w.topic}</div>
                        <p className="text-[11px] text-[#A6B1C2] mt-0.5">{w.note}</p>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>

            {/* Revision Strategy */}
            <div className="p-4 rounded-2xl bg-[#172235] border border-[#293A52] space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#3294FF] flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                <span>Recommended Revision Strategy</span>
              </h4>
              <ul className="space-y-1.5 text-xs text-[#A6B1C2] list-disc pl-4">
                {attempt.revisionStrategy.map((step, idx) => (
                  <li key={idx} className="leading-relaxed">{step}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* QUESTION-WISE MISTAKE ANALYSIS TABLE */}
        <div className="rounded-2xl bg-[#172235] border border-[#293A52] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#293A52] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC]">
                Question-Wise Mistake Analysis
              </h3>
              <p className="text-[11px] text-[#778397] mt-0.5">
                Review option deviations, conceptual gaps, and corrective action items.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'incorrect' as const, label: `Mistakes (${attempt.incorrect})` },
                { id: 'unanswered' as const, label: `Unanswered (${attempt.unanswered})` },
                { id: 'correct' as const, label: `Correct (${attempt.correct})` },
                { id: 'all' as const, label: `All (${attempt.totalQuestions})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setMistakeFilter(pill.id)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    mistakeFilter === pill.id
                      ? 'bg-[#1677F8] text-white'
                      : 'bg-[#141B26] border border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC]'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#141B26] border-b border-[#293A52] text-[10px] uppercase tracking-wider text-[#778397]">
                  <th className="py-3 px-3 font-bold">Q. No</th>
                  <th className="py-3 px-3 font-bold">Subject</th>
                  <th className="py-3 px-3 font-bold">Topic</th>
                  <th className="py-3 px-3 font-bold text-center">Your Ans</th>
                  <th className="py-3 px-3 font-bold text-center">Correct</th>
                  <th className="py-3 px-3 font-bold text-center">Result</th>
                  <th className="py-3 px-3 font-bold min-w-[220px]">Explanation of Mistake</th>
                  <th className="py-3 px-4 font-bold min-w-[200px]">Recommended Improvement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#293A52]/70">
                {visibleRecords.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-[#778397] text-xs">
                      No questions in this filter category.
                    </td>
                  </tr>
                ) : (
                  visibleRecords.map((rec) => (
                    <tr key={rec.questionNumber} className="hover:bg-[#1B293D]/50 align-top">
                      <td className="py-3 px-3 font-mono font-bold text-[#F4F7FC]">Q.{rec.questionNumber}</td>
                      <td className="py-3 px-3 font-semibold text-[#F4F7FC] whitespace-nowrap">{rec.subject}</td>
                      <td className="py-3 px-3 text-[#A6B1C2]">{rec.topic}</td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-[#F4F7FC]">
                        {rec.studentAnswer || '—'}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-emerald-400">
                        {rec.correctAnswer}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            rec.result === 'Correct'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : rec.result === 'Incorrect'
                                ? 'bg-rose-500/15 text-rose-400'
                                : 'bg-[#141B26] text-[#778397] border border-[#293A52]'
                          }`}
                        >
                          {rec.result === 'Correct' && <CheckCircle2 className="w-3 h-3" />}
                          {rec.result === 'Incorrect' && <XCircle className="w-3 h-3" />}
                          <span>{rec.result}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#A6B1C2] leading-relaxed">{rec.explanationOfMistake}</td>
                      <td className="py-3 px-4 text-[#3294FF] leading-relaxed">{rec.recommendedImprovement}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <NotutorrWatermarkFooter text="Notutorr IAS Academy · Examination Performance Report" />
    </div>
  );
};
