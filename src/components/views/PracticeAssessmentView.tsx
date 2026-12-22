import React, { useEffect, useState } from 'react';
import { AspirantProfile } from '../../types';
import { PublicPracticeBundle } from '../../types/practiceCms';
import { practiceCmsService } from '../../services/practiceCmsService';
import {
  CandidateInfo,
  OptionLetter,
  PracticeAttemptRecord,
  PracticeExamType,
  PracticeQuestion,
  evaluatePracticeAttempt,
  loadPracticeHistory,
  savePracticeAttempt,
} from '../../data/practiceAssessmentData';
import {
  DailyAwpRecord,
  MainsExamPaperId,
  MainsExamQuestionConfig,
  MainsFullLengthAttemptRecord,
  MainsPaperConfig,
  MainsQuestionAttemptState,
  loadAwpHistory,
  loadMainsExamHistory,
  saveAwpHistoryList,
  saveMainsExamHistoryList,
  summarizeMainsAttempt,
} from '../../data/mainsPracticeData';
import { ExamId, normalizeExamId } from '../../types/examination';
import { useExam } from '../../context/ExamContext';
import { PracticeLandingView } from './practice/PracticeLandingView';
import { PracticePrelimsSelectionView } from './practice/PracticePrelimsSelectionView';
import { ExamInstructionsModal } from './practice/ExamInstructionsModal';
import { LiveExaminationView } from './practice/LiveExaminationView';
import { HistoryCategoryTab, PracticeHistoryView } from './practice/PracticeHistoryView';
import { ExamReportCardView } from './practice/ExamReportCardView';
import { MainsLandingView } from './practice/MainsLandingView';
import { MainsScheduleView } from './practice/MainsScheduleView';
import { MainsInstructionsView } from './practice/MainsInstructionsView';
import { MainsLiveExamView } from './practice/MainsLiveExamView';
import { MainsCompletionView } from './practice/MainsCompletionView';
import { DailyAwpView } from './practice/DailyAwpView';

type PracticeRoute =
  | 'landing'
  | 'prelims-selection'
  | 'live-exam'
  | 'history'
  | 'report'
  | 'mains-landing'
  | 'mains-schedule'
  | 'mains-instructions'
  | 'mains-live'
  | 'mains-completion'
  | 'awp-daily';

interface PracticeAssessmentViewProps {
  profile: AspirantProfile;
  onGoHome?: () => void;
}

