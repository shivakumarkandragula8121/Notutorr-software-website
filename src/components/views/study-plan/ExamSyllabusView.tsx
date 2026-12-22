import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Clock, ExternalLink, FileText, Layers, ShieldCheck } from 'lucide-react';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { EXAM_SYLLABUS_CATALOGS } from '../../../data/examStudyCatalog';
import { adminService } from '../../../services/adminService';
import { RichTextDisplay } from '../../admin/components/AdminRichTextEditor';

interface ExamSyllabusViewProps {
  examId: 'APPSC_GROUP_1' | 'TGPSC_GROUP_1';
  onBack: () => void;
}

export const ExamSyllabusView: React.FC<ExamSyllabusViewProps> = ({ examId, onBack }) => {
  const catalog = EXAM_SYLLABUS_CATALOGS[examId];
  const [activeTab, setActiveTab] = useState<'prelims' | 'mains'>('prelims');
  const [blueprint, setBlueprint] = useState(() => adminService.getConfig().studyPlan?.examBlueprints?.[examId]);

  useEffect(() => {
    const sync = () => {
      setBlueprint(adminService.getConfig().studyPlan?.examBlueprints?.[examId]);
    };
    sync();
    window.addEventListener('notutorr:admin_updated', sync);
    return () => window.removeEventListener('notutorr:admin_updated', sync);
  }, [examId]);

  const adminCustomHtml =
    activeTab === 'prelims' ? blueprint?.prelimsSyllabusHtml : blueprint?.mainsSyllabusHtml;
  const papers = activeTab === 'prelims' ? catalog.prelimsPapers : catalog.mainsPapers;
  const isOfficialVerified = Boolean(blueprint?.isOfficialSyllabusVerified);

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

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 ${
              isOfficialVerified
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              {isOfficialVerified ? 'Admin Verified Official Syllabus' : catalog.verifiedStatus}
            </span>
          </span>
          {blueprint?.officialSyllabusDocUrl && (
            <a
              href={blueprint.officialSyllabusDocUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 rounded-full text-xs font-bold bg-[#1677F8] text-white hover:bg-[#2684FF] inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{blueprint.officialSyllabusDocName || 'Official Syllabus PDF'}</span>
            </a>
          )}
        </div>
      </div>

      {/* Module Header */}
      <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-7 shadow-sm flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {catalog.examTitle} — Official Syllabus
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Structured Screening/Prelims &amp; Descriptive Mains syllabus without Optional Subject clutter.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs: Prelims | Mains (No Optional Tab for APPSC / TGPSC) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('prelims')}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-2xl text-sm font-bold border transition-all cursor-pointer ${
            activeTab === 'prelims'
              ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-md'
              : 'bg-white text-slate-700 border-[#E8E5DF] hover:border-blue-300 hover:bg-blue-50/40'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>{examId === 'APPSC_GROUP_1' ? 'Screening (Prelims) Syllabus' : 'Prelims Syllabus'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('mains')}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-2xl text-sm font-bold border transition-all cursor-pointer ${
            activeTab === 'mains'
              ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-md'
              : 'bg-white text-slate-700 border-[#E8E5DF] hover:border-blue-300 hover:bg-blue-50/40'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Mains Written Syllabus (Qualifying + Merit Papers)</span>
        </button>
      </div>

      {adminCustomHtml && adminCustomHtml.trim().length > 0 && (
        <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-8 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
            <CheckCircle2 className="w-4 h-4" />
            <span>Administrator Verified Syllabus Content</span>
          </div>
          <RichTextDisplay className="text-sm text-slate-700 leading-relaxed font-sans" content={adminCustomHtml} />
        </div>
      )}

      {/* Structured Official Paper Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {papers.map((paper) => (
          <div
            key={paper.id}
            className="bg-white rounded-2xl border border-[#E8E5DF] p-5 shadow-2xs space-y-3 hover:border-blue-300 transition-colors"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {paper.paperCode}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {paper.marks} · {paper.duration}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">{paper.title}</h3>
            <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
              {paper.topics.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Subject Directory */}
      <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
          Core Study Plan Subject Hierarchy ({(blueprint?.syllabusSubjects || catalog.subjects).length} Subjects)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {(blueprint?.syllabusSubjects || catalog.subjects).map((subj) => (
            <div
              key={subj}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
            >
              {subj}
            </div>
          ))}
        </div>
      </div>

      <NotutorrWatermarkFooter
        className="mt-6"
        text={`Notutorr Academy · ${catalog.examTitle} Comprehensive Syllabus`}
      />
    </div>
  );
};
