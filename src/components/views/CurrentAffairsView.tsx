import React, { useState } from 'react';
import { CurrentAffairsLandingView } from './currentAffairs/CurrentAffairsLandingView';
import { CurrentAffairsDateView } from './currentAffairs/CurrentAffairsDateView';

export const CurrentAffairsView: React.FC = () => {
  // Current selected date: default to today 22 November 2026
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-22');
  const [viewMode, setViewMode] = useState<'landing' | 'date-page'>('landing');

  const handleSelectDate = (newDateStr: string) => {
    setSelectedDate(newDateStr);
  };

  const handleOpenDatePage = (dateStr?: string) => {
    if (dateStr) {
      setSelectedDate(dateStr);
    }
    setViewMode('date-page');
  };

  const handleBackToLanding = () => {
    setViewMode('landing');
  };

  const handleChangeDateDelta = (deltaDays: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + deltaDays);
    const y = current.getFullYear();
    const m = String(current.getMonth() + 1).padStart(2, '0');
    const d = String(current.getDate()).padStart(2, '0');
    setSelectedDate(`${y}-${m}-${d}`);
  };

  if (viewMode === 'date-page') {
    return (
      <CurrentAffairsDateView
        selectedDate={selectedDate}
        onBack={handleBackToLanding}
        onChangeDate={handleSelectDate}
      />
    );
  }

  return (
    <CurrentAffairsLandingView
      selectedDate={selectedDate}
      onSelectDate={handleSelectDate}
      onOpenDatePage={handleOpenDatePage}
      onChangeDateDelta={handleChangeDateDelta}
    />
  );
};
