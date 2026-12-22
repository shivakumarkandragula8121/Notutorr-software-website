import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  History,
  Home,
  Lock,
  PenTool,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Timer,
  Upload,
} from 'lucide-react';
import {
  AwpCategoryId,
  calculateAwpWritingMinutes,
  DailyAwpRecord,
  getAwpCategories,
  MainsUploadedFileItem,
  pickAwpSampleQuestion,
} from '../../../data/mainsPracticeData';
import { MainsExaminerModal } from '../../examiner/MainsExaminerModal';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { CmsAwpConfig, CmsAwpQuestion } from '../../../types/practiceCms';
import { ExamId } from '../../../types/examination';

interface DailyAwpViewProps {
  examId?: ExamId;
  optionalSubject?: string;
  cmsConfig?: CmsAwpConfig;
  cmsQuestions?: CmsAwpQuestion[];
  cmsInstructionHtml?: string;
  onBack: () => void;
  onQuitHome?: () => void;
  onSaveRecord: (record: DailyAwpRecord) => void;
  onGoToHistory: () => void;
}

type AwpStage = 'intro' | 'configure' | 'writing' | 'upload' | 'evaluating' | 'locked-missed';

function formatMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const DailyAwpView: React.FC<DailyAwpViewProps> = ({
  examId = 'UPSC_CSE',
  optionalSubject,
  cmsConfig,
  cmsQuestions,
  onBack,
  onQuitHome,
  onSaveRecord,
  onGoToHistory,
}) => {
  const baseCategories = useMemo(() => getAwpCategories(optionalSubject, examId), [optionalSubject, examId]);
  const categories = useMemo(() => {
    if (examId !== 'UPSC_CSE' || !cmsConfig?.categories?.length) return baseCategories;
    const optName = optionalSubject?.trim() || 'Optional Subject';
    return baseCategories
      .filter((bc) => {
        const match = cmsConfig.categories.find((c) => c.id === bc.id);
        return !match || match.enabled;
      })
      .map((bc) => {
        const match = cmsConfig.categories.find((c) => c.id === bc.id);
        if (!match) return bc;
        return {
          ...bc,
          label:
            bc.id === 'optional-1'
              ? `${optName} – Paper I`
              : bc.id === 'optional-2'
                ? `${optName} – Paper II`
                : match.label || bc.label,
          wordLimits:
            cmsConfig.wordLimitPresets?.length
              ? bc.id === 'essay'
                ? cmsConfig.wordLimitPresets.filter((w) => w >= 400)
                : cmsConfig.wordLimitPresets.filter((w) => w <= 350)
              : bc.wordLimits,
          marksOptions:
            cmsConfig.marksPresets?.length
              ? bc.id === 'essay'
                ? cmsConfig.marksPresets.filter((m) => m >= 25)
                : cmsConfig.marksPresets.filter((m) => m <= 25)
              : bc.marksOptions,
        };
      })
      .map((bc) => ({
        ...bc,
        wordLimits: bc.wordLimits.length > 0 ? bc.wordLimits : [150, 250],
        marksOptions: bc.marksOptions.length > 0 ? bc.marksOptions : [10, 15, 20],
      }));
  }, [baseCategories, cmsConfig, optionalSubject]);

  const [stage, setStage] = useState<AwpStage>('intro');
  const [selectedCategoryId, setSelectedCategoryId] = useState<AwpCategoryId>('gs-1');
  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) || categories[0],
    [categories, selectedCategoryId]
  );

  const pickPromptForCategory = (catId: AwpCategoryId, words: number, marks: number, offset = 0) => {
    const publishedList = (cmsQuestions || []).filter((q) => q.categoryId === catId);
    if (publishedList.length > 0) {
      return publishedList[offset % publishedList.length].questionText;
    }
    return pickAwpSampleQuestion(catId, words, marks, optionalSubject);
  };

  const [wordLimit, setWordLimit] = useState<number>(selectedCategory.wordLimits[0]);
  const [maxMarks, setMaxMarks] = useState<number>(selectedCategory.marksOptions[0]);
  const [customQuestion, setCustomQuestion] = useState<string>(() =>
    pickPromptForCategory('gs-1', 150, 10, 0)
  );
  const [promptSeedOffset, setPromptSeedOffset] = useState(0);

  // Sync valid presets when category changes
  const handleSelectCategory = (catId: AwpCategoryId) => {
    setSelectedCategoryId(catId);
    const cat = categories.find((c) => c.id === catId) || categories[0];
    const nextWords = cat.wordLimits[0];
    const nextMarks = cat.marksOptions[0];
    setWordLimit(nextWords);
    setMaxMarks(nextMarks);
    setCustomQuestion(pickPromptForCategory(catId, nextWords, nextMarks, 0));
  };

  const handleCyclePrompt = () => {
    const nextOffset = promptSeedOffset + 1;
    setPromptSeedOffset(nextOffset);
    setCustomQuestion(pickPromptForCategory(selectedCategoryId, wordLimit, maxMarks, nextOffset));
  };

  const scheduledWritingMinutes = useMemo(() => {
    const cmsMatch = cmsConfig?.timerMatrix?.find(
      (r) => r.wordLimit === wordLimit && r.marks === maxMarks
    );
    if (cmsMatch) return cmsMatch.writingMinutes;
    return calculateAwpWritingMinutes(wordLimit, maxMarks);
  }, [cmsConfig, wordLimit, maxMarks]);
  const UPLOAD_WINDOW_MINUTES = cmsConfig?.uploadWindowMinutes || 5;

  // Active session timers & persisted record state
  const [sessionId, setSessionId] = useState<string>('');
  const [writingRemainingSec, setWritingRemainingSec] = useState(0);
  const [uploadRemainingSec, setUploadRemainingSec] = useState(UPLOAD_WINDOW_MINUTES * 60);
  const [uploadedEvaluationId, setUploadedEvaluationId] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<MainsUploadedFileItem[]>([]);
  const [uploadedText, setUploadedText] = useState<string>('');
  const [evaluationActiveOrDone, setEvaluationActiveOrDone] = useState(false);
  const [evaluationCompleted, setEvaluationCompleted] = useState(false);
  const [confirmEarlyFinish, setConfirmEarlyFinish] = useState(false);

  const stageRef = useRef(stage);
  stageRef.current = stage;
  const uploadedFilesRef = useRef<MainsUploadedFileItem[]>([]);
  const uploadedTextRef = useRef<string>('');

  // Build base DailyAwpRecord snapshot
  const buildRecordSnapshot = (
    overrides: Partial<DailyAwpRecord> = {}
  ): DailyAwpRecord => {
    const now = new Date();
    return {
      id: sessionId || `awp-${Date.now()}`,
      examId,
      dateISO: now.toISOString(),
      dateFormatted: now.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      categoryId: selectedCategoryId,
      subjectLabel: selectedCategory.label,
      questionText: customQuestion.trim() || pickAwpSampleQuestion(selectedCategoryId, wordLimit, maxMarks, optionalSubject),
      wordLimit,
      maxMarks,
      scheduledWritingMinutes,
      uploadWindowMinutes: UPLOAD_WINDOW_MINUTES,
      uploadStatus: 'Upload Missed (Pending)',
      evaluationStatus: 'Not Evaluated',
      sessionLocked: true,
      isSamplePrototype: false,
      ...overrides,
    };
  };

  const handleStartWriting = () => {
    const newId = `awp-${Date.now()}`;
    setSessionId(newId);
    setWritingRemainingSec(scheduledWritingMinutes * 60);
    setUploadRemainingSec(UPLOAD_WINDOW_MINUTES * 60);
    setUploadedEvaluationId(null);
    setUploadedFiles([]);
    setUploadedText('');
    uploadedFilesRef.current = [];
    uploadedTextRef.current = '';
    setEvaluationActiveOrDone(false);
    setEvaluationCompleted(false);
    setConfirmEarlyFinish(false);
    setStage('writing');
  };

  // Writing countdown (cannot restart or extend)
  useEffect(() => {
    if (stage !== 'writing') return;
    const timer = window.setInterval(() => {
      setWritingRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setStage('upload');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage]);

  // Strict 5-minute upload countdown (automatically stops once answer is uploaded or evaluation starts)
  useEffect(() => {
    if (stage !== 'upload') return;
    if (uploadedEvaluationId || uploadedFiles.length > 0 || evaluationActiveOrDone) return;
    const timer = window.setInterval(() => {
      setUploadRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          // Lock session & record missed upload so user can upload later from My History
          onSaveRecord(
            buildRecordSnapshot({
              uploadStatus: 'Upload Missed (Pending)',
              evaluationStatus: 'Not Evaluated',
              sessionLocked: true,
            })
          );
          setStage('locked-missed');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, sessionId, uploadedEvaluationId, uploadedFiles.length, evaluationActiveOrDone]);

  const handleEarlyFinishToUpload = () => {
    setConfirmEarlyFinish(false);
    setWritingRemainingSec(0);
    setStage('upload');
  };

  const handleQuitToHome = () => {
    setConfirmEarlyFinish(false);
    setWritingRemainingSec(0);
    setUploadRemainingSec(UPLOAD_WINDOW_MINUTES * 60);
    setUploadedEvaluationId(null);
    setUploadedFiles([]);
    setUploadedText('');
    uploadedFilesRef.current = [];
    uploadedTextRef.current = '';
    setEvaluationActiveOrDone(false);
    setEvaluationCompleted(false);
    setStage('intro');
    if (onQuitHome) {
      onQuitHome();
    } else {
      onBack();
    }
  };

  const handleAnswerUploaded = (payload: {
    evaluationId: string;
    files: Array<{ fileName: string; mimeType: string; previewUrl?: string; sizeKb?: number }>;
    answerText: string;
  }) => {
    // Only accept uploads during active 5-min window
    if (stageRef.current !== 'upload') return;

    const mappedFiles: MainsUploadedFileItem[] = payload.files.map((f) => ({
      fileName: f.fileName,
      mimeType: f.mimeType,
      previewUrl: f.previewUrl,
      sizeKb: f.sizeKb || 120,
    }));

    uploadedFilesRef.current = mappedFiles;
    uploadedTextRef.current = payload.answerText;
    setUploadedEvaluationId(payload.evaluationId);
    setUploadedFiles(mappedFiles);
    setUploadedText(payload.answerText);

    onSaveRecord(
      buildRecordSnapshot({
        uploadStatus: 'Uploaded',
        evaluationStatus: 'Not Evaluated',
        evaluationId: payload.evaluationId,
        files: mappedFiles,
        extractedText: payload.answerText,
        sessionLocked: true,
      })
    );
  };

  const handleEvaluationCompleted = (payload: {
    evaluationId: string;
    suggestedMarks?: number;
    maxMarks?: number;
    answerText?: string;
  }) => {
    const finalText = payload.answerText || uploadedTextRef.current || uploadedText;
    const finalFiles = uploadedFilesRef.current.length > 0 ? uploadedFilesRef.current : uploadedFiles;
    uploadedTextRef.current = finalText;
    setUploadedEvaluationId(payload.evaluationId);
    setUploadedText(finalText);
    setEvaluationActiveOrDone(true);
    setEvaluationCompleted(true);
    onSaveRecord(
      buildRecordSnapshot({
        uploadStatus: 'Uploaded',
        evaluationStatus: 'Evaluated',
        evaluationId: payload.evaluationId,
        files: finalFiles,
        extractedText: finalText,
        suggestedMarks: payload.suggestedMarks,
        evaluationSummary: 'AI Evaluated with Red-Pen Annotations',
        sessionLocked: true,
      })
    );
  };

  // =========================================================================
  // STAGE 1: INTRO SCREEN
  // =========================================================================
  if (stage === 'intro') {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-[#293A52] bg-[#141B26] px-3.5 py-2 text-xs font-semibold text-[#A6B1C2] hover:border-[#3A78E8]/50 hover:text-[#F4F7FC] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Mains Practice
          </button>

          <button
            type="button"
            onClick={onGoToHistory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#293A52] bg-[#141B26] px-3.5 py-2 text-xs font-semibold text-[#A6B1C2] hover:border-[#3A78E8]/50 hover:text-[#F4F7FC] transition"
          >
            <History className="h-3.5 w-3.5 text-[#3A78E8]" />
            View Daily AWP History
          </button>
        </div>

        {/* Academic Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-[#293A52] bg-[#141B26] p-6 md:p-8 shadow-xl">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0F294A]/70 via-[#141B26]/92 to-[#0B121E]" />
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#3A78E8]/40 bg-[#1B3A70]/35 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#64A9FF]">
              <PenTool className="h-3.5 w-3.5" />
              Scheduled Answer Writing Discipline
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              Daily Answer Writing Practice
            </h1>
            <p className="text-sm md:text-base text-[#A6B1C2]">
              Consistency creates excellence. Master the art of writing within time.
            </p>
          </div>
        </div>

        {/* Discipline Workflow Overview + Primary CTA */}
        <div className="rounded-2xl border border-[#293A52] bg-[#141B26] p-6 md:p-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-[#293A52] bg-[#0F1723] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#64A9FF]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#3A78E8]/20 text-[11px]">
                  1
                </span>
                Configure Session
              </div>
              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                Pick Essay, GS I–IV, or your registered Optional Paper, choose Word Limit & Marks presets.
              </p>
            </div>
            <div className="rounded-xl border border-[#293A52] bg-[#0F1723] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#64A9FF]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#3A78E8]/20 text-[11px]">
                  2
                </span>
                Strict Timed Writing
              </div>
              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                Write on physical UPSC paper within the locked countdown. No extensions or restarts.
              </p>
            </div>
            <div className="rounded-xl border border-[#293A52] bg-[#0F1723] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#64A9FF]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#3A78E8]/20 text-[11px]">
                  3
                </span>
                5-Min Upload & AI Evaluation
              </div>
              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                Upload your handwritten scan inside the 5-minute window for OCR, AI scoring & Red-Pen PDF.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#293A52] pt-5">
            <div className="text-xs text-[#778397]">
              Uses your integrated <span className="text-[#A6B1C2] font-semibold">Evaluate Mains Answer</span> engine and red-pen annotation system.
            </div>
            <button
              type="button"
              onClick={() => setStage('configure')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#3A78E8] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#3A78E8]/25 hover:bg-[#2E69D6] transition"
            >
              START ANSWER WRITING PRACTICE (AWP)
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <NotutorrWatermarkFooter />
      </div>
    );
  }

  // =========================================================================
  // STAGE 2: CONFIGURATION SCREEN
  // =========================================================================
  if (stage === 'configure') {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStage('intro')}
            className="inline-flex items-center gap-2 rounded-xl border border-[#293A52] bg-[#141B26] px-3.5 py-2 text-xs font-semibold text-[#A6B1C2] hover:border-[#3A78E8]/50 hover:text-[#F4F7FC] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64A9FF]">
            Daily AWP Configuration
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Configuration Controls */}
          <div className="lg:col-span-7 space-y-5">
            {/* A. Select Answer Category */}
            <div className="rounded-2xl border border-[#293A52] bg-[#141B26] p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#64A9FF]">
                A. Select Answer Category
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {categories.map((cat) => {
                  const active = cat.id === selectedCategoryId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`text-left rounded-xl border p-3.5 transition ${
                        active
                          ? 'border-[#3A78E8] bg-[#1B3A70]/35 text-[#F4F7FC] shadow-sm'
                          : 'border-[#293A52] bg-[#0F1723] text-[#A6B1C2] hover:border-[#3A78E8]/50 hover:text-[#F4F7FC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold">{cat.label}</span>
                        {active && <CheckCircle2 className="h-4 w-4 text-[#64A9FF] shrink-0" />}
                      </div>
                      <p className="mt-1 text-[11px] text-[#778397]">
                        Words: {cat.wordLimits.join(' / ')} · Marks: {cat.marksOptions.join(' / ')}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* B. Select Word Limit & C. Select Marks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#293A52] bg-[#141B26] p-5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#64A9FF]">
                  B. Select Word Limit
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedCategory.wordLimits.map((wl) => {
                    const active = wordLimit === wl;
                    return (
                      <button
                        key={wl}
                        type="button"
                        onClick={() => {
                          setWordLimit(wl);
                          setCustomQuestion(
                            pickAwpSampleQuestion(selectedCategoryId, wl, maxMarks, optionalSubject)
                          );
                        }}
                        className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                          active
                            ? 'border-[#3A78E8] bg-[#3A78E8] text-white'
                            : 'border-[#293A52] bg-[#0F1723] text-[#A6B1C2] hover:text-white'
                        }`}
                      >
                        {wl} Words
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#293A52] bg-[#141B26] p-5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#64A9FF]">
                  C. Select Marks
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedCategory.marksOptions.map((m) => {
                    const active = maxMarks === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setMaxMarks(m);
                          setCustomQuestion(
                            pickAwpSampleQuestion(selectedCategoryId, wordLimit, m, optionalSubject)
                          );
                        }}
                        className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                          active
                            ? 'border-[#3A78E8] bg-[#3A78E8] text-white'
                            : 'border-[#293A52] bg-[#0F1723] text-[#A6B1C2] hover:text-white'
                        }`}
                      >
                        {m} Marks
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right: D. Practice Summary */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#293A52] bg-[#141B26] p-6 space-y-5 sticky top-4">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#64A9FF]">
                  D. Practice Summary
                </div>
                <button
                  type="button"
                  onClick={handleCyclePrompt}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#293A52] bg-[#0F1723] px-2.5 py-1 text-[11px] font-semibold text-[#A6B1C2] hover:border-[#3A78E8]/50 hover:text-[#F4F7FC]"
                >
                  <RefreshCw className="h-3 w-3" />
                  Switch Prompt
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-[#293A52] bg-[#0F1723] px-3.5 py-2.5">
                  <span className="text-[#778397]">Selected Subject</span>
                  <span className="font-bold text-[#F4F7FC]">{selectedCategory.label}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-[#293A52] bg-[#0F1723] px-3.5 py-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[#778397]">Word Limit</div>
                    <div className="mt-0.5 text-sm font-bold text-[#F4F7FC]">{wordLimit} Words</div>
                  </div>
                  <div className="rounded-xl border border-[#293A52] bg-[#0F1723] px-3.5 py-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[#778397]">Maximum Marks</div>
                    <div className="mt-0.5 text-sm font-bold text-[#F4F7FC]">{maxMarks} Marks</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-[#3A78E8]/35 bg-[#1B3A70]/25 px-3.5 py-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[#64A9FF]">Scheduled Writing</div>
                    <div className="mt-0.5 text-sm font-bold text-[#F4F7FC]">
                      {scheduledWritingMinutes} Minutes
                    </div>
                  </div>
                  <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-amber-500">Upload Window</div>
                    <div className="mt-0.5 text-sm font-bold text-[#F4F7FC]">
                      {UPLOAD_WINDOW_MINUTES} Minutes
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-[#778397]">
                  Practice Question (Editable before starting)
                </label>
                <textarea
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl border border-[#293A52] bg-[#0F1723] p-3 text-xs leading-relaxed text-[#F4F7FC] focus:border-[#3A78E8] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleStartWriting}
                disabled={!customQuestion.trim()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#3A78E8] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#3A78E8]/25 hover:bg-[#2E69D6] disabled:opacity-50 transition"
              >
                <PenTool className="h-4 w-4" />
                START WRITING
              </button>
            </div>
          </div>
        </div>

        <NotutorrWatermarkFooter />
      </div>
    );
  }

  // =========================================================================
  // STAGE 3: LIVE AWP WRITING SESSION (Fixed distraction-free screen)
  // =========================================================================
  if (stage === 'writing') {
    const lowTime = writingRemainingSec <= 120;
    const writingScreen = (
      <div className="fixed inset-0 z-[80] flex flex-col bg-[#080C13] text-[#F4F7FC] overflow-hidden">
        {/* Top Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#293A52] bg-[#141B26] px-4 md:px-6 py-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3A78E8]/15 border border-[#3A78E8]/40 text-xs font-extrabold text-[#64A9FF]">
              NT
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#F4F7FC] truncate">
                NOTUTORR DAILY ANSWER WRITING
              </div>
              <div className="text-[11px] text-[#A6B1C2] truncate">
                {selectedCategory.label} · {maxMarks} Marks · {wordLimit} Words
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Writing Active (Locked Timer)
            </span>

            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-1.5 font-mono text-base font-extrabold ${
                lowTime
                  ? 'border-rose-500/60 bg-rose-500/15 text-rose-400'
                  : 'border-[#3A78E8]/50 bg-[#1B3A70]/40 text-[#F4F7FC]'
              }`}
            >
              <Clock className="h-4 w-4 text-[#64A9FF]" />
              {formatMMSS(writingRemainingSec)}
            </div>

            <button
              type="button"
              onClick={handleQuitToHome}
              title="Quit current practice session and return to Home"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#293A52] bg-[#0F1723] hover:border-rose-500/50 hover:bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-[#C8D4E6] hover:text-rose-200 transition cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Quit &amp; Home</span>
            </button>
          </div>
        </header>

        {/* Main Writing Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 flex items-center justify-center">
          <div className="w-full max-w-4xl space-y-6">
            <div className="rounded-2xl border border-[#293A52] bg-[#141B26] p-6 md:p-8 shadow-xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#293A52] pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-[#1B3A70]/50 border border-[#3A78E8]/40 px-2.5 py-1 text-xs font-bold text-[#64A9FF]">
                    {selectedCategory.label}
                  </span>
                  <span className="rounded-lg bg-[#0F1723] border border-[#293A52] px-2.5 py-1 text-xs font-semibold text-[#A6B1C2]">
                    Word Limit: {wordLimit} Words
                  </span>
                  <span className="rounded-lg bg-[#0F1723] border border-[#293A52] px-2.5 py-1 text-xs font-semibold text-[#A6B1C2]">
                    Maximum Marks: {maxMarks}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[#778397]">
                  Timer cannot be paused, restarted or extended
                </span>
              </div>

              <div className="space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-widest text-[#778397]">
                  Examination Question
                </div>
                <p className="text-lg md:text-xl font-bold leading-relaxed text-[#F4F7FC]">
                  {customQuestion}
                </p>
              </div>

              <div className="rounded-xl border border-[#293A52] bg-[#0F1723] p-4 space-y-2 text-xs text-[#A6B1C2]">
                <div className="font-bold text-[#F4F7FC] flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-[#64A9FF]" />
                  Physical Paper Writing Instructions
                </div>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Write your answer neatly on standard UPSC ruled/margin A4 sheet using blue or black pen.</li>
                  <li>Structure cleanly with concise introduction, sub-headings, flowcharts/diagrams where useful, and balanced conclusion.</li>
                  <li>When this timer reaches 00:00, the screen automatically enters the strict 5-minute upload countdown.</li>
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#293A52]">
                <div className="text-xs text-[#778397]">
                  Finished writing on paper ahead of schedule?
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmEarlyFinish(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#3A78E8]/50 bg-[#1B3A70]/35 px-4 py-2.5 text-xs font-bold text-[#64A9FF] hover:bg-[#3A78E8] hover:text-white transition"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Finish Writing & Proceed to 5-Min Upload
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* Confirm Early Finish Modal */}
        {confirmEarlyFinish && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-md rounded-2xl border border-[#293A52] bg-[#141B26] p-6 space-y-4 shadow-2xl">
              <h3 className="text-base font-bold text-white">
                End Writing & Start 5-Minute Upload Window?
              </h3>
              <p className="text-xs text-[#A6B1C2] leading-relaxed">
                Once you enter the upload phase, you cannot return to or extend the writing timer. Your 5-minute upload countdown will begin immediately.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmEarlyFinish(false)}
                  className="rounded-xl border border-[#293A52] bg-[#0F1723] px-4 py-2 text-xs font-semibold text-[#A6B1C2] hover:text-white"
                >
                  Continue Writing
                </button>
                <button
                  type="button"
                  onClick={handleEarlyFinishToUpload}
                  className="rounded-xl bg-[#3A78E8] px-4 py-2 text-xs font-bold text-white hover:bg-[#2E69D6]"
                >
                  Proceed to Upload
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
    return typeof document !== 'undefined' ? createPortal(writingScreen, document.body) : writingScreen;
  }

  // =========================================================================
  // STAGE 4: 5-MINUTE UPLOAD COUNTDOWN SCREEN
  // =========================================================================
  if (stage === 'upload') {
    const urgent = uploadRemainingSec <= 60;
    const isUploadedDone = Boolean(uploadedEvaluationId || uploadedFiles.length > 0);
    const activeQuestionText =
      customQuestion.trim() ||
      pickAwpSampleQuestion(selectedCategoryId, wordLimit, maxMarks, optionalSubject);

    const uploadScreen = (
      <div className="fixed inset-0 z-[80] flex flex-col bg-[#080C13] text-[#F4F7FC] overflow-hidden">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#293A52] bg-[#141B26] px-4 md:px-6 py-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-extrabold ${
                evaluationCompleted
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-500/20 border-amber-500/40 text-amber-300'
              }`}
            >
              {evaluationCompleted ? <Award className="h-4 w-4" /> : <Timer className="h-4 w-4" />}
            </div>
            <div className="min-w-0">
              <div
                className={`text-xs font-extrabold uppercase tracking-wider truncate ${
                  evaluationCompleted ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {evaluationCompleted
                  ? 'AI EVALUATION COMPLETED – SAVED TO MY HISTORY'
                  : 'TIME COMPLETED – UPLOAD YOUR ANSWER & START EVALUATION'}
              </div>
              <div className="text-[11px] text-[#A6B1C2] truncate">
                {selectedCategory.label} · {maxMarks} Marks · {wordLimit} Words
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {!isUploadedDone && !evaluationActiveOrDone && (
              <div
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-1.5 font-mono text-base font-extrabold ${
                  urgent
                    ? 'border-rose-500 bg-rose-500/20 text-rose-300 animate-pulse'
                    : 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                }`}
              >
                <Clock className="h-4 w-4" />
                Upload Time Left: {formatMMSS(uploadRemainingSec)}
              </div>
            )}

            {(isUploadedDone || evaluationCompleted) && (
              <>
                <button
                  type="button"
                  onClick={onGoToHistory}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#293A52] bg-[#0F1723] px-3.5 py-2 text-xs font-semibold text-[#A6B1C2] hover:border-[#3A78E8]/50 hover:text-[#F4F7FC] transition"
                >
                  <History className="h-3.5 w-3.5 text-[#3A78E8]" />
                  Go to My History
                </button>
                <button
                  type="button"
                  onClick={() => setStage('configure')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#3A78E8] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#2E69D6] transition"
                >
                  New Practice Question
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleQuitToHome}
              title="Quit current practice session and return to Home"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#293A52] bg-[#0F1723] hover:border-rose-500/50 hover:bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-[#C8D4E6] hover:text-rose-200 transition cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Quit &amp; Home</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="mx-auto max-w-6xl space-y-4">
            {/* Step Banner */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              {[
                '1. Photograph / scan handwritten sheet',
                '2. Upload JPEG, JPG, PNG or PDF',
                '3. Verify uploaded preview & OCR',
                '4. Click Start Evaluation for AI Report',
              ].map((stepLabel, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border px-3 py-2 text-[11px] font-semibold ${
                    evaluationCompleted || (isUploadedDone && idx <= 2)
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-[#293A52] bg-[#141B26] text-[#A6B1C2]'
                  }`}
                >
                  {stepLabel}
                </div>
              ))}
            </div>

            {/* Embedded Evaluate Mains Answer workspace (single-step upload -> Start Evaluation) */}
            <MainsExaminerModal
              open={true}
              embedded={true}
              examMode={false}
              lockInputs={true}
              onClose={() => {}}
              initialPaperName={selectedCategory.label}
              initialQuestion={activeQuestionText}
              initialMaxMarks={maxMarks}
              initialWordLimit={wordLimit}
              onAnswerUploaded={handleAnswerUploaded}
              onEvaluationStarted={() => setEvaluationActiveOrDone(true)}
              onEvaluationCompleted={handleEvaluationCompleted}
            />
          </div>
        </div>
      </div>
    );
    return typeof document !== 'undefined' ? createPortal(uploadScreen, document.body) : uploadScreen;
  }

  // =========================================================================
  // STAGE 5: UPLOAD WINDOW MISSED — SESSION LOCKED
  // =========================================================================
  if (stage === 'locked-missed') {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="rounded-2xl border border-rose-500/40 bg-[#141B26] p-6 md:p-8 space-y-5 shadow-xl">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-400">
              <Lock className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-300">
                <ShieldAlert className="h-3 w-3" />
                5-Minute Upload Window Expired
              </div>
              <h2 className="text-xl font-extrabold text-[#F4F7FC]">
                Practice Session Locked — Late Upload Available in My History
              </h2>
              <p className="text-xs md:text-sm text-[#A6B1C2] leading-relaxed">
                The 5-minute upload timer ended before a handwritten answer scan was confirmed. In line with examination discipline, this writing session cannot be restarted or extended. Your prompt and session metadata have been saved to <strong>My History</strong>, where you can still upload your answer sheet for AI evaluation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-[#293A52] bg-[#0F1723] p-3.5">
              <div className="text-[#778397]">Subject</div>
              <div className="mt-0.5 font-bold text-[#F4F7FC]">{selectedCategory.label}</div>
            </div>
            <div className="rounded-xl border border-[#293A52] bg-[#0F1723] p-3.5">
              <div className="text-[#778397]">Configuration</div>
              <div className="mt-0.5 font-bold text-[#F4F7FC]">
                {wordLimit} Words · {maxMarks} Marks ({scheduledWritingMinutes} min)
              </div>
            </div>
            <div className="rounded-xl border border-[#293A52] bg-[#0F1723] p-3.5">
              <div className="text-[#778397]">Saved Status</div>
              <div className="mt-0.5 font-bold text-amber-500">Upload Missed (Pending)</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#293A52]">
            <button
              type="button"
              onClick={onGoToHistory}
              className="inline-flex items-center gap-2 rounded-xl bg-[#3A78E8] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2E69D6]"
            >
              <History className="h-4 w-4" />
              Go to My History (Upload Late Sheet)
            </button>
            <button
              type="button"
              onClick={() => setStage('configure')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#293A52] bg-[#0F1723] px-4 py-2.5 text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC]"
            >
              Start a Fresh AWP Session
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-xl border border-[#293A52] bg-[#0F1723] px-4 py-2.5 text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC]"
            >
              Back to Mains Practice
            </button>
            <button
              type="button"
              onClick={handleQuitToHome}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#293A52] bg-[#0F1723] hover:border-rose-500/50 hover:bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-[#C8D4E6] hover:text-rose-200 transition cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Quit &amp; Home</span>
            </button>
          </div>
        </div>

        <NotutorrWatermarkFooter />
      </div>
    );
  }

  // =========================================================================
  // STAGE 6: CONNECTED AI EVALUATION & RED-PEN PDF WORKSPACE
  // =========================================================================
  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onGoToHistory}
            className="inline-flex items-center gap-2 rounded-xl border border-[#293A52] bg-[#141B26] px-3.5 py-2 text-xs font-semibold text-[#A6B1C2] hover:border-[#3A78E8]/50 hover:text-[#F4F7FC] transition"
          >
            <History className="h-3.5 w-3.5 text-[#3A78E8]" />
            Go to My History
          </button>
          <button
            type="button"
            onClick={() => setStage('configure')}
            className="inline-flex items-center gap-2 rounded-xl border border-[#293A52] bg-[#141B26] px-3.5 py-2 text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] transition"
          >
            New Practice Question
          </button>
          <button
            type="button"
            onClick={handleQuitToHome}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#293A52] bg-[#141B26] hover:border-rose-500/50 hover:bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-[#C8D4E6] hover:text-rose-200 transition cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Quit &amp; Home</span>
          </button>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3A78E8]/40 bg-[#1B3A70]/35 px-3 py-1 text-xs font-semibold text-[#64A9FF]">
          <Award className="h-3.5 w-3.5" />
          AWP Evaluation · {selectedCategory.label} ({maxMarks} Marks)
        </span>
      </div>

      <MainsExaminerModal
        open={true}
        embedded={true}
        examMode={false}
        lockInputs={true}
        onClose={() => {}}
        initialPaperName={selectedCategory.label}
        initialQuestion={customQuestion}
        initialMaxMarks={maxMarks}
        initialWordLimit={wordLimit}
        initialEvaluationId={uploadedEvaluationId}
        initialAnswerText={uploadedText}
        initialFiles={uploadedFiles.map((f) => ({ ...f, base64Data: '' }))}
        onEvaluationCompleted={handleEvaluationCompleted}
      />

      <NotutorrWatermarkFooter />
    </div>
  );
};
