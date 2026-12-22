import React, { useState, useEffect } from 'react';
import { ArrowLeft, Lightbulb, Compass, Briefcase, Clock } from 'lucide-react';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { StudyPlanPageHeader } from './StudyPlanPageHeader';
import { adminService, DEFAULT_ADMIN_CONFIG } from '../../../services/adminService';
import { RichTextDisplay } from '../../admin/components/AdminRichTextEditor';
import { StudyPlanStrategyConfig } from '../../../types/admin';
import { useExam } from '../../../context/ExamContext';
import { isCoreStateExam } from '../../../types/examination';
import { EXAM_SYLLABUS_CATALOGS } from '../../../data/examStudyCatalog';

interface UPSCStrategyViewProps {
  onBack: () => void;
}

type StrategyTab = 'notutorrStudent' | 'workingProfessional' | 'fullTimeAspirant';

export const UPSCStrategyView: React.FC<UPSCStrategyViewProps> = ({ onBack }) => {
  const { activeExam } = useExam();
  const getStrategyData = (): StudyPlanStrategyConfig => {
    const raw = adminService.getConfig().studyPlan?.strategy;
    const fallback = DEFAULT_ADMIN_CONFIG.studyPlan.strategy!;
    return {
      overviewText: raw?.overviewText || fallback.overviewText,
      notutorrStudent: raw?.notutorrStudent || fallback.notutorrStudent,
      workingProfessional: raw?.workingProfessional || fallback.workingProfessional,
      fullTimeAspirant: raw?.fullTimeAspirant || fallback.fullTimeAspirant,
    };
  };

  const [strategy, setStrategy] = useState<StudyPlanStrategyConfig>(() => getStrategyData());
  const [activeTab, setActiveTab] = useState<StrategyTab>('notutorrStudent');

  useEffect(() => {
    const handleAdminSync = () => {
      setStrategy(getStrategyData());
    };
    window.addEventListener('notutorr:admin_updated', handleAdminSync);
    return () => window.removeEventListener('notutorr:admin_updated', handleAdminSync);
  }, []);

  if (isCoreStateExam(activeExam)) {
    const catalog = EXAM_SYLLABUS_CATALOGS[activeExam];
    const adminBlueprint = adminService.getConfig().studyPlan?.examBlueprints?.[activeExam];
    return (
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in duration-200">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <button
            type="button"
            onClick={onBack}
            className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E8E5DF] text-xs font-bold text-slate-700 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/50 shadow-2xs transition-all cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Study Plan</span>
          </button>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            {catalog.examTitle} · Strategy Blueprint
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-7 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {catalog.examTitle} — Toppers &amp; Faculty Strategy
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              State-specific balance, screening accuracy, and descriptive Mains score optimization.
            </p>
          </div>
        </div>

        {adminBlueprint?.strategyOverviewHtml && (
          <div className="bg-white rounded-2xl border border-[#E8E5DF] p-6 shadow-2xs">
            <RichTextDisplay
              className="text-sm text-slate-700 leading-relaxed font-sans"
              content={adminBlueprint.strategyOverviewHtml}
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {catalog.strategyPillars.map((pillar) => (
            <div
              key={pillar.title}
              className="bg-white rounded-2xl border border-[#E8E5DF] p-5 shadow-2xs space-y-3"
            >
              <h3 className="text-sm font-black text-slate-900">{pillar.title}</h3>
              <p className="text-xs font-semibold text-blue-700">{pillar.subtitle}</p>
              <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                {pillar.bullets.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <NotutorrWatermarkFooter
          className="mt-6"
          text={`Notutorr Academy · ${catalog.examTitle} Strategy & Approaches`}
        />
      </div>
    );
  }

  const activeSection = strategy[activeTab];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in duration-200">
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

        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
          Module 3 of 6
        </span>
      </div>

      {/* Module Title Card (Managed from Study Plan Admin Panel) */}
      <StudyPlanPageHeader
        pageKey="upsc-strategy"
        icon={<Lightbulb className="w-6 h-6" />}
        iconBgClass="bg-amber-100 text-amber-600"
      />

      {/* Rectangular Overview Text Box */}
      <div className="strategy-paper-surface rounded-3xl border border-[#E8E5DF] p-6 sm:p-8 shadow-sm">
        <RichTextDisplay
          className="strategy-prose text-sm leading-relaxed font-sans"
          content={strategy.overviewText}
        />
      </div>

      {/* 3 MAIN BUTTONS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('notutorrStudent')}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-2xl text-sm font-bold border transition-all cursor-pointer ${
            activeTab === 'notutorrStudent'
              ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-md'
              : 'bg-white text-slate-700 border-[#E8E5DF] hover:border-blue-300 hover:bg-blue-50/40'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Notutorr Student Strategy</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('workingProfessional')}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-2xl text-sm font-bold border transition-all cursor-pointer ${
            activeTab === 'workingProfessional'
              ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-md'
              : 'bg-white text-slate-700 border-[#E8E5DF] hover:border-blue-300 hover:bg-blue-50/40'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Working Professional Strategy</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('fullTimeAspirant')}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-2xl text-sm font-bold border transition-all cursor-pointer ${
            activeTab === 'fullTimeAspirant'
              ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-md'
              : 'bg-white text-slate-700 border-[#E8E5DF] hover:border-blue-300 hover:bg-blue-50/40'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Full time Aspirant Strategy</span>
        </button>
      </div>

      {/* Strategy Content Box Under the 3 Buttons (Uploaded Image on top + Text underneath) */}
      <div className="strategy-paper-surface rounded-3xl border border-[#E8E5DF] p-6 sm:p-8 shadow-sm min-h-[300px]">
        <div className="pb-4 mb-5 border-b border-slate-200">
          <h2 className="text-lg font-bold" style={{ color: '#0F172A' }}>
            {activeTab === 'notutorrStudent' && 'Notutorr Student Strategy'}
            {activeTab === 'workingProfessional' && 'Working Professional Strategy'}
            {activeTab === 'fullTimeAspirant' && 'Full time Aspirant Strategy'}
          </h2>
        </div>

        {(activeSection?.images || []).length > 0 && (
          <div className="mb-6 space-y-4">
            {(activeSection.images || []).map((imgSrc, idx) => (
              <div
                key={idx}
                className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-2xs"
              >
                <img
                  src={imgSrc}
                  alt={`Strategy visual ${idx + 1}`}
                  className="w-full h-auto block"
                />
              </div>
            ))}
          </div>
        )}

        <RichTextDisplay
          className="strategy-prose text-sm leading-relaxed font-sans"
          content={activeSection?.text || 'No strategy details added yet.'}
        />
      </div>

      <style>{`
        .strategy-paper-surface { background-color: #FFFFFF !important; color: #1E293B !important; }
        .strategy-prose { color: #1E293B !important; font-size: 14px; line-height: 1.7; }
        .strategy-prose h2 { font-size: 1.2rem; font-weight: 800; color: #0F172A !important; margin: 0 0 0.6rem 0; letter-spacing: -0.01em; }
        .strategy-prose h3 { font-size: 1.02rem; font-weight: 800; color: #0A2540 !important; margin: 1.35rem 0 0.6rem 0; display: flex; align-items: center; gap: 0.45rem; }
        .strategy-prose h4 { font-size: 0.94rem; font-weight: 800; color: #0F172A !important; margin: 0 0 0.45rem 0; }
        .strategy-prose p { color: #1E293B !important; margin: 0 0 0.75rem 0; }
        .strategy-prose p:last-child { margin-bottom: 0; }
        .strategy-prose ul, .strategy-prose ol { color: #1E293B !important; margin: 0.4rem 0 0.75rem 0; padding-left: 1.25rem; }
        .strategy-prose li { color: #1E293B !important; margin: 0.3rem 0; line-height: 1.6; }
        .strategy-prose strong, .strategy-prose b { color: #0F172A !important; font-weight: 700; }
        .strategy-prose em { color: #334155 !important; }
        .strategy-prose table { width: 100%; border-collapse: separate; border-spacing: 0; border: 1px solid #CBD5E1; border-radius: 12px; overflow: hidden; margin: 0.75rem 0 1rem 0; font-size: 13px; background-color: #FFFFFF !important; }
        .strategy-prose thead th { background-color: #0A2540 !important; color: #FFFFFF !important; font-weight: 700; padding: 10px 12px; text-align: left; }
        .strategy-prose tbody tr { background-color: #FFFFFF !important; }
        .strategy-prose tbody tr:nth-child(even) { background-color: #F8FAFC !important; }
        .strategy-prose tbody tr:hover, .strategy-prose tbody tr:hover td { background-color: #EFF6FF !important; color: #0F172A !important; }
        .strategy-prose tbody tr:hover td strong { color: #0A2540 !important; }
        .strategy-prose tbody td { color: #1E293B !important; padding: 9px 12px; border-top: 1px solid #E2E8F0; vertical-align: top; }
        .strategy-prose tbody td strong { color: #0F172A !important; }
        .strategy-grid-2 { display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 14px; margin: 0.75rem 0 1rem 0; }
        @media (min-width: 768px) { .strategy-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        .strategy-card { background-color: #F8FAFC !important; border: 1px solid #CBD5E1; border-radius: 16px; padding: 16px 18px; color: #1E293B !important; }
        .strategy-card-blue { background-color: #EFF6FF !important; border: 1px solid #BFDBFE; border-radius: 16px; padding: 16px 18px; color: #1E293B !important; }
        .strategy-card-indigo { background-color: #F5F3FF !important; border: 1px solid #DDD6FE; border-radius: 16px; padding: 16px 18px; color: #1E293B !important; }
        .strategy-card-emerald { background-color: #ECFDF5 !important; border: 1px solid #A7F3D0; border-radius: 16px; padding: 16px 18px; color: #1E293B !important; }
        .strategy-card-amber { background-color: #FFFBEB !important; border: 1px solid #FDE68A; border-radius: 16px; padding: 16px 18px; color: #1E293B !important; }
        .strategy-badge { display: inline-block; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; padding: 3px 9px; border-radius: 999px; margin-bottom: 8px; }
        .strategy-callout { background-color: #0A2540 !important; color: #F8FAFC !important; border-radius: 16px; padding: 16px 20px; margin: 0.9rem 0; }
        .strategy-callout * { color: #F8FAFC !important; }
        .strategy-callout strong { color: #FBBF24 !important; }
      `}</style>

      {/* NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · UPSC CSE 2027 Strategy & Approaches"
      />
    </div>
  );
};
