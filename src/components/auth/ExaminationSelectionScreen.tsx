import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Globe,
  GraduationCap,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import { AUTH_GALAXY_BG, AUTH_GALAXY_BG_PUBLIC, NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from '../../assets';
import { ExamId } from '../../types/examination';
import {
  EXAM_CATALOG_UPDATED_EVENT,
  ExamIconKey,
  ManagedExam,
  fetchPublicExamCatalog,
  getCachedEnabledExamsSync,
} from '../../services/examCatalogService';

export interface ExamSelectionChoice {
  examId: ExamId;
  shortCode: string;
  fullName: string;
  description: string;
  badge: string;
  icon: ExamIconKey;
}

function toSelectionChoice(exam: ManagedExam): ExamSelectionChoice {
  return {
    examId: exam.id,
    shortCode: exam.code,
    fullName: exam.name,
    description: exam.description,
    badge: exam.stateName || exam.shortLabel || exam.code,
    icon: exam.icon,
  };
}

export const EXAMINATION_CHOICES: ExamSelectionChoice[] =
  getCachedEnabledExamsSync().map(toSelectionChoice);

interface ExaminationSelectionScreenProps {
  title?: string;
  subtitle?: string;
  candidateName?: string;
  initialSelectedExamId?: ExamId | null;
  isLoading?: boolean;
  errorMsg?: string | null;
  continueLabel?: string;
  onBack?: () => void;
  backLabel?: string;
  onContinue: (choice: ExamSelectionChoice) => void | Promise<void>;
}

export const ExaminationSelectionScreen: React.FC<ExaminationSelectionScreenProps> = ({
  title = 'Select Your Target Examination',
  subtitle = 'Choose your examination workspace. Your Learning Space, Study Plan, Current Affairs, and Practice modules will be tailored automatically.',
  candidateName,
  initialSelectedExamId = null,
  isLoading = false,
  errorMsg = null,
  continueLabel = 'Continue',
  onBack,
  backLabel = 'Back',
  onContinue,
}) => {
  const [enabledChoices, setEnabledChoices] = useState<ExamSelectionChoice[]>(() =>
    getCachedEnabledExamsSync().map(toSelectionChoice)
  );
  const [selectedExamId, setSelectedExamId] = useState<ExamId | null>(() => {
    if (!initialSelectedExamId) return null;
    const isEnabled = getCachedEnabledExamsSync().some((e) => e.id === initialSelectedExamId);
    return isEnabled ? initialSelectedExamId : null;
  });
  const [bgSrc, setBgSrc] = useState<string>(AUTH_GALAXY_BG);

  useEffect(() => {
    let mounted = true;
    const syncCatalog = async () => {
      const { enabledExams } = await fetchPublicExamCatalog();
      if (!mounted) return;
      const choices = enabledExams.map(toSelectionChoice);
      setEnabledChoices(choices);
      setSelectedExamId((prev) =>
        prev && choices.some((c) => c.examId === prev) ? prev : null
      );
    };
    syncCatalog().catch(() => {});

    const onUpdated = () => {
      const choices = getCachedEnabledExamsSync().map(toSelectionChoice);
      setEnabledChoices(choices);
      setSelectedExamId((prev) =>
        prev && choices.some((c) => c.examId === prev) ? prev : null
      );
    };
    window.addEventListener(EXAM_CATALOG_UPDATED_EVENT, onUpdated);
    window.addEventListener('notutorr:admin_updated', onUpdated);
    return () => {
      mounted = false;
      window.removeEventListener(EXAM_CATALOG_UPDATED_EVENT, onUpdated);
      window.removeEventListener('notutorr:admin_updated', onUpdated);
    };
  }, []);

  const selectedChoice = enabledChoices.find((c) => c.examId === selectedExamId) || null;

  const renderIcon = (kind: ExamSelectionChoice['icon'], active: boolean) => {
    const cls = `w-5 h-5 ${active ? 'text-[#22D3EE]' : 'text-[#7CC4FF]'}`;
    if (kind === 'landmark') return <Landmark className={cls} />;
    if (kind === 'compass') return <Compass className={cls} />;
    if (kind === 'award') return <Award className={cls} />;
    if (kind === 'globe') return <Globe className={cls} />;
    if (kind === 'book-open') return <BookOpen className={cls} />;
    return <GraduationCap className={cls} />;
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 relative overflow-x-hidden overflow-y-auto select-none bg-[#030917]">
      <img
        src={bgSrc}
        onError={() => setBgSrc(AUTH_GALAXY_BG_PUBLIC)}
        alt=""
        aria-hidden="true"
        className="fixed inset-0 w-screen h-screen object-cover object-center pointer-events-none select-none"
      />
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 24%, rgba(16, 48, 96, 0.34) 0%, rgba(5, 13, 28, 0.72) 56%, rgba(3, 8, 20, 0.90) 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-3xl bg-[#091429]/82 backdrop-blur-xl rounded-2xl border border-[#3294FF]/30 shadow-[0_24px_80px_rgba(0,0,0,0.68),0_0_40px_rgba(22,119,248,0.14)] p-6 sm:p-8 space-y-6 my-4">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="flex items-center gap-2.5">
            <img
              src={NOTUTORR_LOGO}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
              }}
              alt="Notutorr"
              className="w-10 h-10 rounded-xl object-cover border border-[#3294FF]/35 shadow-sm"
            />
            <span className="font-playfair font-bold text-xl tracking-tight text-[#F4F7FC]">
              NOTUTORR
            </span>
          </div>

          {candidateName && (
            <span className="px-3 py-0.5 rounded-full text-[11px] font-semibold bg-[#1677F8]/15 border border-[#3294FF]/35 text-[#7DD3FC]">
              Welcome, {candidateName}
            </span>
          )}

          <h1 className="font-playfair text-2xl sm:text-3xl font-bold text-[#F4F7FC] tracking-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-[13px] text-[#A9BEDB] max-w-xl leading-relaxed">
            {subtitle}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-xs text-center">
            {errorMsg}
          </div>
        )}

        {/* Dynamic Active Examination Cards */}
        {enabledChoices.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#0C1932]/80 border border-amber-500/35 text-center space-y-2">
            <div className="text-sm font-bold text-[#F4F7FC]">
              No examinations are currently active
            </div>
            <p className="text-xs text-[#A9BEDB]">
              All examinations are currently paused by the administrator. Please check back later or contact support.
            </p>
          </div>
        ) : (
        <div
          className={`grid grid-cols-1 ${enabledChoices.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-4`}
          role="radiogroup"
          aria-label="Target Examination Selection"
        >
          {enabledChoices.map((option) => {
            const isSelected = selectedExamId === option.examId;
            return (
              <button
                key={option.examId}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedExamId(option.examId)}
                className={`group text-left p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between gap-4 cursor-pointer backdrop-blur-md ${
                  isSelected
                    ? 'bg-gradient-to-b from-[#112A52]/95 to-[#0B1D3B]/95 border-[#22D3EE] shadow-[0_0_28px_rgba(34,211,238,0.22)] scale-[1.01]'
                    : 'bg-[#0C1932]/75 border-[#3294FF]/25 hover:border-[#38BDF8]/60 hover:bg-[#102140]/85'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-[#0EA5E9]/20 border-[#22D3EE]/60'
                          : 'bg-[#112242] border-[#3294FF]/30'
                      }`}
                    >
                      {renderIcon(option.icon, isSelected)}
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                        isSelected
                          ? 'border-[#22D3EE] bg-[#22D3EE]/20'
                          : 'border-[#546E93] bg-transparent group-hover:border-[#38BDF8]'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#22D3EE]" />}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black tracking-tight text-[#F4F7FC]">
                        {option.shortCode}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#172C50] text-[#7DD3FC] border border-[#3294FF]/25">
                        {option.badge}
                      </span>
                    </div>
                    <h2 className="text-xs font-bold text-[#DCE8FA] mt-1 leading-snug">
                      {option.fullName}
                    </h2>
                  </div>

                  <p className="text-[11.5px] text-[#9FB4D1] leading-relaxed">
                    {option.description}
                  </p>
                </div>

                <div
                  className={`pt-2.5 border-t text-[11px] font-semibold flex items-center justify-between ${
                    isSelected
                      ? 'border-[#22D3EE]/30 text-[#22D3EE]'
                      : 'border-[#3294FF]/15 text-[#7F94B4] group-hover:text-[#B4C6DF]'
                  }`}
                >
                  <span>{isSelected ? 'Selected' : 'Select examination'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              disabled={isLoading}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#0C1932]/80 hover:bg-[#142748] border border-[#3294FF]/25 text-xs font-semibold text-[#B4C6DF] hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{backLabel}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 text-[11px] text-[#8DA2C0]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>One account focuses on one examination at a time</span>
            </div>
          )}

          <button
            type="button"
            disabled={!selectedChoice || isLoading}
            onClick={() => selectedChoice && onContinue(selectedChoice)}
            className="w-full sm:w-auto min-w-[210px] py-3 px-6 bg-gradient-to-r from-[#1677F8] to-[#0EA5E9] hover:from-[#2684FF] hover:to-[#22D3EE] disabled:opacity-45 disabled:cursor-not-allowed text-white rounded-xl text-xs sm:text-sm font-bold shadow-[0_6px_22px_rgba(22,119,248,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isLoading ? 'Saving Preference...' : continueLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
