import React, { useState, useEffect } from 'react';
import {
  Clock,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  Award,
  Layers,
  FileCheck2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { MainsSubjectInfo, MainsEvaluationReport } from '../../../types/testSeries';
import { generateMainsEvaluationReport } from '../../../data/testSeriesData';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

interface MainsUploadEvaluationViewProps {
  paper: MainsSubjectInfo;
  onExit: () => void;
}

export const MainsUploadEvaluationView: React.FC<MainsUploadEvaluationViewProps> = ({
  paper,
  onExit,
}) => {
  // Phase 1: 'upload' (20 min buffer)
  // Phase 2: 'processing' (OCR + evaluation simulation)
  // Phase 3: 'report' (marksheet and feedback)
  const [currentPhase, setCurrentPhase] = useState<'upload' | 'processing' | 'report'>('upload');

  // 20-minute upload buffer timer = 1200 seconds
  const [uploadTimeLeft, setUploadTimeLeft] = useState(paper.uploadBufferMinutes * 60);

  // Uploaded file state
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Valuation simulation progress (0 to 100%)
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingStageText, setProcessingStageText] = useState('Initializing OCR extraction...');

  // Evaluation report generated
  const [report, setReport] = useState<MainsEvaluationReport | null>(null);

  // Expandable questions in report
  const [expandedQuestions, setExpandedQuestions] = useState<number[]>([1, 2]);

  // 20-Minute Upload Countdown
  useEffect(() => {
    if (currentPhase !== 'upload') return;

    const interval = setInterval(() => {
      setUploadTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [currentPhase]);

  const formatUploadTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Handle Sample Answer Booklet Load
  const handleLoadSampleBooklet = () => {
    setUploadedFileName(`UPSC_${paper.code}_AnswerScript_VerifiedScan.pdf`);
  };

  // Handle Real File Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadedFileName(e.target.files[0].name);
    }
  };

  // Trigger Valuation Pipeline
  const handleStartEvaluation = () => {
    if (!uploadedFileName) return;
    setCurrentPhase('processing');
    setProcessingProgress(15);
    setProcessingStageText('Converting handwritten script to OCR format and detecting pages...');

    // Progress step simulation
    setTimeout(() => {
      setProcessingProgress(38);
      setProcessingStageText('Analyzing question directives ("Critically analyze", "Examine") & sub-part coverage...');
    }, 1200);

    setTimeout(() => {
      setProcessingProgress(65);
      setProcessingStageText('Evaluating Introduction, multi-dimensional Body, and balanced Conclusion...');
    }, 2400);

    setTimeout(() => {
      setProcessingProgress(88);
      setProcessingStageText('Auditing handwriting legibility, own words authenticity, and structural balance...');
    }, 3600);

    setTimeout(() => {
      setProcessingProgress(100);
      setProcessingStageText('Compilation complete. Generating official UPSC Evaluation Marksheet...');
      const generated = generateMainsEvaluationReport(
        `${paper.name} (250 Marks)`,
        paper.name,
        uploadedFileName
      );
      setReport(generated);
      setCurrentPhase('report');
    }, 4800);
  };

  const toggleQuestionExpand = (qNum: number) => {
    setExpandedQuestions((prev) =>
      prev.includes(qNum) ? prev.filter((n) => n !== qNum) : [...prev, qNum]
    );
  };

  return (
    <div className="w-full min-h-full flex flex-col justify-between select-none animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. HEADER BAR */}
      <header className="sticky top-0 z-30 w-full bg-white border-b border-slate-200 shadow-xs px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            title="Exit"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>{paper.name} Answer Script Submission</span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 font-bold border border-amber-200">
                250 Marks Paper
              </span>
            </h2>
            <span className="text-[10px] text-slate-400 font-medium">
              OCR Hand-written Paper Valuation & Criteria Marksheet
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {currentPhase === 'upload' && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Upload Window: {formatUploadTime(uploadTimeLeft)}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onExit}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Exit to Test Series
          </button>
        </div>
      </header>

      {/* 2. PHASE 1: UPLOAD PHASE (20 MIN BUFFER) */}
      {currentPhase === 'upload' && (
        <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6 flex-1">
          {/* Upload Buffer Notice */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
            <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <strong className="block font-bold">
                20-Minute Answer Booklet Upload Buffer Active:
              </strong>
              <p className="leading-relaxed text-amber-800">
                You have 20 minutes to photograph or scan your handwritten answer sheets into a single PDF file and upload it below.
                Our OCR valuation pipeline will scan the handwriting, evaluate all 20 answers according to the official UPSC scheme, and generate your marksheet.
              </p>
            </div>
          </div>

          {/* Upload Drop Zone Card */}
          <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-8 shadow-[0_4px_14px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.95)] space-y-6">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  setUploadedFileName(e.dataTransfer.files[0].name);
                }
              }}
              className={`p-8 sm:p-12 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center text-center transition-all ${
                isDragOver
                  ? 'border-amber-500 bg-amber-50/30'
                  : uploadedFileName
                  ? 'border-emerald-400 bg-emerald-50/20'
                  : 'border-slate-300 bg-[#FAF8F5]/60 hover:border-slate-400'
              }`}
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 shadow-inner ${
                  uploadedFileName
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {uploadedFileName ? (
                  <FileCheck2 className="w-7 h-7" />
                ) : (
                  <UploadCloud className="w-7 h-7" />
                )}
              </div>

              {uploadedFileName ? (
                <div className="space-y-1">
                  <span className="text-sm font-bold text-slate-900 block">
                    File Ready for Valuation:
                  </span>
                  <span className="text-xs font-mono text-emerald-700 font-semibold block">
                    {uploadedFileName} (24 Scanned Pages · 14.8 MB)
                  </span>
                  <button
                    type="button"
                    onClick={() => setUploadedFileName(null)}
                    className="text-[11px] text-rose-600 hover:underline font-bold mt-1 inline-block cursor-pointer"
                  >
                    Change PDF File
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="text-sm font-bold text-slate-900 block">
                    Drag and drop your scanned Answer Booklet PDF here
                  </span>
                  <span className="text-xs text-slate-500 block">
                    Supports single PDF up to 50MB (Photos converted to PDF)
                  </span>
                  <label className="mt-3 inline-block px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shadow-xs">
                    Browse File on Device
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Quick action: Load sample booklet */}
            {!uploadedFileName && (
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-600">
                  Don&apos;t have a scanner ready? Use our verified mock answer copy for testing:
                </span>
                <button
                  type="button"
                  onClick={handleLoadSampleBooklet}
                  className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 font-bold text-amber-900 hover:bg-amber-50 cursor-pointer shrink-0 shadow-2xs"
                >
                  Load Sample Answer Copy (PDF)
                </button>
              </div>
            )}

            {/* Submit for Valuation Button */}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleStartEvaluation}
                disabled={!uploadedFileName}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-amber-600/20 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Submit for AI Paper Valuation & Marks Report</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* 3. PHASE 2: PROCESSING / OCR & VALUATION STAGE */}
      {currentPhase === 'processing' && (
        <main className="w-full max-w-xl mx-auto px-4 py-16 text-center space-y-6 flex-1 flex flex-col justify-center items-center">
          <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center animate-bounce shadow-inner">
            <Sparkles className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              Evaluating Answer Script According to UPSC Scheme
            </h3>
            <p className="text-xs text-slate-500 font-mono">
              {processingStageText}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200">
            <div
              className="bg-amber-600 h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${processingProgress}%` }}
            />
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 text-left text-xs space-y-2 text-slate-600 shadow-xs w-full">
            <span className="font-bold text-slate-900 block border-b border-slate-100 pb-1">
              Active Valuation Steps:
            </span>
            <div className="space-y-1 text-[11px]">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Handwritten script OCR formatting & text isolation</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Question core meaning & directive alignment audit</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Introduction, Body dimensions, and Conclusion scoring</span>
              </div>
              <div className="flex items-center gap-2 text-amber-700 font-semibold animate-pulse">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Handwriting legibility, own knowledge & presentation assessment...</span>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* 4. PHASE 3: UPSC VALUATION MARKSHEET REPORT */}
      {currentPhase === 'report' && report && (
        <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 flex-1">
          {/* A. MANDATORY PRACTICE DISCLAIMER BANNER (AS REQUESTED) */}
          {/* "in that also it says this is system generated analysis based on some paper valustion standards so consider this as for mock practice only. these evalution are not final adn system can suggest to imrpove uyour anwer in these areas." */}
          <div className="p-4 rounded-2xl bg-amber-50/90 border-2 border-amber-300/80 shadow-xs flex items-start gap-3 text-xs text-amber-950">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <strong className="block font-black text-amber-950 tracking-tight">
                Important System Valuation Notice:
              </strong>
              <p className="leading-relaxed text-amber-900 font-medium">
                {report.systemDisclaimer}
              </p>
            </div>
          </div>

          {/* B. REPORT CARD SUMMARY HEADER */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8E5DF] shadow-[0_4px_20px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(255,255,255,0.95)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-800 border border-amber-200/80 flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                    {report.paperTitle} Evaluation Marksheet
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">
                    Scanned Script: {report.uploadFileName} · Evaluated: {report.evaluationTimestamp}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPhase('upload');
                    setUploadedFileName(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Upload New Script</span>
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Back to Test Series
                </button>
              </div>
            </div>

            {/* Scorecard Metric Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200">
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">
                  Total Marks Awarded
                </span>
                <span className="text-2xl font-black text-amber-950 block mt-1">
                  {report.totalMarksAwarded}{' '}
                  <span className="text-xs text-slate-400 font-normal">/ {report.maxTotalMarks}</span>
                </span>
                <span className="text-[10px] text-amber-700 mt-0.5 block font-semibold">
                  {report.percentage}% (Average Competitive Range)
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
                  Questions Evaluated
                </span>
                <span className="text-2xl font-black text-slate-900 block mt-1">
                  {report.questionsEvaluation.length} / 20
                </span>
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  All Questions Attempted
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
                  Handwriting & Presentation
                </span>
                <span className="text-base font-black text-emerald-950 block mt-1">
                  Clear & Legible
                </span>
                <span className="text-[10px] text-emerald-700 mt-0.5 block">
                  Margins & Headings Respected
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200">
                <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">
                  Knowledge Authenticity
                </span>
                <span className="text-base font-black text-purple-950 block mt-1">
                  High Own-Words Score
                </span>
                <span className="text-[10px] text-purple-700 mt-0.5 block">
                  Minimal Generic Fillers
                </span>
              </div>
            </div>

            {/* Overall Qualitative Feedback */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <span className="font-bold text-slate-900 block">
                Evaluator Overall Synthesis & Feedback:
              </span>
              <p className="text-slate-700 leading-relaxed font-serif">
                {report.overallFeedback}
              </p>
            </div>

            {/* Strengths & Actionable Improvement Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-2">
                <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Key Noted Strengths:</span>
                </span>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 text-[11px]">
                  {report.keyStrengths.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-200/80 space-y-2">
                <span className="font-bold text-rose-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                  <span>Areas Suggested for Score Elevation:</span>
                </span>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 text-[11px]">
                  {report.keyWeaknesses.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* C. QUESTION-BY-QUESTION EVALUATION TABLE & MARKSHEET */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide px-1">
              Detailed Question-by-Question Valuation Breakdown (20 Questions):
            </h4>

            <div className="space-y-3">
              {report.questionsEvaluation.map((q) => {
                const isExpanded = expandedQuestions.includes(q.questionNumber);

                return (
                  <div
                    key={q.questionNumber}
                    className="p-5 rounded-2xl bg-white border border-[#E8E5DF] shadow-2xs space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-900 font-bold text-xs flex items-center justify-center border border-amber-200">
                          Q.{q.questionNumber < 10 ? '0' + q.questionNumber : q.questionNumber}
                        </span>
                        <span className="text-xs font-bold text-slate-800">
                          Marks Awarded: {q.marksAwarded} / {q.maxMarks}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono">
                          {Math.round((q.marksAwarded / q.maxMarks) * 100)}%
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleQuestionExpand(q.questionNumber)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:text-amber-950 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide Details' : 'View Criteria Audit'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <p className="text-xs font-serif text-slate-700">
                      {q.questionText}
                    </p>

                    {/* Criteria Badges */}
                    <div className="flex flex-wrap items-center gap-2 text-[10px]">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                        Meaning Addressed: {q.questionMeaningAddressed ? 'Yes' : 'Partial'}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold">
                        Intro: {q.introductionRating}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold">
                        Body: {q.bodyDimensionsRating}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-semibold">
                        Conclusion: {q.conclusionRating}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-semibold">
                        Handwriting: {q.handwritingAndLegibility}
                      </span>
                    </div>

                    {/* Expanded Detailed Audit */}
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-2 text-xs bg-[#FAF8F5]/80 p-3.5 rounded-xl font-sans">
                        <div className="text-slate-800 leading-relaxed font-serif">
                          <strong className="text-slate-900 block font-sans text-[11px] mb-0.5">
                            Annotated Evaluator Comment:
                          </strong>
                          {q.annotatedObservations}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                          <div>
                            <strong className="text-emerald-800 block">Identified Strengths:</strong>
                            <ul className="list-disc pl-4 text-slate-600">
                              {q.strengths.map((st, sIdx) => (
                                <li key={sIdx}>{st}</li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <strong className="text-rose-800 block">Suggested Improvements:</strong>
                            <ul className="list-disc pl-4 text-slate-600">
                              {q.areasToImprove.map((ai, aIdx) => (
                                <li key={ai + aIdx}>{ai}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      )}

      {/* 5. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-8"
        text="Notutorr IAS Academy · CSE 2027 Mains AI Paper Valuation & Criteria Marksheet"
      />
    </div>
  );
};
