import React, { useState, useEffect } from 'react';
import { Settings, ShieldCheck, BarChart2 } from 'lucide-react';
import {
  TestSeriesService,
  TestSubject,
  TestChapter,
  PrelimsQuestion,
  MainsQuestion,
  MainsSubmission,
  PrelimsAttemptResult,
} from '../../services/testSeriesService';
import { TestSeriesBanner } from './testSeries/TestSeriesBanner';
import { TestSeriesHomeCards } from './testSeries/TestSeriesHomeCards';
import { PrelimsModuleView } from './testSeries/PrelimsModuleView';
import { PrelimsExamInterface } from './testSeries/PrelimsExamInterface';
import { PrelimsResultDashboard } from './testSeries/PrelimsResultDashboard';
import { MainsModuleView } from './testSeries/MainsModuleView';
import { MainsQuestionInterface } from './testSeries/MainsQuestionInterface';
import { MainsResultDashboard } from './testSeries/MainsResultDashboard';
import { PerformanceAnalyticsView } from './testSeries/PerformanceAnalyticsView';
import { AdminTestSeriesModal } from './testSeries/AdminTestSeriesModal';

type TestSeriesStage =
  | 'home'
  | 'prelims'
  | 'prelims-test'
  | 'prelims-result'
  | 'mains'
  | 'mains-question'
  | 'mains-result'
  | 'analytics';

