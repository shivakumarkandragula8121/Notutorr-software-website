import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  FileText,
  History,
  Loader2,
  RefreshCw,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { examinerService, ExaminerFilePayload } from '../../services/examinerService';
import { MainsMarkSheetPreviewModal, MarkSheetPreviewData } from './MainsMarkSheetPreviewModal';

export interface ExaminerUploadedFileMeta {
  fileName: string;
  mimeType: string;
  previewUrl?: string;
  sizeKb: number;
}

export interface PreviewFile extends ExaminerFilePayload {
  previewUrl?: string;
  sizeKb: number;
}

interface MainsExaminerModalProps {
  open: boolean;
  onClose: () => void;
  /** Render directly inside a workspace panel instead of a full-screen modal backdrop */
  embedded?: boolean;
  /** In live 3-hour examination mode, collect & confirm handwritten uploads without auto-evaluating */
  examMode?: boolean;
  /** Lock question/paper/marks selectors to the configured test prompt */
  lockInputs?: boolean;
  initialQuestion?: string;
  initialPaperName?: string;
  initialMaxMarks?: number;
  initialWordLimit?: number;
  initialEvaluationId?: string | null;
  initialAnswerText?: string;
  initialFiles?: PreviewFile[];
  autoLoadResult?: boolean;
  onAnswerUploaded?: (payload: {
    evaluationId: string;
    files: PreviewFile[];
    answerText: string;
    wordCount: number;
    ocrConfidence: number | null;
  }) => void;
  onEvaluationStarted?: () => void;
  onEvaluationCompleted?: (payload: {
    evaluationId: string;
    question: string;
    summaryMarkdown: string;
    paper?: string;
    suggestedMarks?: number;
    maxMarks?: number;
    answerText?: string;
  }) => void;
}

async function readAndPrepareFile(file: File): Promise<PreviewFile> {
  const lower = file.name.toLowerCase();
  let resolvedMime = (file.type || '').toLowerCase().trim();
  if (!resolvedMime || resolvedMime === 'application/octet-stream') {
    if (lower.endsWith('.pdf')) resolvedMime = 'application/pdf';
    else if (lower.endsWith('.png')) resolvedMime = 'image/png';
    else if (lower.endsWith('.webp')) resolvedMime = 'image/webp';
    else if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) resolvedMime = 'image/jpeg';
    else resolvedMime = 'application/octet-stream';
  } else if (resolvedMime === 'image/jpg') {
    resolvedMime = 'image/jpeg';
  }

  const readAsDataUrl = (blob: Blob) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
      reader.readAsDataURL(blob);
    });

  let dataUrl = await readAsDataUrl(file);
  let finalMime = resolvedMime;
  let finalSizeKb = Math.max(1, Math.round(file.size / 1024));

  // Compress oversized smartphone camera photos (> 1.2 MB) so multi-page uploads stay crisp and well under proxy payload limits
  if (resolvedMime.startsWith('image/') && file.size > 1.2 * 1024 * 1024 && typeof document !== 'undefined') {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Image decode failed'));
        el.src = dataUrl;
      });
      const maxDim = 2200;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedUrl = canvas.toDataURL('image/jpeg', 0.85);
        if (compressedUrl.length < dataUrl.length) {
          dataUrl = compressedUrl;
          finalMime = 'image/jpeg';
          finalSizeKb = Math.max(1, Math.round((compressedUrl.length * 0.75) / 1024));
        }
      }
    } catch {
      // keep original image if canvas compression fails
    }
  }

  const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
  return {
    fileName: file.name,
    mimeType: finalMime,
    base64Data,
    previewUrl: finalMime.startsWith('image/') ? dataUrl : undefined,
    sizeKb: finalSizeKb,
  };
}

