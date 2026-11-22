import {
  SubjectLearningMetric,
  PYQPerformanceStats,
  TestSeriesPerformanceStats,
  TimeTablePerformanceStats,
  ReportPeriod,
} from '../types/performance';

// 1. LEARNING PERFORMANCE DATA (19 SUBJECTS)
export const LEARNING_PERFORMANCE_METRICS: SubjectLearningMetric[] = [
  {
    id: 'polity',
    name: 'Polity and Governance',
    paperCode: 'GS Paper 2',
    completedTopics: 18,
    totalTopics: 22,
    percentage: 82,
    hoursSpent: 64,
    masteryLevel: 'Mastered',
    notesRead: 22,
    mcqsAttempted: 180,
    color: '#145BE8',
  },
  {
    id: 'economy',
    name: 'Economy',
    paperCode: 'GS Paper 3',
    completedTopics: 15,
    totalTopics: 20,
    percentage: 75,
    hoursSpent: 58,
    masteryLevel: 'Advanced',
    notesRead: 19,
    mcqsAttempted: 160,
    color: '#16A36A',
  },
  {
    id: 'environment',
    name: 'Environment and Ecology',
    paperCode: 'GS Paper 3',
    completedTopics: 14,
    totalTopics: 18,
    percentage: 78,
    hoursSpent: 42,
    masteryLevel: 'Advanced',
    notesRead: 18,
    mcqsAttempted: 140,
    color: '#15803D',
  },
  {
    id: 'art-culture',
    name: 'Art and Culture',
    paperCode: 'GS Paper 1',
    completedTopics: 10,
    totalTopics: 14,
    percentage: 71,
    hoursSpent: 36,
    masteryLevel: 'Advanced',
    notesRead: 14,
    mcqsAttempted: 110,
    color: '#D97706',
  },
  {
    id: 'indian-history',
    name: 'Indian History',
    paperCode: 'GS Paper 1',
    completedTopics: 17,
    totalTopics: 24,
    percentage: 71,
    hoursSpent: 72,
    masteryLevel: 'Advanced',
    notesRead: 20,
    mcqsAttempted: 175,
    color: '#B45309',
  },
  {
    id: 'physical-geography',
    name: 'Physical Geography',
    paperCode: 'GS Paper 1',
    completedTopics: 12,
    totalTopics: 16,
    percentage: 75,
    hoursSpent: 40,
    masteryLevel: 'Advanced',
    notesRead: 15,
    mcqsAttempted: 120,
    color: '#0284C7',
  },
  {
    id: 'indian-geography',
    name: 'Indian Geography',
    paperCode: 'GS Paper 1',
    completedTopics: 11,
    totalTopics: 15,
    percentage: 73,
    hoursSpent: 35,
    masteryLevel: 'Intermediate',
    notesRead: 14,
    mcqsAttempted: 115,
    color: '#0369A1',
  },
  {
    id: 'society-justice',
    name: 'Society & Issues and Justice',
    paperCode: 'GS Paper 1 & 2',
    completedTopics: 9,
    totalTopics: 13,
    percentage: 69,
    hoursSpent: 28,
    masteryLevel: 'Intermediate',
    notesRead: 11,
    mcqsAttempted: 85,
    color: '#7C3AED',
  },
  {
    id: 'ir',
    name: 'International Relations',
    paperCode: 'GS Paper 2',
    completedTopics: 10,
    totalTopics: 14,
    percentage: 71,
    hoursSpent: 30,
    masteryLevel: 'Advanced',
    notesRead: 12,
    mcqsAttempted: 95,
    color: '#2563EB',
  },
  {
    id: 'science-tech',
    name: 'Science and Technology',
    paperCode: 'GS Paper 3',
    completedTopics: 11,
    totalTopics: 16,
    percentage: 69,
    hoursSpent: 32,
    masteryLevel: 'Intermediate',
    notesRead: 13,
    mcqsAttempted: 105,
    color: '#6366F1',
  },
  {
    id: 'defence-security',
    name: 'Defence and Security',
    paperCode: 'GS Paper 3',
    completedTopics: 8,
    totalTopics: 12,
    percentage: 67,
    hoursSpent: 24,
    masteryLevel: 'Intermediate',
    notesRead: 10,
    mcqsAttempted: 70,
    color: '#475569',
  },
  {
    id: 'disaster-management',
    name: 'Disaster Management',
    paperCode: 'GS Paper 3',
    completedTopics: 7,
    totalTopics: 10,
    percentage: 70,
    hoursSpent: 18,
    masteryLevel: 'Intermediate',
    notesRead: 9,
    mcqsAttempted: 60,
    color: '#EA580C',
  },
  {
    id: 'ethics-integrity',
    name: 'Ethics and Integrity',
    paperCode: 'GS Paper 4',
    completedTopics: 14,
    totalTopics: 18,
    percentage: 78,
    hoursSpent: 45,
    masteryLevel: 'Mastered',
    notesRead: 16,
    mcqsAttempted: 90,
    color: '#0D9488',
  },
  {
    id: 'ethics-case-studies',
    name: 'Ethics Case Studies',
    paperCode: 'GS Paper 4',
    completedTopics: 12,
    totalTopics: 16,
    percentage: 75,
    hoursSpent: 38,
    masteryLevel: 'Advanced',
    notesRead: 14,
    mcqsAttempted: 80,
    color: '#0F766E',
  },
  {
    id: 'essay',
    name: 'Essay',
    paperCode: 'Essay Paper',
    completedTopics: 8,
    totalTopics: 10,
    percentage: 80,
    hoursSpent: 25,
    masteryLevel: 'Mastered',
    notesRead: 9,
    mcqsAttempted: 40,
    color: '#DB2777',
  },
  {
    id: 'optional-subjects',
    name: 'Optional Subjects',
    paperCode: 'Paper 1 & 2',
    completedTopics: 22,
    totalTopics: 30,
    percentage: 73,
    hoursSpent: 90,
    masteryLevel: 'Advanced',
    notesRead: 25,
    mcqsAttempted: 150,
    color: '#9333EA',
  },
  {
    id: 'languages',
    name: 'Languages',
    paperCode: 'Compulsory & Lit',
    completedTopics: 9,
    totalTopics: 12,
    percentage: 75,
    hoursSpent: 26,
    masteryLevel: 'Intermediate',
    notesRead: 10,
    mcqsAttempted: 65,
    color: '#059669',
  },
  {
    id: 'csat',
    name: 'CSAT',
    paperCode: 'Paper 2 (Prelims)',
    completedTopics: 15,
    totalTopics: 18,
    percentage: 83,
    hoursSpent: 48,
    masteryLevel: 'Mastered',
    notesRead: 17,
    mcqsAttempted: 240,
    color: '#F59E0B',
  },
  {
    id: 'world-history',
    name: 'World History',
    paperCode: 'GS Paper 1',
    completedTopics: 8,
    totalTopics: 12,
    percentage: 67,
    hoursSpent: 22,
    masteryLevel: 'Developing',
    notesRead: 9,
    mcqsAttempted: 55,
    color: '#CA8A04',
  },
];

