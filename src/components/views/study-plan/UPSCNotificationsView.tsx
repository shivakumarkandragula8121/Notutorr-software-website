import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bell } from 'lucide-react';
import { UPSCNotificationsSection } from './UPSCNotificationsSection';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { StudyPlanPageHeader } from './StudyPlanPageHeader';
import { useExam } from '../../../context/ExamContext';
import { isCoreStateExam } from '../../../types/examination';
import { EXAM_SYLLABUS_CATALOGS } from '../../../data/examStudyCatalog';
import { adminService } from '../../../services/adminService';

interface UPSCNotificationsViewProps {
  onBack: () => void;
}

export const UPSCNotificationsView: React.FC<UPSCNotificationsViewProps> = ({ onBack }) => {
  const { activeExam } = useExam();
  const [adminBlueprint, setAdminBlueprint] = useState(() =>
    isCoreStateExam(activeExam)
      ? adminService.getConfig().studyPlan?.examBlueprints?.[activeExam]
      : undefined
  );

  useEffect(() => {
    const sync = () => {
      if (isCoreStateExam(activeExam)) {
        setAdminBlueprint(adminService.getConfig().studyPlan?.examBlueprints?.[activeExam]);
      } else {
        setAdminBlueprint(undefined);
      }
    };
    sync();
    window.addEventListener('notutorr:admin_updated', sync);
    return () => window.removeEventListener('notutorr:admin_updated', sync);
  }, [activeExam]);

  if (isCoreStateExam(activeExam)) {
    const catalog = EXAM_SYLLABUS_CATALOGS[activeExam];
    const items =
      adminBlueprint?.notifications && adminBlueprint.notifications.length > 0
        ? adminBlueprint.notifications
        : catalog.notificationsSeed;
    return (
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col select-none animate-in fade-in duration-200 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <button
            type="button"
            onClick={onBack}
            className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E8E5DF] text-xs font-bold text-slate-700 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/50 shadow-2xs transition-all cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Study Plan</span>
          </button>

          <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5" />
            <span>{catalog.examTitle} Notifications</span>
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {catalog.examTitle} — Official Notifications &amp; Circulars
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Official exam schedules, screening/mains alerts, and commission updates published by Notutorr Admin.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {items.map((n: any) => (
            <div
              key={n.id}
              className="bg-white rounded-2xl border border-[#E8E5DF] p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {n.stage || 'Official Notice'}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {n.date || n.releasedDate || 'Latest'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{n.title || n.examTitle}</h3>
                <p className="text-xs text-slate-600">{n.summary || n.description}</p>
              </div>
              {n.pdfUrl && (
                <a
                  href={n.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#1677F8] text-white text-xs font-bold shrink-0"
                >
                  Open PDF
                </a>
              )}
            </div>
          ))}
        </div>

        <NotutorrWatermarkFooter
          className="mt-6"
          text={`Notutorr Academy · ${catalog.examTitle} Official Notifications`}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col select-none animate-in fade-in duration-200 space-y-5">
      {/* Top Navigation & Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <button
          type="button"
          onClick={onBack}
          className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E8E5DF] text-xs font-bold text-slate-700 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/50 shadow-2xs transition-all cursor-pointer active:scale-95"
          title="Return to Study Plan Landing Page"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Study Plan</span>
        </button>

        <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1.5">
          <Bell className="w-3.5 h-3.5" />
          <span>Official Circulars</span>
        </span>
      </div>

      {/* Module Title Card (Managed from Study Plan Admin Panel) */}
      <StudyPlanPageHeader
        pageKey="upsc-notifications"
        icon={<Bell className="w-6 h-6" />}
        iconBgClass="bg-rose-100 text-rose-600"
      />

      {/* Notifications Table Content */}
      <div className="flex-1 w-full">
        <UPSCNotificationsSection />
      </div>

      {/* NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · UPSC Official Notifications & Circulars"
      />
    </div>
  );
};
