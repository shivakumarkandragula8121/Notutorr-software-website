import React, { useState, useEffect } from 'react';
import { Eye, Lock, CheckCircle2, ShieldAlert } from 'lucide-react';
import { learningSpaceCmsService } from '../../../../services/learningSpaceCmsService';

interface StudentViewPreviewProps {
  subjects: any[];
}

const SIM_PLANS = [
  { id: 'Free', label: 'Free Plan' },
  { id: 'Basic', label: 'Essential Plan' },
  { id: 'Pro', label: 'Pro Scholar Plan' },
  { id: 'Premium', label: 'Premium Officer Plan' },
];

const RES_LABELS: Record<string, string> = {
  video: 'Video',
  notes: 'Study Material',
  'revision-notes': 'Revision Notes',
  pyqs: 'PYQs',
  mcqs: 'MCQs',
};

export const StudentViewPreview: React.FC<StudentViewPreviewProps> = ({ subjects }) => {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [plan, setPlan] = useState('Free');
  const [previewData, setPreviewData] = useState<any>(null);

  useEffect(() => {
    if (!subjectId && subjects[0]?.id) setSubjectId(subjects[0].id);
  }, [subjects, subjectId]);

  useEffect(() => {
    if (!subjectId) return;
    learningSpaceCmsService
      .previewAsStudent(subjectId, plan)
      .then((res) => setPreviewData(res.data))
      .catch(() => {});
  }, [subjectId, plan]);

  return (
    <div className="space-y-5">
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-amber-900 font-bold">
          <ShieldAlert className="w-4 h-4 text-amber-600" />
          <span>View as Student Simulation — Read-only preview; never grants production paid access.</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="px-3 py-1.5 rounded-xl border border-amber-300 bg-white font-semibold">
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          {SIM_PLANS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlan(p.id)}
              className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                plan === p.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-100/50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {previewData && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-blue-600 uppercase">{previewData.subject.paper_code}</span>
              <h2 className="text-lg font-black text-slate-900">{previewData.subject.name}</h2>
              <p className="text-xs text-slate-500">
                Prelims: {previewData.subject.prelims_weightage_marks} · Mains: {previewData.subject.mains_weightage_marks}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              Simulating: {SIM_PLANS.find((p) => p.id === plan)?.label}
            </span>
          </div>

          <div className="space-y-4">
            {(previewData.modules || []).map((mod: any) => (
              <div key={mod.id} className="rounded-2xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    Module {mod.moduleNumber}: {mod.title}
                  </span>
                  <span className="text-[11px] text-slate-500">{mod.estimatedHours} Hours</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {(mod.chapters || []).map((ch: any) => (
                    <div key={ch.id} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800">
                        {String(ch.chapterNumber).padStart(2, '0')}. {ch.title}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {Object.entries(ch.access || {}).map(([rt, info]: [string, any]) => (
                          <span
                            key={rt}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                              info.hasAccess
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {info.hasAccess ? <CheckCircle2 className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                            {RES_LABELS[rt] || rt}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
