import React, { useState } from 'react';
import {
  Sliders,
  Sparkles,
  Calendar,
  Clock,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  AlertCircle,
  RefreshCw,
  BookOpen,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import {
  PersonalizedProfile,
  BacklogItem,
  CustomTarget,
} from '../../types/studyPlan';
import { studyPlanStorage } from '../../services/studyPlanStorage';

interface TabPersonalizedPlanProps {
  onBacklogCountChange?: (count: number) => void;
}

export const TabPersonalizedPlan: React.FC<TabPersonalizedPlanProps> = ({
  onBacklogCountChange,
}) => {
  const [profile, setProfile] = useState<PersonalizedProfile>(
    studyPlanStorage.getPersonalizedProfile()
  );
  const [backlogs, setBacklogs] = useState<BacklogItem[]>(
    studyPlanStorage.getBacklogs()
  );
  const [customTargets, setCustomTargets] = useState<CustomTarget[]>(
    studyPlanStorage.getCustomTargets()
  );

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isAddingTarget, setIsAddingTarget] = useState(false);
  const [targetTitle, setTargetTitle] = useState('');
  const [targetPaper, setTargetPaper] = useState('GS-2');
  const [targetDueDate, setTargetDueDate] = useState('This Weekend');
  const [targetMinutes, setTargetMinutes] = useState('90');

  const [rescheduleMessage, setRescheduleMessage] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    studyPlanStorage.savePersonalizedProfile(profile);
    setIsEditingProfile(false);
    setRescheduleMessage('Personalized study cadence re-calibrated successfully!');
    setTimeout(() => setRescheduleMessage(null), 3000);
  };

  const handleRescheduleAllBacklogs = () => {
    const updated = backlogs.map((b) => ({
      ...b,
      rescheduledTo: 'Distributed over next 5 days (45m extra daily)',
    }));
    setBacklogs(updated);
    studyPlanStorage.saveBacklogs(updated);
    setRescheduleMessage('All missed targets safely rescheduled across upcoming slots without disrupting core roadmap!');
    setTimeout(() => setRescheduleMessage(null), 4000);
  };

  const handleResolveBacklog = (id: string) => {
    const updated = backlogs.filter((b) => b.id !== id);
    setBacklogs(updated);
    studyPlanStorage.saveBacklogs(updated);
    if (onBacklogCountChange) onBacklogCountChange(updated.length);
  };

  const handleAddCustomTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetTitle.trim()) return;

    const newTarget: CustomTarget = {
      id: `ct-${Date.now()}`,
      title: targetTitle.trim(),
      paper: targetPaper,
      dueDate: targetDueDate,
      durationMinutes: parseInt(targetMinutes) || 60,
      completed: false,
    };

    const updated = [newTarget, ...customTargets];
    setCustomTargets(updated);
    studyPlanStorage.saveCustomTargets(updated);
    setTargetTitle('');
    setIsAddingTarget(false);
  };

  const handleToggleCustomTarget = (id: string) => {
    const updated = customTargets.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    setCustomTargets(updated);
    studyPlanStorage.saveCustomTargets(updated);
  };

  const handleDeleteCustomTarget = (id: string) => {
    const updated = customTargets.filter((t) => t.id !== id);
    setCustomTargets(updated);
    studyPlanStorage.saveCustomTargets(updated);
  };

  const pendingBacklogs = backlogs.filter((b) => !b.resolved);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {rescheduleMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{rescheduleMessage}</span>
          </div>
          <button
            onClick={() => setRescheduleMessage(null)}
            className="text-xs text-emerald-700 hover:text-emerald-900"
          >
            ✕
          </button>
        </div>
      )}

      {/* 1. Aspirant Profile Summary Card */}
      <div className="bg-white rounded-xl border border-[#E8EAF0] p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-xs">
                <Sliders className="w-3.5 h-3.5" />
              </span>
              <h3 className="text-sm font-bold text-[#0F172A]">
                Personalized Preparation Architecture
              </h3>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Configured for your available study hours, target year and chosen optional subject.
            </p>
          </div>

          <button
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium transition-colors"
          >
            {isEditingProfile ? 'Cancel Editing' : 'Customize Profile'}
          </button>
        </div>

        {/* Profile Edit Form */}
        {isEditingProfile ? (
          <form onSubmit={handleSaveProfile} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Examination Year</label>
                <select
                  value={profile.targetYear}
                  onChange={(e) => setProfile({ ...profile, targetYear: e.target.value as any })}
                  className="w-full p-2 bg-slate-50 border border-[#E8EAF0] rounded-lg"
                >
                  <option value="2025">UPSC CSE 2025 (Fast-track)</option>
                  <option value="2026">UPSC CSE 2026</option>
                  <option value="2027">UPSC CSE 2027 (Recommended)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Aspirant Category</label>
                <select
                  value={profile.aspirantType}
                  onChange={(e) => setProfile({ ...profile, aspirantType: e.target.value as any })}
                  className="w-full p-2 bg-slate-50 border border-[#E8EAF0] rounded-lg"
                >
                  <option value="full-time">Full-time Aspirant (8-10 hrs/day)</option>
                  <option value="working-professional">Working Professional (4-5 hrs/day)</option>
                  <option value="college-student">College Student (4-6 hrs/day)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Daily Study Target</label>
                <input
                  type="number"
                  min="2"
                  max="14"
                  value={profile.dailyHours}
                  onChange={(e) => setProfile({ ...profile, dailyHours: parseInt(e.target.value) || 8 })}
                  className="w-full p-2 bg-slate-50 border border-[#E8EAF0] rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Optional Subject</label>
                <select
                  value={profile.optionalSubject}
                  onChange={(e) => setProfile({ ...profile, optionalSubject: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-[#E8EAF0] rounded-lg"
                >
                  <option value="Political Science & International Relations (PSIR)">PSIR</option>
                  <option value="Sociology">Sociology</option>
                  <option value="Geography">Geography</option>
                  <option value="Public Administration">Public Administration</option>
                  <option value="History">History</option>
                  <option value="Anthropology">Anthropology</option>
                  <option value="Philosophy">Philosophy</option>
                  <option value="Economics">Economics</option>
                  <option value="Mathematics">Mathematics</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Preparation Stage</label>
                <select
                  value={profile.stage}
                  onChange={(e) => setProfile({ ...profile, stage: e.target.value as any })}
                  className="w-full p-2 bg-slate-50 border border-[#E8EAF0] rounded-lg"
                >
                  <option value="beginner">Beginner (Building Foundations & NCERTs)</option>
                  <option value="intermediate">Intermediate (Standard Texts & Current Affairs)</option>
                  <option value="advanced">Advanced (Test Series & Daily Answer Writing)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="submit"
                className="px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-colors"
              >
                Save & Recalibrate Plan
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-slate-500 text-[11px]">Target Examination</div>
              <div className="font-bold text-[#0F172A] text-sm mt-0.5">UPSC CSE {profile.targetYear}</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-slate-500 text-[11px]">Daily Cadence</div>
              <div className="font-bold text-[#0F172A] text-sm mt-0.5">{profile.dailyHours} Hours Planned</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-slate-500 text-[11px]">Chosen Optional</div>
              <div className="font-bold text-purple-700 text-sm mt-0.5 truncate">{profile.optionalSubject}</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-slate-500 text-[11px]">Preparation Stage</div>
              <div className="font-bold text-blue-700 text-sm mt-0.5 capitalize">{profile.stage}</div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Intelligent Backlog Manager */}
      <div className="bg-white rounded-xl border border-[#E8EAF0] p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-xs">
                <AlertCircle className="w-3.5 h-3.5" />
              </span>
              <h3 className="text-sm font-bold text-[#0F172A]">
                Intelligent Backlog Manager ({pendingBacklogs.length} Pending)
              </h3>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Missed a scheduled daily session? Automatically re-distribute missed topics across your upcoming study blocks without destroying your 10-month master roadmap.
            </p>
          </div>

          {pendingBacklogs.length > 0 && (
            <button
              onClick={handleRescheduleAllBacklogs}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Safe Reschedule Without Breaking Plan</span>
            </button>
          )}
        </div>

        {pendingBacklogs.length === 0 ? (
          <div className="p-6 text-center rounded-xl bg-emerald-50/50 border border-emerald-200/60 text-xs text-emerald-800">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1.5" />
            <span className="font-semibold">Zero Backlogs!</span> You are 100% on track with your UPSC CSE milestone roadmap.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {pendingBacklogs.map((b) => (
              <div
                key={b.id}
                className="p-3.5 sm:p-4 flex items-center justify-between gap-3 bg-white hover:bg-slate-50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-semibold text-[#0F172A]">{b.title}</div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 flex-wrap">
                    <span className="font-medium text-slate-700">{b.subject}</span>
                    <span>·</span>
                    <span className="font-mono">{b.paper}</span>
                    <span>·</span>
                    <span>Missed: {b.originalDate}</span>
                    {b.rescheduledTo && (
                      <span className="text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        ⚡ {b.rescheduledTo}
                      </span>
                    )}
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <button
                    onClick={() => handleResolveBacklog(b.id)}
                    className="px-2.5 py-1 text-xs font-medium rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
                  >
                    Mark Done
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Aspirant Custom Targets & Personal Milestones */}
      <div className="bg-white rounded-xl border border-[#E8EAF0] p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">
              Personal Micro-Targets & Goals
            </h3>
            <p className="text-xs text-[#64748B]">
              Add custom revision targets, report readings, or specific answer-writing sessions.
            </p>
          </div>

          <button
            onClick={() => setIsAddingTarget(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Custom Goal</span>
          </button>
        </div>

        {/* Add Target Modal / Inline Form */}
        {isAddingTarget && (
          <form onSubmit={handleAddCustomTarget} className="p-4 bg-slate-50 rounded-xl border border-blue-200 space-y-3">
            <div className="text-xs font-bold text-[#0F172A]">Create New Personal Target</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1">Paper</label>
                <select
                  value={targetPaper}
                  onChange={(e) => setTargetPaper(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg"
                >
                  <option value="GS-1">GS-1 (History & Geo)</option>
                  <option value="GS-2">GS-2 (Polity & Governance)</option>
                  <option value="GS-3">GS-3 (Economy & Security)</option>
                  <option value="GS-4">GS-4 (Ethics & Cases)</option>
                  <option value="Optional">Optional</option>
                  <option value="CSAT">CSAT</option>
                  <option value="Essay">Essay</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Due Date / Target Slot</label>
                <input
                  type="text"
                  placeholder="e.g. This Saturday 18:00"
                  value={targetDueDate}
                  onChange={(e) => setTargetDueDate(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Estimated Minutes</label>
                <input
                  type="number"
                  value={targetMinutes}
                  onChange={(e) => setTargetMinutes(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-600 text-xs mb-1">Target Description</label>
              <input
                type="text"
                placeholder="e.g. Read 2nd ARC Summary, Chapter on Whistleblowers..."
                value={targetTitle}
                onChange={(e) => setTargetTitle(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1 text-xs">
              <button
                type="button"
                onClick={() => setIsAddingTarget(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#2563EB] text-white font-semibold rounded-md"
              >
                Save Target
              </button>
            </div>
          </form>
        )}

        {/* Custom Targets List */}
        <div className="space-y-2">
          {customTargets.map((ct) => (
            <div
              key={ct.id}
              onClick={() => handleToggleCustomTarget(ct.id)}
              className={`p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 transition-colors ${
                ct.completed ? 'bg-slate-50/60' : 'bg-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleCustomTarget(ct.id);
                  }}
                  className="shrink-0"
                >
                  {ct.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 hover:text-blue-600" />
                  )}
                </button>

                <div className="min-w-0">
                  <div
                    className={`text-xs sm:text-sm font-semibold ${
                      ct.completed ? 'line-through text-slate-400' : 'text-[#0F172A]'
                    }`}
                  >
                    {ct.title}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">{ct.paper}</span>
                    <span>·</span>
                    <span>Due: {ct.dueDate}</span>
                    <span>·</span>
                    <span className="font-mono">{ct.durationMinutes} mins</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteCustomTarget(ct.id);
                  }}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-slate-100 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
