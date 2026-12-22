import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileText,
  GraduationCap,
  Layers,
  Loader2,
  Power,
  RefreshCw,
  Save,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { agentsService } from '../../../../../services/agentsService';
import { professorAgentService } from '../../../../../services/professorAgentService';
import type { AgentGlobalSettings, NotutorrAgent } from '../../../../../types/agents';
import type {
  ProfessorGsPaper,
  ProfessorNoteFormat,
  ProfessorNotePackage,
  ProfessorSkillId,
  ProfessorWorkspacePayload,
} from '../../../../../types/professorAgent';

type ProfessorSubTab = 'desk' | 'library' | 'skills' | 'settings';
type NoteViewMode = 'structured' | 'html' | 'markdown';

const GS_PAPERS: ProfessorGsPaper[] = [
  'GS Paper 1',
  'GS Paper 2',
  'GS Paper 3',
  'GS Paper 4',
  'Prelims GS',
  'Essay',
  'CSAT',
  'Optional',
];

const UPSC_SUBJECT_PRESETS: string[] = [
  'Indian Polity & Constitution',
  'Governance & Social Justice',
  'International Relations',
  'Indian Economy',
  'Modern Indian History',
  'Ancient, Medieval & Art & Culture',
  'Geography (Indian & World)',
  'Indian Society',
  'Environment, Ecology & Climate',
  'Science & Technology',
  'Internal Security',
  'Disaster Management',
  'Ethics, Integrity & Aptitude',
  'Essay & Philosophical Themes',
];

const NOTE_FORMATS: Array<{ value: ProfessorNoteFormat; label: string; desc: string }> = [
  { value: 'editorial-deep-dive', label: 'Editorial Deep-Dive', desc: 'SuperKalam + Vision standard: Spotlight, tables, FAQs & MCQs' },
  { value: 'comprehensive-foundation', label: 'Comprehensive Foundation', desc: 'Full Prelims + Mains classroom gold standard' },
  { value: 'prelims-crisp-capsule', label: 'Prelims Crisp Capsule', desc: 'High-yield facts, trap alerts & tricky MCQs' },
  { value: 'mains-value-addition', label: 'Mains Value Addition', desc: 'Data, committees, case studies & diagrams' },
  { value: 'ncert-bridge', label: 'NCERT-to-UPSC Bridge', desc: 'Beginner-friendly basics elevated to UPSC' },
  { value: 'one-pager-revision', label: 'One-Pager Revision', desc: 'Ultra-dense 3-minute last-day sheet' },
  { value: 'ethics-case-dossier', label: 'GS-4 Ethics Dossier', desc: 'Thinkers, moral frameworks & case studies' },
];

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'Published':
      return 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300';
    case 'Approved':
      return 'bg-sky-500/15 border-sky-400/35 text-sky-300';
    case 'Revision Requested':
      return 'bg-amber-500/15 border-amber-400/35 text-amber-300';
    default:
      return 'bg-indigo-500/15 border-indigo-400/35 text-indigo-300';
  }
}

interface NotutorrProfessorWorkspaceProps {
  agent: NotutorrAgent;
  globalSettings: AgentGlobalSettings;
  onRefreshParent: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}

