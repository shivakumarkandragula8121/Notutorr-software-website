import React, { useState, useRef } from 'react';
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  Award,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  BookOpen,
  AlertCircle,
  FileCheck,
  Send,
  Eye,
  Trash2,
  Info,
} from 'lucide-react';
import {
  TestSubject,
  TestChapter,
  MainsQuestion,
  MainsSubmission,
  TestSeriesService,
} from '../../../services/testSeriesService';

interface MainsExamInterfaceProps {
  subject: TestSubject;
  chapter: TestChapter;
  questions: MainsQuestion[];
  onBackToExamType: () => void;
  onBackToChapters: () => void;
  onBackToSubjects: () => void;
}

export const MainsExamInterface: React.FC<MainsExamInterfaceProps> = ({
  subject,
  chapter,
  questions,
  onBackToExamType,
  onBackToChapters,
  onBackToSubjects,
}) => {
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState<number>(0);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string } | null>(null);
  const [aspirantRemarks, setAspirantRemarks] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [recentSubmission, setRecentSubmission] = useState<MainsSubmission | null>(null);
  const [submissionsList, setSubmissionsList] = useState<MainsSubmission[]>(() =>
    TestSeriesService.getMainsSubmissions()
  );
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentQ = questions[selectedQuestionIndex] || questions[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      setUploadedFile({
        name: file.name,
        size: `${sizeMb} MB`,
      });
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      setUploadedFile({
        name: file.name,
        size: `${sizeMb} MB`,
      });
    }
  };

  const handleSubmitAnswerSheet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFile || !currentQ) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const newSub: MainsSubmission = {
        id: `mains_sub_${Date.now()}`,
        chapterId: chapter.id,
        questionId: currentQ.id,
        questionText: currentQ.questionText,
        categoryId: subject.id,
        marks: currentQ.marks,
        wordLimit: currentQ.wordLimit,
        studentName: 'Shivakumar Kandragula',
        studentEmail: 'shivakumar.kandragula@gmail.com',
        submittedAt: 'Just now',
        pdfFileName: uploadedFile.name,
        pdfFileSize: uploadedFile.size,
        pdfUrl: '#',
        extractedOcrText: '',
        verifiedStudentText: '',
        status: 'Under Review',
        evaluatorRemarks: aspirantRemarks
          ? `Aspirant note: "${aspirantRemarks}"`
          : undefined,
      };

      TestSeriesService.submitMainsAnswer(newSub);
      setRecentSubmission(newSub);
      setSubmissionsList(TestSeriesService.getMainsSubmissions());
      setUploadedFile(null);
      setAspirantRemarks('');
      setIsSubmitting(false);
    }, 600);
  };

  const questionSubmissions = submissionsList.filter(
    (s) => s.chapterId === chapter.id && s.questionId === currentQ?.id
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#747B86]">
        <button
          onClick={onBackToSubjects}
          className="hover:text-[#257AF3] transition-colors cursor-pointer"
        >
          Test Series
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <button
          onClick={onBackToChapters}
          className="hover:text-[#257AF3] transition-colors cursor-pointer"
        >
          {subject.title}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <button
          onClick={onBackToExamType}
          className="hover:text-[#257AF3] transition-colors cursor-pointer"
        >
          Chapter {chapter.chapterNumber}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-[#202124] font-bold">Mains Answer Writing</span>
      </nav>

      {/* Top Banner / Question Selector */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8EAF0] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#F0EBFC] text-[#7046DC] text-[11px] font-bold mb-1">
            <span>{subject.code}</span>
            <span>•</span>
            <span>Chapter {chapter.chapterNumber}: {chapter.title}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#202124]">
            UPSC Mains Descriptive Answer Simulator
          </h1>
          <p className="text-xs sm:text-sm text-[#747B86] mt-0.5">
            Handwrite your answer, scan into a single PDF, and upload for expert UPSC faculty evaluation.
          </p>
        </div>

        {/* Question Selector Tabs */}
        {questions.length > 1 && (
          <div className="flex items-center gap-2 bg-[#F8FAFC] p-1.5 rounded-2xl border border-gray-200 shrink-0">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setSelectedQuestionIndex(idx);
                  setRecentSubmission(null);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  idx === selectedQuestionIndex
                    ? 'bg-[#7046DC] text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                Question {idx + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Question & Model Structure Hints (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {currentQ && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8EAF0] shadow-xs space-y-6">
              {/* Question Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-[#F0EBFC] text-[#7046DC] font-bold text-xs flex items-center justify-center">
                    Q{selectedQuestionIndex + 1}
                  </span>
                  <div>
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                      {currentQ.syllabusCategory}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-[#7046DC] bg-[#F0EBFC] px-3 py-1 rounded-full">
                    {currentQ.marks} Marks
                  </span>
                  <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                    {currentQ.wordLimit} Words
                  </span>
                </div>
              </div>

              {/* Question Text */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  Question Statement
                </span>
                <p className="text-base sm:text-lg font-bold text-[#202124] leading-relaxed">
                  &ldquo;{currentQ.questionText}&rdquo;
                </p>
              </div>

              {/* Model Structure & Directives Hints */}
              <div className="rounded-2xl bg-gradient-to-br from-[#FAF8FF] to-[#F5F1FF] border border-[#E4D9FA] p-5 space-y-3.5">
                <div className="flex items-center gap-2 text-[#7046DC]">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <h4 className="text-xs font-black uppercase tracking-wider">
                    Model Structure &amp; Key Directives
                  </h4>
                </div>

                <div className="space-y-2">
                  {currentQ.modelStructureHints.map((hint, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-[#3C3A4B]">
                      <span className="w-4 h-4 rounded-full bg-[#7046DC]/15 text-[#7046DC] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{hint}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Aspirant Instruction Notes */}
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs text-blue-900">
                <Info className="w-4 h-4 shrink-0 text-[#257AF3] mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold">Guidelines for UPSC Mains Answer Writing:</span>
                  <p className="text-[11px] text-blue-800 leading-relaxed">
                    Write on standard UPSC ruled A4 answer sheets with margins. Maintain word limit within ±10%. Ensure scanned PDF pages are oriented correctly and clear to read.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: PDF Upload & Evaluation Form (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8EAF0] shadow-xs space-y-5">
            <div>
              <h3 className="text-lg font-bold text-[#202124] flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#7046DC]" />
                <span>Upload Answer Sheet</span>
              </h3>
              <p className="text-xs text-[#747B86] mt-0.5">
                Submit hand-written copy in PDF format (Max 25 MB).
              </p>
            </div>

            {/* Success Card if recently submitted */}
            {recentSubmission && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2 animate-in fade-in">
                <div className="flex items-center gap-2 font-bold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Answer Sheet Uploaded Successfully!</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Tracking ID: <strong>{recentSubmission.id}</strong>. Assigned to UPSC evaluator faculty for thorough line-by-line review. Expected turnaround: 48 hours.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmitAnswerSheet} className="space-y-4">
              {/* Drag & Drop File Area */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 ${
                  isDragging
                    ? 'border-[#7046DC] bg-[#F0EBFC]/50 scale-[1.01]'
                    : 'border-gray-300 hover:border-[#7046DC] bg-gray-50/50 hover:bg-[#FAF8FF]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="w-12 h-12 rounded-2xl bg-[#F0EBFC] text-[#7046DC] flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-6 h-6" />
                </div>

                <p className="text-xs font-bold text-[#202124]">
                  Click to browse or drag &amp; drop PDF
                </p>
                <p className="text-[11px] text-[#747B86] mt-1">
                  Supported format: <strong>.pdf</strong> (Up to 25MB)
                </p>
              </div>

              {/* Uploaded File Pill */}
              {uploadedFile && (
                <div className="p-3.5 rounded-xl bg-purple-50/80 border border-purple-200 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <FileCheck className="w-4 h-4 text-[#7046DC] shrink-0" />
                    <div className="truncate">
                      <p className="font-bold text-[#202124] truncate">{uploadedFile.name}</p>
                      <p className="text-[10px] text-gray-500">{uploadedFile.size} • Ready for upload</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUploadedFile(null)}
                    className="p-1 text-gray-400 hover:text-red-500 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Aspirant Optional Remarks */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#202124]">
                  Aspirant Notes / Focus Areas (Optional)
                </label>
                <textarea
                  value={aspirantRemarks}
                  onChange={(e) => setAspirantRemarks(e.target.value)}
                  placeholder="e.g. Completed in 9 minutes. Please review whether the case laws cited in the body paragraph are sufficient."
                  rows={3}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs text-[#202124] placeholder:text-gray-400 focus:outline-hidden focus:border-[#7046DC] focus:ring-1 focus:ring-[#7046DC] resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!uploadedFile || isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-[#7046DC] hover:bg-[#5C34C5] text-white font-bold text-xs shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <span>Submitting to Faculty...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit for Faculty Evaluation</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Past Submissions for this Question */}
          <div className="bg-white rounded-3xl p-6 border border-[#E8EAF0] shadow-xs space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span>Submissions for This Question ({questionSubmissions.length})</span>
            </h4>

            {questionSubmissions.length === 0 ? (
              <p className="text-xs text-gray-400 py-2">No submissions uploaded yet for this question.</p>
            ) : (
              <div className="space-y-2.5">
                {questionSubmissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-3 rounded-xl bg-gray-50 border border-gray-200/80 flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5 truncate max-w-[180px]">
                      <p className="font-bold text-[#202124] truncate">{sub.pdfFileName}</p>
                      <p className="text-[10px] text-gray-500">{sub.submittedAt} • {sub.pdfFileSize}</p>
                    </div>

                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        sub.status === 'Evaluated'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
