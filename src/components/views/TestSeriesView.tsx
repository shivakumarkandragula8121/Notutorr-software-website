import React, { useEffect, useState } from 'react';
import { TestSeriesRoute, PrelimsSubjectInfo, MainsSubjectInfo } from '../../types/testSeries';
import { PRELIMS_GS_SUBJECTS, MAINS_PAPERS_CONFIG } from '../../data/testSeriesData';
import { useExam } from '../../context/ExamContext';

// Sub-views
import { TestSeriesLandingView } from './test-series/TestSeriesLandingView';
import { PrelimsTestLandingView } from './test-series/PrelimsTestLandingView';
import { PrelimsActiveTestView } from './test-series/PrelimsActiveTestView';
import { MainsTestLandingView } from './test-series/MainsTestLandingView';
import { MainsActiveTestView } from './test-series/MainsActiveTestView';
import { MainsUploadEvaluationView } from './test-series/MainsUploadEvaluationView';
import { OptionalTestLandingView } from './test-series/OptionalTestLandingView';
import { AllIndiaLiveTestsDashboard } from './live-tests/AllIndiaLiveTestsDashboard';

export const TestSeriesView: React.FC = () => {
  const { activeExam, activeMeta } = useExam();
  const [currentRoute, setCurrentRoute] = useState<TestSeriesRoute>('landing');

  useEffect(() => {
    if (!activeMeta.supportsOptional && String(currentRoute).startsWith('optional')) {
      setCurrentRoute('landing');
    }
  }, [activeExam, activeMeta.supportsOptional]);

  // Active Prelims test state
  const [activePrelimsSubject, setActivePrelimsSubject] = useState<PrelimsSubjectInfo>(
    PRELIMS_GS_SUBJECTS[0]
  );

  // Active Mains / Optional test state
  const [activeMainsPaper, setActiveMainsPaper] = useState<MainsSubjectInfo>(
    MAINS_PAPERS_CONFIG[1]
  );
  const [mainsMode, setMainsMode] = useState<'subject-wise' | 'overall-paper'>('subject-wise');

  // Navigation Handlers
  const handleGoToLanding = () => {
    setCurrentRoute('landing');
  };

  const handleSelectPrelims = () => {
    setCurrentRoute('prelims');
  };

  const handleStartPrelimsTest = (subject: PrelimsSubjectInfo) => {
    setActivePrelimsSubject(subject);
    setCurrentRoute('prelims-active');
  };

  const handleSelectMains = () => {
    setCurrentRoute('mains');
  };

  const handleStartMainsTest = (paper: MainsSubjectInfo, mode: 'subject-wise' | 'overall-paper') => {
    setActiveMainsPaper(paper);
    setMainsMode(mode);
    setCurrentRoute('mains-active');
  };

  const handleMainsFinishAndUpload = () => {
    setCurrentRoute('mains-upload');
  };

  const handleSelectOptional = () => {
    setCurrentRoute('optional');
  };

  const handleStartOptionalTest = (paper: MainsSubjectInfo) => {
    setActiveMainsPaper(paper);
    setMainsMode('overall-paper');
    setCurrentRoute('optional-active');
  };

  const handleOptionalFinishAndUpload = () => {
    setCurrentRoute('optional-upload');
  };

  const handleSelectAllIndiaLive = () => {
    setCurrentRoute('all-india-live');
  };

  // ROUTE 1: Prelims Active Test Simulator (120 Mins Live Countdown)
  if (currentRoute === 'prelims-active') {
    return (
      <PrelimsActiveTestView
        subject={activePrelimsSubject}
        onExit={handleSelectPrelims}
      />
    );
  }

  // ROUTE 2: Prelims Test Landing (GS & CSAT Subject Selection)
  if (currentRoute === 'prelims') {
    return (
      <PrelimsTestLandingView
        onBack={handleGoToLanding}
        onStartTest={handleStartPrelimsTest}
      />
    );
  }

  // ROUTE 3: Mains Active Test (3 Hours Live Countdown)
  if (currentRoute === 'mains-active') {
    return (
      <MainsActiveTestView
        paper={activeMainsPaper}
        mode={mainsMode}
        onFinishAndUpload={handleMainsFinishAndUpload}
        onExit={handleSelectMains}
      />
    );
  }

  // ROUTE 4: Mains Upload & Criteria Valuation (20 Mins Upload Buffer + Marksheet)
  if (currentRoute === 'mains-upload') {
    return (
      <MainsUploadEvaluationView
        paper={activeMainsPaper}
        onExit={handleSelectMains}
      />
    );
  }

  // ROUTE 5: Mains Test Landing (Essay, GS 1-4, Subject-wise vs Overall Paper)
  if (currentRoute === 'mains') {
    return (
      <MainsTestLandingView
        onBack={handleGoToLanding}
        onStartMainsTest={handleStartMainsTest}
      />
    );
  }

  // ROUTE 6: Optional Active Test (3 Hours Live Countdown)
  if (currentRoute === 'optional-active') {
    return (
      <MainsActiveTestView
        paper={activeMainsPaper}
        mode="overall-paper"
        onFinishAndUpload={handleOptionalFinishAndUpload}
        onExit={handleSelectOptional}
      />
    );
  }

  // ROUTE 7: Optional Upload & Evaluation
  if (currentRoute === 'optional-upload') {
    return (
      <MainsUploadEvaluationView
        paper={activeMainsPaper}
        onExit={handleSelectOptional}
      />
    );
  }

  // ROUTE 8: Optional Test Landing (Subject Dropdown, Paper 1 & 2)
  if (currentRoute === 'optional') {
    return (
      <OptionalTestLandingView
        onBack={handleGoToLanding}
        onStartOptionalTest={handleStartOptionalTest}
      />
    );
  }

  // ROUTE 9: Independent All India Live Test Series Dashboard & Engine
  if (currentRoute === 'all-india-live') {
    return <AllIndiaLiveTestsDashboard onBackToTestSeries={handleGoToLanding} />;
  }

  // DEFAULT ROUTE: Test Series Landing Page (3 Buttons: Prelims, Mains, Optional + All India Live Card)
  return (
    <TestSeriesLandingView
      onSelectPrelims={handleSelectPrelims}
      onSelectMains={handleSelectMains}
      onSelectOptional={handleSelectOptional}
      onSelectAllIndiaLive={handleSelectAllIndiaLive}
    />
  );
};
