import React, { useState, useEffect } from 'react';
import {
  Clock,
  ArrowLeft,
  FileText,
  UploadCloud,
  AlertCircle,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { MainsSubjectInfo, MainsTestQuestion } from '../../../types/testSeries';
import { generateMainsQuestions } from '../../../data/testSeriesData';
import { generateOptionalQuestions } from '../../../utils/testSeriesHelpers';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

interface MainsActiveTestViewProps {
  paper: MainsSubjectInfo;
  mode: 'subject-wise' | 'overall-paper';
  onFinishAndUpload: (questions: MainsTestQuestion[]) => void;
  onExit: () => void;
}

export const MainsActiveTestView: React.FC<MainsActiveTestViewProps> = ({
  paper,
  mode,
  onFinishAndUpload,
  onExit,
}) => {
  // Load admin questions if present, optional subject questions if optional, else standard Mains questions
  const questions: MainsTestQuestion[] = React.useMemo(() => {
    if (paper.customMainsQuestions && paper.customMainsQuestions.length > 0) {
      return paper.customMainsQuestions;
    }
    if (paper.optionalSubjectName) {
      const pLabel = paper.code?.endsWith('P2') ? 'Paper 2' : 'Paper 1';
      return generateOptionalQuestions(paper.optionalSubjectName, pLabel);
    }
    return generateMainsQuestions(paper.id);
  }, [paper]);

  // Timer: 3 Hours = 180 Minutes = 10,800 Seconds
  const [secondsRemaining, setSecondsRemaining] = useState(paper.durationMinutes * 60);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onFinishAndUpload(questions);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [questions, onFinishAndUpload]);

  const formatHoursMinutes = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="w-full min-h-full flex flex-col justify-between select-none animate-in fade-in duration-200 bg-[#080C13] text-[#F4F7FC]">
      {/* 1. EXAM BAR */}
      <header className="sticky top-0 z-30 w-full bg-[#141B26] border-b border-[#293A52] shadow-xs px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="p-1.5 rounded-xl hover:bg-[#1B293D] text-[#A6B1C2] hover:text-[#F4F7FC] transition-colors cursor-pointer"
            title="Exit Exam"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-[#F4F7FC] tracking-tight flex items-center gap-2">
              <span>{paper.name} Examination</span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 font-bold border border-amber-500/35">
                {questions.length} Questions · {paper.maxMarks || 250} Marks
              </span>
            </h2>
            <span className="text-[10px] text-[#778397] font-medium">
              Time Allowed: 3 Hours · Write on ruled/unruled A4 sheets
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* 3-Hour Countdown Timer */}
          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-mono text-xs sm:text-sm font-bold bg-amber-500/15 text-amber-300 border border-amber-500/35">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>{formatHoursMinutes(secondsRemaining)}</span>
          </div>

          <button
            type="button"
            onClick={() => onFinishAndUpload(questions)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs hover:shadow-md transition-all cursor-pointer active:scale-95"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Finish & Upload Answer Sheet (20m)</span>
          </button>
        </div>
      </header>

      {/* 2. QUESTION PAPER NOTICE & INSTRUCTIONS */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 flex-1">
        <div className="p-4 rounded-2xl bg-[#141B26] border border-amber-500/30 flex items-start gap-3 text-xs text-[#CBD5E1]">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-bold text-[#F4F7FC]">Official UPSC Question Paper Instructions:</strong>
            <p className="mt-0.5 leading-relaxed text-[#A6B1C2]">
              There are {questions.length} questions printed below in English. All questions are compulsory.
              The number of marks carried by a question is indicated against it. Keep word limits in mind (150 words for 10 markers, 250 words for 15 markers).
              When you finish, click &quot;Finish & Upload Answer Sheet&quot; to begin the 20-minute scan upload window.
            </p>
          </div>
        </div>

        {/* 3. QUESTIONS PRINTED IN UPSC EXAM FORMAT */}
        <div className="space-y-4">
          {questions.map((q) => (
            <div
              key={q.id}
              className="p-5 sm:p-6 rounded-2xl bg-[#172235] border border-[#293A52] space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-300 flex items-center justify-center font-bold text-xs shrink-0">
                    {q.serialNo}
                  </span>
                  <span className="text-[11px] font-bold text-[#A6B1C2] uppercase tracking-wide">
                    Topic: {q.topic}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#141B26] border border-[#293A52] text-[#A6B1C2] font-semibold">
                    {q.wordLimit} Words
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 font-bold border border-amber-500/35">
                    {q.marks} Marks
                  </span>
                </div>
              </div>

              <p className="text-sm sm:text-base font-serif font-medium text-[#F4F7FC] leading-relaxed pl-0.5">
                {q.questionText}
              </p>
            </div>
          ))}
        </div>
      </main>

      {/* 4. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-8"
        text={`Notutorr IAS Academy · ${paper.name} Real-Time Examination Simulator`}
      />
    </div>
  );
};