export const TestSeriesView: React.FC = () => {
  const [stage, setStage] = useState<TestSeriesStage>('home');
  const [subjects, setSubjects] = useState<TestSubject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<TestSubject | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<TestChapter | null>(null);
  const [prelimsQuestions, setPrelimsQuestions] = useState<PrelimsQuestion[]>([]);
  const [currentResult, setCurrentResult] = useState<PrelimsAttemptResult | null>(null);

  const [selectedMainsQuestion, setSelectedMainsQuestion] = useState<MainsQuestion | null>(null);
  const [selectedMainsSubmission, setSelectedMainsSubmission] = useState<MainsSubmission | null>(null);

  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [adminTab, setAdminTab] = useState<'prelims' | 'mains' | 'submissions' | 'banner'>('banner');
  const [bannerUrl, setBannerUrl] = useState<string>(() => TestSeriesService.getBannerImage());

  // Load and sync data from service
  const loadData = () => {
    const subs = TestSeriesService.getSubjects();
    setSubjects(subs);
    setBannerUrl(TestSeriesService.getBannerImage());
  };

  useEffect(() => {
    loadData();
  }, []);

  // When admin modal closes or updates data
  const handleAdminDataChanged = () => {
    loadData();
  };

  // Prelims: Start chapter test
  const handleStartPrelimsPractice = (subject: TestSubject, chapter: TestChapter) => {
    setSelectedSubject(subject);
    setSelectedChapter(chapter);
    const questions = TestSeriesService.getPrelimsQuestions(chapter.id);
    setPrelimsQuestions(questions);
    setStage('prelims-test');
  };

  // Prelims: Complete test
  const handleCompletePrelimsTest = (result: PrelimsAttemptResult) => {
    TestSeriesService.savePrelimsResult(result);
    setCurrentResult(result);

    // Update chapter completion status dynamically
    if (selectedSubject && selectedChapter) {
      const allChapters = TestSeriesService.getChapters(selectedSubject.id);
      const updatedChapters = allChapters.map((c: TestChapter) =>
        c.id === selectedChapter.id ? { ...c, completionPercentage: 100 } : c
      );
      TestSeriesService.saveChapters(updatedChapters);

      // Update subject progress
      const completedCount = updatedChapters.filter((c: TestChapter) => c.completionPercentage === 100).length;
      const newSubjectProgress = Math.round((completedCount / updatedChapters.length) * 100);
      const updatedSubjects = subjects.map((s) =>
        s.id === selectedSubject.id
          ? { ...s, completionPercentage: newSubjectProgress }
          : s
      );
      setSubjects(updatedSubjects);
      TestSeriesService.saveSubjects(updatedSubjects);
    }

    setStage('prelims-result');
  };

  // Retest prelims
  const handleRetestPrelims = () => {
    if (selectedChapter) {
      const questions = TestSeriesService.getPrelimsQuestions(selectedChapter.id);
      setPrelimsQuestions(questions);
      setStage('prelims-test');
    }
  };

  // Mains: Open question
  const handleOpenMainsQuestion = (question: MainsQuestion) => {
    setSelectedMainsQuestion(question);
    setStage('mains-question');
  };

  // Mains: View evaluated submission
  const handleViewMainsEvaluation = (submission: MainsSubmission) => {
    setSelectedMainsSubmission(submission);
    setStage('mains-result');
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Top Header / Bar (Only visible on Home screen) */}
      {stage === 'home' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#788397]">
              <ShieldCheck className="w-4 h-4 text-[#173B70]" />
              <span>Union Public Service Commission (UPSC) Test Series Portal</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setStage('analytics')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#E7EBF0] bg-white hover:bg-[#F7F9FC] text-xs font-bold text-[#172033] transition-colors shadow-2xs cursor-pointer"
              >
                <BarChart2 className="w-3.5 h-3.5 text-[#315F96]" />
                <span>Performance Analytics</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAdminTab('banner');
                  setIsAdminOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#E7EBF0] bg-white hover:bg-[#F7F9FC] text-xs font-bold text-[#172033] transition-colors shadow-2xs cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-[#173B70]" />
                <span>Admin Console</span>
              </button>
            </div>
          </div>

          {/* Clean Image Banner:
              - Full width, rounded corners
              - Strictly NO text over banner
              - Strictly NO image upload or image-change buttons on the banner
              - Fetched dynamically from admin configuration
          */}
          <TestSeriesBanner bannerUrl={bannerUrl} />

          {/* Two Large Category Cards: Prelims & Mains */}
          <TestSeriesHomeCards
            onSelectCategory={(category) => {
              if (category === 'prelims') setStage('prelims');
              if (category === 'mains') setStage('mains');
            }}
          />
        </div>
      )}

      {/* Stage: Prelims Module (GS 15 subjects + CSAT) */}
      {stage === 'prelims' && (
        <PrelimsModuleView
          onBackToHome={() => {
            setStage('home');
            loadData();
          }}
          onStartChapterPractice={handleStartPrelimsPractice}
        />
      )}

      {/* Stage: Prelims MCQ Exam Interface */}
      {stage === 'prelims-test' && selectedSubject && selectedChapter && (
        <PrelimsExamInterface
          subject={selectedSubject}
          chapter={selectedChapter}
          questions={prelimsQuestions}
          onCompleteTest={handleCompletePrelimsTest}
          onExitTest={() => setStage('prelims')}
        />
      )}

      {/* Stage: Prelims Scoreboard & Detailed Solutions */}
      {stage === 'prelims-result' && selectedSubject && selectedChapter && currentResult && (
        <PrelimsResultDashboard
          subject={selectedSubject}
          chapter={selectedChapter}
          questions={prelimsQuestions}
          result={currentResult}
          onRetest={handleRetestPrelims}
          onBackToChapters={() => setStage('prelims')}
          onBackToSubjects={() => setStage('prelims')}
        />
      )}

      {/* Stage: Mains Module (7 Categories + 10 Essay Themes) */}
      {stage === 'mains' && (
        <MainsModuleView
          onBackToHome={() => {
            setStage('home');
            loadData();
          }}
          onOpenQuestion={handleOpenMainsQuestion}
        />
      )}

      {/* Stage: Mains Question & Handwritten PDF / OCR Upload */}
      {stage === 'mains-question' && selectedMainsQuestion && (
        <MainsQuestionInterface
          question={selectedMainsQuestion}
          onBack={() => setStage('mains')}
          onViewEvaluationResult={handleViewMainsEvaluation}
        />
      )}

      {/* Stage: Mains Evaluation Result & Official Report PDF */}
      {stage === 'mains-result' && selectedMainsSubmission && (
        <MainsResultDashboard
          submission={selectedMainsSubmission}
          onBackToMains={() => setStage('mains')}
          onBackToQuestion={() => {
            if (selectedMainsQuestion) {
              setStage('mains-question');
            } else {
              setStage('mains');
            }
          }}
        />
      )}

      {/* Stage: Performance Analytics Dashboard */}
      {stage === 'analytics' && (
        <PerformanceAnalyticsView
          onBackToHome={() => setStage('home')}
          onOpenSubmissionResult={handleViewMainsEvaluation}
        />
      )}

      {/* Admin Panel Modal */}
      <AdminTestSeriesModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        initialTab={adminTab}
        subjects={subjects}
        chapters={selectedSubject ? TestSeriesService.getChapters(selectedSubject.id) : TestSeriesService.getChapters('gs2')}
        onDataChanged={handleAdminDataChanged}
      />
    </div>
  );
};

