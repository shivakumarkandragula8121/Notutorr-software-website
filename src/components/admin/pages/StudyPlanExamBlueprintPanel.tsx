import React, { useState } from 'react';
import {
  CheckCircle2,
  FileUp,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { StudyPlanConfig, StudyPlanExamBlueprint } from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import { learningSpaceCmsService } from '../../../services/learningSpaceCmsService';
import { AdminRichTextEditor } from '../components/AdminRichTextEditor';
import { EXAM_SYLLABUS_CATALOGS, buildExam10MonthDraft } from '../../../data/examStudyCatalog';
import { CustomPlanWizard } from '../../views/study-plan/my-plan/CustomPlanWizard';

interface StudyPlanExamBlueprintPanelProps {
  examId: 'APPSC_GROUP_1' | 'TGPSC_GROUP_1';
  config: StudyPlanConfig;
  onConfigChange: (next: StudyPlanConfig) => void;
  onStatus: (msg: string) => void;
}

export const StudyPlanExamBlueprintPanel: React.FC<StudyPlanExamBlueprintPanelProps> = ({
  examId,
  config,
  onConfigChange,
  onStatus,
}) => {
  const catalog = EXAM_SYLLABUS_CATALOGS[examId];
  const existing = config.examBlueprints?.[examId];

  const [newSubject, setNewSubject] = useState('');
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const blueprint: StudyPlanExamBlueprint = {
    examId,
    prelimsSyllabusHtml:
      existing?.prelimsSyllabusHtml ||
      catalog.prelimsPapers
        .map(
          (p) =>
            `<h4>${p.paperCode} — ${p.title} (${p.marks} · ${p.duration})</h4><ul>${p.topics
              .map((t) => `<li>${t}</li>`)
              .join('')}</ul>`
        )
        .join(''),
    mainsSyllabusHtml:
      existing?.mainsSyllabusHtml ||
      catalog.mainsPapers
        .map(
          (p) =>
            `<h4>${p.paperCode} — ${p.title} (${p.marks} · ${p.duration})</h4><ul>${p.topics
              .map((t) => `<li>${t}</li>`)
              .join('')}</ul>`
        )
        .join(''),
    officialSyllabusDocUrl: existing?.officialSyllabusDocUrl || '',
    officialSyllabusDocName: existing?.officialSyllabusDocName || '',
    isOfficialSyllabusVerified: existing?.isOfficialSyllabusVerified ?? false,
    syllabusSubjects:
      existing?.syllabusSubjects && existing.syllabusSubjects.length > 0
        ? existing.syllabusSubjects
        : [...catalog.subjects],
    strategyOverviewHtml:
      existing?.strategyOverviewHtml ||
      catalog.strategyPillars
        .map(
          (s) =>
            `<h4>${s.title} — ${s.subtitle}</h4><ul>${s.bullets
              .map((b) => `<li>${b}</li>`)
              .join('')}</ul>`
        )
        .join(''),
    notifications: existing?.notifications || [],
    notutorr10MonthDraft: existing?.notutorr10MonthDraft || buildExam10MonthDraft(examId) || undefined,
    notutorr10MonthDescription:
      existing?.notutorr10MonthDescription ||
      `Structured 10-Month Integrated Preparation Blueprint for ${catalog.examTitle}.`,
    planVersion: existing?.planVersion || 'v2027.1',
  };

  const updateBlueprint = (patch: Partial<StudyPlanExamBlueprint>, persistImmediately = false) => {
    const nextBp: StudyPlanExamBlueprint = {
      ...blueprint,
      ...patch,
      examId,
    };
    const nextCfg: StudyPlanConfig = {
      ...config,
      examBlueprints: {
        ...(config.examBlueprints || {}),
        [examId]: nextBp,
      },
    };
    onConfigChange(nextCfg);
    if (persistImmediately) {
      adminService.updateStudyPlan(nextCfg);
    }
  };

  const handleSaveBlueprint = () => {
    updateBlueprint({}, true);
    onStatus(`✓ ${catalog.examTitle} official syllabus & study plan published live!`);
  };

  const handleUploadOfficialPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please select a PDF (.pdf) official commission syllabus file.');
      return;
    }
    setUploadingPdf(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read PDF'));
        reader.readAsDataURL(file);
      });
      const res = await learningSpaceCmsService.uploadMaterialFile(file.name, dataUrl);
      if (res?.success && res.fileUrl) {
        updateBlueprint(
          {
            officialSyllabusDocUrl: res.fileUrl,
            officialSyllabusDocName: file.name,
          },
          true
        );
        onStatus(`✓ Uploaded official PDF "${file.name}" for ${catalog.examTitle}!`);
      } else {
        alert('Failed to upload official PDF.');
      }
    } catch (err: any) {
      alert(err?.message || 'Upload failed.');
    } finally {
      setUploadingPdf(false);
      e.target.value = '';
    }
  };

  const handleAddSubject = () => {
    const trimmed = newSubject.trim();
    if (!trimmed) return;
    const list = blueprint.syllabusSubjects || [];
    if (list.includes(trimmed)) return;
    updateBlueprint({ syllabusSubjects: [...list, trimmed] });
    setNewSubject('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#0052CC] text-white text-[10px] font-bold uppercase tracking-wider">
              {examId === 'APPSC_GROUP_1' ? 'APPSC GROUP I' : 'TGPSC GROUP I'}
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 ${
                blueprint.isOfficialSyllabusVerified
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              {blueprint.isOfficialSyllabusVerified
                ? 'Admin Verified Official Syllabus'
                : 'Verified Reference Blueprint (Mark Verified After Commission PDF Check)'}
            </span>
          </div>
          <h3 className="text-lg font-bold text-[#0A2540] mt-1">
            {catalog.examTitle} — Official Syllabus & Study Blueprint
          </h3>
          <p className="text-xs text-[#6B7280]">
            No Optional Subjects (matches official Group I pattern). Edits reflect live on the student switcher without touching UPSC.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveBlueprint}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0052CC] hover:bg-[#0747A6] text-white text-xs font-bold shadow-xs cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Publish {examId === 'APPSC_GROUP_1' ? 'APPSC' : 'TGPSC'} Blueprint
        </button>
      </div>

      {/* Verification & Official PDF Upload */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 shadow-2xs grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
            Official Commission Verification Status
          </label>
          <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(blueprint.isOfficialSyllabusVerified)}
              onChange={(e) =>
                updateBlueprint({ isOfficialSyllabusVerified: e.target.checked })
              }
              className="w-4 h-4 accent-[#0052CC]"
            />
            <span className="text-xs font-semibold text-slate-800">
              Mark as Admin Verified Official Syllabus
            </span>
          </label>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
            Study Plan Version Tag
          </label>
          <input
            type="text"
            value={blueprint.planVersion || ''}
            onChange={(e) => updateBlueprint({ planVersion: e.target.value })}
            placeholder="e.g. v2027.1"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
            Official Commission Syllabus PDF
          </label>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0052CC] text-xs font-bold cursor-pointer">
              <FileUp className="w-3.5 h-3.5" />
              <span>{uploadingPdf ? 'Uploading...' : 'Upload PDF'}</span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleUploadOfficialPdf}
                className="hidden"
              />
            </label>
            {blueprint.officialSyllabusDocUrl && (
              <a
                href={blueprint.officialSyllabusDocUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-emerald-700 underline truncate max-w-[160px]"
              >
                {blueprint.officialSyllabusDocName || 'View PDF'}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Syllabus Subjects */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-[#0A2540]">
              {catalog.examTitle} Core Study Subjects
            </h4>
            <p className="text-xs text-slate-500">
              Used in student Study Plan syllabus tracker and Custom Plan generator.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              placeholder="Add subject..."
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
            />
            <button
              type="button"
              onClick={handleAddSubject}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(blueprint.syllabusSubjects || []).map((subj) => (
            <span
              key={subj}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800"
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>{subj}</span>
              <button
                type="button"
                onClick={() =>
                  updateBlueprint({
                    syllabusSubjects: (blueprint.syllabusSubjects || []).filter((s) => s !== subj),
                  })
                }
                className="text-slate-400 hover:text-rose-600 cursor-pointer"
                title="Remove subject"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Rich Text Prelims & Mains Official Syllabus Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 shadow-2xs space-y-2">
          <h4 className="text-sm font-bold text-[#0A2540]">Prelims / Screening Syllabus Details</h4>
          <div className="rounded-xl overflow-hidden bg-[#0F172A] p-2.5">
            <AdminRichTextEditor
              value={blueprint.prelimsSyllabusHtml || ''}
              onChange={(html) => updateBlueprint({ prelimsSyllabusHtml: html })}
              minHeight={220}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 shadow-2xs space-y-2">
          <h4 className="text-sm font-bold text-[#0A2540]">Mains Descriptive Syllabus Details</h4>
          <div className="rounded-xl overflow-hidden bg-[#0F172A] p-2.5">
            <AdminRichTextEditor
              value={blueprint.mainsSyllabusHtml || ''}
              onChange={(html) => updateBlueprint({ mainsSyllabusHtml: html })}
              minHeight={220}
            />
          </div>
        </div>
      </div>

      {/* 10-Month Notutorr Plan Builder for Exam */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-5 shadow-2xs space-y-3">
        <h4 className="text-sm font-bold text-[#0A2540]">
          {catalog.examTitle} — Notutorr 10-Month Master Plan Template
        </h4>
        <CustomPlanWizard
          key={examId}
          initialDraft={blueprint.notutorr10MonthDraft || undefined}
          titlePrefix={`${examId === 'APPSC_GROUP_1' ? 'APPSC' : 'TGPSC'} 10-Month Builder`}
          submitLabel="SAVE & PUBLISH EXAM 10-MONTH PLAN"
          hideCancel={true}
          onCancel={() => {}}
          onGenerateSchedule={(draft) => {
            updateBlueprint({ notutorr10MonthDraft: draft }, true);
            onStatus(`✓ ${catalog.examTitle} 10-month template published live!`);
          }}
        />
      </div>
    </div>
  );
};
