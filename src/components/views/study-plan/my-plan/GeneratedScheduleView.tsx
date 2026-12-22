import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Calendar,
  CalendarDays,
  Layers,
  PlusCircle,
  Edit3,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Trash2,
  Image as ImageIcon,
  Download,
  Lock,
} from 'lucide-react';
import { SavedStudyPlan, GeneratedScheduleDay, ScheduleCategory } from '../../../../types/myPlan';
import { adminService } from '../../../../services/adminService';
import { isPaidOrAdminUser } from '../../../../services/subscriptionService';
import { getTopicCardImageUrl } from '../../../../data/upsc10MonthPlan';

interface GeneratedScheduleViewProps {
  plan: SavedStudyPlan;
  isPreviewMode?: boolean;
  onAddPlanToSchedule?: () => void;
  onToggleDay: (dayId: string) => void;
  onToggleSubTask: (dayId: string, subTaskId: string) => void;
  onEditPlan?: () => void;
  onPauseOrResume?: () => void;
  onRescheduleMissed?: () => void;
  onDeletePlan?: () => void;
}

export const GeneratedScheduleView: React.FC<GeneratedScheduleViewProps> = ({
  plan,
  isPreviewMode = false,
  onAddPlanToSchedule,
  onToggleDay,
  onToggleSubTask,
  onEditPlan,
  onPauseOrResume,
  onRescheduleMissed,
  onDeletePlan,
}) => {
  const [viewTab, setViewTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [selectedMonth, setSelectedMonth] = useState<number>(1);
  const [dailyCardImages, setDailyCardImages] = useState<string[]>(
    () => adminService.getConfig().studyPlan?.dailyCardImages || []
  );
  const [showUpgradePrompt, setShowUpgradePrompt] = useState<boolean>(false);

  const isPaidUser = (() => {
    try {
      const raw = localStorage.getItem('notutorr_user_profile');
      const parsed = raw ? JSON.parse(raw) : null;
      return isPaidOrAdminUser(parsed?.planName);
    } catch {
      return isPaidOrAdminUser();
    }
  })();

  const handleDownload10MonthPdf = () => {
    if (!isPaidUser) {
      setShowUpgradePrompt(true);
      return;
    }
    const sp = adminService.getConfig().studyPlan;
    const url = sp?.notutorr10MonthPdfUrl || '/Notutorr_10_Month_UPSC_Plan.pdf';
    const filename = sp?.notutorr10MonthPdfName || 'Notutorr_10_Month_UPSC_Plan.pdf';
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  useEffect(() => {
    const syncImages = () => {
      setDailyCardImages(adminService.getConfig().studyPlan?.dailyCardImages || []);
    };
    window.addEventListener('notutorr:admin_updated', syncImages);
    return () => window.removeEventListener('notutorr:admin_updated', syncImages);
  }, []);

  const completedDays = plan.schedule.filter((d) => d.completed).length;
  const totalDays = plan.schedule.length;
  const pendingDays = totalDays - completedDays;
  const progressPct = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;

  const getCategoryStyle = (cat: ScheduleCategory) => {
    switch (cat) {
      case 'Prelims':
        return 'bg-[#1677F8]/15 text-[#3294FF] border-[#1677F8]/40';
      case 'Mains':
        return 'bg-purple-500/15 text-purple-300 border-purple-500/40';
      case 'Revision':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/40';
      case 'Essay':
        return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40';
      case 'Mock Test':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/40';
      case 'Buffer':
      default:
        return 'bg-[#12282B] text-[#00C4D0] border-[#008C95]/40';
    }
  };

  const renderDailyCard = (d: GeneratedScheduleDay) => {
    const cardImg =
      dailyCardImages.length > 0
        ? dailyCardImages[(d.dayNumber - 1) % dailyCardImages.length]
        : d.imageUrl || getTopicCardImageUrl(d.dayNumber, d.subject, d.category, d.chapterName);
    return (
    <div
      key={d.id}
      className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
        d.completed
          ? 'bg-[#101319]/70 border-[#293A52]/60 opacity-85'
          : 'bg-[#172235] border-[#293A52] hover:border-[#3294FF]/50'
      }`}
    >
      <div className="flex-1 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => onToggleDay(d.id)}
              className="mt-0.5 text-[#3294FF] hover:scale-110 transition-transform cursor-pointer shrink-0"
              title={d.completed ? 'Mark as Pending' : 'Mark Day Completed'}
            >
              {d.completed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <Circle className="w-5 h-5 text-[#778397]" />
              )}
            </button>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#F4F7FC]">Day {d.dayNumber}</span>
                <span className="text-[11px] font-mono text-[#778397]">{d.date}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getCategoryStyle(d.category)}`}>
                  {d.category}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    d.completed
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-[#101319] text-[#A6B1C2]'
                  }`}
                >
                  {d.completed ? 'Completed' : 'Pending'}
                </span>
              </div>
              <div className="text-xs font-semibold text-[#3294FF]">{d.subject}</div>
              <div className={`text-sm font-bold ${d.completed ? 'line-through text-[#778397]' : 'text-[#F4F7FC]'}`}>
                {d.chapterName}
              </div>
            </div>
          </div>
        </div>

        {/* Sub-tasks */}
        {d.subTasks.length > 0 && (
          <div className="mt-3 pt-3 border-t border-[#293A52]/70 grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-8">
            {d.subTasks.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onToggleSubTask(d.id, st.id)}
                className="flex items-center gap-2 text-left text-[11px] py-1 px-2 rounded-lg hover:bg-[#101319]/60 cursor-pointer"
              >
                {st.completed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                )}
                <span className={st.completed ? 'line-through text-[#64748B]' : 'text-[#A6B1C2]'}>
                  {st.label}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right-Side Square Image Block (Ads / Motivation from Admin Panel) */}
      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border border-[#293A52] bg-[#101319] overflow-hidden flex items-center justify-center shrink-0 self-end md:self-center">
        {cardImg ? (
          <img src={cardImg} alt={`Day ${d.dayNumber}`} className="w-full h-full object-cover" />
        ) : (
          <ImageIcon className="w-6 h-6 text-[#293A52]" />
        )}
      </div>
    </div>
    );
  };

  const weekDays = plan.schedule.filter((d) => d.weekNumber === selectedWeek);
  const monthDays = plan.schedule.filter((d) => d.monthNumber === selectedMonth);
  const totalMonths = Math.max(1, Math.ceil(totalDays / 30));

  return (
    <div className="space-y-5 text-[#F4F7FC]">
      {/* Header & Actions */}
      <div className="p-5 rounded-2xl bg-[#141B26] border border-[#293A52] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#3294FF]">
              {isPreviewMode ? 'Generated Schedule Preview' : 'Active Study Schedule'}
            </span>
            {!isPreviewMode && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  plan.status === 'active'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                }`}
              >
                {plan.status === 'active' ? 'Active' : 'Paused'}
              </span>
            )}
          </div>
          <h2 className="text-lg font-bold text-[#F4F7FC] mt-0.5">{plan.name}</h2>
          <p className="text-xs text-[#A6B1C2] mt-0.5">
            {plan.startDate} → {plan.endDate} · Components: {plan.examComponents.join(', ')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {plan.type === 'notutorr-10-month' && (!plan.examId || plan.examId === 'UPSC') && (
            <button
              type="button"
              onClick={handleDownload10MonthPdf}
              className={`px-3.5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer ${
                isPaidUser
                  ? 'bg-emerald-600 hover:bg-emerald-500'
                  : 'bg-amber-600 hover:bg-amber-500'
              }`}
            >
              {isPaidUser ? <Download className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>Download Plan (PDF)</span>
            </button>
          )}
          {isPreviewMode && onAddPlanToSchedule ? (
            <button
              type="button"
              onClick={onAddPlanToSchedule}
              className="px-5 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold flex items-center gap-2 shadow-md cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Update My Schedule</span>
            </button>
          ) : (
            <>
              {onEditPlan && (
                <button
                  type="button"
                  onClick={onEditPlan}
                  className="px-3 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Plan</span>
                </button>
              )}
              {onPauseOrResume && (
                <button
                  type="button"
                  onClick={onPauseOrResume}
                  className="px-3 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-amber-300 hover:bg-[#1B293D] flex items-center gap-1.5 cursor-pointer"
                >
                  {plan.status === 'active' ? (
                    <>
                      <PauseCircle className="w-3.5 h-3.5" />
                      <span>Pause Plan</span>
                    </>
                  ) : (
                    <>
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>Resume Plan</span>
                    </>
                  )}
                </button>
              )}
              {onRescheduleMissed && (
                <button
                  type="button"
                  onClick={onRescheduleMissed}
                  className="px-3 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#00C4D0] hover:bg-[#1B293D] flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reschedule Missed Tasks</span>
                </button>
              )}
              {onDeletePlan && (
                <button
                  type="button"
                  onClick={onDeletePlan}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Top 5 Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-[#141B26] border border-[#293A52]">
          <span className="text-[10px] uppercase font-bold text-[#778397] block">Total Study Days</span>
          <span className="text-xl font-black text-[#F4F7FC] mt-1 block">{totalDays}</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#141B26] border border-[#293A52]">
          <span className="text-[10px] uppercase font-bold text-[#778397] block">Total Weeks</span>
          <span className="text-xl font-black text-[#3294FF] mt-1 block">{plan.totalWeeks}</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#141B26] border border-[#293A52]">
          <span className="text-[10px] uppercase font-bold text-[#778397] block">Completed Tasks</span>
          <span className="text-xl font-black text-emerald-400 mt-1 block">{completedDays}</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#141B26] border border-[#293A52]">
          <span className="text-[10px] uppercase font-bold text-[#778397] block">Pending Tasks</span>
          <span className="text-xl font-black text-amber-300 mt-1 block">{pendingDays}</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#141B26] border border-[#293A52] col-span-2 sm:col-span-1">
          <span className="text-[10px] uppercase font-bold text-[#778397] block">Overall Progress</span>
          <span className="text-xl font-black text-[#00C4D0] mt-1 block">{progressPct}%</span>
        </div>
      </div>

      {/* 3 View Tabs: Daily | Weekly | Monthly */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-[#141B26] border border-[#293A52] gap-1">
          <button
            type="button"
            onClick={() => setViewTab('daily')}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              viewTab === 'daily' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Daily View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewTab('weekly')}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              viewTab === 'weekly' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Weekly View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewTab('monthly')}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              viewTab === 'monthly' ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Monthly View</span>
          </button>
        </div>

      {showUpgradePrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#141B26] border border-[#293A52] p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#F4F7FC]">Upgrade Plan to Download PDF</h3>
                <p className="text-xs text-[#A6B1C2] mt-0.5">
                  Free users can view all daily plans online. Upgrade to any Paid Plan to download the 10-Month Detailed UPSC Plan PDF.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowUpgradePrompt(false)}
                className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-white cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUpgradePrompt(false);
                  window.dispatchEvent(new CustomEvent('notutorr:open_upgrade_plan'));
                }}
                className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold cursor-pointer"
              >
                Upgrade Plan
              </button>
            </div>
          </div>
        </div>
      )}

        {viewTab === 'weekly' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#A6B1C2]">Week:</span>
            <select
              value={selectedWeek}
              onChange={(e) => setSelectedWeek(Number(e.target.value))}
              className="px-3 py-1.5 rounded-xl bg-[#141B26] border border-[#293A52] text-xs font-semibold text-[#F4F7FC]"
            >
              {Array.from({ length: plan.totalWeeks }, (_, i) => i + 1).map((w) => (
                <option key={w} value={w}>
                  Week {w}
                </option>
              ))}
            </select>
          </div>
        )}

        {viewTab === 'monthly' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#A6B1C2]">Month:</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="px-3 py-1.5 rounded-xl bg-[#141B26] border border-[#293A52] text-xs font-semibold text-[#F4F7FC]"
            >
              {Array.from({ length: totalMonths }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  Month {m}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {viewTab === 'daily' && (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
          {plan.schedule.slice(0, 60).map(renderDailyCard)}
          {plan.schedule.length > 60 && (
            <div className="text-center text-xs text-[#778397] py-2">
              Showing first 60 days — use Weekly View or Monthly View to browse all {totalDays} days.
            </div>
          )}
        </div>
      )}

      {viewTab === 'weekly' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {weekDays.map((d) => (
            <div
              key={d.id}
              className="p-4 rounded-2xl bg-[#172235] border border-[#293A52] flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#3294FF]">Day {d.dayNumber}</span>
                  <span className="text-[10px] font-mono text-[#778397]">{d.date}</span>
                </div>
                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getCategoryStyle(d.category)}`}>
                  {d.category}
                </span>
                <div className="text-xs font-semibold text-[#A6B1C2]">{d.subject}</div>
                <div className="text-xs font-bold text-[#F4F7FC]">{d.chapterName}</div>
              </div>
              <button
                type="button"
                onClick={() => onToggleDay(d.id)}
                className={`w-full py-1.5 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                  d.completed
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-[#101319] text-[#A6B1C2] border-[#293A52] hover:text-white'
                }`}
              >
                {d.completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                <span>{d.completed ? 'Completed' : 'Mark Complete'}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {viewTab === 'monthly' && (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
          {monthDays.map(renderDailyCard)}
        </div>
      )}
    </div>
  );
};