// 2. PYQS PERFORMANCE DATA
export const PYQ_PERFORMANCE_STATS: PYQPerformanceStats = {
  totalPrelimsSolved: 840,
  totalPrelimsAvailable: 1000,
  totalMainsAttempted: 135,
  totalMainsAvailable: 180,
  overallAccuracyPercentage: 77.5,
  subjectBreakdown: [
    { subject: 'Indian Polity & Governance', paper: 'Prelims GS', solvedCount: 145, accuracyPercentage: 84.1, color: '#145BE8' },
    { subject: 'Economy & Development', paper: 'Prelims GS', solvedCount: 130, accuracyPercentage: 78.5, color: '#16A36A' },
    { subject: 'Environment & Ecology', paper: 'Prelims GS', solvedCount: 125, accuracyPercentage: 76.8, color: '#15803D' },
    { subject: 'History & Art and Culture', paper: 'Prelims GS', solvedCount: 140, accuracyPercentage: 72.0, color: '#D97706' },
    { subject: 'Physical & Indian Geography', paper: 'Prelims GS', solvedCount: 110, accuracyPercentage: 79.2, color: '#0284C7' },
    { subject: 'Science & Technology', paper: 'Prelims GS', solvedCount: 95, accuracyPercentage: 71.5, color: '#7C3AED' },
    { subject: 'CSAT Aptitude & Reasoning', paper: 'Prelims Paper 2', solvedCount: 95, accuracyPercentage: 86.4, color: '#F59E0B' },
  ],
  yearWiseAccuracy: [
    { year: 2026, prelimsAccuracy: 81.2, mainsEvaluated: 18 },
    { year: 2025, prelimsAccuracy: 79.5, mainsEvaluated: 16 },
    { year: 2024, prelimsAccuracy: 78.0, mainsEvaluated: 15 },
    { year: 2023, prelimsAccuracy: 76.4, mainsEvaluated: 14 },
    { year: 2022, prelimsAccuracy: 77.8, mainsEvaluated: 15 },
    { year: 2021, prelimsAccuracy: 75.0, mainsEvaluated: 14 },
    { year: 2020, prelimsAccuracy: 74.2, mainsEvaluated: 12 },
    { year: 2019, prelimsAccuracy: 76.5, mainsEvaluated: 11 },
    { year: 2018, prelimsAccuracy: 78.0, mainsEvaluated: 10 },
    { year: 2017, prelimsAccuracy: 75.8, mainsEvaluated: 10 },
  ],
};

