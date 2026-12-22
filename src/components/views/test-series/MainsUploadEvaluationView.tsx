import React, { useEffect, useState } from 'react';
import { Clock, ArrowLeft } from 'lucide-react';
import { MainsSubjectInfo } from '../../../types/testSeries';
import { MainsExaminerModal } from '../../examiner/MainsExaminerModal';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

interface MainsUploadEvaluationViewProps {
  paper: MainsSubjectInfo;
  onExit: () => void;
}

export const MainsUploadEvaluationView: React.FC<MainsUploadEvaluationViewProps> = ({
  paper,
  onExit,
}) => {
  const [uploadTimeLeft, setUploadTimeLeft] = useState((paper.uploadBufferMinutes || 20) * 60);

  useEffect(() => {
    const interval = setInterval(() => {
      setUploadTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatUploadTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="w-full min-h-full flex flex-col justify-between select-none animate-in fade-in duration-200 bg-[#080C13] text-[#F4F7FC]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 w-full bg-[#141B26] border-b border-[#293A52] shadow-xs px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="p-1.5 rounded-xl hover:bg-[#1B293D] text-[#A6B1C2] hover:text-[#F4F7FC] transition-colors cursor-pointer"
            title="Exit"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-[#F4F7FC] tracking-tight flex items-center gap-2">
              <span>{paper.name} Answer Script Submission</span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 font-bold border border-amber-500/35">
                {paper.maxMarks || 250} Marks Paper
              </span>
            </h2>
            <span className="text-[10px] text-[#778397] font-medium">
              Real Multi-Page OCR, 20-Section UPSC Evaluation Skill &amp; Red-Pen PDF
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/35">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Upload Window: {formatUploadTime(uploadTimeLeft)}</span>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="px-3.5 py-1.5 rounded-xl border border-[#293A52] text-xs font-bold text-[#CBD5E1] hover:bg-[#1B293D] cursor-pointer"
          >
            Exit to Test Series
          </button>
        </div>
      </header>

      {/* Main Real AI Examiner Workspace */}
      <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5 flex-1">
        <div className="p-4 rounded-2xl bg-[#172235] border border-[#293A52] flex items-start gap-3 text-xs text-[#CBD5E1]">
          <Clock className="w-4 h-4 text-[#3294FF] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <strong className="block font-bold text-[#F4F7FC]">
              Upload Handwritten Answer Booklet (JPG / JPEG / PNG / PDF):
            </strong>
            <p className="leading-relaxed text-[#A6B1C2]">
              Upload your handwritten answer pages or PDF below. Notutorr AI will extract your handwriting via OCR and evaluate it strictly against the 20-Section UPSC Mains Evaluation Skill &amp; Six-Dimensional Rubric, generating an annotated Red-Pen PDF report.
            </p>
          </div>
        </div>

        <MainsExaminerModal
          open={true}
          onClose={onExit}
          embedded={true}
          initialPaperName={paper.name}
          initialMaxMarks={paper.maxMarks || 250}
        />
      </main>

      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · CSE 2027 Mains AI Paper Valuation & Criteria Marksheet"
      />
    </div>
  );
};