export const MainsExaminerModal: React.FC<MainsExaminerModalProps> = ({
  open,
  onClose,
  embedded = false,
  examMode = false,
  lockInputs = false,
  initialQuestion = '',
  initialPaperName = 'Auto-Detect',
  initialMaxMarks = 15,
  initialWordLimit,
  initialEvaluationId = null,
  initialAnswerText = '',
  initialFiles = [],
  autoLoadResult = false,
  onAnswerUploaded,
  onEvaluationStarted,
  onEvaluationCompleted,
}) => {
  const [tab, setTab] = useState<'evaluate' | 'history'>('evaluate');
  const [files, setFiles] = useState<PreviewFile[]>(initialFiles);
  const [answerText, setAnswerText] = useState(initialAnswerText);
  const [questionText, setQuestionText] = useState(initialQuestion);
  const [paperName, setPaperName] = useState(initialPaperName || 'Auto-Detect');
  const [maxMarks, setMaxMarks] = useState<number>(initialMaxMarks || 15);
  const [showPaperDetails, setShowPaperDetails] = useState(false);

  const [evaluationId, setEvaluationId] = useState<string | null>(initialEvaluationId);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrConfidence, setOcrConfidence] = useState<number | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadConfirmedBanner, setUploadConfirmedBanner] = useState(false);

  const [resultData, setResultData] = useState<any | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewData, setPreviewData] = useState<MarkSheetPreviewData | null>(null);

  // Feedback
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [remarks, setRemarks] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSent, setFeedbackSent] = useState(false);

  // History
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Sync question/evaluation state cleanly when switching questions in embedded exam/AWP flows
  useEffect(() => {
    setFiles(initialFiles);
    setAnswerText(initialAnswerText);
    setQuestionText(initialQuestion);
    setPaperName(initialPaperName || 'Auto-Detect');
    setMaxMarks(initialMaxMarks || 15);
    setEvaluationId(initialEvaluationId || null);
    setErrorMsg(null);
    setStatusLabel('');
    setProgress(0);
    setOcrConfidence(null);
    setNeedsConfirmation(false);
    setUploadConfirmedBanner(Boolean(initialFiles.length > 0 && initialEvaluationId));
    // Preserve result & feedback state when the parent updates props for the same completed evaluation
    if (!initialEvaluationId || resultData?.evaluation?.id !== initialEvaluationId) {
      setResultData(null);
      setRating(5);
      setHoverRating(null);
      setRemarks('');
      setFeedbackError(null);
      setFeedbackSent(false);
    }
  }, [initialQuestion, initialPaperName, initialMaxMarks, initialEvaluationId, initialAnswerText]);

  // Auto-load existing evaluation report or extracted text when opening an existing ID
  useEffect(() => {
    if (!open || !initialEvaluationId) return;
    let cancelled = false;
    examinerService
      .getResult(initialEvaluationId)
      .then((full) => {
        if (cancelled || !full) return;
        setEvaluationId(full.evaluation?.id || initialEvaluationId);
        if (full.extracted?.extractedText && !initialAnswerText) {
          setAnswerText(full.extracted.extractedText);
        }
        if (autoLoadResult && full.report?.reportJson) {
          setResultData(full);
          if (Array.isArray(full.feedback) && full.feedback.length > 0) {
            setRating(Number(full.feedback[0].rating || 5));
            setRemarks(String(full.feedback[0].remarks || ''));
            setFeedbackSent(true);
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, initialEvaluationId, autoLoadResult]);

  useEffect(() => {
    if (open && tab === 'history') {
      setLoadingHistory(true);
      examinerService
        .getHistory()
        .then((res) => setHistoryItems(res.items || []))
        .catch(() => {})
        .finally(() => setLoadingHistory(false));
    }
  }, [open, tab]);

  if (!open) return null;

  const wordCount = answerText.trim() ? answerText.trim().split(/\s+/).filter(Boolean).length : 0;

  const resetAll = () => {
    setFiles([]);
    setAnswerText('');
    if (!lockInputs) setQuestionText('');
    setEvaluationId(null);
    setOcrConfidence(null);
    setNeedsConfirmation(false);
    setEvaluating(false);
    setProgress(0);
    setStatusLabel('');
    setErrorMsg(null);
    setResultData(null);
    setRating(5);
    setHoverRating(null);
    setFeedbackError(null);
    setFeedbackSent(false);
    setRemarks('');
    setUploadConfirmedBanner(false);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = '';
    if (selected.length === 0) return;

    setErrorMsg(null);
    setUploadConfirmedBanner(false);
    setOcrLoading(true);
    setStatusLabel('Uploading & running OCR on your answer sheet...');

    let readAll: PreviewFile[] = [];
    try {
      readAll = await Promise.all(selected.map(readAndPrepareFile));

      const nextFiles = [...files, ...readAll];
      setFiles(nextFiles);

      // Create or reuse evaluation (never reuse local-exam fallback IDs) & run multi-page OCR automatically
      let activeEvalId = evaluationId;
      if (!activeEvalId || activeEvalId.startsWith('local-exam-')) {
        const created = await examinerService.createEvaluation({
          questionText,
          paperName,
          maxMarks,
        });
        activeEvalId = created.evaluation.id;
        setEvaluationId(activeEvalId);
      }

      // Upload sequentially per file to stay well under reverse-proxy body size caps for multi-page JPG/PDF scans
      for (let i = 0; i < readAll.length; i++) {
        const f = readAll[i];
        setStatusLabel(`Uploading page ${i + 1} of ${readAll.length} (${f.fileName})...`);
        await examinerService.uploadFiles(activeEvalId, [
          { fileName: f.fileName, mimeType: f.mimeType, base64Data: f.base64Data },
        ]);
      }

      setStatusLabel('Running OCR & extracting handwritten answer...');
      await examinerService.processOcr(activeEvalId);

      // Poll OCR job status until awaiting_confirmation or failed (prevents 504 gateway timeouts)
      let ocrAttempts = 0;
      let ocrDone = false;
      let extractedTextVal = answerText;
      let confVal: number | null = ocrConfidence;

      while (ocrAttempts < 80) {
        await new Promise((r) => setTimeout(r, 1500));
        const st = await examinerService.getStatus(activeEvalId);
        setProgress(st.jobProgress || 40);
        if (st.status === 'awaiting_confirmation' || st.status === 'completed') {
          const full = await examinerService.getResult(activeEvalId);
          if (full.extracted) {
            extractedTextVal = full.extracted.extractedText || '';
            setAnswerText(extractedTextVal);
            if (full.extracted.detectedQuestion && !questionText.trim()) {
              setQuestionText(full.extracted.detectedQuestion);
            }
            confVal = full.extracted.ocrConfidence;
            setOcrConfidence(confVal);
            setNeedsConfirmation(Boolean(full.extracted.needsConfirmation));
          }
          ocrDone = true;
          break;
        }
        if (st.status === 'failed') {
          throw new Error(st.errorMessage || 'OCR extraction failed.');
        }
        ocrAttempts += 1;
      }
      if (!ocrDone) {
        throw new Error('OCR is taking longer than expected. Please try again with a clearer/smaller image.');
      }

      setStatusLabel('');
      setUploadConfirmedBanner(true);
      if (onAnswerUploaded && activeEvalId) {
        const wc = extractedTextVal.trim() ? extractedTextVal.trim().split(/\s+/).filter(Boolean).length : 0;
        onAnswerUploaded({
          evaluationId: activeEvalId,
          files: nextFiles,
          answerText: extractedTextVal,
          wordCount: wc,
          ocrConfidence: confVal,
        });
      }
    } catch (err: any) {
      const msg = err?.message || 'Could not process uploaded files.';
      // Keep local preview fallback if in examMode so candidate does not lose file preview during transient offline/auth checks
      if (examMode && readAll.length > 0 && onAnswerUploaded) {
        const nextFiles = [...files, ...readAll];
        const fallbackId = evaluationId || `local-exam-${Date.now()}`;
        setEvaluationId(fallbackId);
        setUploadConfirmedBanner(true);
        setErrorMsg(`${msg} Saved locally in session preview.`);
        onAnswerUploaded({
          evaluationId: fallbackId,
          files: nextFiles,
          answerText,
          wordCount,
          ocrConfidence: null,
        });
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setOcrLoading(false);
    }
  };

  const handleConfirmExamUpload = async () => {
    if (files.length === 0 && !answerText.trim()) {
      setErrorMsg('Please upload at least one handwritten answer image or PDF.');
      return;
    }
    setErrorMsg(null);
    let activeEvalId = evaluationId;
    if (!activeEvalId || activeEvalId.startsWith('local-exam-')) {
      try {
        const created = await examinerService.createEvaluation({
          questionText: questionText.trim(),
          paperName,
          maxMarks,
        });
        activeEvalId = created.evaluation.id;
        setEvaluationId(activeEvalId);
        const validFiles = files
          .filter((f) => Boolean(f.base64Data))
          .map(({ fileName, mimeType, base64Data }) => ({ fileName, mimeType, base64Data }));
        await examinerService.uploadFiles(
          activeEvalId,
          validFiles,
          answerText.trim() || undefined
        );
      } catch {
        activeEvalId = `local-exam-${Date.now()}`;
        setEvaluationId(activeEvalId);
      }
    }
    setUploadConfirmedBanner(true);
    if (onAnswerUploaded && activeEvalId) {
      onAnswerUploaded({
        evaluationId: activeEvalId,
        files,
        answerText,
        wordCount,
        ocrConfidence,
      });
    }
  };

  const handleStartEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (examMode) {
      await handleConfirmExamUpload();
      return;
    }
    if ((!answerText.trim() && files.length === 0) || evaluating || ocrLoading) return;

    setErrorMsg(null);
    setEvaluating(true);
    onEvaluationStarted?.();
    setProgress(55);
    setStatusLabel('Starting Notutorr AI Examiner...');

    try {
      let activeEvalId = evaluationId;
      if (!activeEvalId || activeEvalId.startsWith('local-exam-')) {
        const hashInput = `${questionText.trim()}::${answerText.trim().slice(0, 400)}`;
        const created = await examinerService.createEvaluation({
          questionText: questionText.trim(),
          paperName,
          maxMarks,
          submissionHash: String(hashInput.length) + '_' + hashInput.slice(0, 32),
        });
        activeEvalId = created.evaluation.id;
        setEvaluationId(activeEvalId);

        if (created.duplicate && created.evaluation.status === 'completed') {
          const full = await examinerService.getResult(activeEvalId);
          setResultData(full);
          setProgress(100);
          setEvaluating(false);
          if (onEvaluationCompleted && full.report?.reportJson) {
            const r = full.report.reportJson;
            onEvaluationCompleted({
              evaluationId: activeEvalId,
              question: full.evaluation.questionText || 'UPSC Mains Answer',
              paper: r.questionIdentification?.paper,
              suggestedMarks: Number(r.overallIndicativeMarks),
              maxMarks: Number(r.maxMarks),
              answerText: answerText.trim(),
              summaryMarkdown: `### Notutorr AI Evaluation (${r.overallIndicativeMarks} / ${r.maxMarks} — ${r.performanceBand})\n\n${r.examinerJustification}\n\n**Improved Model Answer:**\n${r.improvedModelAnswer}\n\n*${r.mandatoryDisclaimer}*`,
            });
          }
          return;
        }

        await examinerService.uploadFiles(
          activeEvalId,
          files.filter((f) => Boolean(f.base64Data)).map(({ fileName, mimeType, base64Data }) => ({ fileName, mimeType, base64Data })),
          answerText.trim()
        );
      }

      await examinerService.startEvaluation(activeEvalId, {
        extractedText: answerText.trim(),
        questionText: questionText.trim() || undefined,
        paperName,
        maxMarks,
      });

      // Poll background job status until completed or failed
      let attempts = 0;
      while (attempts < 95) {
        await new Promise((r) => setTimeout(r, 1500));
        const st = await examinerService.getStatus(activeEvalId);
        setProgress(st.jobProgress || 70);
        if (st.status === 'evaluating') {
          setStatusLabel(st.jobProgress >= 85 ? 'Generating Red-Pen Annotated PDF...' : 'Evaluating with Notutorr AI Rubric...');
        }
        if (st.status === 'completed') {
          const full = await examinerService.getResult(activeEvalId);
          setResultData(full);
          setProgress(100);
          setStatusLabel('');
          if (onEvaluationCompleted && full.report?.reportJson) {
            const r = full.report.reportJson;
            onEvaluationCompleted({
              evaluationId: activeEvalId,
              question: full.evaluation.questionText || 'UPSC Mains Answer',
              paper: r.questionIdentification?.paper,
              suggestedMarks: Number(r.overallIndicativeMarks),
              maxMarks: Number(r.maxMarks),
              answerText: answerText.trim(),
              summaryMarkdown: `### Notutorr AI Evaluation (${r.overallIndicativeMarks} / ${r.maxMarks} — ${r.performanceBand})\n\n${r.examinerJustification}\n\n**Improved Model Answer:**\n${r.improvedModelAnswer}\n\n*${r.mandatoryDisclaimer}*`,
            });
          }
          return;
        }
        if (st.status === 'failed') {
          throw new Error(st.errorMessage || 'Evaluation failed.');
        }
        attempts += 1;
      }
      throw new Error('Evaluation timed out. Check Evaluation History shortly.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleDownloadPdf = async (regenerate = false) => {
    const targetId = evaluationId || resultData?.evaluation?.id;
    if (!targetId) return;
    setDownloadingPdf(true);
    try {
      await examinerService.downloadPdf(targetId, regenerate);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Mark Sheet download failed.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleOpenPreview = async () => {
    const targetId = evaluationId || resultData?.evaluation?.id;
    if (!targetId) return;
    setPreviewOpen(true);
    setPreviewLoading(true);
    try {
      const res = await examinerService.getMarkSheetPreview(targetId);
      setPreviewData(res.markSheet);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not load A4 Mark Sheet preview.');
      setPreviewOpen(false);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleFeedbackSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (submittingFeedback) return;
    const targetEvalId = evaluationId || resultData?.evaluation?.id;
    if (!targetEvalId) {
      setFeedbackError('Evaluation session ID is missing. Please re-open this evaluation and try again.');
      return;
    }
    setFeedbackError(null);
    setSubmittingFeedback(true);
    try {
      await examinerService.submitFeedback(targetEvalId, rating, remarks);
      setFeedbackSent(true);
    } catch (err: any) {
      setFeedbackError(err?.message || 'Could not submit feedback. Please try again.');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const report = resultData?.report?.reportJson;

  const innerContent = (
    <div
      className={
        embedded
          ? 'w-full rounded-2xl bg-[#141B26] border border-[#293A52] p-4 sm:p-5 space-y-4 text-[#F4F7FC]'
          : 'w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4 shadow-2xl text-[#F4F7FC]'
      }
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#293A52] pb-3">
        <div className="flex items-center gap-2.5">
          <ClipboardCheck className="w-5 h-5 text-[#3294FF]" />
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#F4F7FC]">
              {examMode
                ? 'Handwritten Answer Upload & OCR Storage'
                : 'Notutorr AI — UPSC Mains Answer Examiner'}
            </h3>
            {initialWordLimit && (
              <p className="text-[11px] text-[#A6B1C2]">
                {paperName} · {maxMarks} Marks · {initialWordLimit} Words Limit
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!examMode && (
            <button
              type="button"
              onClick={() => setTab(tab === 'evaluate' ? 'history' : 'evaluate')}
              className="px-3 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-[11px] font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              <span>{tab === 'evaluate' ? 'History' : 'Back to Examiner'}</span>
            </button>
          )}
          {!embedded && (
            <button
              type="button"
              disabled={evaluating}
              onClick={onClose}
              className="text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {uploadConfirmedBanner && !resultData && (
        <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-400 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {examMode
                ? `Handwritten answer sheet uploaded & linked (${files.length} file${files.length === 1 ? '' : 's'}${wordCount > 0 ? ` · ${wordCount} OCR words` : ''}). Eligible for AI Evaluation after submission.`
                : `Handwritten answer sheet uploaded & OCR extracted (${files.length} file${files.length === 1 ? '' : 's'}${wordCount > 0 ? ` · ${wordCount} OCR words` : ''}). Review below and click Start Evaluation.`}
            </span>
          </div>
        </div>
      )}

      {tab === 'history' && !examMode ? (
        <div className="space-y-2.5">
          {loadingHistory ? (
            <div className="py-10 text-center text-xs text-[#A6B1C2] flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading evaluation history...
            </div>
          ) : historyItems.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#A6B1C2]">No past Mains evaluations found yet.</div>
          ) : (
            historyItems.map((item) => (
              <div
                key={item.evaluation.id}
                className="p-3.5 rounded-xl bg-[#172235] border border-[#293A52] flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#F4F7FC] truncate">
                    {item.evaluation.questionText || 'UPSC Mains Answer'}
                  </div>
                  <div className="text-[11px] text-[#A6B1C2] mt-0.5">
                    {item.evaluation.paperName} · {item.wordCount} words · Status: {item.evaluation.status}
                    {item.score ? ` · Score: ${item.score.totalMarks}/${item.evaluation.maxMarks}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {item.evaluation.status === 'completed' && (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          const full = await examinerService.getResult(item.evaluation.id);
                          setEvaluationId(item.evaluation.id);
                          setResultData(full);
                          if (Array.isArray(full.feedback) && full.feedback.length > 0) {
                            setRating(Number(full.feedback[0].rating || 5));
                            setRemarks(String(full.feedback[0].remarks || ''));
                            setFeedbackSent(true);
                          } else {
                            setRating(5);
                            setRemarks('');
                            setFeedbackSent(false);
                          }
                          setFeedbackError(null);
                          setTab('evaluate');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#1677F8]/15 border border-[#1677F8]/40 text-[#3294FF] text-[11px] font-semibold cursor-pointer"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => examinerService.downloadPdf(item.evaluation.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#008C95] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" /> PDF
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : resultData && report ? (
        /* Results View */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Indicative Score: {report.overallIndicativeMarks} / {report.maxMarks} ({report.performanceBand})
                </span>
              </div>
              <div className="text-[11px] text-[#A6B1C2] mt-0.5">
                {report.questionIdentification?.paper} · {report.wordCountAnalysis?.actualWordCount} /{' '}
                {report.wordCountAnalysis?.prescribedLimit} words · Rubric {resultData.evaluation.rubricVersion}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleOpenPreview}
                className="px-3.5 py-2 rounded-xl bg-[#082B59] hover:bg-[#0D3B7A] border border-[#1265D8]/60 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-[#F5A623]" />
                <span>Preview Mark Sheet</span>
              </button>
              <button
                type="button"
                disabled={downloadingPdf}
                onClick={() => handleDownloadPdf(false)}
                className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                {downloadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>Download Mark Sheet</span>
              </button>
              <button
                type="button"
                disabled={downloadingPdf}
                onClick={() => handleDownloadPdf(true)}
                title="Regenerate Mark Sheet PDF without repeating AI evaluation"
                className="p-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {report.alignmentCheck && report.alignmentCheck.isAligned === false && (
            <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                <strong className="text-white">Question / Answer Validation Flag:</strong>{' '}
                {report.alignmentCheck.mismatchReason ||
                  'Uploaded answer content does not match the selected question or subject.'}
              </span>
            </div>
          )}

          {/* Question, Directive & Core Demands (Sections 1-5) */}
          <div className="rounded-xl bg-[#172235] border border-[#293A52] p-3.5 space-y-2 text-[11px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#3294FF]">Question, Directive &amp; Core Demands</span>
              <span className="font-mono text-[#A6B1C2]">
                Directive: <strong className="text-[#F4F7FC]">{report.directiveAnalysis?.directiveWord}</strong>
              </span>
            </div>
            {report.questionIdentification?.centralDemand && (
              <p className="text-[#CBD5E1]">
                <strong className="text-[#F4F7FC]">Central Demand:</strong> {report.questionIdentification.centralDemand}
              </p>
            )}
            {report.directiveAnalysis?.adherenceRemarks && (
              <p className="text-[#A6B1C2]">
                <strong className="text-[#F4F7FC]">Directive Adherence:</strong> {report.directiveAnalysis.adherenceRemarks}
              </p>
            )}
            {Array.isArray(report.coreDemands) && report.coreDemands.length > 0 && (
              <div className="pt-1">
                <span className="font-bold text-[#F4F7FC] block mb-1">Core Demands Checked:</span>
                <ul className="list-disc pl-4 space-y-0.5 text-[#A6B1C2]">
                  {report.coreDemands.map((d: string, i: number) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            )}
            {report.wordCountAnalysis?.concisenessRemarks && (
              <p className="text-[#A6B1C2] pt-1 border-t border-[#293A52]/70">
                <strong className="text-[#F4F7FC]">Word Count Audit:</strong> {report.wordCountAnalysis.concisenessRemarks}
              </p>
            )}
          </div>

          {/* 6-Dimensional Rubric Table (Sections 6-8) */}
          <div className="rounded-xl bg-[#172235] border border-[#293A52] p-3.5 space-y-2.5">
            <div className="text-xs font-bold text-[#3294FF]">Six-Dimensional Criterion-Wise Marks</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(report.criteria || []).map((c: any, idx: number) => (
                <div key={idx} className="p-2.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[11px]">
                  <div className="flex items-center justify-between font-bold text-[#F4F7FC]">
                    <span>{c.criterion} ({c.weightPercent}%)</span>
                    <span className="text-[#3294FF]">{c.scoreOutOf10}/10 (+{c.weightedContribution})</span>
                  </div>
                  <p className="text-[#A6B1C2] mt-1">{c.justification}</p>
                </div>
              ))}
            </div>
            {report.examinerJustification && (
              <p className="text-[11px] text-[#CBD5E1] pt-2 border-t border-[#293A52]">
                <strong className="text-[#F4F7FC]">Examiner Justification:</strong> {report.examinerJustification}
              </p>
            )}
          </div>

          {/* Strengths & Missing Dimensions (Sections 9 & 12) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array.isArray(report.strengths) && report.strengths.length > 0 && (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 space-y-1.5 text-[11px]">
                <div className="text-xs font-bold text-emerald-400">Key Strengths</div>
                <ul className="space-y-1 text-[#E2E8F0]">
                  {report.strengths.map((s: string, i: number) => (
                    <li key={i}>+ {s}</li>
                  ))}
                </ul>
              </div>
            )}
            {Array.isArray(report.missingDimensions) && report.missingDimensions.length > 0 && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 space-y-1.5 text-[11px]">
                <div className="text-xs font-bold text-amber-400">Missing Dimensions</div>
                <ul className="space-y-1 text-[#E2E8F0]">
                  {report.missingDimensions.map((m: string, i: number) => (
                    <li key={i}>- {m}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Major Mistakes & Factual Corrections (Sections 10-11) */}
          {((Array.isArray(report.mistakes) && report.mistakes.length > 0) ||
            (Array.isArray(report.factualCorrections) && report.factualCorrections.length > 0)) && (
            <div className="rounded-xl bg-[#172235] border border-[#293A52] p-3.5 space-y-2.5 text-[11px]">
              <div className="text-xs font-bold text-rose-400">Major Mistakes &amp; Factual Corrections (Codes A–F)</div>
              {(report.mistakes || []).map((mk: any, i: number) => (
                <div key={i} className="p-2.5 rounded-lg bg-[#141B26] border border-rose-500/25 space-y-1">
                  <div className="font-semibold text-rose-300">
                    {i + 1}. &ldquo;{mk.statement}&rdquo; <span className="text-[#94A3B8]">({mk.nature})</span>
                  </div>
                  {mk.whyProblematic && <div className="text-[#A6B1C2]">Why problematic: {mk.whyProblematic}</div>}
                  <div className="text-emerald-300">Correction: {mk.correction}</div>
                  {mk.improvement && <div className="text-[#CBD5E1]">Improvement: {mk.improvement}</div>}
                </div>
              ))}
              {(report.factualCorrections || []).map((fc: any, i: number) => (
                <div key={`fc-${i}`} className="p-2.5 rounded-lg bg-[#141B26] border border-amber-500/25 space-y-0.5">
                  <div className="font-semibold text-amber-300">
                    [{fc.classification}] &ldquo;{fc.claim}&rdquo;
                  </div>
                  <div className="text-emerald-300">Verified Correction: {fc.correction}</div>
                </div>
              ))}
            </div>
          )}

          {/* Section-Wise & Paragraph-Wise Assessments (Sections 13-17) */}
          <div className="rounded-xl bg-[#172235] border border-[#293A52] p-3.5 space-y-2 text-[11px]">
            <div className="text-xs font-bold text-[#3294FF]">Structure &amp; Paragraph-Wise Assessment</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#CBD5E1]">
              <div><strong className="text-[#F4F7FC]">Introduction:</strong> {report.introAssessment}</div>
              <div><strong className="text-[#F4F7FC]">Body:</strong> {report.bodyAssessment}</div>
              <div><strong className="text-[#F4F7FC]">Conclusion:</strong> {report.conclusionAssessment}</div>
              <div><strong className="text-[#F4F7FC]">Presentation:</strong> {report.presentationAssessment}</div>
            </div>
            {Array.isArray(report.paragraphComments) && report.paragraphComments.length > 0 && (
              <div className="pt-2 border-t border-[#293A52] space-y-1 text-[#A6B1C2]">
                {report.paragraphComments.map((pc: any, i: number) => (
                  <div key={i}>
                    <strong className="text-[#F4F7FC]">Paragraph {pc.paragraphNumber}:</strong> {pc.comment}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Improved Model Answer, Personal Improvement Plan & Remarks (Sections 18-20) */}
          <div className="rounded-xl bg-[#172235] border border-[#293A52] p-3.5 space-y-3 text-xs">
            <div>
              <div className="font-bold text-[#3294FF] mb-1">NOTUTORR AI – ILLUSTRATIVE IMPROVED ANSWER</div>
              <p className="whitespace-pre-wrap text-[#F4F7FC] leading-relaxed max-h-56 overflow-y-auto">
                {report.improvedModelAnswer}
              </p>
            </div>
            {report.personalImprovementPlan && (
              <div className="pt-2.5 border-t border-[#293A52] text-[11px] space-y-1 text-[#CBD5E1]">
                <div className="font-bold text-[#F4F7FC]">Personal Improvement Plan (5 Focus Areas)</div>
                <div><strong>1. Knowledge &amp; Content:</strong> {report.personalImprovementPlan.knowledgeAndContent}</div>
                <div><strong>2. Analytical Thinking:</strong> {report.personalImprovementPlan.analyticalThinking}</div>
                <div><strong>3. Structure &amp; Organisation:</strong> {report.personalImprovementPlan.structureAndOrganisation}</div>
                <div><strong>4. Examples &amp; Value Addition:</strong> {report.personalImprovementPlan.examplesAndValueAddition}</div>
                <div><strong>5. Word &amp; Time Management:</strong> {report.personalImprovementPlan.wordAndTimeManagement}</div>
              </div>
            )}
            {report.finalExaminerRemarks && (
              <div className="pt-2.5 border-t border-[#293A52] text-[11px] text-[#E2E8F0]">
                <strong className="text-[#F4F7FC]">Final Examiner Remarks:</strong> {report.finalExaminerRemarks}
              </div>
            )}
            <div className="pt-2 border-t border-[#293A52] text-[11px] text-[#778397] italic">
              {report.mandatoryDisclaimer}
            </div>
          </div>

          {/* Feedback Box */}
          {!feedbackSent ? (
            <form onSubmit={handleFeedbackSubmit} className="p-3.5 rounded-xl bg-[#172235] border border-[#293A52] space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[11px] font-semibold text-[#A6B1C2]">Rate this evaluation:</span>
                <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(null)}>
                  {[1, 2, 3, 4, 5].map((n) => {
                    const activeVal = hoverRating ?? rating;
                    return (
                      <button
                        key={n}
                        type="button"
                        aria-label={`Rate ${n} out of 5 stars`}
                        onMouseEnter={() => setHoverRating(n)}
                        onClick={() => setRating(n)}
                        className="p-0.5 rounded hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star className={`w-4 h-4 ${n <= activeVal ? 'text-amber-400 fill-amber-400' : 'text-[#778397]'}`} />
                      </button>
                    );
                  })}
                  <span className="ml-1 text-[11px] font-mono font-semibold text-amber-300">{rating}/5</span>
                </div>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  disabled={submittingFeedback}
                  placeholder="Optional remarks to improve our examiner..."
                  className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[11px] text-[#F4F7FC] focus:outline-none focus:border-[#3294FF]"
                />
                <button
                  type="submit"
                  disabled={submittingFeedback}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1677F8] hover:bg-[#3294FF] text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
                >
                  {submittingFeedback && <Loader2 className="w-3 h-3 animate-spin" />}
                  <span>{submittingFeedback ? 'Submitting...' : 'Submit Feedback'}</span>
                </button>
              </div>
              {feedbackError && (
                <div className="text-[11px] text-rose-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{feedbackError}</span>
                </div>
              )}
            </form>
          ) : (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-300 font-semibold">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Thank you! Your rating ({rating}/5★{remarks.trim() ? ` — "${remarks.trim()}"` : ''}) has been recorded.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackSent(false)}
                className="text-[11px] font-semibold text-[#94A3B8] hover:text-white underline cursor-pointer"
              >
                Update Rating
              </button>
            </div>
          )}

          {!embedded && (
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={resetAll}
                className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
              >
                Evaluate Another Answer
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-[#008C95] text-white text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Upload + Auto-OCR + Text Box Form */
        <form onSubmit={handleStartEvaluation} className="space-y-3.5">
          {/* Upload Button (JPEG / PNG / PDF, Multiple Files) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 rounded-xl bg-[#172235] border border-dashed border-[#3294FF]/55">
            <div className="text-[11px] text-[#A6B1C2]">
              <span className="font-bold text-[#F4F7FC] block">
                Upload Handwritten Answer Sheets (JPG / JPEG / PNG / PDF)
              </span>
              <span>
                {examMode
                  ? 'Upload scanned pages for this question. Files are linked & stored for post-exam AI evaluation.'
                  : 'Automatically runs multi-page OCR into the text box below.'}
              </span>
            </div>
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold cursor-pointer shrink-0 transition-colors">
              {ocrLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{ocrLoading ? 'Processing...' : files.length > 0 ? 'Add More Pages' : 'Upload Answer Sheet'}</span>
              <input
                type="file"
                multiple
                accept="image/*,.jpg,.jpeg,.png,.webp,.pdf,application/pdf"
                onChange={handleFilesSelected}
                disabled={ocrLoading || evaluating}
                className="hidden"
              />
            </label>
          </div>

          {/* File Preview Strip */}
          {files.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-[#A6B1C2]">
                Uploaded Answer Pages ({files.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {files.map((f, idx) => (
                  <div
                    key={`${f.fileName}-${idx}`}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#172235] border border-[#293A52] text-[11px]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {f.previewUrl ? (
                        <img src={f.previewUrl} alt={f.fileName} className="w-10 h-10 rounded-lg object-cover border border-[#293A52] shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-[#141B26] border border-[#293A52] flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4 text-[#3294FF]" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="block truncate font-semibold text-[#F4F7FC]">{f.fileName}</span>
                        <span className="text-[10px] text-[#778397]">{f.sizeKb} KB</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                      className="p-1.5 text-[#778397] hover:text-rose-400 cursor-pointer"
                      title="Remove file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Uncertain Extraction Confirmation Banner */}
          {needsConfirmation && (
            <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-[11px] text-amber-300 flex items-center justify-between gap-2">
              <span>
                OCR confidence is {ocrConfidence?.toFixed(0)}%. Verify/edit the extracted text below before evaluation.
              </span>
              <button
                type="button"
                onClick={() => setNeedsConfirmation(false)}
                className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-200 font-bold shrink-0 cursor-pointer"
              >
                Confirm Text
              </button>
            </div>
          )}

          {/* Optional Paper Details Toggle */}
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#A6B1C2]">
              Extracted / Written Answer{' '}
              <span className="text-[11px] font-mono text-[#3294FF] ml-1">({wordCount} words)</span>
            </label>
            {!lockInputs && (
              <button
                type="button"
                onClick={() => setShowPaperDetails(!showPaperDetails)}
                className="text-[11px] font-semibold text-[#3294FF] hover:underline cursor-pointer"
              >
                {showPaperDetails ? 'Hide Paper Details' : 'Paper Details (Optional)'}
              </button>
            )}
          </div>

          {showPaperDetails && !lockInputs && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Optional question override..."
                className="px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
              <select
                value={paperName}
                onChange={(e) => setPaperName(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs text-[#F4F7FC]"
              >
                <option value="Auto-Detect">Auto-Detect Paper</option>
                <option value="GS Paper I">GS Paper I</option>
                <option value="GS Paper II">GS Paper II</option>
                <option value="GS Paper III">GS Paper III</option>
                <option value="GS Paper IV (Ethics)">GS Paper IV (Ethics)</option>
                <option value="Essay">Essay</option>
                <option value="Optional Subject">Optional Subject</option>
              </select>
              <select
                value={maxMarks}
                onChange={(e) => setMaxMarks(Number(e.target.value))}
                className="px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs text-[#F4F7FC]"
              >
                <option value={10}>10 Marks (150 words)</option>
                <option value={15}>15 Marks (250 words)</option>
                <option value={20}>20 Marks (300 words)</option>
                <option value={30}>30 Marks (500 words)</option>
                <option value={50}>50 Marks (1000 words)</option>
                <option value={125}>125 Marks (Essay)</option>
              </select>
            </div>
          )}

          <textarea
            rows={examMode ? 5 : 7}
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            placeholder={
              ocrLoading
                ? 'Extracting handwritten answer via OCR...'
                : examMode
                  ? 'Extracted OCR text from uploaded sheets will appear here for verification...'
                  : 'Uploaded image/PDF text appears here automatically, or type/paste your UPSC Mains answer...'
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#172235] border border-[#293A52] text-xs text-[#F4F7FC] focus:outline-none focus:border-[#3294FF]"
          />

          {(ocrLoading || evaluating) && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-[#3294FF] font-semibold">
                <span>{statusLabel}</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#172235] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#1677F8] to-[#008C95] transition-all duration-300"
                  style={{ width: `${Math.max(15, progress)}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            {!embedded && (
              <button
                type="button"
                disabled={evaluating}
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={evaluating || ocrLoading || (!answerText.trim() && files.length === 0)}
              className={`px-5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50 ${
                examMode
                  ? 'bg-emerald-600 hover:bg-emerald-500'
                  : 'bg-[#008C95] hover:bg-[#00A3AE]'
              }`}
            >
              {evaluating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ClipboardCheck className="w-3.5 h-3.5" />
              )}
              <span>
                {examMode
                  ? 'Confirm Handwritten Upload'
                  : evaluating
                    ? 'Evaluating...'
                    : 'Start Evaluation'}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );

  const modalTree = (
    <>
      {innerContent}
      <MainsMarkSheetPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        markSheet={previewData}
        loading={previewLoading}
        downloading={downloadingPdf}
        onDownload={() => handleDownloadPdf(true)}
      />
    </>
  );

  if (embedded) return modalTree;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => !evaluating && onClose()}
    >
      {modalTree}
    </div>
  );
};