// 3. TEST SERIES PERFORMANCE DATA
export const TEST_SERIES_PERFORMANCE_STATS: TestSeriesPerformanceStats = {
  prelimsMocksCount: 12,
  prelimsAverageScore: 114.6,
  prelimsHighestScore: 132.0,
  csatPassRatePercentage: 100,
  mainsMocksCount: 8,
  mainsAverageScore: 112.5,
  mainsHighestScore: 128.0,
  criteriaRatings: [
    { criterion: 'Question Directive Interpretation', scoreOutOf10: 8.5, benchmarkDescription: 'Accurately decodes Discuss, Examine, Critically Analyze' },
    { criterion: 'Introduction Context & Definition', scoreOutOf10: 8.0, benchmarkDescription: 'Concise 25-word constitutional / data setup' },
    { criterion: 'Body Dimensions & Sub-parts', scoreOutOf10: 7.8, benchmarkDescription: 'Covers 4+ stakeholder dimensions with examples' },
    { criterion: 'Conclusion Synthesis & SDG Alignment', scoreOutOf10: 8.2, benchmarkDescription: 'Balanced forward-looking visionary close' },
    { criterion: 'Handwriting Legibility & Margins', scoreOutOf10: 8.4, benchmarkDescription: 'Clean margin observance, steady speed' },
    { criterion: 'Own Words Knowledge Authenticity', scoreOutOf10: 8.6, benchmarkDescription: 'Genuine conceptual voice over rote bullets' },
  ],
  recentTests: [
    { id: 't-pre-01', testName: 'All-India Full Length GS Mock 1', date: '20 Nov 2026', category: 'Prelims', score: 118.5, maxScore: 200, percentage: 59.2, status: 'Cleared' },
    { id: 't-pre-02', testName: 'Indian Polity & Governance Sectional', date: '18 Nov 2026', category: 'Prelims', score: 126.0, maxScore: 200, percentage: 63.0, status: 'Cleared' },
    { id: 't-mains-01', testName: 'GS Paper 2 Full-Length Simulation', date: '15 Nov 2026', category: 'Mains', score: 115.5, maxScore: 250, percentage: 46.2, status: 'Cleared' },
    { id: 't-pre-03', testName: 'CSAT Comprehension & Reasoning Mock', date: '12 Nov 2026', category: 'Prelims', score: 138.0, maxScore: 200, percentage: 69.0, status: 'Cleared' },
    { id: 't-mains-02', testName: 'GS Paper 4 Ethics & Case Studies', date: '08 Nov 2026', category: 'Mains', score: 122.0, maxScore: 250, percentage: 48.8, status: 'Cleared' },
  ],
};

