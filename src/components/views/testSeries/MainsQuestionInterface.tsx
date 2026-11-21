import React, { useState } from 'react';
import {
  ArrowLeft,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  Award,
  Sparkles,
  Edit3,
  Send,
  Eye,
  RefreshCw,
  FileCheck,
  Check,
} from 'lucide-react';
import {
  MainsQuestion,
  MainsSubmission,
  AIEvaluationResult,
  TestSeriesService,
  SAMPLE_STUDENT_ANSWER_OCR,
} from '../../../services/testSeriesService';

interface MainsQuestionInterfaceProps {
  question: MainsQuestion;
  onBack: () => void;
  onViewEvaluationResult: (submission: MainsSubmission) => void;
}

type ProcessStep =
  | 'idle'
  | 'uploading'
  | 'processing'
  | 'text_extracted'
  | 'ready_for_review'
  | 'evaluating'
  | 'completed';

export const MainsQuestionInterface: React.FC<MainsQuestionInterfaceProps> = ({
  question,
  onBack,
  onViewEvaluationResult,
}) => {
  const [step, setStep] = useState<ProcessStep>('idle');
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    size: string;
    url: string;
  } | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [verifiedText, setVerifiedText] = useState<string>('');
  const [isEditingText, setIsEditingText] = useState<boolean>(false);
  const [completedSubmission, setCompletedSubmission] = useState<MainsSubmission | null>(null);

  // File Upload Handler (PDF or image)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  // One-click demo option so the user can immediately experience the full workflow
  const handleLoadSamplePDF = () => {
    const mockFile = {
      name: `UPSC_GS_Paper_AnswerSheet_${Date.now().toString().slice(-4)}.pdf`,
      size: '2.4 MB',
      url: '#',
    };
    setUploadedFile(mockFile);
    startOcrExtraction(SAMPLE_STUDENT_ANSWER_OCR);
  };

  const processFile = (file: File) => {
    const fileObj = {
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      url: URL.createObjectURL(file),
    };
    setUploadedFile(fileObj);
    startOcrExtraction(SAMPLE_STUDENT_ANSWER_OCR);
  };

  // Simulates realistic OCR text extraction with status progression
  const startOcrExtraction = (extractedContent: string) => {
    setStep('uploading');

    setTimeout(() => {
      setStep('processing');

      setTimeout(() => {
        setExtractedText(extractedContent);
        setVerifiedText(extractedContent);
        setStep('text_extracted');

        setTimeout(() => {
          setStep('ready_for_review');
        }, 600);
      }, 1500);
    }, 1200);
  };

  // Send verified answer to AI evaluation engine
  const handleSendToAIEvaluation = () => {
    setStep('evaluating');

    setTimeout(() => {
      const evaluation: AIEvaluationResult = TestSeriesService.evaluateMainsAnswer(
        question,
        verifiedText
      );

      const submission: MainsSubmission = {
        id: `sub_${Date.now()}`,
        questionId: question.id,
        questionText: question.questionText,
        categoryId: question.categoryId,
        marks: question.marks,
        wordLimit: question.wordLimit,
        studentName: 'Shivakumar Kandragula',
        studentEmail: 'shivakumar.kandragula@gmail.com',
        submittedAt: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
        pdfFileName: uploadedFile?.name || 'Answer_Sheet.pdf',
        pdfFileSize: uploadedFile?.size || '1.8 MB',
        pdfUrl: uploadedFile?.url || '#',
        extractedOcrText: extractedText,
        verifiedStudentText: verifiedText,
        status: 'Evaluated',
        evaluation,
      };

      TestSeriesService.saveMainsSubmission(submission);
      setCompletedSubmission(submission);
      setStep('completed');
    }, 2200);
  };

  return (
    <div className="space-y-6">
      {/* 1. TOP HEADER & BREADCRUMB */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E7EBF0]">
        <button
          type="button"
          onClick={onBack}
          className="hover:text-[#173B70] text-xs font-semibold text-[#788397] transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Mains Questions</span>
        </button>

        <div className="flex items-center gap-3 text-xs text-[#788397]">
          <span className="font-bold text-[#173B70]">{question.syllabusCategory}</span>
          <span aria-hidden="true">·</span>
          <span>Question {question.questionNumber}</span>
        </div>
      </div>

      {/* 2. QUESTION SPECIFICATION CARD */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7EBF0] shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F7F9FC]">
          <span className="text-xs font-bold uppercase tracking-wider text-[#315F96] flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#173B70]" />
            <span>UPSC Mains Question Paper</span>
          </span>

          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="px-3 py-1 bg-[#EDF3FA] text-[#173B70] rounded-xl border border-[#E7EBF0]">
              Max Marks: {question.marks}
            </span>
            <span className="px-3 py-1 bg-[#F7F9FC] text-[#172033] rounded-xl border border-[#E7EBF0]">
              Word Limit: {question.wordLimit} Words
            </span>
            <span className="px-3 py-1 bg-[#F7F9FC] text-[#788397] rounded-xl border border-[#E7EBF0] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#315F96]" />
              ~{question.suggestedTimeMinutes} mins
            </span>
          </div>
        </div>

        {/* Question Text */}
        <div className="text-base sm:text-lg font-bold text-[#172033] leading-relaxed">
          {question.questionText}
        </div>

        {/* Answer Writing Guidelines Box */}
        <div className="p-4 bg-[#F7F9FC] rounded-2xl border border-[#E7EBF0] text-xs text-[#788397] space-y-1">
          <span className="font-bold text-[#172033] block">Candidate Answer Writing Instructions:</span>
          <p>
            Write your answer on an A4 sheet using black/blue ballpoint pen. Scan the physical answer sheet using your mobile scanner, export as PDF, and upload below. Our handwriting OCR engine will extract your handwritten text for verification prior to AI evaluation.
          </p>
        </div>
      </div>

      {/* 3. STEP-BY-STEP PROGRESS BAR STATUS (Uploading -> Processing -> Text Extracted -> Ready for Review -> Evaluated) */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E7EBF0] shadow-2xs space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-[#172033]">
          <span>Processing Workflow Status:</span>
          <span className="text-[#315F96] uppercase tracking-wider text-[11px]">
            {step === 'idle' && 'Awaiting PDF Upload'}
            {step === 'uploading' && '1/4: Uploading Document...'}
            {step === 'processing' && '2/4: Scanning & OCR Processing...'}
            {step === 'text_extracted' && '3/4: Handwriting Text Extracted'}
            {step === 'ready_for_review' && 'Ready for Student Verification'}
            {step === 'evaluating' && '4/4: AI Assessment Engine Running...'}
            {step === 'completed' && 'Evaluation Completed'}
          </span>
        </div>

        {/* 5-step status track */}
        <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-bold">
          <div className={`p-2 rounded-xl border transition-all ${
            step !== 'idle' ? 'bg-[#21865A] text-white border-[#21865A]' : 'bg-[#F7F9FC] text-[#788397] border-[#E7EBF0]'
          }`}>
            1. Upload PDF
          </div>
          <div className={`p-2 rounded-xl border transition-all ${
            step === 'processing' || step === 'text_extracted' || step === 'ready_for_review' || step === 'evaluating' || step === 'completed'
              ? 'bg-[#21865A] text-white border-[#21865A]'
              : 'bg-[#F7F9FC] text-[#788397] border-[#E7EBF0]'
          }`}>
            2. OCR Extraction
          </div>
          <div className={`p-2 rounded-xl border transition-all ${
            step === 'ready_for_review' || step === 'evaluating' || step === 'completed'
              ? 'bg-[#21865A] text-white border-[#21865A]'
              : 'bg-[#F7F9FC] text-[#788397] border-[#E7EBF0]'
          }`}>
            3. Review Text
          </div>
          <div className={`p-2 rounded-xl border transition-all ${
            step === 'evaluating' || step === 'completed'
              ? 'bg-[#21865A] text-white border-[#21865A]'
              : 'bg-[#F7F9FC] text-[#788397] border-[#E7EBF0]'
          }`}>
            4. AI Evaluation
          </div>
          <div className={`p-2 rounded-xl border transition-all ${
            step === 'completed'
              ? 'bg-[#173B70] text-white border-[#173B70]'
              : 'bg-[#F7F9FC] text-[#788397] border-[#E7EBF0]'
          }`}>
            5. Final Scorecard
          </div>
        </div>
      </div>

      {/* 4. WORKFLOW STAGES */}

      {/* STAGE A: FILE UPLOAD ZONE (When idle or uploading) */}
      {(step === 'idle' || step === 'uploading' || step === 'processing') && (
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#E7EBF0] shadow-2xs space-y-6 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <div className="w-14 h-14 rounded-3xl bg-[#EDF3FA] text-[#173B70] flex items-center justify-center mx-auto">
              <Upload className="w-7 h-7 stroke-[1.8]" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[#172033]">
                Upload Scanned Answer Sheet (PDF)
              </h3>
              <p className="text-xs text-[#788397]">
                Supported format: Multi-page PDF or high-resolution document scans up to 15MB.
              </p>
            </div>

            {/* Upload Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <label className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#173B70] hover:bg-[#112D55] text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2 active:scale-98">
                <Upload className="w-4 h-4" />
                <span>Upload PDF from Computer</span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={step === 'uploading' || step === 'processing'}
                />
              </label>

              <button
                type="button"
                onClick={handleLoadSamplePDF}
                disabled={step === 'uploading' || step === 'processing'}
                className="w-full sm:w-auto px-5 py-3 rounded-2xl border border-[#E7EBF0] hover:bg-[#F7F9FC] text-xs font-bold text-[#173B70] transition-colors cursor-pointer flex items-center justify-center gap-2"
                title="Use pre-formatted handwritten answer for instant testing"
              >
                <FileCheck className="w-4 h-4 text-[#315F96]" />
                <span>Use Sample Answer PDF (Instant Demo)</span>
              </button>
            </div>

            {/* Loading Spinner during OCR */}
            {(step === 'uploading' || step === 'processing') && (
              <div className="p-4 bg-[#EDF3FA] rounded-2xl border border-blue-200 text-xs text-[#173B70] font-semibold flex items-center justify-center gap-2 animate-pulse mt-4">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>
                  {step === 'uploading'
                    ? 'Uploading PDF document...'
                    : 'Extracting handwritten script via OCR engine...'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STAGE B: OCR TEXT EXTRACTED & EDITABLE STUDENT VERIFICATION EDITOR */}
      {(step === 'text_extracted' || step === 'ready_for_review' || step === 'evaluating') && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7EBF0] shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F7F9FC]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#EDFBF4] text-[#21865A] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#172033]">
                  Handwritten Text Extracted via OCR
                </h3>
                <p className="text-xs text-[#788397]">
                  Verify or correct any misread handwritten words before sending to the AI evaluation engine.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditingText(!isEditingText)}
                className="px-3.5 py-1.5 rounded-xl border border-[#E7EBF0] hover:bg-[#F7F9FC] text-xs font-semibold text-[#172033] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#315F96]" />
                <span>{isEditingText ? 'Lock Editing' : 'Edit OCR Text'}</span>
              </button>
            </div>
          </div>

          {/* Text Area */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#788397]">
              <span>Extracted Candidate Script:</span>
              <span>{verifiedText.trim().split(/\s+/).length} Words</span>
            </div>

            <textarea
              value={verifiedText}
              onChange={(e) => setVerifiedText(e.target.value)}
              disabled={!isEditingText && step === 'evaluating'}
              rows={12}
              className={`w-full p-4 rounded-2xl border text-xs sm:text-sm font-sans leading-relaxed text-[#172033] transition-colors ${
                isEditingText
                  ? 'border-[#173B70] bg-white ring-1 ring-[#173B70] focus:outline-hidden'
                  : 'border-[#E7EBF0] bg-[#F7F9FC]/70'
              }`}
              placeholder="OCR extracted text will appear here..."
            />
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div className="text-xs text-[#788397] flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#315F96]" />
              <span>Uploaded: <strong>{uploadedFile?.name || 'Answer_Sheet.pdf'}</strong> ({uploadedFile?.size})</span>
            </div>

            <button
              type="button"
              onClick={handleSendToAIEvaluation}
              disabled={step === 'evaluating' || !verifiedText.trim()}
              className="px-6 py-2.5 rounded-xl bg-[#173B70] hover:bg-[#112D55] text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
            >
              {step === 'evaluating' ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Evaluating against UPSC Rubric...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Review My Answer &amp; Evaluate with AI</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STAGE C: EVALUATION COMPLETED SUCCESS BANNER & VIEW RESULT BUTTON */}
      {step === 'completed' && completedSubmission?.evaluation && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#21865A]/40 shadow-sm space-y-6 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F7F9FC]">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#EDFBF4] text-[#21865A] flex items-center justify-center shrink-0">
                <Check className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#21865A] uppercase tracking-wider">
                  AI Evaluation Engine Verdict Available
                </span>
                <h3 className="text-xl font-bold text-[#172033]">
                  Marks Awarded: {completedSubmission.evaluation.marksAwarded} / {question.marks}
                  <span className="text-xs font-semibold text-[#788397] ml-2">
                    ({completedSubmission.evaluation.percentage}% · {completedSubmission.evaluation.overallBand})
                  </span>
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onViewEvaluationResult(completedSubmission)}
              className="px-6 py-3 rounded-2xl bg-[#21865A] hover:bg-[#1B6D49] text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-2 active:scale-98 self-start sm:self-auto"
            >
              <Eye className="w-4 h-4" />
              <span>View Full Result &amp; Download PDF</span>
            </button>
          </div>

          {/* Quick Strengths & Feedback Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#EDFBF4] border border-[#21865A]/20 space-y-1.5">
              <span className="text-xs font-bold text-[#21865A] uppercase tracking-wider block">
                Identified Strengths:
              </span>
              <ul className="text-xs text-[#1B6D49] list-disc list-inside space-y-1">
                {completedSubmission.evaluation.strengths.slice(0, 2).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-[#E7EBF0] space-y-1.5">
              <span className="text-xs font-bold text-[#173B70] uppercase tracking-wider block">
                Examiner Recommendation:
              </span>
              <p className="text-xs text-[#172033] leading-relaxed">
                {completedSubmission.evaluation.examinerRemarks}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
