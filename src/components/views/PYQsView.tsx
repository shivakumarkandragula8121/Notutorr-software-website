import React, { useState } from 'react';
import { PYQsLandingView } from './pyqs/PYQsLandingView';
import { PYQPrelimsLandingView } from './pyqs/PYQPrelimsLandingView';
import { PYQPrelimsYearView } from './pyqs/PYQPrelimsYearView';
import { PYQMainsView } from './pyqs/PYQMainsView';
import { PYQOptionalView } from './pyqs/PYQOptionalView';
import { PrelimsPaperType } from '../../types/pyqs';

export type PYQNavigationRoute =
  | 'landing'
  | 'prelims-landing'
  | 'prelims-year'
  | 'mains'
  | 'optional';

export const PYQsView: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<PYQNavigationRoute>('landing');
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedPrelimsPaper, setSelectedPrelimsPaper] = useState<PrelimsPaperType>('general-studies');
  const [selectedOptionalSubjectId, setSelectedOptionalSubjectId] = useState<string>('sociology');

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

  // Default Route: Landing View (3 buttons only, zero scroll)
  return (
    <PYQsLandingView
      onSelectPrelims={handleGoToPrelimsLanding}
      onSelectMains={handleGoToMains}
      onSelectOptional={handleGoToOptional}
    />
  );
};