export const PracticeAssessmentView: React.FC<PracticeAssessmentViewProps> = ({ profile, onGoHome }) => {
  const { activeExam } = useExam();
  const [route, setRoute] = useState<PracticeRoute>('landing');

  useEffect(() => {
    setRoute('landing');
  }, [activeExam]);

  // Prelims state
  const [history, setHistory] = useState<PracticeAttemptRecord[]>(() =>
    loadPracticeHistory(profile.name)
  );
  const [pendingExamType, setPendingExamType] = useState<PracticeExamType | null>(null);
  const [activeExamType, setActiveExamType] = useState<PracticeExamType>('gs');
  const [activeCandidate, setActiveCandidate] = useState<CandidateInfo | null>(null);
  const [selectedReport, setSelectedReport] = useState<PracticeAttemptRecord | null>(null);

  // Mains Full-Length & Daily AWP state
  const [mainsHistory, setMainsHistory] = useState<MainsFullLengthAttemptRecord[]>(() =>
    loadMainsExamHistory(profile.name, profile.optionalSubject)
  );
  const [awpHistory, setAwpHistory] = useState<DailyAwpRecord[]>(() => loadAwpHistory());
  const [historyTab, setHistoryTab] = useState<HistoryCategoryTab>('prelims');
  const [historyPrelimsType, setHistoryPrelimsType] = useState<PracticeExamType>('gs');
  const [historyMainsPaperId, setHistoryMainsPaperId] = useState<MainsExamPaperId>('gs-1');

  const [selectedMainsPaper, setSelectedMainsPaper] = useState<MainsPaperConfig | null>(null);
  const [mainsCandidate, setMainsCandidate] = useState<CandidateInfo | null>(null);
  const [activeMainsAttemptId, setActiveMainsAttemptId] = useState<string | null>(null);
  const [mainsCompletionFocusUpload, setMainsCompletionFocusUpload] = useState<boolean>(false);
  const [cmsBundle, setCmsBundle] = useState<PublicPracticeBundle | null>(null);

  useEffect(() => {
    practiceCmsService
      .getPublicBundle()
      .then((bundle) => setCmsBundle(bundle))
      .catch(() => {});
  }, []);

  const activePrelimsPaperId = activeExamType === 'gs' ? 'prelims-gs' : 'prelims-csat';
  const pendingPrelimsPaperId = pendingExamType === 'gs' ? 'prelims-gs' : 'prelims-csat';
  const activePrelimsCmsPaper = cmsBundle?.papers?.find((p) => p.id === activePrelimsPaperId);
  const pendingPrelimsCmsPaper = cmsBundle?.papers?.find((p) => p.id === pendingPrelimsPaperId);

  const activeMainsAttempt =
    mainsHistory.find((a) => a.id === activeMainsAttemptId) || null;

  // Prelims handlers
  const handleOpenInstructions = (examType: PracticeExamType) => {
    setPendingExamType(examType);
  };

  const handleBeginExam = (candidate: CandidateInfo) => {
    if (!pendingExamType) return;
    setActiveExamType(pendingExamType);
    setActiveCandidate(candidate);
    setPendingExamType(null);
    setRoute('live-exam');
  };

  const handleCompleteExam = async ({
    questions,
    lockedAnswers,
    timeTakenMinutes,
  }: {
    questions: PracticeQuestion[];
    lockedAnswers: Record<number, OptionLetter>;
    timeTakenMinutes: number;
  }) => {
    let resolvedQuestions = questions;
    // Authoritatively score CMS-sourced questions server-side so answer keys never leak beforehand
    const cmsIds = new Set((cmsBundle?.prelimsQuestions?.[activePrelimsPaperId] || []).map((q) => q.id));
    if (cmsIds.size > 0) {
      const answerById: Record<string, string> = {};
      questions.forEach((q) => {
        if (cmsIds.has(q.id) && lockedAnswers[q.questionNumber]) {
          answerById[q.id] = lockedAnswers[q.questionNumber];
        }
      });
      try {
        const scored = await practiceCmsService.scorePrelims(activePrelimsPaperId, answerById);
        resolvedQuestions = questions.map((q) => {
          const hit = scored.results?.[q.id];
          if (!hit) return q;
          return {
            ...q,
            correctOption: (hit.correctOption as OptionLetter) || q.correctOption,
            explanationOfMistake: hit.explanationHtml
              ? hit.explanationHtml.replace(/<[^>]+>/g, ' ').trim()
              : q.explanationOfMistake,
          };
        });
      } catch {
        // Fallback safely if offline
      }
    }

    const attempt = {
      ...evaluatePracticeAttempt({
        examType: activeExamType,
        candidateInfo: activeCandidate || {
          candidateName: profile.name || 'Aspirant',
          paperTitle: activePrelimsCmsPaper?.title || (activeExamType === 'gs' ? 'General Studies Paper I' : 'CSAT Paper II'),
          state: profile.state || 'India',
          district: 'New Delhi',
          pinCode: '110001',
        },
        questions: resolvedQuestions,
        lockedAnswers,
        timeTakenMinutes,
        overrideConfig: activePrelimsCmsPaper
          ? {
              title: activePrelimsCmsPaper.title,
              totalQuestions: activePrelimsCmsPaper.totalQuestions,
              totalMarks: activePrelimsCmsPaper.maxMarks,
              marksPerCorrect: activePrelimsCmsPaper.marksPerCorrect,
              negativePerWrong: activePrelimsCmsPaper.negativeMarks,
            }
          : undefined,
      }),
      examId: activeExam,
    };
    const updatedHistory = savePracticeAttempt(attempt);
    setHistory(updatedHistory);
    setSelectedReport(attempt);
    setRoute('report');

    // Persist immutable attempt snapshot in backend
    practiceCmsService
      .recordAttemptSnapshot({
        id: attempt.id,
        studentId: profile.email || profile.name || 'aspirant-current',
        attemptKind: 'prelims',
        paperId: activePrelimsPaperId,
        configVersion: activePrelimsCmsPaper?.publishedVersion || cmsBundle?.bundleVersion || 1,
        questionSnapshotJson: {
          title: attempt.examinationName,
          totalQuestions: attempt.totalQuestions,
          maxMarks: attempt.maxMarks,
        },
        submissionJson: lockedAnswers,
        scoreObtained: attempt.finalScore,
        maxMarks: attempt.maxMarks,
        status: 'completed',
      })
      .catch(() => {});
  };

  // Full-Length Mains handlers
  const handleCompleteMainsExam = ({
    questions,
    questionStates,
    timeTakenMinutes,
  }: {
    questions: MainsExamQuestionConfig[];
    questionStates: Record<number, MainsQuestionAttemptState>;
    timeTakenMinutes: number;
  }) => {
    if (!selectedMainsPaper) return;
    const now = new Date();
    const baseRecord: MainsFullLengthAttemptRecord = {
      id: `MAINS-${Date.now()}`,
      examId: activeExam,
      paperId: selectedMainsPaper.id,
      paperName: selectedMainsPaper.name,
      candidateName: mainsCandidate?.candidateName || profile.name || 'UPSC Aspirant',
      state: mainsCandidate?.state || profile.state || '',
      district: mainsCandidate?.district || '',
      dateISO: now.toISOString(),
      dateFormatted: now.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      durationMinutes: selectedMainsPaper.durationMinutes,
      timeTakenMinutes: Math.max(1, timeTakenMinutes),
      questionsConfigured: questions,
      questionStates,
      answersUploadedCount: 0,
      pendingUploadsCount: 0,
      notAttemptedCount: 0,
      evaluationStatus: 'Pending Upload',
      maxMarks: selectedMainsPaper.maxMarks,
      isSamplePrototype: false,
    };

    const summarized = {
      ...baseRecord,
      ...summarizeMainsAttempt(baseRecord),
    };

    const nextList = [summarized, ...mainsHistory];
    setMainsHistory(saveMainsExamHistoryList(nextList));
    setActiveMainsAttemptId(summarized.id);
    setMainsCompletionFocusUpload(false);
    setRoute('mains-completion');
  };

  const handleUpdateMainsQuestionState = (
    attemptId: string,
    qNum: number,
    nextState: MainsQuestionAttemptState
  ) => {
    setMainsHistory((prev) => {
      const updated = prev.map((attempt) => {
        if (attempt.id !== attemptId) return attempt;
        const merged: MainsFullLengthAttemptRecord = {
          ...attempt,
          isSamplePrototype: false,
          questionStates: {
            ...attempt.questionStates,
            [qNum]: nextState,
          },
        };
        return {
          ...merged,
          ...summarizeMainsAttempt(merged),
        };
      });
      return saveMainsExamHistoryList(updated);
    });
  };

  // Daily AWP save/update handler
  const handleSaveOrUpdateAwpRecord = (record: DailyAwpRecord) => {
    const scopedRecord: DailyAwpRecord = { ...record, examId: record.examId || activeExam };
    setAwpHistory((prev) => {
      const exists = prev.some((r) => r.id === scopedRecord.id);
      const nextList = exists
        ? prev.map((r) => (r.id === scopedRecord.id ? scopedRecord : r))
        : [scopedRecord, ...prev];
      return saveAwpHistoryList(nextList);
    });
  };

  const examPrelimsHistory = history.filter((h) => normalizeExamId(h.examId) === activeExam);
  const examMainsHistory = mainsHistory.filter((h) => normalizeExamId(h.examId) === activeExam);
  const examAwpHistory = awpHistory.filter((h) => normalizeExamId(h.examId) === activeExam);

  return (
    <div className="w-full min-h-full">
      {route === 'landing' && (
        <PracticeLandingView
          attemptsCount={examPrelimsHistory.length + examMainsHistory.length + examAwpHistory.length}
          onSelectPrelims={() => setRoute('prelims-selection')}
          onSelectMains={() => setRoute('mains-landing')}
          onSelectHistory={() => {
            setHistoryTab('prelims');
            setRoute('history');
          }}
        />
      )}

      {route === 'prelims-selection' && (
        <PracticePrelimsSelectionView
          cmsPapers={cmsBundle?.papers}
          onBack={() => setRoute('landing')}
          onStartExam={handleOpenInstructions}
        />
      )}

      {route === 'live-exam' && activeCandidate && (
        <LiveExaminationView
          examType={activeExamType}
          cmsPaper={activePrelimsCmsPaper}
          cmsQuestions={cmsBundle?.prelimsQuestions?.[activePrelimsPaperId]}
          systemRules={cmsBundle?.systemRules}
          candidateInfo={activeCandidate}
          onExitExam={() => setRoute('prelims-selection')}
          onSubmitAttempt={handleCompleteExam}
        />
      )}

      {/* MAINS MODULE ROUTES */}
      {route === 'mains-landing' && (
        <MainsLandingView
          onBack={() => setRoute('landing')}
          onExploreMainsExam={() => setRoute('mains-schedule')}
          onStartDailyAwp={() => setRoute('awp-daily')}
        />
      )}

      {route === 'mains-schedule' && (
        <MainsScheduleView
          examId={activeExam}
          optionalSubject={profile.optionalSubject}
          cmsPapers={cmsBundle?.papers}
          history={examMainsHistory}
          onBack={() => setRoute('mains-landing')}
          onSelectPaper={(paper) => {
            setSelectedMainsPaper(paper);
            setRoute('mains-instructions');
          }}
        />
      )}

      {route === 'mains-instructions' && selectedMainsPaper && (
        <MainsInstructionsView
          paper={selectedMainsPaper}
          cmsInstructionHtml={
            cmsBundle?.instructions?.[
              selectedMainsPaper.id === 'essay'
                ? 'mains-essay'
                : selectedMainsPaper.id === 'indian-language'
                  ? 'mains-indian-language'
                  : selectedMainsPaper.id === 'english-compulsory'
                    ? 'mains-english'
                    : selectedMainsPaper.usesOptionalSubject
                      ? 'mains-optional'
                      : `mains-${selectedMainsPaper.id}`
            ]
          }
          defaultCandidateName={profile.name}
          defaultState={profile.state}
          onBack={() => setRoute('mains-schedule')}
          onStartExamination={(candidate) => {
            setMainsCandidate(candidate);
            setRoute('mains-live');
          }}
        />
      )}

      {route === 'mains-live' && selectedMainsPaper && mainsCandidate && (
        <MainsLiveExamView
          paper={selectedMainsPaper}
          cmsQuestions={cmsBundle?.mainsQuestions?.[selectedMainsPaper.id]}
          candidateInfo={mainsCandidate}
          onExitExam={() => setRoute('mains-schedule')}
          onCompleteExam={handleCompleteMainsExam}
        />
      )}

      {route === 'mains-completion' && activeMainsAttempt && (
        <MainsCompletionView
          attempt={activeMainsAttempt}
          initialFocusUpload={mainsCompletionFocusUpload}
          onUpdateQuestionState={handleUpdateMainsQuestionState}
          onGoToHistory={() => {
            setHistoryTab('mains');
            setHistoryMainsPaperId(activeMainsAttempt.paperId);
            setRoute('history');
          }}
        />
      )}

      {route === 'awp-daily' && (
        <DailyAwpView
          examId={activeExam}
          optionalSubject={profile.optionalSubject}
          cmsConfig={cmsBundle?.awpConfig}
          cmsQuestions={cmsBundle?.awpQuestions}
          cmsInstructionHtml={cmsBundle?.instructions?.['daily-awp']}
          onBack={() => setRoute('mains-landing')}
          onQuitHome={() => {
            setRoute('landing');
            if (onGoHome) onGoHome();
          }}
          onSaveRecord={handleSaveOrUpdateAwpRecord}
          onGoToHistory={() => {
            setHistoryTab('awp');
            setRoute('history');
          }}
        />
      )}

      {/* INTEGRATED HISTORY & REPORTS */}
      {route === 'history' && (
        <PracticeHistoryView
          attempts={examPrelimsHistory}
          mainsAttempts={examMainsHistory}
          awpRecords={examAwpHistory}
          optionalSubject={profile.optionalSubject}
          initialTab={historyTab}
          initialPrelimsType={historyPrelimsType}
          initialMainsPaperId={historyMainsPaperId}
          onBack={() => setRoute('landing')}
          onStartNewTest={() => setRoute('prelims-selection')}
          onStartMainsExam={() => setRoute('mains-schedule')}
          onStartDailyAwp={() => setRoute('awp-daily')}
          onViewReport={(attempt) => {
            setHistoryPrelimsType(attempt.examType);
            setSelectedReport(attempt);
            setRoute('report');
          }}
          onOpenMainsAttempt={(attempt, focus) => {
            setHistoryMainsPaperId(attempt.paperId);
            setActiveMainsAttemptId(attempt.id);
            setMainsCompletionFocusUpload(focus === 'upload');
            setRoute('mains-completion');
          }}
          onUpdateAwpRecord={handleSaveOrUpdateAwpRecord}
        />
      )}

      {route === 'report' && selectedReport && (
        <ExamReportCardView
          attempt={selectedReport}
          onBackToHistory={() => {
            setHistoryTab('prelims');
            setHistoryPrelimsType(selectedReport.examType);
            setRoute('history');
          }}
        />
      )}

      {pendingExamType && (
        <ExamInstructionsModal
          examType={pendingExamType}
          cmsPaper={pendingPrelimsCmsPaper}
          cmsInstructionHtml={cmsBundle?.instructions?.[pendingPrelimsPaperId]}
          defaultCandidateName={profile.name}
          defaultState={profile.state}
          onCancel={() => setPendingExamType(null)}
          onBegin={handleBeginExam}
        />
      )}
    </div>
  );
};
