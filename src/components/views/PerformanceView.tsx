import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Layers,
  Flame,
  Check,
  Sparkles,
  TrendingUp,
  Target,
  ChevronDown,
} from 'lucide-react';

export const PerformanceView: React.FC = () => {
  const [timeFilter, setTimeFilter] = useState<'7d' | '30d' | '3m' | 'all'>('30d');
  const [hoveredPoint, setHoveredPoint] = useState<{ week: string; score: number } | null>(null);

  // Weekly data for minimal line chart
  const weeklyData = [
    { week: 'W1', score: 62 },
    { week: 'W2', score: 66 },
    { week: 'W3', score: 69 },
    { week: 'W4', score: 71 },
    { week: 'W5', score: 68 },
    { week: 'W6', score: 75 },
    { week: 'W7', score: 79 },
    { week: 'W8', score: 82.4 },
  ];

  // Subject performance list
  const subjects = [
    { name: 'Indian Polity & Governance', score: 84, status: 'Strong', color: 'bg-[#79B44B]' },
    { name: 'International Relations', score: 81, status: 'Strong', color: 'bg-[#79B44B]' },
    { name: 'Geography & Physical Systems', score: 78, status: 'Strong', color: 'bg-[#79B44B]' },
    { name: 'Environment & Ecology', score: 74, status: 'Average', color: 'bg-[#E18D30]' },
    { name: 'History (Modern & Ancient)', score: 69, status: 'Average', color: 'bg-[#E18D30]' },
    { name: 'Indian Economy & Banking', score: 61, status: 'Needs Focus', color: 'bg-[#A43B4C]' },
    { name: 'Art and Culture & Heritage', score: 59, status: 'Needs Focus', color: 'bg-[#A43B4C]' },
  ];

  // SVG Chart Dimensions
  const chartW = 500;
  const chartH = 160;
  const padX = 35;
  const padY = 20;

  const getX = (idx: number) => padX + (idx / (weeklyData.length - 1)) * (chartW - 2 * padX);
  const getY = (val: number) => {
    const min = 50;
    const max = 95;
    return chartH - padY - ((val - min) / (max - min)) * (chartH - 2 * padY);
  };

  const points = weeklyData.map((d, i) => `${getX(i)},${getY(d.score)}`);
  const linePath = `M ${points.join(' L ')}`;
  const areaPath = `${linePath} L ${getX(weeklyData.length - 1)},${chartH - padY} L ${getX(0)},${chartH - padY} Z`;

  return (
    <div className="w-full max-w-7xl mx-auto space-y-4 sm:space-y-5 select-text animate-in fade-in duration-200">
      {/* ============================================================== */}
      {/* 1. HEADER                                                      */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8EBF0] pb-3.5">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#191919] tracking-tight">
            Aspirants Performance
          </h1>
          <p className="text-xs text-[#858A91] mt-0.5 font-medium">
            Your UPSC preparation performance at a glance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* UPSC CSE 2027 Selector */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E7EFFC] border border-[#D0E1FD] text-[#257AF3] text-xs font-bold shadow-2xs">
            <span>UPSC CSE 2027</span>
          </div>

          {/* Time Filters */}
          <div className="flex items-center p-0.5 bg-[#FAFCFF] border border-[#E8EBF0] rounded-xl text-xs shadow-2xs">
            {[
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: '3m', label: '3 Months' },
              { id: 'all', label: 'All Time' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTimeFilter(t.id as any)}
                className={`px-3 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                  timeFilter === t.id
                    ? 'bg-[#257AF3] text-white shadow-xs'
                    : 'text-[#858A91] hover:text-[#191919]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. FOUR KPI CARDS (Single Horizontal Row)                      */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Performance Index */}
        <div className="bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-4.5 shadow-2xs hover:border-[#257AF3]/35 transition-all space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#858A91] uppercase tracking-wider">
              Performance Index
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#E7EFFC] text-[#257AF3] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-[#191919] font-mono leading-none">
              82.4%
            </div>
            <div className="w-full h-1.5 bg-[#F0F1F4] rounded-full overflow-hidden mt-2.5">
              <div className="w-[82.4%] h-full bg-[#257AF3] rounded-full" />
            </div>
            <span className="text-[10px] text-[#79B44B] font-bold mt-1.5 block">
              +5.8% vs last month
            </span>
          </div>
        </div>

        {/* Card 2: Accuracy */}
        <div className="bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-4.5 shadow-2xs hover:border-[#257AF3]/35 transition-all space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#858A91] uppercase tracking-wider">
              Accuracy
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#EFF6E9] text-[#79B44B] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-[#191919] font-mono leading-none">
              76.8%
            </div>
            <div className="w-full h-1.5 bg-[#F0F1F4] rounded-full overflow-hidden mt-2.5">
              <div className="w-[76.8%] h-full bg-[#79B44B] rounded-full" />
            </div>
            <span className="text-[10px] text-[#858A91] font-medium mt-1.5 block truncate">
              Across 1,420 questions
            </span>
          </div>
        </div>

        {/* Card 3: Tests Completed */}
        <div className="bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-4.5 shadow-2xs hover:border-[#257AF3]/35 transition-all space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#858A91] uppercase tracking-wider">
              Tests Completed
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#F0EBFC] text-[#7046DC] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-[#191919] font-mono leading-none">
              38
            </div>
            <div className="w-full h-1.5 bg-[#F0F1F4] rounded-full overflow-hidden mt-2.5">
              <div className="w-[76%] h-full bg-[#7046DC] rounded-full" />
            </div>
            <span className="text-[10px] text-[#257AF3] font-bold mt-1.5 block">
              18 Prelims • 20 Mains
            </span>
          </div>
        </div>

        {/* Card 4: Study Consistency */}
        <div className="bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-4.5 shadow-2xs hover:border-[#257AF3]/35 transition-all space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#858A91] uppercase tracking-wider">
              Study Consistency
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#FFF3E3] text-[#E18D30] flex items-center justify-center">
              <Flame className="w-4 h-4 fill-current" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-[#191919] font-mono leading-none">
              94.2%
            </div>
            <div className="w-full h-1.5 bg-[#F0F1F4] rounded-full overflow-hidden mt-2.5">
              <div className="w-[94.2%] h-full bg-[#E18D30] rounded-full" />
            </div>
            <span className="text-[10px] text-[#E18D30] font-bold mt-1.5 block">
              28-day active streak
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. MIDDLE SECTION (Two Cards Side-by-Side)                     */}
      {/* Left: Performance Trend | Right: Subject-wise Performance      */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4">
        {/* Left Card: Performance Trend (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-5 shadow-2xs space-y-2 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#191919]">
                Performance Trend
              </h2>
              <p className="text-[11px] text-[#858A91]">
                Weekly mock score progression
              </p>
            </div>
            <span className="text-[11px] font-bold text-[#79B44B] bg-[#EFF6E9] px-2 py-0.5 rounded-full border border-[#CDE5BA]">
              +20.4% Overall
            </span>
          </div>

          {/* Minimal Line Chart */}
          <div className="relative w-full aspect-[22/10] select-none pt-2">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#257AF3" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#257AF3" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Very Light Gridlines */}
              {[60, 75, 90].map((val) => {
                const y = getY(val);
                return (
                  <g key={val}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={chartW - padX}
                      y2={y}
                      stroke="#F0F1F4"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    <text
                      x={padX - 8}
                      y={y + 3}
                      textAnchor="end"
                      fill="#858A91"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {val}%
                    </text>
                  </g>
                );
              })}

              {/* Area Fill */}
              <path d={areaPath} fill="url(#trendGradient)" />

              {/* Smooth Line */}
              <path
                d={linePath}
                fill="none"
                stroke="#257AF3"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data Points */}
              {weeklyData.map((d, i) => {
                const cx = getX(i);
                const cy = getY(d.score);
                const isHovered = hoveredPoint?.week === d.week;
                return (
                  <g
                    key={d.week}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredPoint(d)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 5.5 : 3.5}
                      fill="#FFFFFF"
                      stroke="#257AF3"
                      strokeWidth={isHovered ? 2.5 : 2}
                      className="transition-all"
                    />
                    <text
                      x={cx}
                      y={chartH - padY + 14}
                      textAnchor="middle"
                      fill={isHovered ? '#257AF3' : '#858A91'}
                      fontSize="9.5"
                      fontWeight={isHovered ? 'bold' : 'normal'}
                    >
                      {d.week}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Hover Tooltip */}
            {hoveredPoint && (
              <div className="absolute top-1 right-2 bg-[#191919] text-white px-2.5 py-1 rounded-lg text-[10px] font-mono shadow-md animate-in fade-in">
                {hoveredPoint.week}: <strong>{hoveredPoint.score}%</strong>
              </div>
            )}
          </div>
        </div>

        {/* Right Card: Subject-wise Performance (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-5 shadow-2xs space-y-2 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#191919]">
                Subject-wise Performance
              </h2>
              <p className="text-[11px] text-[#858A91]">
                Mastery levels across core syllabus
              </p>
            </div>
            <span className="text-[11px] text-[#858A91] font-mono">
              7 Subjects
            </span>
          </div>

          <div className="space-y-2.5 pt-1">
            {subjects.map((sub) => (
              <div key={sub.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${sub.color}`} />
                    <span className="font-semibold text-[#191919] text-[11px] truncate max-w-[200px] sm:max-w-xs">
                      {sub.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#858A91] font-medium hidden sm:inline">
                      {sub.status}
                    </span>
                    <span className="font-mono font-bold text-[#191919] text-[11px]">
                      {sub.score}%
                    </span>
                  </div>
                </div>

                {/* Thin Smooth Progress Bar */}
                <div className="w-full h-1 bg-[#F0F1F4] rounded-full overflow-hidden">
                  <div
                    className={`h-full ${sub.color} rounded-full transition-all duration-500`}
                    style={{ width: `${sub.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. BOTTOM SECTION (Exactly Three Compact Cards in One Row)     */}
      {/* Test Analysis | Key Takeaway | How to Improve                  */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Bottom Card 1: Test Analysis */}
        <div className="bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-4.5 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-[#191919] uppercase tracking-wider">
              Test Analysis
            </h3>
            <span className="text-[10px] font-bold text-[#257AF3] bg-[#E7EFFC] px-2 py-0.5 rounded-full">
              Full Mocks
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-0.5">
            <div className="p-2.5 rounded-xl bg-[#FAFCFF] border border-[#E8EBF0]">
              <span className="text-[10px] text-[#858A91] block font-medium">Average Score</span>
              <strong className="text-sm font-black text-[#191919] font-mono mt-0.5 block">
                124.2 <span className="text-[10px] font-normal text-[#858A91]">/ 200</span>
              </strong>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFCFF] border border-[#E8EBF0]">
              <span className="text-[10px] text-[#858A91] block font-medium">Accuracy</span>
              <strong className="text-sm font-black text-[#79B44B] font-mono mt-0.5 block">
                76.8%
              </strong>
            </div>

            <div className="p-2.5 rounded-xl bg-[#EFF6E9] border border-[#CDE5BA]">
              <span className="text-[10px] text-[#79B44B] block font-bold">Correct Answers</span>
              <strong className="text-sm font-black text-emerald-900 font-mono mt-0.5 block">
                71.2%
              </strong>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FFEAEA] border border-[#F9D1D7]">
              <span className="text-[10px] text-[#A43B4C] block font-bold">Incorrect (-14.6m)</span>
              <strong className="text-sm font-black text-rose-900 font-mono mt-0.5 block">
                22.4%
              </strong>
            </div>
          </div>
        </div>

        {/* Bottom Card 2: Key Takeaway */}
        <div className="bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-4.5 shadow-2xs space-y-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#257AF3]" />
              <h3 className="text-xs font-extrabold text-[#191919] uppercase tracking-wider">
                Key Takeaway
              </h3>
            </div>
            <span className="text-[10px] font-bold text-[#7046DC] bg-[#F0EBFC] px-2 py-0.5 rounded-full">
              AI Insight
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#FAFCFF] border border-[#E8EBF0] my-auto">
            <p className="text-xs text-[#334155] leading-relaxed font-medium">
              Polity and Geography accuracy are well above cutoff levels. Reducing speculative guesses in Macroeconomics will push your aggregate mock score above 135+ marks.
            </p>
          </div>

          <div className="text-[10px] text-[#858A91] flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-[#79B44B]" />
            <span>On track for UPSC CSE 2027 Prelims standard</span>
          </div>
        </div>

        {/* Bottom Card 3: How to Improve */}
        <div className="bg-white rounded-2xl border border-[#E8EBF0] p-4 sm:p-4.5 shadow-2xs space-y-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-[#191919] uppercase tracking-wider">
              How to Improve
            </h3>
            <span className="text-[10px] font-bold text-[#E18D30] bg-[#FFF3E3] px-2 py-0.5 rounded-full">
              Top 3 Actions
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-[#334155]">
            <div className="flex items-start gap-2 p-1.5 rounded-lg bg-[#FAFCFF] border border-[#E8EBF0]/70">
              <div className="w-4 h-4 rounded-full bg-[#EFF6E9] text-[#79B44B] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
              <span className="text-[11px] font-medium leading-tight text-[#191919]">
                Revise Macroeconomics banking &amp; monetary policy tools.
              </span>
            </div>

            <div className="flex items-start gap-2 p-1.5 rounded-lg bg-[#FAFCFF] border border-[#E8EBF0]/70">
              <div className="w-4 h-4 rounded-full bg-[#EFF6E9] text-[#79B44B] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
              <span className="text-[11px] font-medium leading-tight text-[#191919]">
                Review Nagara and Dravida temple architecture styles.
              </span>
            </div>

            <div className="flex items-start gap-2 p-1.5 rounded-lg bg-[#FAFCFF] border border-[#E8EBF0]/70">
              <div className="w-4 h-4 rounded-full bg-[#EFF6E9] text-[#79B44B] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
              <span className="text-[11px] font-medium leading-tight text-[#191919]">
                Avoid 50:50 guesswork on Prelims GS Paper 1 questions.
              </span>
            </div>
          </div>

          <div className="text-[10px] text-[#858A91] text-right">
            Actionable weekly target
          </div>
        </div>
      </div>
    </div>
  );
};
