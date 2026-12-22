import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Compass,
  Sparkles,
  CheckCircle2,
  Clock,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Trash2,
  Edit3,
  History,
  ArrowRight,
  Calendar,
  Download,
  Lock,
} from 'lucide-react';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { StudyPlanPageHeader } from './StudyPlanPageHeader';
import { CustomPlanWizard } from './my-plan/CustomPlanWizard';
import { GeneratedScheduleView } from './my-plan/GeneratedScheduleView';
import { ActivationModal } from './my-plan/ActivationModal';
import {
  CustomPlanDraft,
  SavedStudyPlan,
  PlanReminderSettings,
} from '../../../types/myPlan';
import {
  myPlanStorage,
  generateScheduleFromDraft,
  buildNotutorr10MonthDraft,
  addDaysIso,
  MY_PLAN_UPDATED_EVENT,
} from '../../../services/myPlanStorage';
import { adminService } from '../../../services/adminService';
import { isPaidOrAdminUser } from '../../../services/subscriptionService';
import { useExam } from '../../../context/ExamContext';
import { EXAM_WORKSPACES, isCoreStateExam } from '../../../types/examination';
import { buildExam10MonthDraft } from '../../../data/examStudyCatalog';

interface MyPlanViewProps {
  onBack: () => void;
}

type MyPlanScreen = 'dashboard' | 'wizard' | 'schedule-preview' | 'active-schedule';