// 4. TIME TABLE PERFORMANCE DATA (BASED ON DAILY STUDY COMPLETION RECORDED)
export const TIMETABLE_PERFORMANCE_STATS: TimeTablePerformanceStats = {
  dailyTargetHours: 8.5,
  averageCompletedDailyHours: 8.1,
  weeklyAdherencePercentage: 94.2,
  monthlyAdherencePercentage: 91.8,
  activeStudyStreakDays: 18,
  longestStreakDays: 28,
  totalLoggedHoursMonth: 234.5,
  slotAdherence: [
    { slotName: 'Morning Focus Slot', timing: '06:00 AM - 09:30 AM', assignedTask: 'Core GS Subject (Polity / Economy)', adherencePercentage: 96 },
    { slotName: 'Midday Orbit Slot', timing: '11:00 AM - 01:30 PM', assignedTask: 'Daily Current Affairs & Editorial Dossier', adherencePercentage: 92 },
    { slotName: 'Afternoon Practice Slot', timing: '03:00 PM - 05:30 PM', assignedTask: 'PYQ Drill & Mock Sectional Test', adherencePercentage: 90 },
    { slotName: 'Evening Synthesis Slot', timing: '07:00 PM - 09:30 PM', assignedTask: 'Mains Answer Writing & Revision Dossier', adherencePercentage: 94 },
  ],
  last7Days: [
    { date: '22 Nov', dayName: 'Today (Sun)', targetHours: 8.0, completedHours: 7.8, adherencePercentage: 98, topicsCompletedCount: 4, status: 'Completed' },
    { date: '21 Nov', dayName: 'Saturday', targetHours: 8.5, completedHours: 8.2, adherencePercentage: 96, topicsCompletedCount: 5, status: 'Completed' },
    { date: '20 Nov', dayName: 'Friday', targetHours: 8.5, completedHours: 8.5, adherencePercentage: 100, topicsCompletedCount: 6, status: 'Completed' },
    { date: '19 Nov', dayName: 'Thursday', targetHours: 8.5, completedHours: 8.0, adherencePercentage: 94, topicsCompletedCount: 5, status: 'Completed' },
    { date: '18 Nov', dayName: 'Wednesday', targetHours: 8.5, completedHours: 7.5, adherencePercentage: 88, topicsCompletedCount: 4, status: 'Partial' },
    { date: '17 Nov', dayName: 'Tuesday', targetHours: 8.5, completedHours: 8.8, adherencePercentage: 100, topicsCompletedCount: 6, status: 'Completed' },
    { date: '16 Nov', dayName: 'Monday', targetHours: 8.5, completedHours: 8.5, adherencePercentage: 100, topicsCompletedCount: 5, status: 'Completed' },
  ],
};

