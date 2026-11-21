import React, { useState } from 'react';
import {
  CurrentAffairsService,
  NewspaperSource,
  NewsArticle,
} from '../../services/currentAffairsService';
import { CurrentAffairsHero } from './currentAffairs/CurrentAffairsHero';
import {
  CurrentAffairsTabsBar,
  CurrentAffairsTab,
} from './currentAffairs/CurrentAffairsTabsBar';
import { TodaysNewsAnalysisView } from './currentAffairs/TodaysNewsAnalysisView';
import { KeyConceptsView } from './currentAffairs/KeyConceptsView';
import { PracticeMCQsView } from './currentAffairs/PracticeMCQsView';
import { PreviousDaysView } from './currentAffairs/PreviousDaysView';
import { MonthlyCompendiumView } from './currentAffairs/MonthlyCompendiumView';
import { DownloadView } from './currentAffairs/DownloadView';

export const CurrentAffairsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CurrentAffairsTab>('analysis');
  const [currentDate, setCurrentDate] = useState<string>('2026-11-02');
  const [selectedSource, setSelectedSource] = useState<NewspaperSource>('All');

  // Load articles for current date and source filter
  const articles = CurrentAffairsService.getArticles(currentDate, selectedSource);
  const [selectedArticleId, setSelectedArticleId] = useState<string>(
    articles[0]?.id || 'ca-2026-11-02-01'
  );

  const availableDates = CurrentAffairsService.getAllDates();
  const todayArticle = articles[0] || CurrentAffairsService.getArticleById('ca-2026-11-02-01');

  // Handlers
  const handleSelectArticleAndRead = (articleId: string) => {
    setSelectedArticleId(articleId);
    setActiveTab('analysis');
  };

  const handleOpenPracticeFromArticle = (article: NewsArticle) => {
    setActiveTab('practice');
  };

  const handleNavigateFromHero = (tabIndex: number) => {
    if (tabIndex === 0) setActiveTab('analysis');
    else if (tabIndex === 1) setActiveTab('concepts');
    else if (tabIndex === 2) setActiveTab('practice');
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* 1. TOP HERO SECTION */}
      <CurrentAffairsHero
        todayDisplayDate={todayArticle ? todayArticle.displayDate : 'Monday, 02 Nov 2026'}
        onNavigateTab={handleNavigateFromHero}
      />

      {/* 2. CURRENT AFFAIRS NAVIGATION TABS (6 TABS) */}
      <CurrentAffairsTabsBar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
      />

      {/* 3. TAB 1: TODAY'S NEWS ANALYSIS (TWO-COLUMN WORKSPACE) */}
      {activeTab === 'analysis' && (
        <TodaysNewsAnalysisView
          articles={articles}
          selectedArticleId={selectedArticleId}
          onSelectArticle={setSelectedArticleId}
          selectedSource={selectedSource}
          onSelectSource={setSelectedSource}
          currentDate={currentDate}
          onDateChange={(d) => {
            setCurrentDate(d);
            const newArts = CurrentAffairsService.getArticles(d, selectedSource);
            if (newArts.length > 0) {
              setSelectedArticleId(newArts[0].id);
            }
          }}
          availableDates={availableDates}
          onOpenPracticeMCQ={handleOpenPracticeFromArticle}
        />
      )}

      {/* 4. TAB 2: KEY CONCEPTS */}
      {activeTab === 'concepts' && (
        <KeyConceptsView onSelectArticle={handleSelectArticleAndRead} />
      )}

      {/* 5. TAB 3: PRACTICE MCQS */}
      {activeTab === 'practice' && (
        <PracticeMCQsView articles={articles} />
      )}

      {/* 6. TAB 4: PREVIOUS DAYS */}
      {activeTab === 'previous' && (
        <PreviousDaysView
          onSelectDate={(d) => {
            setCurrentDate(d);
            const newArts = CurrentAffairsService.getArticles(d, selectedSource);
            if (newArts.length > 0) {
              setSelectedArticleId(newArts[0].id);
            }
          }}
          onNavigateToAnalysis={() => setActiveTab('analysis')}
        />
      )}

      {/* 7. TAB 5: MONTHLY COMPENDIUM */}
      {activeTab === 'compendium' && (
        <MonthlyCompendiumView />
      )}

      {/* 8. TAB 6: DOWNLOAD */}
      {activeTab === 'download' && (
        <DownloadView currentDate={currentDate} />
      )}
    </div>
  );
};
