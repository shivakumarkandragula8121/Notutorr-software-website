import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Clock,
  HelpCircle,
  Award,
  AlertTriangle,
  ShieldCheck,
  UserCheck,
  CheckSquare,
} from 'lucide-react';
import {
  CandidateInfo,
  PracticeExamType,
  PRACTICE_EXAM_CONFIG,
} from '../../../data/practiceAssessmentData';
import { CmsExamPaper } from '../../../types/practiceCms';

interface ExamInstructionsModalProps {
  examType: PracticeExamType;
  cmsPaper?: CmsExamPaper;
  cmsInstructionHtml?: string;
  defaultCandidateName: string;
  defaultState?: string;
  onCancel: () => void;
  onBegin: (candidate: CandidateInfo) => void;
}

export const ExamInstructionsModal: React.FC<ExamInstructionsModalProps> = ({
  examType,
  cmsPaper,
  cmsInstructionHtml,
  defaultCandidateName,
  defaultState = '',
  onCancel,
  onBegin,
}) => {
  const baseCfg = PRACTICE_EXAM_CONFIG[examType];
  const cfg = cmsPaper
    ? {
        ...baseCfg,
        title: cmsPaper.title,
        totalQuestions: cmsPaper.totalQuestions,
        totalMarks: cmsPaper.maxMarks,
        durationMinutes: cmsPaper.durationMinutes,
        sectionSize: cmsPaper.questionsPerSection || baseCfg.sectionSize,
        negativePerWrong: cmsPaper.negativeMarks,
      }
    : baseCfg;

  const [candidateName, setCandidateName] = useState(defaultCandidateName || 'UPSC Aspirant');
  const [stateName, setStateName] = useState(defaultState || '');
  const [district, setDistrict] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim() || !stateName.trim() || !district.trim() || !/^\d{6}$/.test(pinCode.trim())) {
      setErrorMsg('Please enter Candidate Name, State, District, and a valid 6-digit PIN Code.');
      return;
    }
    if (!confirmed) {
      setErrorMsg('Please confirm that you have read and understood all examination instructions.');
      return;
    }
    setErrorMsg('');
    onBegin({
      candidateName: candidateName.trim(),
      paperTitle: cfg.title,
      state: stateName.trim(),
      district: district.trim(),
      pinCode: pinCode.trim(),
    });
  };

  const modalContent = (
    <div className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div
        className="w-full max-w-4xl bg-[#141B26] border border-[#293A52] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-[#F4F7FC] animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#172235] border-b border-[#293A52] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1677F8]/15 border border-[#1677F8]/30 text-[#3294FF] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#F4F7FC]">
                {cfg.title} – Examination Instructions
              </h2>
              <p className="text-[11px] text-[#A6B1C2]">
                Read all guidelines and verify candidate particulars before starting the timer.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close Instructions"
            className="p-1.5 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#1B293D] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6 space-y-5 flex-1">
          {/* Exam Specs Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52]">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#778397] mb-1">
                <Clock className="w-3.5 h-3.5 text-[#3294FF]" />
                <span>Duration</span>
              </div>
              <span className="text-sm font-bold text-[#F4F7FC]">{cfg.durationMinutes} Minutes</span>
            </div>

            <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52]">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#778397] mb-1">
                <HelpCircle className="w-3.5 h-3.5 text-[#3294FF]" />
                <span>Total Questions</span>
              </div>
              <span className="text-sm font-bold text-[#F4F7FC]">{cfg.totalQuestions} MCQs</span>
            </div>

            <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52]">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#778397] mb-1">
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                <span>Total Marks</span>
              </div>
              <span className="text-sm font-bold text-[#F4F7FC]">{cfg.totalMarks} Marks</span>
            </div>

            <div className="p-3 rounded-xl bg-[#172235] border border-[#293A52]">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#778397] mb-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>Negative Marking</span>
              </div>
              <span className="text-sm font-bold text-[#F4F7FC]">1/3rd Per Wrong</span>
            </div>
          </div>

          {/* 4 Rule Blocks or Published CMS Instructions */}
          {cmsInstructionHtml ? (
            <div className="p-4 rounded-xl bg-[#172235] border border-[#293A52] space-y-2 text-xs">
              <h3 className="font-bold text-[#3294FF] text-[11px] uppercase tracking-wider">
                Official Examination Instructions &amp; Rules
              </h3>
              <div
                className="text-[#A6B1C2] leading-relaxed space-y-1.5"
                dangerouslySetInnerHTML={{ __html: cmsInstructionHtml }}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-[#172235] border border-[#293A52] space-y-1.5">
                <h3 className="font-bold text-[#3294FF] text-[11px] uppercase tracking-wider">
                  1. Answer Selection &amp; OMR Lock Rules
                </h3>
                <ul className="space-y-1 text-[#A6B1C2] leading-relaxed list-disc pl-4">
                  <li>Select an option from the Center Question Paper or Right Digital OMR bubbles (A, B, C, D).</li>
                  <li>Every selection prompts an Answer-Lock confirmation before recording cleanly on your OMR sheet.</li>
                  <li><strong className="text-[#F4F7FC]">Once locked, an answer cannot be altered</strong>—simulating inked UPSC OMR circles.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#172235] border border-[#293A52] space-y-1.5">
                <h3 className="font-bold text-[#3294FF] text-[11px] uppercase tracking-wider">
                  2. Submission &amp; Time Management
                </h3>
                <ul className="space-y-1 text-[#A6B1C2] leading-relaxed list-disc pl-4">
                  <li>Allocate balanced time per section ({cfg.sectionSize} questions each).</li>
                  <li>Navigator indicators: Green = Answered (Locked), Blue = Visited/Unanswered, Grey = Not Visited.</li>
                  <li>Examination auto-submits when the {cfg.durationMinutes}:00 countdown expires or upon clicking Submit Examination.</li>
                </ul>
              </div>
            </div>
          )}

          {/* Candidate Information Form */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#172235] border border-[#293A52] space-y-3.5">
            <div className="flex items-center gap-2 border-b border-[#293A52] pb-2">
              <UserCheck className="w-4 h-4 text-[#3294FF]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC]">
                Candidate OMR Particulars
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                  Candidate Name *
                </label>
                <input
                  type="text"
                  required
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC] outline-none focus:border-[#3294FF]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                  Examination Paper
                </label>
                <input
                  type="text"
                  readOnly
                  value={cfg.title}
                  className="w-full px-3 py-2 rounded-lg bg-[#080C13] border border-[#293A52] text-xs font-semibold text-[#3294FF] outline-none cursor-default"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="e.g. Telangana / Delhi"
                  className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC] outline-none focus:border-[#3294FF]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                  District *
                </label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Hyderabad / Central Delhi"
                  className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-xs text-[#F4F7FC] outline-none focus:border-[#3294FF]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                  PIN Code (6 Digits) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="e.g. 500001"
                  className="w-full px-3 py-2 rounded-lg bg-[#141B26] border border-[#293A52] text-xs font-mono text-[#F4F7FC] outline-none focus:border-[#3294FF]"
                />
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-semibold text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Confirmation Checkbox */}
          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#172235] border border-[#293A52] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded accent-[#1677F8] cursor-pointer"
            />
            <span className="text-xs text-[#A6B1C2] leading-relaxed">
              I have read and understood all instructions, marking scheme ({cfg.negativeFractionLabel}), and the irreversible OMR answer-lock protocol for <strong className="text-[#F4F7FC]">{cfg.title}</strong>.
            </span>
          </label>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-2 border-t border-[#293A52]">
            <button
              type="button"
              onClick={onCancel}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-xs font-bold text-[#A6B1C2] hover:text-[#F4F7FC] transition-all cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!confirmed}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Begin Examination</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