// 5. DOWNLOAD PROGRESS REPORT PDF UTILITY
// Generates a comprehensive, verified progress PDF report for student progress
export function downloadPerformanceReportPDF(
  period: ReportPeriod,
  studentName: string = 'Shivakumar',
  aspirantId: string = 'NOT-2027-4821'
): void {
  const periodTitles: Record<ReportPeriod, string> = {
    daily: 'Daily Study Completion & Topic Velocity Report',
    weekly: 'Weekly Performance & Accuracy Diagnostic Report',
    monthly: 'Monthly Comprehensive Progress & Mock Test Marksheet',
    overall: 'Overall UPSC CSE 2027 Master Target Completion Report',
  };

  const title = periodTitles[period];
  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Notutorr IAS Academy - ${title}</title>
  <style>
    @page { size: A4 portrait; margin: 18mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #1e293b; margin: 0; padding: 24px; background: #ffffff; }
    .header-bar { border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
    .title { font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; margin: 0; }
    .subtitle { font-size: 11px; color: #64748b; margin-top: 4px; font-weight: 500; }
    .badge { font-size: 10px; font-weight: 700; background: #f1f5f9; padding: 4px 8px; border-radius: 6px; border: 1px solid #cbd5e1; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
    .card-label { font-size: 9px; text-transform: uppercase; font-weight: 700; color: #64748b; }
    .card-val { font-size: 18px; font-weight: 900; color: #0f172a; margin-top: 4px; }
    .section-title { font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin: 20px 0 10px 0; color: #334155; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 16px; }
    th { text-align: left; padding: 8px; background: #f1f5f9; border-bottom: 1px solid #cbd5e1; font-weight: 700; color: #334155; }
    td { padding: 8px; border-bottom: 1px solid #e2e8f0; color: #475569; }
    .status-pill { font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 4px; display: inline-block; }
    .status-done { background: #dcfce7; color: #166534; }
    .footer { margin-top: 30px; padding-top: 12px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 10px; color: #94a3b8; font-weight: 600; }
  </style>
</head>
<body>
  <div class="header-bar">
    <div>
      <h1 class="title">NOTUTORR IAS ACADEMY</h1>
      <div class="subtitle">${title} · CSE 2027 Aspirant Diagnostic</div>
    </div>
    <div style="text-align: right;">
      <span class="badge">Aspirant ID: ${aspirantId}</span>
      <div style="font-size: 10px; color: #64748b; margin-top: 4px;">Aspirant: <strong>${studentName}</strong> · Generated: ${dateStr}</div>
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <div class="card-label">Syllabus Completion</div>
      <div class="card-val">74.2%</div>
      <div style="font-size: 9px; color: #16a34a; margin-top: 2px;">19 Subjects Tracked</div>
    </div>
    <div class="card">
      <div class="card-label">PYQ Solved / Accuracy</div>
      <div class="card-val">840 Qs / 77.5%</div>
      <div style="font-size: 9px; color: #2563eb; margin-top: 2px;">2017 - 2026 Bank</div>
    </div>
    <div class="card">
      <div class="card-label">Test Series Avg (Prelims/Mains)</div>
      <div class="card-val">114.6 / 112.5</div>
      <div style="font-size: 9px; color: #7c3aed; margin-top: 2px;">20 Mocks Completed</div>
    </div>
    <div class="card">
      <div class="card-label">Time Table Adherence</div>
      <div class="card-val">94.2% · 18d Streak</div>
      <div style="font-size: 9px; color: #ea580c; margin-top: 2px;">8.1h Daily Avg Logged</div>
    </div>
  </div>

  <div class="section-title">1. Learning Space Subject Progress (Core Syllabus)</div>
  <table>
    <thead>
      <tr>
        <th>Subject Name</th>
        <th>Paper Code</th>
        <th>Topics Covered</th>
        <th>Progress %</th>
        <th>Hours Spent</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${LEARNING_PERFORMANCE_METRICS.slice(0, 8)
        .map(
          (s) => `
        <tr>
          <td><strong>${s.name}</strong></td>
          <td>${s.paperCode}</td>
          <td>${s.completedTopics} / ${s.totalTopics}</td>
          <td>${s.percentage}%</td>
          <td>${s.hoursSpent} hrs</td>
          <td><span class="status-pill status-done">${s.masteryLevel}</span></td>
        </tr>
      `
        )
        .join('')}
    </tbody>
  </table>

  <div class="section-title">2. Time Table Study Completion History (Recorded Slots)</div>
  <table>
    <thead>
      <tr>
        <th>Day & Date</th>
        <th>Target Hours</th>
        <th>Completed Hours</th>
        <th>Adherence %</th>
        <th>Topics Finished</th>
        <th>Execution Status</th>
      </tr>
    </thead>
    <tbody>
      ${TIMETABLE_PERFORMANCE_STATS.last7Days
        .map(
          (d) => `
        <tr>
          <td><strong>${d.dayName} (${d.date})</strong></td>
          <td>${d.targetHours}h</td>
          <td>${d.completedHours}h</td>
          <td>${d.adherencePercentage}%</td>
          <td>${d.topicsCompletedCount} Topics</td>
          <td><span class="status-pill status-done">${d.status}</span></td>
        </tr>
      `
        )
        .join('')}
    </tbody>
  </table>

  <div class="section-title">3. Official Diagnostic Evaluation & Next Orbit Milestones</div>
  <p style="font-size: 11px; line-height: 1.6; color: #475569;">
    The candidate maintains an exceptional daily study consistency velocity of 8.1 hours/day, consistently meeting timetable targets. Mock test evaluations show strong conceptual clarity in Polity, Ethics, and Economy. Priority focus for the upcoming revision cycle: incorporate more spatial diagrams in Geography and deepen critical analysis in GS 3 questions.
  </p>

  <div class="footer">
    Notutorr IAS Academy · CSE 2027 Verified Aspirant Performance Diagnostic Archive · Confidential
  </div>
</body>
</html>
  `;

  // Trigger download via Blob
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Notutorr_Performance_Report_${period}_${studentName}_${dateStr.replace(/ /g, '_')}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
