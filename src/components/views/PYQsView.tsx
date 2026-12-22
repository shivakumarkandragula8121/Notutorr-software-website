import React, { useState, useEffect } from 'react';
import { PYQsLandingView } from './pyqs/PYQsLandingView';
import { PYQPrelimsLandingView } from './pyqs/PYQPrelimsLandingView';
import { PYQPrelimsYearView } from './pyqs/PYQPrelimsYearView';
import { PYQMainsView } from './pyqs/PYQMainsView';
import { PYQOptionalView } from './pyqs/PYQOptionalView';
import { PYQLanguagesView } from './pyqs/PYQLanguagesView';
import { PrelimsPaperType } from '../../types/pyqs';
import { useExam } from '../../context/ExamContext';

export type PYQNavigationRoute =
  | 'landing'
  | 'prelims-landing'
  | 'prelims-year'
  | 'mains'
  | 'optional'
  | 'languages';

export const PYQsView: React.FC = () => {
  const { activeExam, activeMeta } = useExam();
  const [currentRoute, setCurrentRoute] = useState<PYQNavigationRoute>('landing');

  useEffect(() => {
    if (!activeMeta.supportsOptional && currentRoute === 'optional') {
      setCurrentRoute('landing');
    }
  }, [activeExam, activeMeta.supportsOptional]);
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedPrelimsPaper, setSelectedPrelimsPaper] = useState<PrelimsPaperType>('general-studies');
  const [selectedOptionalSubjectId, setSelectedOptionalSubjectId] = useState<string>('sociology');
  const [selectedLanguageId, setSelectedLanguageId] = useState<string>('hindi-literature');

  // Navigation handlers
  const handleGoToPrelimsLanding = () => {
    setCurrentRoute('prelims-landing');
  };

  const handleSelectPrelimsYear = (year: number, paperType: PrelimsPaperType) => {
    setSelectedYear(year);
    setSelectedPrelimsPaper(paperType);
    setCurrentRoute('prelims-year');
  };

  const handleGoToMains = () => {
    setCurrentRoute('mains');
  };

  const handleGoToOptional = (subjectId?: string) => {
    if (subjectId) {
      setSelectedOptionalSubjectId(subjectId);
    }
    setCurrentRoute('optional');
  };

  const handleGoToLanguages = (languageId?: string) => {
    if (languageId) {
      setSelectedLanguageId(languageId);
    }
    setCurrentRoute('languages');
  };

  const handleBackToLanding = () => {
    setCurrentRoute('landing');
  };

  const handleBackToPrelimsLanding = () => {
    setCurrentRoute('prelims-landing');
  };

  // Route 1: Prelims Year View
  if (currentRoute === 'prelims-year') {
    return (
      <PYQPrelimsYearView
        year={selectedYear}
        paperType={selectedPrelimsPaper}
        onBack={handleBackToPrelimsLanding}
      />
    );
  }

  // Route 2: Prelims Landing View
  if (currentRoute === 'prelims-landing') {
    return (
      <PYQPrelimsLandingView
        onBack={handleBackToLanding}
        onSelectYear={handleSelectPrelimsYear}
      />
    );
  }

  // Route 3: Mains View
  if (currentRoute === 'mains') {
    return <PYQMainsView onBack={handleBackToLanding} />;
  }

  // Route 4: Optional Subjects View
  if (currentRoute === 'optional') {
    return (
      <PYQOptionalView
        initialSubjectId={selectedOptionalSubjectId}
        onBack={handleBackToLanding}
      />
    );
  }

  // Route 5: Languages View
  if (currentRoute === 'languages') {
    return (
      <PYQLanguagesView
        initialLanguageId={selectedLanguageId}
        onBack={handleBackToLanding}
      />
    );
  }

  // Default Route: Landing View (4 buttons, zero scroll)
  return (
    <PYQsLandingView
      onSelectPrelims={handleGoToPrelimsLanding}
      onSelectMains={handleGoToMains}
      onSelectOptional={() => handleGoToOptional()}
      onSelectLanguages={() => handleGoToLanguages()}
    />
  );
};
