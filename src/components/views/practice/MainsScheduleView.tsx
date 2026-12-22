import React from 'react';
import {
  ArrowLeft,
  Clock,
  Award,
  FileText,
  Play,
  CheckCircle2,
} from 'lucide-react';
import {
  MainsFullLengthAttemptRecord,
  MainsPaperConfig,
  getMainsPapersSchedule,
} from '../../../data/mainsPracticeData';
import { CmsExamPaper } from '../../../types/practiceCms';
import { ExamId, EXAM_WORKSPACES } from '../../../types/examination';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

interface MainsScheduleViewProps {
  examId?: ExamId;
  optionalSubject?: string;
  cmsPapers?: CmsExamPaper[];
  history: MainsFullLengthAttemptRecord[];
  onBack: () => void;
  onSelectPaper: (paper: MainsPaperConfig) => void;
}

export const MainsScheduleView: React.FC<MainsScheduleViewProps> = ({
  examId = 'UPSC_CSE',
  optionalSubject,
  cmsPapers,
  history,
  onBack,
  onSelectPaper,
}) => {
  const supportsOptional = EXAM_WORKSPACES[examId]?.supportsOptional ?? true;
  const basePapers = getMainsPapersSchedule(optionalSubject, examId);
  const papers = basePapers
    .filter((bp) => {
      if (examId !== 'UPSC_CSE') return !bp.usesOptionalSubject;
      const cms = cmsPapers?.find((cp) => cp.id === bp.id);
      return !cms || cms.availabilityStatus === 'published';
    })
    .map((bp) => {
      if (examId !== 'UPSC_CSE') return bp;
      const cms = cmsPapers?.find((cp) => cp.id === bp.id);
      if (!cms) return bp;
      const optName = optionalSubject?.trim() || 'Optional Subject';
      const resolvedName =
        cms.usesOptionalSubject
          ? bp.id === 'optional-1'
            ? `${optName} – Paper I`
            : `${optName} – Paper II`
          : cms.title;
      return {
        ...bp,
        name: resolvedName,
        paperCode: cms.paperCode || bp.paperCode,
        durationMinutes: cms.durationMinutes || bp.durationMinutes,
        maxMarks: cms.maxMarks || bp.maxMarks,
        defaultQuestionCount: cms.totalQuestions || bp.defaultQuestionCount,
        usesOptionalSubject: cms.usesOptionalSubject,
      };
    });

  const getPaperStatusLabel = (paperId: MainsPaperConfig['id']) => {
    const attempt = history.find((a) => a.paperId === paperId);
    if (!attempt) return { text: 'Not Attempted Yet', badge: 'bg-[#141B26] text-[#A6B1C2] border-[#293A52]' };
    if (attempt.pendingUploadsCount > 0) {
      return {
        text: `${attempt.answersUploadedCount} Uploaded · ${attempt.pendingUploadsCount} Pending`,
        badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      };
    }
    return {
      text: `Completed · ${attempt.evaluationStatus}`,
      badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    };
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-10 space-y-6 flex-1">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-bold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#3294FF]" />
            <span>Back to Mains Practice</span>
          </button>

          {supportsOptional ? (
            <span className="px-3 py-1 rounded-full bg-[#141B26] border border-[#293A52] text-[11px] font-semibold text-[#A6B1C2]">
              Registered Optional: <strong className="text-[#3294FF]">{optionalSubject || 'Not Set (Default)'}</strong>
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-[#141B26] border border-[#293A52] text-[11px] font-semibold text-[#A6B1C2]">
              <strong className="text-[#3294FF]">{EXAM_WORKSPACES[examId]?.name}</strong> · Written Papers Schedule
            </span>
          )}
        </div>

        {/* Heading */}
        <div>
          <h1 className="font-playfair text-2xl sm:text-3xl font-black text-[#F4F7FC] tracking-tight">
            {examId === 'UPSC_CSE'
              ? 'UPSC Civil Services Mains Examination'
              : `${EXAM_WORKSPACES[examId]?.name} Mains Examination`}
          </h1>
          <p className="text-xs sm:text-sm text-[#A6B1C2] mt-1">
            {examId === 'UPSC_CSE'
              ? 'Nine papers. One disciplined examination experience.'
              : 'Seven official written papers (Qualifying + Merit) — No Optional Subject.'}
          </p>
        </div>

        {/* 9 Paper Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {papers.map((paper) => {
            const st = getPaperStatusLabel(paper.id);
            return (
              <div
                key={paper.id}
                className="group flex flex-col justify-between p-5 rounded-2xl bg-[#172235] border border-[#293A52] hover:border-[#3294FF]/70 hover:bg-[#1B293D] shadow-sm transition-all duration-200"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#3294FF]">
                      {paper.paperCode}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.badge}`}>
                      {st.text}
                    </span>
                  </div>

                  <h2 className="text-base sm:text-lg font-bold text-[#F4F7FC] tracking-tight mb-2">
                    {paper.name}
                  </h2>

                  <ul className="space-y-1 text-xs text-[#A6B1C2] mb-4">
                    {paper.subjectsCovered.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#3294FF] shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#293A52]/80">
                  <div className="flex items-center justify-between text-[11px] text-[#A6B1C2]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-[#3294FF]" />
                      <span>{Math.round((paper.durationMinutes / 60) * 10) / 10} Hours</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Award className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{paper.maxMarks} Marks</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono">
                      <FileText className="w-3.5 h-3.5 text-[#778397]" />
                      <span>{paper.defaultQuestionCount} Qs</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPaper(paper)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-[0.98]"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Examination</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <NotutorrWatermarkFooter text="Notutorr IAS Academy · UPSC CSE Mains Schedule (9 Papers)" />
    </div>
  );
};
