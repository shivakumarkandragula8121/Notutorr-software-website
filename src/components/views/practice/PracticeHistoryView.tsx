import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  FileText,
  History,
  PenLine,
  Sparkles,
  Target,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { PracticeAttemptRecord, PracticeExamType } from '../../../data/practiceAssessmentData';
import {
  DailyAwpRecord,
  MainsExamPaperId,
  MainsFullLengthAttemptRecord,
  getMainsPapersSchedule,
} from '../../../data/mainsPracticeData';
import { examinerService } from '../../../services/examinerService';
import { downloadMainsExaminationReportPdf } from '../../../utils/mainsReportPdf';
import { MainsExaminerModal } from '../../examiner/MainsExaminerModal';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

export type HistoryCategoryTab = 'prelims' | 'mains' | 'awp';

interface PracticeHistoryViewProps {
  attempts: PracticeAttemptRecord[];
  mainsAttempts: MainsFullLengthAttemptRecord[];
  awpRecords: DailyAwpRecord[];
  optionalSubject?: string;
  initialTab?: HistoryCategoryTab;
  initialPrelimsType?: PracticeExamType;
  initialMainsPaperId?: MainsExamPaperId;
  onBack: () => void;
  onViewReport: (attempt: PracticeAttemptRecord) => void;
  onStartNewTest: () => void;
  onStartMainsExam: () => void;
  onStartDailyAwp: () => void;
  onOpenMainsAttempt: (attempt: MainsFullLengthAttemptRecord, focus: 'overview' | 'upload') => void;
  onUpdateAwpRecord: (updated: DailyAwpRecord) => void;
}

interface TrendDatum {
  id: string;
  label: string;
  title: string;
  date: string;
  value: number;
  maxValue: number;
  displayValue: string;
}

interface SubjectBarDatum {
  subject: string;
  percentage: number;
  detail?: string;
}

