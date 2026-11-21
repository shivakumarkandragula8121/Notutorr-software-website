import React, { useState, useEffect } from 'react';
import {
  PenLine,
  Clock,
  Sparkles,
  Save,
  Send,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  Eye,
  Sliders,
  Award,
} from 'lucide-react';
import { CourseQuestion, AnswerSubmission } from '../../types/courses';
import { CourseStorageService } from '../../services/courseStorage';

interface AnswerWritingWorkspaceProps {
  question: CourseQuestion;
  lessonTitle: string;
}

export const AnswerWritingWorkspace: React.FC<AnswerWritingWorkspaceProps> = ({
  question,
  lessonTitle,
}) => {
  const [answerText, setAnswerText] = useState<string>('');
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [selfScore, setSelfScore] = useState<number>(7);
  const [showModelAnswer, setShowModelAnswer] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(
    (question.suggestedTimeMinutes || 7) * 60
  );
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  const wordLimit = question.wordLimit || 150;
  const wordCount = answerText.trim() ? answerText.trim().split(/\s+/).length : 0;
  const charCount = answerText.length;
  const isOverLimit = wordCount > wordLimit;

  // Load existing submission if any
  useEffect(() => {
    const prog = CourseStorageService.getStudentProgress();
    const existing = prog.submissions[question.id];
    if (existing) {
      setAnswerText(existing.studentAnswer);
      setIsSubmitted(existing.status === 'submitted');
      if (existing.selfScore) setSelfScore(existing.selfScore);
    }
  }, [question.id]);

  // Timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const handleSaveDraft = () => {
    const submission: AnswerSubmission = {
      id: `sub-${question.id}-${Date.now()}`,
      questionId: question.id,
      lessonId: question.lessonId,
      studentAnswer: answerText,
      wordCount,
      charCount,
      submittedAt: new Date().toISOString(),
      status: 'draft',
      selfScore,
    };
    CourseStorageService.saveAnswerSubmission(submission);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleSubmitAnswer = () => {
    const submission: AnswerSubmission = {
      id: `sub-${question.id}-${Date.now()}`,
      questionId: question.id,
      lessonId: question.lessonId,
      studentAnswer: answerText,
      wordCount,
      charCount,
      submittedAt: new Date().toISOString(),
      status: 'submitted',
      selfScore,
    };
    CourseStorageService.saveAnswerSubmission(submission);
    setIsSubmitted(true);
    setIsTimerRunning(false);
    setShowModelAnswer(true);
  };

  const formatTimer = (s: number) => {
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8EAF0] p-6 lg:p-8 space-y-7 animate-in fade-in duration-200">
      {/* Top Header & Metadata */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E8EAF0] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200/60 text-amber-800 text-[11px] font-semibold tracking-wide uppercase">
              UPSC Mains Answer Writing Studio
            </span>
            <span className="text-xs text-[#747B86]">{lessonTitle}</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-[#202124] mt-1.5">
            Mains Simulation: Real Word & Time Constraints
          </h2>
        </div>

        {/* Suggested Timer & Controls */}
        <div className="flex items-center gap-3 bg-[#F8F9FA] px-4 py-2 rounded-xl border border-[#E8EAF0]">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#202124]">
            <Clock className="w-4 h-4 text-[#2563EB]" />
            <span>Target:</span>
            <span className="font-mono text-base font-bold text-[#2563EB]">
              {formatTimer(timerSeconds)}
            </span>
          </div>
          <button
            onClick={() => setIsTimerRunning(!isTimerRunning)}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
              isTimerRunning
                ? 'bg-rose-100 text-rose-700'
                : 'bg-[#2563EB] text-white hover:bg-blue-700'
            }`}
          >
            {isTimerRunning ? 'Pause' : 'Start Timer'}
          </button>
        </div>
      </div>

      {/* Question Card with UPSC Specifications */}
      <div className="bg-[#F8F9FA] rounded-xl border border-[#E8EAF0] p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded bg-blue-100 text-[#2563EB] font-bold">
            Paper: GS-2
          </span>
          <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-700 font-bold">
            Marks: {question.marks || 10} M
          </span>
          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
            Limit: {wordLimit} Words
          </span>
          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">
            Directive: {question.directiveWord || 'Discuss'}
          </span>
        </div>

        <p className="text-sm md:text-base font-bold text-[#202124] leading-relaxed">
          {question.question}
        </p>
      </div>

      {/* Live Answer Writing Editor */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[#202124]">Aspirant Workspace:</span>
            <span
              className={`font-mono font-bold ${
                isOverLimit ? 'text-rose-600' : 'text-[#2563EB]'
              }`}
            >
              {wordCount} / {wordLimit} words
            </span>
            <span className="text-[#747B86] font-mono">({charCount} characters)</span>
          </div>
          {isOverLimit && (
            <span className="text-xs text-rose-600 font-semibold flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              Exceeding UPSC standard word limit
            </span>
          )}
        </div>

        <textarea
          rows={12}
          value={answerText}
          onChange={(e) => setAnswerText(e.target.value)}
          placeholder="Structure your answer here:
1. Introduction: Contextualize with Constitutional provisions / Supreme Court judgments (25-30 words)
2. Body Dimensions: Subheadings, arguments, and counterpoints (100 words)
3. Conclusion: Constructive forward-looking vision (25 words)..."
          className="w-full p-4 rounded-xl border border-[#E8EAF0] text-sm text-[#202124] placeholder-[#9AA0A6] focus:outline-none focus:ring-2 focus:ring-[#2563EB] leading-relaxed font-sans bg-white shadow-inner resize-y"
        />

        {/* Editor Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveDraft}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#E8EAF0] bg-white text-[#202124] hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <Save className="w-3.5 h-3.5 text-[#747B86]" />
              <span>{isSaved ? 'Draft Saved' : 'Save Draft'}</span>
            </button>
            <button
              onClick={() => setShowModelAnswer(!showModelAnswer)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#E8EAF0] bg-white text-[#202124] hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <Eye className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{showModelAnswer ? 'Hide Model Structure' : 'Compare Model Answer'}</span>
            </button>
          </div>

          <button
            onClick={handleSubmitAnswer}
            disabled={!answerText.trim()}
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-lg bg-[#2563EB] text-white hover:bg-blue-700 transition-colors shadow-xs disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitted ? 'Update Submission' : 'Submit for Evaluation'}</span>
          </button>
        </div>
      </div>

      {/* Model Answer & Self Evaluation Rubric */}
      {showModelAnswer && question.modelAnswer && (
        <div className="bg-[#F8F9FA] rounded-2xl border border-[#E8EAF0] p-6 space-y-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#202124] flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Standard UPSC Model Answer & Evaluation Rubric
            </h3>
            <span className="text-xs text-[#747B86]">Evaluated against Topper Benchmark</span>
          </div>

          {/* Model Answer Body */}
          <div className="space-y-4 bg-white p-5 rounded-xl border border-[#E8EAF0]">
            <div>
              <span className="text-xs font-bold text-[#2563EB] uppercase">Introduction</span>
              <p className="text-xs text-[#3C4043] leading-relaxed mt-1">
                {question.modelAnswer.introduction}
              </p>
            </div>

            <div>
              <span className="text-xs font-bold text-[#2563EB] uppercase">Body Arguments</span>
              <div className="space-y-3 mt-1.5">
                {question.modelAnswer.bodyDimensions.map((dim, i) => (
                  <div key={i} className="space-y-1">
                    <span className="text-xs font-semibold text-[#202124]">{dim.heading}</span>
                    <ul className="space-y-1 pl-3">
                      {dim.points.map((pt, pIdx) => (
                        <li key={pIdx} className="text-xs text-[#5F6368] list-disc">
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-[#2563EB] uppercase">Conclusion</span>
              <p className="text-xs text-[#3C4043] leading-relaxed mt-1">
                {question.modelAnswer.conclusion}
              </p>
            </div>
          </div>

          {/* Self-Score Slider */}
          <div className="bg-white p-5 rounded-xl border border-[#E8EAF0] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#202124]">
                Self-Evaluation Score (out of {question.marks || 10})
              </span>
              <span className="text-sm font-extrabold text-[#2563EB]">
                {selfScore} / {question.marks || 10} Marks
              </span>
            </div>
            <input
              type="range"
              min="1"
              max={question.marks || 10}
              step="0.5"
              value={selfScore}
              onChange={(e) => setSelfScore(parseFloat(e.target.value))}
              className="w-full accent-[#2563EB] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#747B86]">
              <span>Needs Improvement (&lt;4)</span>
              <span>Average (5-6)</span>
              <span>Good (6.5-7.5)</span>
              <span>Exceptional (8+)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
