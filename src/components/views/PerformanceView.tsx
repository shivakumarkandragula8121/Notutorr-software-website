import React, { useState } from 'react';
import { PerformanceRoute } from '../../types/performance';
import { PerformanceLandingView } from './performance/PerformanceLandingView';
import { LearningPerformanceView } from './performance/LearningPerformanceView';
import { PYQsPerformanceView } from './performance/PYQsPerformanceView';
import { TestSeriesPerformanceView } from './performance/TestSeriesPerformanceView';
import { TimeTablePerformanceView } from './performance/TimeTablePerformanceView';

export const PerformanceView: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<PerformanceRoute>('landing');

  switch (currentRoute) {
    case 'learning':
      return <LearningPerformanceView onBack={() => setCurrentRoute('landing')} />;

    case 'pyqs':
      return <PYQsPerformanceView onBack={() => setCurrentRoute('landing')} />;

    case 'test-series':
      return <TestSeriesPerformanceView onBack={() => setCurrentRoute('landing')} />;

    case 'timetable':
      return <TimeTablePerformanceView onBack={() => setCurrentRoute('landing')} />;

    case 'landing':
    default:
      return (
        <PerformanceLandingView
          onSelectLearning={() => setCurrentRoute('learning')}
          onSelectPYQs={() => setCurrentRoute('pyqs')}
          onSelectTestSeries={() => setCurrentRoute('test-series')}
          onSelectTimeTable={() => setCurrentRoute('timetable')}
        />
      );
  }
};
