import React, { useState } from 'react';
import {
  ExamStage,
  PrelimsPaper,
  PYQService,
} from '../../services/pyqService';
import { PYQsTopBanner } from './pyqs/PYQsTopBanner';
import { PrelimsMainsToggle } from './pyqs/PrelimsMainsToggle';
import { UniformYearGrid } from './pyqs/UniformYearGrid';
import { YearWiseBreadcrumbAndHeader } from './pyqs/YearWiseBreadcrumbAndHeader';
import { SubjectWiseMCQDistributionCard } from './pyqs/SubjectWiseMCQDistributionCard';
import { DifficultyAnalysisCard } from './pyqs/DifficultyAnalysisCard';
import { TypeOfQuestionsCard } from './pyqs/TypeOfQuestionsCard';
import { SubjectChipsFilter } from './pyqs/SubjectChipsFilter';
import { QuestionAndExplanationInterface } from './pyqs/QuestionAndExplanationInterface';
import { CSATDashboard } from './pyqs/CSATDashboard';
import { MainsDashboardView } from './pyqs/MainsDashboardView';

export const PYQsView: React.FC = () => {
  // Global Stage (PRELIMS vs MAINS) - LOCKED AT TOP
  const [stage, setStage] = useState<ExamStage>('PRELIMS');

  // Prelims Sub-stage (GS vs CSAT) - LOCKED AT TOP
  const [prelimsPaper, setPrelimsPaper] = useState<PrelimsPaper>('GS');

  // Selected Year (Default: 2026 as per user requirement)
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const availableYears: number[] = [2026, 2025, 2024, 2023, 2022, 2021, 2020];

  // Subject Filter (Default: 'All Subjects')
  const [selectedSubject, setSelectedSubject] = useState<string>('All Subjects');

  // Compute Year Analysis for the selected year
  const yearAnalysis = PYQService.getYearDetailedAnalysis(selectedYear);

  // Get Questions for the selected year
  const allQuestionsForYear = PYQService.getPrelimsGSQuestions({ year: selectedYear });

  // Filtered by subject if specific subject chosen
  const filteredQuestions = PYQService.getPrelimsGSQuestions({
    year: selectedYear,
    subject: selectedSubject === 'All Subjects' ? undefined : selectedSubject,
  });

  // Calculate subject counts map for chips
  const subjectCountsMap: Record<string, number> = {};
  allQuestionsForYear.forEach((q) => {
    subjectCountsMap[q.subject] = (subjectCountsMap[q.subject] || 0) + 1;
  });

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* 1. TOP BANNER (LOCKED LAYOUT) */}
      <PYQsTopBanner />

      {/* 2. PRELIMS AND MAINS SELECTION BUTTONS (LOCKED LAYOUT) */}
      <PrelimsMainsToggle activeStage={stage} onChangeStage={setStage} />

      {/* 3. PRELIMS DASHBOARD */}
      {stage === 'PRELIMS' && (
        <div className="space-y-6">
          {/* Main Prelims Heading & GS / CSAT Sub-toggle (LOCKED LAYOUT) */}
          <div className="text-center space-y-3">
            <h2 className="text-xl sm:text-2xl font-black text-[#111B3A] tracking-tight">
              UPSC CSE Prelims Previous Year Questions
            </h2>

            {/* GS | CSAT Centered Buttons (LOCKED LAYOUT) */}
            <div className="inline-flex items-center p-1 rounded-full bg-[#EEF5FF] border border-[#DFE7F3]">
              <button
                type="button"
                onClick={() => setPrelimsPaper('GS')}
                className={`px-6 py-1.5 rounded-full text-xs font-black tracking-wide transition-all cursor-pointer ${
                  prelimsPaper === 'GS'
                    ? 'bg-[#145BE8] text-white shadow-xs'
                    : 'text-[#145BE8] hover:text-[#0C358F]'
                }`}
              >
                GS
              </button>
              <span className="text-[#DFE7F3] px-1 font-bold">|</span>
              <button
                type="button"
                onClick={() => setPrelimsPaper('CSAT')}
                className={`px-6 py-1.5 rounded-full text-xs font-black tracking-wide transition-all cursor-pointer ${
                  prelimsPaper === 'CSAT'
                    ? 'bg-[#145BE8] text-white shadow-xs'
                    : 'text-[#145BE8] hover:text-[#0C358F]'
                }`}
              >
                CSAT
              </button>
            </div>
          </div>

          {/* =========================================================================
              ALL NEW YEAR-WISE IMPLEMENTATION BELOW THE LOCKED GS AND CSAT BUTTONS
             ========================================================================= */}
          {prelimsPaper === 'GS' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* SECTION 3: UNIFORM YEAR SELECTION GRID */}
              <UniformYearGrid
                selectedYear={selectedYear}
                onSelectYear={(yr) => {
                  setSelectedYear(yr);
                  setSelectedSubject('All Subjects');
                }}
                availableYears={availableYears}
              />

              {/* SECTION 4: BREADCRUMB AND MAIN HEADING */}
              <YearWiseBreadcrumbAndHeader year={selectedYear} />

              {/* SECTIONS 5, 6, 7: THREE HORIZONTALLY ALIGNED ANALYTICS CARDS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* CARD 1: Subject-wise MCQ Distribution (Larger width - 6 cols) */}
                <div className="lg:col-span-6">
                  <SubjectWiseMCQDistributionCard
                    year={selectedYear}
                    data={yearAnalysis.subjectDistribution}
                  />
                </div>

                {/* CARD 2: Difficulty Analysis (Medium width - 3 cols) */}
                <div className="lg:col-span-3">
                  <DifficultyAnalysisCard
                    data={yearAnalysis.difficultyDistribution}
                    totalQuestions={yearAnalysis.totalQuestions}
                  />
                </div>

                {/* CARD 3: Type of Questions (Medium width - 3 cols) */}
                <div className="lg:col-span-3">
                  <TypeOfQuestionsCard
                    data={yearAnalysis.typeDistribution}
                    totalQuestions={yearAnalysis.totalQuestions}
                  />
                </div>
              </div>

              {/* SECTION 8: PYQs WITH DETAILED ANSWERS - SUBJECT SELECTION CHIPS */}
              <SubjectChipsFilter
                selectedSubject={selectedSubject}
                onSelectSubject={setSelectedSubject}
                subjectCounts={subjectCountsMap}
                totalQuestions={allQuestionsForYear.length}
              />

              {/* SECTION 9 & 10: TWO-COLUMN QUESTION AND EXPLANATION INTERFACE */}
              <QuestionAndExplanationInterface
                questions={filteredQuestions}
                year={selectedYear}
                selectedSubject={selectedSubject}
              />
            </div>
          )}

          {/* CSAT DASHBOARD */}
          {prelimsPaper === 'CSAT' && (
            <CSATDashboard
              selectedYear={selectedYear}
              onYearChange={(y) => {
                if (typeof y === 'number') setSelectedYear(y);
              }}
              availableYears={availableYears}
            />
          )}
        </div>
      )}

      {/* 4. MAINS DASHBOARD */}
      {stage === 'MAINS' && (
        <MainsDashboardView
          selectedYear={selectedYear}
          onYearChange={(y) => {
            if (typeof y === 'number') setSelectedYear(y);
          }}
          availableYears={availableYears}
        />
      )}
    </div>
  );
};