export const MyPlanView: React.FC<MyPlanViewProps> = ({ onBack }) => {
  const { activeExam, activeMeta } = useExam();
  const [screen, setScreen] = useState<MyPlanScreen>('dashboard');
  const [allPlans, setAllPlans] = useState<SavedStudyPlan[]>(() => myPlanStorage.getAllPlans(activeExam));
  const [activePlan, setActivePlan] = useState<SavedStudyPlan | null>(() => myPlanStorage.getActivePlan(activeExam));
  const [previewPlan, setPreviewPlan] = useState<SavedStudyPlan | null>(null);
  const [wizardDraft, setWizardDraft] = useState<CustomPlanDraft | undefined>(undefined);
  const [isActivationModalOpen, setIsActivationModalOpen] = useState(false);
  const [showPreviousPlans, setShowPreviousPlans] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const checkIsPaidUser = (): boolean => {
    try {
      const raw = localStorage.getItem('notutorr_user_profile');
      const parsed = raw ? JSON.parse(raw) : null;
      return isPaidOrAdminUser(parsed?.planName);
    } catch {
      return isPaidOrAdminUser();
    }
  };
  const [isPaidUser, setIsPaidUser] = useState<boolean>(checkIsPaidUser);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState<boolean>(false);

  useEffect(() => {
    const refreshPaid = () => setIsPaidUser(checkIsPaidUser());
    window.addEventListener('storage', refreshPaid);
    window.addEventListener('notutorr:admin_updated', refreshPaid);
    return () => {
      window.removeEventListener('storage', refreshPaid);
      window.removeEventListener('notutorr:admin_updated', refreshPaid);
    };
  }, []);

  const resolve10MonthCfg = () => {
    const sp = adminService.getConfig().studyPlan;
    if (isCoreStateExam(activeExam)) {
      const bp = sp?.examBlueprints?.[activeExam];
      const fallbackDraft = buildExam10MonthDraft(activeExam)!;
      return {
        draft: bp?.notutorr10MonthDraft || fallbackDraft,
        description:
          bp?.notutorr10MonthDescription ||
          `Follow our structured 10-month (300-day) ${EXAM_WORKSPACES[activeExam].name} strategy covering Screening/Prelims, Mains papers, state-specific modules, and mock tests.`,
      };
    }
    return {
      draft: sp?.notutorr10MonthDraft || buildNotutorr10MonthDraft(),
      description:
        sp?.notutorr10MonthDescription ||
        'Follow our structured 10-month (300-day) UPSC CSE preparation strategy with weekly revisions, mock tests, and Prelims + Mains integration.',
      pdfUrl: sp?.notutorr10MonthPdfUrl || '/Notutorr_10_Month_UPSC_Plan.pdf',
      pdfName: sp?.notutorr10MonthPdfName || 'Notutorr_10_Month_UPSC_Plan.pdf',
    };
  };

  const handleDownload10MonthPdf = () => {
    if (!isPaidUser) {
      setShowUpgradePrompt(true);
      return;
    }
    const url = admin10MonthCfg.pdfUrl || '/Notutorr_10_Month_UPSC_Plan.pdf';
    const filename = admin10MonthCfg.pdfName || 'Notutorr_10_Month_UPSC_Plan.pdf';
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const [admin10MonthCfg, setAdmin10MonthCfg] = useState(resolve10MonthCfg);

  useEffect(() => {
    setAdmin10MonthCfg(resolve10MonthCfg());
    setAllPlans(myPlanStorage.getAllPlans(activeExam));
    setActivePlan(myPlanStorage.getActivePlan(activeExam));
    setPreviewPlan(null);
    setScreen('dashboard');
    setShowPreviousPlans(false);
  }, [activeExam]);

  useEffect(() => {
    const syncAdmin = () => {
      setAdmin10MonthCfg(resolve10MonthCfg());
    };
    window.addEventListener('notutorr:admin_updated', syncAdmin);
    return () => window.removeEventListener('notutorr:admin_updated', syncAdmin);
  }, [activeExam]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  useEffect(() => {
    const sync = () => {
      setAllPlans(myPlanStorage.getAllPlans(activeExam));
      setActivePlan(myPlanStorage.getActivePlan(activeExam));
    };
    window.addEventListener(MY_PLAN_UPDATED_EVENT, sync);
    return () => window.removeEventListener(MY_PLAN_UPDATED_EVENT, sync);
  }, [activeExam]);

  const handleGenerateFromDraft = (
    draft: CustomPlanDraft,
    planType: 'custom' | 'notutorr-10-month' = 'custom'
  ) => {
    const targetExamId = draft.examId || activeExam;
    const scopedDraft: CustomPlanDraft = { ...draft, examId: targetExamId };
    const schedule = generateScheduleFromDraft(scopedDraft);
    const totalWeeks = Math.ceil(scopedDraft.totalDays / 7);
    const endDate = addDaysIso(scopedDraft.startDate, Math.max(1, scopedDraft.totalDays) - 1);
    const generated: SavedStudyPlan = {
      id: `plan-${Date.now()}`,
      examId: targetExamId,
      isCombinedPlan: scopedDraft.isCombinedPlan,
      combinedPair: scopedDraft.combinedPair,
      type: planType,
      name: scopedDraft.name,
      status: 'active',
      totalDays: draft.totalDays,
      totalWeeks,
      startDate: draft.startDate,
      endDate,
      subjects: draft.subjects,
      examComponents: draft.examComponents,
      schedule,
      reminders: {
        enabled: true,
        time: '07:00',
        desktopNotification: true,
        inAppBanner: true,
        soundAlert: false,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setPreviewPlan(generated);
    setScreen('schedule-preview');
  };

  const handleConfirmActivate = (reminders: PlanReminderSettings) => {
    if (!previewPlan) return;
    const activated = myPlanStorage.activateNewPlan({ ...previewPlan, reminders });
    setActivePlan(activated);
    setPreviewPlan(null);
    setIsActivationModalOpen(false);
    setScreen('active-schedule');
    showToast(`"${activated.name}" activated and added to Today's Plan!`);
  };

  const handleEditActivePlan = () => {
    if (!activePlan) return;
    setWizardDraft({
      examId: activePlan.examId || activeExam,
      isCombinedPlan: activePlan.isCombinedPlan,
      combinedPair: activePlan.combinedPair,
      name: activePlan.name,
      totalDays: activePlan.totalDays,
      startDate: activePlan.startDate,
      subjects: activePlan.subjects,
      examComponents: activePlan.examComponents,
    });
    setScreen('wizard');
  };

  const handleRescheduleMissed = (planId: string) => {
    const { movedCount } = myPlanStorage.rescheduleMissedTasks(planId);
    showToast(
      movedCount > 0
        ? `Redistributed ${movedCount} missed day(s) across remaining days!`
        : 'No missed past-due tasks found — you are right on track!'
    );
  };

  const previousPlans = allPlans.filter((p) => p.id !== activePlan?.id);

  // Active plan stats
  const completedCount = activePlan ? activePlan.schedule.filter((d) => d.completed).length : 0;
  const totalCount = activePlan ? activePlan.schedule.length : 0;
  const remainingCount = totalCount - completedCount;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in duration-200 text-[#F4F7FC]">
      {/* Top Navigation */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            if (screen !== 'dashboard') {
              setScreen('dashboard');
            } else {
              onBack();
            }
          }}
          className="group flex items-center gap-2 px-4 py-2 rounded-full bg-[#172235] border border-[#293A52] text-xs font-bold text-[#F4F7FC] hover:text-[#3294FF] hover:border-[#3294FF]/60 shadow-2xs transition-all cursor-pointer active:scale-95"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>{screen === 'dashboard' ? 'Back to Study Plan' : 'Back to Notutorr Plan Dashboard'}</span>
        </button>

        <div className="flex items-center gap-2">
          {previousPlans.length > 0 && screen === 'dashboard' && (
            <button
              type="button"
              onClick={() => setShowPreviousPlans(!showPreviousPlans)}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#172235] text-[#A6B1C2] hover:text-[#F4F7FC] border border-[#293A52] flex items-center gap-1.5 cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              <span>Previous Plans ({previousPlans.length})</span>
            </button>
          )}
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#12282B] text-[#00C4D0] border border-[#008C95]/40">
            {activeMeta.code} Study Plan Workspace
          </span>
        </div>
      </div>

      {/* Module Title Card (Managed from Study Plan Admin Panel) */}
      <StudyPlanPageHeader
        pageKey="my-plan"
        icon={<CalendarDays className="w-6 h-6" />}
        iconBgClass="bg-emerald-100 text-emerald-600"
      />

      {/* SCREEN 1: MY PLAN MAIN DASHBOARD */}
      {screen === 'dashboard' && (
        <div className="space-y-6">
          {/* Existing Active / Paused Plan Overview */}
          {activePlan && (
            <div className="p-6 rounded-2xl bg-[#141B26] border border-[#293A52] shadow-lg space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#293A52]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#3294FF]">
                      Current Plan
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        activePlan.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {activePlan.status === 'active' ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#F4F7FC] mt-1">{activePlan.name}</h2>
                  <p className="text-xs text-[#A6B1C2] mt-0.5">
                    {activePlan.startDate} to {activePlan.endDate} · {activePlan.totalDays} Days ({activePlan.totalWeeks} Weeks)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setScreen('active-schedule')}
                    className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Open Full Schedule</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {activePlan.type === 'notutorr-10-month' && !isCoreStateExam(activeExam) && (
                    <button
                      type="button"
                      onClick={handleDownload10MonthPdf}
                      className={`px-3.5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        isPaidUser
                          ? 'bg-emerald-600 hover:bg-emerald-500'
                          : 'bg-amber-600 hover:bg-amber-500'
                      }`}
                    >
                      {isPaidUser ? <Download className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                      <span>Download Plan</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleEditActivePlan}
                    className="px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      activePlan.status === 'active'
                        ? myPlanStorage.pausePlan(activePlan.id)
                        : myPlanStorage.resumePlan(activePlan.id)
                    }
                    className="px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-amber-300 hover:bg-[#1B293D] flex items-center gap-1.5 cursor-pointer"
                  >
                    {activePlan.status === 'active' ? (
                      <>
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>Resume</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRescheduleMissed(activePlan.id)}
                    className="px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#00C4D0] hover:bg-[#1B293D] flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reschedule Missed</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      myPlanStorage.deletePlan(activePlan.id);
                      showToast('Plan deleted.');
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {/* Active Plan Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52]">
                  <span className="text-[10px] font-bold uppercase text-[#778397] block">Total Preparation</span>
                  <span className="text-lg font-black text-[#F4F7FC]">{activePlan.totalDays} Days</span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52]">
                  <span className="text-[10px] font-bold uppercase text-[#778397] block">Overall Completion</span>
                  <span className="text-lg font-black text-[#3294FF]">{completionPct}%</span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52]">
                  <span className="text-[10px] font-bold uppercase text-[#778397] block">Completed Chapters</span>
                  <span className="text-lg font-black text-emerald-400">{completedCount}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52]">
                  <span className="text-[10px] font-bold uppercase text-[#778397] block">Remaining Chapters</span>
                  <span className="text-lg font-black text-amber-300">{remainingCount}</span>
                </div>
              </div>
            </div>
          )}

          {/* Previous Plans Drawer */}
          {showPreviousPlans && previousPlans.length > 0 && (
            <div className="p-5 rounded-2xl bg-[#141B26] border border-[#293A52] space-y-3">
              <h3 className="text-sm font-bold text-[#F4F7FC]">Previous & Archived Plans</h3>
              <div className="space-y-2">
                {previousPlans.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl bg-[#101319] border border-[#293A52] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#F4F7FC]">{p.name}</div>
                      <div className="text-[11px] text-[#778397]">
                        {p.startDate} → {p.endDate} · {p.totalDays} Days
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          myPlanStorage.switchPlan(p.id);
                          showToast(`Switched active plan to "${p.name}".`);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#1677F8] text-white text-xs font-semibold cursor-pointer"
                      >
                        Switch to Plan
                      </button>
                      <button
                        type="button"
                        onClick={() => myPlanStorage.deletePlan(p.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 text-rose-300 text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TWO PROMINENT PLAN SELECTION CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Option 1: Create Custom Plan */}
            <div className="p-6 rounded-2xl bg-[#141B26] border border-[#293A52] hover:border-[#1677F8]/60 transition-all flex flex-col justify-between space-y-5 shadow-lg">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#1677F8]/15 text-[#3294FF] border border-[#1677F8]/30 flex items-center justify-center">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#3294FF]">
                    Option 1 · Personalized
                  </span>
                  <h3 className="text-lg font-bold text-[#F4F7FC] mt-0.5">Create Custom Plan</h3>
                  <p className="text-xs text-[#A6B1C2] mt-1 leading-relaxed">
                    Build your own preparation strategy. Choose your exact duration, subjects, chapters, priority levels, and Prelims/Mains components.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setWizardDraft(undefined);
                  setScreen('wizard');
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Create Custom Plan</span>
              </button>
            </div>

            {/* Option 2: Notutorr 10-Month Plan */}
            <div className="p-6 rounded-2xl bg-[#141B26] border border-[#293A52] hover:border-[#008C95]/70 transition-all flex flex-col justify-between space-y-5 shadow-lg">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#12282B] text-[#00C4D0] border border-[#008C95]/40 flex items-center justify-center">
                  <Compass className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#00C4D0]">
                    Option 2 · Recommended
                  </span>
                  <h3 className="text-lg font-bold text-[#F4F7FC] mt-0.5">
                    {admin10MonthCfg.draft.name || 'Notutorr 10-Month Plan'}
                  </h3>
                  <p className="text-xs text-[#A6B1C2] mt-1 leading-relaxed">
                    {admin10MonthCfg.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => handleGenerateFromDraft(admin10MonthCfg.draft, 'notutorr-10-month')}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Clock className="w-4 h-4 text-[#00C4D0]" />
                  <span>Explore 10-Month Plan</span>
                </button>
                {!isCoreStateExam(activeExam) && (
                  <button
                    type="button"
                    onClick={handleDownload10MonthPdf}
                    className={`py-2.5 px-4 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm ${
                      isPaidUser
                        ? 'bg-[#008C95] hover:bg-[#00A6B2]'
                        : 'bg-amber-600 hover:bg-amber-500'
                    }`}
                  >
                    {isPaidUser ? <Download className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    <span>Download Plan</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 2: CUSTOM PLAN 5-STEP WIZARD */}
      {screen === 'wizard' && (
        <CustomPlanWizard
          examId={activeExam}
          initialDraft={wizardDraft}
          onCancel={() => setScreen('dashboard')}
          onGenerateSchedule={(draft) => handleGenerateFromDraft(draft, 'custom')}
        />
      )}

      {/* SCREEN 3: GENERATED SCHEDULE PREVIEW */}
      {screen === 'schedule-preview' && previewPlan && (
        <GeneratedScheduleView
          plan={previewPlan}
          isPreviewMode={true}
          onAddPlanToSchedule={() => setIsActivationModalOpen(true)}
          onToggleDay={(dayId) => {
            setPreviewPlan({
              ...previewPlan,
              schedule: previewPlan.schedule.map((d) =>
                d.id === dayId ? { ...d, completed: !d.completed, status: !d.completed ? 'Completed' : 'Pending' } : d
              ),
            });
          }}
          onToggleSubTask={(dayId, subId) => {
            setPreviewPlan({
              ...previewPlan,
              schedule: previewPlan.schedule.map((d) =>
                d.id === dayId
                  ? {
                      ...d,
                      subTasks: d.subTasks.map((st) =>
                        st.id === subId ? { ...st, completed: !st.completed } : st
                      ),
                    }
                  : d
              ),
            });
          }}
        />
      )}

      {/* SCREEN 4: ACTIVE SCHEDULE MANAGEMENT */}
      {screen === 'active-schedule' && activePlan && (
        <GeneratedScheduleView
          plan={activePlan}
          isPreviewMode={false}
          onToggleDay={(dayId) => myPlanStorage.toggleDayCompleted(activePlan.id, dayId)}
          onToggleSubTask={(dayId, subId) => myPlanStorage.toggleSubTask(activePlan.id, dayId, subId)}
          onEditPlan={handleEditActivePlan}
          onPauseOrResume={() =>
            activePlan.status === 'active'
              ? myPlanStorage.pausePlan(activePlan.id)
              : myPlanStorage.resumePlan(activePlan.id)
          }
          onRescheduleMissed={() => handleRescheduleMissed(activePlan.id)}
          onDeletePlan={() => {
            myPlanStorage.deletePlan(activePlan.id);
            setScreen('dashboard');
            showToast('Study plan deleted.');
          }}
        />
      )}

      {/* Activation & Daily Reminders Confirmation Modal */}
      <ActivationModal
        isOpen={isActivationModalOpen}
        planName={previewPlan?.name || 'Study Plan'}
        onClose={() => setIsActivationModalOpen(false)}
        onConfirmActivate={handleConfirmActivate}
      />

      {/* Upgrade Prompt Modal for Free Users */}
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

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#172235] border border-[#293A52] text-[#F4F7FC] text-xs font-semibold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · Personalized My Plan & Schedule Engine"
      />
    </div>
  );
};