export const PracticeHistoryView: React.FC<PracticeHistoryViewProps> = ({
  attempts,
  mainsAttempts,
  awpRecords,
  optionalSubject,
  initialTab = 'prelims',
  initialPrelimsType = 'gs',
  initialMainsPaperId = 'gs-1',
  onBack,
  onViewReport,
  onStartNewTest,
  onStartMainsExam,
  onStartDailyAwp,
  onOpenMainsAttempt,
  onUpdateAwpRecord,
}) => {
  // Level 1: Primary History Category
  const [activeCategory, setActiveCategory] = useState<HistoryCategoryTab>(initialTab);

  // Level 2: Subcategories
  const [prelimsType, setPrelimsType] = useState<PracticeExamType>(initialPrelimsType);
  const [selectedMainsPaperId, setSelectedMainsPaperId] =
    useState<MainsExamPaperId>(initialMainsPaperId);

  // Optional dev/sample preview toggle (always excluded from actual user statistics)
  const [showSampleRows, setShowSampleRows] = useState<boolean>(false);

  // Chart hover state
  const [hoveredTrendIndex, setHoveredTrendIndex] = useState<number | null>(null);

  // Downloads & Daily AWP Examiner modal state
  const [downloadingMainsId, setDownloadingMainsId] = useState<string | null>(null);
  const [activeAwpModalRecord, setActiveAwpModalRecord] = useState<DailyAwpRecord | null>(null);
  const [activeAwpModalExamMode, setActiveAwpModalExamMode] = useState<boolean>(false);
  const [downloadingAwpId, setDownloadingAwpId] = useState<string | null>(null);
  const [awpNotice, setAwpNotice] = useState<string | null>(null);

  const mainsPapers = useMemo(
    () => getMainsPapersSchedule(optionalSubject),
    [optionalSubject]
  );

  const activeMainsPaper = useMemo(
    () => mainsPapers.find((p) => p.id === selectedMainsPaperId) || mainsPapers[1],
    [mainsPapers, selectedMainsPaperId]
  );

  // Clean button labels for the 9 Mains papers using configured optional subject names
  const mainsPaperButtons = useMemo(() => {
    const optName = optionalSubject?.trim();
    return mainsPapers.map((p) => {
      let shortLabel = p.name.toUpperCase();
      if (p.id === 'indian-language') shortLabel = 'INDIAN LANGUAGE';
      if (p.id === 'english-compulsory') shortLabel = 'ENGLISH';
      if (p.id === 'optional-1') {
        shortLabel = optName ? `OPTIONAL I · ${optName.toUpperCase()}` : 'OPTIONAL I';
      }
      if (p.id === 'optional-2') {
        shortLabel = optName ? `OPTIONAL II · ${optName.toUpperCase()}` : 'OPTIONAL II';
      }
      const realCount = mainsAttempts.filter(
        (m) => m.paperId === p.id && !m.isSamplePrototype
      ).length;
      return {
        paper: p,
        shortLabel,
        realCount,
      };
    });
  }, [mainsPapers, mainsAttempts, optionalSubject]);

  // =========================================================================
  // PRELIMS FILTERED DATA (GS & CSAT kept strictly separate)
  // =========================================================================
  const prelimsRealAttempts = useMemo(
    () => attempts.filter((a) => a.examType === prelimsType && !a.isSamplePrototype),
    [attempts, prelimsType]
  );
  const prelimsSampleAttempts = useMemo(
    () => attempts.filter((a) => a.examType === prelimsType && Boolean(a.isSamplePrototype)),
    [attempts, prelimsType]
  );
  const prelimsTableRows = useMemo(
    () => (showSampleRows ? [...prelimsRealAttempts, ...prelimsSampleAttempts] : prelimsRealAttempts),
    [prelimsRealAttempts, prelimsSampleAttempts, showSampleRows]
  );

  const prelimsStats = useMemo(() => {
    const count = prelimsRealAttempts.length;
    if (count === 0) {
      return { total: 0, avgScore: '0.0', highScore: '0.0', totalHours: '0.0h', accuracy: '0%' };
    }
    const avg = (prelimsRealAttempts.reduce((acc, a) => acc + a.finalScore, 0) / count).toFixed(1);
    const high = Math.max(...prelimsRealAttempts.map((a) => a.finalScore)).toFixed(1);
    const mins = prelimsRealAttempts.reduce((acc, a) => acc + (a.timeTakenMinutes || 0), 0);
    const totalAttempted = prelimsRealAttempts.reduce((acc, a) => acc + a.attempted, 0);
    const totalCorrect = prelimsRealAttempts.reduce((acc, a) => acc + a.correct, 0);
    const accPct = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
    return {
      total: count,
      avgScore: avg,
      highScore: high,
      totalHours: `${(mins / 60).toFixed(1)}h`,
      accuracy: `${accPct}%`,
    };
  }, [prelimsRealAttempts]);

  const prelimsTrendData = useMemo<TrendDatum[]>(() => {
    return [...prelimsRealAttempts]
      .slice(0, 8)
      .reverse()
      .map((a, idx) => ({
        id: a.id,
        label: `#${idx + 1}`,
        title: a.examinationName,
        date: a.dateFormatted,
        value: Math.max(0, a.finalScore),
        maxValue: a.maxMarks || 200,
        displayValue: `${a.finalScore.toFixed(1)} / ${a.maxMarks || 200}`,
      }));
  }, [prelimsRealAttempts]);

  const prelimsSubjectBars = useMemo<SubjectBarDatum[]>(() => {
    const map = new Map<string, { attempted: number; correct: number }>();
    prelimsRealAttempts.forEach((a) => {
      a.subjectAnalysis.forEach((s) => {
        const cur = map.get(s.subject) || { attempted: 0, correct: 0 };
        cur.attempted += s.attempted;
        cur.correct += s.correct;
        map.set(s.subject, cur);
      });
    });
    return Array.from(map.entries())
      .map(([subject, v]) => ({
        subject,
        percentage: v.attempted > 0 ? Math.round((v.correct / v.attempted) * 100) : 0,
        detail: `${v.correct}/${v.attempted} correct`,
      }))
      .sort((a, b) => b.percentage - a.percentage);
  }, [prelimsRealAttempts]);

  // =========================================================================
  // MAINS FILTERED DATA (9 Papers strictly separated)
  // =========================================================================
  const mainsPaperRealAttempts = useMemo(
    () => mainsAttempts.filter((m) => m.paperId === selectedMainsPaperId && !m.isSamplePrototype),
    [mainsAttempts, selectedMainsPaperId]
  );
  const mainsPaperSampleAttempts = useMemo(
    () =>
      mainsAttempts.filter(
        (m) => m.paperId === selectedMainsPaperId && Boolean(m.isSamplePrototype)
      ),
    [mainsAttempts, selectedMainsPaperId]
  );
  const mainsTableRows = useMemo(
    () =>
      showSampleRows
        ? [...mainsPaperRealAttempts, ...mainsPaperSampleAttempts]
        : mainsPaperRealAttempts,
    [mainsPaperRealAttempts, mainsPaperSampleAttempts, showSampleRows]
  );

  const mainsPaperStats = useMemo(() => {
    const count = mainsPaperRealAttempts.length;
    if (count === 0) {
      return { total: 0, avgScore: '0.0', highScore: '0.0', totalHours: '0.0h', accuracy: '0%' };
    }
    const evaluatedAttempts = mainsPaperRealAttempts.filter(
      (a) => typeof a.finalMarks === 'number'
    );
    const avgMarks =
      evaluatedAttempts.length > 0
        ? (
            evaluatedAttempts.reduce((acc, a) => acc + Number(a.finalMarks || 0), 0) /
            evaluatedAttempts.length
          ).toFixed(1)
        : '0.0';
    const highMarks =
      evaluatedAttempts.length > 0
        ? Math.max(...evaluatedAttempts.map((a) => Number(a.finalMarks || 0))).toFixed(1)
        : '0.0';
    const mins = mainsPaperRealAttempts.reduce((acc, a) => acc + (a.timeTakenMinutes || 0), 0);

    let totalEvalObtained = 0;
    let totalEvalMax = 0;
    mainsPaperRealAttempts.forEach((a) => {
      a.questionsConfigured.forEach((q) => {
        const st = a.questionStates[q.questionNumber];
        if (st?.evaluationStatus === 'evaluated' && typeof st.suggestedMarks === 'number') {
          totalEvalObtained += st.suggestedMarks;
          totalEvalMax += st.maxMarks || q.marks || 15;
        }
      });
    });
    const evalPct = totalEvalMax > 0 ? Math.round((totalEvalObtained / totalEvalMax) * 100) : 0;

    return {
      total: count,
      avgScore: avgMarks,
      highScore: highMarks,
      totalHours: `${(mins / 60).toFixed(1)}h`,
      accuracy: `${evalPct}%`,
    };
  }, [mainsPaperRealAttempts]);

  const mainsTrendData = useMemo<TrendDatum[]>(() => {
    return [...mainsPaperRealAttempts]
      .slice(0, 8)
      .reverse()
      .map((a, idx) => {
        const marks = typeof a.finalMarks === 'number' ? a.finalMarks : 0;
        const maxM = a.maxMarks || activeMainsPaper.maxMarks || 250;
        return {
          id: a.id,
          label: `#${idx + 1}`,
          title: a.paperName,
          date: a.dateFormatted,
          value: marks,
          maxValue: maxM,
          displayValue:
            typeof a.finalMarks === 'number' ? `${marks.toFixed(1)} / ${maxM}` : `Pending / ${maxM}`,
        };
      });
  }, [mainsPaperRealAttempts, activeMainsPaper.maxMarks]);

  const mainsSubjectBars = useMemo<SubjectBarDatum[]>(() => {
    const map = new Map<string, { scoreSum: number; maxSum: number; uploaded: number; total: number }>();
    mainsPaperRealAttempts.forEach((a) => {
      a.questionsConfigured.forEach((q) => {
        const cur = map.get(q.subject) || { scoreSum: 0, maxSum: 0, uploaded: 0, total: 0 };
        cur.total += 1;
        const st = a.questionStates[q.questionNumber];
        if (st?.status === 'uploaded') cur.uploaded += 1;
        if (st?.evaluationStatus === 'evaluated' && typeof st.suggestedMarks === 'number') {
          cur.scoreSum += st.suggestedMarks;
          cur.maxSum += st.maxMarks || q.marks || 15;
        }
        map.set(q.subject, cur);
      });
    });

    return Array.from(map.entries())
      .map(([subject, v]) => {
        const pct =
          v.maxSum > 0
            ? Math.round((v.scoreSum / v.maxSum) * 100)
            : v.total > 0
              ? Math.round((v.uploaded / v.total) * 100)
              : 0;
        return {
          subject,
          percentage: pct,
          detail:
            v.maxSum > 0
              ? `${v.scoreSum.toFixed(1)}/${v.maxSum} marks`
              : `${v.uploaded}/${v.total} uploaded`,
        };
      })
      .sort((a, b) => b.percentage - a.percentage);
  }, [mainsPaperRealAttempts]);

  // =========================================================================
  // DAILY MAINS ANSWER WRITING DATA
  // =========================================================================
  const awpRealRecords = useMemo(
    () => awpRecords.filter((r) => !r.isSamplePrototype),
    [awpRecords]
  );
  const awpSampleRecords = useMemo(
    () => awpRecords.filter((r) => Boolean(r.isSamplePrototype)),
    [awpRecords]
  );
  const awpTableRows = useMemo(
    () => (showSampleRows ? [...awpRealRecords, ...awpSampleRecords] : awpRealRecords),
    [awpRealRecords, awpSampleRecords, showSampleRows]
  );

  const awpStats = useMemo(() => {
    const total = awpRealRecords.length;
    if (total === 0) {
      return {
        total: 0,
        completed: 0,
        evaluated: 0,
        avgMarks: '0.0',
        writingHours: '0.0h',
      };
    }
    const completed = awpRealRecords.filter((r) => r.uploadStatus === 'Uploaded').length;
    const evaluatedList = awpRealRecords.filter(
      (r) => r.evaluationStatus === 'Evaluated' && typeof r.suggestedMarks === 'number'
    );
    const avgMarks =
      evaluatedList.length > 0
        ? (
            evaluatedList.reduce((acc, r) => acc + Number(r.suggestedMarks || 0), 0) /
            evaluatedList.length
          ).toFixed(1)
        : '0.0';
    const totalMins = awpRealRecords.reduce(
      (acc, r) => acc + (r.scheduledWritingMinutes || 0),
      0
    );
    return {
      total,
      completed,
      evaluated: evaluatedList.length,
      avgMarks,
      writingHours: `${(totalMins / 60).toFixed(1)}h`,
    };
  }, [awpRealRecords]);

  const awpTrendData = useMemo<TrendDatum[]>(() => {
    return [...awpRealRecords]
      .slice(0, 8)
      .reverse()
      .map((r, idx) => {
        const marks = typeof r.suggestedMarks === 'number' ? r.suggestedMarks : 0;
        const maxM = r.maxMarks || 15;
        return {
          id: r.id,
          label: `#${idx + 1}`,
          title: r.subjectLabel,
          date: r.dateFormatted,
          value: marks,
          maxValue: maxM,
          displayValue:
            typeof r.suggestedMarks === 'number' ? `${marks.toFixed(1)} / ${maxM}` : `Not Evaluated`,
        };
      });
  }, [awpRealRecords]);

  const awpSubjectBars = useMemo<SubjectBarDatum[]>(() => {
    const map = new Map<string, { marksSum: number; maxSum: number; uploaded: number; total: number }>();
    awpRealRecords.forEach((r) => {
      const cur = map.get(r.subjectLabel) || { marksSum: 0, maxSum: 0, uploaded: 0, total: 0 };
      cur.total += 1;
      if (r.uploadStatus === 'Uploaded') cur.uploaded += 1;
      if (r.evaluationStatus === 'Evaluated' && typeof r.suggestedMarks === 'number') {
        cur.marksSum += r.suggestedMarks;
        cur.maxSum += r.maxMarks || 15;
      }
      map.set(r.subjectLabel, cur);
    });
    return Array.from(map.entries())
      .map(([subject, v]) => ({
        subject,
        percentage:
          v.maxSum > 0
            ? Math.round((v.marksSum / v.maxSum) * 100)
            : v.total > 0
              ? Math.round((v.uploaded / v.total) * 100)
              : 0,
        detail:
          v.maxSum > 0
            ? `${v.marksSum.toFixed(1)}/${v.maxSum} marks`
            : `${v.uploaded}/${v.total} uploaded`,
      }))
      .sort((a, b) => b.percentage - a.percentage);
  }, [awpRealRecords]);

  // =========================================================================
  // ACTIVE CONTEXT SELECTION FOR DASHBOARD CARDS & CHARTS
  // =========================================================================
  const activeContext = useMemo(() => {
    if (activeCategory === 'prelims') {
      const label = prelimsType === 'gs' ? 'General Studies (GS)' : 'CSAT';
      return {
        breadcrumb: ['My History', 'Prelims', label],
        cards: [
          { label: 'Total Tests Attempted', value: String(prelimsStats.total), icon: History, accent: 'text-[#3294FF]', valColor: 'text-[#F4F7FC]' },
          { label: 'Average Score', value: prelimsStats.avgScore, icon: TrendingUp, accent: 'text-[#3294FF]', valColor: 'text-[#F4F7FC]' },
          { label: 'Highest Score', value: prelimsStats.highScore, icon: Award, accent: 'text-emerald-400', valColor: 'text-emerald-400' },
          { label: 'Total Exam Hours', value: prelimsStats.totalHours, icon: Clock, accent: 'text-[#00B8C4]', valColor: 'text-[#F4F7FC]' },
          { label: 'Overall Accuracy', value: prelimsStats.accuracy, icon: Target, accent: 'text-[#3294FF]', valColor: 'text-[#3294FF]' },
        ],
        trendData: prelimsTrendData,
        trendScaleLabel: 'Marks out of 200',
        subjectBars: prelimsSubjectBars,
        subjectChartTitle: 'Subject-Wise Accuracy Chart',
        subjectScaleLabel: '% Correct',
        sampleCount: prelimsSampleAttempts.length,
        realCount: prelimsRealAttempts.length,
        emptyText: `No live ${label} examination attempts recorded yet.`,
      };
    }

    if (activeCategory === 'mains') {
      const paperTitle = activeMainsPaper.name;
      return {
        breadcrumb: ['My History', 'Mains', paperTitle],
        cards: [
          { label: 'Total Tests Attempted', value: String(mainsPaperStats.total), icon: History, accent: 'text-[#3294FF]', valColor: 'text-[#F4F7FC]' },
          { label: 'Average Marks', value: mainsPaperStats.avgScore, icon: TrendingUp, accent: 'text-[#3294FF]', valColor: 'text-[#F4F7FC]' },
          { label: 'Highest Marks', value: mainsPaperStats.highScore, icon: Award, accent: 'text-emerald-400', valColor: 'text-emerald-400' },
          { label: 'Total Time Spent', value: mainsPaperStats.totalHours, icon: Clock, accent: 'text-[#00B8C4]', valColor: 'text-[#F4F7FC]' },
          { label: 'Evaluation Score %', value: mainsPaperStats.accuracy, icon: Target, accent: 'text-[#3294FF]', valColor: 'text-[#3294FF]' },
        ],
        trendData: mainsTrendData,
        trendScaleLabel: `Marks out of ${activeMainsPaper.maxMarks}`,
        subjectBars: mainsSubjectBars,
        subjectChartTitle: 'Topic-Wise Performance Chart',
        subjectScaleLabel: '% Score / Upload',
        sampleCount: mainsPaperSampleAttempts.length,
        realCount: mainsPaperRealAttempts.length,
        emptyText: `No live ${paperTitle} examination attempts recorded yet.`,
      };
    }

    return {
      breadcrumb: ['My History', 'Daily Mains Answer Writing'],
      cards: [
        { label: 'Total Practice Sessions', value: String(awpStats.total), icon: History, accent: 'text-[#3294FF]', valColor: 'text-[#F4F7FC]' },
        { label: 'Completed Sessions', value: String(awpStats.completed), icon: CheckCircle2, accent: 'text-emerald-400', valColor: 'text-[#F4F7FC]' },
        { label: 'Evaluated Answers', value: String(awpStats.evaluated), icon: Sparkles, accent: 'text-[#3294FF]', valColor: 'text-[#3294FF]' },
        { label: 'Average Marks', value: awpStats.avgMarks, icon: Award, accent: 'text-emerald-400', valColor: 'text-emerald-400' },
        { label: 'Total Writing Hours', value: awpStats.writingHours, icon: Clock, accent: 'text-[#00B8C4]', valColor: 'text-[#F4F7FC]' },
      ],
      trendData: awpTrendData,
      trendScaleLabel: 'Score Trend',
      subjectBars: awpSubjectBars,
      subjectChartTitle: 'Subject-Wise Accuracy Chart',
      subjectScaleLabel: '% Score / Upload',
      sampleCount: awpSampleRecords.length,
      realCount: awpRealRecords.length,
      emptyText: 'No live Daily Mains Answer Writing sessions recorded yet.',
    };
  }, [
    activeCategory,
    prelimsType,
    prelimsStats,
    prelimsTrendData,
    prelimsSubjectBars,
    prelimsSampleAttempts.length,
    prelimsRealAttempts.length,
    activeMainsPaper,
    mainsPaperStats,
    mainsTrendData,
    mainsSubjectBars,
    mainsPaperSampleAttempts.length,
    mainsPaperRealAttempts.length,
    awpStats,
    awpTrendData,
    awpSubjectBars,
    awpSampleRecords.length,
    awpRealRecords.length,
  ]);

  // =========================================================================
  // RENDER REUSABLE TREND SVG WITH INTERACTIVE HOVER DETAILS
  // =========================================================================
  const renderTrendSvg = (data: TrendDatum[], emptyMessage: string) => {
    if (data.length === 0) {
      return (
        <div className="h-44 flex flex-col items-center justify-center text-center px-4 text-xs text-[#778397]">
          <TrendingUp className="w-6 h-6 text-[#293A52] mb-2" />
          <span>{emptyMessage}</span>
        </div>
      );
    }

    const w = 440;
    const h = 165;
    const padX = 32;
    const padY = 20;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;
    const yMax = Math.max(...data.map((d) => d.maxValue || 100), 10);
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((frac) => Math.round(yMax * frac));

    const coords = data.map((pt, i) => {
      const x =
        data.length === 1 ? padX + innerW / 2 : padX + (i / (data.length - 1)) * innerW;
      const clamped = Math.max(0, Math.min(yMax, pt.value));
      const y = padY + innerH - (clamped / yMax) * innerH;
      return { x, y, pt };
    });

    const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
    const areaPath =
      coords.length > 1
        ? `${linePath} L ${coords[coords.length - 1].x} ${h - padY} L ${coords[0].x} ${h - padY} Z`
        : '';

    const hovered =
      hoveredTrendIndex !== null && coords[hoveredTrendIndex] ? coords[hoveredTrendIndex] : null;

    return (
      <div className="relative">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44 overflow-visible">
          {ticks.map((val, idx) => {
            const y = padY + innerH - (val / yMax) * innerH;
            return (
              <g key={idx}>
                <line
                  x1={padX}
                  x2={w - padX}
                  y1={y}
                  y2={y}
                  stroke="var(--ag-border)"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text x={padX - 6} y={y + 3} textAnchor="end" fontSize="9" fill="var(--ag-muted-text)">
                  {val}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill="rgba(22, 119, 248, 0.14)" />}
          {coords.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke="#3294FF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {coords.map(({ x, y, pt }, idx) => {
            const isHovered = hoveredTrendIndex === idx;
            return (
              <g
                key={pt.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredTrendIndex(idx)}
                onMouseLeave={() => setHoveredTrendIndex(null)}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? '6.5' : '4.5'}
                  fill={isHovered ? '#3294FF' : '#1677F8'}
                  stroke="var(--ag-primary-text)"
                  strokeWidth="1.5"
                />
                <text
                  x={x}
                  y={y - 10}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="bold"
                  fill="var(--ag-primary-text)"
                >
                  {pt.value.toFixed(0)}
                </text>
                <text x={x} y={h - 4} textAnchor="middle" fontSize="8.5" fill="var(--ag-muted-text)">
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>

        {hovered && (
          <div className="mt-1 rounded-xl border border-[#293A52] bg-[#141B26] px-3 py-1.5 text-[11px] flex items-center justify-between gap-2">
            <span className="font-bold text-[#F4F7FC] truncate">{hovered.pt.title}</span>
            <span className="text-[#778397] whitespace-nowrap">{hovered.pt.date}</span>
            <span className="font-mono font-bold text-[#3294FF] whitespace-nowrap">
              {hovered.pt.displayValue}
            </span>
          </div>
        )}
      </div>
    );
  };

  // =========================================================================
  // HANDLERS
  // =========================================================================
  const handleDownloadMainsReport = async (attempt: MainsFullLengthAttemptRecord) => {
    setDownloadingMainsId(attempt.id);
    try {
      await downloadMainsExaminationReportPdf(attempt);
    } finally {
      setDownloadingMainsId(null);
    }
  };

  const handleDownloadAwpPdf = async (rec: DailyAwpRecord) => {
    setAwpNotice(null);
    if (
      !rec.evaluationId ||
      rec.evaluationId.startsWith('local-') ||
      rec.evaluationId.startsWith('sample-')
    ) {
      setActiveAwpModalExamMode(false);
      setActiveAwpModalRecord(rec);
      setAwpNotice(
        'Complete evaluation in the Evaluate Mains Answer dialog to generate and download your Mark Sheet.'
      );
      return;
    }
    setDownloadingAwpId(rec.id);
    try {
      await examinerService.downloadPdf(rec.evaluationId, false);
    } catch {
      setActiveAwpModalExamMode(false);
      setActiveAwpModalRecord(rec);
    } finally {
      setDownloadingAwpId(null);
    }
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-10 space-y-6 flex-1">
        {/* Top Bar & Dynamic Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-bold transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#3294FF]" />
              <span>Back to Practice &amp; Assessment</span>
            </button>

            <nav aria-label="History breadcrumb" className="flex items-center gap-1.5 text-xs">
              {activeContext.breadcrumb.map((crumb, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#778397]" />}
                  <span
                    className={
                      idx === activeContext.breadcrumb.length - 1
                        ? 'font-bold text-[#3294FF]'
                        : 'font-semibold text-[#A6B1C2]'
                    }
                  >
                    {crumb}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeCategory === 'prelims') onStartNewTest();
              else if (activeCategory === 'mains') onStartMainsExam();
              else onStartDailyAwp();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>
              {activeCategory === 'prelims'
                ? 'Take New Prelims Test'
                : activeCategory === 'mains'
                  ? 'Take New Mains Exam'
                  : 'Start Daily AWP Session'}
            </span>
          </button>
        </div>

        {/* Heading (Retained exact style) */}
        <div>
          <h1 className="font-playfair text-2xl sm:text-3xl font-black text-[#F4F7FC] tracking-tight">
            My Examination History
          </h1>
          <p className="text-xs sm:text-sm text-[#A6B1C2] mt-1">
            Track your examination attempts, performance and answer-writing progress in one unified archive.
          </p>
        </div>

        {/* ================================================================= */}
        {/* LEVEL 1 NAVIGATION: EXACTLY THREE PRIMARY NAVIGATION BUTTONS      */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: 'prelims' as const, label: 'PRELIMS', icon: ClipboardCheck },
            { id: 'mains' as const, label: 'MAINS', icon: BookOpen },
            { id: 'awp' as const, label: 'DAILY MAINS ANSWER WRITING', icon: PenLine },
          ].map((btn) => {
            const Icon = btn.icon;
            const active = activeCategory === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => {
                  setActiveCategory(btn.id);
                  setHoveredTrendIndex(null);
                }}
                className={`h-12 px-4 rounded-xl flex items-center justify-center gap-2.5 text-xs font-extrabold tracking-wide transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#1677F8] border-[#3294FF] text-white shadow-sm'
                    : 'bg-[#172235] border-[#293A52] text-[#A6B1C2] hover:bg-[#1B293D] hover:text-[#F4F7FC]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{btn.label}</span>
              </button>
            );
          })}
        </div>

        {/* ================================================================= */}
        {/* LEVEL 2 NAVIGATION: PRELIMS (GS & CSAT) OR MAINS (9 PAPERS)       */}
        {/* ================================================================= */}
        {activeCategory === 'prelims' && (
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'gs' as const, label: 'GENERAL STUDIES (GS)' },
              { id: 'csat' as const, label: 'CSAT' },
            ].map((sub) => {
              const active = prelimsType === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    setPrelimsType(sub.id);
                    setHoveredTrendIndex(null);
                  }}
                  className={`h-10 px-4 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#1677F8] border-[#3294FF] text-white shadow-xs'
                      : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] hover:border-[#3294FF]/50'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        )}

        {activeCategory === 'mains' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {mainsPaperButtons.map(({ paper, shortLabel, realCount }) => {
              const active = selectedMainsPaperId === paper.id;
              return (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => {
                    setSelectedMainsPaperId(paper.id);
                    setHoveredTrendIndex(null);
                  }}
                  className={`h-10 px-3.5 rounded-xl flex items-center justify-between gap-2 text-xs font-bold transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#1677F8] border-[#3294FF] text-white shadow-xs'
                      : 'bg-[#141B26] border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] hover:border-[#3294FF]/50'
                  }`}
                >
                  <span className="truncate">{shortLabel}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0 ${
                      active ? 'bg-white/20 text-white' : 'bg-[#172235] text-[#778397]'
                    }`}
                  >
                    {realCount}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* ================================================================= */}
        {/* RETAINED 5 SUMMARY METRIC CARDS (Context-Aware, No Mixed Records) */}
        {/* ================================================================= */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {activeContext.cards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className={`p-4 rounded-2xl bg-[#172235] border border-[#293A52] ${
                  idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase text-[#778397]">
                    {card.label}
                  </span>
                  <Icon className={`w-4 h-4 ${card.accent}`} />
                </div>
                <span className={`text-xl sm:text-2xl font-black ${card.valColor}`}>
                  {card.value}
                </span>
              </div>
            );
          })}
        </div>

        {/* ================================================================= */}
        {/* RETAINED TWO CHARTS ROW (Context-Aware, Strictly Filtered)        */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#3294FF]" />
                <span>Performance Trend Chart</span>
              </h3>
              <span className="text-[10px] text-[#778397]">{activeContext.trendScaleLabel}</span>
            </div>
            {renderTrendSvg(activeContext.trendData, activeContext.emptyText)}
          </div>

          <div className="p-5 rounded-2xl bg-[#172235] border border-[#293A52] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#00B8C4]" />
                <span>{activeContext.subjectChartTitle}</span>
              </h3>
              <span className="text-[10px] text-[#778397]">{activeContext.subjectScaleLabel}</span>
            </div>

            {activeContext.subjectBars.length === 0 ? (
              <div className="h-44 flex flex-col items-center justify-center text-center px-4 text-xs text-[#778397]">
                <BarChart3 className="w-6 h-6 text-[#293A52] mb-2" />
                <span>Subject analytics will appear once you complete your first live attempt.</span>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
                {activeContext.subjectBars.map((item) => (
                  <div key={item.subject} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold text-[#F4F7FC] truncate">{item.subject}</span>
                      <span className="font-mono font-bold text-[#3294FF] shrink-0">
                        {item.percentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#141B26] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          item.percentage >= 70
                            ? 'bg-emerald-500'
                            : item.percentage >= 50
                              ? 'bg-[#1677F8]'
                              : 'bg-amber-500'
                        }`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {awpNotice && activeCategory === 'awp' && (
          <div className="rounded-xl border border-[#3294FF]/40 bg-[#1B3A70]/30 px-4 py-2.5 text-xs text-[#F4F7FC]">
            {awpNotice}
          </div>
        )}

        {/* ================================================================= */}
        {/* LEVEL 3 TABLE: PRELIMS (GS / CSAT)                                */}
        {/* ================================================================= */}
        {activeCategory === 'prelims' && (
          <div className="rounded-2xl bg-[#172235] border border-[#293A52] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#293A52] flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC]">
                {prelimsType === 'gs'
                  ? 'Recent GS Examination History'
                  : 'Recent CSAT Examination History'}
              </h3>
              <div className="flex items-center gap-3">
                {prelimsSampleAttempts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowSampleRows((v) => !v)}
                    className="text-[11px] font-semibold text-[#A6B1C2] hover:text-[#3294FF] transition cursor-pointer"
                  >
                    {showSampleRows
                      ? 'Hide Sample Prototype Rows'
                      : `Preview Sample Data (${prelimsSampleAttempts.length})`}
                  </button>
                )}
                <span className="text-[11px] text-[#778397]">
                  Showing {prelimsTableRows.length} Records
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#141B26] border-b border-[#293A52] text-[10px] uppercase tracking-wider text-[#778397]">
                    <th className="py-3 px-4 font-bold">Examination Name</th>
                    <th className="py-3 px-3 font-bold">Date</th>
                    <th className="py-3 px-3 font-bold">Time Taken</th>
                    <th className="py-3 px-3 font-bold text-center">Attempted</th>
                    <th className="py-3 px-3 font-bold text-center">Correct</th>
                    <th className="py-3 px-3 font-bold text-center">Wrong</th>
                    <th className="py-3 px-3 font-bold text-center">Unanswered</th>
                    <th className="py-3 px-3 font-bold text-right">Final Marks</th>
                    <th className="py-3 px-4 font-bold text-right">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#293A52]/70">
                  {prelimsTableRows.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-10 px-4 text-center text-xs text-[#778397]">
                        No completed {prelimsType === 'gs' ? 'General Studies (GS)' : 'CSAT'} attempts recorded yet. Start a simulated examination to view reports here.
                      </td>
                    </tr>
                  ) : (
                    prelimsTableRows.map((attempt) => (
                      <tr key={attempt.id} className="hover:bg-[#1B293D]/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#F4F7FC]">{attempt.examinationName}</div>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-[#778397]">
                            <span className="font-mono">{attempt.id}</span>
                            {attempt.isSamplePrototype && (
                              <span className="px-1.5 py-0.2 rounded bg-[#141B26] border border-[#293A52] text-[#A6B1C2]">
                                Sample · Excluded from Stats
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-[#A6B1C2] whitespace-nowrap">
                          {attempt.dateFormatted}
                        </td>
                        <td className="py-3.5 px-3 text-[#A6B1C2] whitespace-nowrap">
                          {attempt.timeTakenMinutes} mins
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-[#F4F7FC]">
                          {attempt.attempted}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono font-bold text-emerald-400">
                          {attempt.correct}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono font-bold text-rose-400">
                          {attempt.incorrect}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-[#778397]">
                          {attempt.unanswered}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-black text-[#3294FF] whitespace-nowrap">
                          {attempt.finalScore.toFixed(2)} / {attempt.maxMarks}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onViewReport(attempt)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] text-white text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Report</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* LEVEL 3 TABLE: MAINS (Selected Paper Only)                        */}
        {/* ================================================================= */}
        {activeCategory === 'mains' && (
          <div className="rounded-2xl bg-[#172235] border border-[#293A52] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#293A52] flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC]">
                Recent {activeMainsPaper.name} Examination History
              </h3>
              <div className="flex items-center gap-3">
                {mainsPaperSampleAttempts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowSampleRows((v) => !v)}
                    className="text-[11px] font-semibold text-[#A6B1C2] hover:text-[#3294FF] transition cursor-pointer"
                  >
                    {showSampleRows
                      ? 'Hide Sample Prototype Rows'
                      : `Preview Sample Data (${mainsPaperSampleAttempts.length})`}
                  </button>
                )}
                <span className="text-[11px] text-[#778397]">
                  Showing {mainsTableRows.length} Records
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#141B26] border-b border-[#293A52] text-[10px] uppercase tracking-wider text-[#778397]">
                    <th className="py-3 px-4 font-bold">Examination Name</th>
                    <th className="py-3 px-3 font-bold">Date</th>
                    <th className="py-3 px-3 font-bold">Time Taken</th>
                    <th className="py-3 px-3 font-bold text-center">Questions Configured</th>
                    <th className="py-3 px-3 font-bold text-center">Answers Uploaded</th>
                    <th className="py-3 px-3 font-bold text-center">Evaluated</th>
                    <th className="py-3 px-3 font-bold text-center">Pending Evaluation</th>
                    <th className="py-3 px-3 font-bold text-right">Marks Obtained</th>
                    <th className="py-3 px-4 font-bold text-right">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#293A52]/70">
                  {mainsTableRows.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-10 px-4 text-center text-xs text-[#778397]">
                        No completed {activeMainsPaper.name} examinations recorded yet. Enter the Mains examination schedule to attempt this paper.
                      </td>
                    </tr>
                  ) : (
                    mainsTableRows.map((attempt) => {
                      const states = Object.values(attempt.questionStates);
                      const evaluatedCount = states.filter(
                        (s) => s.evaluationStatus === 'evaluated'
                      ).length;
                      const pendingEvalCount = Math.max(
                        0,
                        attempt.answersUploadedCount - evaluatedCount
                      );

                      return (
                        <tr key={attempt.id} className="hover:bg-[#1B293D]/60 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-[#F4F7FC]">{attempt.paperName}</div>
                            <div className="flex items-center gap-2 mt-0.5 text-[10px] text-[#778397]">
                              <span className="font-mono">{attempt.id}</span>
                              {attempt.isSamplePrototype && (
                                <span className="px-1.5 py-0.2 rounded bg-[#141B26] border border-[#293A52] text-[#A6B1C2]">
                                  Sample · Excluded from Stats
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-[#A6B1C2] whitespace-nowrap">
                            {attempt.dateFormatted}
                          </td>
                          <td className="py-3.5 px-3 text-[#A6B1C2] whitespace-nowrap">
                            {attempt.timeTakenMinutes} mins
                          </td>
                          <td className="py-3.5 px-3 text-center font-mono text-[#F4F7FC]">
                            {attempt.questionsConfigured.length}
                          </td>
                          <td className="py-3.5 px-3 text-center font-mono font-bold text-emerald-400">
                            {attempt.answersUploadedCount}
                          </td>
                          <td className="py-3.5 px-3 text-center font-mono font-bold text-[#3294FF]">
                            {evaluatedCount}
                          </td>
                          <td className="py-3.5 px-3 text-center font-mono font-bold text-amber-400">
                            {pendingEvalCount}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono font-black text-[#3294FF] whitespace-nowrap">
                            {typeof attempt.finalMarks === 'number'
                              ? `${attempt.finalMarks.toFixed(1)} / ${attempt.maxMarks}`
                              : `— / ${attempt.maxMarks}`}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              {attempt.pendingUploadsCount > 0 && (
                                <button
                                  type="button"
                                  onClick={() => onOpenMainsAttempt(attempt, 'upload')}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#141B26] border border-[#293A52] px-2.5 py-1.5 text-[11px] font-bold text-amber-400 hover:border-amber-400 cursor-pointer"
                                  title="Upload missing handwritten answer sheets"
                                >
                                  <Upload className="w-3 h-3" />
                                  <span>Upload</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onOpenMainsAttempt(attempt, 'overview')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] text-white text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>View Report</span>
                              </button>
                              <button
                                type="button"
                                disabled={downloadingMainsId === attempt.id}
                                onClick={() => handleDownloadMainsReport(attempt)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#A6B1C2] hover:text-[#F4F7FC] text-[11px] font-bold cursor-pointer disabled:opacity-50"
                                title="Download Examination Summary PDF"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* LEVEL 3 TABLE: DAILY MAINS ANSWER WRITING                         */}
        {/* ================================================================= */}
        {activeCategory === 'awp' && (
          <div className="rounded-2xl bg-[#172235] border border-[#293A52] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#293A52] flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC]">
                Recent Daily Answer Writing History
              </h3>
              <div className="flex items-center gap-3">
                {awpSampleRecords.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowSampleRows((v) => !v)}
                    className="text-[11px] font-semibold text-[#A6B1C2] hover:text-[#3294FF] transition cursor-pointer"
                  >
                    {showSampleRows
                      ? 'Hide Sample Prototype Rows'
                      : `Preview Sample Data (${awpSampleRecords.length})`}
                  </button>
                )}
                <span className="text-[11px] text-[#778397]">
                  Showing {awpTableRows.length} Records
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#141B26] border-b border-[#293A52] text-[10px] uppercase tracking-wider text-[#778397]">
                    <th className="py-3 px-4 font-bold">Practice Name / Question</th>
                    <th className="py-3 px-3 font-bold">Subject</th>
                    <th className="py-3 px-3 font-bold">Date</th>
                    <th className="py-3 px-3 font-bold text-center">Word Limit</th>
                    <th className="py-3 px-3 font-bold text-center">Marks</th>
                    <th className="py-3 px-3 font-bold text-center">Writing Time</th>
                    <th className="py-3 px-3 font-bold">Upload Status</th>
                    <th className="py-3 px-3 font-bold">Evaluation Status</th>
                    <th className="py-3 px-3 font-bold text-right">Score</th>
                    <th className="py-3 px-4 font-bold text-right">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#293A52]/70">
                  {awpTableRows.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-10 px-4 text-center text-xs text-[#778397]">
                        No Daily Mains Answer Writing sessions recorded yet. Complete a timed practice session to track your writing progress here.
                      </td>
                    </tr>
                  ) : (
                    awpTableRows.map((rec) => (
                      <tr key={rec.id} className="hover:bg-[#1B293D]/60 transition-colors">
                        <td className="py-3.5 px-4 max-w-xs">
                          <div className="font-bold text-[#F4F7FC] line-clamp-2" title={rec.questionText}>
                            {rec.questionText}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-[#778397]">
                            <span className="font-mono">{rec.id}</span>
                            {rec.isSamplePrototype && (
                              <span className="px-1.5 py-0.2 rounded bg-[#141B26] border border-[#293A52] text-[#A6B1C2]">
                                Sample · Excluded from Stats
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 font-bold text-[#F4F7FC] whitespace-nowrap">
                          {rec.subjectLabel}
                        </td>
                        <td className="py-3.5 px-3 text-[#A6B1C2] whitespace-nowrap">
                          {rec.dateFormatted}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-[#F4F7FC]">
                          {rec.wordLimit}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-[#F4F7FC]">
                          {rec.maxMarks}
                        </td>
                        <td className="py-3.5 px-3 text-center text-[#A6B1C2] whitespace-nowrap">
                          {rec.scheduledWritingMinutes} mins
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              rec.uploadStatus === 'Uploaded'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            }`}
                          >
                            {rec.uploadStatus === 'Uploaded' ? 'Uploaded' : 'Pending Upload'}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              rec.evaluationStatus === 'Evaluated'
                                ? 'bg-[#1677F8]/15 text-[#3294FF] border border-[#1677F8]/30'
                                : 'bg-[#141B26] text-[#778397] border border-[#293A52]'
                            }`}
                          >
                            {rec.evaluationStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-black text-[#3294FF] whitespace-nowrap">
                          {typeof rec.suggestedMarks === 'number'
                            ? `${rec.suggestedMarks.toFixed(1)} / ${rec.maxMarks}`
                            : `— / ${rec.maxMarks}`}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {rec.uploadStatus === 'Upload Missed (Pending)' ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveAwpModalExamMode(false);
                                  setActiveAwpModalRecord(rec);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                              >
                                <Upload className="w-3 h-3" />
                                <span>Upload Pending Answer</span>
                              </button>
                            ) : rec.evaluationStatus === 'Evaluated' ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveAwpModalExamMode(false);
                                  setActiveAwpModalRecord(rec);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                                <span>View Evaluation</span>
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveAwpModalExamMode(true);
                                    setActiveAwpModalRecord(rec);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#293A52] bg-[#141B26] px-2.5 py-1.5 text-[11px] font-bold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                                >
                                  <FileText className="w-3 h-3" />
                                  <span>View Answer</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveAwpModalExamMode(false);
                                    setActiveAwpModalRecord(rec);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  <span>Evaluate Answer</span>
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              disabled={downloadingAwpId === rec.id}
                              onClick={() => handleDownloadAwpPdf(rec)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#293A52] bg-[#141B26] px-2.5 py-1.5 text-[11px] font-bold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer disabled:opacity-50"
                              title="Download PDF Report"
                            >
                              <Download className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Connected Evaluate Mains Answer Modal */}
      {activeAwpModalRecord && (
        <MainsExaminerModal
          open={true}
          examMode={activeAwpModalExamMode}
          lockInputs={true}
          onClose={() => setActiveAwpModalRecord(null)}
          initialPaperName={activeAwpModalRecord.subjectLabel}
          initialQuestion={activeAwpModalRecord.questionText}
          initialMaxMarks={activeAwpModalRecord.maxMarks}
          initialWordLimit={activeAwpModalRecord.wordLimit}
          initialEvaluationId={activeAwpModalRecord.evaluationId}
          initialAnswerText={activeAwpModalRecord.extractedText}
          initialFiles={(activeAwpModalRecord.files || []).map((f) => ({ ...f, base64Data: '' }))}
          autoLoadResult={activeAwpModalRecord.evaluationStatus === 'Evaluated'}
          onAnswerUploaded={(payload) => {
            const updated: DailyAwpRecord = {
              ...activeAwpModalRecord,
              uploadStatus: 'Uploaded',
              evaluationId: payload.evaluationId,
              extractedText: payload.answerText,
              files: payload.files.map((f) => ({
                fileName: f.fileName,
                mimeType: f.mimeType,
                previewUrl: f.previewUrl,
                sizeKb: f.sizeKb || 120,
              })),
              isSamplePrototype: false,
            };
            setActiveAwpModalRecord(updated);
            onUpdateAwpRecord(updated);
          }}
          onEvaluationCompleted={(payload) => {
            const updated: DailyAwpRecord = {
              ...activeAwpModalRecord,
              uploadStatus: 'Uploaded',
              evaluationStatus: 'Evaluated',
              evaluationId: payload.evaluationId,
              suggestedMarks: payload.suggestedMarks,
              isSamplePrototype: false,
            };
            setActiveAwpModalRecord(updated);
            onUpdateAwpRecord(updated);
          }}
        />
      )}

      <NotutorrWatermarkFooter text="Notutorr IAS Academy · Examination Analytics & History" />
    </div>
  );
};
