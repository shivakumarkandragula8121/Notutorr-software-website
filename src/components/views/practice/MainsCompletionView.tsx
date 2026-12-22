import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  UploadCloud,
  Sparkles,
  Download,
  History,
  ArrowLeft,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { MainsFullLengthAttemptRecord, MainsQuestionAttemptState } from '../../../data/mainsPracticeData';
import { MainsExaminerModal } from '../../examiner/MainsExaminerModal';
import { examinerService } from '../../../services/examinerService';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

interface MainsCompletionViewProps {
  attempt: MainsFullLengthAttemptRecord;
  initialFocusUpload?: boolean;
  onUpdateQuestionState: (attemptId: string, qNum: number, nextState: MainsQuestionAttemptState) => void;
  onGoToHistory: () => void;
}

export const MainsCompletionView: React.FC<MainsCompletionViewProps> = ({
  attempt,
  initialFocusUpload = false,
  onUpdateQuestionState,
  onGoToHistory,
}) => {
  const firstPendingQ =
    attempt.questionsConfigured.find(
      (q) => attempt.questionStates[q.questionNumber]?.status !== 'uploaded'
    )?.questionNumber || null;

  const [activeUploadQNum, setActiveUploadQNum] = useState<number | null>(
    initialFocusUpload ? firstPendingQ : null
  );
  const [examinerTargetQNum, setExaminerTargetQNum] = useState<number | null>(null);
  const [examinerAutoResult, setExaminerAutoResult] = useState(false);

  const activeUploadQuestion = activeUploadQNum
    ? attempt.questionsConfigured.find((q) => q.questionNumber === activeUploadQNum) || null
    : null;
  const activeUploadState = activeUploadQNum ? attempt.questionStates[activeUploadQNum] : null;

  const examinerQuestion = examinerTargetQNum
    ? attempt.questionsConfigured.find((q) => q.questionNumber === examinerTargetQNum) || null
    : null;
  const examinerState = examinerTargetQNum ? attempt.questionStates[examinerTargetQNum] : null;

  const summaryCards = [
    { label: 'Total Questions', value: String(attempt.questionsConfigured.length), color: 'text-[#F4F7FC]' },
    { label: 'Answers Uploaded', value: String(attempt.answersUploadedCount), color: 'text-emerald-400' },
    { label: 'Pending Uploads', value: String(attempt.pendingUploadsCount), color: 'text-[#3294FF]' },
    { label: 'Not Attempted', value: String(attempt.notAttemptedCount), color: 'text-[#A6B1C2]' },
    { label: 'Examination Duration', value: `${attempt.timeTakenMinutes} / ${attempt.durationMinutes} min`, color: 'text-[#F4F7FC]' },
    { label: 'Submission Status', value: attempt.evaluationStatus, color: 'text-amber-400' },
  ];

  // Dedicated Pending Answer Upload view inside Completion Screen
  if (activeUploadQuestion && activeUploadState) {
    return (
      <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13]">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-10 space-y-5 flex-1">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveUploadQNum(null)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-bold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#3294FF]" />
              <span>Back to Examination Summary</span>
            </button>

            <span className="px-3 py-1 rounded-full bg-[#141B26] border border-[#293A52] text-[11px] font-semibold text-amber-400">
              Examination Timer Closed · Late Answer Upload Mode
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#1677F8] text-white font-bold">
                Question {activeUploadQuestion.questionNumber}
              </span>
              <span className="font-semibold text-[#3294FF]">{activeUploadQuestion.subject}</span>
              <span className="text-[#A6B1C2]">· {activeUploadQuestion.marks} Marks · {activeUploadQuestion.wordLimit} Words</span>
            </div>
            <p className="text-sm text-[#F4F7FC] leading-relaxed select-text">
              {activeUploadQuestion.questionText}
            </p>
          </div>

          <MainsExaminerModal
            open={true}
            onClose={() => setActiveUploadQNum(null)}
            embedded={true}
            examMode={true}
            lockInputs={true}
            initialQuestion={activeUploadQuestion.questionText}
            initialPaperName={attempt.paperName}
            initialMaxMarks={activeUploadQuestion.marks}
            initialWordLimit={activeUploadQuestion.wordLimit}
            initialEvaluationId={activeUploadState.evaluationId || null}
            initialAnswerText={activeUploadState.extractedText || ''}
            initialFiles={(activeUploadState.files || []).map((f) => ({ ...f, base64Data: '' }))}
            onAnswerUploaded={({ evaluationId, files, answerText, wordCount }) => {
              onUpdateQuestionState(attempt.id, activeUploadQuestion.questionNumber, {
                ...activeUploadState,
                questionNumber: activeUploadQuestion.questionNumber,
                status: 'uploaded',
                evaluationId,
                files: files.map(({ fileName, mimeType, previewUrl, sizeKb }) => ({
                  fileName,
                  mimeType,
                  previewUrl,
                  sizeKb,
                })),
                extractedText: answerText,
                wordCount,
                maxMarks: activeUploadQuestion.marks,
              });
              setActiveUploadQNum(null);
            }}
          />
        </div>
        <NotutorrWatermarkFooter text="Notutorr IAS Academy · Upload Handwritten Answer" />
      </div>
    );
  }

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-10 space-y-6 flex-1">
        {/* Completion Banner Header */}
        <div className="p-6 rounded-2xl bg-[#172235] border border-[#293A52] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#3294FF]">
                  {attempt.paperName} · {attempt.dateFormatted}
                </span>
                {attempt.isSamplePrototype && (
                  <span className="px-2 py-0.5 rounded bg-[#141B26] border border-[#293A52] text-[10px] text-[#A6B1C2]">
                    Sample Prototype
                  </span>
                )}
              </div>
              <h1 className="font-playfair text-2xl sm:text-3xl font-black text-[#F4F7FC] tracking-tight">
                Examination Completed
              </h1>
              <p className="text-xs sm:text-sm text-[#A6B1C2] mt-0.5">
                Your examination session has been recorded. Evaluate uploaded answers individually or upload pending sheets anytime.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {firstPendingQ && (
              <button
                type="button"
                onClick={() => setActiveUploadQNum(firstPendingQ)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload Pending Answers</span>
              </button>
            )}
            <button
              type="button"
              onClick={onGoToHistory}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#141B26] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-bold cursor-pointer"
            >
              <History className="w-4 h-4 text-[#3294FF]" />
              <span>Go to My History</span>
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {summaryCards.map((c) => (
            <div key={c.label} className="p-4 rounded-xl bg-[#172235] border border-[#293A52]">
              <span className="block text-[10px] font-bold uppercase text-[#778397] mb-1 truncate">
                {c.label}
              </span>
              <span className={`text-sm sm:text-base font-black ${c.color}`}>{c.value}</span>
            </div>
          ))}
        </div>

        {/* Question-Wise Upload & Evaluation Checklist */}
        <div className="rounded-2xl bg-[#172235] border border-[#293A52] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#293A52] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC]">
                Question-Wise Upload &amp; AI Evaluation Checklist
              </h2>
              <p className="text-[11px] text-[#778397] mt-0.5">
                Only uploaded answers are counted as attempted. Evaluate uploaded questions via Notutorr AI Examiner.
              </p>
            </div>
            {typeof attempt.finalMarks === 'number' && (
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-xs font-bold text-emerald-400">
                Evaluated Total: {attempt.finalMarks} / {attempt.maxMarks}
              </span>
            )}
          </div>

          <div className="divide-y divide-[#293A52]/70">
            {attempt.questionsConfigured.map((q) => {
              const st = attempt.questionStates[q.questionNumber];
              const isUploaded = st?.status === 'uploaded';
              const isPending = st?.status === 'pending-upload';
              const isEvaluated = st?.evaluationStatus === 'evaluated';

              return (
                <div
                  key={q.questionNumber}
                  className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-[#1B293D]/40 transition-colors"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#141B26] border border-[#293A52] text-[11px] font-mono font-bold text-[#F4F7FC]">
                        Q.{q.questionNumber}
                      </span>
                      <span className="text-xs font-bold text-[#3294FF]">{q.subject}</span>
                      <span className="text-[11px] text-[#778397]">
                        {q.marks} Marks · {q.wordLimit} Words
                      </span>

                      {isUploaded ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Successfully uploaded</span>
                        </span>
                      ) : isPending ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1677F8]/15 text-[#3294FF] text-[10px] font-bold">
                          <Clock className="w-3 h-3" />
                          <span>Pending upload</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#141B26] border border-[#293A52] text-[#778397] text-[10px] font-bold">
                          <AlertCircle className="w-3 h-3" />
                          <span>Not attempted</span>
                        </span>
                      )}

                      {isEvaluated && typeof st?.suggestedMarks === 'number' && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-bold">
                          Score: {st.suggestedMarks} / {q.marks}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#A6B1C2] line-clamp-2">{q.questionText}</p>
                    {isUploaded && st?.files && st.files.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#778397] pt-0.5">
                        <FileText className="w-3 h-3 text-[#3294FF]" />
                        <span>{st.files.map((f) => f.fileName).join(', ')}</span>
                      </div>
                    )}
                  </div>

                  {/* Per-Question Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!isUploaded ? (
                      <button
                        type="button"
                        onClick={() => setActiveUploadQNum(q.questionNumber)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] text-white text-[11px] font-bold cursor-pointer"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Upload Answer</span>
                      </button>
                    ) : isEvaluated ? (
                      <>
                        {st?.evaluationId && (
                          <button
                            type="button"
                            onClick={() => {
                              setExaminerAutoResult(true);
                              setExaminerTargetQNum(q.questionNumber);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#F4F7FC] text-[11px] font-bold cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#3294FF]" />
                            <span>View Evaluation</span>
                          </button>
                        )}
                        {st?.evaluationId && !st.evaluationId.startsWith('local-exam-') && (
                          <button
                            type="button"
                            onClick={() => examinerService.downloadPdf(st.evaluationId!)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#008C95] text-white text-[11px] font-bold cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>PDF</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setExaminerAutoResult(false);
                          setExaminerTargetQNum(q.questionNumber);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#008C95] hover:bg-[#00A3AE] text-white text-[11px] font-bold cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Evaluate with AI Examiner</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Existing Evaluate Mains Answer Modal connected per uploaded question */}
      {examinerQuestion && examinerState && (
        <MainsExaminerModal
          open={true}
          onClose={() => setExaminerTargetQNum(null)}
          lockInputs={true}
          initialQuestion={examinerQuestion.questionText}
          initialPaperName={attempt.paperName}
          initialMaxMarks={examinerQuestion.marks}
          initialWordLimit={examinerQuestion.wordLimit}
          initialEvaluationId={examinerState.evaluationId || null}
          initialAnswerText={examinerState.extractedText || ''}
          initialFiles={(examinerState.files || []).map((f) => ({ ...f, base64Data: '' }))}
          autoLoadResult={examinerAutoResult}
          onEvaluationCompleted={({ evaluationId, suggestedMarks, maxMarks, summaryMarkdown }) => {
            onUpdateQuestionState(attempt.id, examinerQuestion.questionNumber, {
              ...examinerState,
              evaluationId,
              evaluationStatus: 'evaluated',
              suggestedMarks: suggestedMarks ?? Math.round((examinerQuestion.marks || 15) * 0.62 * 10) / 10,
              maxMarks: maxMarks || examinerQuestion.marks,
              evaluationSummary: summaryMarkdown,
            });
          }}
        />
      )}

      <NotutorrWatermarkFooter text="Notutorr IAS Academy · Examination Completion Summary" />
    </div>
  );
};
