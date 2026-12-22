import React, { useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Clock,
  Award,
  FileText,
  UserCheck,
  AlertTriangle,
  Play,
} from 'lucide-react';
import { CandidateInfo } from '../../../data/practiceAssessmentData';
import { MainsPaperConfig } from '../../../data/mainsPracticeData';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';

interface MainsInstructionsViewProps {
  paper: MainsPaperConfig;
  cmsInstructionHtml?: string;
  defaultCandidateName: string;
  defaultState?: string;
  onBack: () => void;
  onStartExamination: (candidate: CandidateInfo) => void;
}

export const MainsInstructionsView: React.FC<MainsInstructionsViewProps> = ({
  paper,
  cmsInstructionHtml,
  defaultCandidateName,
  defaultState = '',
  onBack,
  onStartExamination,
}) => {
  const [candidateName, setCandidateName] = useState(defaultCandidateName || 'UPSC Aspirant');
  const [stateName, setStateName] = useState(defaultState || '');
  const [district, setDistrict] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim() || !stateName.trim() || !district.trim() || !/^\d{6}$/.test(pinCode.trim())) {
      setErrorMsg('Please enter Candidate Name, State, District, and a valid 6-digit PIN code.');
      return;
    }
    if (!acknowledged) {
      setErrorMsg('Please acknowledge all examination rules before starting the examination timer.');
      return;
    }
    setErrorMsg('');
    onStartExamination({
      candidateName: candidateName.trim(),
      paperTitle: paper.name,
      state: stateName.trim(),
      district: district.trim(),
      pinCode: pinCode.trim(),
    });
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center select-none animate-in fade-in duration-200 bg-[#080C13]">
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-10 space-y-6 flex-1">
        {/* Back CTA */}
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#F4F7FC] text-xs font-bold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#3294FF]" />
            <span>Back to Examination Schedule</span>
          </button>
        </div>

        {/* Official Instructions Sheet */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-[#172235] border border-[#293A52] shadow-sm overflow-hidden"
        >
          {/* Formal Header */}
          <div className="px-6 py-5 bg-[#141B26] border-b border-[#293A52] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#1677F8]/15 border border-[#1677F8]/35 text-[#3294FF] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#3294FF]">
                  {paper.paperCode}
                </span>
                <h1 className="font-playfair text-xl sm:text-2xl font-black text-[#F4F7FC] uppercase tracking-tight">
                  {paper.name}
                </h1>
                <p className="text-xs text-[#A6B1C2]">Examination Instructions &amp; Candidate Verification</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs shrink-0">
              <span className="px-3 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] font-bold text-[#F4F7FC] inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#3294FF]" />
                <span>3 Hours</span>
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] font-bold text-emerald-400 inline-flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>{paper.maxMarks} Marks</span>
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] font-bold text-[#A6B1C2] inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>{paper.defaultQuestionCount} Qs</span>
              </span>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Exact Prescribed Rules (Dynamic CMS or Default) */}
            <div className="p-5 rounded-xl bg-[#141B26] border border-[#293A52] space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#3294FF] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Mandatory UPSC Mains Examination Instructions</span>
              </h2>
              {cmsInstructionHtml ? (
                <div
                  className="text-xs text-[#A6B1C2] leading-relaxed space-y-1.5"
                  dangerouslySetInnerHTML={{ __html: cmsInstructionHtml }}
                />
              ) : (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-xs text-[#A6B1C2] list-disc pl-5 leading-relaxed">
                  <li><strong className="text-[#F4F7FC]">Total duration:</strong> {paper.durationMinutes} Minutes.</li>
                  <li><strong className="text-[#F4F7FC]">Maximum marks:</strong> {paper.maxMarks} Marks.</li>
                  <li>Read every question carefully before writing.</li>
                  <li>Follow the prescribed word limits for each question.</li>
                  <li>Attempt questions strictly within the examination duration.</li>
                  <li>Write answers on physical UPSC-format answer sheets.</li>
                  <li>Upload handwritten answer images or PDFs against the corresponding question numbers.</li>
                  <li>Ensure every attempted answer is uploaded cleanly.</li>
                  <li><strong className="text-[#F4F7FC]">Unuploaded answers will be treated as not attempted</strong> upon submission.</li>
                  <li><strong className="text-amber-400">The examination timer cannot be reset after starting.</strong></li>
                </ul>
              )}
            </div>

            {/* Candidate Information */}
            <div className="p-5 rounded-xl bg-[#141B26] border border-[#293A52] space-y-3.5">
              <div className="flex items-center gap-2 border-b border-[#293A52] pb-2">
                <UserCheck className="w-4 h-4 text-[#3294FF]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4F7FC]">
                  Candidate Examination Particulars
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                    Candidate Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-xs text-[#F4F7FC] outline-none focus:border-[#3294FF]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#A6B1C2] mb-1">
                    Examination Paper
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={paper.name}
                    className="w-full px-3 py-2 rounded-lg bg-[#080C13] border border-[#293A52] text-xs font-bold text-[#3294FF] outline-none cursor-default"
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
                    placeholder="e.g. Maharashtra / Telangana"
                    className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-xs text-[#F4F7FC] outline-none focus:border-[#3294FF]"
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
                    placeholder="e.g. Pune / Hyderabad"
                    className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-xs text-[#F4F7FC] outline-none focus:border-[#3294FF]"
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
                    className="w-full px-3 py-2 rounded-lg bg-[#172235] border border-[#293A52] text-xs font-mono text-[#F4F7FC] outline-none focus:border-[#3294FF]"
                  />
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-semibold text-rose-400">
                {errorMsg}
              </div>
            )}

            {/* Acknowledgment */}
            <label className="flex items-start gap-3 p-4 rounded-xl bg-[#141B26] border border-[#293A52] cursor-pointer">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#1677F8] cursor-pointer"
              />
              <span className="text-xs text-[#A6B1C2] leading-relaxed">
                I confirm that I have read all examination instructions, understand that physical answers must be uploaded against matching question numbers, and acknowledge that the 3-hour examination timer cannot be reset once started.
              </span>
            </label>

            {/* Footer Buttons */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#293A52]">
              <button
                type="button"
                onClick={onBack}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#141B26] hover:bg-[#1B293D] border border-[#293A52] text-xs font-bold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
              >
                Back to Examination Schedule
              </button>

              <button
                type="submit"
                disabled={!acknowledged}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-[#1677F8] hover:bg-[#2684FF] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>START EXAMINATION</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      <NotutorrWatermarkFooter text="Notutorr IAS Academy · UPSC Mains Examination" />
    </div>
  );
};