export const NotutorrProfessorWorkspace: React.FC<NotutorrProfessorWorkspaceProps> = ({
  agent,
  globalSettings,
  onRefreshParent,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<ProfessorSubTab>('desk');
  const [ws, setWs] = useState<ProfessorWorkspacePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);

  // Assignment form state
  const [gsPaper, setGsPaper] = useState<ProfessorGsPaper>('GS Paper 2');
  const [subject, setSubject] = useState('Indian Polity & Constitution');
  const [topic, setTopic] = useState('');
  const [syllabusSubtopic, setSyllabusSubtopic] = useState('');
  const [noteFormat, setNoteFormat] = useState<ProfessorNoteFormat>('comprehensive-foundation');
  const [targetExamStage, setTargetExamStage] =
    useState<ProfessorNotePackage['targetExamStage']>('Prelims + Mains Integrated');
  const [referenceMaterial, setReferenceMaterial] = useState('');
  const [customInstructions, setCustomInstructions] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<ProfessorSkillId[]>([]);
  const [enableLiveResearch, setEnableLiveResearch] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Library & Inspector state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [noteViewMode, setNoteViewMode] = useState<NoteViewMode>('structured');
  const [refinePrompt, setRefinePrompt] = useState('');
  const [refining, setRefining] = useState(false);
  const [revealedMcqs, setRevealedMcqs] = useState<Record<number, boolean>>({});

  // Publish to Learning Space modal
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [lsHierarchy, setLsHierarchy] = useState<{
    subjects: Array<{ id: string; name: string }>;
    modules: Array<{ id: string; subjectId: string; name: string }>;
    chapters: Array<{ id: string; moduleId: string; name: string }>;
  } | null>(null);
  const [pubTargetType, setPubTargetType] = useState<'study_material' | 'revision_note'>('study_material');
  const [pubSubjectId, setPubSubjectId] = useState('');
  const [pubModuleId, setPubModuleId] = useState('');
  const [pubChapterId, setPubChapterId] = useState('');
  const [pubLive, setPubLive] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // Settings draft
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [defaultFormatDraft, setDefaultFormatDraft] = useState<ProfessorNoteFormat>('comprehensive-foundation');
  const [citationStrictnessDraft, setCitationStrictnessDraft] =
    useState<'Strict (Verified Only)' | 'Balanced Academic'>('Strict (Verified Only)');
  const [directivesDraft, setDirectivesDraft] = useState('');
  const [enabledSkillsDraft, setEnabledSkillsDraft] = useState<ProfessorSkillId[]>([]);

  const loadWorkspace = async () => {
    setLoading(true);
    try {
      const data = await professorAgentService.fetchWorkspace();
      setWs(data);
      setSelectedSkills((prev) => (prev.length > 0 ? prev : data.settings.enabledSkills));
      setDefaultFormatDraft(data.settings.defaultNoteFormat);
      setCitationStrictnessDraft(data.settings.citationStrictness);
      setDirectivesDraft(data.settings.customProfessorDirectives);
      setEnabledSkillsDraft(data.settings.enabledSkills);
      if (data.notes.length > 0 && !selectedNoteId) {
        setSelectedNoteId(data.notes[0].id);
      }
    } catch (err: any) {
      onNotify('error', err?.message || 'Failed to load Notutorr Professor workspace');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, []);

  const filteredNotes = useMemo(() => {
    const notes = ws?.notes || [];
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (statusFilter !== 'All' && n.status !== statusFilter) return false;
      if (
        q &&
        !n.title.toLowerCase().includes(q) &&
        !n.subject.toLowerCase().includes(q) &&
        !n.gsPaper.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [ws, searchQuery, statusFilter]);

  const activeNote = useMemo(
    () => ws?.notes.find((n) => n.id === selectedNoteId) || filteredNotes[0] || null,
    [ws, selectedNoteId, filteredNotes],
  );

  const handleActivateProfessor = async () => {
    setActivating(true);
    try {
      await agentsService.updateAgent(agent.id, {
        developmentStatus: 'Ready for Testing',
        operationalStatus: 'Active',
        confirmActivation: true,
      });
      await onRefreshParent();
      await loadWorkspace();
      onNotify('success', 'Notutorr Professor is now Active and ready to author UPSC notes.');
    } catch (err: any) {
      onNotify('error', err?.message || 'Could not activate Notutorr Professor');
    } finally {
      setActivating(false);
    }
  };

  const handleGenerateNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !subject.trim()) {
      onNotify('error', 'Please enter both Subject and Topic Title.');
      return;
    }
    setGenerating(true);
    try {
      const res = await professorAgentService.generateNotes({
        topic: topic.trim(),
        subject: subject.trim(),
        gsPaper,
        syllabusSubtopic: syllabusSubtopic.trim() || undefined,
        noteFormat,
        targetExamStage,
        referenceMaterial: referenceMaterial.trim() || undefined,
        customInstructions: customInstructions.trim() || undefined,
        enabledSkills: selectedSkills,
        enableLiveResearch,
      });
      onNotify(
        'success',
        `Notutorr Professor authored "${res.note.title}" (Quality ${res.note.qualityScore}/100) in ${res.duration}.`,
      );
      setTopic('');
      setSyllabusSubtopic('');
      setReferenceMaterial('');
      setCustomInstructions('');
      setSelectedNoteId(res.note.id);
      setRevealedMcqs({});
      setSubTab('library');
      await onRefreshParent();
      await loadWorkspace();
    } catch (err: any) {
      onNotify('error', err?.message || 'Notutorr Professor note generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const handleRefineNote = async () => {
    if (!activeNote || !refinePrompt.trim()) return;
    setRefining(true);
    try {
      const updated = await professorAgentService.refineNote(activeNote.id, refinePrompt.trim());
      setRefinePrompt('');
      onNotify('success', `Refined "${updated.title}" to v${updated.version} (Quality ${updated.qualityScore}/100).`);
      await loadWorkspace();
    } catch (err: any) {
      onNotify('error', err?.message || 'Refinement failed');
    } finally {
      setRefining(false);
    }
  };

  const handleApprovalChange = async (noteId: string, status: ProfessorNotePackage['status']) => {
    try {
      await professorAgentService.updateApproval(noteId, status);
      onNotify('success', `Note marked as ${status}.`);
      await loadWorkspace();
    } catch (err: any) {
      onNotify('error', err?.message || 'Approval update failed');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      await professorAgentService.deleteNote(noteId);
      if (selectedNoteId === noteId) setSelectedNoteId(null);
      onNotify('success', 'Note deleted from Professor library.');
      await loadWorkspace();
    } catch (err: any) {
      onNotify('error', err?.message || 'Delete failed');
    }
  };

  const handleOpenPublishModal = async () => {
    setPublishModalOpen(true);
    if (!lsHierarchy) {
      try {
        const h = await professorAgentService.fetchLearningSpaceHierarchy();
        setLsHierarchy(h);
        if (h.subjects[0]) setPubSubjectId(h.subjects[0].id);
      } catch {
        setLsHierarchy({ subjects: [], modules: [], chapters: [] });
      }
    }
  };

  const handlePublishToLearningSpace = async () => {
    if (!activeNote || !pubSubjectId || !pubModuleId || !pubChapterId) {
      onNotify('error', 'Select Subject, Module, and Chapter to publish into Learning Space.');
      return;
    }
    setPublishing(true);
    try {
      await professorAgentService.publishToLearningSpace(activeNote.id, {
        targetType: pubTargetType,
        subjectId: pubSubjectId,
        moduleId: pubModuleId,
        chapterId: pubChapterId,
        publishImmediately: pubLive,
      });
      setPublishModalOpen(false);
      onNotify(
        'success',
        `Published "${activeNote.title}" to Learning Space (${pubTargetType === 'revision_note' ? 'Revision Notes' : 'Study Material'}).`,
      );
      await loadWorkspace();
    } catch (err: any) {
      onNotify('error', err?.message || 'Publish failed');
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveSettings = async () => {
    setSettingsSaving(true);
    try {
      await professorAgentService.saveSettings({
        defaultNoteFormat: defaultFormatDraft,
        citationStrictness: citationStrictnessDraft,
        customProfessorDirectives: directivesDraft,
        enabledSkills: enabledSkillsDraft,
      });
      setSelectedSkills(enabledSkillsDraft);
      onNotify('success', 'Notutorr Professor skills & pedagogy settings saved.');
      await loadWorkspace();
    } catch (err: any) {
      onNotify('error', err?.message || 'Failed to save Professor settings');
    } finally {
      setSettingsSaving(false);
    }
  };

  const toggleSkill = (id: ProfessorSkillId, target: 'desk' | 'settings') => {
    const updater = (prev: ProfessorSkillId[]) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id];
    if (target === 'desk') setSelectedSkills(updater);
    else setEnabledSkillsDraft(updater);
  };

  const copyMarkdown = () => {
    if (!activeNote) return;
    navigator.clipboard.writeText(activeNote.markdownContent);
    onNotify('success', 'Copied UPSC note Markdown to clipboard.');
  };

  const downloadMarkdown = () => {
    if (!activeNote) return;
    const blob = new Blob([activeNote.markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeNote.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredModules = useMemo(
    () => (lsHierarchy?.modules || []).filter((m) => m.subjectId === pubSubjectId),
    [lsHierarchy, pubSubjectId],
  );

  const filteredChapters = useMemo(
    () => (lsHierarchy?.chapters || []).filter((c) => c.moduleId === pubModuleId),
    [lsHierarchy, pubModuleId],
  );

  if (loading && !ws) {
    return (
      <div className="flex items-center justify-center py-16 gap-2 text-xs text-[#94A3B8]">
        <Loader2 className="w-4 h-4 animate-spin text-[#38BDF8]" /> Loading Notutorr Professor Desk...
      </div>
    );
  }

  const isOperational = agent.operationalStatus === 'Active' && !globalSettings.emergencyStopActive;

  return (
    <div className="space-y-5 text-xs">
      {/* Professor Identity & Status Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#101829] via-[#131F35] to-[#101829] border border-[#243652] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-extrabold font-figtree text-white">Notutorr Professor</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[10px] font-bold">
                25+ Yrs UPSC Faculty
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#1677F8]/15 border border-[#1677F8]/35 text-[#38BDF8] text-[10px] font-bold">
                Vision IAS · Vajiram &amp; Ravi · Drishti Standard
              </span>
            </div>
            <p className="text-[#A6B1C2] mt-1 max-w-2xl leading-relaxed">
              Chief UPSC CSE Academician assigned to author exam-ready foundation notes, Prelims trap capsules,
              Mains 360° value-addition sheets, and topper revision dossiers across all GS Papers &amp; Optionals.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!isOperational ? (
            <button
              type="button"
              onClick={handleActivateProfessor}
              disabled={activating || globalSettings.emergencyStopActive}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold disabled:opacity-50 cursor-pointer"
            >
              {activating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Power className="w-3.5 h-3.5" />}
              Activate Notutorr Professor
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Ready &amp; Active
            </span>
          )}
          <button
            type="button"
            onClick={loadWorkspace}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-[#CBD5E1] hover:text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* Warning Banners if inactive or AI key missing */}
      {!isOperational && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2.5 text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            {globalSettings.emergencyStopActive
              ? 'Emergency Stop All Agents is active. Clear Emergency Stop before running Notutorr Professor.'
              : 'Notutorr Professor is currently Inactive. Click "Activate Notutorr Professor" above to enable note authoring.'}
          </span>
        </div>
      )}

      {ws && !ws.aiConfigured && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2.5 text-rose-200">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>
            <code>GEMINI_API_KEY</code> is not configured on the server. Add it to <code>.env</code> to generate AI notes.
          </span>
        </div>
      )}

      {/* KPI Strip */}
      {ws && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Notes Authored', value: ws.stats.totalNotes, accent: 'text-[#38BDF8]' },
            { label: 'Pending Approval', value: ws.stats.pendingApproval, accent: 'text-amber-300' },
            { label: 'Published to Learning Space', value: ws.stats.published, accent: 'text-emerald-300' },
            { label: 'Active Professor Skills', value: `${ws.settings.enabledSkills.length}/${ws.skillsCatalog.length}`, accent: 'text-indigo-300' },
          ].map((k) => (
            <div key={k.label} className="p-3.5 rounded-xl bg-[#101319] border border-[#1F2C3F]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#778397]">{k.label}</div>
              <div className={`text-xl font-extrabold font-figtree mt-1 ${k.accent}`}>{k.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Workspace Sub-Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1F2C3F] pb-3">
        {(
          [
            { id: 'desk', label: 'Professor Desk (Author Notes)', Icon: Wand2 },
            { id: 'library', label: `Notes Library (${ws?.notes.length || 0})`, Icon: BookOpen },
            { id: 'skills', label: `Professor Skills (${ws?.skillsCatalog.length || 9})`, Icon: Award },
            { id: 'settings', label: 'Pedagogy & Settings', Icon: Settings },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold border transition cursor-pointer ${
              subTab === id
                ? 'bg-[#1677F8] border-[#3294FF] text-white'
                : 'bg-[#101319] border-[#1F2C3F] text-[#94A3B8] hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: PROFESSOR DESK */}
      {subTab === 'desk' && (
        <form onSubmit={handleGenerateNotes} className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4 p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F]">
            <div>
              <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#38BDF8]" /> Assign a New UPSC Note to Notutorr Professor
              </h4>
              <p className="text-[#94A3B8] mt-0.5">
                Specify the GS Paper, Subject, Topic, and format. The Professor applies all selected UPSC skills to produce exam-ready notes.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">UPSC Paper *</label>
                <select
                  value={gsPaper}
                  onChange={(e) => setGsPaper(e.target.value as ProfessorGsPaper)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  {GS_PAPERS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Subject *</label>
                <input
                  list="upsc-subjects-list"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Indian Polity & Constitution"
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                  required
                />
                <datalist id="upsc-subjects-list">
                  {UPSC_SUBJECT_PRESETS.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1">Topic Title *</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Basic Structure Doctrine & Judicial Review in India"
                className="w-full px-3 py-2.5 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Micro-Syllabus Focus (Optional)</label>
                <input
                  type="text"
                  value={syllabusSubtopic}
                  onChange={(e) => setSyllabusSubtopic(e.target.value)}
                  placeholder="e.g., Kesavananda Bharati, Art 368, 9th Schedule"
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Target Exam Stage</label>
                <select
                  value={targetExamStage}
                  onChange={(e) => setTargetExamStage(e.target.value as ProfessorNotePackage['targetExamStage'])}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  <option value="Prelims + Mains Integrated">Prelims + Mains Integrated</option>
                  <option value="Prelims Focused">Prelims Focused</option>
                  <option value="Mains Focused">Mains Focused</option>
                  <option value="Interview / Essay">Interview / Essay</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1.5">Note Format</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {NOTE_FORMATS.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setNoteFormat(f.value)}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      noteFormat === f.value
                        ? 'bg-[#1677F8]/20 border-[#38BDF8] text-white'
                        : 'bg-[#0B111C] border-[#1F2C3F] text-[#94A3B8] hover:border-[#293A52]'
                    }`}
                  >
                    <div className="font-bold text-[11px]">{f.label}</div>
                    <div className="text-[10px] text-[#778397] mt-0.5">{f.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1">Reference Material / Source Extract (Optional)</label>
              <textarea
                rows={3}
                value={referenceMaterial}
                onChange={(e) => setReferenceMaterial(e.target.value)}
                placeholder="Paste NCERT excerpt, PIB release, committee summary, or classroom pointers you want the Professor to weave in..."
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1">Special Instructions for Professor (Optional)</label>
              <input
                type="text"
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="e.g., Include comparison table with US & UK systems, keep language crisp for first-time aspirants"
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              />
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#141B26] border border-[#243652] cursor-pointer">
              <input
                type="checkbox"
                checked={enableLiveResearch}
                onChange={(e) => setEnableLiveResearch(e.target.checked)}
                className="mt-0.5 accent-[#1677F8]"
              />
              <div>
                <div className="font-bold text-[#38BDF8]">
                  Enable 4-Tier Live Research Collector (Recommended)
                </div>
                <div className="text-[11px] text-[#94A3B8] mt-0.5">
                  Before writing, Professor gathers live official data via Google Search (PIB, PRS, RBI, NITI Aayog, IPCC, NCERT) + matches your Notutorr Current Affairs &amp; PYQ archive.
                </div>
              </div>
            </label>

            <div className="pt-2 flex items-center justify-between gap-3">
              <span className="text-[11px] text-[#94A3B8]">
                {selectedSkills.length} Professor skills will be applied · Saved as Pending Approval for admin review
              </span>
              <button
                type="submit"
                disabled={generating || !isOperational || !ws?.aiConfigured}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-bold shadow-md shadow-[#1677F8]/20 disabled:opacity-50 cursor-pointer"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Professor is Writing Notes...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Assign to Notutorr Professor
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Panel: Active Skills Selector */}
          <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-300" /> Active Skills for This Note
              </h4>
              <span className="text-[11px] text-[#38BDF8] font-bold">{selectedSkills.length}/{ws?.skillsCatalog.length || 9}</span>
            </div>
            <p className="text-[11px] text-[#94A3B8]">
              Toggle which of the Professor&apos;s 25-year UPSC skills should shape this note package.
            </p>
            <div className="space-y-2">
              {(ws?.skillsCatalog || []).map((sk) => {
                const on = selectedSkills.includes(sk.id);
                return (
                  <label
                    key={sk.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                      on
                        ? 'bg-[#1677F8]/10 border-[#38BDF8]/40 text-white'
                        : 'bg-[#0B111C] border-[#1F2C3F] text-[#94A3B8]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggleSkill(sk.id, 'desk')}
                      className="mt-0.5 accent-[#1677F8]"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-[11px]">{sk.shortTitle}</div>
                      <div className="text-[10px] text-[#778397] line-clamp-2">{sk.description}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: NOTES LIBRARY & REVIEW */}
      {subTab === 'library' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Left list */}
          <div className="xl:col-span-4 space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#778397] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes, subject, GS paper..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              >
                <option value="All">All</option>
                <option value="Pending Approval">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Published">Published</option>
                <option value="Revision Requested">Revision</option>
              </select>
            </div>

            {filteredNotes.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#101319] border border-dashed border-[#293A52] text-center space-y-2">
                <FileText className="w-7 h-7 mx-auto text-[#778397]" />
                <p className="font-bold text-white">No Notes Yet</p>
                <p className="text-[#94A3B8]">
                  Go to Professor Desk to assign your first UPSC topic to Notutorr Professor.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[720px] overflow-y-auto pr-1">
                {filteredNotes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setSelectedNoteId(n.id);
                      setRevealedMcqs({});
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer ${
                      activeNote?.id === n.id
                        ? 'bg-[#1677F8]/15 border-[#38BDF8]'
                        : 'bg-[#101319] border-[#1F2C3F] hover:border-[#293A52]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-[#38BDF8]">{n.gsPaper} · {n.subject}</span>
                      <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold ${getStatusBadgeClass(n.status)}`}>
                        {n.status}
                      </span>
                    </div>
                    <div className="font-bold text-white text-xs mt-1 line-clamp-2">{n.title}</div>
                    <div className="flex items-center justify-between text-[10px] text-[#778397] mt-2">
                      <span>Quality: <strong className="text-emerald-300">{n.qualityScore}/100</strong> · v{n.version}</span>
                      <span>{new Date(n.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Note Inspector */}
          <div className="xl:col-span-8">
            {!activeNote ? (
              <div className="p-10 rounded-2xl bg-[#101319] border border-[#1F2C3F] text-center text-[#94A3B8]">
                Select a note from the library to inspect, refine, approve, or publish.
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-5">
                {/* Note Header & Actions */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#1F2C3F] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#172235] text-[#38BDF8] font-bold text-[10px]">
                        {activeNote.gsPaper} · {activeNote.subject}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${getStatusBadgeClass(activeNote.status)}`}>
                        {activeNote.status}
                      </span>
                      <span className="text-[10px] text-emerald-300 font-bold">
                        Quality {activeNote.qualityScore}/100 · v{activeNote.version} · {activeNote.readingTimeMinutes} min read
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-white mt-1.5">{activeNote.title}</h3>
                    {activeNote.subtitle && <p className="text-[#94A3B8] mt-0.5">{activeNote.subtitle}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={copyMarkdown}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#CBD5E1] hover:text-white cursor-pointer"
                    >
                      <ClipboardCopy className="w-3.5 h-3.5" /> Copy MD
                    </button>
                    <button
                      type="button"
                      onClick={downloadMarkdown}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#CBD5E1] hover:text-white cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Export
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApprovalChange(activeNote.id, 'Approved')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600/20 border border-sky-400/40 text-sky-200 font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenPublishModal}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" /> Publish to Learning Space
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(activeNote.id)}
                      className="p-1.5 rounded-lg bg-[#141B26] border border-[#293A52] text-[#94A3B8] hover:text-rose-400 cursor-pointer"
                      title="Delete Note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* View Mode Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: 'structured', label: 'Structured UPSC View' },
                        { id: 'html', label: 'Student Print Preview (HTML)' },
                        { id: 'markdown', label: 'Raw Markdown' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setNoteViewMode(m.id)}
                        className={`px-3 py-1.5 rounded-lg font-bold border cursor-pointer ${
                          noteViewMode === m.id
                            ? 'bg-[#1677F8] border-[#3294FF] text-white'
                            : 'bg-[#141B26] border-[#1F2C3F] text-[#94A3B8]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[10px] text-[#778397]">Syllabus: {activeNote.syllabusSubtopic}</span>
                </div>

                {/* AI Editorial Refiner Bar */}
                <div className="p-3 rounded-xl bg-[#141B26] border border-[#243652] flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={refinePrompt}
                    onChange={(e) => setRefinePrompt(e.target.value)}
                    placeholder="Ask Notutorr Professor to refine this note (e.g., 'Add 2nd ARC recommendations & make Prelims traps harder')..."
                    className="flex-1 px-3 py-2 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                  />
                  <button
                    type="button"
                    onClick={handleRefineNote}
                    disabled={refining || !refinePrompt.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-bold disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    {refining ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                    Refine with Professor
                  </button>
                </div>

                {/* Note Content */}
                {noteViewMode === 'structured' && (
                  <div className="space-y-5 max-h-[600px] overflow-y-auto pr-1">
                    {/* Executive Overview */}
                    <div className="p-4 rounded-xl bg-[#141B26] border-l-4 border-[#1677F8]">
                      <div className="text-[11px] font-bold uppercase text-[#38BDF8] mb-1">Executive Overview &amp; UPSC Relevance</div>
                      <p className="text-[#E2E8F0] leading-relaxed">{activeNote.executiveOverview}</p>
                    </div>

                    {/* Why in the Spotlight */}
                    {activeNote.whyInSpotlight && (
                      <div className="p-4 rounded-xl bg-amber-500/10 border-l-4 border-amber-400">
                        <div className="text-[11px] font-bold uppercase text-amber-300 mb-1">Why in the Spotlight</div>
                        <p className="text-amber-100 leading-relaxed">{activeNote.whyInSpotlight}</p>
                      </div>
                    )}

                    {/* Static Foundation */}
                    {activeNote.staticFoundation.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-extrabold text-white">1. Core Conceptual Foundation</h4>
                        {activeNote.staticFoundation.map((sec, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                            <div className="font-bold text-[#38BDF8] text-xs">{sec.heading}</div>
                            {sec.summary && <p className="text-[#CBD5E1]">{sec.summary}</p>}
                            <ul className="list-disc pl-5 space-y-1 text-[#E2E8F0]">
                              {sec.bulletPoints.map((bp, bIdx) => (
                                <li key={bIdx}>{bp}</li>
                              ))}
                            </ul>
                            {sec.keyTerms && sec.keyTerms.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {sec.keyTerms.map((kt, kIdx) => (
                                  <span key={kIdx} className="px-2 py-0.5 rounded bg-[#172235] text-[#94A3B8] text-[10px]">
                                    {kt}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Constitutional / Legal */}
                    {activeNote.constitutionalLegalFramework.length > 0 && (
                      <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                        <h4 className="text-sm font-extrabold text-white">2. Constitutional, Legal &amp; Institutional Vault</h4>
                        <ul className="list-disc pl-5 space-y-1 text-[#E2E8F0]">
                          {activeNote.constitutionalLegalFramework.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Comparison Tables */}
                    {activeNote.comparisonTables.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-extrabold text-white">3. Comparison Matrices</h4>
                        {activeNote.comparisonTables.map((tbl, tIdx) => (
                          <div key={tIdx} className="overflow-x-auto rounded-xl border border-[#1F2C3F]">
                            <div className="px-3 py-2 bg-[#141B26] font-bold text-[#38BDF8] border-b border-[#1F2C3F]">
                              {tbl.title}
                            </div>
                            <table className="w-full text-left">
                              <thead className="bg-[#0B111C] text-[#94A3B8]">
                                <tr>
                                  {tbl.headers.map((h, hIdx) => (
                                    <th key={hIdx} className="py-2 px-3 border-b border-[#1F2C3F]">{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#1F2C3F] bg-[#141B26]">
                                {tbl.rows.map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className="py-2 px-3 text-[#E2E8F0]">{cell}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Exam-Hall Diagrams */}
                    {activeNote.diagramsAndFlowcharts.length > 0 && (
                      <div className="space-y-2.5">
                        <h4 className="text-sm font-extrabold text-white">4. Exam-Hall Drawable Diagrams</h4>
                        {activeNote.diagramsAndFlowcharts.map((d, dIdx) => (
                          <div key={dIdx} className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                            <div className="font-bold text-white">{d.title} <span className="text-[#38BDF8]">({d.diagramType})</span></div>
                            <pre className="p-3 rounded-lg bg-[#0B111C] border border-[#1F2C3F] text-emerald-300 overflow-x-auto font-mono text-[11px]">
                              {d.asciiOrStructuredVisual}
                            </pre>
                            <div className="text-[11px] text-[#94A3B8]">
                              <strong className="text-amber-300">Mains Tip:</strong> {d.examUsageTip}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Prelims Trap Shield */}
                    {(activeNote.prelimsPowerBullets.length > 0 || activeNote.prelimsTrapAlerts.length > 0) && (
                      <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-3">
                        <h4 className="text-sm font-extrabold text-white">5. Prelims High-Yield &amp; Trap Alerts</h4>
                        {activeNote.prelimsPowerBullets.length > 0 && (
                          <ul className="list-disc pl-5 space-y-1 text-[#E2E8F0]">
                            {activeNote.prelimsPowerBullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        )}
                        {activeNote.prelimsTrapAlerts.length > 0 && (
                          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1">
                            <div className="font-bold text-amber-300">UPSC Prelims Trap Alerts</div>
                            <ul className="list-disc pl-5 space-y-1 text-amber-100">
                              {activeNote.prelimsTrapAlerts.map((t, i) => (
                                <li key={i}>{t}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Mains Value Addition */}
                    <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-3">
                      <h4 className="text-sm font-extrabold text-white">6. Mains 360° Value Addition</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {[
                          { label: 'Data, Reports & Committees', items: activeNote.mainsValueAddition.dataAndReports },
                          { label: 'Case Studies & Examples', items: activeNote.mainsValueAddition.caseStudiesAndExamples },
                          { label: 'Challenges & Critique', items: activeNote.mainsValueAddition.challengesAndCritique },
                          { label: 'Actionable Way Forward', items: activeNote.mainsValueAddition.wayForward },
                        ].map((blk) => (
                          <div key={blk.label} className="p-3 rounded-xl bg-[#0B111C] border border-[#1F2C3F]">
                            <div className="font-bold text-[#38BDF8] mb-1.5">{blk.label}</div>
                            <ul className="list-disc pl-4 space-y-1 text-[#CBD5E1]">
                              {blk.items.map((x, idx) => (
                                <li key={idx}>{x}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 25-Year PYQ Trend */}
                    {activeNote.pyqTrendAnalysis?.historicalTrend && (
                      <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                        <h4 className="text-sm font-extrabold text-white">7. 25-Year UPSC PYQ Trend &amp; Predicted Angle</h4>
                        <p className="text-[#E2E8F0]">{activeNote.pyqTrendAnalysis.historicalTrend}</p>
                        {activeNote.pyqTrendAnalysis.samplePyqThemes.length > 0 && (
                          <ul className="list-disc pl-5 space-y-1 text-[#CBD5E1]">
                            {activeNote.pyqTrendAnalysis.samplePyqThemes.map((t, i) => (
                              <li key={i}>{t}</li>
                            ))}
                          </ul>
                        )}
                        {activeNote.pyqTrendAnalysis.predictedExamAngle && (
                          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-200">
                            <strong>Predicted Upcoming Angle:</strong> {activeNote.pyqTrendAnalysis.predictedExamAngle}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Practice MCQs */}
                    {activeNote.practiceMcqs.length > 0 && (
                      <div className="space-y-2.5">
                        <h4 className="text-sm font-extrabold text-white">8. Practice UPSC Prelims MCQs</h4>
                        {activeNote.practiceMcqs.map((q, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                            <div className="font-bold text-white whitespace-pre-line">Q{idx + 1}. {q.question}</div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {q.options.map((opt, oIdx) => (
                                <div
                                  key={oIdx}
                                  className={`px-3 py-1.5 rounded-lg border ${
                                    revealedMcqs[idx] && oIdx === q.correctIndex
                                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200 font-bold'
                                      : 'bg-[#0B111C] border-[#1F2C3F] text-[#CBD5E1]'
                                  }`}
                                >
                                  ({['A', 'B', 'C', 'D'][oIdx]}) {opt}
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => setRevealedMcqs((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                              className="text-[#38BDF8] font-bold hover:underline cursor-pointer"
                            >
                              {revealedMcqs[idx] ? 'Hide Explanation' : 'Reveal Answer & Explanation'}
                            </button>
                            {revealedMcqs[idx] && (
                              <p className="text-[#CBD5E1] bg-[#0B111C] p-2.5 rounded-lg border border-[#1F2C3F]">
                                <strong>Answer ({['A', 'B', 'C', 'D'][q.correctIndex]}):</strong> {q.explanation}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Practice Mains Questions */}
                    {activeNote.practiceMainsQuestions.length > 0 && (
                      <div className="space-y-2.5">
                        <h4 className="text-sm font-extrabold text-white">9. Practice UPSC Mains Questions &amp; Frameworks</h4>
                        {activeNote.practiceMainsQuestions.map((mq, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-white">Q{idx + 1}. {mq.question}</span>
                              <span className="px-2 py-0.5 rounded bg-[#172235] text-[#38BDF8] font-bold shrink-0">
                                {mq.marks}M · {mq.wordLimit}w
                              </span>
                            </div>
                            <div className="text-[#CBD5E1] space-y-1 bg-[#0B111C] p-3 rounded-lg border border-[#1F2C3F]">
                              <div><strong className="text-amber-300">Intro:</strong> {mq.modelApproach.introduction}</div>
                              <div>
                                <strong className="text-amber-300">Body:</strong>
                                <ul className="list-disc pl-5 mt-0.5">
                                  {mq.modelApproach.bodyPoints.map((bp, bIdx) => (
                                    <li key={bIdx}>{bp}</li>
                                  ))}
                                </ul>
                              </div>
                              <div><strong className="text-amber-300">Conclusion:</strong> {mq.modelApproach.conclusion}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Exam-Focused FAQs */}
                    {activeNote.faqs && activeNote.faqs.length > 0 && (
                      <div className="space-y-2.5">
                        <h4 className="text-sm font-extrabold text-white">Frequently Asked Questions (Exam Quick-Clarifiers)</h4>
                        {activeNote.faqs.map((faq, idx) => (
                          <div key={idx} className="p-3.5 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-1">
                            <div className="font-bold text-[#38BDF8]">Q{idx + 1}. {faq.question}</div>
                            <p className="text-[#E2E8F0] leading-relaxed">{faq.answer}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Research Dossier & Verified Sources */}
                    {activeNote.researchDossier && (
                      <div className="p-4 rounded-xl bg-[#141B26] border border-[#243652] space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-400" /> 4-Tier Research Dossier &amp; Verified Sources
                          </h4>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                            <span
                              className={`px-2 py-0.5 rounded-full font-bold border ${
                                activeNote.researchDossier.liveSearchUsed
                                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                                  : 'bg-slate-700/40 border-slate-600 text-slate-300'
                              }`}
                            >
                              {activeNote.researchDossier.liveSearchUsed ? 'Live Web Grounded' : 'Archive + Static Mode'}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#172235] text-[#38BDF8] font-bold">
                              {activeNote.researchDossier.citations.length} Citations
                            </span>
                            {activeNote.researchDossier.internalCaMatches.length > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 font-bold">
                                {activeNote.researchDossier.internalCaMatches.length} Internal CA
                              </span>
                            )}
                            {activeNote.researchDossier.internalPyqMatches.length > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-bold">
                                {activeNote.researchDossier.internalPyqMatches.length} Matched PYQs
                              </span>
                            )}
                          </div>
                        </div>

                        {activeNote.researchDossier.citations.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {activeNote.researchDossier.citations.map((c, idx) => (
                              <a
                                key={idx}
                                href={c.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2.5 rounded-lg bg-[#0B111C] border border-[#1F2C3F] hover:border-[#38BDF8] transition block"
                              >
                                <div className="font-bold text-[#38BDF8] text-[11px] truncate">{c.title}</div>
                                <div className="flex items-center justify-between gap-2 mt-1 text-[10px] text-[#94A3B8]">
                                  <span className="truncate">{c.domain}</span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded font-bold shrink-0 ${
                                      c.approved ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-700/40 text-slate-300'
                                    }`}
                                  >
                                    {c.tier}
                                  </span>
                                </div>
                              </a>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-[#94A3B8]">
                            No external web links were returned for this run; note was grounded using static UPSC curriculum and internal archives.
                          </p>
                        )}
                      </div>
                    )}

                    {/* 1-Minute Revision Box */}
                    {activeNote.quickRevisionBox.oneMinuteSummary.length > 0 && (
                      <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-400/30 space-y-2">
                        <h4 className="text-sm font-extrabold text-indigo-200">1-Minute Last-Day Revision Box</h4>
                        <ul className="list-disc pl-5 space-y-1 text-[#E2E8F0]">
                          {activeNote.quickRevisionBox.oneMinuteSummary.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                        {activeNote.quickRevisionBox.keywordsToUnderline.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {activeNote.quickRevisionBox.keywordsToUnderline.map((kw, i) => (
                              <span key={i} className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 font-bold text-[10px]">
                                {kw}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {noteViewMode === 'html' && (
                  <div
                    className="p-6 rounded-xl bg-white text-slate-900 max-h-[600px] overflow-y-auto"
                    dangerouslySetInnerHTML={{ __html: activeNote.htmlContent }}
                  />
                )}

                {noteViewMode === 'markdown' && (
                  <pre className="p-4 rounded-xl bg-[#0B111C] border border-[#1F2C3F] text-[#CBD5E1] font-mono text-[11px] max-h-[600px] overflow-y-auto whitespace-pre-wrap">
                    {activeNote.markdownContent}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PROFESSOR SKILLS SUITE */}
      {subTab === 'skills' && ws && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-extrabold text-white">Notutorr Professor — {ws.skillsCatalog.length} Core UPSC Authoring Skills</h4>
              <p className="text-[#94A3B8]">
                Engineered from 25 years of premier UPSC faculty methodology (Vision IAS, Vajiram &amp; Ravi, Drishti IAS standards).
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveSettings}
              disabled={settingsSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-bold cursor-pointer"
            >
              {settingsSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save Default Skills
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ws.skillsCatalog.map((sk) => {
              const enabled = enabledSkillsDraft.includes(sk.id);
              return (
                <div
                  key={sk.id}
                  className={`p-4 rounded-2xl border transition space-y-2.5 ${
                    enabled ? 'bg-[#101319] border-[#293A52]' : 'bg-[#0B111C] border-[#1F2C3F] opacity-70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-[#172235] text-[#38BDF8] text-[10px] font-bold">
                        {sk.category}
                      </span>
                      <h5 className="text-sm font-bold text-white mt-1">{sk.name}</h5>
                    </div>
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() => toggleSkill(sk.id, 'settings')}
                      className="w-4 h-4 accent-[#1677F8] mt-1 cursor-pointer"
                    />
                  </div>
                  <p className="text-[#CBD5E1] leading-relaxed">{sk.description}</p>
                  <div className="text-[10px] text-amber-300 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Benchmark: {sk.coachingBenchmark}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: PEDAGOGY & SETTINGS */}
      {subTab === 'settings' && (
        <div className="p-5 rounded-2xl bg-[#101319] border border-[#1F2C3F] space-y-4 max-w-3xl">
          <h4 className="text-sm font-extrabold text-white">Professor Pedagogy &amp; Standing Directives</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1">Default Note Format</label>
              <select
                value={defaultFormatDraft}
                onChange={(e) => setDefaultFormatDraft(e.target.value as ProfessorNoteFormat)}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              >
                {NOTE_FORMATS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1">Citation &amp; Factual Strictness</label>
              <select
                value={citationStrictnessDraft}
                onChange={(e) =>
                  setCitationStrictnessDraft(e.target.value as 'Strict (Verified Only)' | 'Balanced Academic')
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
              >
                <option value="Strict (Verified Only)">Strict (Verified Articles/Judgments Only)</option>
                <option value="Balanced Academic">Balanced Academic</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-bold text-[#CBD5E1] mb-1">Standing Editorial Directives</label>
            <textarea
              rows={4}
              value={directivesDraft}
              onChange={(e) => setDirectivesDraft(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
            />
          </div>
          <button
            type="button"
            onClick={handleSaveSettings}
            disabled={settingsSaving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-bold cursor-pointer"
          >
            {settingsSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save Pedagogy Settings
          </button>
        </div>
      )}

      {/* PUBLISH TO LEARNING SPACE MODAL */}
      {publishModalOpen && activeNote && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#141B26] border border-[#293A52] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-white">Publish Note to Learning Space</h4>
              <button type="button" onClick={() => setPublishModalOpen(false)} className="text-[#94A3B8] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[#94A3B8]">
              Push <strong className="text-white">{activeNote.title}</strong> directly into a Learning Space chapter.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Destination Type</label>
                <select
                  value={pubTargetType}
                  onChange={(e) => setPubTargetType(e.target.value as 'study_material' | 'revision_note')}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  <option value="study_material">Study Material (Full HTML Notes)</option>
                  <option value="revision_note">Revision Notes</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Subject</label>
                <select
                  value={pubSubjectId}
                  onChange={(e) => {
                    setPubSubjectId(e.target.value);
                    setPubModuleId('');
                    setPubChapterId('');
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  <option value="">Select Subject...</option>
                  {(lsHierarchy?.subjects || []).map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Module</label>
                <select
                  value={pubModuleId}
                  onChange={(e) => {
                    setPubModuleId(e.target.value);
                    setPubChapterId('');
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  <option value="">Select Module...</option>
                  {filteredModules.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Chapter</label>
                <select
                  value={pubChapterId}
                  onChange={(e) => setPubChapterId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white"
                >
                  <option value="">Select Chapter...</option>
                  {filteredChapters.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
                <input type="checkbox" checked={pubLive} onChange={(e) => setPubLive(e.target.checked)} />
                Publish live immediately for students (unchecked saves as Draft in Learning Space CMS)
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-[#101319] border border-[#293A52] text-[#CBD5E1]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePublishToLearningSpace}
                disabled={publishing || !pubSubjectId || !pubModuleId || !pubChapterId}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold disabled:opacity-50 cursor-pointer"
              >
                {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Layers className="w-3.5 h-3.5" />}
                Publish Note
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
