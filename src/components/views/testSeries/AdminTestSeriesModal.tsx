import React, { useState } from 'react';
import {
  X,
  Settings,
  Plus,
  Trash2,
  CheckCircle2,
  RotateCcw,
  BookOpen,
  FileText,
  Users,
  Award,
  Image as ImageIcon,
  Upload,
  Check,
} from 'lucide-react';
import {
  TestSeriesService,
  TestSubject,
  TestChapter,
  PrelimsQuestion,
  MainsQuestion,
  MainsSubmission,
  CURATED_TEST_SERIES_BANNERS,
  DEFAULT_TEST_SERIES_BANNER,
} from '../../../services/testSeriesService';

interface AdminTestSeriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: TestSubject[];
  chapters: TestChapter[];
  onDataChanged: () => void;
  initialTab?: 'prelims' | 'mains' | 'submissions' | 'banner';
}

export const AdminTestSeriesModal: React.FC<AdminTestSeriesModalProps> = ({
  isOpen,
  onClose,
  subjects,
  chapters,
  onDataChanged,
  initialTab = 'prelims',
}) => {
  const [activeTab, setActiveTab] = useState<'prelims' | 'mains' | 'submissions' | 'banner'>(initialTab);
  const [selectedChapterId, setSelectedChapterId] = useState<string>(chapters[0]?.id || 'gs2_ch2');

  // Banner Management State
  const [stagedBannerUrl, setStagedBannerUrl] = useState<string>(() =>
    TestSeriesService.getBannerImage()
  );
  const [customBannerUrlInput, setCustomBannerUrlInput] = useState<string>('');

  // Sync tab and banner when modal opens or initialTab changes
  React.useEffect(() => {
    if (isOpen) {
      if (initialTab) {
        setActiveTab(initialTab);
      }
      setStagedBannerUrl(TestSeriesService.getBannerImage());
    }
  }, [isOpen, initialTab]);

  // Form state for adding Prelims question
  const [newPQText, setNewPQText] = useState('');
  const [newPOptA, setNewPOptA] = useState('');
  const [newPOptB, setNewPOptB] = useState('');
  const [newPOptC, setNewPOptC] = useState('');
  const [newPOptD, setNewPOptD] = useState('');
  const [newPCorrect, setNewPCorrect] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [newPExplanation, setNewPExplanation] = useState('');

  // Form state for adding Mains question
  const [newMQText, setNewMQText] = useState('');
  const [newMQMarks, setNewMQMarks] = useState<number>(15);
  const [newMQWords, setNewMQWords] = useState<number>(250);
  const [newMQSyllabus, setNewMQSyllabus] = useState('GS Paper II: Polity & Governance');
  const [newMQHint, setNewMQHint] = useState('');

  // Submissions list
  const [submissions, setSubmissions] = useState<MainsSubmission[]>(() =>
    TestSeriesService.getMainsSubmissions()
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddPrelimsQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPQText.trim() || !newPOptA || !newPOptB || !newPOptC || !newPOptD) {
      alert('Please fill out the question and all 4 options.');
      return;
    }

    const currentQuestions = TestSeriesService.getPrelimsQuestions(selectedChapterId);
    const selectedChap = chapters.find((c) => c.id === selectedChapterId);
    const newQuestion: PrelimsQuestion = {
      id: `custom_pq_${Date.now()}`,
      chapterId: selectedChapterId,
      subjectId: selectedChap?.subjectId || 'gs2',
      questionNumber: currentQuestions.length + 1,
      questionText: newPQText.trim(),
      options: [
        { key: 'A', text: newPOptA.trim() },
        { key: 'B', text: newPOptB.trim() },
        { key: 'C', text: newPOptC.trim() },
        { key: 'D', text: newPOptD.trim() },
      ],
      correctOption: newPCorrect,
      explanation:
        newPExplanation.trim() ||
        'Verified UPSC official standard solution with constitutional reference.',
      marks: 2,
      negativeMarks: 0.66,
    };

    TestSeriesService.savePrelimsQuestions(selectedChapterId, [
      ...currentQuestions,
      newQuestion,
    ]);

    // Reset form
    setNewPQText('');
    setNewPOptA('');
    setNewPOptB('');
    setNewPOptC('');
    setNewPOptD('');
    setNewPExplanation('');
    setStatusMessage('Prelims Question successfully added to Chapter!');
    setTimeout(() => setStatusMessage(null), 3000);
    onDataChanged();
  };

  const handleAddMainsQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMQText.trim()) return;

    const currentQuestions = TestSeriesService.getMainsQuestions(selectedChapterId);
    const selectedChap = chapters.find((c) => c.id === selectedChapterId);
    const newQuestion: MainsQuestion = {
      id: `custom_mq_${Date.now()}`,
      categoryId: selectedChap?.subjectId || 'gs2',
      chapterId: selectedChapterId,
      questionNumber: currentQuestions.length + 1,
      questionText: newMQText.trim(),
      marks: newMQMarks,
      wordLimit: newMQWords,
      suggestedTimeMinutes: 15,
      syllabusCategory: newMQSyllabus,
      modelStructureHints: newMQHint
        ? newMQHint.split('\n').filter((h) => h.trim().length > 0)
        : [
            'Introduction: Define core term and constitutional context.',
            'Body: Address both dimensions with contemporary examples.',
            'Conclusion: Forward-looking summary aligned with constitutional morality.',
          ],
      modelAnswer: 'Comprehensive model solution adhering to UPSC evaluation standards.',
    };

    TestSeriesService.saveMainsQuestions([
      ...TestSeriesService.getAllMainsQuestions(),
      newQuestion,
    ]);

    setNewMQText('');
    setNewMQHint('');
    setStatusMessage('Mains Question successfully added to Chapter!');
    setTimeout(() => setStatusMessage(null), 3000);
    onDataChanged();
  };

  const handleUpdateSubmissionStatus = (id: string, status: 'Evaluated' | 'Under Review') => {
    const updated = submissions.map((s) => (s.id === id ? { ...s, status } : s));
    setSubmissions(updated);
    updated.forEach((sub) => TestSeriesService.saveMainsSubmission(sub));
    setStatusMessage(`Submission ${id} updated to "${status}"`);
    setTimeout(() => setStatusMessage(null), 2500);
  };

  const handleSaveBanner = () => {
    TestSeriesService.saveBannerImage(stagedBannerUrl);
    setStatusMessage('Test Series clean banner image updated successfully!');
    setTimeout(() => setStatusMessage(null), 3000);
    onDataChanged();
  };

  const handleResetBanner = () => {
    TestSeriesService.resetBannerImage();
    setStagedBannerUrl(DEFAULT_TEST_SERIES_BANNER);
    setStatusMessage('Banner reset to default UPSC examination image.');
    setTimeout(() => setStatusMessage(null), 3000);
    onDataChanged();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        alert('File size exceeds 8MB. Please select a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          setStagedBannerUrl(result);
          setStatusMessage('Custom banner image loaded. Click "Save & Apply Banner" to publish.');
          setTimeout(() => setStatusMessage(null), 3500);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (customBannerUrlInput.trim()) {
      setStagedBannerUrl(customBannerUrlInput.trim());
      setCustomBannerUrlInput('');
      setStatusMessage('Custom URL applied to preview. Click "Save & Apply Banner" to publish.');
      setTimeout(() => setStatusMessage(null), 3500);
    }
  };

  const handleResetData = () => {
    if (confirm('Reset all Test Series data and questions back to original seeds?')) {
      TestSeriesService.resetAllData();
      onDataChanged();
      setSubmissions(TestSeriesService.getMainsSubmissions());
      setStatusMessage('All Test Series datasets successfully reset to defaults.');
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E7EFFC] text-[#257AF3] flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#202124]">
                Test Series Faculty &amp; Admin Console
              </h2>
              <p className="text-xs text-[#747B86]">
                Manage UPSC questions, chapters, and evaluate student Mains submissions.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Data</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Message Notification */}
        {statusMessage && (
          <div className="bg-emerald-50 border-b border-emerald-100 px-6 py-2.5 text-xs text-emerald-800 font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-gray-100 bg-[#F9FBFC] shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('prelims')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'prelims'
                ? 'border-[#257AF3] text-[#257AF3]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Add Prelims MCQs</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mains')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'mains'
                ? 'border-[#7046DC] text-[#7046DC]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Add Mains Questions</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('submissions')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'submissions'
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Student Mains Submissions ({submissions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('banner')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'banner'
                ? 'border-[#2563EB] text-[#2563EB]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Banner Image</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Chapter Selector Dropdown */}
          {(activeTab === 'prelims' || activeTab === 'mains') && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-200/80">
              <label className="text-xs font-bold text-[#202124]">
                Target Chapter for Questions:
              </label>
              <select
                value={selectedChapterId}
                onChange={(e) => setSelectedChapterId(e.target.value)}
                className="p-2 rounded-xl border border-gray-300 bg-white text-xs font-medium text-[#202124] focus:outline-hidden focus:border-[#257AF3]"
              >
                {chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    Ch {ch.chapterNumber}: {ch.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* TAB 1: PRELIMS QUESTION FORM */}
          {activeTab === 'prelims' && (
            <form onSubmit={handleAddPrelimsQuestion} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#202124] mb-1.5">
                  Question Statement
                </label>
                <textarea
                  value={newPQText}
                  onChange={(e) => setNewPQText(e.target.value)}
                  placeholder="Consider the following statements regarding the Basic Structure Doctrine..."
                  rows={3}
                  required
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs text-[#202124] placeholder:text-gray-400 focus:outline-hidden focus:border-[#257AF3]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">Option A</label>
                  <input
                    type="text"
                    value={newPOptA}
                    onChange={(e) => setNewPOptA(e.target.value)}
                    required
                    className="w-full p-2.5 rounded-xl border border-gray-200 text-xs"
                    placeholder="Statement 1 only"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">Option B</label>
                  <input
                    type="text"
                    value={newPOptB}
                    onChange={(e) => setNewPOptB(e.target.value)}
                    required
                    className="w-full p-2.5 rounded-xl border border-gray-200 text-xs"
                    placeholder="Statement 2 only"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">Option C</label>
                  <input
                    type="text"
                    value={newPOptC}
                    onChange={(e) => setNewPOptC(e.target.value)}
                    required
                    className="w-full p-2.5 rounded-xl border border-gray-200 text-xs"
                    placeholder="Both 1 and 2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">Option D</label>
                  <input
                    type="text"
                    value={newPOptD}
                    onChange={(e) => setNewPOptD(e.target.value)}
                    required
                    className="w-full p-2.5 rounded-xl border border-gray-200 text-xs"
                    placeholder="Neither 1 nor 2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">
                    Correct Option
                  </label>
                  <select
                    value={newPCorrect}
                    onChange={(e) => setNewPCorrect(e.target.value as 'A' | 'B' | 'C' | 'D')}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold"
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">
                    Marking Scheme
                  </label>
                  <p className="text-xs text-gray-500 pt-2 font-medium">
                    +2.00 Marks for correct, -0.66 Negative marking
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202124] mb-1.5">
                  Detailed Explanation &amp; Constitutional Citations
                </label>
                <textarea
                  value={newPExplanation}
                  onChange={(e) => setNewPExplanation(e.target.value)}
                  placeholder="Explain why the correct answer is valid, cite articles or Supreme Court judgments..."
                  rows={3}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs text-[#202124] placeholder:text-gray-400 focus:outline-hidden focus:border-[#257AF3]"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#257AF3] hover:bg-[#1E65D0] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Save Prelims Question</span>
              </button>
            </form>
          )}

          {/* TAB 2: MAINS QUESTION FORM */}
          {activeTab === 'mains' && (
            <form onSubmit={handleAddMainsQuestion} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#202124] mb-1.5">
                  Mains Question Text
                </label>
                <textarea
                  value={newMQText}
                  onChange={(e) => setNewMQText(e.target.value)}
                  placeholder="e.g. 'Constitutional morality is not a natural sentiment; it has to be cultivated.' Elaborate in the context of recent judicial pronouncements."
                  rows={3}
                  required
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs text-[#202124] placeholder:text-gray-400 focus:outline-hidden focus:border-[#7046DC]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">Marks</label>
                  <select
                    value={newMQMarks}
                    onChange={(e) => setNewMQMarks(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold"
                  >
                    <option value={10}>10 Marks</option>
                    <option value={15}>15 Marks</option>
                    <option value={20}>20 Marks</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">Word Limit</label>
                  <select
                    value={newMQWords}
                    onChange={(e) => setNewMQWords(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold"
                  >
                    <option value={150}>150 Words</option>
                    <option value={250}>250 Words</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#202124] mb-1">Syllabus Tag</label>
                  <input
                    type="text"
                    value={newMQSyllabus}
                    onChange={(e) => setNewMQSyllabus(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202124] mb-1.5">
                  Model Structure Hints (One point per line)
                </label>
                <textarea
                  value={newMQHint}
                  onChange={(e) => setNewMQHint(e.target.value)}
                  placeholder="Intro: Dr. B.R. Ambedkar's remarks in the Constituent Assembly&#10;Body: Navtej Singh Johar, Sabarimala, and Joseph Shine cases&#10;Way Forward: Institutional adherence to constitutional values"
                  rows={4}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs text-[#202124] placeholder:text-gray-400 focus:outline-hidden focus:border-[#7046DC]"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#7046DC] hover:bg-[#5C34C5] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Save Mains Question</span>
              </button>
            </form>
          )}

          {/* TAB 3: STUDENT SUBMISSIONS LIST */}
          {activeTab === 'submissions' && (
            <div className="space-y-4">
              <div className="text-xs text-[#747B86]">
                Submissions uploaded by aspirants for evaluation. Faculty can review files and mark as evaluated.
              </div>

              {submissions.length === 0 ? (
                <div className="text-center py-8 text-xs text-gray-500">
                  No submissions recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-4 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#202124]">
                            {sub.studentName}
                          </span>
                          <span className="text-[11px] text-gray-400">• {sub.studentEmail}</span>
                        </div>
                        <p className="text-xs text-gray-600 font-medium">
                          File: <span className="font-mono text-[#257AF3]">{sub.pdfFileName}</span> ({sub.pdfFileSize})
                        </p>
                        <p className="text-[11px] text-gray-400">Submitted: {sub.submittedAt}</p>
                        {sub.evaluatorRemarks && (
                          <p className="text-xs text-purple-700 bg-purple-50 p-2 rounded-lg mt-1">
                            {sub.evaluatorRemarks}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full ${
                            sub.status === 'Evaluated'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {sub.status}
                        </span>

                        {sub.status === 'Under Review' ? (
                          <button
                            type="button"
                            onClick={() => handleUpdateSubmissionStatus(sub.id, 'Evaluated')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                          >
                            Mark Evaluated
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleUpdateSubmissionStatus(sub.id, 'Under Review')}
                            className="px-3 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-100 text-xs font-semibold text-gray-600 transition-colors cursor-pointer"
                          >
                            Set Under Review
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. BANNER IMAGE MANAGEMENT TAB */}
          {activeTab === 'banner' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Header Info */}
              <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#172554] flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#2563EB]" />
                    <span>Clean Image Banner Management</span>
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Notutorr Admin: Upload or select a clean image banner for the Test Series module. Strictly no text will be superimposed on top of this image.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleResetBanner}
                    className="px-3 py-1.5 rounded-xl border border-gray-200 hover:bg-white text-xs font-semibold text-gray-600 transition-colors cursor-pointer"
                  >
                    Reset Default
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveBanner}
                    className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save &amp; Apply Banner</span>
                  </button>
                </div>
              </div>

              {/* Current Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#202124] uppercase tracking-wider">
                    Live Banner Preview (Clean Image · No Text Overlay)
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    Wide Responsive Panoramic Ratio
                  </span>
                </div>
                <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-xs">
                  <img
                    src={stagedBannerUrl}
                    alt="Active staged banner preview"
                    className="w-full h-44 sm:h-56 object-cover object-center"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 text-white text-[10px] font-semibold backdrop-blur-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Current Selection</span>
                  </div>
                </div>
              </div>

              {/* Curated Banners Selection */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#202124] uppercase tracking-wider">
                  Option 1: Choose from Curated UPSC Test Series Banners
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {CURATED_TEST_SERIES_BANNERS.map((cur) => {
                    const isSelected = stagedBannerUrl === cur.url;
                    return (
                      <div
                        key={cur.id}
                        onClick={() => setStagedBannerUrl(cur.url)}
                        className={`group relative rounded-2xl border p-2.5 cursor-pointer transition-all ${
                          isSelected
                            ? 'border-[#2563EB] bg-blue-50/40 ring-2 ring-blue-500/20'
                            : 'border-slate-200 hover:border-slate-300 bg-white hover:shadow-xs'
                        }`}
                      >
                        <div className="relative h-24 rounded-xl overflow-hidden bg-slate-100 mb-2">
                          <img
                            src={cur.url}
                            alt={cur.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          {isSelected && (
                            <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow-xs">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </div>
                          )}
                        </div>
                        <div className="text-xs font-bold text-[#1e293b] truncate">
                          {cur.name}
                        </div>
                        <div className="text-[11px] text-[#64748B] line-clamp-1 mt-0.5">
                          {cur.description}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Custom URL Input & Upload options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {/* Custom URL */}
                <form
                  onSubmit={handleApplyCustomUrl}
                  className="p-4 rounded-2xl border border-slate-200 bg-[#F9FBFC] space-y-3"
                >
                  <label className="text-xs font-bold text-[#202124] block">
                    Option 2: Enter Custom Banner Image URL
                  </label>
                  <input
                    type="url"
                    value={customBannerUrlInput}
                    onChange={(e) => setCustomBannerUrlInput(e.target.value)}
                    placeholder="https://images.unsplash.com/... or CDN image link"
                    className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#2563EB] bg-white text-[#202124]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 px-3 rounded-xl border border-gray-200 hover:bg-white text-xs font-semibold text-gray-700 transition-colors cursor-pointer"
                  >
                    Apply Image URL to Preview
                  </button>
                </form>

                {/* Upload from Local Device */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-[#F9FBFC] space-y-3">
                  <label className="text-xs font-bold text-[#202124] block">
                    Option 3: Upload Image File from Computer
                  </label>
                  <label className="flex flex-col items-center justify-center p-4 border border-dashed border-gray-300 rounded-xl hover:border-[#2563EB] hover:bg-white transition-colors cursor-pointer bg-white/60">
                    <Upload className="w-5 h-5 text-[#2563EB] mb-1" />
                    <span className="text-xs font-semibold text-gray-700">
                      Click to choose image file
                    </span>
                    <span className="text-[10px] text-gray-400 mt-0.5">
                      PNG, JPG, WebP up to 8MB
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSaveBanner}
                  className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save &amp; Apply Banner</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
