import React, { useState } from 'react';
import { CurrentAffairsLandingView } from './currentAffairs/CurrentAffairsLandingView';
import { CurrentAffairsDateView } from './currentAffairs/CurrentAffairsDateView';

function getTodayIstDateClient(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

export const CurrentAffairsView: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIstDateClient());
  const [viewMode, setViewMode] = useState<'landing' | 'date-page'>('date-page');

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
    const [y0, m0, d0] = selectedDate.split('-').map(Number);
    const utc = new Date(Date.UTC(y0, (m0 || 1) - 1, d0 || 1));
    utc.setUTCDate(utc.getUTCDate() + deltaDays);
    const y = utc.getUTCFullYear();
    const m = String(utc.getUTCMonth() + 1).padStart(2, '0');
    const d = String(utc.getUTCDate()).padStart(2, '0');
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
